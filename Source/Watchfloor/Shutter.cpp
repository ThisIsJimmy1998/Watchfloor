#include "CoralHUD.h"
#include "Camera/PlayerCameraManager.h"
#include "Engine/GameViewportClient.h"
#include "GameFramework/PlayerController.h"
#include "RHICommandList.h"
#include "ImageUtils.h"
#include "UnrealClient.h"

// Freeze the actual preview, including the viewfinder. Never present the
// unredacted, site-wide pixels while the camera settles or reads them back.
// Only the render thread touches the texture. A queued copy owns its frame.
struct FWatchPreviewFrame
{
    FTextureRHIRef Image;
    FIntPoint Size;
    uint32 PreviewHash=0;
    int Ordinal=0, Frames=0;
};

void ACoralHUD::PresentExposure(FViewport* Viewport)
{
    if((Pending<0 && !PreviewFrameHold) || !GetWorld() || !GetWorld()->GetGameViewport() ||
        Viewport!=GetWorld()->GetGameViewport()->Viewport) return;
    const bool First=!PreviewFrameHold;
    const bool Returning=Pending<0;
    const FIntPoint Size=Viewport->GetSizeXY();
    if(First) {
        PreviewFrameHold=MakeShared<FWatchPreviewFrame,ESPMode::ThreadSafe>();
        PreviewFrameHold->Size=Size;
    }
    const bool Resized=Size!=PreviewFrameHold->Size;
    const bool Read=!First && !Returning && !Resized && --ShutterWait==0;
    TArray<FColor> Pixels;
    // Unreal calls this after the HUD canvas flush, before presentation.
    // Evidence has no HUD. Read exactly once, before putting the preview back.
    if(Read && GetViewportScreenShot(Viewport,Pixels,FIntRect(FIntPoint::ZeroValue,Size)))
        for(FColor& Color:Pixels) Color.A=255;
    else if(Read) Pixels.Reset();
    ENQUEUE_RENDER_COMMAND(WatchfloorShutter)(
        [Frame=PreviewFrameHold,Viewport,First](FRHICommandListImmediate& Cmd)
    {
        const FTextureRHIRef Back=Viewport->GetRenderTargetTexture();
        if(!Back) return;
        if(First) {
            const auto Desc=FRHITextureCreateDesc::Create2D(TEXT("WatchfloorHeldPreview"))
                .SetExtent(Back->GetSizeX(),Back->GetSizeY()).SetFormat(Back->GetFormat())
                .SetFlags(ETextureCreateFlags::ShaderResource).SetInitialState(ERHIAccess::CopyDest);
            Frame->Image=Cmd.CreateTexture(Desc);
            Cmd.Transition(FRHITransitionInfo(Back,ERHIAccess::SRVMask,ERHIAccess::CopySrc));
            Cmd.CopyTexture(Back,Frame->Image,FRHICopyTextureInfo());
            Cmd.Transition(FRHITransitionInfo(Back,ERHIAccess::CopySrc,ERHIAccess::SRVMask));
            Cmd.Transition(FRHITransitionInfo(Frame->Image,ERHIAccess::CopyDest,ERHIAccess::CopySrc));
        }
        else if(Frame->Image && Frame->Image->GetSizeX()==Back->GetSizeX() &&
            Frame->Image->GetSizeY()==Back->GetSizeY() && Frame->Image->GetFormat()==Back->GetFormat()) {
            Cmd.Transition(FRHITransitionInfo(Back,ERHIAccess::SRVMask,ERHIAccess::CopyDest));
            Cmd.CopyTexture(Frame->Image,Back,FRHICopyTextureInfo());
            Cmd.Transition(FRHITransitionInfo(Back,ERHIAccess::CopyDest,ERHIAccess::SRVMask));
        }
        else {
            // A window resize invalidates the calibration and the held frame.
            Cmd.Transition(FRHITransitionInfo(Back,ERHIAccess::SRVMask,ERHIAccess::RTV));
            Cmd.BeginRenderPass(FRHIRenderPassInfo(Back,ERenderTargetActions::Clear_Store),TEXT("WatchfloorResize"));
            Cmd.EndRenderPass();
            Cmd.Transition(FRHITransitionInfo(Back,ERHIAccess::RTV,ERHIAccess::SRVMask));
        }
    });
    // QA reads the display after restoration, including the readback and
    // recovery ticks. These diagnostics never run in an ordinary watch.
    if(PlanningQA && FParse::Param(FCommandLine::Get(),TEXT("WatchShutterQA")))
    {
        auto& State=*PreviewFrameHold;
        if(First) {
            State.Ordinal=int(Game.shots.size()+1);
            // Inject an ordinary screenshot while this order is in flight.
            // It must not be mistaken for evidence or close the shutter.
            FScreenshotRequest::RequestScreenshot(false);
        }
        TArray<FColor> Presented;
        const bool Valid=GetViewportScreenShot(Viewport,Presented,FIntRect(FIntPoint::ZeroValue,Size)) &&
            Presented.Num()==Size.X*Size.Y;
        const uint32 Hash=FCrc::MemCrc32(Presented.GetData(),Presented.Num()*sizeof(FColor));
        if(First) State.PreviewHash=Hash;
        ++State.Frames;
        const FString File=Store/FString::Printf(TEXT("Hold-%02d"),State.Ordinal);
        if(First && Valid) {
            for(FColor& Color:Presented) Color.A=255;
            TArray64<uint8> PNG;
            FImageUtils::PNGCompressImageArray(Size.X,Size.Y,Presented,PNG);
            FFileHelper::SaveArrayToFile(PNG,*(File+TEXT(".png")));
        }
        const FString Step=FString::Printf(TEXT("%d %s %08x %.3f\n"),State.Frames,
            First?TEXT("preview"):Returning?TEXT("return"):Read?TEXT("read"):TEXT("hold"),Hash,Game.now);
        FFileHelper::SaveStringToFile(Step,*(File+TEXT(".txt")),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM,
            &IFileManager::Get(),FILEWRITE_Append);
        if(!Valid || Hash!=State.PreviewHash)
            FFileHelper::SaveStringToFile(TEXT("Preview changed during exposure."),*(Store/TEXT("Failure.txt")));
    }
    if(Returning) {
        // The HUD just reset the lens for the next scene draw. Discard the
        // exposure's AA history so no trace follows the preview on return.
        if(PlayerOwner && PlayerOwner->PlayerCameraManager)
            PlayerOwner->PlayerCameraManager->SetGameCameraCutThisFrame();
        PreviewFrameHold.Reset();
    }
    else if(Resized) {
        Pending=-1;
        Say(TEXT("View resized. Take the exposure again."));
    }
    else if(Read) OnFrame(Size.X,Size.Y,Pixels);
}

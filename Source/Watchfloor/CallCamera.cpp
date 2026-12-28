#include "CoralHUD.h"
#include "CallAnimation.h"
#include "Engine/Texture2D.h"
#include "ImageUtils.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

struct FWatchCallMedia
{
    WatchCall::FPatch Eyes[3],Lips[3];
};

namespace WatchCall
{
    static bool Read(int Index,const TCHAR* Suffix,FImage& Image)
    {
        const FString File=FPaths::ProjectContentDir()/TEXT("Art/Call")/FString::Printf(TEXT("%d%s.png"),Index,Suffix);
        TArray<uint8> Bytes;
        if(!FFileHelper::LoadFileToArray(Bytes,*File) || Bytes.IsEmpty() ||
           !FImageUtils::DecompressImage(Bytes.GetData(),Bytes.Num(),Image)) return false;
        Image.ChangeFormat(ERawImageFormat::BGRA8,EGammaSpace::sRGB);
        return true;
    }

    static void Display(UTexture2D* Frame,FPatch& Patch,int A,int B,float Mix)
    {
        std::vector<Byte> Next;
        if(!Patch.Mix(A,B,Mix,Next)) return;
        auto Pixels=MakeShared<std::vector<Byte>,ESPMode::ThreadSafe>(std::move(Next));
        auto Region=MakeShared<FUpdateTextureRegion2D,ESPMode::ThreadSafe>(Patch.X,Patch.Y,0,0,Patch.W,Patch.H);
        Frame->UpdateTextureRegions(0,1,&Region.Get(),Patch.W*4,4,Pixels->data(),
            [Pixels,Region](uint8*,const FUpdateTextureRegion2D*){});
    }
}

void ACoralHUD::LoadBriefFrames()
{
    Mission.Media=MakeShared<FWatchCallMedia>();
    CallFrames.SetNum(3);
    for(int I=0;I<3;++I)
    {
        FImage Portrait,Sheet;
        if(!WatchCall::Read(I,TEXT(""),Portrait)) continue;
        CallFrames[I]=FImageUtils::CreateTexture2DFromImage(Portrait);
        if(Portrait.SizeX!=WatchCall::Width || Portrait.SizeY!=WatchCall::Height ||
           !WatchCall::Read(I,TEXT("-expressions"),Sheet) ||
           Sheet.SizeX!=WatchCall::Cell*2 || Sheet.SizeY!=WatchCall::Cell*2) continue;
        Mission.Media->Eyes[I].Prepare(I,true,Portrait.RawData.GetData(),Sheet.RawData.GetData());
        Mission.Media->Lips[I].Prepare(I,false,Portrait.RawData.GetData(),Sheet.RawData.GetData());
    }
}

UTexture2D* ACoralHUD::BriefCamera(int Index,double AgeMs,bool Speaking)
{
    if(!CallFrames.IsValidIndex(Index) || !CallFrames[Index]) return nullptr;
    UTexture2D* Surface=CallFrames[Index].Get();
    if(!Mission.Media || !Surface->GetResource()) return Surface;
    const auto& Cue=Mission.Sequence;
    double Ms=Cue.Age;
    for(int I=0;I<Cue.Index;++I) Ms+=Cue.Durations[I]+Cue.Handoff;
    WatchCall::Display(Surface,Mission.Media->Eyes[Index],0,1,WatchCall::Blink(Index,Ms));

    int A=0,B=0;
    float Transition=0;
    if(Index==Cue.Index && Cue.Receiving() && (Speaking || !Cue.Running))
    {
        // Pausing fixes the photographed pose. A listener always has a
        // neutral mouth, even immediately after switching the active speaker.
        const auto Track=CallData[Index]["animation"];
        const int Frame=FMath::Max(0,FMath::FloorToInt(AgeMs/40.));
        A=FMath::Clamp(int(Track[Frame].n()),0,3);
        B=FMath::Clamp(int(Track[Frame+1].n()),0,3);
        Transition=WatchCall::Ease((float(AgeMs/40.-Frame)-.28f)/.72f);
    }
    WatchCall::Display(Surface,Mission.Media->Lips[Index],A,B,Transition);
    if(Index==Cue.Index) LastExpression=Transition<.5f?A:B;
    return Surface;
}

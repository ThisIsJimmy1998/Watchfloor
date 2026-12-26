#include "Globe.h"
#include "ImageUtils.h"
#include "Engine/Texture2D.h"
#include "Async/ParallelFor.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "ProceduralMeshComponent.h"

namespace
{
void LoadMap(FImage& Img, const TCHAR* File)
{
    TArray<uint8> Bytes;
    if (FFileHelper::LoadFileToArray(Bytes, *(FPaths::ProjectContentDir()/TEXT("Art")/File))
        && FImageUtils::DecompressImage(Bytes.GetData(),Bytes.Num(),Img))
    {
        Img.ChangeFormat(ERawImageFormat::BGRA8,EGammaSpace::sRGB);
    }
    else
    {
        Img.Init(1,1,ERawImageFormat::BGRA8,EGammaSpace::sRGB);
        Img.AsBGRA8()[0]=FColor(10,19,28,0);
        UE_LOG(LogTemp,Error,TEXT("Missing world layer %s"),File);
    }
}
FVector4f Sample(const FImage& Img, float U,float V)
{
    const float X=FMath::Clamp(U*Img.SizeX-.5f,0.f,float(Img.SizeX-1));
    const float Y=FMath::Clamp(V*Img.SizeY-.5f,0.f,float(Img.SizeY-1));
    const int I=int(X), J=int(Y), K=FMath::Min(I+1,Img.SizeX-1), L=FMath::Min(J+1,Img.SizeY-1);
    const FColor* Pixels=reinterpret_cast<const FColor*>(Img.RawData.GetData());
    auto At=[&](int A,int B){ FColor C=Pixels[B*Img.SizeX+A]; return FVector4f(C.R,C.G,C.B,C.A); };
    return FMath::Lerp(FMath::Lerp(At(I,J),At(K,J),X-I),FMath::Lerp(At(I,L),At(K,L),X-I),Y-J);
}
}
void FWatchGlobe::Prepare()
{
    LoadMap(Day,TEXT("Planet.jpg"));
    LoadMap(Detail,TEXT("Pacific.jpg"));
    LoadMap(Night,TEXT("Night.jpg"));
    LoadMap(Vapor,TEXT("Clouds.png"));
}
// Far from the detailed site, a pass may approach from over a thousand
// kilometres away. Sample the chart's unmarked surface at the original
// ground intercept. The same lens, weather deck and radar still apply.
void FWatchGlobe::OrbitGround(AActor* Root,double Lat,double Lon,double Span)
{
    if(!IsValid(Root) || Span<=0.) return;
    if(!Day.SizeX) Prepare();
    auto* Surface=TrackSurface.Get();
    if(!Surface || Surface->GetOwner()!=Root)
    {
        Surface=NewObject<UProceduralMeshComponent>(Root);
        Root->AddInstanceComponent(Surface);
        Surface->SetMobility(EComponentMobility::Movable);
        Surface->SetupAttachment(Root->GetRootComponent());
        Surface->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Surface->SetCanEverAffectNavigation(false);
        Surface->SetCastShadow(false);
        Surface->SetMaterial(0,LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));
        Surface->RegisterComponent();
        TrackSurface=Surface;
    }
    else if(TrackLat==Lat && TrackLon==Lon && TrackSpan==Span) return;
    TrackLat=Lat; TrackLon=Lon; TrackSpan=Span;
    // The regional scene uses the 90-degree site axis (+X east, +Y south).
    constexpr int N=80;
    constexpr double Earth=6371008.8;
    const double Phi=FMath::DegreesToRadians(Lat),S=sin(Phi),C=cos(Phi);
    FProcMeshSection Patch;
    Patch.ProcVertexBuffer.Reserve((N+1)*(N+1));
    Patch.ProcIndexBuffer.Reserve(N*N*6);
    for(int J=0;J<=N;++J) for(int I=0;I<=N;++I)
    {
        const double E=(double(I)/N-.5)*Span*1.08,South=(double(J)/N-.5)*Span*1.08;
        const double Arc=sqrt(E*E+South*South)/Earth;
        const double Scale=Arc>0.?sin(Arc)/(Arc*Earth):1./Earth;
        const double Up=cos(Arc),North=-South*Scale;
        const double V=FMath::RadiansToDegrees(asin(FMath::Clamp(S*Up+C*North,-1.,1.)));
        const double U=FMath::Fmod(540.+Lon+FMath::RadiansToDegrees(atan2(E*Scale,C*Up-S*North)),360.)-180.;
        const auto Pixel=U>100. && U<142. && V>1. && V<34. ?
            Sample(Detail,(U-100.)/42.,(34.-V)/33.) : Sample(Day,(180.+U)/360.,(90.-V)/180.);
        // Leave water-toned areas beneath the live sea surface so that
        // wakes and passing vessels remain visible on the ocean.
        const double Level=Pixel.Z>Pixel.Y*1.08 && Pixel.Z>Pixel.X*1.2 ? -6. : .1;
        const uint32 Index=Patch.ProcVertexBuffer.Num();
        auto& Vertex=Patch.ProcVertexBuffer.AddDefaulted_GetRef();
        Vertex.Position=FVector(E,South,Level)*100.;
        Vertex.Normal=FVector::UpVector;
        Vertex.Tangent=FProcMeshTangent(FVector::ForwardVector,false);
        Vertex.Color=FLinearColor::FromSRGBColor(FColor(uint8(Pixel.X),uint8(Pixel.Y),uint8(Pixel.Z))).ToFColor(false);
        Vertex.Color.A=196;
        Patch.SectionLocalBox+=Vertex.Position;
        if(I && J) {
            const uint32 A=Index-N-2;
            Patch.ProcIndexBuffer.Append({A,Index,A+1,A,Index-1,Index});
        }
    }
    Surface->SetProcMeshSection(0,Patch);
}

FVector2D FWatchGlobe::Project(double Lat,double Lon) const
{
    const double A=FMath::DegreesToRadians(Lat), B=FMath::DegreesToRadians(Lon-Longitude), P=FMath::DegreesToRadians(Latitude);
    if (sin(P)*sin(A)+cos(P)*cos(A)*cos(B)<0.) return {-10000.,-10000.};
    return Origin+FVector2D(cos(A)*sin(B),sin(P)*cos(A)*cos(B)-cos(P)*sin(A))*Radius;
}
UTexture2D* FWatchGlobe::Raster(int32 Width,int32 Height,int32 HourBlock,UTexture2D* Reuse)
{
    const double Key=Width*1e8+Height*1e4+Radius+HourBlock*1e12+Longitude*1e6+Latitude*1e3;
    if(Reuse && CachedKey==Key) return Reuse;
    CachedKey=Key;
    if(!Day.SizeX) Prepare();
    const int Nx=FMath::Min(Width*2,2048), Ny=FMath::RoundToInt(double(Nx)*Height/Width);
    const float P=FMath::DegreesToRadians(float(Latitude)), S=sin(P), C=cos(P);
    // The briefing asks for an unmarked Earth. The chart blends the graticule
    // into its own raster, keeping it continuous right up to the viewport edge.
    const bool Chart=HourBlock>=0;
    const float Noon=180.f-7.5f*FMath::Max(0,HourBlock);
    const float PixelsPerDegree=Radius*UE_PI/180.;
    const float Step=PixelsPerDegree>51 ? 2.f : PixelsPerDegree<14 ? 10.f : 5.f;
    const float Footprint=float(Width)/Nx;
    TArray<FColor> Map;
    Map.SetNumUninitialized(Nx*Ny);
    TArray<uint8> Land;
    if(Chart) Land.SetNumUninitialized(Nx*Ny);
    ParallelFor(Ny,[&](int J){
        const float Y=(.5-(J+.5)/Ny)*Height/Radius;
        for(int I=0;I<Nx;++I)
        {
            const float X=((I+.5)/Nx-.5)*Width/Radius, R=X*X+Y*Y;
            FColor& Out=Map[J*Nx+I];
            if(R>1)
            {
                float Halo=FMath::Exp(-16.f*(R-1));
                if(Chart)
                {
                    // A sparse sky, fixed to the raster. Keep it well below
                    // the brightness of the paths and plotted objects.
                    Land[J*Nx+I]=0;
                    uint32 Star=uint32(I)*0x71437b5dU+uint32(J)*0xac4c1b51U;
                    Star=(Star^(Star>>16))*0x7feb352dU;
                    Star^=Star>>15;
                    const float Light=(Star&2047U)==83U ? (21.f+float((Star>>11)&63U))*(1-Halo) : 0.f;
                    const float Air=FMath::Exp(-67.f*(R-1));
                    Out=FColor(4+9*Halo+16*Air+.81f*Light,11+34*Halo+46*Air+.94f*Light,19+46*Halo+57*Air+Light);
                }
                else Out=FColor(6+10*Halo,13+50*Halo,21+85*Halo);
                continue;
            }
            const float Z=FMath::Sqrt(1-R);
            float Lat=FMath::Asin(Y*C+Z*S)*57.29578f;
            float Lon=Longitude+FMath::Atan2(X,Z*C-Y*S)*57.29578f;
            if(Lon>180) Lon-=360;
            if(Lon< -180) Lon+=360;
            const float U=(180+Lon)/360, V=(90-Lat)/180;
            const float Parallel=FMath::Cos(Lat*.0174533f);
            const float Sun=FMath::Cos((Lon-Noon)*.0174533f)*Parallel;
            const float Light=FMath::SmoothStep(-.20f,.25f,Sun);
            const float City=Sample(Night,U,V).X*(1-Light);
            auto D=Lon>100 && Lon<142 && Lat>1 && Lat<34 ? Sample(Detail,(Lon-100)/42,(34-Lat)/33) : Sample(Day,U,V);
            const float Cloud=Sample(Vapor,U,V).W*(.075f+.22f*Light);
            const float Rim=FMath::Pow(1-Z,3.f);
            const float Base=(.21f+.45f*Light)*(.75f+.25f*Z);
            auto Byte=[](float A) { return uint8(FMath::Clamp(A,0.f,255.f)); };
            if(!Chart)
            {
                Out=FColor(Byte(5+D.X*Base+City*.78f+Cloud+18*Rim),Byte(18+D.Y*Base+City*.58f+Cloud+76*Rim),
                    Byte(28+D.Z*Base+City*.32f+Cloud+135*Rim));
                continue;
            }

            // Both source mosaics encode deep water in blue. Extract the
            // shore at the displayed scale, independent of city lights and
            // clouds, so the coastline remains legible after sunset.
            const float Sea=FMath::SmoothStep(-2.f,9.f,D.Z-.45f*D.Y-.55f*D.X);
            Land[J*Nx+I]=Byte(255*(1-Sea)*FMath::SmoothStep(2.f,14.f,D.X));
            const float East=FMath::Abs(Lon-Step*FMath::RoundToFloat(Lon/Step))*Parallel;
            const float North=FMath::Abs(Lat-Step*FMath::RoundToFloat(Lat/Step));
            const float Edge=FMath::Min(East,North)*PixelsPerDegree;
            const float Grid=(1.f-FMath::SmoothStep(0.f,.42f+Footprint*.5f,Edge))*FMath::SmoothStep(.27f,.69f,Z);
            const float Dusk=1.f-FMath::SmoothStep(.01f,.24f,FMath::Abs(Sun-.025f));
            const float Shade=.6f+.4f*Z;
            const float Moon=.27f+.35f*Light;
            const float LandTone=Shade*Moon*(1-.44f*Sea);
            const float SeaTone=Sea*(.32f+.68f*Light)*Shade;
            const float VaporLight=Cloud*(.51f+.12f*Sea);
            const float Twilight=Shade*Dusk;
            Out=FColor(
                Byte(8+(12-11*Sea)*Light+LandTone*(.74f*D.X+.18f*D.Y)+City*.8f+VaporLight*.77f+20*Twilight+19*Rim+10*Grid),
                Byte(22+(12-7*Sea)*Light+9*SeaTone+LandTone*(.86f*D.Y+.2f*D.X)+City*.52f+VaporLight+6*Twilight+72*Rim+18*Grid),
                Byte(32+(6-5*Sea)*Light+8*SeaTone+LandTone*(.67f*D.Z+.31f*D.Y)+City*.26f+VaporLight*1.12f+102*Rim+21*Grid));
        }
    });
    // Edge shading is a separate pass so adjacent jobs never read a
    // partially filled row. One subtle, anti-aliased line per land edge.
    if(Chart) ParallelFor(Ny,[&](int J) {
        if(J<1 || J>=Ny-1) return;
        for(int I=1;I<Nx-1;++I)
        {
            const int K=J*Nx+I;
            const int A=FMath::Abs(int(Land[K+1])-int(Land[K-1]));
            const int B=FMath::Abs(int(Land[K+Nx])-int(Land[K-Nx]));
            if(A+B<45) continue;
            const float Shore=FMath::Min(1.f,(FMath::Max(A,B)+.32f*FMath::Min(A,B))/255.f);
            FColor& Pixel=Map[K];
            const float Mix=Shore*.46f;
            Pixel.R=uint8(Pixel.R+(104.f-Pixel.R)*Mix);
            Pixel.G=uint8(Pixel.G+(172.f-Pixel.G)*Mix);
            Pixel.B=uint8(Pixel.B+(174.f-Pixel.B)*Mix);
        }
    });
    UTexture2D* Result=UTexture2D::CreateTransient(Nx,Ny,PF_B8G8R8A8,NAME_None,
        TConstArrayView64<uint8>(reinterpret_cast<const uint8*>(Map.GetData()),Map.Num()*4));
    Result->SRGB=true;
    Result->UpdateResource();
    return Result;
}

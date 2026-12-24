#include "Globe.h"
#include "ImageUtils.h"
#include "Engine/Texture2D.h"
#include "Async/ParallelFor.h"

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
    ParallelFor(Ny,[&](int J){
        const float Y=(.5-(J+.5)/Ny)*Height/Radius;
        for(int I=0;I<Nx;++I)
        {
            const float X=((I+.5)/Nx-.5)*Width/Radius, R=X*X+Y*Y;
            FColor& Out=Map[J*Nx+I];
            if(R>1)
            {
                float Halo=FMath::Exp(-16.f*(R-1));
                Out=FColor(6+10*Halo,13+50*Halo,21+85*Halo);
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
            float Grid=0;
            if(Chart)
            {
                const float East=FMath::Abs(Lon-Step*FMath::RoundToFloat(Lon/Step))*Parallel;
                const float North=FMath::Abs(Lat-Step*FMath::RoundToFloat(Lat/Step));
                const float Edge=FMath::Min(East,North)*PixelsPerDegree;
                Grid=(1.f-FMath::SmoothStep(.05f,.58f+Footprint*.5f,Edge))*FMath::SmoothStep(.35f,.75f,Z);
            }
            auto Byte=[](float A) { return uint8(FMath::Clamp(A,0.f,255.f)); };
            Out=FColor(Byte(5+D.X*Base+City*.78f+Cloud+18*Rim+19*Grid), Byte(18+D.Y*Base+City*.58f+Cloud+76*Rim+28*Grid),
                Byte(28+D.Z*Base+City*.32f+Cloud+135*Rim+36*Grid));
        }
    });
    UTexture2D* Result=UTexture2D::CreateTransient(Nx,Ny,PF_B8G8R8A8,NAME_None,
        TConstArrayView64<uint8>(reinterpret_cast<const uint8*>(Map.GetData()),Map.Num()*4));
    Result->SRGB=true;
    Result->UpdateResource();
    return Result;
}

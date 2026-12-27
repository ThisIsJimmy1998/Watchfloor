#include "Globe.h"
#include "ChartLight.h"
#include "ImageUtils.h"
#include "Misc/DateTime.h"
#include "Misc/Compression.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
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
// Project the original geo.js subsolar direction into the chart's east,
// north and viewer axes. Seasonal declination matters near both poles.
struct FChartSun
{
    double East,North,Up;
};
FChartSun ChartSun(double UnixSeconds,double ViewLat,double ViewLon)
{
    constexpr double Rad=UE_DOUBLE_PI/180.;
    const double Days=UnixSeconds/86400.-10957.5;
    const double Mean=fmod(280.46+.9856474*Days,360.);
    const double Anomaly=(357.528+.9856003*Days)*Rad;
    const double Ecliptic=(Mean+1.915*sin(Anomaly)+.02*sin(2.*Anomaly))*Rad;
    const double Tilt=(23.439-4.e-7*Days)*Rad;
    const double Dec=asin(sin(Tilt)*sin(Ecliptic));
    const double Asc=atan2(cos(Tilt)*sin(Ecliptic),cos(Ecliptic));
    const double Sidereal=fmod(280.46061837+360.98564736629*Days,360.)*Rad;
    const double Delta=Asc-Sidereal-ViewLon*Rad;
    const double E=cos(Dec)*sin(Delta),N=sin(Dec),D=cos(Dec)*cos(Delta);
    const double C=cos(ViewLat*Rad),S=sin(ViewLat*Rad);
    return {E,N*C-D*S,D*C+N*S};
}

// The global images have a cyclic longitude axis. A regional mosaic
// and the imagery lens retain their own clamped sampling.
FVector4f PlanetSample(const FImage& Img,float U,float V)
{
    const float X=U*Img.SizeX-.5f;
    if(X>=0 && X<=Img.SizeX-1) return Sample(Img,U,V);
    return FMath::Lerp(Sample(Img,1.f,V),Sample(Img,0.f,V),X<0 ? X+1.f : X-Img.SizeX+1.f);
}
}
void FWatchGlobe::Prepare()
{
    LoadMap(Day,TEXT("Planet.jpg"));
    LoadMap(Detail,TEXT("Pacific.jpg"));
    auto Split=[](int Rows,auto Work){ParallelFor(Rows,Work);};
    FChartLight::CacheContrast(Day.AsBGRA8().GetData(),Day.SizeX,Day.SizeY,true,Split);
    FChartLight::CacheContrast(Detail.AsBGRA8().GetData(),Detail.SizeX,Detail.SizeY,false,Split);
    // Both the menu Earth and the live chart use the same source. A
    // missing or invalid atlas keeps the original low-memory path usable.
    const bool ForceSmall=FParse::Param(FCommandLine::Get(),TEXT("WatchLightsFallback"));
    TArray<uint8> Source;
    auto Inflate=[](uint8* Out,int Size,const uint8* In,int Packed)
    {
        return FCompression::UncompressMemory(NAME_Zlib,Out,Size,In,Packed);
    };
    if(ForceSmall || !FFileHelper::LoadFileToArray(Source,*(FPaths::ProjectContentDir()/TEXT("Art/Night.wfn"))) ||
       !Lights.Load(Source.GetData(),Source.Num(),Inflate))
    {
        Lights=FNightAtlas{};
        if(!ForceSmall) { UE_LOG(LogTemp,Warning,TEXT("Watchfloor Night.wfn unavailable, using Night.jpg")); }
        else { UE_LOG(LogTemp,Display,TEXT("Watchfloor forced Night.jpg control")); }
        LoadMap(Night,TEXT("Night.jpg"));
    }
    else { UE_LOG(LogTemp,Display,TEXT("Watchfloor Night.wfn 13500x6750 with 4500x2250 area average")); }
    Source.Empty();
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

void FWatchGlobe::SetCamera(double Height)
{
    Lens.Set(Latitude,Height,Range,Pitch,Heading,Whole,LookHeight);
    Radius=Lens.Focus*100./FMath::Max(1.,Range-(Whole?100.:0.));
}
bool FWatchGlobe::Inverse(double ScreenX,double ScreenY,double& U,double& V,double& Z) const
{
    return Lens.Inverse(ScreenX-Origin.X,ScreenY-Origin.Y,Longitude,U,V,Z);
}
FVector2D FWatchGlobe::Project(double Lat,double Lon,double AltKm) const
{
    if(CachedSeconds<0) {
        const double A=Lat*FChartLens::Rad,B=(Lon-Longitude)*FChartLens::Rad,P=Latitude*FChartLens::Rad;
        return Origin+FVector2D(cos(A)*sin(B),sin(P)*cos(A)*cos(B)-cos(P)*sin(A))*Radius;
    }
    double X,Y,Facing;
    if(!Lens.Plot(Lat,Lon-Longitude,FMath::Max(0.,AltKm),X,Y,Facing)) return {-10000.,-10000.};
    return Origin+FVector2D(X,Y);
}
// The clock advances the blend every frame, independent of UI refresh,
// simulation rate and direction of travel. Reuse the shared sample across
// adjacent intervals. A viewpoint change invalidates both projected images.
float FWatchGlobe::Daylight(int32 Width,int32 Height,double Seconds,const FString& Epoch,
                            TObjectPtr<UTexture2D>& Earlier,TObjectPtr<UTexture2D>& Later)
{
    const bool Same=CachedSeconds>=0 && CachedWidth==Width && CachedHeight==Height &&
        CachedPitch==Pitch && CachedHeading==Heading && CachedWhole==Whole && CachedRange==Range &&
        CachedLookHeight==LookHeight && CachedRadius==Radius && CachedLat==Latitude &&
        CachedLon==Longitude && CachedEpoch==Epoch;
    if(!Same)
    {
        StillTime=-1.;
        // Moving the viewpoint invalidates both projections each frame.
        // Render the instantaneous sun just once while dragging or tracking.
        // Reuse the instantaneous frame if it lies on a shared time sample.
        // On resume or rewind only the opposite endpoint then needs rendering.
        const int32 Bin=int32(FMath::Clamp(Seconds,0.,86400.)/300.);
        EarlyBin=Seconds==300.*Bin ? Bin : -1;
        LateBin=-1;
        Earlier=Raster(Width,Height,Seconds,Earlier,Epoch);
        return 0.f;
    }
    if(Earlier && EarlyBin<0 && CachedSeconds==Seconds) return 0.f;
    return FChartLight::Blend(Seconds,EarlyBin,LateBin,Earlier,Later,
        [&](int32 Bin,UTexture2D* Reuse){return Raster(Width,Height,300.*Bin,Reuse,Epoch);});
}

// Leave moving views on the normal pair of clock textures. On a paused
// high-DPI chart, publish only a complete plate, at the exact watch time.
// The 2880 x 1620 budget matches the original high-quality 1.8x ceiling.
UTexture2D* FWatchGlobe::Still(int32 ScreenWidth,double Seconds,bool Export,TObjectPtr<UTexture2D>& Texture)
{
    if(ScreenWidth<2560 || CachedWidth<1 || CachedHeight<1 || CachedSeconds<0.)
    {
        if(StillRow>0) { StillColor.Empty(); StillLand.Empty(); StillRow=0; }
        StillTime=-1.;
        return nullptr;
    }
    const int32 Budget=int32(std::sqrt(2880.*1620.*CachedWidth/CachedHeight));
    const int32 Columns=FMath::Min(ScreenWidth>=2880?2880:2560,Budget);
    if(Columns<=2048) return nullptr;
    if(StillTime!=Seconds || StillColumns!=Columns)
    {
        StillTime=Seconds; StillColumns=Columns; StillRow=0;
        if(!Export) return nullptr; // Never add work to a moving camera.
    }
    if(StillRow<0 && Texture) return Texture.Get();
    if(auto* Ready=Raster(CachedWidth,CachedHeight,Seconds,Texture.Get(),CachedEpoch,Columns,Export))
    {
        Texture=Ready;
        StillRow=-1;
        StillColor.Empty();
        StillLand.Empty();
        return Ready;
    }
    return nullptr;
}

UTexture2D* FWatchGlobe::Raster(int32 Width,int32 Height,double LightSeconds,UTexture2D* Reuse,
                                const FString& Epoch,int32 Refine,bool Export)
{
    if(Width<1 || Height<1) return nullptr;
    if(LightSeconds<0 && Reuse && CachedWidth==Width && CachedHeight==Height && CachedSeconds==LightSeconds &&
        CachedPitch==Pitch && CachedHeading==Heading && CachedWhole==Whole && CachedRange==Range && CachedLookHeight==LookHeight &&
        CachedRadius==Radius && CachedLat==Latitude && CachedLon==Longitude && CachedEpoch==Epoch) return Reuse;
    if(!Refine)
    {
        CachedWidth=Width; CachedHeight=Height; CachedSeconds=LightSeconds;
        CachedPitch=Pitch; CachedHeading=Heading; CachedWhole=Whole; CachedRange=Range; CachedLookHeight=LookHeight;
        CachedRadius=Radius; CachedLat=Latitude; CachedLon=Longitude; CachedEpoch=Epoch;
    }
    if(!Day.SizeX) Prepare();
    const int BaseColumns=FMath::Min(Width,1024)*2;
    const int BaseRows=int(std::round(double(BaseColumns)*Height/Width));
    const int Columns=Refine?Refine:BaseColumns;
    const auto Size=FChartRasterSize::Fit(Columns,double(Columns)*Height/Width,2304);
    const int Nx=Size.X, Ny=Size.Y;
    const float P=FMath::DegreesToRadians(float(Latitude)), S=sin(P), C=cos(P);
    // The briefing asks for an unmarked Earth. The chart blends the graticule
    // into its own raster, keeping it continuous right up to the viewport edge.
    const bool Chart=LightSeconds>=0;
    const float Noon=180.f-float(FMath::Max(0.,LightSeconds)/240.);
    const float PixelsPerDegree=Radius*UE_PI/180.;
    const float Step=PixelsPerDegree>51 ? 2.f : PixelsPerDegree<14 ? 10.f : 5.f;
    const float Footprint=float(Width)/Nx;
    // Map and cloud lighting share the exercise clock. Compute once per
    // raster, and use the regional plate only where its extra detail helps.
    FDateTime Start;
    const bool Dated=Chart && FDateTime::ParseIso8601(*Epoch,Start);
    const auto Direction=Dated?ChartSun(Start.ToUnixTimestampDecimal()+LightSeconds,Latitude,Longitude):
        FChartSun{0.,0.,1.};
    const float SunEast=Direction.East,SunNorth=Direction.North,SunUp=Direction.Up;
    const FChartLight Sky(Lens,SunEast,SunNorth,SunUp);
    const float Global=Chart?1.f-FMath::SmoothStep(7.f,17.f,PixelsPerDegree):0.f;
    // Fade local contrast where the chart undersamples the original
    // mosaics (15 and 96 samples per degree). Keep the Earth preset clean.
    // The paired night test also uses the previous daytime response
    // for its baseline. Keep the release camera and artwork identical.
    const bool Baseline=FParse::Param(FCommandLine::Get(),TEXT("WatchLightsFallback"));
    const float PPD=Baseline?0.f:PixelsPerDegree/Footprint;
    const auto& Relief=WatchWeather::FRelief::Shared();
    const float Coarse=(.19f/3.f)*FMath::SmoothStep(12.f,24.f,PPD);
    const float Fine=(.19f/3.f)*FMath::SmoothStep(36.f,84.f,PPD);
    TArray<FColor> LiveColor;
    TArray<uint8> LiveLand;
    auto& Map=Refine?StillColor:LiveColor;
    auto& Land=Refine?StillLand:LiveLand;
    Map.SetNumUninitialized(Nx*Ny);
    if(Chart) Land.SetNumUninitialized(Nx*Ny);
    const int First=Refine?FMath::Max(0,StillRow):0;
    const int Last=Refine && !Export?FMath::Min(Ny,First+(Ny+7)/8):Ny;
    ParallelFor(Last-First,[&](int Row){
        const int J=First+Row;
        const double DY=((J+.5)/Ny-.5)*Height;
        for(int I=0;I<Nx;++I)
        {
            const double DX=((I+.5)/Nx-.5)*Width;
            double East=0.,North=0.,Vertical=0.,View=0.,Limb=0.;
            bool Hit=false;
            if(Chart) Hit=Lens.Surface(DX,DY,East,North,Vertical,View,Limb);
            else
            {
                East=DX/Radius; North=-DY/Radius;
                Limb=East*East+North*North-1.;
                if(Limb<=0.) { Vertical=View=FMath::Sqrt(-Limb); Hit=true; }
            }
            const float X=East,Y=North,R=1.f+Limb;
            FColor& Out=Map[J*Nx+I];
            if(!Hit)
            {
                float Halo=FMath::Exp(-16.f*(R-1));
                if(Chart)
                {
                    // A sparse sky, fixed to the raster. Keep it well below
                    // the brightness of the paths and plotted objects.
                    Land[J*Nx+I]=0;
                    // Keep the same stars when the sharper plate appears.
                    const uint32 StarX=Refine?uint32((I+.5)*BaseColumns/Nx):uint32(I);
                    const uint32 StarY=Refine?uint32((J+.5)*BaseRows/Ny):uint32(J);
                    uint32 Star=StarX*0x71437b5dU+StarY*0xac4c1b51U;
                    Star=(Star^(Star>>16))*0x7feb352dU;
                    Star^=Star>>15;
                    const float Light=(Star&2047U)==83U ? (21.f+float((Star>>11)&63U))*(1-Halo) : 0.f;
                    const auto Air=Sky.Rim(DX,DY,Limb);
                    Out=FColor(1+255*Air.R+.81f*Light,6+255*Air.G+.94f*Light,12+255*Air.B+Light);
                }
                else Out=FColor(6+10*Halo,13+50*Halo,21+85*Halo);
                continue;
            }
            const float Z=Vertical;
            const float Along=Z*C-Y*S;
            const float Horizontal=FMath::Sqrt(X*X+Along*Along);
            const float Lat=Chart?FMath::Atan2(Y*C+Z*S,Horizontal)*57.29578f:FMath::Asin(Y*C+Z*S)*57.29578f;
            float Lon=Longitude+FMath::Atan2(X,Along)*57.29578f;
            if(Lon>=180) Lon-=360;
            if(Lon< -180) Lon+=360;
            const float U=(180+Lon)/360, V=(90-Lat)/180;
            const float Parallel=Chart?Horizontal:FMath::Cos(Lat*.0174533f);
            const float Sun=Dated?X*SunEast+Y*SunNorth+Z*SunUp:FMath::Cos((Lon-Noon)*.0174533f)*Parallel;
            const float Light=FMath::SmoothStep(-.20f+.06f*Global,.25f-.08f*Global,Sun);
            float City=0.f;
            if(!Lights.Ready()) City=Chart?PlanetSample(Night,U,V).X:Sample(Night,U,V).X*(1-Light);
            else if(Chart?Sun<.05234f:Light<1.f)
            {
                const float Resolution=(PixelsPerDegree/Footprint)*FMath::Sqrt(FMath::Max(0.f,float(View)*Parallel));
                City=Chart?Lights.ChartSample(U,V,Resolution):Lights.Sample(U,V,Resolution)*(1.f-Light);
            }
            const float Border=FMath::Min(FMath::Min(Lon-100.f,142.f-Lon),FMath::Min(Lat-1.f,34.f-Lat));
            const float Region=Chart?(1.f-Global)*FMath::SmoothStep(.0f,.8f,Border):(Border>0?1.f:0.f);
            FVector4f D(0,0,0,0);
            if(Region<1.f) D=Chart?PlanetSample(Day,U,V):Sample(Day,U,V);
            if(Region>0.f)
            {
                const auto Pacific=Sample(Detail,(Lon-100)/42,(34-Lat)/33);
                D=Region>=1.f?Pacific:FMath::Lerp(D,Pacific,Region);
            }
            const float Cloud=Chart?0.f:Sample(Vapor,U,V).W*(.075f+.22f*Light);
            const float Facing=FMath::Clamp(float(View),0.f,1.f);
            const float Rim=FMath::Pow(1.f-Facing,3.f);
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
            const float Sea=FMath::SmoothStep(-2.f,9.f,D.Z-.45f*D.Y-.55f*D.X)*
                (1.f-Global*FMath::SmoothStep(18.f,65.f,D.X));
            Land[J*Nx+I]=Byte(255*(1-Sea)*FMath::SmoothStep(2.f,14.f,D.X));
            // Leave the parallels visible where the meridians converge.
            const float EastEdge=FMath::Abs(Lon-Step*FMath::RoundToFloat(Lon/Step))*Parallel+
                (1.f-FMath::SmoothStep(.05f,.15f,Parallel))*2.f;
            const float NorthEdge=FMath::Abs(Lat-Step*FMath::RoundToFloat(Lat/Step));
            const float Edge=FMath::Min(EastEdge,NorthEdge)*PixelsPerDegree;
            const float Grid=.08f*(1.f-FMath::SmoothStep(0.f,.42f+Footprint*.5f,Edge))*FMath::SmoothStep(.27f,.69f,Z);
            // Apply the small local contrast term only on sunlit land.
            // Shore detection above always uses the unmodified photograph.
            const float Extra=Sun>.02f && Sea<1.f && Coarse>0.f ?
                (D.W-128.f)*FMath::Lerp(Coarse,Fine,Region)*(1.f-Sea)*
                FMath::SmoothStep(.02f,.25f,Sun)*FMath::SmoothStep(.05f,.41f,Facing) : 0.f;
            // Resolve broad currents before cloud and forecast coverage.
            // The land mask and unlit side remain tied to the source atlas.
            const auto Swell=Sea>0.f && Sun>-.105f && !Baseline ?
                Relief.SeaState(U,V,PPD*FMath::Sqrt(FMath::Max(0.f,float(View)*Parallel))) :
                WatchWeather::FRelief::FSwell{};
            const auto Surface=Sky.Surface(Facing,Sun,Sea,City/255.f,D.X+Extra,D.Y+Extra,D.Z+Extra,Swell);
            Out=FColor(Byte(Surface.R*255.f+10*Grid),Byte(Surface.G*255.f+18*Grid),Byte(Surface.B*255.f+21*Grid));
        }
    });
    if(Last<Ny) { StillRow=Last; return nullptr; }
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
            const float Mix=Shore*(.11f+.04f*Global);
            Pixel.R=uint8(Pixel.R+(104.f-Pixel.R)*Mix);
            Pixel.G=uint8(Pixel.G+(172.f-Pixel.G)*Mix);
            Pixel.B=uint8(Pixel.B+(174.f-Pixel.B)*Mix);
        }
    });
    // Both endpoints stay alive on the HUD. Reuse their resources when
    // scrubbing or running fast instead of queuing a new full-size texture
    // every interval. Captures retain CPU storage until the upload finishes.
    if(Chart && Reuse && Reuse->GetSizeX()==Nx && Reuse->GetSizeY()==Ny)
    {
        auto Pixels=MakeShared<TArray<FColor>,ESPMode::ThreadSafe>(MoveTemp(Map));
        auto Region=MakeShared<FUpdateTextureRegion2D,ESPMode::ThreadSafe>(0,0,0,0,Nx,Ny);
        Reuse->UpdateTextureRegions(0,1,&Region.Get(),Nx*4,4,reinterpret_cast<uint8*>(Pixels->GetData()),
            [Pixels,Region](uint8*,const FUpdateTextureRegion2D*){});
        return Reuse;
    }
    UTexture2D* Result=UTexture2D::CreateTransient(Nx,Ny,PF_B8G8R8A8,NAME_None,
        TConstArrayView64<uint8>(reinterpret_cast<const uint8*>(Map.GetData()),Map.Num()*4));
    if(!Result) return nullptr;
    Result->SRGB=true;
    Result->UpdateResource();
    return Result;
}

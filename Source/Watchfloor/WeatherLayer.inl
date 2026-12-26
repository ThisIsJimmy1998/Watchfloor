// Globe weather is part of the planning chart, underneath all tracks, labels
// and route controls. It reads only the exercise atmosphere and watch clock.
#include "WeatherInk.h"
#include "Async/ParallelFor.h"
#include "Engine/Texture2D.h"

class FWatchWeather
{
    WatchWeather::FWeather Field;
    WatchWeather::FRaster Raster;
    WatchWeather::FWeatherStage Stage;
    TSharedPtr<TArray<FColor>,ESPMode::ThreadSafe> Pending;
    FString World;
    double Epoch=0.,Displayed=-1.,LastMove=-1.;
    bool Cinematic=false;
    int32 Playback=0;
    std::array<double,9> Camera{};

    void Load(const wf::Rules& Rules)
    {
        World=Rules.worldID;
        FDateTime Start;
        Epoch=FDateTime::ParseIso8601(*Rules.epoch,Start)?double(Start.ToUnixTimestamp()):1767225600.;
        const auto& Data=Rules.weather;
        const auto Wind=Data["flow"];
        Field.Seed=uint32(Data["noise_seed"].n());
        Field.East=Wind["u"].n(); Field.North=Wind["v"].n();
        Field.Base=Data["base"].n(.37); Field.Gain=Data["gain"].n(2.3);
        Field.Count=0;
        for(const auto& Entry:Data["systems"].items())
        {
            if(Field.Count==WatchWeather::MaxSystems) break;
            auto& M=Field.Systems[Field.Count++];
            const auto Kind=Entry["kind"].s();
            M.Kind=Kind=="typhoon"?WatchWeather::EKind::Typhoon:
                   Kind=="front"?WatchWeather::EKind::Front:WatchWeather::EKind::Cluster;
            M.Lat=Entry["lat0"].n(); M.Lon=Entry["lon0"].n();
            M.DLat=Entry["dlat"].n(); M.DLon=Entry["dlon"].n();
            M.First=Entry["t0"].n(); M.Last=Entry["t1"].n(); M.Peak=Entry["peak"].n();
            M.Radius=Entry["r_km"].n(); M.Length=Entry["len_km"].n(); M.Width=Entry["wid_km"].n();
            M.Rotation=Entry["rot"].n(); M.Bend=Entry["bend"].n();
            M.Spin=Entry["spin"].n(); M.Phase=Entry["phase"].n();
        }
        Raster=WatchWeather::FRaster{};
        Displayed=LastMove=-1.;
    }
public:
    UTexture2D* Draw(const wf::Rules& Rules,const FWatchGlobe& Globe,double Seconds,int32 Multiplier,
                     bool Clean,bool Snapshot,float X,float Y,float Width,float Height,UTexture2D* Texture)
    {
        if(Displayed<0. || World!=Rules.worldID) Load(Rules);
        const std::array<double,9> View{Width,Height,Globe.Latitude,Globe.Longitude,Globe.Range,
                                        Globe.Pitch,Globe.Heading,Globe.LookHeight,Globe.Whole?1.:0.};
        const bool Moved=Camera!=View || Displayed<0.;
        const double Wall=FPlatformTime::Seconds();
        // Use one weather texel per design pixel once the camera rests.
        // During a drag or a fast scan, keep the smaller preview. The first
        // still frame after motion must refresh even on a paused watch.
        if(Moved && Displayed>=0.) LastMove=Wall;
        const int32 Speed=FMath::Abs(Multiplier);
        const bool Preview=!Snapshot && (Speed>=100 || (LastMove>=0. && Wall-LastMove<.18));
        const int32 Columns=2*FMath::Clamp(FMath::RoundToInt(Width*(Preview?.375f:.5f)),128,Preview?640:800);
        const auto Size=FChartRasterSize::Fit(Columns,Columns*Height/Width,Preview?1280:1600,2);
        const int32 W=Size.X, H=Size.Y;
        const bool Resized=Raster.Width!=W || Raster.Height!=H;
        // P captures the exact exercise time even if H already hid the map controls.
        const bool Stable=!Snapshot && !Moved && !Resized && Texture && Clean==Cinematic && Playback==Multiplier;
        const auto Slice=Stage.Step(Seconds,Displayed,Multiplier,H/2,Stable);
        if(Slice.First==Slice.End && !Slice.Publish) return Texture;
        auto Parallel=[](int32 Count,auto Work){ParallelFor(Count,Work);};
        if(Moved || Resized)
        {
            Camera=View;
            Raster.Project(W,H,[&](double U,double V,double& A,double& B)
            {
                double Z=0.;
                return Globe.Inverse(X+U*Width,Y+V*Height,A,B,Z);
            },Parallel);
        }
        // The display upload owns its bytes until the render thread consumes
        // them. Reuse one texture at each viewport size, including replays.
        static const WatchWeather::FRelief Detail;
        if(!Pending) Pending=MakeShared<TArray<FColor>,ESPMode::ThreadSafe>();
        Pending->SetNumUninitialized(W*H);
        auto* Target=Pending->GetData();
        auto Byte=[](float A){return uint8(WatchWeather::Unit(A)*255.f+.5f);};
        const float Flashes=1.f-WatchWeather::Smooth(4.f,12.f,float(Speed));
        Raster.Paint(Field,Detail,Epoch,Slice.Time,float(Globe.Range),Flashes,Clean,
            [&](int K,WatchWeather::FInk Pixel)
            {
                Target[K]=FColor(Byte(Pixel.R),Byte(Pixel.G),Byte(Pixel.B),Byte(Pixel.A));
            },Parallel,Slice.First,Slice.End);
        if(!Slice.Publish) return Texture;
        auto Pixels=MoveTemp(Pending);
        if(!Texture || Texture->GetSizeX()!=W || Texture->GetSizeY()!=H)
        {
            Texture=UTexture2D::CreateTransient(W,H,PF_B8G8R8A8,NAME_None,
                TConstArrayView64<uint8>(reinterpret_cast<const uint8*>(Target),W*H*4));
            if(!Texture) return nullptr;
            Texture->SRGB=true;
            Texture->AddressX=TA_Clamp; Texture->AddressY=TA_Clamp;
            Texture->UpdateResource();
        }
        else
        {
            auto Region=MakeShared<FUpdateTextureRegion2D,ESPMode::ThreadSafe>(0,0,0,0,W,H);
            Texture->UpdateTextureRegions(0,1,&Region.Get(),W*4,4,reinterpret_cast<uint8*>(Target),
                [Pixels,Region](uint8*,const FUpdateTextureRegion2D*){});
        }
        Playback=Multiplier;
        Cinematic=Clean;
        Displayed=Slice.Time;
        return Texture;
    }
};

void ACoralHUD::PlotWeather(float X,float Y,float Width,float Height)
{
    if(!Chart.Weather || !Game.rules.weather["flow"].object() || Width<=0.f || Height<=0.f)
    {
        WeatherLayer.Reset();
        WeatherMap=nullptr;
        return;
    }
    if(!WeatherLayer) WeatherLayer=MakeShared<FWatchWeather>();
    // HUD Rate is an index. Track signed exercise seconds per wall second
    // so pause and direction changes bypass throttling at the same instant.
    const int32 Speed=DeskInk::Rates[FMath::Clamp(Rate,0,int32(UE_ARRAY_COUNT(DeskInk::Rates))-1)];
    WeatherMap=WeatherLayer->Draw(Game.rules,Globe,Game.now,Rewinding?-Speed:Speed,Chart.Hidden || Chart.Snapshot,
                                   Chart.Snapshot,X,Y,Width,Height,WeatherMap);
    if(WeatherMap) DrawTexture(WeatherMap,X*S,Y*S,Width*S,Height*S,0,0,1,1);
}

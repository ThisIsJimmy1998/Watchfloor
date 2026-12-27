#include "ChartFollow.h"

// Satellite positions between simulation reads already drive the pin,
// route and coverage. Follow the same pose without projecting two fresh
// daylight textures immediately after every change of camera.
void ACoralHUD::PlotChartSurface(float X,float Y,float Width,float Height)
{
    const double ReadAt=Game.state["t"].n(Game.now),Age=Game.now-ReadAt;
    double LightTime=Game.now;
    FChartFollow Motion;
    bool Shifted=false;
    FOrbitSample Follow{};
    // At close range dragging turns around the selected satellite.
    // Keep it centred through the release draw as well.
    if(!Rewinding && (!Dragging || Globe.Range<12.) &&
       Age>=0. && Age<.2 && Chart.Following>=0 && Chart.Following==Asset &&
       Asset<int(Game.assets.size()) && Game.assets[Asset].field<0 &&
       !Globe.Whole && (Globe.Range<=12. || Rate==0 || Chart.Snapshot))
    {
        const auto& Sat=Game.assets[Asset];
        // Keep close follow centred at every speed. The changing orbital
        // altitude already invalidates the cached view on each read.
        // Pin the expensive ground and sky projections to the last read.
        // Between reads their shared UVs move, while geometry stays exact.
        Globe.Latitude=Sat.loc.lat;
        Globe.Longitude=Sat.loc.lon;
        Globe.SetCamera(Height);
        const bool Moving=Rate>0 && !Chart.Snapshot;
        if(Moving) LightTime=ReadAt;
        if(Age>0.) for(const auto& Path:Chart.Data["paths"].items())
        {
            if(Path["id"].s()!=Sat.uid) continue;
            const FOrbitSample Anchor{Globe.Latitude,Globe.Longitude,Globe.LookHeight};
            Follow=FChartOrbit(Path["tail"]).At(Game.now,Anchor);
            // Pause and export use the exact current pose and light.
            if(!Moving)
            {
                Globe.Latitude=Follow.Lat;
                Globe.Longitude=Follow.Lon;
                Globe.LookHeight=Follow.Alt;
                Globe.SetCamera(Height);
                break;
            }
            FChartLens Live;
            Live.Set(Follow.Lat,Height,Globe.Range,Globe.Pitch,Globe.Heading,false,Follow.Alt);
            Shifted=Motion.Build(Globe.Lens,Globe.Longitude,Live,Follow.Lon,Width,Height);
            break;
        }
    }
    const float DayMix=Globe.Daylight(FMath::RoundToInt(Width),FMath::RoundToInt(Height),
                                      LightTime,Game.rules.epoch,Map,MapLater);
    auto* PlateMap=Globe.Still(Rate && !Chart.Snapshot?0:FMath::RoundToInt(Width*S),Game.now,Chart.Snapshot,MapStill);
    const auto Layer=[&](UTexture2D* Texture,float Opacity)
    {
        if(!Texture) return;
        FLinearColor Color(1.f,1.f,1.f,Opacity);
        if(!Shifted || !Texture->GetResource())
        {
            DrawTexture(Texture,X*S,Y*S,Width*S,Height*S,0,0,1,1,Color,BLEND_Translucent);
            return;
        }
        Color.A*=Canvas->Canvas->AlphaModulate;
        auto* Resource=Texture->GetResource();
        auto* Batch=Canvas->Canvas->GetBatchedElements(FCanvas::ET_Triangle,nullptr,Resource,SE_BLEND_Translucent);
        const auto Hit=Canvas->Canvas->GetHitProxyId();
        std::array<int32,FChartFollow::Count> Vertex;
        for(int I=0;I<FChartFollow::Count;++I)
        {
            const auto& P=Motion.Grid[I];
            Vertex[I]=Batch->AddVertexf(FVector4f((X+P.X)*S,(Y+P.Y)*S,0,1),FVector2f(P.U,P.V),Color,Hit);
            if(I<FChartFollow::Stride || !(I%FChartFollow::Stride)) continue;
            const int A=I-FChartFollow::Stride-1;
            Batch->AddTriangle(Vertex[A],Vertex[A+1],Vertex[I-1],Resource,SE_BLEND_Translucent);
            Batch->AddTriangle(Vertex[I],Vertex[I-1],Vertex[A+1],Resource,SE_BLEND_Translucent);
        }
    };
    Layer(PlateMap?PlateMap:Map.Get(),1.f);
    if(!PlateMap && DayMix>0.f) Layer(MapLater.Get(),DayMix);
    PrepareWeather(X,Y,Width,Height);
    Layer(WeatherMap.Get(),1.f);
    if(FollowQA) FollowDraw=Shifted;
    if(Shifted)
    {
        Globe.Latitude=Follow.Lat;
        Globe.Longitude=Follow.Lon;
        Globe.LookHeight=Follow.Alt;
        Globe.SetCamera(Height);
    }
}

#include "CoverageRing.h"
#include "CanvasItem.h"
#include "CanvasTypes.h"
#include "BatchedElements.h"
#include "TextureResource.h"
#include "Engine/Canvas.h"

// Join neighbouring cross sections into one translucent strip. Independent
// line caps used to overlap inside the arc and leave gaps on its outer edge.
void ACoralHUD::SensorRing(double Lat,double Lon,double Km)
{
    if(!(Km>0.)) return;
    const double RadiusPx=Globe.Radius*Km/6371.0088*S;
    if(RadiusPx<4.) return;
    using FSection=WatchCoverage::FArc::FSection;
    using FIndices=std::array<int32,FSection::Points>;
    const WatchCoverage::FArc Arc(Globe.Lens,Lat,Lon-Globe.Longitude,Km);
    const int Count=8*FMath::Clamp(FMath::CeilToInt(FMath::Sqrt(RadiusPx)*1.5),12,84);
    FBatchedElements* Batch=nullptr;
    const auto Hit=Canvas->Canvas->GetHitProxyId();
    const auto Add=[&](const FSection& Section,FIndices& Indices)
    {
        if(!Batch) Batch=Canvas->Canvas->GetBatchedElements(FCanvas::ET_Triangle,nullptr,GWhiteTexture,SE_BLEND_Translucent);
        auto Hue=Ink(0x61d6ff);
        Section.Profile([&](int J,double X,double Y,float Opacity)
        {
            Hue.A=Opacity;
            Indices[J]=Batch->AddVertexf(FVector4f(float(X),float(Y),0,1),FVector2f(.5f,.5f),Hue,Hit);
        });
    };
    FSection Prior;
    FIndices From{};
    bool Live=false,Connected=false;
    for(int I=0;I<=Count;++I)
    {
        FSection Next;
        if(!Arc.At(2.*FChartLens::Pi*I/Count,S,Globe.Origin.X,Globe.Origin.Y,Next))
        {
            Live=Connected=false;
            continue;
        }
        // Cull the whole feather only when it misses the screen. Let the
        // viewport clip the triangles themselves, including partial rims.
        const double D=FMath::Max(Prior.Extent(),Next.Extent());
        const bool Draw=Live && Prior.Mask+Next.Mask>0. &&
            FMath::Max(Prior.X,Next.X)>=-D && FMath::Min(Prior.X,Next.X)<=W*S+D &&
            FMath::Max(Prior.Y,Next.Y)>=-D && FMath::Min(Prior.Y,Next.Y)<=H*S+D;
        if(Draw)
        {
            if(!Connected) Add(Prior,From);
            FIndices To{};
            Add(Next,To);
            for(int J=1;J<FSection::Points;++J)
            {
                Batch->AddTriangle(From[J-1],To[J-1],From[J],GWhiteTexture,SE_BLEND_Translucent);
                Batch->AddTriangle(From[J],To[J-1],To[J],GWhiteTexture,SE_BLEND_Translucent);
            }
            From=To;
        }
        Prior=Next;
        Live=true;
        Connected=Draw;
    }
    // The eight registration marks use the same local fade as the rim.
    for(int I=0;I<8;++I)
    {
        FSection Mark;
        if(!Arc.At(FChartLens::Pi*.25*I,S,Globe.Origin.X,Globe.Origin.Y,Mark) || Mark.Ticks()<=0.) continue;
        const double Angle=FChartLens::Pi*.25*I;
        const auto Edge=[&](double Fraction,FVector2D& P)
        {
            const double R=Arc.SA*Fraction;
            const auto V=Arc.Center*std::sqrt(1.-R*R)+(Arc.North*std::cos(Angle)+Arc.East*std::sin(Angle))*R;
            double X,Y,Facing;
            if(!Globe.Lens.Screen(V.E,V.N,V.V,Arc.RimAltitude,X,Y,Facing)) return false;
            P=Globe.Origin+FVector2D(X,Y);
            return true;
        };
        FVector2D A,B;
        if(Edge(.943,A) && Edge(1.019,B) && ClipChartSegment(A,B,0.,0.,W,H))
            Stroke(A.X,A.Y,B.X,B.Y,Ink(0x61d6ff,float(.42*Mark.Ticks())),1.46f/S);
    }
}

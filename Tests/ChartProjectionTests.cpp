#include "ChartLens.h"
#include "CoverageRing.h"
#include "ChartFollow.h"
#include <cassert>
#include <cstdio>
// Compare real-time coverage at subsecond offsets to independent geodesic
// and finite-difference projections of coverage.js's 2 km annulus.
static void CheckCoverage()
{
    using WatchCoverage::FArc;
    int Hits=0;
    for(double Scale:{1.,2.4}) for(double Range:{9.,65.,95.,382.})
    {
        FChartLens Lens;
        Lens.Set(15.,900.,Range,Range==382.?0.:.64,-.12,Range==382.,Range==9.?7.6:0.);
        const double Arc=(Range==9.?60.:823.)/6371.0088;
        for(int Frame=0;Frame<=12;++Frame)
        {
            const double Lat=14.5+.057*Frame/60.,Lon=-1.2+.027*Frame/60.;
            const FArc Rim(Lens,Lat,Lon,Arc*6371.0088);
            const auto Position=[&](double T,double R)
            {
                const double B=std::asin(R*std::sin(Arc)),A=Lat*Lens.Rad;
                const double P=std::asin(std::sin(A)*std::cos(B)+std::cos(A)*std::sin(B)*std::cos(T));
                const double D=std::atan2(std::sin(T)*std::sin(B)*std::cos(A),std::cos(B)-std::sin(A)*std::sin(P));
                double X,Y,Z;
                assert(Lens.Plot(P/Lens.Rad,Lon+D/Lens.Rad,2.,X,Y,Z));
                return std::pair{X*Scale,Y*Scale};
            };
            for(int I=0;I<128;++I)
            {
                const double T=2.*Lens.Pi*I/128.;
                FArc::FSection P;
                if(!Rim.At(T,Scale,0.,0.,P) || P.Mask==0.) continue;
                const auto [X,Y]=Position(T,1.);
                assert(std::hypot(P.X-X,P.Y-Y)<1.e-7);
                const auto [AX,AY]=Position(T,1.-1.e-5);
                const auto [BX,BY]=Position(T,1.+1.e-5);
                const auto [TX,TY]=Position(T-1.e-5,1.);
                const auto [UX,UY]=Position(T+1.e-5,1.);
                const double Width=std::abs((BX-AX)*P.NX+(BY-AY)*P.NY)/2.e-5;
                assert(std::abs(P.Radius-Width)<.0001);
                assert(std::abs(P.NX*(TX-UX)+P.NY*(TY-UY))<1.e-6);
                std::array<float,FArc::FSection::Points> Opacity{};
                P.Profile([&](int J,double A,double B,float Alpha)
                {
                    assert(std::isfinite(A) && std::isfinite(B) && Alpha>=0.f && Alpha<=.43501f);
                    Opacity[J]=Alpha;
                });
                assert(Opacity[0]<1.e-6f && std::abs(Opacity[P.Half]-.435*P.Mask)<1.e-6);
                for(int J=1;J<=P.Half;++J)
                    assert(Opacity[J]>=Opacity[J-1] && Opacity[J]==Opacity[P.Points-1-J]);
                ++Hits;
            }
        }
    }
    // A near-horizon ring can continue behind the camera. Its distant
    // segments must not expand into a translucent wedge across the map.
    FChartLens Tilted;
    Tilted.Set(0.,900.,7.,.78,0.,false,0.);
    const FArc Large(Tilted,5.,0.,1200.);
    for(int I=0;I<672;++I)
    {
        FArc::FSection Edge;
        if(Large.At(I*Tilted.Pi/336.,2.4,800.,450.,Edge))
            assert(Edge.Extent()<=24.*2.4);
    }
    assert(Hits>12000);
    std::printf("%d subsecond and 4K coverage sections\n",Hits);
}

// Same subsecond orbit movement through both close cameras and the date
// line. Compare the displayed mesh with exact geodetic reprojection.
static void CheckFollow()
{
    // LEGION-6 at 04:06Z. A 100 px drag in Surface view tilts the marker
    // into the sky. The first outward key step should show terrain again.
    const double Steep=.78+100.*.006;
    const double Wider=FChartLens::ZoomPitch(Steep,9.,11.25,true);
    assert(std::abs(Wider-.7949079678373926)<1.e-12);
    const auto Ground=[](double Tilt)
    {
        FChartLens Lens;
        Lens.Set(10.606,900.,11.25,Tilt,.3,false,520.6663);
        double E,N,V,Facing,Limb;
        return Lens.Surface(0.,0.,E,N,V,Facing,Limb);
    };
    assert(!Ground(Steep) && Ground(Wider));
    assert(FChartLens::ZoomPitch(Steep,9.,11.25,false)==Steep);
    assert(FChartLens::ZoomPitch(Steep,9.,7.2,true)==Steep);
    assert(FChartLens::ZoomPitch(Steep,520.,520.,true)==Steep);
    assert(FChartLens::ZoomPitch(.43,9.,11.25,true)==.43);
    assert(FChartLens::ZoomPitch(.43,512.,520.,true)==0.);
    int Samples=0;
    for(double Width:{1440.,1600.}) for(double Pitch:{.43,.78,.83,1.,1.15,1.3,1.4})
    for(double Range:{7.2,9.,12.}) for(double Lon:{110.6,179.999})
    {
        FChartLens Base,Live;
        Base.Set(11.7054,900.,Range,Pitch,.3,false,520.5122);
        Live.Set(11.7134,900.,Range,Pitch,.3,false,520.5111);
        FChartFollow Mesh;
        const double Target=std::remainder(Lon+.0078,360.);
        assert(Mesh.Build(Base,Lon,Live,Target,Width,900.));
        for(int K=0;K<Mesh.Count;++K)
        {
            const auto& P=Mesh.Grid[K];
            assert(P.U>0.f && P.U<1.f && P.V>0.f && P.V<1.f);
            if(K%Mesh.Stride) assert(P.U>Mesh.Grid[K-1].U);
            if(K>=Mesh.Stride) assert(P.V>Mesh.Grid[K-Mesh.Stride].V);
            if(P.X<100. || P.X>Width-100. || P.Y<160. || P.Y>800.) continue;
            double A,B,Z,X,Y;
            if(!Live.Inverse(P.X-.5*Width,P.Y-450.,Target,A,B,Z)) continue;
            assert(Base.Plot(90.-180.*B,360.*A-180.-Lon,0.,X,Y,Z));
            assert(std::hypot(P.U*Width-.5*Width-X,P.V*900.-450.-Y)<.0002);
            ++Samples;
        }
        assert(!Mesh.Build(Base,Lon,Live,Lon+12.,Width,900.));
        assert(!Mesh.Build(Base,Lon,Live,Target,0.,900.));
    }
    assert(Samples>1900);
    std::printf("%d matched follow map points\n",Samples);
}

// Earth zoom preserves the centre ratio used in existing saved views.
// Compare the actual float round trip with the original surface distances.
static void CheckEarthZoom()
{
    using Lens=FChartLens;
    for(double Aspect:{16./9.,16./10.,43./18.,.75,.5})
    {
        const double Base=Lens::EarthPreset(Aspect);
        assert(Base==382./std::min(1.,Aspect));
        for(double Step:{1.18,1.25})
        {
            double Want=Base-100.;
            float Zoom=1.f;
            for(int I=0;I<75;++I)
            {
                const double Factor=I<35?1./Step:Step;
                Want=std::clamp(Want*Factor,7.,std::max(520.,Base-100.));
                Zoom=Lens::EarthStep(Base,Zoom,Factor);
                assert(std::abs(Lens::EarthHeight(Base,Zoom)-Want)<.001);
                if(I==5 && Base==382. && Step==1.25) assert(Want>73.9 && Want<74.);
                if(I==35) assert(std::abs(Want-7.*Step)<1.e-9);
            }
        }
    }
    assert(std::abs(Lens::EarthHeight(382.,.8f)-377.5)<.001); // Old save at centre distance 477.5.
    const double Height=Lens::EarthHeight(382.,Lens::EarthStep(382.,1.f,1.25));
    assert(std::abs(Height-352.5)<.001);
    Lens Eye; Eye.Set(18.,900.,Height,0.,0.,false,0.);
    double X,Y,Facing;
    assert(Eye.Plot(-43.815604,162.225475-115.,562.4584,X,Y,Facing)); // Seed 42 CAPELLA-14.
    assert(std::abs(X+720.-875.)<.25 && std::abs(Y+450.-687.)<.25);
    std::puts("Verified Earth zoom, limits, older snapshots and compact orbital selection.");
}

int main(){
  CheckEarthZoom();
  CheckFollow();
  CheckCoverage();
  int n=0;
  for(int view=0;view<4;view++){
    FChartLens l;
    double a[]={13,18,15,-18},b[]={125,115,114,179},t[]={.64,0,.32,.78},r[]={65,382,95,9},h[]={0,0,-.12,.3};
    l.Set(a[view],900,r[view],t[view],h[view],view==1,view==3?.25:0.);
    double x,y,f;
    if(!view){for(auto p:{std::pair{14.99,120.49},std::pair{9.74,118.75},std::pair{13.55,144.9},std::pair{9.563,112.893}}){
      assert(l.Plot(p.first,p.second-125,0,x,y,f));printf("%.2f,%.2f\n",800+x,450+y);}}
    for(int i=-800;i<=800;i+=3)for(int j=-450;j<=450;j+=3){
      double u,v,z;
      if(!l.Inverse(i,j,b[view],u,v,z))continue;
      assert(l.Plot(90-v*180,u*360-180-b[view],0,x,y,f));
      assert(std::hypot(x-i,y-j)<1.e-6 && std::abs(f-z)<1.e-8);n++;
    }
  }
  printf("%d matched projected points\n",n);
}

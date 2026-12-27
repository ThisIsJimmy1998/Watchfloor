// clang++ -std=c++20 -O2 -ISource/Watchfloor Tests/MapWeatherTests.cpp -o /tmp/map-weather
#include "WeatherInk.h"
#include "ChartLens.h"
#include <cassert>
#include <cstdio>

// Compare cached cloud and shadow intersections with independent
// per-pixel sphere traces, including the poles, seam and horizon.
// The error budget is in texels of the original 2048-wide forecast.
static void CheckParallax()
{
    using namespace WatchWeather;
    struct Pose {double Lat,Lon,Range,Tilt,Heading,Alt;};
    const Pose cases[]={{17.98,109.8,9.,.78,.3,7.6},{10.6,109.5,12.,.78,.3,520.66},
                        {13.,125.,18.5,.64,.17,0.},{20.,113.,26.,.88,-.23,0.},{13.,125.,65.,.64,0.,0.},
                        {-52.,179.88,35.,.03,1.7,5.},{79.,-170.,95.,.54,0.,7.6},{-82.,111.,382.,0.,0.,0.}};
    auto serial=[](int N,auto f){for(int i=0;i<N;++i)f(i);};
    FRaster raster;
    for (const auto& view:cases) {
        FChartLens ground;
        ground.Set(view.Lat,900.,view.Range,view.Tilt,view.Heading,view.Range==382.,view.Alt);
        const auto cloud=ShellProjection(ground,.12/ground.Km);
        const auto forecast=ShellProjection(ground,9.);
        for(int width:{384,1200,1600}) {
            const int height=2*int(.5+width*900./3200.);
            raster.ProjectLayers(width,height,ground,view.Lon,-800,-450,1600,900,serial);
            assert(raster.Rays.empty()==(view.Range<=12.));
            int tested=0,miss=0;
            double peak=0.,sum=0.;
            auto axis=[&](double x,double y,float u,float v,const FChartLens& lens){
                double a,b,z;
                const bool hit=lens.Inverse(x,y,view.Lon,a,b,z);
                if(hit!=(u>=-1.f)) {++miss;return;}
                if(!hit) return;
                const double du=std::remainder(u+.5-a*Columns,double(Columns)),dv=v+.5-b*Rows;
                const double delta=std::hypot(du,dv);
                peak=std::max(peak,delta);
                sum+=delta;++tested;
                const int i=int(std::floor(u)),j=int(std::floor(v));
                for(int m=j;m<=j+1;++m) for(int n=i;n<=i+1;++n)
                    assert(raster.Needed[FDeck::TileAt(n>>5,m>>5)]);
            };
            for(int j=0;j<height;j+=3)for(int i=0;i<width;i+=3){
                int k=j*width+i;
                const auto p=raster.Screen[k];
                const double x=(i+.5)*1600/width-800,y=(j+.5)*900/height-450;
                axis(x,y,p.X,p.Y,forecast);
                if(!raster.Rays.empty()){
                    auto r=raster.Rays[k];
                    axis(x,y,r.CloudX,r.CloudY,cloud);
                    axis(x,y,r.GroundX,r.GroundY,ground);
                }
            }
            assert(tested>0 && !miss);
            assert(peak<.01 && sum/tested<.0003);
        }
    }
}

int main()
{
    CheckParallax();
    using namespace WatchWeather;
    // 1.9 map review poses, including side-looking flight, a high
    // orbital aim and a second zoom. Forecast must still cover the same
    // geodetic points at the original height after each move.
    constexpr double Views[][6]={
        {17.983977,109.803077,9.,.78,.3,7.6},
        {10.604401,109.543852,9.,.78,.3,520.6666},
        {11.705411,110.779012,7.2,.78,.3,520.5122},
        {-58.,179.98,12.,.65,-.32,.25}};
    for(const auto& View:Views)
    {
        FChartLens Ground;
        Ground.Set(View[0],900.,View[2],View[3],View[4],false,View[5]);
        const auto Sheet=ForecastProjection(Ground);
        for(double N:{-.5,0.,.5}) for(double E:{-.5,0.,.5})
        {
            double X,Y,Z,U,V;
            assert(Ground.Plot(View[0]+N,E,9.,X,Y,Z));
            assert(Sheet.Inverse(X,Y,View[1],U,V,Z));
            const double Lon=std::remainder(360.*U-180.-View[1]-E,360.);
            assert(std::abs(Lon)<1.e-9 && std::abs(90.-180.*V-View[0]-N)<1.e-9);
        }
    }
    assert(ForecastWeight(12.f)==1.f && ForecastWeight(18.5f)==.5f && ForecastWeight(25.f)==0.f);
    for(double Range:{25.,65.,95.,382.})
    {
        FChartLens Ground;
        Ground.Set(13.,900.,Range,.64,0.,Range==382.,0.);
        const auto Sheet=ForecastProjection(Ground);
        assert(Sheet.Depth==Ground.Depth && Sheet.Up==Ground.Up && Sheet.Offset==Ground.Offset);
    }
    FWeather W;
    W.Seed=38529u; W.Base=.38; W.Gain=2.3; W.East=.201; W.North=-.123; W.Count=3;
    W.Systems[0]={EKind::Typhoon,19,126,.05,-.1,-99,999,1,296,0,0,0,0,.19,.31};
    W.Systems[1]={EKind::Front,-19,-63,.19,.12,1,21,.98,0,1003,76,.3,.1};
    W.Systems[2]={EKind::Cluster,28,110,-.05,.24,2,15,.92,224};
    // 98f2c95 wide-weather.js worldDensity on the same synthetic weather.
    constexpr double Cases[][4]={
        {19,126,0,.6682427521235627},{19.35,126.2,0,1.},{20,124,20,.18573966049478474},
        {-17.1,-61.8,10,.8345123282542},{27.6,111.92,8,.7541029436382829},
        {-54,170,7,0},{57,179,4,.1768284178109055},{-88,260,20,.4181436891082314},
        {89,112,13,.44911001952005386},{41,-179.1,16,.4799960989641281},
        {21,-173.1,11,0},{10,118,20.75,.5667555403915677},
        {6.25,123.125,18.85,.41174422557554663},{12,177.3,23.5,.47755625624530706}
    };
    for(const auto& P:Cases)
    {
        const FInstant F(W,P[2]);
        assert(std::abs(F.World(P[0],P[1])-P[3])<1.e-10);
        assert(std::abs(F.World(P[0],P[1]+360.)-P[3])<1.e-10);
        assert(F.World(P[0],-180.)==F.World(P[0],180.));
        assert(F.World(90.,P[1])==F.World(90.,0.));
    }
    assert(FInk::Chart(.12f,0.f,0.f).A==0.f);
    const auto Light=FInk::Chart(.64f,0.f,0.f),Storm=FInk::Chart(.98f,0.f,0.f);
    assert(Light.G>Light.R && Light.G>Light.B && Storm.R>Storm.G && Storm.B>Storm.G);
    FChartLens Lens;
    FRaster Raster; FRelief Relief;
    auto Serial=[](int N,const auto& Work){for(int I=0;I<N;++I) Work(I);};
    Lens.Set(19.,96.,23.,.1,0.,false,0.);
    const auto WeatherLens=ForecastProjection(Lens);
    Raster.Project(160,96,[&](double U,double V,double& X,double& Y)
    {
        double Z;
        return WeatherLens.Inverse((U-.5)*160.,(V-.5)*96.,126.,X,Y,Z);
    },Serial);
    auto Render=[&](double Time,bool Cinema)
    {
        std::vector<std::uint8_t> Bytes;
        Raster.Paint(W,Relief,1798329600.,Time,23.f,0.f,Cinema,[&](int,FInk P)
        {
            for(float Channel:{P.R,P.G,P.B,P.A})
            {
                assert(Channel>=0.f && Channel<=1.f);
                Bytes.push_back(std::uint8_t(Channel*255.f+.5f));
            }
        },Serial);
        return Bytes;
    };
    const auto Original=Render(23.,false);
    assert(Original!=Render(23.,true));
    assert(Original!=Render(626.,false));
    assert(Original==Render(23.,false));
    assert(Original!=Render(26540.,false));
    assert(Original==Render(23.,false));
    Raster.ProjectLayers(160,96,Lens,126.,-80.,-48.,160.,96.,Serial);
    const auto Layered=Render(23.,false);
    assert(Layered!=Original && Layered!=Render(23.,true));
    assert(Layered!=Render(626.,false) && Layered==Render(23.,false));
    std::puts("Planning weather, chart colours, cyclic longitude and replay passed.");
}

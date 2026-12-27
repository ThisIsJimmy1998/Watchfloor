#pragma once
#include "WeatherField.h"
#include "ChartLens.h"

namespace WatchWeather
{
inline float ForecastWeight(float Range)
{
    return 1.f-Smooth(12.f,25.f,Range);
}

// Scale the camera, preserving each screen ray on a concentric shell.
inline FChartLens ShellProjection(FChartLens Lens,double Height)
{
    if(Height==0.) return Lens;
    const double Scale=Lens.Earth/(Lens.Earth+Height*Lens.Km);
    Lens.Depth*=Scale;
    Lens.Up*=Scale;
    Lens.Offset=Lens.Depth*Lens.Depth+Lens.Up*Lens.Up-Lens.Earth*Lens.Earth;
    return Lens;
}

// Single-plane callers use the surface at long range, and the original
// forecast height where the chart completely covers natural clouds.
inline FChartLens ForecastProjection(FChartLens Lens)
{
    return ShellProjection(Lens,9.*ForecastWeight(float(Lens.Distance)));
}

// world.js uses a 9 km forecast, clouds at radius 1.0012 and shadows
// on the ground. Keep three separate rays when viewing all three layers.
// At the limb the chart can still be visible beyond the clouds or ground.
struct FWeatherRays
{
    float CloudX=-2.f,CloudY=0.f,GroundX=-2.f,GroundY=0.f;
    void Trace(const FChartLens& Ground,const FChartLens& Cloud,double X,double Y,double Longitude)
    {
        double U,V,Z;
        if(!Cloud.Inverse(X,Y,Longitude,U,V,Z)) return;
        CloudX=float(U*Columns-.5); CloudY=float(V*Rows-.5);
        if(!Ground.Inverse(X,Y,Longitude,U,V,Z)) return;
        GroundX=float(U*Columns-.5); GroundY=float(V*Rows-.5);
    }
};

// Reproduce world.js's seeded 256-square relief and averaged slope levels.
// This small tile supplies billow detail only. It never moves a rain band.
struct FRelief
{
    struct FPoint { float R,G,B,A; };
    std::array<std::vector<FPoint>,9> Mip;
    FRelief()
    {
        constexpr int N=256;
        std::vector<float> Lattice(N*N),Height(N*N);
        std::uint32_t State=76217u;
        for(float& L:Lattice)
        {
            State=1664525u*State+1013904223u;
            L=float(State/2147483648.-1.);
        }
        auto Tile=[&](double X,double Y,int Period)
        {
            const int I=int(std::floor(X)),J=int(std::floor(Y)),Mask=Period-1;
            auto Read=[&](int A,int B){return double(Lattice[(A&Mask)+(B&Mask)*N]);};
            const double U=Smooth(0.,1.,X-I),V=Smooth(0.,1.,Y-J);
            return Mix(Mix(Read(I,J),Read(I+1,J),U),Mix(Read(I,J+1),Read(I+1,J+1),U),V);
        };
        auto Channel=[](double Value){return float(std::clamp(std::nearbyint(Value),0.,255.)/255.-.5);};
        Mip[0].resize(N*N);
        for(int J=0;J<N;++J) for(int I=0;I<N;++I)
        {
            const double DX=10.*Tile(I/32.,J/32.,8)+3.*Tile(I/8.,J/8.,32);
            const double DY=10.*Tile(J/32.+3.,I/32.,8)+3.*Tile(J/8.+5.,I/8.,32);
            double H=0.;
            for(int Period=8;Period<=128;Period*=2)
            {
                const double K=double(Period)/N;
                H+=Square(1.-std::abs(Tile((I+DX)*K,(J+DY)*K,Period)))*4./Period;
            }
            Height[J*N+I]=float(H);
            Mip[0][J*N+I]={0.f,0.f,Channel(128.+10.*DX),Channel(255.*H)};
        }
        for(int J=0;J<N;++J) for(int I=0;I<N;++I)
        {
            auto Read=[&](int A,int B){return double(Height[(A&255)+(B&255)*N]);};
            auto& P=Mip[0][J*N+I];
            P.R=Channel(128.+560.*(Read(I-1,J)-Read(I+1,J)));
            P.G=Channel(128.+560.*(Read(I,J-1)-Read(I,J+1)));
        }
        for(int Level=1;Level<=8;++Level)
        {
            const int Size=N>>Level;
            Mip[Level].resize(Size*Size);
            const auto& Prev=Mip[Level-1];
            for(int Y=0;Y<Size;++Y) for(int X=0;X<Size;++X)
            {
                const int K=(Y*Size*2+X)*2;
                Mip[Level][Y*Size+X]=Interpolate(Interpolate(Prev[K],Prev[K+1],.5f),
                    Interpolate(Prev[K+Size*2],Prev[K+Size*2+1],.5f),.5f);
            }
        }
    }
    static FPoint Interpolate(FPoint P,FPoint Q,float K)
    {
        return {Mix(P.R,Q.R,K),Mix(P.G,Q.G,K),Mix(P.B,Q.B,K),Mix(P.A,Q.A,K)};
    }
    FPoint Fetch(float U,float V,int Level) const
    {
        if(Level>=8) return Mip[8][0];
        const int N=256>>Level;
        const float X=U*N-.5f,Y=V*N-.5f;
        const int I=int(std::floor(X)),J=int(std::floor(Y));
        auto Read=[&](int A,int B){return Mip[Level][(A&(N-1))+(B&(N-1))*N];};
        return Interpolate(Interpolate(Read(I,J),Read(I+1,J),X-I),
            Interpolate(Read(I,J+1),Read(I+1,J+1),X-I),Y-J);
    }
    static const FRelief& Shared()
    {
        static const FRelief Sheet;
        return Sheet;
    }

    // world.js uses the same noise atlas for wind bands and water. The
    // shader's vUv increases northward, unlike the decoded daytime mosaic.
    struct FSwell {float Flow=0.f,Ripple=0.f;};
    FSwell SeaState(float U,float V,float PixelsPerDegree) const
    {
        const float North=(1.f-V)*.5f;
        const float Footprint=std::log2(256.f/(360.f*std::max(.01f,PixelsPerDegree)));
        auto Tap=[&](float X,float Y,float LevelOffset)
        {
            const float Level=std::clamp(Footprint+LevelOffset,0.f,8.f);
            const int M=int(Level);
            const auto P=Fetch(X,Y,M);
            return Level==M ? P : Interpolate(P,Fetch(X,Y,M+1),Level-M);
        };
        // Log2 of 9 and length(101,42) select the two original mip levels.
        const auto Swell=Tap(U*9.f,North*9.f,3.1699250f);
        const auto Ripples=Tap(101.f*U+42.f*North+.1f*Swell.B,
                               101.f*North-42.f*U+.1f*Swell.A,6.7732664f);
        return {Swell.B+.45f*Ripples.B,Ripples.A};
    }
    struct FDetail {float East,North,Billow;};
    FDetail Billows(float X,float Y,float U,float V,float Scale,bool Fine) const
    {
        // Scale measures degrees per pixel. Each octave has its own footprint.
        auto Read=[&](float I,float J,float Frequency)
        {
            const float Level=std::clamp(Scale+Frequency,0.f,8.f);
            const int M=int(Level);
            const auto P=Fetch(I,J,M);
            return Level==M ? P : Interpolate(P,Fetch(I,J,M+1),Level-M);
        };
        const auto Bank=Read(U*(115.f/360.f),V*(115.f/360.f),-1.64636f);
        const auto Cell=Read(.8f*U-.6f*V+.13f*Bank.B,.6f*U+.8f*V+.13f*Bank.A,0.f);
        const auto Top=Read(4.3f*X+.11f*Cell.B,4.3f*Y+.11f*Cell.A,2.10434f);
        FDetail D{.72f*Bank.R+.84f*(.8f*Cell.R+.6f*Cell.G)+.61f*Top.R,
                  .72f*Bank.G+.84f*(-.6f*Cell.R+.8f*Cell.G)+.61f*Top.G,
                  .60f*Bank.B+.55f*Cell.A+.32f*Top.A+.055f};
        if(Fine && Scale<4.53f)
        {
            const float K=1.f-Smooth(.012f,.09f,std::exp2(Scale)/256.f);
            const auto Tuft=Read(17.f*(.8f*X-.6f*Y)+.16f*Top.B,17.f*(.6f*X+.8f*Y)+.16f*Top.A,4.08746f);
            const auto Mist=Read(74.f*X+.15f*Tuft.B,74.f*Y+.15f*Tuft.A,6.20945f);
            D.East+=K*(.38f*(.8f*Tuft.R+.6f*Tuft.G)+.20f*Mist.R);
            D.North+=K*(.38f*(-.6f*Tuft.R+.8f*Tuft.G)+.20f*Mist.G);
            D.Billow+=K*(.20f*Tuft.A+.12f*Mist.A);
        }
        return D;
    }
};

struct FInk
{
    float R=0.f,G=0.f,B=0.f,A=0.f;
    // Standard ACES fit with world.js exposure, followed by display sRGB.
    template<class TTransfer> static FInk Mapped(TTransfer Gamma,float R,float G,float B,float Alpha)
    {
        auto Fit=[](float K)
        {
            K*=1.22f/.6f;
            return (K*(K+.0245786f)-.000090537f)/(K*(.983729f*K+.432951f)+.238081f);
        };
        const float X=Fit(.59719f*R+.35458f*G+.04823f*B);
        const float Y=Fit(.076f*R+.90834f*G+.01566f*B);
        const float Z=Fit(.0284f*R+.13383f*G+.83777f*B);
        return {Gamma(1.60475f*X-.53108f*Y-.07367f*Z),Gamma(-.10208f*X+1.10813f*Y-.00605f*Z),
                Gamma(-.00327f*X-.07276f*Y+1.07602f*Z),Alpha};
    }
    static FInk Display(float R,float G,float B,float Alpha)
    {
        auto Gamma=[](float X)
        {
            X=Unit(X);
            return X<.0031308f?12.92f*X:1.055f*std::pow(X,1.f/2.4f)-.055f;
        };
        return Mapped(Gamma,R,G,B,Alpha);
    }
    void Over(FInk Top)
    {
        if(Top.A<=0.f) return;
        A=Top.A+(1.f-Top.A)*A;
        const float K=Top.A/A;
        R=Mix(R,Top.R,K); G=Mix(G,Top.G,K); B=Mix(B,Top.B,K);
    }
    // wide-weather.js chartFragment. Only the derivative of this field
    // determines the anti-alias width at the .62 and .86 transitions.
    static FInk Chart(float D,float Delta,float ChartMix)
    {
        if(D<=.12f) return {};
        const float W=std::max(.004f,Delta),Rain=Smooth(.62f-W,.62f+W,D),Severe=Smooth(.86f-W,.86f+W,D);
        const float K=Unit((D-.62f)/.2f),Q=Unit((D-.86f)/.1f);
        const float CloudInk=.25f+.75f*ChartMix,RainInk=.6f+.4f*ChartMix;
        float Alpha=Mix(Unit((D-.12f)/.5f)*.8f*CloudInk,RainInk*(215.f/255.f),Rain);
        Alpha=Mix(Alpha,std::min(1.f,RainInk+.2f)*(235.f/255.f),Severe);
        if(Alpha<=.003f) return {};
        if(Rain<=0.f)
        {
            static const FInk Grey=Display(std::pow(236.f/255.f,2.2f),std::pow(241.f/255.f,2.2f),
                                           std::pow(243.f/255.f,2.2f),1.f);
            return {Grey.R,Grey.G,Grey.B,Alpha*.9f};
        }
        auto Blend=[&](float Cloud,float Wet,float Storm)
        {
            return std::pow(Mix(Mix(Cloud,Wet,Rain),Storm,Severe)/255.f,2.2f);
        };
        return Display(Blend(236.f,120.f+115.f*K,235.f),Blend(241.f,205.f+20.f*K,70.f-30.f*Q),
                       Blend(243.f,110.f-50.f*K,60.f+130.f*Q),Alpha*.9f);
    }
};

struct FSky
{
    const FPair& Pair;
    const FRelief& Relief;
    float ChartMix,Opacity,SunLon,SunSin,SunCos;
    float Time,Phase,East,North,EyeX=0.f,EyeY=0.f,Radius=0.f,Spin=0.f;
    float Flashes;
    FSky(const FWeather& Weather,const FPair& Slots,const FRelief& Tile,double UnixSeconds,
         double Seconds,float Range,float Flash):
         Pair(Slots),Relief(Tile),Time(float(Seconds)),Flashes(Flash)
    {
        ChartMix=ForecastWeight(Range);
        Opacity=.54f+.24f*Smooth(54.f,195.f,Range);
        // In the same geodetic frame as ChartSun, evaluated at the watch
        // instant so winter, summer, replay and the poles share one terminator.
        const double Days=(UnixSeconds+Seconds)/86400.-10957.5;
        const double Anomaly=(357.528+.9856003*Days)*Radians;
        const double Ecliptic=(std::fmod(280.46+.9856474*Days,360.)+1.915*std::sin(Anomaly)+.02*std::sin(2.*Anomaly))*Radians;
        const double Tilt=(23.439-4.e-7*Days)*Radians;
        SunSin=float(std::sin(Tilt)*std::sin(Ecliptic));
        SunCos=std::sqrt(1.f-SunSin*SunSin);
        SunLon=float(std::atan2(std::cos(Tilt)*std::sin(Ecliptic),std::cos(Ecliptic))-
                     std::fmod(280.46061837+360.98564736629*Days,360.)*Radians);
        Phase=float(Weather.Seed%65521u)/65521.f;
        const double Hours=Seconds/3600.;
        East=float(Weather.East*Hours);
        North=float(Weather.North*Hours);
        for(int I=0;I<Weather.Count;++I)
        {
            const auto& M=Weather.Systems[I];
            if(M.Kind!=EKind::Typhoon) continue;
            EyeX=float(M.Lon+M.DLon*Hours); EyeY=float(M.Lat+M.DLat*Hours);
            Radius=float(M.Radius/111.2); Spin=float(M.Spin*Hours);
            break;
        }
    }
    struct FBank { float Alpha=0.f,Height=0.f,DX=0.f,DY=0.f; };
    FBank Bank(float Lon,float Lat,float Density,float Scale,bool Fine) const
    {
        const float Cover=Smooth(.12f,.8f,Density);
        if(Cover<=0.f) return {};
        const float X=Lon-East+11.f*Phase,Y=Lat-North+17.f*Phase;
        float U=X,V=Y;
        if(Radius>0.f)
        {
            const float DX=Lon-EyeX,DY=Lat-EyeY;
            const float R2=DX*DX+DY*DY;
            if(R2<3.0625f*Radius*Radius)
            {
                const float R=std::sqrt(R2);
                const float Angle=(1.16f*std::log((R+.405f)/(1.5f*Radius+.405f))-.16f*Spin)*
                                  (1.f-Smooth(.52f,1.75f,R/Radius));
                const float C=std::cos(Angle),S=std::sin(Angle);
                U+=DX*(C-1.f)-DY*S;
                V+=DX*S+DY*(C-1.f);
            }
        }
        const float Pole=Smooth(50.f,68.f,std::abs(Lat));
        FRelief::FDetail Detail{};
        if(Pole<1.f) Detail=Relief.Billows(X,Y,U,V,Scale,Fine);
        if(Pole>0.f)
        {
            const float R=90.f-std::abs(Lat),A=Lon*float(Radians);
            const float C=std::cos(A),S=std::sin(A),Offset=Lat>0.f?31.f:77.f;
            const float I=R*C+Offset-East+11.f*Phase,J=R*S+Offset-North+17.f*Phase;
            const auto Flat=Relief.Billows(I,J,I,J,Scale,Fine);
            Detail={Mix(Detail.East,-Flat.East*S+Flat.North*C,Pole),
                    Mix(Detail.North,(Lat>0.f?-1.f:1.f)*(Flat.East*C+Flat.North*S),Pole),
                    Mix(Detail.Billow,Flat.Billow,Pole)};
        }
        return {Smooth(.12f,.88f,Cover+6.4f*Cover*(1.f-Cover)*Detail.Billow),
                Unit(.21f*Cover+.45f*Density+1.14f*Detail.Billow),Detail.East,Detail.North};
    }
    float Pulse(float Lon,float Lat,float Density,const FBank& Cloud) const
    {
        if(Flashes<=0.f || Density<=.72f) return 0.f;
        auto Fract=[](float F){return F-std::floor(F);};
        const float X=Lon*2.3f+Phase,Y=Lat*2.3f+Phase;
        const float Seed=Fract(.2317f*std::floor(X)+.7371f*std::floor(Y)+Phase);
        const float T=Fract(Seed*(Seed+19.31f)+Time/(13.f+21.f*Seed));
        const float DX=Fract(X)-.5f+.22f*Cloud.DX,DY=Fract(Y)-.5f+.22f*Cloud.DY;
        const float K=Smooth(0.f,.004f,T)*(1.f-Smooth(.004f,.027f,T));
        return Flashes*K*Smooth(.72f,.92f,Density)*std::exp(-23.f*(DX*DX+DY*DY));
    }
    FInk Paint(float I,float J,float D,float Delta,float Scale,bool Cinema,const FWeatherRays* Rays=nullptr) const
    {
        FInk Result{};
        if(ChartMix<1.f && (!Rays || Rays->CloudX>=-1.f))
        {
            if(Rays) {I=Rays->CloudX; J=Rays->CloudY;}
            const float Lon=(I+.5f)*(360.f/Columns)-180.f,Lat=90.f-(J+.5f)*(180.f/Rows);
            const float S=std::sin(Lat*float(Radians)),C=std::cos(Lat*float(Radians));
            const float Hour=SunLon-Lon*float(Radians),Noon=SunCos*std::cos(Hour);
            const float Sun=SunSin*S+Noon*C,LE=SunCos*std::sin(Hour),LN=SunSin*C-Noon*S;
            auto TowardSun=[&](float EastStep,float NorthStep,float C0,float Dist,float Cosine,float U,float V)
            {
                const float DX=EastStep*Dist/std::max(Cosine,C0),DY=NorthStep*Dist;
                const float X=U+DX*(Columns/360.f),Y=V-DY*(Rows/180.f);
                const int K=int(std::floor(X)),L=int(std::floor(Y));
                const int TileX=K>>5,TileY=L>>5;
                // Only the outermost shadow rays can leave the visible tiles.
                for(int Y0=TileY;Y0<=((L+1)>>5);++Y0)
                for(int X0=TileX;X0<=((K+1)>>5);++X0)
                {
                    const int N=FDeck::TileAt(X0,Y0);
                    if(!Pair.A.Ready[N] || !Pair.B.Ready[N]) return FBank{};
                }
                float NearLon=(U+.5f)*(360.f/Columns)-180.f+DX;
                if(NearLon>=180.f) NearLon-=360.f;
                if(NearLon< -180.f) NearLon+=360.f;
                return Bank(NearLon,90.f-(V+.5f)*(180.f/Rows)+DY,Pair.Sample(X,Y),Scale,false);
            };
            if(!Rays || Rays->GroundX>=-1.f)
            {
                const float U=Rays?Rays->GroundX:I,V=Rays?Rays->GroundY:J;
                const float Phi=(90.f-(V+.5f)*(180.f/Rows))*float(Radians);
                const float H=SunLon-((U+.5f)*(360.f/Columns)-180.f)*float(Radians);
                const float GroundS=Rays?std::sin(Phi):S,GroundC=Rays?std::cos(Phi):C;
                const float LocalNoon=Rays?SunCos*std::cos(H):Noon;
                const float GroundSun=SunSin*GroundS+LocalNoon*GroundC;
                if(GroundSun>0.f)
                {
                    const float Path=.00240144f/(std::sqrt(GroundSun*GroundSun+.00240144f)+GroundSun);
                    const auto Under=TowardSun(Rays?SunCos*std::sin(H):LE,SunSin*GroundC-LocalNoon*GroundS,
                                               GroundC,Path/float(Radians),.12f,U,V);
                    Result.A=.49f*Under.Alpha*(.64f+.36f*Under.Height)*(Opacity/.78f)*(1.f-ChartMix);
                }
            }
            const float CloudDensity=Rays?Pair.Sample(I,J):D;
            const auto Cloud=Bank(Lon,Lat,CloudDensity,Scale,true);
            if(Cloud.Alpha>.004f)
            {
                const auto Next=(Sun< -.145f || Cloud.Height>=.97f)?FBank{}:
                    TowardSun(LE,LN,C,Mix(.078f,.018f,Smooth(.02f,.72f,Sun)),.18f,I,J);
                const float Lee=Smooth(.03f,.4f,Next.Height-Cloud.Height)*Next.Alpha;
                const float Lit=std::clamp(.23f+.86f*Cloud.Height+1.32f*(Cloud.DX*LE+Cloud.DY*LN)-.83f*Lee,.03f,1.35f);
                const float Twilight=std::exp(-std::abs(Sun-.015f)*11.f);
                const float High=Smooth(-.10f,.18f,Sun+.045f*Cloud.Height);
                const float Glow=.64f+.42f*Cloud.Height;
                const float Beam=Lit*High*(.33f+.67f*std::sqrt(std::max(0.f,Sun)));
                const float Flash=Pulse(Lon,Lat,CloudDensity,Cloud);
                Result.Over(FInk::Display(Mix(.012f,.072f,High)*Glow+Mix(1.18f,1.74f,Twilight)*Beam+.39f*Flash,
                    Mix(.021f,.124f,High)*Glow+Mix(1.2f,.43f,Twilight)*Beam+.46f*Flash,
                    Mix(.046f,.21f,High)*Glow+Mix(1.23f,.09f,Twilight)*Beam+.77f*Flash,
                    Cloud.Alpha*std::min(1.f,1.23f*Opacity)*(1.f-ChartMix)));
            }
        }
        if(!Cinema) Result.Over(FInk::Chart(D,Delta,ChartMix));
        return Result;
    }
};

// Advance private rows towards the next exercise-clock sample. Each pair
// owns both rows of its 2x2 derivative quads. Never show predictions or a
// partial image. A seek, pause, view or direction change replaces it now.
struct FWeatherStage
{
    struct FSlice {double Time; int First,End; bool Publish;};
    int Done=0;
    double Previous=-1.;
    FSlice Step(double Now,double Displayed,int Rate,int Pairs,bool Stable)
    {
        const int Speed=std::abs(Rate),Sign=Rate<0?-1:1;
        const double Period=Speed*(Speed>=100?.075:Speed>=10?.10:.15);
        const double Travel=(Now-Displayed)*Sign;
        const bool Backtrack=Done && (Now-Previous)*Sign<0.;
        Previous=Now;
        if(Stable && Now==Displayed)
        {
            Done=0;
            return {Now,0,0,false};
        }
        if(!Stable || !Speed || Backtrack || Travel<0. || Travel>=1.8*Period || (!Done && Travel>=Period))
        {
            Done=0;
            return {Now,0,Pairs,true};
        }
        const int First=Done;
        const double Target=std::clamp(Displayed+Sign*Period,0.,86400.);
        const bool Due=(Now-Target)*Sign>=0.;
        const int End=Due?Pairs:std::clamp(int(std::ceil(Travel/Period*Pairs)),Done,Pairs);
        Done=Due?0:End;
        return {Target,First,End,Due};
    }
};

// CPU renderer for the map, independent of engine object lifetimes. A single
// camera projection is shared between both cloud slots and all clock updates.
struct FRaster
{
    struct FPoint {float X=-2.f,Y=0.f,Scale=0.f,D=0.f;};
    std::vector<FPoint> Screen;
    std::vector<FWeatherRays> Rays;
    int Width=0,Height=0;
    FPair Pair;
    FDeck::FMask Needed{};
    template<class TProject,class TParallel>
    void Project(int W,int H,TProject Inverse,TParallel Parallel,bool Layers=false)
    {
        Width=W; Height=H;
        if(!Layers) Rays.clear();
        Screen.resize(W*H);
        Parallel(H,[&](int J){
            for(int I=0;I<W;++I)
            {
                auto& P=Screen[J*W+I];
                double U=0.,V=0.;
                P=FPoint{};
                if(!Inverse((I+.5)/W,(J+.5)/H,U,V)) continue;
                P.X=float(Unit(U)*Columns-.5);
                P.Y=float(Unit(V)*Rows-.5);
            }
        });
        // Expand by one tile so the bilinear footprint, neighbour lighting
        // and shadow rays have samples around the edge of the viewport.
        FDeck::FMask Visible{};
        for(const auto& P:Screen) if(P.X>=-1.f)
            Visible[FDeck::TileAt(int(P.X)/FDeck::Side,int(P.Y)/FDeck::Side)]=1;
        Needed.fill(0);
        for(int K=0;K<FDeck::Count;++K) if(Visible[K])
            for(int J=-1;J<=1;++J) for(int I=-1;I<=1;++I)
                Needed[FDeck::TileAt(K%FDeck::NX+I,K/FDeck::NX+J)]=1;
        Parallel(H,[&](int J){
            for(int I=0;I<W;++I)
            {
                auto& P=Screen[J*W+I];
                if(P.X< -1.f) continue;
                const auto& X=Screen[J*W+(I^1)];
                const auto& Y=Screen[(J^1)*W+I];
                auto WidthAt=[&](const FPoint& Q)
                {
                    if(Q.X< -1.f) return 12.f;
                    const float DX=std::abs(P.X-Q.X),DY=P.Y-Q.Y;
                    const float U=std::min(DX,Columns-DX);
                    return std::sqrt(U*U+DY*DY);
                };
                const float Cell=std::max(WidthAt(X),WidthAt(Y));
                P.Scale=std::log2(std::max(1.e-5f,Cell*(360.f/Columns)*256.f));
            }
        });
    }
    template<class TParallel>
    void ProjectLayers(int W,int H,const FChartLens& Ground,double Longitude,double Left,double Top,
                       double SpanX,double SpanY,TParallel Parallel)
    {
        const bool ChartOnly=ForecastWeight(float(Ground.Distance))>=1.f;
        const auto Sheet=ChartOnly?ForecastProjection(Ground):ShellProjection(Ground,9.);
        Project(W,H,[&](double U,double V,double& A,double& B){
            double Z;
            return Sheet.Inverse(Left+U*SpanX,Top+V*SpanY,Longitude,A,B,Z);
        },Parallel,!ChartOnly);
        if(ChartOnly) return;
        const auto Cloud=ShellProjection(Ground,.12/Ground.Km);
        Rays.resize(W*H);
        // Parallax varies smoothly on the globe's face. Interpolate just
        // the displacement across small blocks, retaining the exact chart
        // coordinate per pixel. Trace the limb, poles and seam directly.
        constexpr int Step=8;
        const int Bands=(H+Step-1)/Step;
        std::vector<FDeck::FMask> Extras(Bands);
        Parallel(Bands,[&](int Row){
            // The projected sheet already reserves a whole tile around
            // its samples. At the poles the cloud or ground intersection
            // can reach farther. Mark extra tiles in a private row mask.
            auto Mark=[&](const FPoint& P,float X,float Y){
                if(X< -1.f || (std::abs(X-P.X)<29.f && std::abs(Y-P.Y)<29.f)) return;
                const int I=int(std::floor(X)),J=int(std::floor(Y));
                for(int V=J>>5;V<=((J+1)>>5);++V)
                    for(int U=I>>5;U<=((I+1)>>5);++U)
                        Extras[Row][FDeck::TileAt(U,V)]=1;
            };
            const int TopRow=Row*Step, Bottom=std::min(H-1,TopRow+Step-1);
            for(int Start=0;Start<W;Start+=Step)
            {
                const int End=std::min(W-1,Start+Step-1);
                auto RayAt=[&](int I,int J){
                    FWeatherRays Ray;
                    Ray.Trace(Ground,Cloud,Left+(I+.5)*SpanX/W,Top+(J+.5)*SpanY/H,Longitude);
                    return Ray;
                };
                bool Safe=Start<End && TopRow<Bottom;
                auto Shift=[&](int I,int J){
                    const auto& P=Screen[J*W+I];
                    if(P.X< -1.f || P.Scale>7.25f) {Safe=false;return FWeatherRays{};}
                    auto R=RayAt(I,J);
                    if(R.GroundX< -1.f || R.GroundY<65.f || R.GroundY>Rows-65.f) Safe=false;
                    R.CloudX-=P.X; R.CloudY-=P.Y; R.GroundX-=P.X; R.GroundY-=P.Y;
                    if(std::abs(R.GroundX)>5.f || std::abs(R.GroundY)>5.f ||
                       std::abs(R.CloudX)>5.f || std::abs(R.CloudY)>5.f) Safe=false;
                    return R;
                };
                const auto A=Shift(Start,TopRow),B=Shift(End,TopRow),C=Shift(Start,Bottom),D=Shift(End,Bottom);
                auto Near=[&](FWeatherRays P){
                    return std::abs(P.GroundX-A.GroundX)<.09f && std::abs(P.GroundY-A.GroundY)<.09f;
                };
                Safe=Safe && Near(B) && Near(C) && Near(D);
                auto Blend=[](FWeatherRays U,FWeatherRays V,float F){
                    return FWeatherRays{Mix(U.CloudX,V.CloudX,F),Mix(U.CloudY,V.CloudY,F),
                                        Mix(U.GroundX,V.GroundX,F),Mix(U.GroundY,V.GroundY,F)};
                };
                for(int J=TopRow;J<=Bottom;++J)
                {
                    const float F=float(J-TopRow)/std::max(1,Bottom-TopRow);
                    const auto L=Blend(A,C,F),R=Blend(B,D,F);
                    for(int I=Start;I<=End;++I)
                    {
                        const int K=J*W+I;
                        const auto& P=Screen[K];
                        if(P.X< -1.f) {Rays[K]=FWeatherRays{};continue;}
                        if(!Safe)
                        {
                            const auto Exact=RayAt(I,J);
                            Rays[K]=Exact;
                            Mark(P,Exact.CloudX,Exact.CloudY);
                            Mark(P,Exact.GroundX,Exact.GroundY);
                            continue;
                        }
                        const auto Delta=Blend(L,R,float(I-Start)/(End-Start));
                        Rays[K]={P.X+Delta.CloudX,P.Y+Delta.CloudY,P.X+Delta.GroundX,P.Y+Delta.GroundY};
                    }
                }
            }
        });
        for(const auto& Extra:Extras)
            for(int K=0;K<FDeck::Count;++K) Needed[K]|=Extra[K];
    }
    template<class TSave,class TParallel>
    void Paint(const FWeather& Field,const FRelief& Relief,double Epoch,double Seconds,float Range,
               float Flashes,bool Cinema,TSave Save,TParallel Parallel,int FirstPair=0,int EndPair=-1)
    {
        if(EndPair<0) EndPair=Height/2;
        if(FirstPair>=EndPair) return;
        if(FirstPair==0)
        {
            Pair.Select(Seconds);
            const FInstant First(Field,Pair.A.Slot/6.),Last(Field,Pair.B.Slot/6.);
            Parallel(FDeck::Count,[&](int K){
                if(!Needed[K]) return;
                if(!Pair.A.Ready[K]) Pair.A.Bake(First,K);
                if(!Pair.B.Ready[K]) Pair.B.Bake(Last,K);
            });
        }
        const FSky Sky(Field,Pair,Relief,Epoch,Seconds,Range,Flashes);
        Parallel(EndPair-FirstPair,[&](int Offset){
            // Interleave eight bands to spread the cost of the cloud-dense
            // horizon and empty sky across the same number of display ticks.
            int Index=FirstPair+Offset;
            const int Pairs=Height/2;
            if(EndPair-FirstPair<Pairs)
            {
                const int Band=Index%8;
                Index=Band*(Pairs/8)+std::min(Band,Pairs%8)+Index/8;
            }
            const int Row=Index*2;
            for(int K=Row*Width;K<(Row+2)*Width;++K)
            {
                auto& P=Screen[K];
                if(P.X>=-1.f) P.D=Pair.Sample(P.X,P.Y);
            }
            for(int J=Row;J<Row+2;++J)
            for(int I=0;I<Width;++I)
            {
                const int K=J*Width+I;
                const auto& P=Screen[K];
                if(P.X< -1.f) {Save(K,FInk{});continue;}
                const auto& X=Screen[J*Width+(I^1)];
                const auto& Y=Screen[(J^1)*Width+I];
                const float Delta=(X.X< -1.f?0.f:std::abs(P.D-X.D))+(Y.X< -1.f?0.f:std::abs(P.D-Y.D));
                Save(K,Sky.Paint(P.X,P.Y,P.D,Delta,P.Scale,Cinema,Rays.empty()?nullptr:&Rays[K]));
            }
        });
    }
};
}

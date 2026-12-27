#pragma once
#include "ChartLens.h"
#include "WeatherInk.h"

// Perspective sunlight and the two thin atmospheric shells from world.js.
// Camera vectors and normals are local east, north and vertical. All units
// match the chart sphere (100.0 to Earth's surface).
struct FChartLight
{
    const FChartLens& Lens;
    double East,North,Up,SunEye;
    float Fade;

    FChartLight(const FChartLens& Camera,double E,double N,double U):
        Lens(Camera),East(E),North(N),Up(U)
    {
        const double H=Lens.Up*Lens.Cp-Lens.Depth*Lens.Sp;
        SunEye=(E*Lens.Sh+N*Lens.Ch)*H+U*(Lens.Depth*Lens.Cp+Lens.Up*Lens.Sp);
        Fade=WatchWeather::Smooth(12.f,25.f,float(Lens.Distance));
    }

    // Time intervals are in exercise seconds, never frames of wall time.
    // The end of the watch lies on an exact sample. No extrapolation.
    template<class TImage,class TRender>
    static float Blend(double Seconds,int& Earlier,int& Later,TImage& A,TImage& B,TRender Render)
    {
        const double Phase=std::clamp(Seconds,0.,86400.)/300.;
        const int First=int(Phase),Last=First+1;
        const float K=float(Phase-First);
        if(Later==First || Earlier==Last)
        {
            std::swap(Earlier,Later);
            std::swap(A,B);
        }
        if(Earlier!=First || !A) {A=Render(First,A); Earlier=First;}
        if(K>0.f && (Later!=Last || !B)) {B=Render(Last,B); Later=Last;}
        return K;
    }

    // The legacy day shader added 19% of the difference from a coarser
    // mip. Cache a signed luminance residual in each JPEG's unused alpha
    // byte, so the chart gets the same bilinear footprint as the colour.
    // Original RGB is shared unchanged with the briefing and camera.
    template<class TPixel,class TParallel>
    static void CacheContrast(TPixel* Pixels,int Width,int Height,bool Wrap,TParallel Parallel)
    {
        if(!Pixels || Width<=0 || Height<=0) return;
        auto Luma=[](const TPixel& P){return (54*P.R+183*P.G+19*P.B+128)>>8;};
        // Five-tap separable smoothing approximates the 1.3/1.55 LOD
        // samples on the two mosaics. Only the global image is cyclic.
        std::vector<std::uint8_t> Rows(Width*Height);
        Parallel(Height,[&](int Y){
            const TPixel* Row=Pixels+Y*Width;
            auto Read=[&](int X){
                if(Wrap && Width>=2) X=X<0?X+Width:X>=Width?X-Width:X;
                else X=std::clamp(X,0,Width-1);
                return Luma(Row[X]);
            };
            int A=Read(-2),B=Read(-1),C=Read(0),D=Read(1);
            for(int X=0;X<Width;++X)
            {
                const int E=Read(X+2);
                Rows[Y*Width+X]=(A+4*B+6*C+4*D+E+8)>>4;
                A=B; B=C; C=D; D=E;
            }
        });
        Parallel(Height,[&](int Y){
            auto Row=[&](int J){return Rows.data()+Width*std::clamp(J,0,Height-1);};
            const auto *A=Row(Y-2),*B=Row(Y-1),*C=Row(Y),*D=Row(Y+1),*E=Row(Y+2);
            for(int X=0;X<Width;++X)
            {
                auto& P=Pixels[Y*Width+X];
                const int Local=(A[X]+4*B[X]+6*C[X]+4*D[X]+E[X]+8)>>4;
                P.A=std::uint8_t(std::clamp(128+3*(Luma(P)-Local),0,255));
            }
        });
    }

    // Smooth transfer curves shared by each pixel. The tables include
    // endpoints and interpolate between samples, preserving faint tones
    // along the terminator without several million per-frame power calls.
    struct FTransfer
    {
        std::array<float,257> Linear;
        std::array<float,4097> Display;
        FTransfer()
        {
            for(int I=0;I<=256;++I)
            {
                const float X=float(I)/256.f;
                Linear[I]=X<=.04045f?X/12.92f:std::pow((X+.055f)/1.055f,2.4f);
            }
            for(int I=0;I<=4096;++I)
            {
                const float X=float(I)/4096.f;
                Display[I]=X<=.0031308f?12.92f*X:1.055f*std::pow(X,1.f/2.4f)-.055f;
            }
        }
        template<size_t N> static float Read(const std::array<float,N>& Table,float Value)
        {
            const float X=WatchWeather::Unit(Value)*float(N-1);
            const int I=std::min(int(N-2),int(X));
            return WatchWeather::Mix(Table[I],Table[I+1],X-I);
        }
    };

    // On a miss the ray never reaches the surface. Intersect the back of
    // each atmospheric shell in the original lens, then use its local sun
    // elevation for the tint. Never light the entire night edge blue.
    WatchWeather::FInk Rim(double X,double Y,double Limb) const
    {
        using namespace WatchWeather;
        if(Limb>=.026169 || Fade<=0.f) return {};
        const double Radius=100.*std::sqrt(1.+Limb);
        const float Altitude=float(Radius-100.);
        X/=Lens.Focus; Y/=-Lens.Focus;
        const double A=1.+X*X+Y*Y, B=Lens.Depth-Y*Lens.Up;
        FInk Result;
        auto Add=[&](float Depth,float Strength)
        {
            if(Altitude>=Depth) return;
            const double Shell=100.+Depth;
            const double T=(B+std::sqrt(std::max(0.,A*(Shell*Shell-Radius*Radius))))/A;
            const double H=(Lens.Up+Y*T)*Lens.Cp-(Lens.Depth-T)*Lens.Sp;
            const double E=T*X*Lens.Ch+H*Lens.Sh;
            const double N=H*Lens.Ch-T*X*Lens.Sh;
            const double Z=(Lens.Depth-T)*Lens.Cp+(Lens.Up+Y*T)*Lens.Sp;
            const float Sun=float((E*East+N*North+Z*Up)/Shell);
            const float Dawn=std::exp(-12.f*std::abs(Sun));
            const float Day=Smooth(-.17f,.29f,Sun);
            const float Alpha=Fade*std::exp(-4.5f*Altitude)*(1.f-Smooth(.7f*Depth,Depth,Altitude))*
                              (1.34f*Strength)*(.065f+.935f*Day);
            const auto Hue=FInk::Display(Mix(.115f,.67f,Dawn),Mix(.31f,.26f,Dawn),Mix(.68f,.095f,Dawn),1.f);
            Result.R+=Hue.R*Alpha;
            Result.G+=Hue.G*Alpha;
            Result.B+=Hue.B*Alpha;
        };
        Add(.3f,.4f); Add(1.3f,.13f);
        return Result;
    }

    // Blend surface and scattering in linear light before the shared display
    // tone curve. Near grazing incidence the optical path gets longer, while
    // a dark hemisphere keeps only the underlying blue moonlight and lamps.
    WatchWeather::FInk Surface(float Mu,float Sun,float Sea,float Lights,float R,float G,float B,
                               WatchWeather::FRelief::FSwell Swell={}) const
    {
        using namespace WatchWeather;
        const float Daylight=Smooth(-.105f,.24f,Sun);
        const float Root=std::sqrt(std::max(Sun,0.f));
        const float Low=std::exp(-12.f*std::abs(Sun-.035f));
        const float Dusk=std::exp(-13.f*std::abs(Sun));
        const float Scatter=Smooth(-.15f,.08f,Sun)*(.43f+.57f*Root);
        const float Copper=Dusk*Smooth(-.16f,0.f,Sun);
        const float Air=Mix(1.25f,.62f,Mu)/std::sqrt(Mu*Mu+.006f);
        const float Transmit=std::exp(-.088f*Air*Fade);
        const float Distance=std::sqrt(float(Lens.Offset)+10000.f*Mu*Mu)-100.f*Mu;
        const float ViewSun=float(SunEye-100.*Sun)/std::max(.01f,Distance);
        const float Specular=Unit((Sun+Mu)/std::sqrt(std::max(.0001f,2.f+2.f*ViewSun)));
        const float Glint=Specular>.92f ? Sea*Smooth(0.f,.2f,Sun)*std::pow(Specular,188.f) : 0.f;
        const float Core=Unit((Lights-.024f)/.976f);
        const float Lamps=Smooth(0.f,.15687f,.05234f-Sun);
        const float Density=Smooth(.015f,.44f,Lights);
        const float Glow=Core*std::sqrt(std::sqrt(Core))*(.26f+.74f*Density)*Lamps;
        const float Haze=Lights*Density*Lamps;
        static const FTransfer Tone;
        auto Decode=[](float V){return FTransfer::Read(Tone.Linear,V/255.f);};
        R=Decode(R); G=Decode(G); B=Decode(B);
        const float Luma=.213f*R+.715f*G+.072f*B;
        auto Channel=[&](float Day,float Dark,float Glare,float Warm,float Reflection,
                         float Lamp,float Halo,float Sky,float Tint,float Horizon)
        {
            float Lit=Day*(.15f+.85f*Root)+Glare*Glint*(1.f+.77f*Swell.Flow+.39f*Swell.Ripple);
            Lit=Lit*Mix(1.f,Warm,Low)+Low*Reflection*(.38f+Glint);
            const float Color=Mix(Dark,Lit,Daylight)+Lamp*Glow+Halo*Haze;
            const float HazeColor=Mix(Sky,Tint,Dusk)*Scatter+Horizon*Copper;
            return Mix(HazeColor,Color,Transmit);
        };
        const float Current=1.f+.26f*Swell.Flow*Daylight;
        const float Red=Mix(std::max(.005f,1.23f*Mix(R,Luma,.18f)),.0045f*Current+.64f*std::min(.034f,R),Sea);
        const float Green=Mix(std::max(.01f,1.20f*Mix(G,Luma,.18f)),.017f*Current+.94f*std::min(.091f,G),Sea);
        const float Blue=Mix(std::max(.007f,1.19f*Mix(B,Luma,.18f)),.034f*Current+.84f*std::min(.102f,B),Sea);
        return FInk::Mapped([](float X){return FTransfer::Read(Tone.Display,X);},
            Channel(Red,.072f*Red+.002f,.44f,1.54f,.08f,Mix(.48f,.87f,Core*Core),.12f,.19f,.44f,.23f),
            Channel(Green,.134f*Green+.005f,.42f,.86f,.029f,Mix(.16f,.56f,Core*Core),.046f,.36f,.19f,.058f),
            Channel(Blue,.203f*Blue+.012f,.38f,.56f,.007f,Mix(.033f,.29f,Core*Core),.012f,.69f,.09f,.009f),1.f);
    }
};

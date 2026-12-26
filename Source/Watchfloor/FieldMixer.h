#pragma once
// Nonmusical effects from the supplied jet-sound.js and sound.js. The
// listener clock is the stream's sample count, never the exercise rate.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>

namespace WatchFX
{
constexpr int Hz=48000;
constexpr double Tau=6.283185307179586;
using Samples=std::vector<std::int16_t>;
using Wave=std::vector<float>;
inline double Random(std::uint32_t& Seed)
{
    Seed=Seed*1664525u+1013904223u;
    return Seed/4294967296.;
}

// The original seamless 12-second pressure wave at 8 kHz. Four bands
// overlap independently. Each pulse comes to rest on both ends.
inline Wave Exhaust()
{
    Wave Data(12*8000);
    std::uint32_t Seed=8391;
    struct FBand { double Low, High, Amplitude; };
    const FBand Bands[]={{46,96,1},{97,176,.75},{180,320,.54},{320,660,.39}};
    for(const auto& B:Bands)
    {
        for(std::size_t At=0;At<Data.size();)
        {
            const double F=B.Low+Random(Seed)*(B.High-B.Low);
            const int Length=int(std::round((3.+4.*Random(Seed))*8000./F));
            const double Step=Tau*F/8000., Strength=B.Amplitude*(.35+Random(Seed));
            for(int I=0;I<Length;++I)
            {
                const double T=double(I)/Length,E=4.*T*(1.-T);
                Data[(At+I)%Data.size()]+=Strength*E*E*std::sin(Step*I*(1.1-.1*T));
            }
            At+=std::size_t(std::ceil(Length*(.06+.34*Random(Seed))));
        }
    }
    for(auto& V:Data) V=float(.82*std::tanh(.30*V));
    return Data;
}

struct Filter
{
    double B0=1.,B1=0.,B2=0.,A1=0.,A2=0.,Z1=0.,Z2=0.;
    // Web Audio takes low-pass Q in dB and band-pass Q as a ratio.
    void Set(double Frequency,bool Band,double Q)
    {
        const double W=Tau*Frequency/Hz,C=std::cos(W);
        const double Alpha=std::sin(W)/(2.*(Band?Q:std::pow(10.,Q/20.)));
        const double Inv=1./(1.+Alpha);
        B0=Inv*(Band?Alpha:.5*(1.-C));
        B1=Band?0.:2.*B0; B2=Band?-B0:B0;
        A1=-2.*C*Inv; A2=(1.-Alpha)*Inv;
    }
    double Apply(double X)
    {
        const double Y=B0*X+Z1;
        Z1=B1*X-A1*Y+Z2; Z2=B2*X-A2*Y;
        return Y;
    }
};
inline std::int16_t PCM(double V)
{
    return std::int16_t(std::lround(32767.*std::clamp(V,-1.,1.)));
}
inline double Read(const Wave& Data,double& Cursor,double Step)
{
    const auto I=std::size_t(Cursor);
    const double V=Data[I]+(Cursor-I)*(Data[I+1<Data.size()?I+1:0]-Data[I]);
    Cursor+=Step;
    if(Cursor>=Data.size()) Cursor-=Data.size();
    return V;
}
inline void Approach(double& Value,double Target,double Dt,double Constant)
{
    Value+=(Target-Value)*(1.-std::exp(-Dt/Constant));
}

struct Channel
{
    Filter Tone;
    double At=0.,Frequency=350.,Level=0.,Left=0.,Right=0.;
    void Prepare(double Pitch,double Gain,double Pan,bool Band,double Dt)
    {
        Approach(Frequency,Pitch,Dt,.45);
        Approach(Level,Gain,Dt,.55);
        Tone.Set(Frequency,Band,.65);
        Left=Level*std::cos((1.+Pan)*Tau/8.);
        Right=Level*std::sin((1.+Pan)*Tau/8.);
    }
};
struct Target
{
    double Jet=0.,Pitch=1.,Pan=0.,Cutoff=350.;
    double Ambient=0.,Wind=0.,Rain=0.,Thunder=0.;
    bool Sea=false;
};

struct Mixer
{
    Wave JetWave,Noise;
    Target Goal;
    Filter Engine;
    Channel Bed[5];
    double Time=0.,Direct=0.,Tail=0.,Level=0.,Pitch=1.,Cutoff=350.,Pan=0.,Fade=0.;
    bool Pass=false;
    double Weather=0.;

    void Reset()
    {
        Time=Direct=Tail=Level=Pan=Fade=Weather=0.;
        Pitch=1.; Cutoff=350.; Pass=false;
        Engine=Filter{};
        for(auto& C:Bed) { C.Level=0.; C.Tone=Filter{}; }
    }
    bool Needed() const { return Goal.Ambient>0. || Goal.Jet>0. || Fade>0.; }

    Samples Render(int Frames)
    {
        if(Goal.Jet>0. && !Pass)
        {
            if(JetWave.empty()) JetWave=Exhaust();
            Direct=std::fmod(Time,12.)*8000.; Tail=std::fmod(Time+4.7,12.)*8000.;
            Pitch=1.; Level=0.; Engine=Filter{}; Pass=true;
        }
        if(Goal.Jet>0.) Fade=.6;
        else Pass=false;
        if(Goal.Ambient>0. && Noise.empty())
        {
            std::uint32_t Seed=5811;
            Noise.resize(7*Hz);
            for(auto& V:Noise) V=float(2.*Random(Seed)-1.);
            const double Initial[]={240.,1200.,470.,3200.,110.};
            for(int I=0;I<5;++I) { Bed[I].Frequency=Initial[I]; Bed[I].At=Random(Seed)*Noise.size(); }
        }
        Samples Out(std::size_t(Frames)*2);
        for(int Start=0;Start<Frames;Start+=128)
        {
            const int End=std::min(Frames,Start+128);
            const double Dt=double(End-Start)/Hz;
            Approach(Weather,.13*Goal.Ambient,Dt,.02);
            if(Goal.Ambient>0.)
            {
                const double Phase=Time*.73+.43*std::sin(Time*.21);
                const double WaveHeight=.5+.5*std::sin(Phase);
                const double Crest=std::pow(.5+.5*std::sin(Phase-.65),3.);
                const double Gust=.5+.28*std::sin(Time*.39)+.22*std::sin(Time*.93);
                const double Wind=std::min(1.,Goal.Wind/20.);
                Bed[0].Prepare(Goal.Sea?260.+270.*WaveHeight:200.,Goal.Sea?.31+.25*WaveHeight:.085+.19*Wind,-.22,false,Dt);
                Bed[1].Prepare(980.+650.*Crest,Goal.Sea?.023+.105*Crest:.084*Wind*Crest,.32,true,Dt);
                Bed[2].Prepare(380.+360.*Gust+240.*Wind,(Goal.Sea?.075+.115*Gust:.018)+Wind*(.075+.08*Gust),-.37,true,Dt);
                Bed[3].Prepare(2400.+1700.*Goal.Rain,.14*Goal.Rain,.14,true,Dt);
                Bed[4].Prepare(90.+70.*WaveHeight,.69*Goal.Thunder,.12,false,Dt);
            }
            if(Fade>0.)
            {
                Approach(Level,Goal.Jet,Dt,Pass?.24:.075);
                if(Pass)
                {
                    Approach(Pitch,Goal.Pitch,Dt,.16);
                    Approach(Cutoff,Goal.Cutoff,Dt,.2);
                    Approach(Pan,Goal.Pan,Dt,.1);
                }
                Engine.Set(Cutoff,false,-3.);
            }
            const double JetL=Level*std::cos((1.+Pan)*Tau/8.),JetR=Level*std::sin((1.+Pan)*Tau/8.);
            constexpr double Speeds[]={.831,1.013,.967,1.117,.728};
            for(int N=Start;N<End;++N)
            {
                double L=0.,R=0.;
                if(Goal.Ambient>0.)
                {
                    for(int I=0;I<5;++I)
                    {
                        auto& C=Bed[I];
                        const double V=C.Tone.Apply(Read(Noise,C.At,Speeds[I]))*Weather;
                        L+=V*C.Left; R+=V*C.Right;
                    }
                }
                if(Fade>0.)
                {
                    const double V=Engine.Apply(.88*Read(JetWave,Direct,Pitch/6.)+.32*Read(JetWave,Tail,.927*Pitch/6.));
                    L+=JetL*V; R+=JetR*V;
                }
                Out[N*2]=PCM(L); Out[N*2+1]=PCM(R);
            }
            Time+=Dt;
            if(!Pass) Fade=std::max(0.,Fade-Dt);
        }
        return Out;
    }
};

// Two mechanical clicks from the original shutter, including a softer
// return stroke after 64 ms. There is no musical oscillator or score.
inline Samples Shutter(double Volume,std::uint32_t Seed)
{
    Samples Out(Hz*119/1000);
    for(int I=0;I<2;++I)
    {
        Filter Tone;
        Tone.Set(I?1250.:2800.,true,.65);
        const int Delay=I?Hz*64/1000:0;
        const double Peak=I?.58:.74;
        for(int N=0;N<Hz*55/1000;++N)
        {
            const double T=double(N)/Hz;
            const double Gain=T<.002?Peak*T/.002:Peak*std::pow(.0001/Peak,(T-.002)/.053);
            Out[Delay+N]=PCM(.13*Volume*Gain*Tone.Apply(2.*Random(Seed)-1.));
        }
    }
    return Out;
}
}

#pragma once
// Local 32 kbps mono speech supplied with the original exercise. Each
// phrase has an independent MP3 stream. No input comes from the network.
#include "dr_libs_mp3decoder.h"
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

namespace WatchRadio {
constexpr int Hz=16000;
using Samples=std::vector<std::int16_t>;
inline bool Phrase(Samples& Out,const unsigned char* Data,int Bytes)
{
    if(Bytes<144 || Bytes>256000 || Bytes%144!=0) return false;
    FMP3Decoder Decoder;
    int Left=Bytes;
    float PCM[2304];
    std::size_t Start=Out.size();
    while(Left>0)
    {
        FMP3Decoder::FFrameInfo Info;
        int Count=Decoder.Decode(&Info,PCM,2304,Data,Left);
        if(Info.NumFrameBytes!=144 || Info.SampleRate!=Hz || Info.NumChannels!=1 ||
            Info.BitrateKbps!=32 || Info.Layer!=3 || Count!=576) return false;
        for(int I=0;I<Count;++I)
        {
            if(!std::isfinite(PCM[I])) return false;
            Out.push_back(std::int16_t(std::lround(std::clamp(PCM[I],-1.f,1.f)*32767.f)));
        }
        Data+=Info.NumFrameBytes;
        Left-=Info.NumFrameBytes;
    }
    return Out.size()==Start+std::size_t(Bytes)*4;
}

// Original 55 ms lead, 40 ms overlap and a quiet band-limited squelch
// under the already-filtered voice. Report the complete playback length.
inline Samples Mix(const std::vector<Samples>& Parts)
{
    std::size_t Length=Hz*15/100;
    for(const auto& P:Parts) Length+=P.size();
    Samples Output(Length);
    std::uint32_t Noise=30313;
    double Prior=0.,One=0.,Two=0.;
    const double W=2.*3.141592653589793*1800./Hz,Alpha=std::sin(W)/1.5;
    for(std::size_t I=0;I<Length;++I)
    {
        Noise=Noise*1664525u+1013904223u;
        const double Edge=double(std::min(I,Length-I-1))/Hz;
        const double X=(Noise/2147483648.-1.)*(.021+.13*std::exp(-40.*Edge));
        const double Y=(Alpha*X+Prior+2.*std::cos(W)*One-(1.-Alpha)*Two)/(1.+Alpha);
        Prior=-Alpha*X; Two=One; One=Y;
        Output[I]=std::int16_t(std::clamp(Y,-1.,1.)*32767.);
    }
    std::size_t At=Hz*55/1000;
    for(const auto& P:Parts)
    {
        for(std::size_t I=0;I<P.size();++I)
            Output[I+At]=std::int16_t(std::clamp(int(Output[I+At])+int(P[I]),-32768,32767));
        At+=P.size()-std::min<std::size_t>(P.size(),Hz*4/100);
    }
    return Output;
}
}

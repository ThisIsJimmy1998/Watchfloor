// The Python driver feeds the pinned source’s raw grayscale bytes on stdin.
#include "NightAtlas.h"
#include <cassert>
#include <chrono>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <iterator>
#include <zlib.h>

using Byte=std::uint8_t;
using Clock=std::chrono::steady_clock;
constexpr int W=FNightAtlas::Width,H=FNightAtlas::Height;
static bool Expand(Byte* Out,int Size,const Byte* In,int Packed)
{
    uLongf N=Size;
    return uncompress(Out,&N,In,Packed)==Z_OK && N==uLongf(Size);
}
static double Reference(const std::vector<Byte>& Pixels,int Width,int Height,double U,double V)
{
    // Independent bilinear sampler with a periodic longitude axis.
    const double X=U*Width-.5,Y=std::clamp(V*Height-.5,0.,Height-1.);
    int I=int(std::floor(X)),J=int(std::floor(Y));
    auto At=[&](int C,int R){return Pixels[std::min(R,Height-1)*Width+((C%Width)+Width)%Width];};
    auto Row=[&](int R){return At(I,R)*(1.-(X-I))+At(I+1,R)*(X-I);};
    return Row(J)*(1.-(Y-J))+Row(J+1)*(Y-J);
}
int main(int argc,char** argv)
{
    assert(argc==2);
    std::ifstream Input(argv[1],std::ios::binary);
    assert(Input);
    std::vector<Byte> File(std::istreambuf_iterator<char>(Input),{});
    FNightAtlas Lights;
    const int Size=int(File.size());
    assert(Size>24 && Size<4000000);
    const auto Start=Clock::now();
    assert(Lights.Load(File.data(),Size,Expand));
    assert(Lights.Ready());
    std::printf("Loaded %d bytes in %.2f ms\n",Size,std::chrono::duration<double,std::milli>(Clock::now()-Start).count());
    std::vector<Byte> Source(W*H),Reduced(W/3*(H/3));
    std::cin.read(reinterpret_cast<char*>(Source.data()),Source.size());
    assert(std::cin);
    int Lit=0,Dim=0;
    for(int Y=0;Y<H;++Y) for(int X=0;X<W;++X)
    {
        const Byte C=Source[Y*W+X];
        assert(C==Lights.Texel(X,Y));
        Lit+=C!=0;
        Dim+=C==1;
    }
    assert(Lit==3422570);
    for(int Y=0;Y<H;Y+=3) for(int X=0;X<W;X+=3)
    {
        int Sum=0;
        for(int J=0;J<3;++J) for(int I=0;I<3;++I) Sum+=Source[(Y+J)*W+X+I];
        const int Value=(Sum+4)/9;
        Reduced[Y/3*(W/3)+X/3]=Byte(Value);
        assert(std::abs(Lights.Sample((X+1.5)/W,(Y+1.5)/H,0.f)-Value)<.00003);
    }
    std::printf("%d exact source cells, %d lit, %d at 1/255, %zu exact distant cells.\n",W*H,Lit,Dim,Reduced.size());
    double Worst=0.;
    int Tested=0;
    auto Check=[&](double U,double V,float R)
    {
        const auto A=Reference(Source,W,H,U,V);
        const auto B=Reference(Reduced,W/3,H/3,U,V);
        const auto K=std::clamp((R-12.5)/25.,0.,1.);
        const auto Expected=B+(A-B)*K*K*(3.-2.*K);
        const auto Value=Lights.Sample(U,V,R);
        assert(std::isfinite(Value) && Value>=0.f && Value<=255.f);
        Worst=std::max(Worst,std::abs(Value-Expected));++Tested;
    };
    // Probe both sides of the westernmost pixel centre, including
    // the last row of the area average where no further row exists.
    for(double U:{.5/W,1.5/W})
        for(double X:{std::nextafter(U,0.),U,std::nextafter(U,1.)})
            for(float R:{0.f,25.f,53.f})
                for(double V:{0.,.35,.5,1.-.5/H,1.}) Check(X,V,R);
    for(double V:{-.03,0.,.5/H,.35,1.-.5/H,1.,1.02})
        for(int I=0;I<W;++I)Check((I+.3)/W,V,53.f);
    for(double U:{-1.,-.000001,0.,.5/W,1.-.5/W,1.,1.000001,2.})
        for(int J=0;J<H;++J)Check(U,(J+.2)/H,56.f);
    for(int X=16;X<W;X+=16) for(int Y=16;Y<H;Y+=16) Check(double(X)/W,double(Y)/H,48.f);
    std::uint32_t State=91271;
    auto Random=[&](){State=1664525u*State+1013904223u;return State/4294967296.;};
    for(int K=0;K<500000;++K)
    {
        const auto U=Random()*3.-1.,V=Random()*1.04-.02;
        Check(U,V,float(Random()*53.));
        Check(U,V,12.5f);
        Check(U,V,37.5f);
    }
    std::printf("%d bilinear, zoom, seam, pole and block edge checks. Worst %.7f / 255.\n",Tested,Worst);
    assert(Worst<.0001);
    assert(!Lights.Load(nullptr,0,Expand) && !Lights.Ready());
    assert(!Lights.Load(File.data(),Size-1,Expand) && !Lights.Ready());
    for(int K:{0,4,6,8,10,12,16,20,Size-1}){
        File[K]^=1;
        assert(!Lights.Load(File.data(),Size,Expand) && !Lights.Ready());
        File[K]^=1;
    }
    auto BadMask=[](Byte* Out,int N,const Byte* In,int M){
        if(!Expand(Out,N,In,M)) return false;
        Out[35000]^=1;
        return true;
    };
    assert(!Lights.Load(File.data(),Size,BadMask) && !Lights.Ready());
    assert(Lights.Load(File.data(),Size,Expand) && Lights.Ready());
    std::puts("Rejected corrupt headers, damaged stream, truncated data and inconsistent tile count. Reload passed.");
}

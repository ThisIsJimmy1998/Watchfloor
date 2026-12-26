// clang++ -std=c++20 -O2 -ISource/Watchfloor Tests/ChartDetailTests.cpp -o /tmp/chart-detail
#include "ChartLight.h"
#include <cassert>
#include <cstdio>
#include <vector>

struct FPixel { std::uint8_t R,G,B,A; };
int main()
{
    constexpr int Weight[]={1,4,6,4,1};
    auto Reverse=[](int N,auto Fn){while(N>0) Fn(--N);};
    auto Forward=[](int N,auto Fn){for(int J=0;J<N;++J) Fn(J);};
    int Count=0;
    for(bool Wrap:{false,true}) for(int H:{1,2,17}) for(int W:{1,2,3,22,91})
    {
        std::vector<FPixel> Image;
        for(int K=0;K<W*H;++K) Image.push_back({std::uint8_t(K*39),std::uint8_t(K*173),std::uint8_t(K*57),255});
        auto Original=Image;
        FChartLight::CacheContrast(Image.data(),W,H,Wrap,Reverse);
        FChartLight::CacheContrast(Image.data(),W,H,Wrap,Forward);
        auto Luma=[&](int X,int Y)
        {
            int I=Wrap?((X%W+W)%W):std::clamp(X,0,W-1);
            const auto& P=Original[W*std::clamp(Y,0,H-1)+I];
            return (54*P.R+183*P.G+19*P.B+128)/256;
        };
        for(int Y=0;Y<H;++Y) for(int X=0;X<W;++X)
        {
            int Sum=0;
            for(int J=0;J<5;++J)
            {
                int Row=0;
                for(int I=0;I<5;++I) Row+=Luma(X+I-2,Y+J-2)*Weight[I];
                Sum+=(Row+8)/16*Weight[J];
            }
            auto A=Image[Y*W+X],B=Original[Y*W+X];
            assert(A.R==B.R && A.G==B.G && A.B==B.B);
            assert(A.A==std::clamp(128+3*(Luma(X,Y)-(Sum+8)/16),0,255));
            ++Count;
        }
    }
    std::vector<FPixel> Solid(117,FPixel{66,109,252,0});
    FChartLight::CacheContrast(Solid.data(),13,9,true,Forward);
    for(auto P:Solid) assert(P.A==128);
    std::printf("%d chart detail samples preserve RGB, edge conditions and repeatability.\n",Count);
}

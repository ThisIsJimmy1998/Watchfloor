#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

// Three fixed-lens feeds. A sheet contains separately rendered poses
// in reading order (eyelids closed, open vowel, rounded vowel, teeth).
// Register the whole crop at one magnification. No deformation of the face.
namespace WatchCall
{
using Byte=std::uint8_t;
constexpr int Width=1672,Height=941,Cell=627;
struct FRegister
{
    float X,Y,Scale; // top left of a sheet cell in the camera, pixels
    float EyesX,EyeY,HalfIPD,LipX,LipY;
};
constexpr FRegister Camera[]={
    {616.4f,230.f,.794f,324,171,108,329,424},
    {552.4f,215.f,.866f,319,145,113,322,380},
    {580.f,221.f,.797f,341,169,119,342,423}
};
inline float Ease(float F)
{
    F=std::clamp(F,0.f,1.f);
    return F*F*(3.f-2.f*F);
}

// Each participant has their own repeatable blink intervals. The handover,
// captions, eyelids and voice all pause and seek on the same clock.
inline float Blink(int Speaker,double Ms)
{
    constexpr int Times[][6]={{2410,6580,9760,14840,18380,22270},
                              {1270,4810,8840,11810,17230,21080},
                              {3630,7020,10810,11230,16130,19460}};
    const int T=int(Ms)%24000;
    for(int Start:Times[Speaker])
    {
        const int D=T-Start;
        if(D>=0 && D<=161) return D<43?Ease(D/43.f):1.f-Ease((D-85)/76.f);
    }
    return 0;
}

struct FPatch
{
    int X=0,Y=0,W=0,H=0,Last=0;
    std::vector<Byte> Poses[4];

    void Prepare(int I,bool Eyes,const Byte* Base,const Byte* Sheet)
    {
        const auto& C=Camera[I];
        const float CX=Eyes?C.EyesX:C.LipX,CY=Eyes?C.EyeY+6:C.LipY+21;
        const float RX=Eyes?105.f:153.f,RY=Eyes?60.f:107.f;
        const int HalfX=int(std::ceil(C.Scale*(RX+(Eyes?C.HalfIPD:0))))+2;
        const int HalfY=int(std::ceil(C.Scale*RY))+2;
        X=int(C.X+CX*C.Scale)-HalfX; Y=int(C.Y+CY*C.Scale)-HalfY;
        W=HalfX*2; H=HalfY*2;
        Poses[0].resize(W*H*4);
        for(int V=0;V<H;++V)
            std::copy_n(Base+4*((Y+V)*Width+X),W*4,Poses[0].data()+V*W*4);
        std::vector<float> Feather(W*H);
        for(int K=1;K<=(Eyes?1:3);++K)
        {
            const int Tile=Eyes?0:K;
            auto& Pose=Poses[K];
            Pose=Poses[0];
            float Cast[3]={};
            int N=0;
            for(int V=0;V<H;++V) for(int U=0;U<W;++U)
            {
                const float SX=(X+U-C.X)/C.Scale, SY=(Y+V-C.Y)/C.Scale;
                const float DX=(std::abs(SX-CX)-(Eyes?C.HalfIPD:0))/RX,DY=(SY-CY)/RY;
                const float D=DX*DX+DY*DY;
                if(D>=1.f) continue;
                const int J=V*W+U;
                Feather[J]=1-Ease((D-.49f)/.51f);
                const int IX=int(SX),IY=int(SY);
                const int Offset=(IY+(Tile/2)*Cell)*Cell*2+IX+(Tile%2)*Cell;
                const float FX=SX-IX,FY=SY-IY;
                for(int A=0;A<3;++A)
                {
                    const auto* Src=Sheet+Offset*4+A;
                    const float Upper=Src[0]+FX*(Src[4]-Src[0]);
                    const float Lower=Src[Cell*8]+FX*(Src[Cell*8+4]-Src[Cell*8]);
                    Pose[4*J+A]=Byte(.5f+Upper+FY*(Lower-Upper));
                    // Estimate the local white balance in the surrounding skin.
                    if(D>.62f) Cast[A]+=std::clamp(int(Poses[0][4*J+A])-Pose[4*J+A],-32,32);
                }
                if(D>.62f) ++N;
            }
            for(auto& Component:Cast) Component=std::clamp(Component/std::max(1,N),-12.f,12.f);
            for(int J=0;J<W*H;++J) for(int A=0;A<3;++A)
            {
                const int P=4*J+A;
                const float Original=Poses[0][P];
                const float Value=Original+Feather[J]*(Pose[P]+Cast[A]-Original);
                Pose[P]=Byte(std::clamp(Value+.5f,0.f,255.f));
            }
        }
    }

    // Only the small patch that actually changed is queued to the renderer.
    // Each pending upload owns its bytes until the render thread consumes it.
    bool Mix(int A,int B,float Fraction,std::vector<Byte>& Out)
    {
        int Weight=std::clamp(int(Fraction*32+.5f),0,32);
        if(Weight==32) A=B;
        if(A==B || !Weight) { B=A; Weight=0; }
        const int Key=A*256+B*64+Weight;
        if(Key==Last || Poses[A].empty() || Poses[B].empty()) return false;
        Last=Key;
        Out=Poses[A];
        if(Weight) for(int P=0;P<W*H*4;++P)
            Out[P]=Byte((Poses[A][P]*(32-Weight)+Poses[B][P]*Weight+16)/32);
        return true;
    }
};
}

#include "CallAnimation.h"
#include <CoreGraphics/CoreGraphics.h>
#include <ImageIO/ImageIO.h>
#include <cassert>
#include <cstdio>
#include <string>

namespace
{
using namespace WatchCall;
std::vector<Byte> Read(const std::string& Path,int W,int H)
{
    auto* File=CGDataProviderCreateWithFilename(Path.c_str());
    assert(File);
    auto* Image=CGImageCreateWithPNGDataProvider(File,nullptr,false,kCGRenderingIntentDefault);
    assert(Image && int(CGImageGetWidth(Image))==W && int(CGImageGetHeight(Image))==H);
    auto* Space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    std::vector<Byte> Pixels(W*H*4);
    auto* Ctx=CGBitmapContextCreate(Pixels.data(),W,H,8,4*W,Space,kCGImageAlphaPremultipliedLast);
    assert(Ctx);
    CGContextDrawImage(Ctx,CGRectMake(0,0,W,H),Image);
    CGContextRelease(Ctx);
    CGColorSpaceRelease(Space);
    CGImageRelease(Image);
    CGDataProviderRelease(File);
    return Pixels;
}

void Verify(int I)
{
    const auto Stem="Content/Art/Call/"+std::to_string(I);
    const auto Image=Read(Stem+".png",Width,Height);
    const auto Sheet=Read(Stem+"-expressions.png",2*Cell,2*Cell);
    FPatch Lids,Lips;
    Lids.Prepare(I,true,Image.data(),Sheet.data());
    Lips.Prepare(I,false,Image.data(),Sheet.data());
    assert(Lids.Y+Lids.H<Lips.Y);
    for(const FPatch* Region:{&Lids,&Lips}) {
        const auto& R=*Region;
        assert(R.X>=0 && R.Y>=0 && R.X+R.W<=Width && R.Y+R.H<=Height);
        for(const auto& Pose:R.Poses) if(!Pose.empty()) {
            int Changed=0;
            for(int Y=0;Y<R.H;++Y) for(int X=0;X<R.W;++X) {
                const int N=4*(X+Y*R.W);
                const int Change=std::abs(int(Pose[N+1])-R.Poses[0][N+1]);
                if(Change>18) ++Changed;
                if(!X || X==R.W-1 || !Y || Y==R.H-1) assert(!Change);
            }
            if(&Pose!=&R.Poses[0]) assert(Changed>1200 && Changed<R.W*R.H/2);
        }
    }
    std::vector<Byte> Out;
    assert(!Lips.Mix(0,0,0,Out));
    for(int K=1;K<=3;++K) {
        assert(Lips.Mix(K,0,0,Out) && Out==Lips.Poses[K]);
        assert(!Lips.Mix(K,0,0,Out));
        assert(Lips.Mix(K,0,.5f,Out));
        assert(Out!=Lips.Poses[0] && Out!=Lips.Poses[K]);
    }
    assert(Lips.Mix(3,0,1,Out) && Out==Lips.Poses[0]);
    int Closures=0;
    for(int T=0;T<24000;++T) Closures+=Blink(I,T)>.9f;
    assert(Closures>230 && Closures<580 && Blink(I,0)==0);
    std::printf("Camera %d overlays, feather, neutral return and eyelids passed.\n",I+1);
}
}

int main()
{
    for(int I=0;I<3;++I) Verify(I);
}

#include "ChartAircraft.h"
#include <CoreGraphics/CoreGraphics.h>
#include <algorithm>
#include <cmath>
#include <vector>

namespace WatchPins
{
bool PaintAircraft(int Model,int Width,double Degrees,double Scale,std::uint8_t* RGBA)
{
    if(!RGBA || Model<0 || Model>4 || Width<8 || Width>512 || !std::isfinite(Degrees) ||
        !std::isfinite(Scale) || Scale<=0.) return false;
    // Oversample at the *displayed* angle. A post-rotation of a 24 px
    // bitmap loses antennae, tips and the narrow fork of the pusher.
    constexpr int Samples=4;
    const int N=Width*Samples;
    std::vector<std::uint8_t> Buffer(N*N*4,0);
    auto Space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    if(!Space) return false;
    auto C=CGBitmapContextCreate(Buffer.data(),N,N,8,N*4,Space,
        static_cast<CGBitmapInfo>(kCGImageAlphaPremultipliedLast)|kCGBitmapByteOrder32Big);
    CGColorSpaceRelease(Space);
    if(!C) return false;
    CGContextTranslateCTM(C,.5*N,.5*N);
    // Protect the stroke around the long swept wingtips even at 22px.
    const double Art=Width-4;
    CGContextScaleCTM(C,Samples*Art/50.,-Samples*Art/50.);
    CGContextRotateCTM(C,Degrees*3.141592653589793/180.);
    CGContextSetLineJoin(C,kCGLineJoinRound);
    CGContextSetLineCap(C,kCGLineCapRound);
    CGContextSetLineWidth(C,2.*Scale*50./Art);
    CGContextSetRGBStrokeColor(C,2./255,25./255,39./255,1.);
    CGMutablePathRef P=CGPathCreateMutable();
    enum ELayer { Outline,Enamel,Trim,Prop,Hub };
    const auto Paint=[&](ELayer Layer)
    {
        if(Layer==Outline || Layer==Prop)
        {
            CGContextAddPath(C,P);
            CGContextStrokePath(C);
        }
        constexpr unsigned Colors[]={0x75dcff,0xf2ffff,0x287699,0xd5f4ff,0xffc56d};
        const unsigned Rgb=Colors[Layer];
        CGContextSetRGBFillColor(C,(Rgb>>16)/255.,((Rgb>>8)&255)/255.,(Rgb&255)/255.,1.);
        CGContextAddPath(C,P);
        CGContextFillPath(C);
        CGPathRelease(P);
        P=CGPathCreateMutable();
    };
    switch(Model)
    {
#include "AircraftPaths.inl"
    }
    CGPathRelease(P);
    CGContextRelease(C);
    // Reduce in premultiplied space, then unassociate exactly once for
    // Slate's translucent blend. Empty samples contribute no edge halo.
    for(int Y=0;Y<Width;++Y) for(int X=0;X<Width;++X)
    {
        int Sum[4]={};
        for(int J=0;J<Samples;++J) for(int I=0;I<Samples;++I) {
            const auto* Pixel=Buffer.data()+((Samples*Y+J)*N+X*Samples+I)*4;
            for(int K=0;K<4;++K) Sum[K]+=Pixel[K];
        }
        auto* Out=RGBA+4*(Y*Width+X);
        for(int K=0;K<3;++K) Out[K]=Sum[3]?std::min(255,(255*Sum[K]+Sum[3]/2)/Sum[3]):0;
        Out[3]=(Sum[3]+Samples*Samples/2)/(Samples*Samples);
    }
    return true;
}
}

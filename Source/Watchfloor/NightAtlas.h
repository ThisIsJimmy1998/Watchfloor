#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <vector>

// NASA Black Marble, north-first equirectangular rows. WFN1 keeps the
// original linear grayscale samples in nonempty 16x16 blocks. A separate
// 3x3 area average removes subpixel flicker in distant views.
class FNightAtlas
{
    using Byte=std::uint8_t;
public:
    static constexpr int Width=13500,Height=6750,Side=16,Scale=3;
    static constexpr int Columns=(Width+Side-1)/Side,Rows=(Height+Side-1)/Side;
    static constexpr int SmallWidth=Width/Scale,SmallHeight=Height/Scale;
private:
    static constexpr int Tiles=Columns*Rows,Bitmap=(Tiles+7)/8;
    static constexpr int Area=Side*Side,Small=SmallWidth*SmallHeight;
    std::vector<Byte> Data;
    std::vector<std::uint16_t> Index;

    static float Filter(float A,float B,float C,float D,float X,float Y)
    {
        const float Top=A+(B-A)*X,Bottom=C+(D-C)*X;
        return Top+(Bottom-Top)*Y;
    }
    template<bool Full> float Read(double U,double V) const
    {
        constexpr int W=Full?Width:SmallWidth,H=Full?Height:SmallHeight;
        double X=U*W-.5;
        if(X<0. || X>=W)
        {
            X-=std::floor(X/W)*W;
            // A negative subpixel offset can round to exactly one full
            // turn after adding W. Both sides meet at column zero.
            if(X>=W) X=0.;
        }
        const double Y=std::clamp(V*H-.5,0.,double(H-1));
        const int I=int(X),J=int(Y);
        const float DX=float(X-I),DY=float(Y-J);
        const int Right=I+1==W?0:I+1,Down=std::min(J+1,H-1);
        if constexpr(Full)
        {
            // Most footprints reside in one block. The converter wraps the
            // final partial east block and clamps its southern counterpart.
            if(I%Side<Side-1 && J%Side<Side-1)
            {
                const int K=Index[J/Side*Columns+I/Side];
                if(!K) return 0.f;
                const auto* P=Data.data()+Bitmap+(K-1)*Area+(J%Side)*Side+I%Side;
                return Filter(P[0],P[1],P[Side],P[Side+1],DX,DY);
            }
            return Filter(Texel(I,J),Texel(Right,J),Texel(I,Down),Texel(Right,Down),DX,DY);
        }
        const auto* P=Data.data()+Data.size()-Small;
        return Filter(P[J*W+I],P[J*W+Right],P[Down*W+I],P[Down*W+Right],DX,DY);
    }
public:
    bool Ready() const {return !Index.empty();}

    template<class TInflate>
    bool Load(const Byte* Source,int Bytes,TInflate Inflate)
    {
        *this=FNightAtlas{};
        constexpr int Header=24;
        if(!Source || Bytes<=Header || std::memcmp(Source,"WFN1",4)) return false;
        auto U16=[&](int I){return int(Source[I])+(int(Source[I+1])<<8);};
        auto U32=[&](int I){return std::uint32_t(U16(I))+(std::uint32_t(U16(I+2))<<16);};
        if(U16(4)!=Width || U16(6)!=Height || U16(8)!=Side || U16(10)!=Scale) return false;
        const auto Active=U32(12);
        if(!Active || Active>65535 || U32(20)!=std::uint32_t(Bytes-Header)) return false;
        const int Expected=Bitmap+int(Active)*Area+Small;
        if(U32(16)!=std::uint32_t(Expected)) return false;
        FNightAtlas Next;
        Next.Data.resize(Expected);
        if(!Inflate(Next.Data.data(),Expected,Source+Header,Bytes-Header)) return false;
        Next.Index.resize(Tiles);
        std::uint32_t Count=0;
        for(int I=0;I<Tiles;++I)
            if(Next.Data[I>>3]&(1u<<(I&7)))
                Next.Index[I]=std::uint16_t(++Count);
        if(Count!=Active) return false;
        Data.swap(Next.Data);
        Index.swap(Next.Index);
        return true;
    }
    // I and J are valid pixel indices. The occupancy bit, never a
    // brightness threshold, selects the implicit zero block.
    Byte Texel(int I,int J) const
    {
        const int K=Index[J/Side*Columns+I/Side];
        return K?Data[Bitmap+(K-1)*Area+(J%Side)*Side+I%Side]:0;
    }
    // The caller supplies the local projected samples per degree, including
    // foreshortening near a pole or limb. Both levels share pixel centres.
    float Sample(double U,double V,float PixelsPerDegree) const
    {
        if(PixelsPerDegree<=12.5f) return Read<false>(U,V);
        const float Near=Read<true>(U,V);
        if(PixelsPerDegree>=37.5f) return Near;
        const float Far=Read<false>(U,V);
        const float K=(PixelsPerDegree-12.5f)*.04f;
        return Far+(Near-Far)*(K*K*(3.f-2.f*K));
    }
    // When one chart pixel spans several source texels, integrate the
    // light across that footprint. The distant and close maps use the
    // same centre. Fade to the original sample at native resolution.
    float ChartSample(double U,double V,float Resolution) const
    {
        const float Centre=Sample(U,V,Resolution);
        // The chart starts its glow transfer at .015. Keep all fainter
        // samples byte-exact and skip unnecessary additional taps there.
        constexpr float GlowStart=.015f*255.f;
        if(Centre<=GlowStart || Resolution>=37.5f) return Centre;
        const double D=.27/(360.*std::max(4.5f,Resolution));
        const float Neighborhood=.25f*(Sample(U-D,V-2.*D,Resolution)+Sample(U+D,V-2.*D,Resolution)+
                               Sample(U-D,V+2.*D,Resolution)+Sample(U+D,V+2.*D,Resolution));
        const float T=std::min(1.f,(37.5f-Resolution)*.08f);
        const float Weight=.40f*T*T*(3.f-2.f*T)*std::min(1.f,(Centre-GlowStart)*.125f);
        return Centre+(Neighborhood-Centre)*Weight;
    }
};

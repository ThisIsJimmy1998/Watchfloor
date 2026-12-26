#pragma once
// Native chart counterpart of weather-field.js and wide-weather.js.
// All coordinates are geodetic degrees. No dependence on the renderer,
// wall time, exercise RNG, or camera is allowed in the weather field.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>

namespace WatchWeather
{
inline constexpr double Radians=3.14159265358979323846/180.;
inline constexpr int Columns=2048,Rows=1024,Interval=600,MaxSystems=12;
template<class T> inline T Unit(T X) { return std::clamp(X,T(0),T(1)); }
template<class T> inline T Smooth(T A,T B,T X)
{
    const T F=Unit((X-A)/(B-A));
    return F*F*(T(3)-T(2)*F);
}
template<class T> inline T Mix(T A,T B,T K) { return A+(B-A)*K; }
inline double Square(double X) {return X*X;}
inline double Hash(int X,int Y,std::uint32_t Seed)
{
    std::uint32_t H=std::uint32_t(X)*374761393u+std::uint32_t(Y)*668265263u+Seed*2147483647u;
    H=(H^(H>>13u))*1274126177u;
    return ((H^(H>>16u))&0xffffffu)/16777216.;
}
inline double Noise(double X,double Y,std::uint32_t Seed)
{
    const int I=int(std::floor(X)),J=int(std::floor(Y));
    const double A=Smooth(0.,1.,X-I),B=Smooth(0.,1.,Y-J);
    return Mix(Mix(Hash(I,J,Seed),Hash(I+1,J,Seed),A),Mix(Hash(I,J+1,Seed),Hash(I+1,J+1,Seed),A),B);
}
template<int Layers> inline double Octaves(double X,double Y,std::uint32_t Seed)
{
    double Amount=0.;
    for(int I=0;I<Layers;++I) Amount+=Noise(X*(1<<I),Y*(1<<I),Seed+101u*I)/(1<<I);
    return Amount/(2.-2./(1<<Layers));
}

enum class EKind { Typhoon, Front, Cluster };
struct FSystem
{
    EKind Kind=EKind::Cluster;
    double Lat=0.,Lon=0.,DLat=0.,DLon=0.,First=0.,Last=0.,Peak=0.;
    double Radius=0.,Length=0.,Width=0.,Rotation=0.,Bend=0.,Spin=0.,Phase=0.;
};
struct FWeather
{
    std::uint32_t Seed=0;
    double East=0.,North=0.,Base=.37,Gain=2.3;
    int Count=0;
    std::array<FSystem,MaxSystems> Systems{};
};
struct FInstant
{
    FWeather Field;
    double Hours=0.,East=0.,North=0.;
    explicit FInstant(const FWeather& Input,double At): Field(Input),Hours(At)
    {
        East=Field.East*At;
        North=Field.North*At;
        for(int I=0;I<Field.Count;++I)
        {
            auto& M=Field.Systems[I];
            M.Lon+=M.DLon*At;
            M.Lat+=M.DLat*At;
            if(M.Kind==EKind::Typhoon) continue;
            const double Age=M.Last>M.First ? (At-M.First)/(M.Last-M.First) : 0.;
            M.Peak*=Unit(std::min(Age,1.-Age)/.3);
        }
    }
    double Density(double Lat,double Lon) const
    {
        const auto S=Field.Seed;
        const double X=Lon-East,Y=Lat-North,A=X/3.2,B=Y/3.2;
        const double Warp=Noise(.7*A+9.,.7*B+9.,S+7u)-.5;
        const double Deck=.62*Octaves<4>(A+Warp,B-Warp,S)+
                          .38*Octaves<3>((Lon-1.1*East)/1.3+40.,(Lat-1.1*North)/1.3+40.,S+31u);
        const double Trough=.05*(std::exp(-Square((Lat-8.)/6.))-std::exp(-Square((Lat-22.)/5.)));
        const double Surroundings=Octaves<2>(X/9.+5.,Y/9.+5.,S+77u);
        double D=Unit((Deck+Trough+.55*(Surroundings-.5)-Field.Base)*Field.Gain)*.84;
        const double Parallel=111.2*std::cos(Lat*Radians);
        double Fine=-1.;
        for(int I=0;I<Field.Count;++I)
        {
            const auto& M=Field.Systems[I];
            if(M.Peak<=D) continue;
            const double DX=(Lon-M.Lon)*Parallel,DY=(Lat-M.Lat)*111.2,R2=DX*DX+DY*DY;
            // Beyond seven e-folding distances a system cannot affect even
            // one quantisation step of the eight-bit field texture.
            const double Limit=M.Kind==EKind::Typhoon?12.*M.Radius:7.*M.Radius;
            if(M.Kind!=EKind::Front && R2>Limit*Limit) continue;
            if(Fine<0.) Fine=.55+.45*Octaves<3>(X/.9+3.,Y/.9,S+55u);
            double V=0.;
            if(M.Kind==EKind::Typhoon && M.Radius>0.)
            {
                const double R=std::sqrt(R2)+1.e-6,Theta=R2<1.e-20?0.:std::atan2(DY,DX);
                const double Eye=1.-std::exp(-Square(R/26.));
                const double Spiral=.5+.5*std::cos(2.*(Theta+2.3*std::log(R/45.+1.)-M.Spin*Hours-M.Phase));
                V=Unit(1.05*std::exp(-Square(R/(.42*M.Radius)))*Eye+
                    .9*std::exp(-Square(R/(1.7*M.Radius)))*std::pow(Spiral,1.3)*(.5+.5*Fine));
            }
            else if(M.Kind==EKind::Front && M.Width>0. && M.Length>0.)
            {
                const double C=std::cos(M.Rotation),Sn=std::sin(M.Rotation);
                const double U=DX*C+DY*Sn;
                const double Across=-DX*Sn+DY*C+M.Bend*U*U/M.Length;
                const double Width=M.Width*(.7+.6*Noise(U/180.+3.,M.Length,S+5u));
                V=std::exp(-Square(Across/Width)-Square(Square(U/M.Length)))*(.4+.6*Fine);
            }
            else if(M.Radius>0.)
                V=std::exp(-R2/Square(M.Radius))*(.35+.65*Fine);
            D=std::max(D,Unit(V*M.Peak));
        }
        return D;
    }
    static double Join(double A,double B,double K)
    {
        return Unit(.32+(Mix(A,B,K)-.32)/std::sqrt(K*K+Square(1.-K)));
    }
    double World(double Lat,double Lon) const
    {
        if(Lon< -180. || Lon>=180.) Lon-=360.*std::floor((Lon+180.)/360.);
        const double Pole=Smooth(48.,66.,std::abs(Lat));
        double Polar=0.;
        if(Pole>0.)
        {
            const double R=90.-std::abs(Lat);
            Polar=Density(R*std::sin(Lon*Radians),(Lat>0.?400.:520.)+R*std::cos(Lon*Radians));
            if(Pole>=1.) return Polar;
        }
        double Value=Density(Lat,Lon);
        if(std::abs(Lon)>160.)
            Value=Join(Value,Density(Lat,Lon-std::copysign(360.,Lon)),.5*Smooth(160.,180.,std::abs(Lon)));
        return Pole>0.?Join(Value,Polar,Pole):Value;
    }
};

// Compute only visible tiles. Each of the two global slots costs 2 MiB.
// Longitude wraps, latitude clamps. A forward or reverse step keeps one slot.
struct FDeck
{
    static constexpr int Side=32,NX=Columns/Side,NY=Rows/Side,Count=NX*NY;
    using FMask=std::array<std::uint8_t,Count>;
    std::vector<std::uint8_t> Samples;
    FMask Ready{};
    int Slot=-1;
    void Reset(int Index)
    {
        if(Index==Slot) return;
        Slot=Index; Ready.fill(0); Samples.resize(Columns*Rows);
    }
    void Bake(const FInstant& At,int Tile)
    {
        const int I0=(Tile%NX)*Side,J0=(Tile/NX)*Side;
        for(int J=J0;J<J0+Side;++J)
        {
            const double Lat=90.-(J+.5)*180./Rows;
            for(int I=I0;I<I0+Side;++I)
                Samples[J*Columns+I]=std::uint8_t(.5+255.*At.World(Lat,(I+.5)*360./Columns-180.));
        }
        Ready[Tile]=1;
    }
    static int TileAt(int X,int Y) {return (X&(NX-1))+std::clamp(Y,0,NY-1)*NX;}
    float Sample(float X,float Y) const
    {
        const int I=int(std::floor(X)),J=int(std::floor(Y));
        const int A=I&(Columns-1),B=(I+1)&(Columns-1);
        const int R=std::clamp(J,0,Rows-1)*Columns,S=std::clamp(J+1,0,Rows-1)*Columns;
        return Mix(Mix(float(Samples[R+A]),float(Samples[R+B]),X-I),
                   Mix(float(Samples[S+A]),float(Samples[S+B]),X-I),Y-J)/255.f;
    }
};
struct FPair
{
    FDeck A,B;
    float Fraction=0.f;
    void Select(double Seconds)
    {
        const int Slot=int(std::floor(Seconds/Interval));
        if(B.Slot==Slot || A.Slot==Slot+1) std::swap(A,B);
        A.Reset(Slot); B.Reset(Slot+1);
        Fraction=float(Seconds/Interval-Slot);
    }
    float Sample(float X,float Y) const { return Mix(A.Sample(X,Y),B.Sample(X,Y),Fraction); }
};
}

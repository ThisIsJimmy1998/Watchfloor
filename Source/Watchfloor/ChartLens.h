#pragma once
#include <algorithm>
#include <cmath>

// The logical stage can grow arbitrarily tall during a window resize.
// Reduce both raster dimensions together before any width x height
// allocation. The atmosphere requires pairs of rows and columns.
struct FChartRasterSize
{
    int X,Y;
    static FChartRasterSize Fit(int Columns,double Rows,int Limit,int Unit=1)
    {
        if(Rows>Limit)
            return {Unit*std::max(1,int(std::round(Columns*(double(Limit)/Rows)/Unit))),Limit};
        return {Columns,Unit*std::max(1,int(std::round(Rows/Unit)))};
    }
};

// Same camera basis and units as the watchfloor theatre. Coordinates are
// local east, north, up at the aim point. Perspective paths, satellite
// altitudes, cloud masks and the ground share exactly one camera.
struct FChartLens
{
    static constexpr double Pi=3.14159265358979323846, Rad=Pi/180., Earth=100., Km=Earth/6371.0088;
    double Focus=1.,Distance=65.,S=0.,C=1.,Sp=0.,Cp=1.,Sh=0.,Ch=1.,Aim=100.,Depth=1.,Up=0.,Offset=0.;
    // Earth's preset looks at the centre. Like world.js, zoom about the
    // surface from the first gesture. Keep the centre ratio in snapshots,
    // so older saves and the preset itself retain their physical eye height.
    static double EarthPreset(double Aspect) { return 382./std::min(1.,Aspect); }
    static double EarthHeight(double Preset,float Zoom,double Factor=1.)
    {
        const double Limit=std::max(520.,Preset-Earth);
        const double Base=std::clamp(Preset/Zoom-Earth,7.,Limit);
        return std::clamp(Base*Factor,7.,Limit);
    }
    static float EarthStep(double Preset,float Zoom,double Factor)
    {
        return float(Preset/(Earth+EarthHeight(Preset,Zoom,Factor)));
    }
    // world.js keeps the ground in view when widening a followed shot.
    // An inward step or an outward gesture at the limit keeps its tilt.
    static double ZoomPitch(double Tilt,double Before,double After,bool Following)
    {
        if(!Following || After<=Before) return Tilt;
        return std::min(Tilt,std::max(0.,1.4-.25*std::log(std::max(1.,After))));
    }
    void Set(double Lat,double Height,double Range,double Tilt,double Heading,bool Global,double AltKm)
    {
        Focus=Height*.5/std::tan(21.5*Rad); Distance=Range;
        S=std::sin(Lat*Rad); C=std::cos(Lat*Rad);
        Sp=std::sin(Tilt); Cp=std::cos(Tilt);
        Sh=std::sin(Heading); Ch=std::cos(Heading);
        Aim=Global?0.:Earth+AltKm*Km;
        Depth=Aim*Cp+Distance; Up=Aim*Sp;
        Offset=Depth*Depth+Up*Up-Earth*Earth;
    }
    bool Screen(double East,double North,double Vertical,double AltKm,double& X,double& Y,double& Facing) const
    {
        const double H=Sh*East+Ch*North, A=Cp*Vertical-Sp*H, B=Sp*Vertical+Cp*H;
        const double Range=Earth+Km*AltKm, D=Depth-A*Range;
        if(D<=.1) return false;
        const double Dot=A*Depth+B*Up-Range;
        if(Dot<0. && Dot*Dot*Range*Range>(Range*Range-Earth*Earth)*(D*D+
           (B*Range-Up)*(B*Range-Up)+Range*Range*(Ch*East-Sh*North)*(Ch*East-Sh*North))) return false;
        X=Focus*Range*(Ch*East-Sh*North)/D;
        Y=Focus*(Up-B*Range)/D;
        Facing=Dot/std::sqrt(D*D*(1.+(X*X+Y*Y)/(Focus*Focus)));
        return true;
    }
    bool Plot(double Lat,double DeltaLon,double AltKm,double& X,double& Y,double& Facing) const
    {
        const double L=Lat*Rad,D=DeltaLon*Rad,E=std::cos(L)*std::sin(D),T=std::cos(L)*std::cos(D),N=std::sin(L);
        return Screen(E,C*N-S*T,S*N+C*T,AltKm,X,Y,Facing);
    }
    // First positive intersection with the ellipsoid's spherical chart
    // datum. On a miss, Limb measures separation from the tangent ray.
    bool Surface(double X,double Y,double& E,double& N,double& V,double& Facing,double& Limb) const
    {
        X/=Focus; Y/=-Focus;
        const double A=1.+X*X+Y*Y, B=Depth-Y*Up;
        const double Disc=B*B-A*Offset;
        Limb=-Disc/(A*Earth*Earth);
        if(Disc<0. || B<=0.) return false;
        const double Root=std::sqrt(Disc), T=Offset/(B+Root);
        const double H=(Up+Y*T)*Cp-(Depth-T)*Sp;
        E=(T*X*Ch+H*Sh)/Earth;
        N=(H*Ch-T*X*Sh)/Earth;
        V=((Depth-T)*Cp+(Up+Y*T)*Sp)/Earth;
        Facing=Root/(Earth*std::sqrt(A));
        return true;
    }
    bool Inverse(double X,double Y,double Longitude,double& U,double& V,double& Facing) const
    {
        double East,North,Vertical,Miss;
        if(!Surface(X,Y,East,North,Vertical,Facing,Miss)) return false;
        U=(180.+Longitude+std::atan2(East,C*Vertical-S*North)/Rad)/360.;
        U-=std::floor(U);
        V=.5-std::asin(std::clamp(North*C+Vertical*S,-1.,1.))/Pi;
        return true;
    }
};

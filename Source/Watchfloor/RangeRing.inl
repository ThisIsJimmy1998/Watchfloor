// Project the original geodesic sensor footprint. Eight short registration
// marks, a translucent edge and a soft fringe move together. The join at
// the back of Earth is never projected across the visible hemisphere.
void ACoralHUD::SensorRing(double Lat,double Lon,double Km)
{
    if(!(Km>0.)) return;
    const double RadiusPx=Globe.Radius*Km/6371.0088*S;
    if(RadiusPx<4.) return;
    const double L=Lat*FChartLens::Rad, A=Km/6371.0088, SL=sin(L), CL=cos(L), CA=cos(A), SA=sin(A);
    const auto Edge=[&](double T,double Angle,FVector2D& P,double& Facing)
    {
        const double Phi=asin(FMath::Clamp(SL*cos(Angle)+CL*sin(Angle)*cos(T),-1.,1.));
        const double Delta=atan2(sin(T)*sin(Angle)*CL,cos(Angle)-SL*sin(Phi));
        double U,V;
        if(!Globe.Lens.Plot(Phi/FChartLens::Rad,Lon-Globe.Longitude+Delta/FChartLens::Rad,.002,U,V,Facing)) return false;
        P=Globe.Origin+FVector2D(U,V);
        return true;
    };
    const int Count=8*FMath::Clamp(FMath::CeilToInt(FMath::Sqrt(RadiusPx)*1.5),12,84);
    const auto Center=Globe.Project(Lat,Lon);
    const double Taper=FMath::SmoothStep(5.,14.,RadiusPx);
    FVector2D Last;
    double Prior=0.;
    bool Live=false;
    for(int I=0;I<=Count;++I)
    {
        const double T=2.*FChartLens::Pi*I/Count;
        const double Phi=asin(FMath::Clamp(SL*CA+CL*SA*cos(T),-1.,1.));
        const double Shift=atan2(sin(T)*SA*CL,CA-SL*sin(Phi));
        double DX,DY,Facing;
        if(!Globe.Lens.Plot(Phi/FChartLens::Rad,Lon-Globe.Longitude+Shift/FChartLens::Rad,.002,DX,DY,Facing))
        { Live=false; continue; }
        const FVector2D P=Globe.Origin+FVector2D(DX,DY);
        const double Alpha=Taper*FMath::SmoothStep(.02,.23,Facing);
        if(Live && Alpha+Prior>.01)
        {
            auto U=Last,V=P;
            if(ClipChartSegment(U,V,0.,0.,W,H))
            {
                const float Mask=float(.5*(Alpha+Prior));
                const double Projected=Center.X<-9000.?RadiusPx/S:(P-Center).Size();
                const float Blur=FMath::Clamp(float(Projected*.10),1.25f,24.f);
                const auto Band=[&](float Width,float Opacity)
                { Stroke(U.X,U.Y,V.X,V.Y,Ink(0x61d6ff,Mask*Opacity),Width); };
                if(Blur>2.f){ Band(Blur*1.6f,.018f); Band(Blur*.92f,.026f); Band(Blur*.48f,.033f); }
                Band(1.4f/S,.38f);
            }
        }
        if(I<Count && !(I%(Count/8)) && RadiusPx>18. && Alpha>.03)
        {
            FVector2D U,V;
            double Fade;
            if(Edge(T,.943*A,U,Fade) && Edge(T,1.019*A,V,Fade) && ClipChartSegment(U,V,0.,0.,W,H))
                Stroke(U.X,U.Y,V.X,V.Y,Ink(0x61d6ff,.44f*Alpha*FMath::SmoothStep(18.,55.,RadiusPx)),1.46f/S);
        }
        Prior=Alpha; Last=P; Live=true;
    }
}

// Fixed paint and wear for all three versions of the Fiery Cross apron.
// Work in apron coordinates so that both looks at the island agree. The
// centres and lane are the watch's eight stands and FIELD.lane, reflected
// from the original southwest-facing frame. No exercise random draws.
void StandPaint(const FBackdrop& W)
{
    FRandomStream Salt(153481);
    auto Span=[&](double A,double B){ return A+Salt.FRand()*(B-A); };
    auto Line=[&](FVector2D A,FVector2D B,double Thickness,double Z,int Colour)
    {
        const auto D=B-A, P=(A+B)*.5;
        W.World.PavingMark(W.Shift+FVector(P.X,P.Y,Z),D.Size()+.029,Thickness,
            Surface(Colour),FMath::RadiansToDegrees(FMath::Atan2(D.Y,D.X)));
    };
    // Replaced half-slabs and long strips of patched sealant. Keep every
    // patch inside the existing deck, below the road markings and wheels.
    for(int I=0;I<283;++I)
    {
        const double X=140.+5.*Salt.RandRange(0,102);
        const double Y=-75.+5.*Salt.RandRange(0,27);
        const int Sand[]={0x9a9992,0xaca99d,0xa49f93,0x858581,0xb5b1a5,0x90928c};
        const int Tint=Sand[Salt.RandRange(0,5)];
        const double Z=.1047+.000006*I;
        W.World.PavingMark(W.Shift+FVector(X+2.5,Y+2.5,Z),4.83,4.84,Surface(Tint),0.,true);
        if(I%4==1)
            Line({X,Y},{X+5.,Y},.147,.108,0x686967);
    }
    // Light stand lead-ins and a darker pair of main-gear tracks. Curves
    // join the painted centrelines tangentially at either end.
    for(int I=0;I<8;++I)
    {
        const double X=245.+100.*(I%4);
        const double Y=I<4?-45.:35.;
        const double Lane=I<4?-67.:-5.;
        const double Radius=I<4?15.8:21.5;
        const int Lead=Salt.RandBool()?0xe0decf:0xd9d4c0;
        for(double Sign:{-1.,1.})
        {
            for(int Track=-1;Track<=1;++Track)
            {
                const double R=Radius+Track*2.05;
                auto Curve=[&](int K)
                {
                    const double T=K*UE_PI/28.;
                    return FVector2D(X+Sign*(Radius-R*FMath::Cos(T)),Lane+Radius-R*FMath::Sin(T));
                };
                for(int K=0;K<14;++K)
                {
                    if(Track && Salt.FRand()<.22f) continue;
                    const double Width=Track?Span(.28,.52):Span(.39,.52);
                    const int Paint=Track?(Salt.RandBool()?0x878680:0x767773):Lead;
                    Line(Curve(K),Curve(K+1),Width,Track?.110:.131,Paint);
                }
                if(Sign<0.) continue;
                const double AX=X-Track*2.05;
                Line({AX,Lane+Radius},{AX,Y+5.1},Track?.38:.42,Track?.110:.132,
                    Track?0x87857e:Lead);
            }
            // Broken white access lane behind the existing exclusion bars.
            for(int N=0;N<6;++N)
            {
                const double AX=X+Sign*22.6,AY=Y-13.+N*5.;
                Line({AX,AY},{AX,AY+2.65},.34,.127,0xd5d3c4);
            }
            for(int N=0;N<19;++N)
            {
                const double AX=X+Sign*Span(.8,4.9),AY=Y+Span(-5.1,6.3);
                const double RadiusX=Span(.17,1.41);
                Line({AX,AY},{AX+RadiusX,AY+Span(-.28,.28)},Span(.1,.57),.109+N*.00007,
                    Salt.RandBool()?0x74746a:0x62635e);
            }
        }
        Line({X-3.,Y+5.1},{X+3.,Y+5.1},.43,.133,Lead);
    }
}

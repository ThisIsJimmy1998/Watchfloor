// Ground-only turnout work in the two Philippine fields. The broad
// shoulders and pale pads follow the supplied aerial views. Joints, drains
// and wheel staining are illustrative. Leave all lane paint and lamps above.
if(Scene==0 || Scene==1)
{
    struct FWidth { double Y,Left,Right; };
    auto Turnout=[&](const auto& Sections)
    {
        for(int32 I=1; I<int32(UE_ARRAY_COUNT(Sections)); ++I)
        {
            const auto& P=Sections[I-1];
            const auto& Q=Sections[I];
            Detail.Surface(4,1,[&](double U,double V)
            {
                const double X=FMath::Lerp(FMath::Lerp(P.Left,P.Right,U),FMath::Lerp(Q.Left,Q.Right,U),V);
                const double Y=FMath::Lerp(P.Y,Q.Y,V);
                const float Patch=Noise(X,Y,19.);
                const float Wear=1.f-Ramp(.13,.42,FMath::Abs(U-.5));
                return Land.Vertex({X,Y,-.068},FVector::UpVector,
                    Tar*(.93f+.17f*Patch-.15f*Wear),Tarmac,.84f-.08f*Wear);
            });
        }
    };
    if(Scene==0)
    {
        // Curved outer hardstanding west of the near link, triangular
        // asphalt inside the diagonal taxiway at the opposite end.
        constexpr FWidth West[]={{-246.,25.,35.},{-229.,10.,35.},{-203.,-6.,35.},
            {-173.,-16.,35.},{-149.,-18.,35.},{-121.,-16.,35.},{-98.,-9.,35.},
            {-72.,11.,35.},{-56.,26.,35.}};
        constexpr FWidth East[]={{-296.,2542.,2613.},{-274.,2546.,2647.},
            {-205.,2560.,2714.},{-189.,2560.,2711.},{-61.,2560.,2582.},{-48.,2560.,2568.}};
        Turnout(West);
        Turnout(East);
        // The third aircraft starts its turn before reaching the link.
        // Keep a small bevel under its wheel path at the inside corner.
        Land.Quad({40.,-82.,-.079},{53.,-82.,-.079},{46.,-72.,-.079},{40.,-72.,-.079},Tar,Tarmac);
        Land.Quad({2537.,-84.,-.079},{2562.,-84.,-.079},{2562.,-72.,-.079},{2556.,-72.,-.079},Tar,Tarmac);
        for(double S:{1.,-1.})
        {
            const bool NearEnd=S>0.;
            const double Left=NearEnd?53.:2452., Right=NearEnd?149.:2549.;
            const double Back=NearEnd?-214.:-217., Front=NearEnd?-77.:-83.;
            const double Outer=NearEnd?Right:Left;
            const double First=NearEnd?87.:2513.;
            // The concrete abuts the taxi asphalt. Bridge the former turf
            // gap under the connector shoulder and stop short of each sign.
            const double Join=NearEnd?Left-6.5:Right+6.5;
            const double Stop=NearEnd?-81.:-83.;
            // Tie into the pad edge at -64 mm. An open 7 mm step exposes
            // the grass beneath the seam in the low holding-camera view.
            const double JoinZ0=NearEnd?-.071:-.064,JoinZ1=NearEnd?-.064:-.071;
            Land.Quad({Join-6.5,Back,JoinZ0},{Join+6.5,Back,JoinZ1},
                      {Join+6.5,Stop,JoinZ1},{Join-6.5,Stop,JoinZ0},Cement*.89f,Paving,.76f);

            // One continuous pour. Fade the three 45-degree wheel paths
            // toward the taxi link and leave older stains about each stop.
            Detail.Surface(32,38,[&](double U,double V)
            {
                const double X=FMath::Lerp(Left,Right,U),Y=FMath::Lerp(Back,Front,V);
                const double Along=(X-First)*S;
                const double Depth=Y+123.5;
                const float Grain=Noise(X,Y,7.4);
                const float Fold=Noise(X,Y,22.);
                const float Edge=1.f-Ramp(0.,3.1,FMath::Min3(FMath::Abs(X-Outer),Y-Back,Front-Y));
                float Rubber=0.f;
                for(int32 Bay=0;Bay<3;++Bay)
                {
                    const double A=Along-Bay*26.;
                    const double Offset=FMath::Abs((A+Depth)*.707107+Grain*.51);
                    const float Track=1.f-Ramp(.37,2.8,FMath::Abs(Offset-1.65));
                    const float Park=1.f-Ramp(1.2,7.8,FMath::Sqrt(A*A+Depth*Depth));
                    Rubber=FMath::Max(Rubber,.27f*Park+.22f*Track*Ramp(-21.,-4.,Depth));
                }
                const auto Tone=Cement*(1.19f+.12f*Fold+.14f*Grain-.21f*Edge-Rubber);
                // Deployed Blue treads touch the runway datum. Grade the
                // parking strip to meet them, leaving the existing drain,
                // taxi shoulder and repair slabs at the perimeter level.
                const double Camber=Ramp(3.1,6.,FMath::Min(X-Left,Right-X))*
                    Ramp(-159.,-146.,Y)*Ramp(.1,7.,Front-Y);
                const double PadHeight=.064*(Camber-1.);
                return Land.Vertex({X,Y,PadHeight},FVector::UpVector,Tone,Paving,.78f-.13f*Rubber);
            });

            // A sealed edge, interrupted drain slots and flush covers on
            // the grass side. Leave the whole taxi edge clear for wheels.
            const double Inlet=Outer-S*.58;
            Land.Rect({Inlet,(Front+Back)*.5,-.055},.96,Front-Back,Cement*.72f,Paving);
            for(double A=Back+2.;A+4.<Front;A+=5.)
                Land.Rect({Inlet,A+2.29,-.044},.19,4.58,Tar*.54f,Paint);
            for(double Y:{-192.,-151.,-104.})
            {
                Land.Rect({Inlet,Y,-.035},.83,1.47,Tar*.56f,Paint);
                for(int32 K=-3;K<=3;++K)
                    Land.Rect({Inlet,Y+.2*K,-.027},.87,.085,Cement*.68f,Paint);
            }
            // A few concrete replacements on the material's five-metre
            // cast grid. Keep visible repairs away from the wheel path.
            for(int32 K=0;K<4;++K)
            {
                const double X=NearEnd?67.5+15.*K:2532.5-15.*K;
                const double Y=K%2?-187.5:-172.5;
                Land.Rect({X,Y,-.052},4.96,4.96,Cement*(K==1?.84f:1.36f),Paving);
            }
        }
    }
    else
    {
        // The coastal turn pad at Puerto Princesa is solid pavement.
        // Join its existing curved guide to the runway without filling
        // the separate apron loop on the terminal's opposite side.
        constexpr FWidth Pad[]={{-56.,2461.,2527.},{-54.,2453.,2540.},
            {-36.,2418.,2557.},{-22.,2390.,2559.}};
        Turnout(Pad);
    }
}

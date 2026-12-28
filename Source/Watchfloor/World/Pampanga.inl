// The west apron has three pale stands separated by older concrete. Keep
// the joints irregular and leave one service lane behind the buildings.
{
    FRandomStream GroundCrew(14971);
    for(double X:{252.,331.,406.})
    {
        // Resurfacing lies just above the common slab.
        Land.Rect({X,-366.5,-.053},42.,89.,Cement*GroundCrew.FRandRange(.84f,.96f),Paving);
        Mark(X,-370.,.18,90.,Yellow*.83f);
        Mark(X,-398.,8.,.21,Yellow*.81f);
        for(double S:{-1.,1.})
        {
            Mark(X+S*22.,-380.,.18,73.,Bone*.79f);
            Mark(X+S*22.5,-380.,.18,73.,Red*.76f);
        }
        for(int32 I=0;I<5;++I)
            Mark(X+28.,-415.+I*2.8,6.,.13,Bone*.79f);
        Detail.Cart(X+27.,-411.,X==331.);
        if(X!=331.) Detail.Van(X+28.,-406.,X==252.?2:0);
        Lane({{X,-468.},{X,-542.}},6.,true);
    }
    // Rear yards terminate at the through road. The broad patches
    // alongside the workshops remain open to the surrounding tree belt.
    Lane({{180,-508},{244,-519},{431,-519},{458,-530},{461,-541}},5.,true);
    for(double X:{202.,286.,375.,419.})
    {
        const double Width=X==202.?35.:X==375.?39.:25.;
        Shed(X,-489.,Width,14.,GroundCrew.FRandRange(4.5f,6.1f));
        Land.Rect({X,-508.,-.075},Width+4.,25.,Cement*.75f,Paving);
        if(X==375. || X==202.) Detail.Van(X-3.,-507.,1,-.075);
    }
    // A shallow drainage strip down the long side of the concrete.
    // Gaps break the run up at the ramps and crossing lanes.
    for(const FVector2D& Limits:{FVector2D(195.,485.),FVector2D(1678.,2051.),
                                FVector2D(2125.,2408.)})
    {
        const double Y=Limits.X<500.?-464.:Limits.X<2100.?-419.:-424.;
        for(double X=Limits.X;X<Limits.Y-4.;X+=4.2)
        {
            const float Age=GroundCrew.FRandRange(.66f,1.02f);
            Land.Rect({X+2.,Y,-.043},4.15,.64,Cement*Age,Paving);
            Land.Rect({X+2.,Y,-.035},4.04,.19,Tar*.48f,Paint);
        }
    }

    // Small covered loading bays and intermittent concrete parking areas
    // along the opposite side of the eastern service road.
    for(double X:{1727.,1852.,1928.,2174.,2370.})
    {
        const double Span=GroundCrew.FRandRange(23.f,36.f);
        const double Y=X<2000.?-525.:-531.;
        Shed(X,Y,Span,15.,GroundCrew.FRandRange(4.7f,6.2f),-.081);
        Land.Rect({X,(Y-478.)*.5,-.081},Span+3.,-478.-Y,Tar*1.15f,Tarmac);
        for(int I=0;I<5;++I)
            Mark(X-.34*Span+3.*I,Y+18.,.12,5.9,Bone*.67f);
        Detail.Van(X+6.,Y+17.,GroundCrew.RandRange(0,2),-.081);
        if(X<2000.) Model(TEXT("palm"),{X+Span*.5+9.,Y-3.,0.},X,.94f);
    }
}

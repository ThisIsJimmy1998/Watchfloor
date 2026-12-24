// Fiery Cross in the local frame of fiery-cross.wft and fiery-cross.wfv.
// The shoreline follows the game's OSM grid. The individual stones, planting,
// worn markings and little recreational grounds are illustrative scenery.
void ReefVerge(const FBackdrop& W, double Start, double End, double Lane)
{
    // Keep the random sequence for the original exercise independent of art.
    FRandomStream Tide(381609);
    FFieldGrove Grove;
    auto Hedge=[&](FVector2D A,FVector2D B,double Width,bool Palms=false)
    {
        const FVector2D U=(B-A).GetSafeNormal(), V(-U.Y,U.X);
        const double Span=(B-A).Size();
        for(double S=1.;S<Span;S+=Tide.FRandRange(1.6f,3.6f))
        {
            const FVector2D P=A+S*U+V*(Tide.FRandRange(-.5f,.5f)*Width);
            const bool Palm=Palms && Tide.FRand()<.16f;
            const double Scale=Palm?Tide.FRandRange(.61f,.88f):Tide.FRandRange(.53f,1.02f);
            Grove.Plant(Palm?FFieldGrove::Coconut:FFieldGrove::Brush,
                W.Shift+FVector(P.X,P.Y,-.19),Tide.FRandRange(-180.f,180.f),
                Scale*1.17,Scale*(Palm?1.:.71));
        }
    };

    // A raised cap and a ragged line of dark, wet stone flank the access
    // lane. The short sandy beach on the outer hook has no concrete cap.
    auto Revet=[&](FVector2D A,FVector2D B,bool Capped)
    {
        const double Span=(B-A).Size();
        const FVector2D U=(B-A).GetSafeNormal(), Sea(U.Y,-U.X);
        if(Capped)
        {
            Strip(W,A,B,3.8,-2.69,2.93,0xa9a391);
            Strip(W,A+Sea*1.45,B+Sea*1.45,.65,.22,.32,0xc9c2ae);
        }
        for(double S=.4;S<Span;S+=Tide.FRandRange(1.67f,2.78f))
        {
            const auto P=A+U*S+Sea*(Tide.FRandRange(-.7f,.85f)+(Capped?2.4:0.));
            const double Size=Tide.FRandRange(2.42f,4.78f);
            W.Sphere({P.X,P.Y,-2.33},{Size*1.19,Size,Size*.87},
                Surface(Tide.RandBool()?0x767569:0x979286),Tide.FRandRange(0.f,180.f));
        }
    };
    Revet({-930,-365},{-347,-365},true);
    Revet({-347,-365},{-41,-316},true);
    Revet({-41,-316},{372,-308},true);
    Revet({372,-308},{622,-322},true);
    Revet({622,-322},{2150,-316},true);
    Revet({1981,322},{1818,44},true);
    Revet({1818,47},{1067,47},true);
    const FVector2D SandEdge[]={{2315,-304},{2344,-278},{2358,-227},{2356,-100},
        {2303,-29},{2290,125},{2276,233},{2308,332},{2294,368},{2254,402},
        {2200,419},{2141,414},{2097,401},{2041,369}};
    for(int32 I=1;I<int32(UE_ARRAY_COUNT(SandEdge));++I)
        Revet(SandEdge[I-1],SandEdge[I],false);
    Strip(W,{-930,-300},{2130,-300},4.6,.013,.096,0xb6ac9d);
    Hedge({-910,-306},{1990,-306},3.4);
    Hedge({1841,55},{1994,299},4.);
    Hedge({2257,-22},{2255,288},3.3);
    Hedge({2255,288},{2251,343},2.4);
    Hedge({2251,343},{2227,362},2.2);
    Hedge({2227,362},{2179,389},3.);
    Hedge({2179,389},{2127,390},3.);
    Hedge({2078,38},{1970,36},4.);
    Hedge({1976,96},{2083,96},3.2);
    // Short shoreline paths terminate at the embankment, outside the
    // exercise areas. Leave the whole runway and its approach clear.
    Strip(W,{1976,45},{2065,235},2.4,.011,.064,0xb5ad95);
    Strip(W,{1999,96},{2095,96},1.8,.012,.067,0xb5ad95);
    Strip(W,{2036,169},{2096,169},1.9,.016,.07,0xc4baa4);
    Strip(W,{2096,169},{2236,169},6.,.015,.079,0x918e80);
    Strip(W,{2236,80},{2236,218},5.3,.011,.077,0x969181);
    Hedge({2105,177},{2229,177},2.7);
    Hedge({2104,160},{2204,160},3.4);
    for(int I=0;I<36;++I)
    {
        const double X=Tide.FRandRange(2009.f,2075.f), Y=Tide.FRandRange(109.f,152.f);
        W.Box({X,Y,.082},{Tide.FRandRange(1.9f,5.7f),.58,.029},Surface(0xbeb49f),-24);
    }

    // Light concrete shoulders, aiming blocks, old rubber in the wheel
    // lanes and a broken drainage seam. Paint is flush with the deck.
    for(int Sign:{-1,1})
    {
        const double X=Sign<0?Start:End;
        Strip(W,{Start,Lane+Sign*31.5},{End,Lane+Sign*31.5},3.,.005,.04,0xafaa9b);
        Strip(W,{Start,Lane+Sign*33.3},{End,Lane+Sign*33.3},.52,.005,.03,0x524f45);
        for(int Side:{-1,1})
        {
            W.Box({X-305.*Sign,Lane+Side*15.,.087},{42.,7.,.014},Surface(0xd7d7ca));
            for(double D:{152.,472.,612.})
                for(double A:{11.,15.,19.})
                    W.Box({X-D*Sign,Lane+Side*A,.082},{20.,1.37,.013},Surface(0xd4d0c2));
            for(int I=0;I<83;++I)
            {
                const double D=Tide.FRandRange(136.f,715.f), Offset=Tide.FRandRange(2.9f,7.3f);
                W.Box({X-D*Sign,Lane+Side*Offset,.066+I*.000041},
                    {Tide.FRandRange(4.f,44.f),Tide.FRandRange(.17f,.48f),.005},
                    Surface(Tide.RandBool()?0x555651:0x686963),Tide.FRandRange(-.22f,.22f));
            }
        }
    }

    // Back lane and parking bays behind the fixed apron. The same apron
    // remains empty when aircraft depart, including their full wingspans.
    Strip(W,{130,87},{659,87},11.,.009,.054,0x8d8e87);
    for(double X=147;X<654;X+=12.)
        W.Box({X,87,.077},{5.,.29,.008},Surface(0xd6d0bb));
    for(double X:{286.,361.,428.,496.,562.})
        Strip(W,{X,88},{X,140},4.8,.016,.053,0x88897f);
    for(int I=0;I<5;++I)
    {
        const double X=255.+I*70.;
        Strip(W,{X-27.,94.},{X+27.,94.},1.5,.011,.077,0xcabfab);
        Hedge({X-20.,77.},{X+18.,77.},2.5);
        for(int J=0;J<9;++J)
            W.Box({X-21.+J*5.,72.8,.056},{.23,4.8,.011},Surface(0xcac4b0));
    }
    for(double X:{225.,327.,407.,540.})
        W.LoadModel(TEXT("delivery_box"),{X,97.,.07},0,.72f);
    for(double X:{371.,467.,565.})
    {
        Strip(W,{X-23.,264.},{X+23.,264.},4.,.014,.054,0xb4af9f);
        Hedge({X-23.,260.},{X+23.,260.},2.3,true);
    }

    // A pocket park and worn athletics oval in the open courtyard between
    // mapped blocks. Give the perimeter a planted border and a walkway.
    Hedge({360.,279.},{529.,279.},4.,true);
    Hedge({360.,324.},{529.,324.},4.,true);
    Hedge({360.,283.},{360.,322.},3.2,true);
    Hedge({530.,283.},{530.,322.},3.2,true);
    for(double X:{364.,526.}) for(double Y:{285.,319.})
        Strip(W,{X,Y},{445.,302.},1.63,.013,.057,0xb2a489);
    W.Cylinder({445.,302.,.057},7.1,.092,Surface(0xc9ad83));
    W.Cylinder({445.,302.,.29},1.5,.41,Surface(0x6d7266));
    for(double S:{-1.,1.})
    {
        const double X=450.+S*31.;
        W.Box({450,416.+S*22.,.073},{62.8,5.2,.094},Surface(0xa15b4b));
        W.Box({450,416.+S*19.,.129},{62.8,.4,.029},Surface(0xd7cbb6));
        for(int I=0;I<22;++I)
        {
            const double Yaw=-90.+180.*(I+.5)/22.;
            const double A=FMath::DegreesToRadians(Yaw);
            W.Box({X+S*22.*FMath::Cos(A),416.+22.*FMath::Sin(A),.069+I*.0006},
                {5.2,3.62,.094},Surface(0xa15b4b),S*Yaw);
        }
    }
    Hedge({356.,389.},{356.,450.},3.,true);
    Hedge({521.,389.},{521.,450.},3.,true);
    Grove.Submit(W.World.Root(),LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));
}

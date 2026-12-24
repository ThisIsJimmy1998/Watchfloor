// Visual reconstruction in the same metre frame as the original wharves.
// The wear stream is separate from the scenario and object placement streams.
struct FWharfFinish
{
    const FBackdrop& W;
    FRandomStream Wear;

    // Pale perimeter coping, worn tyre tracks, repairs and a narrow wet band
    // at the foot of each wall. Keep the water outside each pier clear.
    void Deck(FVector2D A,FVector2D B,double Width,double Top)
    {
        const double Span=(B-A).Size(), Half=Width*.5;
        const auto U=(B-A)/Span;
        const FVector2D V(-U.Y,U.X);
        auto Mark=[&](double X1,double X2,double Y,double D,double Z,double H,int Hue)
        {
            Strip(W,A+U*X1+V*Y,A+U*X2+V*Y,D,Z,H,Hue);
        };
        const double Road=Width>30.?4.:3.;
        for(int Side:{-1,1})
        {
            Mark(0,Span,Side*(Half-.16),.64,Top-.39,.51,0xc5c0ae);
            Mark(0,Span,Side*Half,.19,-2.22,1.06,0x394943);
            Mark(0,Span,Side*(Half-1.66),.34,Top,.033,0x666963);
            Mark(0,Span,Side*(Road-.36),.25,Top+.04,.018,0xcdc4a7);
            Mark(0,Span,Side*1.42,.82,Top+.04,.012,0x686a66);
            for(double X=3.;X<Span-23.;X+=Wear.FRandRange(22.f,36.f))
            {
                if(Wear.FRand()<.44f)
                {
                    const int Shade=Wear.FRand()<.34f?0x818781:0xaeb1a6;
                    Mark(X,X+Wear.FRandRange(6.f,21.f),Side*(Road+Half-2.)*.5,
                         Half-Road-2.3,Top,.018,Shade);
                }
                const auto P=A+U*X+V*(Side*(Half-2.7));
                Strip(W,P-U*.63,P+U*.63,1.08,Top,.059,0x535b55);
            }
        }
        for(double X=10.;X<Span-4.;X+=15.5)
        {
            const FVector2D At=A+U*X;
            Strip(W,At-V*(Half-1.9),At+V*(Half-1.9),.18,Top,.048,0x646960);
            Mark(X,X+3.,0.,.23,Top+.051,.013,0xd3c6a1);
        }
        Strip(W,B-V*Half,B+V*Half,1.66,Top-.38,.48,0xa8a594);
    }

    void Quay()
    {
        const FVector2D A(-268.,-704.), Axis(1153.,490.);
        const auto U=Axis.GetSafeNormal();
        const FVector2D V(-U.Y,U.X);
        const double L=Axis.Size();
        auto P=[&](double X,double Y){ return A+U*X+V*Y; };
        auto Lane=[&](double Y,double D,double Z,int Shade)
        {
            Strip(W,P(0.,Y),P(L,Y),D,Z-.06,.06,Shade);
        };
        // Pavement panels and drainage channels run parallel to the quay.
        // No raised scenery intrudes into the staging area.
        for(int Row=0;Row<8;++Row)
        {
            const double Y=-87.5+25.*Row;
            for(double X=0;X<L;)
            {
                const double To=FMath::Min(L,X+Wear.FRandRange(38.f,117.f));
                const int Hues[]={0xa7a79a,0x92988e,0xb1ada2,0x9e9d91,0x888e87,0x999d98};
                if(To-X>8. && Wear.FRand()<.54f)
                    Strip(W,P(X,Y),P(To,Y),24.8,.454,.04,Hues[Wear.RandRange(0,5)]);
                if(To<L-1.) Strip(W,P(To,Y-12.5),P(To,Y+12.5),.32,.48,.02,0x727771);
                X=To;
            }
            Lane(Y-12.5,Row%3==0?.73:.25,.502,0x686e68);
        }
        // Behind the apron a continuous road ties the separate warehouse
        // yards to the hardstanding.
        Lane(-113.,22.,.32,0x878b81);
        Lane(-113.,12.,.37,0x575e5b);
        for(int S:{-1,1}) Lane(-113.+S*5.5,.34,.39,0xd9d0b1);
        for(double X=7.;X<L-6.;X+=12.)
            Strip(W,P(X,-113.),P(X+4.5,-113.),.31,.37,.025,0xbeb697);
        for(double Y:{-92.,78.})
        {
            Lane(Y,12.,.51,0x707670);
            for(int S:{-1,1})
            {
                Lane(Y+S*5.71,.31,.52,0xd2c6a7);
                Lane(Y+S*2.58,1.67,.515,0x686c68);
            }
        }
        Lane(101.,2.4,.582,0xc2bcaa);
        Lane(98.8,.66,.517,0x494e4c);
        Lane(96.5,.41,.518,0xceb365);
        // The previous slab ended above the waterline. Continue the vertical
        // wall below sea level and seat narrow sections of discoloured coping.
        Strip(W,P(0.,101.),P(L,101.),4.4,-2.5,2.93,0x726f65);
        for(double X=5.;X<L-18.;X+=Wear.FRandRange(14.f,36.f))
        {
            Strip(W,P(X,102.4),P(X+Wear.FRandRange(3.f,12.f),102.4),1.4,.48,.124,
                  Wear.FRand()<.5f?0x81857a:0x9c9380);
            Strip(W,P(X,88.),P(X+1.33,88.),2.3,.48,.056,0x535551);
        }
        for(int Row=0;Row<8;++Row)
        {
            const double Y=-71.+17.*Row;
            for(double X=10.;X<L-22.;X+=32.)
            {
                if(Wear.FRand()<.15f) continue;
                Strip(W,P(X,Y),P(X+20.,Y),.34,.499,.019,0xc9c1a6);
                Strip(W,P(X,Y-2.2),P(X,Y+2.2),.36,.499,.02,0xbcb396);
            }
        }
    }

    void Yard(FVector2D Centre,int Index,FRandomStream& Dice)
    {
        // Orient work yards with the local frontage instead of a row of
        // north-aligned copies. Leave access to the public service road.
        const double Bearing=23.;
        const FRotator Rotation(0,Bearing,0);
        auto At=[&](double X,double Y,double Z=.46)
        {
            return FVector(Centre.X,Centre.Y,Z)+Rotation.RotateVector({X,Y,0.});
        };
        const bool Long=Index==0 || Index==3;
        W.Box(At(0,0,.05),{158.,78.,.78},Surface(Index%2?0x969689:0xa8a79c),Bearing);
        W.Box(At(0,33.,.433),{159.,10.,.044},Surface(0x626966),Bearing);
        W.Box(At(0,50.,.14),{11.,25.,.58},Surface(0x71716a),Bearing);
        const double X=Long?-28.:-35.;
        W.LoadModel(Long?TEXT("workshop_long"):Index==1?TEXT("workshop_blue"):TEXT("workshop_slate"),
                    At(X,-15.),Bearing);
        W.Box(At(X,5.,1.22),{54.,3.7,1.55},Surface(0x84877f),Bearing);
        W.Box(At(X,4.,6.85),{56.,6.2,.37},Surface(0xb6b6aa),Bearing);
        for(int I=-3;I<=3;++I)
            W.Box(At(X+8.5*I,6.6,4.39),{.41,.41,4.92},Surface(0x535953),Bearing);
        if(Index==0 || Index==4)
        {
            W.Box(At(48.,-12.,.5),{48.,45.,.13},Surface(0x747d77),Bearing);
            for(int I:{-1,1}) for(int J:{-1,1})
                W.LoadModel(TEXT("farm_tank"),At(48.+I*11.,-12.+J*10.,.566),0,.91);
        }
        else
        {
            W.LoadModel(TEXT("reef_office"),At(48.,-19.),Bearing,1.14);
            for(int I=0;I<4;++I)
                W.Box(At(33.+I*9.,-1.,.47),{.36,8.,.048},Surface(0xc5b990),Bearing);
        }
        // Retain the old twelve draws per depot. Shared random state must
        // reach subsequent exercise objects at the exact same offset.
        for(int J=0;J<12;++J)
        {
            const float Draw=Dice.FRand();
            if(Draw<.23f) continue;
            const double U=(J%6)*14.-62., V=14.+(J/6)*4.5;
            W.LoadModel(TEXT("freight_40"),At(U,V),Bearing);
            if(Draw>.77f) W.LoadModel(TEXT("freight_20"),At(U-2.9,V,3.05),Bearing);
        }
    }
};

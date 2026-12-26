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

        // Low hose coils, service cabinets and safety stripes on the inner
        // shoulder. The centre lane and the mooring edges remain clear.
        const double Yaw=FMath::RadiansToDegrees(FMath::Atan2(U.Y,U.X));
        auto Cabinet=[&](double X,double Y)
        {
            if(X+9.>=Span) return;
            auto At=[&](double Along,double Across,double Z)
            {
                const auto P=A+U*(X+Along)+V*(Y+Across);
                return FVector(P.X,P.Y,Top+Z);
            };
            Mark(X-4.8,X+4.8,Y,3.46,Top,.084,0xb8b2a0);
            W.Box(At(-1.49,0.,.85),{2.21,1.36,1.57},Surface(0x707975),Yaw);
            W.Box(At(-1.49,0.,1.71),{2.59,1.69,.18},Surface(0xb5b7ab),Yaw);
            W.Box(At(-1.49,-.69,.99),{1.62,.07,.39},Surface(0x434c4e),Yaw);
            W.Cylinder(At(1.74,0.,.37),1.08,.58,Surface(0x474949));
            W.Cylinder(At(1.74,0.,.68),.54,.08,Surface(0x9a957e));
            for(int Side:{-1,1})
                W.Box(At(3.89*Side,0.,.096),{.52,3.08,.023},Surface(0xd1ad64),Yaw+28.);
        };
        if(Width>30.)
        {
            for(double X:{111.,287.,369.,472.,611.})
                Cabinet(X+Wear.FRandRange(-6.f,6.f),Wear.RandBool()?11.:-11.);
        }
        else
        {
            Cabinet(62.,-5.55);
            Cabinet(122.,-5.55);
        }
    }

    void Quay()
    {
        const FVector2D A(-268.,-704.), Axis(1153.,490.);
        const auto U=Axis.GetSafeNormal();
        const FVector2D V(-U.Y,U.X);
        const double L=Axis.Size();
        auto P=[&](double X,double Y){ return A+U*X+V*Y; };
        const double RoadYaw=FMath::RadiansToDegrees(FMath::Atan2(U.Y,U.X));
        // Stains follow the cast panels at the existing apron elevation.
        // A surface mark takes two triangles and has no vertical sides.
        auto Scuff=[&](double X,double Y,double Length,double Depth,double Top,int Hue)
        {
            const auto Pos=P(X,Y);
            W.World.PavingMark(W.Shift+FVector(Pos.X,Pos.Y,Top),Length,Depth,Surface(Hue),RoadYaw,true);
        };
        auto Lane=[&](double Y,double D,double Z,int Shade)
        {
            Strip(W,P(0.,Y),P(L,Y),D,Z-.06,.06,Shade);
        };
        // Pavement panels and drainage channels run parallel to the quay.
        // No raised scenery intrudes into the staging area.
        FRandomStream Salt(75107);
        constexpr double Panel=200./13.;
        for(int Row=0;Row<13;++Row)
        {
            const double Y=-100.+(Row+.5)*Panel;
            for(double X=0;X<L;)
            {
                const double To=FMath::Min(L,X+Wear.FRandRange(18.f,62.f));
                const int Hues[]={0xaca99e,0xa3a59e,0xb4b1a7,0xaaa99e,0x999d96,0xa5a8a2};
                if(To-X>4. && Wear.FRand()<.62f)
                    Scuff((X+To)*.5,Y,To-X,Panel-.12,.494,Hues[Wear.RandRange(0,5)]);
                // Offset paired wheel scuffs and damp edges behind individual
                // drains. Keep them under the faded bay stripes and crew.
                if(To-X>22. && Row>=2 && Row<=10 && Salt.FRand()<.60f)
                {
                    const double Start=X+Salt.FRandRange(2.f,6.f);
                    const double Run=(To-Start-2.)*Salt.FRandRange(.45f,.94f);
                    const double Vary=Y+Salt.FRandRange(-2.9f,2.9f);
                    const int Hue=Salt.RandBool()?0x83867e:0x8b8c85;
                    for(double Side:{-1.,1.})
                        Scuff(Start+Run*.5,Vary+Side*1.46,Run*Salt.FRandRange(.71f,1.f),
                            Salt.FRandRange(.71f,1.49f),.507,Hue);
                    if(Salt.FRand()<.56f)
                        Scuff(To-1.35,Y,1.87,Panel-.8,.505,0x93938a);
                }
                if(To<L-1.)
                    Strip(W,P(To,Y-Panel*.5),P(To,Y+Panel*.5),.21,.48,.02,0x777d76);
                if(To-X>15. && Wear.FRand()<.28f)
                {
                    const double Offset=Y+Wear.FRandRange(-4.f,4.f);
                    Strip(W,P(X+3.,Offset),P(X+Wear.FRandRange(4.8f,13.f),Offset),
                        Wear.FRandRange(1.f,5.f),.48,.018,Wear.RandBool()?0x868981:0xaba89c);
                }
                X=To;
            }
            Lane(Y-Panel*.5,Row%4==0?.68:.19,.502,0x737973);
        }
        // Behind the apron a continuous road ties the separate warehouse
        // yards to the hardstanding.
        Lane(-113.,22.,.32,0x878b81);
        Lane(-113.,12.,.37,0x575e5b);
        for(int S:{-1,1}) Lane(-113.+S*5.5,.34,.39,0xd9d0b1);
        for(double X=7.;X<L-6.;X+=12.)
            Strip(W,P(X,-113.),P(X+4.5,-113.),.31,.37,.025,0xbeb697);
        for(int Side:{-1,1})
        {
            Lane(-113.+Side*6.34,.43,.362,0x4e5654);
            for(double X=8.;X<L-20.;X+=Wear.FRandRange(20.f,44.f))
            {
                const double Y=-113.+Side*7.3;
                Strip(W,P(X,Y),P(X+1.35,Y),1.79,.31,.048,0x515959);
                Strip(W,P(X,Y),P(X+Wear.FRandRange(5.f,16.f),Y),.29,.351,.018,0xc3b696);
            }
        }
        for(double X:{95.,244.,368.,443.,743.,752.,919.,1175.})
        {
            const bool Inbound=Wear.RandBool();
            const auto Pos=P(X,Inbound?-110.37:-115.63);
            ParkedCompact(W,{Pos.X,Pos.Y,.37},RoadYaw+(Inbound?0.:180.),
                Wear.FRand()<.6f?0xc9c8bc:0x626d73);
        }
        // Discontinuous planting between the yard entrances and on the
        // verges. One instanced batch per species serves the whole frontage.
        FFieldGrove Grove;
        // Project the five workshop centres in Harbour() onto the frontage.
        const double First=FVector2D::DotProduct(FVector2D(80.,.425*80.-785.)-A,U);
        const double Pitch=FVector2D::DotProduct(FVector2D(175.,.425*175.),U);
        for(double X=11.;X<L-6.;X+=Wear.FRandRange(2.f,4.f))
        {
            const int Nearest=FMath::Clamp(FMath::RoundToInt((X-First)/Pitch),0,4);
            if(FMath::Abs(X-First-Pitch*Nearest)<10. || Wear.FRand()<.19f) continue;
            const bool Tall=Wear.FRand()<.12f;
            const auto Pos=P(X,-126.7+Wear.FRandRange(-.8f,.8f));
            const double Size=Wear.FRandRange(.57f,.98f);
            Grove.Plant(Tall?FFieldGrove::Laurel:FFieldGrove::Brush,
                W.Shift+FVector(Pos.X,Pos.Y,-.11),Wear.FRandRange(-180.f,180.f),
                Size,Size*(Tall?.73:.66));
        }
        Grove.Submit(W.World.Root(),LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));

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
        // Occlusion at the floor follows each existing WFR footprint. Keep
        // the outer stain on the concrete, below the dock edge and repairs.
        auto Sill=[&](double U,double V,double L,double D)
        {
            W.World.PavingMark(W.Shift+At(U,V,.445),L+5.2,D+5.2,Surface(0x898b82),Bearing,true);
            W.World.PavingMark(W.Shift+At(U,V,.450),L+1.86,D+1.86,Surface(0x626963),Bearing,true);
        };
        Sill(X,-15.,Long?87.:Index==1?73.:65.,Long?28.:Index==1?36.:32.);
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
            Sill(48.,-15.58,39.2,22.6);
            W.LoadModel(TEXT("reef_office"),At(48.,-19.),Bearing,1.14);
            for(int I=0;I<4;++I)
                W.Box(At(33.+I*9.,-1.,.47),{.36,8.,.048},Surface(0xc5b990),Bearing);
        }
        // A separate stream breaks up the identical work yards without
        // disturbing cargo, mooring or vehicle placement in the exercise.
        FRandomStream Patch(17709+Index*131);
        constexpr uint32 Finish[]={0x797f79,0x9e9d90,0xb1afa1,0x8c8b80,0x999484};
        for(int I=0;I<23;++I)
        {
            const double Y=Patch.FRandRange(10.7f,25.f);
            const double Dx=Patch.FRandRange(4.5f,22.f);
            const double Mid=Patch.FRandRange(-66.f,66.f);
            W.Box(At(Mid,Y,.446),{Dx,Patch.FRandRange(.7f,4.7f),.011},
                  Surface(Finish[Patch.RandRange(0,4)]),Bearing);
        }
        for(int I=0;I<5;++I)
        {
            const double Bay=19.+I*12.;
            if(Patch.FRand()>.7f) continue;
            const int Stacks=Patch.RandRange(1,3);
            for(int J=0;J<Stacks;++J)
            {
                const double Mid=Bay-3.+J*3.;
                const double H=Patch.FRandRange(.6f,2.2f);
                W.Box(At(Mid,15.,.46+H*.5),{2.7,4.4,H},Surface(0x746e5c),Bearing);
                W.Box(At(Mid,15.,.5+H),{2.85,4.55,.11},Surface(Finish[Patch.RandRange(0,4)]),Bearing);
            }
        }
        if(Index==1 || Index==3)
            W.LoadModel(TEXT("delivery_box"),At(56.,23.,.46),Bearing+180.,.92);
        else if(Index==2)
            W.LoadModel(TEXT("delivery_tarp"),At(34.,23.,.46),Bearing,.9);
        // Dock bumpers, bay lines and raised seams on the canopy.
        for(int I=-3;I<3;++I)
        {
            const double Bay=X+(I+.5)*8.5;
            W.Box(At(Bay,6.94,1.39),{2.88,.25,.76},Surface(0x414b48),Bearing);
            W.Box(At(Bay,4.,7.05),{.19,6.2,.13},Surface(0x747a77),Bearing);
            W.Box(At(Bay,8.9,.468),{.24,3.42,.041},Surface(0xd2c39b),Bearing);
        }
        // The short strip between the loading yard and the road contains
        // small service buildings and staff parking, clear of the driveway.
        const double Sign=Index==1 || Index==4?-1.:1.;
        const double Office=Sign*(Index%2?47.:33.);
        W.Box(At(Office,44.9,.16),{33.,12.4,.53},Surface(0x9d9d90),Bearing);
        ShoreAnnex(W,At(Office,44.5,.425),Bearing,Index%2?0x627d8a:0x8c958e);
        W.Box(At(Office+10.7,44.6,1.14),{1.58,2.21,1.43},Surface(0x606f69),Bearing);
        W.Box(At(Office+10.7,44.6,1.89),{1.79,2.45,.18},Surface(0x515b58),Bearing);
        const double Lot=-Sign*(28.+4.*Index);
        W.Box(At(Lot,43.6,.14),{31.,10.9,.56},Surface(0x7e847e),Bearing);
        W.Box(At(Lot,48.6,.45),{31.,.67,.28},Surface(0xc5bdaa),Bearing);
        for(int I=-4;I<=4;++I)
        {
            const double Line=Lot+I*3.48;
            W.Box(At(Line,44.8,.433),{.18,6.69,.025},Surface(0xd5c8a9),Bearing);
            if(I==4 || Wear.FRand()<.45f) continue;
            const int Colours[]={0xc8c8bd,0xb5b7b4,0x49575a,0x637783,0x8f6351};
            ParkedCompact(W,At(Line+1.74,44.98,.42),Bearing+(Wear.RandBool()?90.:-90.)+
                Wear.FRandRange(-3.f,3.f),Colours[Wear.RandRange(0,4)]);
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

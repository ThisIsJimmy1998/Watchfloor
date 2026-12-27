// Illustrative waterfront scenery in each basin's own tile coordinates.
// The original wharves, traffic, berths and watch objects are unchanged.
// All solids go to the two existing geometry batches. Only planting and
// survey lookups need the camera translation applied here.
struct FHarbourDistrict
{
    const FBackdrop& W;
    const FCoastGrid& Coast;
    FRandomStream Salt;
    FFieldGrove Grove;

    struct FFront
    {
        FVector2D Origin,Axis;
        double Yaw;
        FFront(FVector2D Start,FVector2D Direction)
            : Origin(Start),Axis(Direction.GetSafeNormal()),
              Yaw(FMath::RadiansToDegrees(FMath::Atan2(Axis.Y,Axis.X))) {}
        FVector2D Point(double X,double Y) const
        {
            return Origin+X*Axis+Y*FVector2D(-Axis.Y,Axis.X);
        }
        FVector At(double X,double Y,double Z) const
        {
            const auto P=Point(X,Y);
            return {P.X,P.Y,Z};
        }
    };

    double Ground(FVector2D P) const
    {
        return Coast.Height(P.X+W.Shift.X,P.Y+W.Shift.Y);
    }
    void Part(const FFront& F,double X,double Y,double Z,FVector Dimensions,int Pigment) const
    {
        W.Box(F.At(X,Y,Z),Dimensions,Surface(Pigment),F.Yaw);
    }

    // A short raised foundation straddles only gently sloping dry ground.
    // Sample the corners, centre and midpoints before adding the structure.
    bool Foundation(const FFront& F,double X,double Y,double Length,double Width,double& Deck)
    {
        double Low=Ground(F.Point(X,Y)),High=Low;
        for(int I=-1;I<=1;++I) for(int J=-1;J<=1;++J)
        {
            const double Z=Ground(F.Point(X+I*.5*Length,Y+J*.5*Width));
            Low=FMath::Min(Low,Z);
            High=FMath::Max(High,Z);
        }
        if(Low<-.01 || High-Low>1.15 || High>4.) return false;
        Deck=High+.14;
        const double Depth=Deck-Low+.48;
        Part(F,X,Y,Deck-.5*Depth,{Length,Width,Depth},0xa7a497);
        return true;
    }

    void Planting(const FFront& F,double From,double To,double Across,double Spread,bool Trees)
    {
        for(double X=From+1.5;X<To-1.5;X+=Salt.FRandRange(2.2f,4.1f))
        {
            const auto P=F.Point(X,Across+Spread*Salt.FRandRange(-.5f,.5f));
            const double Z=Ground(P);
            if(Z<-.01 || Z>68.) continue;
            const bool Tall=Trees && Salt.FRand()<.22f;
            const double Scale=Salt.FRandRange(.59f,1.04f);
            Grove.Plant(Tall?FFieldGrove::Laurel:FFieldGrove::Brush,
                W.Shift+FVector(P.X,P.Y,Z-(Tall?.43:.16)),Salt.FRandRange(-180.f,180.f),
                Scale*(Tall?1.:1.34),Scale*(Tall?.92:.76));
        }
    }

    // Louvered workshop, raised clerestory and a shaded pedestrian arcade.
    // Narrow roof panels keep the metal finish separate from concrete pads.
    void Arcade(const FFront& F,double X,double Y,int Bays,int Metal)
    {
        const double Span=6.*Bays;
        double Top;
        if(!Foundation(F,X,Y,Span+6.,27.,Top)) return;
        auto Piece=[&](double U,double V,double Z,FVector Size,int Tint)
        {
            Part(F,X+U,Y+V,Top+Z,Size,Tint);
        };
        Piece(0,-2.,3.83,{Span,15.8,7.66},0xc9c6b6);
        Piece(0,-2.,.42,{Span+.14,16.05,.82},0x83867f);
        for(int Row=-1;Row<=1;++Row)
            Piece(0,-2.+Row*5.8,7.83,{Span+1.7,5.8,.39},Metal);
        Piece(0,-2.,8.46,{Span-6.,2.87,1.2},0x536566);
        Piece(0,-2.,9.07,{Span-5.,3.87,.21},0xc2c4b8);
        Piece(0,8.1,3.81,{Span+1.,5.82,.29},0xa5ada7);
        Piece(0,10.93,3.81,{Span+1.,.35,.49},0xd5cfb9);
        Piece(0,6.05,5.91,{Span-1.,.35,1.58},0x445760);
        Piece(0,6.22,6.89,{Span-.6,.72,.17},0xd3d0bb);
        for(int I=0;I<Bays;++I)
        {
            const double U=(I+.5)*6.-Span*.5;
            Piece(U,5.98,1.8,{4.41,.31,3.57},I%3?0x6e7875:0x404b4b);
            Piece(U,-9.94,5.35,{4.81,.18,1.69},0x54646b);
            Piece(U-3.,6.08,5.97,{.71,.53,1.91},0xcac9b9);
            Piece(U-3.,10.48,1.88,{.41,.42,3.77},0xbfbba9);
            Piece(U-3.,-2.,8.05,{.15,17.37,.16},0xb2b7af);
            if(I%3==0)
                Piece(U,8.46,.085,{4.61,1.37,.16},0x939486);
        }
        Piece(Span*.5,10.48,1.88,{.41,.42,3.77},0xbfbba9);
        for(int Side:{-1,1})
        {
            Piece(Side*(Span*.5+1.19),-5.,1.41,{1.88,4.7,2.8},0xa0a79d);
            Piece(Side*(Span*.5+1.19),-5.,2.83,{1.47,3.6,.12},0x515d58);
        }
    }

    // Workstations on the unused outer shoulder of the western seawall.
    // The through lane and all six junctions are kept entirely clear.
    void ShoreStation(const FFront& F,double X,int Style)
    {
        constexpr double Top=.26;
        auto Piece=[&](double U,double V,double Z,FVector Size,int Tint)
        {
            Part(F,X+U,17.+V,Top+Z,Size,Tint);
        };
        Piece(0,0,.044,{48.,14.,.088},0xa5a194);
        Piece(0,6.71,.136,{48.,.41,.18},0xc3bdac);
        Piece(0,-6.27,.106,{47.,.34,.042},0xccaf73);
        Piece(-13.,1.,1.63,{12.,6.8,3.2},0xbdb9ab);
        Piece(-13.,1.,3.3,{13.33,7.93,.35},Style?0x758996:0x999a91);
        Piece(-13.,-2.47,1.77,{9.73,.2,1.55},0x3f5157);
        Piece(-13.,-3.14,2.81,{10.81,2.22,.21},0xb9b7aa);
        for(int I=-2;I<=2;++I)
            Piece(-13.+I*2.17,-2.62,1.75,{.21,.31,1.77},0xd3cbb5);
        for(int I=0;I<3;++I)
        {
            const double U=-2.+8.*I;
            Piece(U,1.,.18,{6.,6.63,.24},0x777d79);
            if(Style==1)
            {
                Piece(U,1.,1.14,{3.71,4.2,1.76},0x798582);
                Piece(U,1.,2.1,{4.24,4.73,.19},0xb7b9ab);
                Piece(U,-1.16,1.21,{3.,.19,.81},0x465452);
            }
            else
            {
                W.Cylinder(F.At(X+U,18.,Top+.78),2.13,.99,Surface(0x47504c));
                W.Cylinder(F.At(X+U,18.,Top+1.32),1.15,.12,Surface(0xaca899));
            }
            Piece(U-3.44,-1.18,.122,{.27,8.1,.052},0xd2c5a0);
        }
    }

    // Hooded shore connections. These are fixed to one shoulder of the
    // existing piers, opposite the freight stands and well inside the edge.
    void ShorePower(const FFront& F,double X,bool Long)
    {
        const double Width=Long?14.:9.;
        auto Piece=[&](double U,double V,double Z,FVector Size,int Tint)
        {
            Part(F,X+U,10.5+V,.24+Z,Size,Tint);
        };
        Piece(0.,0.,.128,{Width+5.,6.9,.24},0xa59f8e);
        Piece(0.,0.,.321,{Width+1.,4.2,.22},0xbfbba7);
        Piece(0.,-.1,2.97,{Width+1.5,5.91,.23},Long?0x7b8d8e:0xa4aa9e);
        Piece(0.,-2.99,2.89,{Width+1.5,.17,.35},0xc3c0b4);
        for(int S:{-1,1})
        {
            Piece(S*Width*.48,0.,1.68,{.25,4.12,2.74},0x68716e);
            Piece(S*(Width*.5+1.52),0.,.278,{.44,6.77,.081},0xd6b165);
        }
        const int Bays=Long?4:3;
        for(int I=0;I<Bays;++I)
        {
            const double U=Width*((I+.5)/Bays-.5);
            Piece(U,.22,1.4,{2.21,2.65,2.07},0x71817b);
            Piece(U,-1.14,1.56,{1.87,.16,1.2},0x374946);
            Piece(U,1.62,1.39,{1.91,.18,1.19},0x57635f);
            Piece(U,-.1,3.12,{.21,5.93,.094},0xc8c5b4);
        }
        // Covered conduit crossing to the outer rim, below the coping.
        Piece(0.,4.87,.069,{1.2,3.4,.136},0x777b73);
    }

    void EastPierDetails()
    {
        // Match Harbour's five original axes. Start seaward of the staging
        // apron and use the pier elevation even at the inshore ends.
        const double Piers[][4]={{-241,-629,-656,-81},{45,-508,-353,15},
            {330,-386,-68,137},{613,-265,202,277},{905,-149,486,398}};
        for(const auto& P:Piers)
        {
            const FVector2D A(P[0],P[1]),B(P[2],P[3]);
            const FFront F(A,B-A);
            const double Span=(B-A).Size();
            ShorePower(F,72.,false);
            ShorePower(F,224.,true);
            ShorePower(F,418.,true);
            ShorePower(F,565.,false);
            for(int Side:{-1,1})
            {
                const double Y=Side*7.2;
                Part(F,57.,Y,.275,{5.6,.52,.086},0xc8c1a4);
                // Grated service hatch and stripes at the pier head.
                const double Hatch=Span-14.;
                Part(F,Hatch,Y,.299,{8.2,3.44,.128},0x626962);
                for(int I=-3;I<=3;++I)
                    Part(F,Hatch+I,Y,.378,{.42,3.19,.076},0x919489);
                for(int I=0;I<4;++I)
                    W.Box(F.At(Span-3.71,Y+Side*(I*1.8),.273),
                        {4.13,.78,.086},Surface(0xd5ac56),F.Yaw+Side*34.);
            }
        }
    }

    // A sheltered parts store. Low rails and supporting sleepers under
    // each stack produce a stripe of alternating shade and galvanized steel.
    void BeamRack(const FFront& F,double X,double Y,int Count)
    {
        double Deck;
        if(!Foundation(F,X,Y,34.,13.,Deck)) return;
        for(int I=-2;I<=2;++I)
            Part(F,X+I*6.,Y,Deck+.19,{.73,10.51,.38},0x766554);
        for(int I=0;I<Count;++I)
        {
            const double V=Y+1.46*(I-(Count-1)*.5);
            const double Length=Salt.FRandRange(25.2f,29.9f);
            const double Height=Salt.FRandRange(.46f,1.17f);
            Part(F,X,V,Deck+.38+Height*.5,{Length,1.14,Height},0x586362);
            Part(F,X,V,Deck+.424+Height,{Length+.08,1.32,.11},
                I%3?0x909996:0xa87d61);
        }
    }

    // Fill only the exposed shore between the original dry-dock cheeks.
    // Keep the face below the rails and the tops of the neighbouring slabs.
    void Apron(const FFront& F,double From,double To,double Edge,double Back,double Top=.1) const
    {
        const double X=(From+To)*.5, Span=To-From;
        Part(F,X,(Edge+Back)*.5,Top-1.41,{Span,FMath::Abs(Back-Edge),2.82},0x999b91);
        const double Sign=Back>Edge?1.:-1.;
        Part(F,X,Edge+.49*Sign,Top+.085,{Span,1.03,.19},0xb5b3a3);
        for(double D=From+8.;D<To-4.;D+=14.)
            Part(F,D,Edge+3.86*Sign,Top+.017,{.19,6.67,.043},0x747873);
    }

    void WestQuays(const FFront& F,const FFront& Slip) const
    {
        // Shoulder along the six aligned finger piers. Leave openings for
        // the original transverse decks and their existing service lanes.
        constexpr double Bays[][2]={{.6,171.1},{191.5,372.1},{392.5,573.7},
            {592.8,772.7},{793.8,974.4}};
        for(const auto& Gap:Bays)
            Apron(F,Gap[0],Gap[1],Gap[0]<1.?44.:40.,28.3);
        Apron(F,-8.2,.6,63.,28.3,.087);

        // The first pier begins further offshore. Carry its access road
        // round the elbow, then along the returning wall to the workshops.
        Part(F,-20.65,6.8,-1.32,{41.5,70.8,2.91},0x93958b);
        Part(F,-24.7,62.8,-1.34,{33.4,45.,2.93},0x96978e);
        Part(F,-11.94,0.,.212,{24.1,8.,.204},0x5d6460);
        Part(F,-19.61,4.36,.203,{6.5,1.6,.175},0x747774);
        const auto Bend=Slip.Point(-155.,86.);
        const auto Join=F.Point(-20.,0.);
        const FFront Turn(Join,Bend-Join);
        const double Run=(Bend-Join).Size();
        Apron(Turn,.2,Run+6.,-27.,14.,.079);
        Apron(Slip,-160.,-57.,57.,102.);
        Apron(Slip,-57.,.1,-4.5,104.,.083);
        Part(Slip,166.,12.55,-1.35,{332.,16.8,2.86},0x989a8e);
        Strip(W,Join,Bend,7.5,.054,.177,0x707570);
        Strip(W,Bend,Slip.Point(-49.,86.),7.5,.076,.142,0x707570);
        Part(Slip,-49.,58.,.134,{8.,57.,.142},0x707570);
        Part(Slip,-47.,33.,.13,{8.,8.,.132},0x707570);

        // Each 35 m clear opening stays bounded by its original pier pair.
        Apron(Slip,331.7,385.5,-6.6,21.);
        Apron(Slip,442.1,585.3,-6.6,21.);
        Apron(Slip,642.,822.,-6.6,21.);
    }

    void SlipDetails(const FFront& F)
    {
        // The existing cutouts retain their full depth and width. Lay
        // pairs of rails on the pier tops, clear of the gantry footprints.
        for(double Centre:{414.,614.})
        {
            for(int S:{-1,1})
            {
                const double V=Centre+S*23.;
                for(int Side:{-1,1})
                {
                    const double X=V+Side*3.34;
                    Part(F,X,26.,.244,{.94,47.,.147},0x606966);
                    Part(F,X,26.,.346,{.26,47.,.119},0xc3bfb2);
                    Part(F,X,139.,.244,{.94,115.,.147},0x606966);
                    Part(F,X,139.,.346,{.26,115.,.119},0xc3bfb2);
                }
                for(int I=0;I<8;++I)
                {
                    const double Y=24.+I*24.;
                    if(Y>51. && Y<82.) continue;
                    Part(F,V-1.55*S,Y,.29,{1.24,2.6,.21},0x555e5f);
                    Part(F,V-1.55*S,Y,.413,{1.05,2.16,.092},0xb9b9ad);
                    Part(F,V+1.48*S,Y,.243,{1.55,3.13,.11},0xcaa664);
                }
            }
            for(int I=-3;I<=3;++I)
                Part(F,Centre+I*6.,206.,.298,{3.,.42,.119},0xd7c698);
        }
        // Work courts between and behind the original dry docks.
        Part(F,505.,29.,.028,{119.,12.,.097},0x777b72);
        Part(F,505.,119.,.029,{119.,12.,.098},0x82837b);
        Part(F,466.,112.,.025,{9.2,175.,.092},0x777b73);
        Part(F,562.,112.,.026,{9.2,175.,.097},0x88897f);
        for(double Y:{29.,119.})
        {
            for(int S:{-1,1})
                Part(F,513.,Y+S*5.36,.086,{85.,.22,.023},0xcec6ad);
            for(double X=476.;X<553.;X+=12.7)
                Part(F,X,Y,.092,{5.,.29,.031},0xd5cdb1);
        }
        BeamRack(F,495.,51.,7);
        BeamRack(F,535.,51.,5);
        BeamRack(F,495.,190.,5);
        BeamRack(F,535.,190.,6);
        BeamRack(F,329.,77.,6);
        BeamRack(F,329.,96.,5);
        BeamRack(F,329.,115.,7);
        BeamRack(F,329.,188.,6);
        Planting(F,476.,553.,136.,2.8,false);
        Planting(F,287.,365.,210.,4.,true);
    }

    void HallFronts()
    {
        // The existing five service halls sit on plinths at .28 m. Their
        // louvres and ridges already exist. Dress only the open aprons.
        const double Angle=FMath::DegreesToRadians(74.);
        for(int I=0;I<5;++I)
        {
            const FFront F({-172.+I*45.,32.+I*170.},{FMath::Cos(Angle),FMath::Sin(Angle)});
            const bool Wide=I%2!=0;
            const double Edge=Wide?36.:16.1;
            const double Canopy=Wide?5.3:8.5;
            const double Height=Wide?7.54:5.81;
            const int Bays=Wide?10:5;
            const double Pitch=Wide?11.4:10.6;
            const double Length=Bays*Pitch;
            const double Mid=Edge+Canopy*.5+.21;
            const double Face=Edge+Canopy;
            for(int Side:{-1,1})
                Part(F,0.,Mid+Side*Canopy*.25,Height,{Length+1.3,Canopy*.5,.38},
                    Wide?0x99a7a9:0xb2b2a4);
            Part(F,0.,Face,Height-.17,{Length+1.3,.48,.51},0x687979);
            Part(F,0.,Mid,.51,{Length,Canopy,.48},0x8b9089);
            Part(F,0.,Face,.61,{Length,.4,.67},0x717168);
            for(int J=0;J<=Bays;++J)
            {
                const double U=J*Pitch-Length*.5;
                Part(F,U,Face-.57,(Height+.73)*.5,{.44,.51,Height-.69},0xa4a598);
                Part(F,U,Mid,Height+.21,{.26,Canopy+.28,.14},0xd9d4c0);
                Part(F,U,Face-.57,1.21,{.66,.69,.94},0xccac65);
                if(J==Bays) break;
                const double Bay=U+Pitch*.5;
                Part(F,Bay,Face+.24,.65,{3.31,.31,.54},0x414a46);
                if(!Wide)
                {
                    Part(F,U,33.,.296,{.26,14.1,.032},0xcac299);
                    Part(F,Bay,39.4,.307,{6.,.33,.041},0xcac299);
                    if(I==4 && J==0) continue; // Mapped side street.
                    Part(F,Bay,-28.,.46,{5.8,8.11,.38},0x747b75);
                    Part(F,Bay,-28.,1.73,{4.17,6.05,2.26},0xa9ada5);
                    Part(F,Bay,-28.,2.9,{3.4,5.37,.16},0x515e5f);
                    for(int K=-1;K<=1;++K)
                        Part(F,Bay,-28.+K*1.5,3.01,{3.62,.19,.12},0xb6b9aa);
                }
            }
        }
    }

    void Hillside(const FFront& F)
    {
        // A stepped retaining face marks the foot of the cut. Seat each
        // panel below the ground on its downhill side, following the rise
        // of the surveyed mesh on the uphill side.
        for(int I=0;I<46;++I)
        {
            if(I==15 || I==16) continue; // Access lane through the cut.
            const double X=-35.+I*16.;
            const double High=Ground(F.Point(X,-171.));
            const double Low=Ground(F.Point(X,-165.));
            if(Low<0. || High-Low<.54 || High>9.) continue;
            const double Crest=High+.38;
            const double Height=Crest-Low+.73;
            Part(F,X,-168.,Crest-.5*Height,{16.,5.99,Height},
                I%5==0?0x838778:0x88897f);
            Part(F,X,-165.39,Crest+.071,{16.,1.16,.22},0xb5b3a2);
            Part(F,X-7.68,-164.56,Crest-.54*Height,{.68,1.14,Height},0x989a8b);
            for(int S:{-1,1})
                Part(F,X+S*3.8,-164.93,Crest-.68,{.79,.25,.46},0x4c544f);
        }
    }

    void SurfaceBasin()
    {
        EastPierDetails();
        // This axis is parallel to the five existing warehouse yards. The
        // uphill offices and the bottom of the wooded cut share its bearing.
        const FFront F({0.,-785.},{1.,.425});
        Hillside(F);
        Part(F,298.,-62.,.031,{872.,11.,.107},0x747973);
        for(int Side:{-1,1})
        {
            Part(F,298.,-62.+Side*5.,.096,{872.,.33,.032},0xc9c4ad);
            Part(F,298.,-62.+Side*6.59,.026,{872.,2.24,.084},0xb3ac9e);
        }
        for(double X=-127.;X<729.;X+=13.3)
            Part(F,X,-62.,.097,{4.4,.28,.03},0xd4c491);
        for(double X:{-8.,182.,372.,562.})
            Part(F,X,1.,.026,{8.9,119.,.096},0x85877c);
        for(double X:{-91.,160.,400.,660.})
        {
            Part(F,X,-87.,.012,{36.,22.,.112},0xa09d90);
            Part(F,X,-73.,.023,{6.,11.,.102},0x8d8e83);
            for(int S:{-1,1})
            {
                Part(F,X+S*13.,-80.,.18,{9.1,.41,.24},0xbcb6a6);
                Planting(F,X+S*20.-5.,X+S*20.+5.,-73.,3.5,true);
            }
        }
        Arcade(F,28.,-104.,13,0x788c99);
        Arcade(F,282.,-104.,15,0x969c96);
        Arcade(F,512.,-104.,11,0x748791);
        Arcade(F,-83.,-8.,12,0x8a9491);
        for(double X:{28.,282.,512.})
            Part(F,X,-80.,.018,{6.,26.,.1},0x989885);
        Planting(F,-113.,721.,-130.,6.,true);
        for(double Y:{-143.,-149.,-157.})
        {
            Planting(F,-106.,197.,Y,5.,true);
            Planting(F,229.,723.,Y,5.,true);
        }
        for(double X:{87.,277.,467.,657.})
            Planting(F,X-78.,X+77.,-47.,3.7,true);
    }

    // Rounded service entrance between the end of the mapped street
    // and the return wall. Remain on the graded side of the first hall.
    void WestFrontage(const FFront& F) const
    {
        const FVector2D Drive[]={F.Point(19.94,-72.63),F.Point(30.7,-61.),
            F.Point(35.,-53.),F.Point(35.,-4.)};
        for(int I=1;I<int(UE_ARRAY_COUNT(Drive));++I)
        {
            const auto A=Drive[I-1],B=Drive[I];
            const auto U=(B-A).GetSafeNormal();
            const FVector2D V(-U.Y,U.X);
            const double Top=I==3?.302:.086+.009*I;
            Strip(W,A-U*1.1,B+U*.3,6.,-.24,Top+.24,0x595f60);
            for(double S:{-1.,1.})
            {
                const auto Side=V*S;
                Strip(W,A+4.3*Side,B+4.3*Side,2.6,-.26,Top+.255,0xa29c8b);
                Strip(W,A+2.69*Side,B+2.69*Side,.16,Top,.018,0xd6cea9);
                Strip(W,A+3.19*Side,B+3.19*Side,.29,Top,.012,0x424b48);
            }
            for(double T=4.;T<(B-A).Size()-2.;T+=8.4)
                Strip(W,A+U*(T-1.35),A+U*(T+1.35),.19,Top,.019,0xc6af79);
        }
        // Patched concrete and shallow drainage on the existing seawall.
        // Restrict repairs to the two unoccupied shoulders. The original
        // traffic and all junctions keep their existing routes and levels.
        FRandomStream Concrete(82041);
        constexpr int Paint[]={0x979487,0xacab9f,0xb2aa98,0x898b80,0x96998f};
        for(double X=8.;X<1010.;X+=13.)
        {
            for(double Side:{-1.,1.})
            {
                const double Y=Side*7.17;
                const bool Access=Side<0. ? FMath::Abs(X-35.)<13. :
                    FMath::Abs(FMath::Fmod(X+120.,201.)-100.)<20.;
                if(Access) continue;
                W.World.PavingMark(W.Shift+F.At(X,Y,.271),11.52,4.42,
                    Surface(Paint[Concrete.RandRange(0,4)]),F.Yaw,true);
                W.World.PavingMark(W.Shift+F.At(X,Side*5.53,.281),11.46,.33,
                    Surface(0x5a5c53),F.Yaw);
                if(Concrete.FRand()<.42f)
                    W.World.PavingMark(W.Shift+F.At(X+3.,Side*5.66,.296),
                        1.66,.75,Surface(0x3c463f),F.Yaw);
            }
        }
    }

    void WesternBasin()
    {
        const FFront F({-267.,-41.},{281.,993.});
        for(int I=0;I<5;++I) ShoreStation(F,81.+I*201.,I%2);
        HallFronts();
        for(double Y:{-140.,-152.,-165.})
        {
            // Two breaks leave the mapped hillside buildings and the
            // higher zigzagging access road clear.
            Planting(F,115.,489.,Y,7.,true);
            Planting(F,570.,707.,Y,7.,true);
            Planting(F,864.,922.,Y,7.,true);
        }
        const FFront Slip({-149.,-291.},{.811,-.584});
        WestQuays(F,Slip);
        WestFrontage(F);
        Arcade(Slip,506.,85.,10,0x718892);
        Arcade(Slip,509.,162.,9,0x909893);
        Arcade(Slip,325.,154.,8,0x828985);
        SlipDetails(Slip);
    }
};

void HarbourArt(const FBackdrop& W,const FCoastGrid& Coast,bool West)
{
    FHarbourDistrict District{W,Coast,FRandomStream(West?15459:25872),{}};
    if(District.Ground(West?FVector2D(-172.,32.):FVector2D(80.,-751.))<-.01) return;
    if(West) District.WesternBasin();
    else District.SurfaceBasin();
    HainanWoods(W,Coast,West,District.Grove);
    // Reuse one local material for the hill and harbour plantings. The
    // shared mesh and the materials of all neighbouring sites stay intact.
    auto* Stage=W.World.Root();
    auto* Trees=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid"));
    if(!Stage || !Trees) return;
    if(auto* Woodland=UMaterialInstanceDynamic::Create(Trees,Stage))
    {
        Woodland->SetScalarParameterValue(TEXT("HainanCanopy"),1.f);
        TInlineComponentArray<UInstancedStaticMeshComponent*> Batches;
        Stage->GetComponents(Batches);
        for(auto* Batch:Batches)
            if(Batch->ComponentHasTag(TEXT("WatchfloorGrove")) && Batch->GetMaterial(0)==Trees)
                Batch->SetMaterial(0,Woodland);
        Trees=Woodland;
    }
    District.Grove.Submit(Stage,Trees);
}

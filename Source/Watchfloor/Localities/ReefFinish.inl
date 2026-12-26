// Additional fixed scenery in FReefDistrict. Keep all ground work in the
// local tile frame and use the existing geometry and grove batches.
void Designators(bool Cargo)
{
    // Runway axes and designators follow the project's OSM reduction:
    // Fiery Cross 05/23, Subi 03/21. Read each pair from its approach end.
    const double Centre=Cargo?1300.:495., Half=Cargo?1502.5:1503., Lane=Cargo?-200.:-210.;
    constexpr int Ivory=0xe2dfcf,OldPaint=0xd2d1c5,Gold=0xdab86b;
    for(int Side:{-1,1})
    {
        const double End=Centre+Side*Half;
        const int Number=Cargo?(Side<0?3:21):(Side<0?5:23);
        auto Mark=[&](double Forward,double Across,double L,double D,int Paint)
        {
            W.Box({End-Side*Forward,Lane-Side*Across,Forward<0.?.057:.093},{L,D,.016},Surface(Paint));
        };
        Mark(3.5,0.,1.12,53.8,Ivory);
        // The 16 m numerals fit in the clear interval between centre dashes.
        for(int Digit=0;Digit<2;++Digit)
        {
            const int Value=Digit?Number%10:Number/10;
            const double Offset=Digit?5.8:-5.8;
            auto Stroke=[&](double F,double A,double Width,double Depth)
            {
                Mark(82.5+F,Offset+A,Width,Depth,Ivory);
            };
            if(Value==1)
            {
                Stroke(0.,0.,16.,1.96);
                Stroke(6.92,-1.83,2.16,1.7);
                continue;
            }
            Stroke(-7.15,0.,1.7,8.2);
            Stroke(7.15,0.,1.7,8.2);
            if(Value!=0) Stroke(0.,0.,1.66,8.2);
            for(double S:{-1.,1.})
            {
                if(Value==0) Stroke(0.,S*3.21,12.6,1.78);
                else
                {
                    const bool Left=(Value==2 && S<0.) || (Value==5 && S>0.);
                    Stroke(S*3.565,Left?-3.21:3.21,5.47,1.78);
                }
            }
        }
        for(double Sign:{-1.,1.})
        {
            for(double D:{755.,906.}) Mark(D,Sign*14.8,20.4,1.53,OldPaint);
            Mark(26.,Sign*24.,27.,1.62,Ivory);
            // Paired joints crossing the short paved runout.
            for(double D:{8.,18.,28.,38.})
                Mark(-D,Sign*14.,.17,27.5,0x777b75);
        }
        W.Box({End+Side*21.,Lane,.017},{42.,58.,.063},Surface(0x8b8b80));
        for(double D:{12.,30.}) for(double Sign:{-1.,1.})
            Strip(W,{End+Side*(D-5.),Lane},{End+Side*(D+5.),Lane+Sign*18.},.78,.049,.016,Gold);
    }
    // Rounded fillets and curved yellow leads join each existing crossing.
    auto Turn=[&](double X,double Width,bool Left,bool Right)
    {
        for(int Side:{-1,1})
        {
            if(Side<0?!Left:!Right) continue;
            for(double Sign:{-1.,1.})
            {
                const double Edge=Lane+(Sign<0.?30.:82.);
                for(int I=0;I<9;++I)
                {
                    const double D=(I+.5)*1.55;
                    const double Reach=14.-FMath::Sqrt(196.-FMath::Square(14.-D));
                    W.Box({X+Side*(Width*.5+Reach*.5),Edge-Sign*D,.021},
                        {Reach+.09,1.57,.063},Surface(0x929487));
                }
            }
            for(int I=0;I<10;++I)
            {
                auto At=[&](int J)
                {
                    const double A=J*UE_PI*.05;
                    return FVector2D(X+Side*22.*(1.-FMath::Cos(A)),Lane+71.+22.*FMath::Sin(A));
                };
                Strip(W,At(I),At(I+1),.42,.109,.015,Gold);
            }
        }
        Strip(W,{X,Lane+29.},{X,Lane+71.},.41,.105,.013,Gold);
        if(Cargo && (X==310. || X==2253.)) return;
        for(double D:{54.,55.4})
            Strip(W,{X-Width*.47,Lane+D},{X+Width*.47,Lane+D},.44,.124,.016,Gold);
    };
    Turn(Centre-Half+42.,24.,false,true);
    Turn(Centre+Half-42.,24.,true,false);
    Turn(Cargo?Centre-Half+3005.*.46:-45.,20.,true,true);
    if(Cargo)
    {
        Turn(310.,21.5,true,true);
        Turn(2253.,21.5,true,true);
    }
    else
    {
        // The mapped midfield taxi spur finishes at the fixed apron edge.
        Strip(W,{343.,Lane+30.},{343.,-81.},20.,.002,.062,0x95958a);
        Turn(343.,20.,true,true);
        Strip(W,{343.,Lane+93.},{343.,-81.},.37,.111,.016,Gold);
    }
}


// A salt-stained path and dark wet armour above the existing toe.
// Keep all detail in the current island batches. No additional textures.
template<size_t N>
void EastShore(const FVector2D (&Chain)[N])
{
    FRandomStream Pebble(321502);
    for(size_t I=1;I<N;++I)
    {
        const FVector2D A=Chain[I-1],B=Chain[I];
        const double Length=(B-A).Size();
        const auto U=(B-A)/Length;
        const FVector2D V(-U.Y,U.X);
        const double Angle=FMath::RadiansToDegrees(FMath::Atan2(U.Y,U.X));
        auto Point=[&](double D,double S,double Z)
        {
            const auto P=A+D*U+S*V;
            return FVector(P.X,P.Y,Z);
        };
        // A narrower shoulder on the street corner nearest the track.
        const bool Narrow=A.Y>=1044. && B.Y<1211.;
        const double Width=Narrow?2.:8.2;
        const double Top=I%2?.063:.072;
        const auto C=Point(Length*.5,-10.1-.5*Width,Top-.89);
        W.Box(C,{Length+.8,Width,1.78},Surface(0xb9ad94),Angle);
        for(double D=3.;D<Length-5.;D+=Pebble.FRandRange(10.f,21.f))
        {
            const double Run=FMath::Min(Length-1.-D,double(Pebble.FRandRange(3.f,9.f)));
            W.World.PavingMark(W.Shift+Point(D+Run*.5,-10.6-.31*Width,Top+.014),
                Run,Width*.55,Surface(Pebble.RandBool()?0x99907e:0xb3a68e),Angle,true);
            W.World.PavingMark(W.Shift+Point(D,1.84,.173),
                1.69,.56,Surface(0x65675c),Angle);
        }
        // The wall sits on the original shoreline, in front of the road.
        // Vary the dark lower course independently from the coping.
        for(double D=2.;D<Length-4.;D+=Pebble.FRandRange(5.f,9.f))
        {
            const double Run=FMath::Min(Length-D,double(Pebble.FRandRange(3.f,7.f)));
            const double Level=Pebble.FRandRange(-1.21f,-.55f);
            W.Box(Point(D+Run*.5,3.91,Level-1.43),{Run,2.34,2.86},
                Surface(Pebble.RandBool()?0x666962:0x888576),Angle+Pebble.FRandRange(-6.f,6.f));
        }
    }
}

// A lightly used lane through the shelter belts next to the coastal street.
// Preserve the surveyed pigment in each open plot between the tree rows.
void GardenRoad()
{
    const FVector2D Route[]={{4166.,1121.},{4166.,1195.},{4097.,1418.},
        {3978.,1676.},{3936.,1840.},{3936.,2067.}};
    auto Lane=[&](FVector2D A,FVector2D B,double Top)
    {
        const double Length=(B-A).Size();
        const auto U=(B-A)/Length;
        const FVector2D V(-U.Y,U.X);
        const double Heading=FMath::RadiansToDegrees(FMath::Atan2(U.Y,U.X));
        Strip(W,A-U,B+U,10.6,-.041,Top+.041,0x9d9789);
        for(double S:{-1.,1.})
        {
            Strip(W,A+S*V*5.3,B+S*V*5.3,.79,.008,Top+.031,0xb8af9c);
            Strip(W,A+S*V*4.62,B+S*V*4.62,.38,Top,.014,0x70706a);
        }
        for(double D=5.;D<Length-4.;D+=13.7)
        {
            const auto P=A+D*U;
            W.World.PavingMark(W.Shift+FVector(P.X,P.Y,Top+.013),
                4.,.22,Surface(0xcfc29e),Heading);
        }
    };
    for(int I=1;I<int(UE_ARRAY_COUNT(Route));++I)
        Lane(Route[I-1],Route[I],I%2?.068:.077);
    Lane({3788.,2093.},{3910.,2093.},.067);
    Lane({3962.,2093.},{4068.,2093.},.067);
    const FVector Centre(3936.,2093.,0.);
    W.Cylinder(Centre+FVector(0,0,.041),30.,.137,Surface(0xa49d8d));
    W.Cylinder(Centre+FVector(0,0,.157),19.7,.18,Surface(0xd5c7a6));
    W.Cylinder(Centre+FVector(0,0,.217),18.9,.113,Surface(0x77815e));
    Windbreak({4005.,1305.},{3922.,1559.},4.);
    Windbreak({4018.,1321.},{4085.,1343.},3.1);
    Windbreak({3991.,1407.},{4059.,1429.},3.1);
    Windbreak({3972.,1465.},{4034.,1487.},3.1);
    Windbreak({3953.,1525.},{4004.,1542.},3.1);
    Windbreak({4070.,1545.},{4143.,1580.},5.,true);
    Windbreak({4035.,1620.},{4114.,1657.},4.1);
    Windbreak({4005.,1691.},{4085.,1728.},4.1);
    Windbreak({3955.,1872.},{3955.,2040.},4.7);
    Windbreak({3916.,1872.},{3916.,2040.},4.7);
    Windbreak({3966.,1975.},{4057.,1975.},3.7,true);
    Windbreak({3832.,1951.},{3901.,1951.},4.);
    Windbreak({3802.,2018.},{3901.,2018.},3.8,true);
}

void ReefStreets(bool Cargo)
{
    if(!Cargo)
    {
        const FVector2D West[]={{-1002.,-385.},{-1355.,-222.},{-1438.,-224.},{-1445.,-203.},
            {-1442.,-164.},{-1437.,-150.},{-1411.,-112.},{-1415.,-89.},{-1413.,38.},{-1409.,53.},
            {-1396.,84.},{-1375.,103.},{-1333.,129.},{-1241.,175.},{-1211.,192.},{-1148.,244.},{-1120.,263.}};
        SeaWall(West);
        return;
    }
    // Close the remaining exposed stretches on the western seaward edge.
    // Points are the original local coastline, simplified only on long straights.
    const FVector2D West[]={{4367.,455.},{4353.,418.},{4325.,391.},{4206.,319.},{4171.,317.},
        {3956.,183.},{3940.,152.},{3506.,-106.},{3129.,-323.},{3006.,-368.},{2885.,-399.},
        {2577.,-405.},{2546.,-395.},{2525.,-373.},{2277.,-343.},{2019.,-306.},{1882.,-302.},
        {1738.,-306.},{1568.,-304.},{1069.,-304.},{839.,-307.},{711.,-311.},{583.,-307.},
        {532.,-325.},{259.,-479.},{-43.,-645.},{-57.,-658.},{-66.,-676.},{-85.,-692.},
        {-152.,-719.},{-267.,-742.},{-335.,-737.},{-390.,-726.},{-469.,-701.},{-547.,-653.},
        {-583.,-624.},{-657.,-537.},{-705.,-441.},{-729.,-360.},{-733.,-290.},{-721.,-202.}};
    const FVector2D Tip[]={{3789.,1181.},{3798.,1284.},{3772.,1563.},{3753.,1659.},
        {3723.,1745.},{3673.,2321.},{3677.,2351.},{3705.,2382.},{3733.,2396.},{3913.,2425.},
        {3934.,2420.},{3968.,2407.},{4071.,2313.},{4096.,2275.}};
    SeaWall(West);
    SeaWall(Tip);
    // Side wings and narrow garden courts accompany the three existing
    // blocks. The road, parking, annexes and sports grounds remain clear.
    for(int Row=0;Row<3;++Row)
    {
        const double Y=635.+Row*151.;
        for(double X:{3859.,3919.})
        {
            const double Height=Row==2?6.76:9.96;
            W.Box({X,Y+15.84,Height*.5},{12.1,14.48,Height},Surface(0xc4c1ae));
            for(double Side:{-1.,1.})
            {
                W.Box({X+3.15*Side,Y+15.84,Height+.24},{6.32,15.06,.49},
                    Surface(Row==1?0xa26d59:0x748085));
                for(double Level=2.;Level<Height;Level+=3.21)
                {
                    W.Box({X+6.07*Side,Y+15.84,Level},{.18,11.8,1.25},Surface(0x40535a));
                    W.Box({X+6.41*Side,Y+15.84,Level+.84},{.92,12.42,.17},Surface(0xe2d8bc));
                }
            }
            W.Box({X,Y+18.,Height+.92},{4.6,5.8,.98},Surface(0xadb2a9));
            W.Box({X,Y+18.,Height+1.45},{3.8,4.8,.13},Surface(0x5a6465));
        }
        Strip(W,{3866.,Y+21.},{3912.,Y+21.},1.9,.002,.07,0xb4ab98);
        Windbreak({3868.,Y+17.},{3883.,Y+17.},2.7,true);
        Windbreak({3898.,Y+17.},{3910.,Y+17.},2.7,true);
    }
    // Low sheds and sheltered plots at the end of the southern arm.
    Strip(W,{781.,2088.},{829.,2112.},7.8,.003,.073,0x989a89);
    Strip(W,{556.,2133.},{818.,2133.},7.2,.006,.059,0x91907e);
    Strip(W,{781.,2094.},{781.,2133.},6.9,.009,.062,0x989789);
    for(double X:{724.,746.,768.,790.}) ShoreAnnex(W,{X,2150.,.01},180.,0x929e9e);
    for(double X:{575.,615.,657.})
    {
        Strip(W,{X,2091.},{X,2128.},1.75,.005,.045,0xb8af97);
        Windbreak({X+2.4,2093.},{X+2.4,2127.},3.1);
    }
    Windbreak({607.,2142.},{704.,2142.},4.,true);
}

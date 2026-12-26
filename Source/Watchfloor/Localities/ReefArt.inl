// Fixed scenery in tile metres. Only the coast lookup and grove instances
// need an explicit translation. FBackdrop shifts every solid as it is drawn.
// Ground treatments, buildings and planting are illustrative, with their
// own random stream so switching the exercise camera never changes the art.
struct FReefDistrict
{
    const FBackdrop& W;
    const FCoastGrid& Coast;
    FRandomStream Weathering;
    FFieldGrove Grove;

    bool Dry(FVector2D P) const
    {
        return Coast.Height(W.Shift.X+P.X,W.Shift.Y+P.Y)>=-.01;
    }

    // Narrow shelter belts interspersed with wind-bent coconut palms.
    // Use the game's shrub and palm LODs, once per species for the island.
    void Windbreak(FVector2D A,FVector2D B,double Width,bool Palms=false)
    {
        const double Span=(B-A).Size();
        const auto U=(B-A)/Span;
        const FVector2D V(-U.Y,U.X);
        for(double D=2.;D<Span-2.;D+=Weathering.FRandRange(2.1f,4.3f))
        {
            const auto P=A+U*D+V*(Width*Weathering.FRandRange(-.43f,.43f));
            if(!Dry(P)) continue;
            const bool Tall=Palms && Weathering.FRand()<.19f;
            const double Size=Weathering.FRandRange(.55f,.94f);
            Grove.Plant(Tall?FFieldGrove::Coconut:FFieldGrove::Brush,
                W.Shift+FVector(P.X,P.Y,-.11),Weathering.FRandRange(-180.f,180.f),
                Size*(Tall?1.:1.32),Size*(Tall?.96:.62),1.,Tall?-4.:0.);
        }
    }

    // Simplified coast polylines from the game's existing tiles, traced
    // with dry ground on the left. Sink the backfill through the tidal
    // mesh so the cap bridges the last partially submerged grid cells.
    template<size_t N>
    void SeaWall(const FVector2D (&Chain)[N])
    {
        for(size_t I=1;I<N;++I)
        {
            const auto A=Chain[I-1],B=Chain[I];
            const double Span=(B-A).Size();
            const auto U=(B-A)/Span;
            const FVector2D Sea(-U.Y,U.X);
            auto P=[&](double X,double Y){ return A+X*U+Y*Sea; };
            Strip(W,P(-1.,-3.3),P(Span+1.,-3.3),14.,-2.92,3.04,0xaaa18e);
            Strip(W,P(-1.,3.6),P(Span+1.,3.6),.48,-2.44,1.51,0x535851);
            Strip(W,P(-.3,2.9),P(Span+.3,2.9),1.45,.11,.31,0xc8c1aa);
            Strip(W,P(0.,-3.2),P(Span,-3.2),7.1,.108,.058,0x939183);
            for(double D=4.;D<Span-15.;D+=Weathering.FRandRange(29.f,54.f))
            {
                Strip(W,P(D,2.88),P(D+Weathering.FRandRange(3.f,14.f),2.88),
                    1.49,.401,.032,Weathering.RandBool()?0xb5aa96:0xd5cbb0);
                const auto Rock=P(D,Weathering.FRandRange(3.9f,5.2f));
                const double Size=Weathering.FRandRange(2.2f,4.1f);
                W.Sphere({Rock.X,Rock.Y,-2.28},{Size*1.35,Size,Size*.81},
                    Surface(Weathering.RandBool()?0x878479:0x757567),Weathering.FRandRange(0.f,180.f));
            }
        }
    }

    // The five existing hangar meshes face -Y. A drained concrete forecourt
    // and a service recess sit between each door and the back access lane.
    void Forecourts(bool Cargo)
    {
        const double Centre=Cargo?0.:395.,Pitch=Cargo?74.:70.;
        const double Y=Cargo?151.:119.,RoadEdge=Cargo?104.:92.5;
        // The Fiery Cross driveways are off-centre between the doors.
        constexpr double Verge[]={2.3,-3.25,2.5,2.3};
        for(int I=-2;I<=2;++I)
        {
            const double X=Centre+Pitch*I,Front=Y-18.8;
            const double Depth=Front-RoadEdge;
            W.Box({X,RoadEdge+Depth*.5,.026},{56.,Depth+.85,.112},Surface(0xa5a294));
            for(int J=-3;J<=3;++J)
                W.Box({X+7.*J,RoadEdge+Depth*.5,.085},{.11,Depth,.012},Surface(0x686d67));
            W.Box({X,RoadEdge+.77,.092},{56.,.42,.025},Surface(0x444f50));
            W.Box({X,RoadEdge+1.21,.092},{56.,.23,.025},Surface(0xd7caae));
            for(int S:{-1,1})
            {
                const double Side=X+S*21.2;
                W.Box({Side,Front-2.,.102},{.29,3.8,.022},Surface(0xbd9958));
                W.Box({Side-S*1.46,Front-3.9,.102},{3.21,.27,.022},Surface(0xbd9958));
                W.Box({X+S*23.4,Front-1.58,.39},{.53,.5,.66},Surface(0xb59953));
            }
            if(I==2) continue;
            const double Gap=X+Pitch*.5+(Cargo?0.:Verge[I+2]);
            const double Recess=Y-(Cargo?13.:8.);
            W.Box({Gap,Y,-.026},{4.,32.,.19},Surface(0x979482));
            W.Box({Gap,Recess,.98},{3.1,5.7,1.87},Surface(0x818a82));
            W.Box({Gap,Recess,1.97},{3.45,6.2,.17},Surface(0xc9c6b5));
            W.Box({Gap,Recess-2.89,1.14},{2.81,.13,.88},Surface(0x394748));
            for(int J=-1;J<=1;++J)
                W.Box({Gap,Recess-2.97,1.13+J*.24},{2.95,.19,.075},Surface(0xb9b9aa));
            if(I%2==0) ParkedCompact(W,{Gap,Y+10.,.07},89.,0x687775);
        }
    }

    // Separate parked cars from the through lane with a wheel stop and
    // an intermittent palm screen. The centre aisle stays open at each end.
    void MotorCourt(double X,double Y,int Bays)
    {
        const double Span=3.2*Bays;
        W.Box({X,Y,.029},{Span+1.,12.,.092},Surface(0x898c82));
        W.Box({X,Y-5.88,.116},{Span+1.,.35,.18},Surface(0xbeb9ab));
        for(int J=0;J<=Bays;++J)
        {
            const double Bay=X+J*3.2-Span*.5;
            W.Box({Bay,Y-2.72,.083},{.16,5.95,.016},Surface(0xdad2b2));
            if(J==Bays) break;
            W.Box({Bay+1.6,Y-4.96,.147},{1.92,.32,.16},Surface(0xc9bf9f));
            if(Weathering.FRand()>.48f) continue;
            const int Paint[]={0xcccbc5,0x4c6169,0x9b9888,0x57625c,0x677a80};
            const double Turn=(Weathering.RandBool()?90.:-90.)+Weathering.FRandRange(-3.f,3.f);
            ParkedCompact(W,{Bay+1.6,Y-2.52,.078},Turn,Paint[Weathering.RandRange(0,4)]);
        }
        Windbreak({X-Span*.5,Y-9.5},{X+Span*.5,Y-9.5},2.7,true);
    }

    // A faded, hard-surfaced court, including the doubles alleys and the
    // centre strap on the net. Designed to read at close oblique angles.
    void RacquetCourt(double X,double Y)
    {
        W.Box({X,Y,.027},{34.,17.,.104},Surface(0x98836e));
        W.Box({X,Y,.085},{23.8,11.,.035},Surface(0x5b8581));
        for(int S:{-1,1})
        {
            for(double Side:{4.12,5.51})
                W.Box({X,Y+S*Side,.107},{23.92,.15,.016},Surface(0xe3dcc4));
            W.Box({X+11.89*S,Y,.112},{.16,11.,.019},Surface(0xe3dcc4));
            W.Box({X+6.4*S,Y,.112},{.16,8.2,.019},Surface(0xe3dcc4));
            W.Box({X,Y+6.2*S,.62},{.17,.17,1.18},Surface(0x4c5652));
        }
        W.Box({X,Y,.112},{12.8,.16,.019},Surface(0xe3dcc4));
        W.Box({X,Y,.62},{.069,12.4,.9},Surface(0x485956));
        W.Box({X,Y,1.09},{.083,12.4,.09},Surface(0xe4e1ce));
        W.Box({X,Y,.62},{.094,.11,1.},Surface(0xdcd8bd));
    }

    // Low workshops and nursery screens around the open tip. Both exercise
    // clearings and the access road between them are left unobstructed.
    void Spit()
    {
        Strip(W,{2098.,143.},{2234.,143.},5.4,.006,.066,0x99998b);
        Strip(W,{2098.,146.},{2234.,146.},.61,.058,.059,0xbab6a2);
        Strip(W,{2144.,72.},{2144.,143.},3.6,.005,.055,0xa5a396);
        MotorCourt(2120.,134.,9);
        W.Box({2120.,108.,.017},{29.,19.,.09},Surface(0xb8b09a));
        ShoreAnnex(W,{2115.,105.,.062},0.,0x798c91);
        W.Box({2128.,105.,1.31},{6.2,5.3,2.54},Surface(0xc8c3b4));
        W.Box({2128.,105.,2.69},{7.1,6.,.26},Surface(0xb3b0a2));
        W.Box({2128.,107.72,1.17},{4.9,.22,2.14},Surface(0x7c867e));
        Strip(W,{2104.,114.},{2098.,114.},3.7,.009,.055,0x979487);
        Windbreak({2104.,94.},{2137.,94.},2.4);
        Windbreak({2153.,84.},{2222.,84.},3.8);
        Windbreak({2153.,133.},{2212.,133.},3.8);
        for(double X:{2153.,2173.,2193.,2213.})
        {
            Windbreak({X,86.},{X,129.},2.33);
            if(X>2200.) continue;
            Strip(W,{X+3.,108.},{X+17.,108.},1.46,.003,.045,0xc3b99f);
            for(int Row=0;Row<5;++Row)
            {
                const double E=X+4.+Row*2.88;
                Strip(W,{E,90.},{E,105.},1.38,.006,.058,Weathering.RandBool()?0x737a50:0x8b805d);
            }
        }
        // Rougher gravel track along the lagoon side, with clipped
        // shelter belts on the uphill edge and staggered infill stones.
        Strip(W,{1842.,64.},{1982.,295.},4.4,.006,.052,0xb0a88d);
        Strip(W,{1850.,66.},{1931.,66.},3.9,.006,.05,0xaba18d);
        Windbreak({1868.,77.},{1925.,77.},4.,true);
        Windbreak({1868.,80.},{1979.,262.},4.);
        Windbreak({1944.,92.},{1991.,187.},4.);
        Strip(W,{1904.,93.},{1985.,240.},1.66,.005,.036,0xb3a68c);
        Windbreak({1924.,115.},{1951.,163.},3.);
        for(double X:{1990.,2012.,2043.})
            Windbreak({X,48.},{X+18.,48.},3.);
        Windbreak({2050.,186.},{2080.,186.},4.,true);
        Windbreak({2069.,242.},{2084.,242.},3.);
        Windbreak({2086.,247.},{2086.,286.},2.2);
        for(int I=0;I<9;++I)
        {
            const double X=2113.+I*11.9;
            W.Box({X,149.7,.078},{5.2,1.14,.034},Surface(0xbdb499));
        }
    }

    void NorthBank()
    {
        // The raised cap beside the runway is well inland around the bend.
        // Find the wet toe of that slope separately, leaving the survey
        // depths and the existing upper wall untouched.
        FRandomStream Stone(34025);
        for(double X=-328.;X<1136.;X+=Stone.FRandRange(2.5f,4.1f))
        {
            auto Sample=[&](double Y){return Coast.Height(W.Shift.X+X,W.Shift.Y+Y);};
            double Wet=-404.,DrySide=-307.;
            if(Sample(Wet)>=-2. || Sample(DrySide)<-2.) continue;
            for(int Step=0;Step<8;++Step)
            {
                const double Mid=(Wet+DrySide)*.5;
                if(Sample(Mid)<-2.) Wet=Mid;
                else DrySide=Mid;
            }
            const double S=Stone.FRandRange(2.5f,4.3f);
            W.Sphere({X,DrySide+Stone.FRandRange(-.54f,.87f),-2.37},
                {S*1.33,S,S*.76},Surface(Stone.RandBool()?0x868477:0xada592),
                Stone.FRandRange(-37.f,37.f));
        }
    }

    void AccessLane()
    {
        // Close the gaps where the mapped side streets stop at the edge
        // of the hand-drawn apron district. Leave the aircraft slab clear.
        Strip(W,{80.,87.},{130.2,87.},7.5,-.012,.082,0x82847d);
        Strip(W,{659.,87.},{667.5,87.},8.,-.014,.09,0x82847d);
        Strip(W,{664.,90.},{664.,105.},8.,-.016,.085,0x727671);
        Strip(W,{178.,89.},{178.,195.},7.3,-.015,.077,0x787b74);
        Strip(W,{178.,119.},{196.,119.},4.5,-.012,.068,0x8c8e81);
        Strip(W,{196.,92.},{196.,132.},3.1,-.008,.073,0xb2ab98);
        Strip(W,{181.,158.},{312.,158.},6.6,-.013,.083,0x757a74);
        for(double D=100.;D<187.;D+=13.)
            W.Box({178.,D,.068},{.21,4.5,.017},Surface(0xc9c3aa));
        Windbreak({99.,94.},{165.,94.},3.);
        Windbreak({107.,153.},{166.,153.},3.2,true);
        Windbreak({184.,150.},{275.,150.},3.);
        Windbreak({189.,112.},{189.,98.},2.);
    }

    // The WFT shows an athletics oval running across the island. Keep
    // the game's clear courtyard, inset from both cross streets, and
    // put its long straights along local Y. All paint shares the land batch.
    void Athletics()
    {
        constexpr double X=451.,Y=400.,Half=17.5,Lane=1.22,Inner=25.62;
        auto Mark=[&](double U,double V,double Z,double L,double D,double A,int RGB,bool Mat=false)
        {
            W.World.PavingMark(W.Shift+FVector(X+U,Y+V,Z),L,D,Surface(RGB),A,Mat);
        };
        auto Oval=[&](double R,double Width,double Z,int Tint,bool Mat)
        {
            constexpr int N=28;
            const double Chord=2.*(R+.5*Width)*FMath::Tan(UE_DOUBLE_PI/(2.*N));
            for(double S:{-1.,1.})
            {
                // Extend the outer straight into a short sprint lane.
                Mark(S*R,0.,Z,S>0.?98.:2.*Half,Width,90.,Tint,Mat);
                for(int I=0;I<N;++I)
                {
                    const double Angle=180.*(I+.5)/N;
                    const double A=FMath::DegreesToRadians(Angle);
                    Mark(R*FMath::Cos(A),S*(Half+R*FMath::Sin(A)),Z,
                        Chord+.018,Width,S*(90.+Angle),Tint,Mat);
                }
            }
        };
        Oval(Inner+3.*Lane,6.*Lane,.023,0xc46052,true);
        for(int I=0;I<=6;++I)
            Oval(Inner+I*Lane,I==0||I==6?.18:.095,.037,0xe2c5a9,false);
        for(double V:{-45.,45.}) Mark(Inner+3.*Lane,V,.044,6.*Lane,.19,0.,0xe7d3b8);

        // Small football pitch, including the two original goal frames.
        Mark(0.,0.,.039,26.,.25,0.,0xd9d1ae);
        for(double S:{-1.,1.})
        {
            Mark(S*13.,0.,.037,53.,.25,90.,0xd9d1ae);
            Mark(0.,S*26.5,.039,26.,.25,0.,0xd9d1ae);
            Mark(0.,S*21.,.041,11.,.19,0.,0xd9d1ae);
            W.Box({X,Y+S*26.5,2.18},{5.4,.29,.22},Surface(0xe3ddcf));
            for(double Side:{-1.,1.})
            {
                Mark(Side*5.5,S*23.75,.043,5.5,.19,90.,0xd9d1ae);
                W.Box({X+Side*2.61,Y+S*26.5,1.09},{.23,.23,2.22},Surface(0xe3ddcf));
            }
        }
    }

    // Paving on the *dry* sides of the southwest inlet. The tile still
    // defines the entire waterline, including the opening at the south.
    void Inlet()
    {
        const FVector2D Walk[]={{-1016.,146.},{-998.,133.},{-976.,130.},{-914.,142.},
            {-897.,161.},{-870.,174.},{-890.,274.},{-891.,292.},{-887.,311.}};
        for(int I=1;I<int(UE_ARRAY_COUNT(Walk));++I)
        {
            const auto A=Walk[I-1],B=Walk[I],U=(B-A).GetSafeNormal();
            const FVector2D Edge(-U.Y,U.X);
            // Small change in height keeps the overlaps at bends distinct.
            const double Z=.078+.004*(I%2);
            Strip(W,A-U*1.7,B+U*1.7,7.2,-1.,1.+Z,0x999586);
            Strip(W,A+Edge*2.8-U,B+Edge*2.8+U,1.35,Z,.29,0xd2c8b2);
            Strip(W,A+Edge*1.83,B+Edge*1.83,.45,Z,.018,0x675e51);
            const double Span=(B-A).Size();
            for(double D=5.;D<Span-2.;D+=7.4)
                Strip(W,A+D*U-Edge*3.53,A+D*U+Edge*1.52,.116,Z,.009,0x655f53);
        }
    }

    void FieryCross()
    {
        Forecourts(false);
        Spit();
        const FVector2D South[]={{-889.,316.},{-866.,341.},{-357.,517.},{693.,698.},
            {1071.,739.},{1194.,715.},{1869.,727.},{2256.,893.},{2315.,876.},{2340.,848.}};
        SeaWall(South);
        Windbreak({-804.,335.},{-453.,453.},4.);
        Windbreak({-334.,501.},{-137.,535.},5.);
        Windbreak({379.,609.},{738.,669.},4.,true);
        Windbreak({744.,673.},{832.,683.},4.);
        Windbreak({850.,701.},{1018.,701.},4.);
        Inlet();
        Athletics();
        RacquetCourt(377.,412.);
        W.Box({382.,437.,.026},{33.,20.,.113},Surface(0xc1b9a7));
        W.Box({382.,437.,.098},{25.,13.,.062},Surface(0x508999));
        for(int I=-2;I<=2;++I)
            W.Box({382.,437.+I*2.52,.135},{24.8,.18,.02},Surface(0x315d6a));
        Strip(W,{378.,473.},{378.,536.},4.3,.007,.052,0xa79d86);
        MotorCourt(406.,523.,16);
        Windbreak({443.,530.},{518.,530.},4.,true);
        Windbreak({479.,552.},{641.,551.},5.);
        Windbreak({480.,555.},{480.,616.},4.);
        Windbreak({550.,554.},{550.,629.},4.);
        Windbreak({643.,556.},{643.,644.},4.);
        NorthBank();
        AccessLane();
    }

    // Low-rise court blocks on the inner shore. Slender eaves, sunshades
    // and recessed bands of glazing carry across the two roof families.
    void CourtBlock(double X,double Y,double Span,int Floors,int Roof)
    {
        const double Eaves=Floors*3.24+.6;
        const int Limestone=0xc7c3ad;
        W.Box({X,Y,.014},{Span+9.,26.,.085},Surface(0x9b9a88));
        W.Box({X,Y,Eaves*.5},{Span,15.2,Eaves},Surface(Limestone));
        // Keep roof panels in the solid batch. A single wide, shallow
        // slab would select the world's concrete paving treatment.
        for(int Row=-1;Row<=1;++Row)
            W.Box({X,Y+Row*5.71,Eaves+.23},{Span+1.85,5.71,.59},Surface(Roof));
        for(int Side:{-1,1})
            W.Box({X,Y+8.4*Side,Eaves+.61},{Span+1.85,.29,.31},Surface(Limestone));
        W.Box({X-Span*.31,Y,Eaves+1.37},{8.6,6.2,1.9},Surface(0xacae9c));
        W.Box({X-Span*.31,Y,Eaves+2.4},{9.5,7.1,.29},Surface(Roof));
        for(double DX=.05;DX<.45;DX+=.13)
        {
            W.Box({X+DX*Span,Y,Eaves+.94},{3.89,5.2,.93},Surface(0xb9b9ab));
            W.Box({X+DX*Span,Y,Eaves+1.44},{2.92,4.5,.11},Surface(0x535f5e));
        }
        for(int Side:{-1,1})
        {
            for(int Floor=0;Floor<Floors;++Floor)
            {
                const double Sill=Floor*3.24+2.;
                W.Box({X,Y+Side*7.63,Sill},{Span-3.4,.19,1.46},Surface(0x425863));
                W.Box({X,Y+Side*7.92,Sill+.95},{Span-1.6,.98,.19},Surface(0xe0d9bd));
            }
            for(double DX=-.5*Span+6.;DX<.5*Span-1.;DX+=6.4)
                W.Box({X+DX,Y+Side*7.79,Eaves*.5},{.98,.39,Eaves},Surface(Limestone));
        }
        W.Box({X,Y+9.19,3.39},{13.,4.9,.28},Surface(Roof));
        W.Box({X,Y+7.95,1.66},{8.,.84,3.32},Surface(0x37494e));
        for(int S:{-1,1})
            W.Box({X+S*5.3,Y+10.94,1.65},{.45,.45,3.3},Surface(Limestone));
    }

    void Campus()
    {
        // A different scale from the southern gardens. Short blocks form
        // sheltered courts a street back from the lagoon-side promenade.
        const FVector2D Inner[]={{3148.,184.},{3800.,684.},{3779.,709.},{3745.,1118.}};
        // Keep all bends in the east bank from the original Subi coast
        // (OpenStreetMap contributors, 4242bba, geographic attribution).
        const FVector2D Outer[]={{4095.6,2274.5},{4100.7,2185.2},{4145.7,1739.9},
            {4237.8,1482.6},{4307.5,1376.5},{4398.4,1210.8},{4502.1,1044.3},
            {4495.3,1017.1},{4519.4,892.8},{4519.,820.8},{4505.6,730.4},
            {4467.2,609.2},{4465.4,582.},{4453.6,553.8},{4421.2,512.6},
            {4406.4,500.9},{4367.,454.6}};
        SeaWall(Inner);
        SeaWall(Outer);
        EastShore(Outer);
        Strip(W,{3778.,887.},{3827.,907.},10.,.004,.071,0x99978a);
        for(double X:{3827.,3983.,4166.,4430.})
        {
            Strip(W,{X,605.},{X,1117.},10.,.007,.066,0x939082);
            for(int S:{-1,1})
                Strip(W,{X+5.56*S,605.},{X+5.56*S,1117.},.99,.011,.092,0xb1a794);
        }
        for(double Y:{605.,763.,907.,1117.})
        {
            const double End=Y==907.?4166.:4430.;
            Strip(W,{3822.,Y},{End+5.,Y},10.,.006,.078,0x918f84);
            for(int S:{-1,1})
                Strip(W,{3822.,Y+S*5.63},{End+5.,Y+S*5.63},1.2,.009,.088,0xbbb19d);
        }
        for(int Row=0;Row<3;++Row)
        {
            const double Y=635.+Row*151.;
            const double X=3905.;
            CourtBlock(X-12.,Y,83.,Row==2?2:3,Row==1?0xa66f57:0x7c8583);
            CourtBlock(X+8.,Y+88.,72.,2,0x647c87);
            Strip(W,{3832.,Y+43.},{3978.,Y+43.},6.,.007,.058,0x9d9683);
            MotorCourt(X-22.,Y+35.,15);
            Windbreak({3840.,Y+54.},{3840.,Y+109.},3.,true);
            Windbreak({3969.,Y-9.},{3969.,Y+31.},4.,true);
            Windbreak({3854.,Y+110.},{3965.,Y+110.},4.);
            Windbreak({3903.,Y+53.},{3950.,Y+53.},4.,true);
            ShoreAnnex(W,{3935.,Y+25.,.01},0.,0xb5907b);
        }
        for(double X:{4057.,4238.,4360.})
        {
            CourtBlock(X,637.,79.,X==4238.?3:2,X>4100.?0xa76050:0x888e85);
            CourtBlock(X+12.,716.,68.,2,0x899390);
            Windbreak({X-31.,748.},{X+49.,748.},5.,true);
            Windbreak({X-46.,646.},{X-46.,706.},3.);
        }
        Strip(W,{3988.,675.},{4425.,675.},7.,.018,.063,0x898878);
        Strip(W,{4297.,680.},{4297.,757.},6.,.011,.065,0xaaa395);
        Windbreak({3995.,785.},{3995.,894.},5.,true);
        Windbreak({4149.,777.},{4149.,889.},5.);
        MotorCourt(4064.,892.,18);
        Windbreak({4001.,988.},{4137.,988.},5.);
        Windbreak({4001.,1086.},{4141.,1086.},5.,true);

        // Warm, weathered track with a grass infield. Use short tangent
        // strips on the bends to share the rest of the road mesh batch.
        constexpr double CX=4314.,CY=948.,Radius=42.,Half=41.;
        for(int S:{-1,1})
        {
            W.Box({CX,CY+Radius*S,.052},{2.*Half+1.,9.2,.132},Surface(0xa96552));
            for(int I=0;I<24;++I)
            {
                const double Angle=-90.+7.5*(I+.5);
                const double T=FMath::DegreesToRadians(Angle);
                W.Box({CX+S*(Half+Radius*FMath::Cos(T)),CY+Radius*FMath::Sin(T),.047+.001*I},
                    {9.2,6.19,.13},Surface(0xa96552),S*Angle);
            }
            W.Box({CX,CY+28.*S,.048},{104.,.42,.033},Surface(0xd7d3bb));
            W.Box({CX+52.*S,CY,.051},{.42,56.,.033},Surface(0xd7d3bb));
            for(double R:{39.,41.,43.,45.})
                W.Box({CX,CY+S*R,.129},{Half*2.,.19,.029},Surface(0xdab6a1));
        }
        W.Box({CX,CY,.051},{.42,56.,.033},Surface(0xd7d3bb));
        for(double X:{4255.,4295.,4335.})
            RacquetCourt(X,863.);
        Windbreak({4215.,889.},{4405.,889.},6.,true);
        Windbreak({4215.,1008.},{4405.,1008.},6.,true);
        Windbreak({4411.,890.},{4411.,1003.},5.);
        CourtBlock(4258.,807.,103.,2,0x9b6654);
        CourtBlock(4370.,806.,74.,3,0x707f81);
        CourtBlock(4254.,1054.,103.,2,0x707f81);
        CourtBlock(4373.,1054.,74.,2,0x9b6654);
        Strip(W,{4169.,836.},{4425.,836.},7.1,.008,.069,0xa19582);
        Strip(W,{4169.,1090.},{4425.,1090.},7.1,.008,.069,0xa19582);
    }

    void Gardens()
    {
        // Short employee streets behind the existing line of offices.
        // Keep the first tall plants well behind the marked stands.
        Strip(W,{-335.,202.},{268.,202.},11.,.003,.068,0x81877e);
        Strip(W,{268.,95.},{268.,289.},8.3,.013,.061,0x8e8d7f);
        Strip(W,{95.,288.},{268.,288.},8.,.007,.062,0x949587);
        Strip(W,{-336.,97.},{-336.,449.},8.,.011,.069,0x858679);
        Strip(W,{-337.,315.},{99.,315.},8.,.011,.065,0x918c80);
        Strip(W,{-335.,451.},{99.,451.},9.,.011,.057,0x989986);
        for(int S:{-1,1})
            Strip(W,{-330.,202.+S*5.07},{263.,202.+S*5.07},.38,.065,.021,0xd5cbb4);
        for(double X=-322.;X<255.;X+=14.5)
            Strip(W,{X,202.},{X+5.,202.},.27,.061,.029,0xd2c6a6);
        for(double X:{-160.,-80.,0.,80.,160.})
        {
            Strip(W,{X,208.},{X,225.},3.,.005,.052,0xaaa48f);
            Windbreak({X-32.,214.},{X-7.,214.},2.3,true);
            if(X!=80.) Windbreak({X+7.,214.},{X+28.,214.},2.3);
        }
        MotorCourt(-133.,191.,19);
        MotorCourt(-39.,191.,15);
        MotorCourt(50.,191.,14);
        Windbreak({124.,186.},{171.,186.},3.4,true);
        Windbreak({-316.,168.},{-224.,168.},4.6,true);
        for(double X:{-295.,-252.,-209.})
        {
            Strip(W,{X,206.},{X,237.},21.,.003,.054,0x979386);
            Strip(W,{X,207.},{X,237.},.41,.046,.025,0xcfb874);
        }
        CourtBlock(178.,266.,81.,2,0x818982);
        CourtBlock(-244.,352.,87.,2,0x74888c);
        ShoreAnnex(W,{-246.,410.,0.},0.,0x889892);
        Strip(W,{-333.,392.},{-186.,392.},7.,.007,.05,0x8b8c80);
        MotorCourt(-260.,383.,17);
        Windbreak({-313.,422.},{-199.,422.},3.5,true);
        Windbreak({-326.,325.},{-326.,383.},4.);

        // The open plots are divided by intersecting planted windbreaks.
        // Leave the original colour survey visible between the rows.
        Strip(W,{-425.,478.},{96.,478.},5.2,.009,.04,0xb3a98c);
        Strip(W,{-343.,694.},{99.,694.},5.2,.009,.043,0xb3a98c);
        for(double X:{-330.,-220.,-105.,-6.,81.})
        {
            Windbreak({X,489.},{X,567.},5.4);
            Windbreak({X,581.},{X,682.},4.);
            Windbreak({X+4.,492.},{X+4.,563.},2.3);
        }
        for(double Y:{488.,565.,582.,680.})
            Windbreak({-332.,Y},{80.,Y},4.);
        for(double X:{-280.,-248.,-65.,39.})
            for(int Row=0;Row<4;++Row)
            {
                const double East=X+4.7*Row;
                Strip(W,{East,497.},{East,555.},2.9,.004,.043,
                    Weathering.RandBool()?0x67734f:0x858360);
            }
        Windbreak({-185.,716.},{68.,710.},5.,true);
        Windbreak({-127.,770.},{71.,765.},5.);
        Windbreak({-80.,847.},{80.,843.},4.);
        Windbreak({-18.,930.},{66.,930.},3.);
        Windbreak({-201.,750.},{48.,1136.},6.);
    }

#include "ReefFinish.inl"

    void Airstrip()
    {
        // Shoulder and older surface patches sit below the existing paint.
        // Carry the taxiway into the separate apron on the far end.
        Strip(W,{2772.,-107.},{2906.,-107.},22.,-.032,.089,0x878782);
        Strip(W,{2760.,-107.},{3094.,-107.},.35,.077,.016,0xd1b36a);
        Strip(W,{2905.,-12.},{3143.,-12.},.37,.081,.015,0xd2b675);
        for(double X=2920.;X<3140.;X+=18.)
            Strip(W,{X,-123.},{X,24.},.14,.061,.016,0x6c706d);
        for(double Y:{-89.,-68.,-47.,-26.,-5.,16.})
            Strip(W,{2905.,Y},{3143.,Y},.16,.064,.016,0x6c706d);
        for(int S:{-1,1})
        {
            const double Edge=-200.+S*31.6;
            Strip(W,{-202.,Edge},{2802.,Edge},3.25,.006,.028,0xb7afa0);
            Strip(W,{-202.,Edge+S*2.},{2802.,Edge+S*2.},.54,.004,.025,0x655f57);
            const double End=1300.+S*1502.5;
            for(int Side:{-1,1})
            {
                const double Band=-200.+Side*14.;
                W.Box({End-S*302.,Band,.076},{43.,6.7,.015},Surface(0xdedbcd));
                for(double D:{149.,462.,618.})
                    for(double Offset:{-2.,2.})
                        W.Box({End-S*D,Band+Offset,.075},{21.,1.64,.016},Surface(0xd8d7c7));
                for(int J=0;J<28;++J)
                {
                    const double Y=-200.+Side*Weathering.FRandRange(3.1f,6.8f);
                    const double X=End-S*Weathering.FRandRange(153.f,593.f);
                    W.Box({X,Y,.066+J*.00011},{Weathering.FRandRange(14.f,59.f),.35,.007},
                        Surface(Weathering.RandBool()?0x5a5b55:0x62645f),Weathering.FRandRange(-.36f,.36f));
                }
            }
        }
        for(double X:{310.,2253.})
        {
            Strip(W,{X,-170.},{X,-117.},21.5,.014,.061,0x8e9086);
            Strip(W,{X,-170.},{X,-107.},.33,.081,.014,0xd9b366);
            for(double Y:{-144.,-143.})
                Strip(W,{X-10.,Y},{X+10.,Y},.42,.085,.015,0xd4b776);
        }
    }

    void Subi()
    {
        Forecourts(true);
        Gardens();
        Airstrip();
        const FVector2D Outer[]={{-720.,-202.},{-552.,251.},{-538.,264.},{-310.,899.},
            {-188.,1156.},{-84.,1328.},{572.,2182.},{618.,2198.},{839.,2168.},{859.,2155.},
            {869.,2133.},{866.,2081.},{811.,2009.}};
        const FVector2D Lagoon[]={{685.,1841.},{516.,1613.},{438.,1362.},{192.,1038.},
            {130.,893.},{133.,714.},{388.,168.},{461.,43.},{530.,-9.},{625.,-30.},
            {1930.,-30.},{2290.,-6.},{2494.,20.},{2703.,28.},{2781.,61.},{3017.,64.}};
        SeaWall(Outer);
        SeaWall(Lagoon);
        Windbreak({-518.,267.},{-293.,895.},5.,true);
        Windbreak({-294.,895.},{-171.,1148.},6.);
        Windbreak({-57.,1330.},{385.,1899.},6.);
        Windbreak({477.,2018.},{543.,2102.},6.);
        Windbreak({148.,595.},{277.,312.},6.,true);
        Windbreak({622.,-47.},{1920.,-47.},4.);
        Campus();
        GardenRoad();
    }
};

void ReefArt(const FBackdrop& W,const FCoastGrid& Coast,bool Cargo)
{
    FReefDistrict District{W,Coast,FRandomStream(Cargo?74127:81203),{}};
    if(!District.Dry({0.,0.})) return;
    if(Cargo) District.Subi();
    else District.FieryCross();
    District.Designators(Cargo);
    District.ReefStreets(Cargo);
    District.Grove.Submit(W.World.Root(),LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));
}

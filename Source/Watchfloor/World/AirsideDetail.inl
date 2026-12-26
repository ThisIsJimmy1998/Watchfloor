// Supplemental airport architecture, in the runway's local metre frame.
// Flat work areas are graded to -0.12 m. Concrete pads sit above that
// subgrade, below markings, with structure footings extending through it.
// All small parts share the existing two solid and ground mesh batches.
namespace WatchLandscape
{
struct FAirsideDetail
{
    FFieldGeometry& Shell;
    FFieldGeometry& Deck;
    const FLinearColor Rim=Color(0x535853), Pane=Color(0x304248), Rubber=Color(0x282a27);
    const FLinearColor Lime=Color(0xd4ccad), Ochre=Color(0xcd973e), Ash=Color(0x8d887e);

    // Tires with an axis across the vehicle. The recessed inner ring and
    // tread cast real shadows even at a low sun angle.
    void Tire(FVector At,double Radius,double Sign)
    {
        FVector Axle(0.,Sign*.18,0.);
        for(int32 I=0;I<8;++I)
        {
            const double A=I*Tau/8., B=(I+1)*Tau/8.;
            const FVector P(FMath::Cos(A)*Radius,0.,FMath::Sin(A)*Radius);
            const FVector Q(FMath::Cos(B)*Radius,0.,FMath::Sin(B)*Radius);
            const FVector Edge=At+Axle;
            Shell.Quad(At+P,At+Q,Edge+Q,Edge+P,Rubber);
            Shell.Quad(Edge+P,Edge+Q,Edge+Q*.45,Edge+P*.45,Rubber);
        }
        Shell.Block(At+Axle*.5,{Radius*.82,.18,Radius*.82},Ash);
    }

    void Van(double X,double Y,int32 Style)
    {
        const FLinearColor Body=Color(Style==1?0xc59c52:Style==2?0x808477:0xc8c9be);
        for(double S:{-1.,1.}) for(double T:{-1.,1.})
            Tire({X+S*1.62,Y+T*.78,.32},.38,T);
        Shell.Block({X,Y,.74},{5.18,1.89,.53},Body);
        Shell.Block({X+.55,Y,1.45},{1.95,1.76,.9},Pane);
        Shell.Block({X+.57,Y,1.94},{2.13,1.86,.11},Body);
        Shell.Block({X+2.,Y,1.11},{1.13,1.88,.26},Body);
        Shell.Block({X+2.59,Y,.87},{.09,1.15,.39},Rubber);
        Shell.Block({X-1.44,Y,1.04},{2.,1.62,.09},Rim);
        for(double S:{-1.,1.})
        {
            Shell.Block({X-1.43,Y+.89*S,1.21},{2.26,.13,.43},Body);
            Shell.Block({X-.38,Y+.87*S,1.49},{.17,.11,.93},Body);
            Shell.Block({X+2.58,Y+.75*S,.95},{.13,.32,.18},Lime);
        }
        Shell.Block({X-2.51,Y,1.2},{.14,1.76,.44},Body);
        Shell.Block({X+.52,Y,2.06},{.22,.69,.15},Ochre);
    }

    void Cart(double X,double Y,bool Covered)
    {
        for(double S:{-1.,1.}) for(double T:{-1.,1.})
            Tire({X+S*.88,Y+T*.53,.21},.28,T);
        Shell.Block({X,Y,.58},{2.82,1.52,.27},Rim);
        Shell.Block({X,Y,.75},{2.89,1.54,.09},Ochre);
        Shell.Block({X+2.04,Y,.52},{1.42,.12,.12},Rim);
        if(Covered)
        {
            Shell.Block({X,Y,1.23},{2.55,1.4,.98},Color(0x77796c));
            for(double S:{-1.,1.})
                Shell.Block({X-.4,Y+.71*S,1.34},{1.18,.05,.49},Rubber);
            Shell.Block({X,Y,1.76},{2.68,1.47,.11},Ash);
        }
        else
        {
            Shell.Block({X+.47,Y,1.23},{1.39,1.19,.94},Color(0xa28b69));
            Shell.Block({X-.83,Y,1.12},{.97,1.29,.73},Color(0x867967));
        }
    }

    void Vent(double X,double Y,double Bottom,double H)
    {
        Shell.Block({X,Y,Bottom+.5*H},{2.27,1.52,H},Color(0x838882));
        Shell.Block({X,Y,Bottom+H},{2.47,1.63,.12},Color(0xbac0b9));
        for(double S:{-.55,.55})
            Shell.Drum({X+S,Y,Bottom+H+.06},.455,.1,Rim,8);
    }

    // The four broad roofs on Andersen's south terrace have lower service
    // wings. Truss sections, door leaves, glazing and yard fittings are
    // illustrative. Keep each building inside its surveyed apron and use
    // the workshop's own stream so other airside scenery stays unchanged.
    void TerraceHall(double X,double Y,double W,double D,double H,int32 Style,
                     float Weather,FRandomStream& Stream)
    {
        const bool Deep=D>70., Twin=W>100.;
        const double Face=Y-D*.5, Rear=Y+D*.5;
        const double Wing=Deep?11.5:Twin?9.:13.;
        const double Half=W*.5-Wing, Rise=Deep?3.15:2.62;
        const auto Sheet=Color(Deep?(X<1800.?0xc2cfc6:0xdadad2):0xe3dfd0)*(.75f+.25f*Weather);
        const auto Trim=Color(0xd2d4c8), Wall=Color(Deep?0xb3ae98:0xc5bca7);
        const auto Frame=Color(Deep?0x526665:0x606560);
        const auto Leaf=Color(Deep?0x85928f:0xa29f92);
        Deck.Rect({X,Y,-.051},W+1.4,D+1.4,Ash,Paving);
        Shell.Block({X,Y,(H-.18)*.5},{2.*Half,D,H+.18},Wall);

        // Slight camber on the deep spans and a straight ridge on the
        // paired eastern roofs. The gable closes at the actual wall plane.
        auto Crown=[&](double U)
        {
            const double T=FMath::Abs(U/Half);
            return H+Rise*(1.-(Deep?T*T:T));
        };
        const int32 Strips=Deep?36:44;
        const double Pitch=2.*Half/Strips;
        for(int32 I=0;I<Strips;++I)
        {
            const double A=X-Half+Pitch*I, B=A+Pitch;
            const double ZA=Crown(A-X), ZB=Crown(B-X);
            const float Fade=Stream.FRandRange(.88f,1.06f);
            const auto Tint=Sheet*Fade;
            Shell.Quad({A,Face-.52,ZA},{B,Face-.52,ZB},{B,Rear+.52,ZB},{A,Rear+.52,ZA},Tint,Paint,.64f);
            // Shallow folded ribs cast a shadow without extra mesh sections.
            if(I>0)
            {
                Shell.Quad({A-.13,Face-.52,ZA-.04},{A,Face-.52,ZA+.11},
                           {A,Rear+.52,ZA+.11},{A-.13,Rear+.52,ZA-.04},Tint*.79f,Paint,.62f);
                Shell.Quad({A,Face-.52,ZA+.11},{A+.13,Face-.52,ZA-.04},
                           {A+.13,Rear+.52,ZA-.04},{A,Rear+.52,ZA+.11},Tint,Paint,.62f);
            }
            Shell.Quad({A,Face-.04,H-.23},{B,Face-.04,H-.23},{B,Face-.04,ZB},{A,Face-.04,ZA},Wall*Fade);
            Shell.Quad({B,Rear+.04,H-.23},{A,Rear+.04,H-.23},{A,Rear+.04,ZA},{B,Rear+.04,ZB},Wall*Fade);
            Shell.Quad({A,Face-.52,ZA-.31},{B,Face-.52,ZB-.31},{B,Face-.52,ZB},{A,Face-.52,ZA},Trim);
            Shell.Quad({B,Rear+.52,ZB-.31},{A,Rear+.52,ZA-.31},{A,Rear+.52,ZA},{B,Rear+.52,ZB},Trim);
        }
        Shell.Block({X,Face-.24,H-.49},{2.*Half,.62,.47},Frame);
        Shell.Block({X,Rear+.1,H-1.49},{1.84*Half,.28,1.04},Pane);

        // Recessed sliding doors with a continuous light band, alternating
        // tracks, steel kick plates and a small return at each jamb.
        auto Panel=[&](double U,double Out,double Z,double Width,double Height,FLinearColor Tint)
        {
            const double A=U-Width*.5, B=U+Width*.5, V=Face-Out;
            Shell.Quad({A,V,Z},{B,V,Z},{B,V,Z+Height},{A,V,Z+Height},Tint,Paint,.56f);
        };
        const int32 Bays=Twin?2:1, Leaves=Twin?6:10;
        const double Opening=2.*Half/Bays-4.4, Step=Opening/Leaves;
        const double DoorH=H-1.11;
        for(int32 J=0;J<Bays;++J)
        {
            const double Centre=X+(J-.5*(Bays-1))*2.*Half/Bays;
            Shell.Block({Centre,Face-.09,DoorH*.5},{Opening+.45,.24,DoorH+.22},Rubber);
            for(int32 I=0;I<Leaves;++I)
            {
                const double U=Centre-Opening*.5+(I+.5)*Step;
                const double Out=.28+.08*(I%2);
                Panel(U,Out,.05,Step-.14,DoorH-.09,Leaf*Stream.FRandRange(.84f,1.15f));
                Panel(U,Out+.06,DoorH*.66,Step-.48,1.31,Pane);
                Panel(U,Out+.11,DoorH*.66,.15,1.31,Trim);
                Panel(U,Out+.06,.04,Step-.14,.51,Frame);
            }
            Shell.Block({Centre,Face-.56,DoorH+.23},{Opening+1.65,1.2,.27},Trim);
            Deck.Rect({Centre,Face-.95,-.034},Opening,.32,Rim,Tarmac);
            for(double S:{-1.,1.})
            {
                const double U=Centre+S*(Opening*.5+.46);
                Shell.Block({U,Face-.25,DoorH*.5},{.58,.6,DoorH+.28},Frame);
                Shell.Block({U,Face-1.52,.52},{.28,.28,1.19},Ochre);
                Deck.Rect({U,Face-7.2,-.032},.23,10.2,Lime,Paint);
            }
        }

        // Lower side galleries break up the roof silhouette. Glazing,
        // equipment pads and the projecting entrance stay off the doors.
        for(double S:{-1.,1.})
        {
            const double U=X+S*(Half+Wing*.5), Outer=X+S*W*.5;
            const double Top=H*(S<0.?.60:.52), PlantY=Y+S*D*.32;
            Shell.Block({U,Y,(Top-.18)*.5},{Wing,D,Top+.18},Wall*.92f);
            Shell.Block({U+.21*S,Y,Top+.08},{Wing+.42,D+.85,.23},Trim);
            Shell.Block({Outer+.31*S,Y,Top-.13},{.19,D+.82,.29},Frame);
            Shell.Block({X+S*Half,Y,H-.17},{.46,D+.97,.42},Frame);
            Shell.Block({X+S*Half,Y,H-1.21},{.22,D*.88,.97},Pane);
            for(int32 J=0;J<8;++J)
            {
                const double V=Y+D*(J-3.5)/8.;
                Shell.Block({Outer,V,Top-1.66},{.18,D*.10,1.27},Pane);
                Shell.Block({X+S*Half,V,H-1.24},{.37,.35,1.64},Wall);
            }
            Vent(U,PlantY,Top+.16,.94);
            Panel(U,.09,1.49,Wing-1.8,1.33,Pane);
            Panel(U,.15,.04,2.14,2.58,Frame);
            Shell.Block({U,Face-1.38,3.18},{Wing-.31,3.08,.27},Sheet);
            for(double T:{-1.,1.})
                Shell.Block({U+T*(Wing*.5-.68),Face-2.59,1.48},{.21,.21,3.32},Rim);
            Deck.Rect({U,Face-6.7,-.043},Wing-1.,5.7,Ash,Paving);
            Deck.Rect({U,Face-9.39,-.028},Wing-1.,.18,Ochre,Paint);
        }
        if(Style!=2) Van(X-Half-Wing*.5,Face-6.7,Style);
        if(Style!=0) Cart(X+Half+Wing*.5,Face-6.7,Style==2);
    }

    // Differential oxidation across sheet seams, raised ridge, eave drip
    // rails, louvered upper windows and an overhanging service canopy.
    void Workshop(double X,double Y,double Width,double Depth,double WallH,int32 Field,float Weather)
    {
        FRandomStream Stream(FMath::RoundToInt(X*79.+Y*13.));
        const int32 Style=Stream.RandRange(0,4);
        if(Field==2 && Width>=90. && Depth>=55.)
        {
            TerraceHall(X,Y,Width,Depth,WallH,Style,Weather,Stream);
            return;
        }
        constexpr uint32 Roofs[]={0x869290,0x9da4a6,0x667e88,0x9b7e67,0x737d7f};
        constexpr uint32 Walls[]={0xafa894,0xa59782,0xc5bbab,0x928f84,0xb6aa92};
        const auto Sheet=Color(Roofs[Style])*Weather;
        const auto Stucco=Color(Walls[Style]);
        const double H=WallH*Stream.FRandRange(.79f,1.09f);
        const double Bank=Stream.FRandRange(.99f,2.01f);
        const double L=Width*.5,D=Depth*.5,Front=Field==2?-1.:1.;
        const double Grade=-.052;
        Deck.Rect({X,Y+Front*4.,-.086},Width+11.,Depth+17.,Ash*1.04f,Paving);
        Deck.Rect({X,Y,Grade},Width+.98,Depth+.98,Ash,Paving);
        Shell.Block({X,Y,(H-.18)*.5},{Width,Depth,H+.18},Stucco);
        Shell.Block({X,Y,.36},{Width+.15,Depth+.15,.91},Ash*.77f);
        const int32 N=FMath::CeilToInt(Width/1.32);
        const double Pitch=(Width+1.22)/N;
        for(double S:{-1.,1.})
        {
            const double Edge=Y+S*(D+.56);
            for(int32 I=0;I<N;++I)
            {
                const double U=X-L-.61+I*Pitch, V=U+Pitch;
                const float Value=Stream.FRandRange(.79f,1.13f);
                const FLinearColor Panel=I%11==3 && Style%2==1?Pane:Sheet*Value;
                const double A=S<0.?V:U, B=S<0.?U:V;
                Shell.Quad({A,Y,H+Bank},{B,Y,H+Bank},{B,Edge,H},{A,Edge,H},Panel,Paint,.54f);
                // The upturned standing seam shares both slopes' pitch.
                Shell.Quad({U,Y,H+Bank},{U,Edge,H},{U+.06,Edge,H+.08},{U+.06,Y,H+Bank+.08},Sheet*.7f);
            }
            Shell.Block({X,Edge,H-.07},{Width+1.28,.23,.2},Rim);
            const double End=X+S*L;
            Shell.Quad({End,Y-S*D,H},{End,Y+S*D,H},{End,Y+S*.03,H+Bank},{End,Y-S*.03,H+Bank},Stucco*.89f);
            Shell.Block({End,Y,H-.19},{.23,Depth,.35},Rim);
            Shell.Block({End,Y,H-.97},{.17,Depth*.47,.95},Pane);
            for(int32 J=0;J<3;++J)
                Shell.Block({End,Y,H-1.27+.285*J},{.28,Depth*.51,.09},Ash);
            for(double T:{-1.,1.})
            {
                Shell.Block({X+T*(L-.27),Y+S*(D+.1),H*.49},{.22,.24,H},Rim);
                Shell.Block({X+T*L,Y+S*(D-.53),H*.5},{.37,.38,H},Stucco*.69f);
            }
        }
        Shell.Block({X,Y,H+Bank+.03},{Width+1.35,.41,.19},Sheet*1.22f);
        for(double Offset:{-.28,.26}) {
            if(Style==1 && Offset<0.) continue;
            Vent(X+Offset*Width,Y-1.,H+Bank-.44,.89);
        }
        const double Face=Y+Front*D;
        const double Off=Stream.FRand()<.5f?-1.:1.;
        const double Bay=X+Off*.47*L, Office=X-Off*.47*L;
        const double DoorH=H*.71;
        Shell.Block({Bay,Face,DoorH*.5},{Width*.39,.25,DoorH},Rubber);
        Shell.Block({Bay,Face+.17*Front,DoorH*.54},{Width*.37,.18,DoorH*.92},Rim*1.43f);
        for(int32 I=1;I<7;++I)
            Shell.Block({Bay,Face+.28*Front,DoorH*I/7.},{Width*.37,.09,.066},Rim);
        Shell.Block({Office,Face,2.3},{Width*.33,.27,1.6},Pane);
        for(int32 I=-3;I<=3;++I)
            Shell.Block({Office+I*.053*Width,Face+.13*Front,2.3},{.22,.22,1.72},Stucco);
        Shell.Block({X,Face,1.35},{1.55,.3,2.74},Rim);
        Shell.Block({Office,Face+1.51*Front,3.49},{Width*.4,3.49,.22},Sheet);
        for(double S:{-1.,1.}) {
            Shell.Block({Office+S*.18*Width,Face+3.04*Front,1.67},{.19,.19,3.55},Rim);
            Shell.Block({Bay+S*.22*Width,Face+1.12*Front,.46},{.24,.24,1.05},Ochre);
            Deck.Rect({Bay+S*.15*Width,Face+6.*Front,-.039},.21,10.8,Lime,Paint);
        }
        Deck.Rect({Bay,Face+10.73*Front,-.038},Width*.30,.15,Ochre,Paint);
        if(Style!=2) Van(Office,Face+6.1*Front,Style);
        if(Style!=0) Cart(Bay+Off*7.5,Face+3.4*Front,Style==2);
        if(Style==0 || Style==4)
            Shell.Drum({X-Off*(L+2.3),Y,1.35},1.24,2.88,Color(0x526e7d),12);
    }

    void ServiceLane(double Start,double End,double Y)
    {
        const double Mid=(Start+End)*.5;
        Deck.Rect({Mid,Y,-.068},End-Start,7.7,Color(0x918571),Rock);
        Deck.Rect({Mid,Y,-.047},End-Start,6.05,Color(0x555850),Tarmac);
        FRandomStream Patches(3641);
        for(double X=Start+26.;X<End-18.;X+=Patches.FRandRange(24.f,79.f))
        {
            const double S=Patches.FRand()<.5f?1.:-1.;
            const double W=Patches.FRandRange(5.f,19.f);
            Deck.Rect({X,Y+S*1.38,-.038},W,2.46,Color(0x464a47)*Patches.FRandRange(.85f,1.45f),Tarmac);
            Deck.Rect({X-1.83,Y+S*4.06,-.083},W+2.83,1.81,Color(0x8d7958),Rock,1.5*S);
            // Low concrete drainage caps and the dark inlet below each.
            Shell.Block({X,Y+S*4.09,-.017},{1.39,.77,.14},Rim);
            Shell.Block({X,Y+S*4.17,.069},{1.61,.67,.085},Ash);
        }
        for(double S:{-1.,1.})
            Deck.Rect({Mid,Y+S*2.78,-.027},End-Start,.11,Lime*.81f,Paint);
        for(double X=Start+4.;X+4.<End;X+=9.)
            Deck.Rect({X,Y,-.025},3.6,.13,Ochre,Paint);
    }

    // The back of this row faces the shelter belt. Local service yards
    // stay inside the graded strip, well away from the centreline.
    void ServiceDrive(double X,double BuildingY,double RoadY)
    {
        const double D=FMath::Abs(RoadY-BuildingY);
        const double S=BuildingY<RoadY?1.:-1.;
        if(D<=9.) return;
        Deck.Rect({X,(RoadY+BuildingY+S*8.)*.5,-.073},11.5,D-8.,Color(0x777369),Paving);
        Shell.Block({X-7.5,RoadY-S*4.9,.13},{2.76,.49,.37},Ash);
        Shell.Block({X+7.5,RoadY-S*4.9,.13},{2.76,.49,.37},Ash);
    }

    void TerminalBridge(double X,int32 Index)
    {
        // Curbs, accordion collars, leg supports and glazed jet bridges.
        for(double S:{-1.,1.})
        {
            Shell.Block({X+S*2.,-313.,6.06},{.16,26.9,1.85},Pane);
            for(int32 J=0;J<11;++J)
                Shell.Block({X+S*2.09,-325.4+J*2.52,6.06},{.14,.16,2.02},Lime);
            Shell.Block({X+S*1.34,-304.,1.94},{.32,.55,4.16},Rim);
            Shell.Block({X+S*1.34,-304.,.38},{.66,1.45,.91},Rubber);
            Shell.Block({X+S*18.2,-363.,17.77},{.13,74.,.42},Rim);
            Shell.Block({X+S*7.,-363.,19.14},{.29,51.2,.22},Ash);
            for(int32 J=0;J<5;++J)
                Shell.Block({X+S*11.,-388.+J*12.8,17.68},{21.,.12,.22},Ash);
            Vent(X+S*14.,-385.,17.53,1.48);
            Vent(X+S*14.,-380.,17.53,1.48);
        }
        for(int32 I=0;I<17;++I)
            Shell.Block({X,-388.+I*3.15,19.14},{14.4,.23,.2},Ash);
        Shell.Block({X-4.,-294.,5.1},{8.4,.26,2.19},Rim);
        Shell.Block({X,-297.,8.09},{3.14,2.26,.53},Ash);
        for(int32 I=0;I<4;++I)
            Shell.Block({X-8.24-I*.34,-297.,5.11},{.23,5.76,4.17},Color(0x494d4d));
        for(int32 I=0;I<3;++I)
            Cart(X+8.+I*4.5,-307.,I!=Index);
        if(Index!=2) Van(X-14.,-307.,Index);
    }

    void GableBay(double X,double Y,bool Occupied)
    {
        // Thin, open-sided grey vaults cast a curved shadow on the apron.
        const double Radius=15., Half=11., D=16., Eave=5.7;
        auto Edge=[&](double U,double V,double Lift=0.) {
            return FVector(X+U,Y+V,Eave+FMath::Sqrt(Radius*Radius-U*U)-FMath::Sqrt(Radius*Radius-Half*Half)+Lift);
        };
        Deck.Rect({X,Y,-.048},2.*Half+1.2,2.*D+8.,Ash,Paving);
        for(int32 I=0;I<16;++I)
        {
            const double U=-Half+2.*Half*I/16., V=U+2.*Half/16.;
            const auto Zinc=Color(0x92999b)*(I%3==1?.83f:.98f);
            Shell.Quad(Edge(U,-D),Edge(V,-D),Edge(V,D),Edge(U,D),Zinc,Paint,.48f);
            for(double S:{-1.,1.})
            {
                Shell.Quad(Edge(U,S*D),Edge(V,S*D),Edge(V,S*D,-.32),Edge(U,S*D,-.32),Rim);
                const double At=S*D*.45;
                Shell.Quad(Edge(U,At,.07),Edge(V,At,.07),Edge(V,At+.17,.07),Edge(U,At+.17,.07),Rim);
            }
        }
        for(double S:{-1.,1.}) {
            Shell.Block({X+S*Half,Y,Eave},{.24,2.*D,.38},Rim);
            for(double T:{-.93,-.31,.31,.93})
            {
                Shell.Block({X+S*(Half-.19),Y+D*T,Eave*.5},{.35,.35,Eave+.2},Ash);
                Shell.Block({X+S*(Half-.19),Y+D*T,.41},{.83,.83,.96},Lime);
            }
        }
        Deck.Rect({X,Y+7.,-.026},.18,43.,Ochre,Paint);
        if(Occupied) Cart(X+7.,Y-9.,true);
    }

    // A shared vertex at each sample lets tyre deposits fade into the
    // substrate without another sheet of geometry or a decal draw call.
    template<class Sample>
    void Surface(int32 Along,int32 Across,Sample AddVertex)
    {
        const int32 Step=Across+1;
        for(int32 I=0;I<=Along;++I)
        {
            for(int32 J=0;J<=Across;++J)
            {
                const int32 K=AddVertex(double(I)/Along,double(J)/Across);
                if(I && J)
                    Deck.Indices.Append({K-Step-1,K,K-1,K-Step-1,K-Step,K});
            }
        }
    }

    void RunwayBay(double Start,double Span,double Center,double A,double B,
                   double Y,double Width,FLinearColor Tint,bool Concrete)
    {
        const bool Inner=FMath::Abs(Y-Center)<9.;
        const int32 Rows=FMath::CeilToInt((B-A)/(Inner ? 17. : 54.));
        Surface(Rows,Inner ? 6 : 2,[&](double U,double V)
        {
            const double X=FMath::Lerp(A,B,U), Side=Y+(V-.5)*Width;
            const double FromEnd=FMath::Min(X,Span-X);
            const float Contact=Ramp(114.,284.,FromEnd)*(1.f-Ramp(453.,825.,FromEnd));
            const double Cross=FMath::Abs(Side-Center+.54*Noise(X,Center,106.));
            const float Gear=1.f-Ramp(.43,3.77,FMath::Abs(Cross-(Concrete?3.47:2.86)));
            const float Deposit=(.10f+Contact*(Concrete?.38f:.28f))*Gear;
            const float Porous=Noise((Start+X)*.082,Side,3.4);
            const float R=(Concrete?.76f:.87f)-Deposit*.29f+Porous*.045f;
            return Deck.Vertex({Start+X,Side,0.},FVector::UpVector,
                Tint*(1.f+.102f*Porous-Deposit),Concrete?Paving:Tarmac,R);
        });
    }

    // Keep each stripe at its measured width. Worn edges reveal asphalt
    // or concrete, with softer paint loss in the middle of the stripe.
    void PaintBar(double X,double Y,double Z,double Length,double Width,
                  FLinearColor White,FLinearColor Base)
    {
        Surface(FMath::CeilToInt(Length/2.5),4,[&](double U,double V)
        {
            const double A=X+Length*(U-.5), B=Y+Width*(V-.5);
            const float Flake=Noise(A*.29,B,1.16);
            const float Fringe=(V==0. || V==1.) ? .32f : .06f;
            const float Scuff=FMath::Clamp(Fringe+.28f*Flake,.0f,.67f);
            return Deck.Vertex({A,B,Z},FVector::UpVector,FMath::Lerp(White,Base,Scuff),
                               Paint,.68f+.12f*Scuff);
        });
    }

    // Wheel spin-up leaves a short dark contact patch, a trailing core
    // and softer shoulders. Reflect the sampling order at the far end to
    // keep triangle winding and normals consistent on both approaches.
    void TyreMark(double X,double Y,double Z,double Length,double Drift,double Radius,
                  FLinearColor Black,FLinearColor Base)
    {
        const float Load=.67f+float(Radius)*1.58f;
        Surface(4,2,[&](double U,double V)
        {
            const double T=Length>0. ? U : 1.-U;
            const double Time=T*T;
            const double Half=Radius*(Time==0. ? .32 : 1.-Time*.94);
            const double Side=Y+Drift*Time+(2.*V-1.)*Half;
            const float Pressure=Time==0. ? .5f : 1.f-float(Time)*.94f;
            const float Density=Load*Pressure*(V==.5 ? 1.f : .39f);
            return Deck.Vertex({X+Length*Time,Side,Z},FVector::UpVector,
                FMath::Lerp(Base,Black,Density),Paint,.78f-.15f*Density);
        });
    }

    // Use the same mitres as the painted lines. The inner samples stay
    // close to the wheel gauge even on the broad parallel taxiways.
    void TaxiSurface(FVector2D A,FVector2D B,FVector M,FVector N,double Width,
                     FLinearColor Tint,bool Concrete)
    {
        const double Half=Width*.5;
        const double Gauge=FMath::Min(Half*.48,Concrete?3.6:2.68);
        Surface(FMath::Max(1,FMath::CeilToInt((B-A).Size()/23.)),12,[&](double U,double V)
        {
            const double Relative=V*2.-1.;
            const double Fraction=FMath::Abs(Relative);
            const double Lateral=Fraction<=.5 ? Fraction*2.*Gauge :
                FMath::Lerp(Gauge,Half,FMath::Square(Fraction*2.-1.));
            const FVector Position=FVector(FMath::Lerp(A,B,U),-.036)+
                FMath::Lerp(M,N,U)*(Relative<0.?-Lateral:Lateral);
            const float Grain=Noise(Position.X,Position.Y,20.);
            const float Track=1.f-Ramp(.16,2.5,FMath::Abs(Lateral-Gauge));
            const float Fade=1.f+.13f*Grain-Track*(.17f+.08f*Grain)-.18f*Ramp(.78,.99,Fraction);
            return Deck.Vertex(Position,FVector::UpVector,Tint*Fade,
                               Concrete?Paving:Tarmac,(Concrete?.76f:.87f)-Track*.09f);
        });
    }

    // Weathering spans groups of slabs on the exposed Guam ramps.
    // The patch edges align with the five-metre cast joints in M_Land.
    // Build one continuous surface to keep the horizon free of z-fighting.
    void ApronPours(double Left,double Right,double Start,double End,FLinearColor Cement,bool Stand=false)
    {
        FRandomStream Bays(FMath::FloorToInt(Left*43.+End*29.));
        const double South=FMath::Min(Start,End), North=FMath::Max(Start,End);
        for(double A=Left;A<Right;)
        {
            const double B=FMath::Min(Right,5.*(FMath::FloorToInt(A/5.)+Bays.RandRange(3,12)));
            const float Pour=Bays.FRandRange(.87f,1.13f);
            for(double C=South;C<North;)
            {
                const double D=FMath::Min(North,5.*(FMath::FloorToInt(C/5.)+Bays.RandRange(3,8)));
                const float Tone=Pour*Bays.FRandRange(.90f,1.10f);
                const auto Tint=FMath::Lerp(Cement*Tone,Color(0xb8b1a5),Bays.FRandRange(.0f,.19f));
                if(!Stand) Deck.Rect({(A+B)*.5,(C+D)*.5,-.064},B-A,D-C,Tint,Paving);
                else
                {
                    // Localised staining around the main gear and the
                    // nose stop. Grade into the unoccupied outer slabs.
                    Surface(FMath::CeilToInt((B-A)/2.7),FMath::CeilToInt((D-C)/3.1),
                        [&](double U,double V)
                    {
                        const double X=FMath::Lerp(A,B,U),Y=FMath::Lerp(C,D,V);
                        const double Offset=X-(Left+Right)*.5+Noise(X,Y,8.);
                        const double Depth=FMath::Abs(Y-End);
                        const double Gauge=(Right-Left)>45.?4.3:2.3;
                        const double Wheel=FMath::Abs(FMath::Abs(Offset)-Gauge);
                        const float Main=(1.f-Ramp(0.,6.2,Wheel))*
                            (1.f-Ramp(1.,18.,FMath::Abs(Depth-38.)));
                        const float Nose=1.f-Ramp(0.,6.,FMath::Sqrt(
                            FMath::Square(Depth-18.)+FMath::Square(Offset)));
                        const float LeadIn=Ramp(37.,47.,Depth)*(1.f-Ramp(.44,3.2,Wheel));
                        const float Stain=(.41f*Main+.27f*Nose+.15f*LeadIn)*(1.f+.74f*Noise(X,Y,4.2));
                        return Deck.Vertex({X,Y,-.064},FVector::UpVector,
                            Tint*(1.f-Stain+.10f*Noise(X,Y,9.)),Paving,.76f-.23f*Stain);
                    });
                }
                C=D;
            }
            A=B;
        }
    }

    // Asymmetric repaired bays, slot drains and their cast corner surrounds.
    void Hardstand(double X,double Y,double W,double D,double S,int32 Index,bool Occupied)
    {
        FRandomStream Stains(FMath::FloorToInt(19.*X+Y));
        const double Half=.5*W,Base=Y-D*S;
        const FLinearColor Old=Color(0x99978b)*(.78f+.09f*(Index%4));
        Deck.Rect({X,Y-S*D*.5,-.086},W+2.34,D+2.3,Color(0x796f5e),Rock);
        for(double Side:{-1.,1.})
        {
            const double Edge=X+Half*Side;
            Deck.Rect({Edge-Side*.69,Y-S*D*.5,-.041},.49,D-.6,Old*.63f,Paving);
            Deck.Rect({Edge-Side*1.45,Y-S*D*.5,-.021},.13,D-2.8,Lime,Paint);
            Deck.Rect({Edge-Side*2.82,Y-S*3.29,-.043},2.61,4.25,Old*.61f,Paving);
            const double DrainX=Edge-Side*2.82,DrainY=Y-S*3.29;
            Deck.Rect({DrainX,DrainY,-.032},.63,2.14,Rubber,Tarmac);
            for(int32 Grille=-5;Grille<=5;++Grille)
                Deck.Rect({DrainX,DrainY+Grille*.19,-.026},.61,.076,Rim,Paint);
            // Runoff staining and a narrow settling strip along the verge.
            const float Length=Stains.FRandRange(.42f,.87f)*D;
            Deck.Rect({Edge+Side*1.24,Y-S*(Length*.5+3.),-.094},1.54,Length,
                Color(0x486039)*Stains.FRandRange(.65f,1.11f),Turf);
            Deck.Rect({Edge-Side*3.17,Y-S*(D*.63),-.044},.86,D*.32,Old*.83f,Paving);
            // Small corner haunches with a gradient of weathered edges.
            const FVector A(Edge,Base,-.061), B(Edge+Side*6.,Base,-.061);
            const FVector C(Edge+Side*2.15,Base+S*1.82,-.061), E(Edge,Base+S*6.1,-.061);
            if(Side*S>0.) Deck.Quad(A,B,C,E,Old,Paving);
            else Deck.Quad(A,E,C,B,Old,Paving);
        }
        // A whole slab is removed and recast at a time. Keep patches
        // inside the verge and avoid drawing the same repair twice.
        const int32 West=FMath::CeilToInt((X-Half+4.3)/5.);
        const int32 East=FMath::FloorToInt((X+Half-4.3)/5.)-1;
        const int32 South=FMath::CeilToInt((FMath::Min(Y,Base)+6.)/5.);
        const int32 North=FMath::FloorToInt((FMath::Max(Y,Base)-6.)/5.)-1;
        TArray<FIntPoint,TInlineAllocator<8>> Repaired;
        const int32 Count=Stains.RandRange(1,7);
        for(int32 I=0;I<Count;++I)
        {
            const int32 Column=Stains.RandRange(West,East), Row=Stains.RandRange(South,North);
            const FIntPoint Tile(Column,Row);
            if(Repaired.Contains(Tile)) continue;
            Repaired.Add(Tile);
            const auto Replacement=FMath::Lerp(Old,Color(0xc1beb1),Stains.FRand());
            Deck.Rect({Column*5.+2.5,Row*5.+2.5,-.051},4.97,4.97,Replacement,Paving);
        }
        Deck.Rect({X,Y-S*1.58,-.021},W-3.,.13,Lime,Paint);
        if(Occupied || Index%11==1)
        {
            Cart(X+Half-4.7,Y-S*7.2,true);
            Cart(X+Half-9.2,Y-S*7.4,false);
            if(Index%2==0) Van(X-Half+5.1,Y-S*8.,Index%3);
            for(int32 I=0;I<4;++I)
                Deck.Rect({X+Half-2.68-I*3.34,Y-S*11.,-.014},.22,5.58,Ochre,Paint,-40.*S);
        }
    }

    // The painted welcome on the grass beside the Basa helipad is legible
    // from the apron. Runs of paint are merged into flat brush-width strips.
    void Welcome()
    {
        struct FLetter { TCHAR Code; uint8 Line[7]; };
        static constexpr FLetter Letters[]={
            {'A',{14,17,17,31,17,17,17}},{'B',{30,17,17,30,17,17,30}},
            {'C',{15,16,16,16,16,16,15}},{'E',{31,16,16,30,16,16,31}},
            {'F',{31,16,16,30,16,16,16}},{'G',{15,16,16,23,17,17,15}},
            {'H',{17,17,17,31,17,17,17}},{'I',{31,4,4,4,4,4,31}},
            {'L',{16,16,16,16,16,16,31}},{'M',{17,27,21,21,17,17,17}},
            {'O',{14,17,17,17,17,17,14}},{'R',{30,17,17,30,20,18,17}},
            {'S',{15,16,16,14,1,1,30}},{'T',{31,4,4,4,4,4,4}},
            {'U',{17,17,17,17,17,17,14}},{'W',{17,17,17,21,21,27,17}},
            {'Y',{17,17,10,4,4,4,4}}
        };
        auto Stencil=[&](const TCHAR* Line,double Centre,double Y)
        {
            constexpr double Dot=.23,Step=Dot*7.;
            const int32 Count=FCString::Strlen(Line);
            for(int32 I=0;I<Count;++I) for(const auto& Letter:Letters)
            {
                if(Letter.Code!=Line[I]) continue;
                for(int32 J=0;J<7;++J)
                {
                    const uint8 Row=Letter.Line[J];
                    for(int32 K=0;K<5;) {
                        if((Row & (16>>K))==0) { ++K; continue; }
                        int32 End=K+1;
                        while(End<5 && (Row & (16>>End))) ++End;
                        const double U=Centre+Step*(I-.5*(Count-1))+Dot*(.5*(K+End)-2.5);
                        Deck.Rect({U,Y+Dot*J,-.092},Dot*(End-K),Dot,Lime,Paint);
                        K=End;
                    }
                }
            }
        };
        Stencil(TEXT("WELCOME"),1718.,-402.);
        Stencil(TEXT("MABUHAY"),1718.,-399.7);
        Stencil(TEXT("ROOST OF THE"),1746.,-402.);
        Stencil(TEXT("FIGHTERS"),1746.,-399.7);
        Deck.Rect({1731.,-400.,-.089},3.6,5.1,Color(0xa27467),Paving);
        for(double X:{1708.,1735.,1759.})
            Shell.Drum({X,-400.,.15},.88,.54,Ash,10);
    }

    // Individual low sheds in the agricultural belt have thicker flashing,
    // a continuous ridge vent, high side windows and panelled end doors.
    void FarmRoof(const FVector& Base,const FVector& Ridge,const FVector& Tip,
                  const FVector& Along,const FVector& Across,double H,double Yaw,FLinearColor Sheet)
    {
        const double W=Across.Size()*2.-.76,Length=Along.Size()*2.-.94;
        const FVector U=Along.GetSafeNormal(),V=Across.GetSafeNormal();
        const FVector High=FVector::UpVector;
        const double Run=Tip.Size();
        if(Run<2. || W<6.) return;
        const int32 Count=FMath::Clamp(FMath::FloorToInt(Length/6.),2,12);
        Shell.Block(Ridge,{Run*2.,.66,.36},Sheet*.79f,Yaw);
        const double CentreH=FMath::Min(H*.7,5.8);
        for(double S:{-1.,1.})
        {
            Shell.Block(Base+S*Across,{Length+1.21,.26,.35},Rim,Yaw);
            const auto Door=Base+S*U*(Length*.5)+High*(CentreH*.5-H);
            const double Bay=FMath::Min(12.,W*.47);
            Shell.Block(Door,{.23,Bay,CentreH},Rim,Yaw);
            Shell.Block(Door+High*(CentreH*.5),{2.8,Bay+.8,.25},Sheet,Yaw);
            for(double Scale:{-.42,.42})
                Shell.Block(Door+V*(Scale*Bay),{.29,.16,CentreH},Ash,Yaw);
            for(int32 I=0;I<Count;++I)
            {
                const double T=(I+.5)*2./Count-1.;
                const FVector P=Ridge+U*(T*Run*.91), Q=Base+S*Across+Along*(T*.91);
                const FVector Strip=U*(I%3==1?.64:.12);
                const auto Tint=I%3==1?Sheet*1.29f:Sheet*.65f;
                const auto A=FMath::Lerp(P,Q,.08)+High*.08, B=FMath::Lerp(P,Q,.92)+High*.08;
                Shell.Quad(A-S*Strip,A+S*Strip,B+S*Strip,B-S*Strip,Tint,Paint,.57f);
                Shell.Block(Base+V*S*(W*.5+.14)+U*(T*Length*.43)-High*1.52,
                            {Length*.6/Count,.42,1.62},Pane,Yaw);
            }
        }
    }
};
}

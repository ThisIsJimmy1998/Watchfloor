// Flight line tow tractor and baggage dollies. Everything is in
// metres relative to the original stand centre, with +X facing forward.
// Use the parent solid batch, including for lamps, mirrors and wheel trim.
struct FGroundSupport
{
    FFieldGeometry& Mesh;
    FVector Origin;
    // The axle boxes and arches were authored about a common tread datum.
    // Move the whole vehicle together when its supporting surface changes.
    static constexpr double TreadZ=-.061;
    const FLinearColor Iron=Color(0x383e40),Seal=Color(0x20282a),Alloy=Color(0xa6aaa5);
    const FLinearColor Amber=Color(0xf1a227),Red=Color(0xb02c20),Ivory=Color(0xe5e2ce);
    const FLinearColor Glass=Color(0x293d48),Liner=Color(0x191e20);

    void Face(FVector A,FVector B,FVector C,FVector D,FLinearColor Hue,float Rough=.75f)
    {
        Mesh.Quad(Origin+A,Origin+B,Origin+C,Origin+D,Hue,Paint,Rough);
    }
    void Box(FVector At,FVector Size,FLinearColor Hue)
    {
        Mesh.Block(Origin+At,Size,Hue);
    }
    void Panel(FVector A,FVector B,FVector C,FVector D,
               FLinearColor Bottom,FLinearColor Top,float Rough=.74f)
    {
        const auto N=FVector::CrossProduct(B-A,D-A).GetSafeNormal();
        const int K=Mesh.Vertex(Origin+A,N,Bottom,Paint,Rough);
        Mesh.Vertex(Origin+B,N,Bottom,Paint,Rough);
        Mesh.Vertex(Origin+C,N,Top,Paint,Rough);
        Mesh.Vertex(Origin+D,N,Top,Paint,Rough);
        Mesh.Indices.Append({K,K+2,K+1,K,K+3,K+2});
    }
    // Narrow square rail between any pair of fittings. The ends are
    // buried in their mounts so only four longitudinal faces are needed.
    void Rail(FVector A,FVector B,double Width,FLinearColor Hue)
    {
        const FVector Axis=(B-A).GetSafeNormal();
        const FVector Ref=FMath::Abs(Axis.Z)>.91?FVector::ForwardVector:FVector::UpVector;
        const FVector U=FVector::CrossProduct(Axis,Ref).GetSafeNormal()*(Width*.5);
        const FVector V=FVector::CrossProduct(Axis,U);
        for(double S:{-1.,1.})
        {
            Face(A+S*(U-V),A+S*(U+V),B+S*(U+V),B+S*(U-V),Hue);
            Face(A+S*(V+U),A+S*(V-U),B+S*(V-U),B+S*(V+U),Hue);
        }
    }

    struct FSection { double Back,Front,Half,Radius,Z; };
    // Two radiused profiles form the pressed shoulders of a body panel,
    // the sloping windscreen or a flanged roof. Use one cap for the top.
    void Loft(FSection Low,FSection High,FLinearColor Hue,bool Cap=false,float Rough=.64f)
    {
        auto Point=[](const FSection& F,int K)
        {
            const double A=Tau*(K/3)*.25+Tau*(K%3)*.125;
            const double X=K<3 || K>=9?F.Front-F.Radius:F.Back+F.Radius;
            const double Y=(K<6?1.:-1.)*(F.Half-F.Radius);
            return FVector(X+F.Radius*FMath::Cos(A),Y+F.Radius*FMath::Sin(A),F.Z);
        };
        for(int I=0;I<12;++I)
        {
            const int J=(I+1)%12;
            // Dark dashboard behind the glazing and reflected sky along
            // the upper edge. Keep the corners and seal free of decals.
            const bool Glazed=Rough<.3f;
            Panel(Point(Low,I),Point(Low,J),Point(High,J),Point(High,I),
                  Hue*(Glazed?.51f:.83f),Hue*(Glazed?1.59f:1.04f),Rough);
        }
        if(!Cap) return;
        const int K=Mesh.P.Num();
        for(int I=0;I<12;++I)
            Mesh.Vertex(Origin+Point(High,I),FVector::UpVector,Hue,Paint,Rough);
        for(int I=2;I<12;++I) Mesh.Indices.Append({K,K+I,K+I-1});
    }

    void Wheel(double X,double Side,double Offset,double R,bool Small)
    {
        // Profile from the inside bead over the tyre shoulders to the
        // dished steel rim. Share the rings so the sidewalls shade smoothly.
        const FVector Axle(0.,Side,0.);
        const FVector Base(X,Side*Offset,R+TreadZ);
        const int Steps=Small?12:16;
        const auto Sidewall=Color(0x272a2a),Tread=Color(0x363635);
        struct FBand { double Radius,Depth,Normal; FLinearColor Hue; };
        const FBand Rings[]={
            {.36,-.28,-1.,Liner},{.88,-.30,-.78,Seal},{1.,-.21,-.26,Tread},
            {1.,.21,.26,Tread},{.92,.31,.82,Sidewall},{.61,.32,1.,Liner},
            {.58,.34,1.,Alloy},{.48,.34,1.,Ivory},{.39,.22,1.,Iron},
            {.24,.23,1.,Iron},{.20,.36,1.,Alloy}
        };
        const int First=Mesh.P.Num();
        for(const auto& Ring:Rings)
        for(int I=0;I<Steps;++I)
        {
            // Straddle the bottom with two tread samples. The loaded tyre
            // rests on a flat patch rather than balancing on a single edge.
            const double A=Side*Tau*(I+.5)/Steps;
            const FVector Radial(FMath::Cos(A),0.,FMath::Sin(A));
            FVector P=Base+R*(Radial*Ring.Radius+Axle*Ring.Depth);
            if(Ring.Radius==1. && Radial.Z<-.96) P.Z=TreadZ;
            const auto Normal=(Radial*(1.-FMath::Abs(Ring.Normal))+Axle*Ring.Normal).GetSafeNormal();
            Mesh.Vertex(Origin+P,Normal,Ring.Hue*(I%2 && Ring.Radius==1.?.76f:1.f),Paint,
                Ring.Radius>.60?.91f:.54f);
        }
        for(int J=1;J<int(UE_ARRAY_COUNT(Rings));++J)
        for(int I=0;I<Steps;++I)
        {
            const int K=First+(J-1)*Steps;
            const int A=K+I,B=K+(I+1)%Steps;
            Mesh.Indices.Append({A,B+Steps,A+Steps,A,B,B+Steps});
        }
        const int Cap=Mesh.P.Num()-Steps;
        for(int I=2;I<Steps;++I) Mesh.Indices.Append({Cap,Cap+I-1,Cap+I});
        for(int I=0;I<6;++I)
        {
            const double A=Tau*I/6.;
            const FVector Bolt=Base+R*(Axle*.27+FVector(.32*FMath::Cos(A),0.,.32*FMath::Sin(A)));
            const FVector U(.046*R,0.,0.),V(0.,0.,.046*R*Side);
            Face(Bolt-U-V,Bolt-U+V,Bolt+U+V,Bolt+U-V,Alloy,.45f);
        }
    }

    void Arch(double X,double S,FLinearColor Body)
    {
        const FVector Foot(X,.966*S,.319);
        const FVector Back(0.,-.29*S,0.);
        // Leave real air between the tyre and the fender. The outer lip
        // follows the opening up to the painted sill on both sides.
        for(int32 I=0;I<10;++I)
        {
            auto RimAt=[&](int32 K){
                const double A=Tau*.05*K;
                return Foot+FVector(.445*FMath::Cos(A)*S,0.,.43*FMath::Sin(A));
            };
            const auto A=RimAt(I),B=RimAt(I+1);
            const FVector U(0.,0.,.033);
            Face(A,B,B+Back,A+Back,Liner);
            Face(A,B,B+U,A+U,Iron);
            Panel(A+U,B+U,{B.X,B.Y,.842},{A.X,A.Y,.842},Body*.48f,Body);
        }
    }

    // End boards look outward in the X direction. Slant the amber and
    // black stripes independently of the truck's orientation on the apron.
    void Reflectors(double X,double Sign,double Half,double Z,double H,int Count)
    {
        for(int I=0;I<Count;++I)
        {
            const double A=Sign*(-Half+2.*Half*I/Count), B=A+Sign*2.*Half/Count;
            const double D=(I<Count/2?1.:-1.)*.53*H;
            Face({X,A,Z},{X,B,Z},{X,B+D,Z+H},{X,A+D,Z+H},I%2?Iron:Amber);
        }
    }

    // A short-wheelbase, single cab bobtail based on the FLTT23-4X4.
    // Reference proportions and fittings at itbusa.com/more-about-flight-line-tow-tractors
    // and Luke AFB public photo 170914-F-AP587-0031. No photo textures.
    // Including bumpers and mirrors 5.69 x 2.31 x 2.26 m above the slab.
    void Truck(int32 Style)
    {
        const auto Body=Color(Style==1?0xc3ac81:Style==2?0x626d53:0xb7bfc0);
        const auto Dirt=Body*.71f;
        Box({0,0,.4},{4.94,1.25,.27},Iron);
        Box({0,0,.62},{2.29,1.78,.46},Dirt);
        const FSection Sill{-2.51,2.49,.944,.14,.804};
        const FSection Belt{-2.49,2.43,.93,.16,1.019};
        Loft(Sill,Belt,Body,true);
        for(double S:{-1.,1.})
        {
            Box({S*1.62,0.,.319},{.22,1.69,.22},Liner);
            Box({S*2.284,0.,.62},{.438,1.86,.45},Dirt);
            Box({S*2.558,0.,.463},{.272,1.98,.249},Iron);
            Reflectors(S*2.697,S,.891,.392,.138,14);
            // Faced backing plate, sprung jaw and keeper of the pintle.
            Box({S*2.704,0.,.465},{.058,.326,.248},Seal);
            Rail({S*2.717,0.,.393},{S*2.814,0.,.408},.054,Alloy);
            Rail({S*2.814,0.,.408},{S*2.817,0.,.505},.056,Iron);
            Rail({S*2.817,0.,.505},{S*2.712,0.,.563},.038,Alloy);
            for(double T:{-1.,1.})
            {
                Wheel(S*1.62,T,.827,.38,false);
                Arch(S*1.62,T,Body);
                Box({S*2.498,T*.744,.741},{.084,.308,.198},Seal);
                Box({S*2.548,T*.695,.752},{.035,.166,.116},S>0.?Ivory:Red);
                Box({S*2.547,T*.846,.752},{.034,.072,.118},Amber);
                Box({S*2.308,T*.938,.65},{.216,.036,.065},S<0.?Red:Amber);
            }
        }
        // Recessed radiator, paired lamps, a short raked bonnet and wipers.
        Box({2.509,0.,.753},{.117,1.08,.326},Liner);
        for(int I=0;I<5;++I)
            Box({2.573,0.,.637+.056*I},{.024,1.025,.018},AshMetal());
        Loft({1.24,2.434,.922,.141,1.018},{1.28,2.35,.855,.15,1.154},Body*.92f,true);
        const FSection Cab{-.566,1.474,.925,.112,1.018};
        const FSection Window{-.556,1.448,.921,.108,1.217};
        const FSection Header{-.49,1.19,.838,.115,1.923};
        const FSection Eave{-.589,1.263,.928,.14,1.956};
        Loft(Cab,Window,Body);
        Loft(Window,Header,Glass,false,.23f);
        Loft(Header,Eave,Seal);
        Loft(Eave,{-.514,1.201,.863,.124,2.043},Body,true,.46f);
        Box({-.16,0.,2.075},{.196,1.563,.078},Iron);
        Mesh.Drum(Origin+FVector(-.16,0.,2.151),.097,.096,Amber,12);
        for(double Y:{-.63,-.18,0.,.18,.63})
            Box({1.133,Y,2.056},{.124,.078,.044},Amber);
        for(double S:{-1.,1.})
        {
            Box({-.16,.693*S,2.136},{.154,.184,.112},Amber);
            Box({-.264,.693*S,2.129},{.061,.155,.096},Ivory);
            Rail({-.569,S*.307,1.217},{-.504,S*.307,1.925},.038,Seal);
            const FVector A(1.438,.81*S,1.22),B(1.18,.756*S,1.924);
            Rail(A,B,.094,Body);
            Rail({-.526,.817*S,1.212},{-.464,.756*S,1.928},.124,Body);
            Rail({-.031,.923*S,1.207},{-.03,.845*S,1.929},.068,Iron);
            Rail({1.46,.12*S,1.254},{1.376,.71*S,1.466},.027,Seal);
            // The side lights reflect the lighter top of the sky.
            const double A0=S>0.?-.358:1.097,B0=S>0.?1.097:-.358;
            Panel({B0,S*.864,1.761},{A0,S*.864,1.761},{A0,S*.849,1.88},
                  {B0,S*.849,1.88},Color(0x425865),Color(0x596c75),.26f);
            Rail({1.209,S*.873,1.519},{1.11,S*1.078,1.666},.035,Iron);
            Box({1.076,S*1.082,1.586},{.096,.146,.247},Iron);
            Box({1.024,S*1.082,1.586},{.016,.091,.215},Glass*2.2f);
            // Door shut lines, inset step, grab bar and faded sill stripe.
            for(double U:{-.028,1.119})
                Rail({U,.946*S,.7},{U,.939*S,1.224},.018,Iron);
            Box({.132,S*.956,1.123},{.23,.037,.052},Iron);
            Box({.496,S*.93,.352},{1.201,.256,.077},Iron);
            Box({.496,S*1.059,.363},{1.213,.016,.028},Alloy);
            for(double X:{.04,.891})
                Rail({X,S*.72,.424},{X,S*.941,.344},.054,Iron);
            // Road dust collects along the lower door folds, with a
            // shallow, scalloped wash where the front tyre throws grit.
            const auto Mud=Color(0x6c6558);
            for(int I=0;I<9;++I)
            {
                auto Edge=[&](int J,bool Top)
                {
                    const double X=-1.136+J*.252;
                    const double Wave=.096*FMath::Sin(23.04*X+Origin.X*.3);
                    return FVector(S*X,S*.892,Top?.62+.091*X*X+Wave:.391);
                };
                Panel(Edge(I+1,false),Edge(I,false),Edge(I,true),Edge(I+1,true),Mud,Dirt,.92f);
            }
            Box({.507,S*.943,.89},{1.956,.022,.072},Style==1?Ivory:Amber);
            Box({.506,S*.96,.904},{.386,.022,.279},Body);
            for(int32 I=0;I<3;++I)
                Box({.42+I*.07,S*.975,.91},{.037,.012,.138},Color(0x416075));
        }
        Rail({1.453,0.,1.215},{1.196,0.,1.923},.044,Seal);
        // Driver's spot lamp, low steel deck and a protected electrical box.
        Rail({1.248,-.851,1.244},{1.136,-.967,1.472},.043,Iron);
        Box({1.153,-.963,1.458},{.107,.145,.149},Seal);
        Box({1.209,-.963,1.458},{.015,.124,.124},Ivory);
        Loft({-2.599,-.586,1.065,.122,.84},{-2.608,-.586,1.068,.119,1.061},Dirt,true);
        Loft({-1.16,-.607,.772,.047,1.06},{-1.138,-.613,.764,.047,1.345},AshMetal());
        Loft({-1.167,-.601,.786,.054,1.344},{-1.134,-.61,.749,.06,1.398},Body,true);
        for(int K=0;K<6;++K) Box({-1.285-K*.203,0.,1.068},{.036,1.53,.022},AshMetal());
        for(double S:{-1.,1.})
        {
            const double Y=S*.872;
            Box({-1.589,S*1.045,1.083},{1.788,.05,.097},Body);
            Box({-1.568,S*1.074,.963},{1.659,.022,.054},Ivory);
            for(double X:{-2.182,-1.43,-1.009})
                Box({X,S*1.088,.963},{.257,.013,.058},Red);
            Box({-2.602,S*.765,.946},{.066,.446,.175},Seal);
            Box({-2.11,S*.845,.276},{.033,.313,.398},Seal);
            for(double T:{-.101,.101})
                Box({-2.644,S*(.765+T),.947},{.043,.139,.121},T>0.?Red:Amber);
            // Twin dry-chemical extinguishers with necks, straps and hoses.
            const FVector Bottle(-2.29,Y,1.306);
            Mesh.Drum(Origin+Bottle,.093,.482,Color(0xbe301d),12);
            Mesh.Drum(Origin+Bottle+FVector(0,0,.261),.049,.069,Iron,8);
            for(double Z:{-.154,.143})
                Mesh.Drum(Origin+Bottle+FVector(0,0,Z),.104,.034,Seal,10);
            Box({-2.295,Y,1.62},{.174,.048,.037},Iron);
            Box({-2.386,Y,1.315},{.012,.107,.142},Ivory);
            Rail({-2.244,Y,1.582},{-2.134,Y,1.462},.024,Seal);
            Rail({-2.134,Y,1.462},{-2.155,Y,1.173},.024,Seal);
            Rail({-.77,S*.951,1.059},{-.738,S*.87,1.553},.051,Iron);
            Rail({-.738,S*.87,1.553},{-1.104,S*.937,1.053},.046,Iron);
        }
        Rail({-.738,-.87,1.553},{-.738,.87,1.553},.059,Iron);
        Box({-2.53,0.,.783},{.061,.565,.162},Ivory);
    }

    void Dolly(bool Covered)
    {
        const auto Frame=Color(0x95733d);
        Box({0,0,.417},{2.713,.917,.147},Iron);
        Loft({-1.402,1.402,.712,.098,.514},{-1.448,1.448,.765,.086,.614},Frame);
        Loft({-1.448,1.448,.765,.086,.614},{-1.435,1.435,.757,.057,.708},Amber,true);
        Box({0,0,.724},{2.727,1.417,.052},AshMetal());
        for(double S:{-1.,1.})
        {
            Box({S*.88,0.,.219},{.174,1.225,.151},Liner);
            for(double T:{-1.,1.})
            {
                Wheel(S*.88,T,.613,.28,true);
                Box({S*.88,T*.761,.548},{.239,.036,.049},Ivory);
            }
            Box({-1.441,S*.568,.611},{.05,.203,.086},Red);
            Rail({1.347,S*.537,.485},{2.515,0.,.423},.074,Iron);
            Box({1.347,S*.537,.512},{.197,.126,.123},Frame);
            Box({0.,S*.758,.772},{2.662,.044,.098},Iron);
        }
        // Separate drawbar, lunette and rear hitch for an uncoupled dolly.
        for(int I=0;I<8;++I)
        {
            const auto Eye=[](int J){
                return FVector(2.596+.111*FMath::Cos(Tau*J/8.),.111*FMath::Sin(Tau*J/8.),.423);};
            Rail(Eye(I),Eye(I+1),.044,Alloy);
        }
        Mesh.Drum(Origin+FVector(-1.513,0.,.504),.05,.214,Alloy,8);
        Box({-1.419,0.,.466},{.252,.137,.07},Iron);
        Reflectors(-1.453,-1.,.39,.538,.121,9);
        if(Covered)
        {
            // Soft sheet held by hoops with a darker skirt and corner webbing.
            const auto Canvas=Color(0x797c67);
            Loft({-1.302,1.302,.704,.066,.751},{-1.311,1.311,.709,.067,1.526},Canvas*.89f);
            Loft({-1.311,1.311,.709,.067,1.526},{-1.294,1.294,.591,.123,1.727},Canvas);
            Loft({-1.294,1.294,.591,.123,1.727},{-1.253,1.253,.23,.121,1.815},Canvas*1.12f,true);
            for(double X:{-1.156,-.397,.397,1.156})
            {
                Rail({X,-.233,1.82},{X,.233,1.82},.032,Iron);
                for(double S:{-1.,1.})
                {
                    Rail({X,S*.238,1.82},{X,S*.599,1.734},.033,Iron);
                    Rail({X,S*.599,1.734},{X,S*.723,1.532},.034,Iron);
                    Rail({X,S*.723,1.532},{X,S*.747,.779},.036,Iron);
                    Box({X,S*.749,1.041},{.067,.034,.112},Alloy);
                }
            }
        }
        else
        {
            // Timber skid and two strapped transit cases. Ribs, shod
            // corners and latches break up the silhouette at high zoom.
            for(double X:{-1.088,-.29,.064,1.119})
                Box({X,0.,.809},{.128,1.318,.121},Frame);
            for(double X:{-.797,.489})
            {
                const auto Hide=Color(X<0.?0x89816d:0xab926c);
                const double Z=X<0.?1.476:1.709, R=X<0.?.475:.696;
                Loft({X-R,X+R,.64,.074,.855},{X-R,X+R,.64,.074,Z-.079},Hide);
                Loft({X-R-.019,X+R+.019,.666,.064,Z-.079},{X-R,X+R,.654,.071,Z},Hide*1.12f,true);
                for(double S:{-1.,1.})
                {
                    const double U=X+.67*R*S;
                    Rail({U,-.667,Z+.014},{U,.667,Z+.014},.042,Seal);
                    for(double T:{-1.,1.})
                    {
                        Rail({U,T*.673,Z+.014},{U,T*.742,.804},.044,Seal);
                        Box({U,T*.722,1.061},{.077,.054,.109},Amber);
                        Box({X+(R-.059)*S,T*.633,(Z+.855)*.5},{.076,.042,Z-.855},AshMetal());
                    }
                    Box({X,S*.646,Z-.135},{.112,.043,.179},Alloy);
                }
                Box({X-R-.008,0.,1.209},{.029,.352,.177},Ivory);
            }
        }
    }

    static FLinearColor AshMetal() { return Color(0x757e80); }
};

void Van(double X,double Y,int32 Style,double SurfaceZ=-.064)
{
    FGroundSupport{Shell,{X,Y,SurfaceZ-FGroundSupport::TreadZ}}.Truck(Style);
}

void Cart(double X,double Y,bool Covered,double SurfaceZ=-.064)
{
    FGroundSupport{Shell,{X,Y,SurfaceZ-FGroundSupport::TreadZ}}.Dolly(Covered);
}

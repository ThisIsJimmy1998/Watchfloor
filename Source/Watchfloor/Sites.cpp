#include "Sites.h"
#include "World/FlightWorld.h"
#include "Localities/CoastGrid.h"

namespace CoralSites
{
namespace
{
FLinearColor Surface(int RGB)
{
    return FLinearColor::FromSRGBColor(FColor(RGB >> 16, (RGB >> 8) & 255, RGB & 255));
}

// The coastal grids carry the mapped shore. All yards, parked aircraft,
// traffic and berthing choices are illustrative exercise scenery.
void Strip(FFlightWorld& W,FVector2D From,FVector2D To,double Width,double Base,double Height,int RGB)
{
    const FVector2D D=To-From, Mid=(To+From)*.5;
    W.Box({Mid.X,Mid.Y,Base+Height*.5},{D.Size(),Width,Height},Surface(RGB),
        FMath::RadiansToDegrees(FMath::Atan2(D.Y,D.X)));
}

void Mole(FFlightWorld& W,FRandomStream& Dice,FVector2D A,FVector2D B,double Width)
{
    Strip(W,A,B,Width,-2.5,3.1,0x747770);
    Strip(W,A,B,Width*.6,.6,.23,0x9d9a8b);
    const auto Dir=(B-A).GetSafeNormal();
    const FVector2D Across(-Dir.Y,Dir.X);
    const double Length=(B-A).Size();
    for(double Along=0;Along<Length;Along+=Dice.FRandRange(6,12))
    {
        const auto P=A+Dir*Along+Across*(Width*.49);
        W.Sphere({P.X,P.Y,-2.16},{9,7,Dice.FRandRange(3.5,5.3)},Surface(0x746e62),Dice.FRandRange(0,180));
    }
}

void Depot(FFlightWorld& W, FRandomStream& Dice, FVector Offset)
{
    W.Box(Offset+FVector(0,0,.06),{145,69,.10},Surface(0x8f9288));
    W.LoadModel(TEXT("workshop_blue"),Offset+FVector(-30,-14,.12));
    for(int I=0;I<12;++I)
    {
        auto Pos=Offset+FVector((I%6)*15-53.,13+int(I/6)*5.,.12);
        W.LoadModel(TEXT("freight_40"),Pos);
        if(Dice.FRand()<.4) W.LoadModel(TEXT("freight_20"),Pos+FVector(-3,0,2.6));
    }
    for(int I=0;I<3;++I) W.LoadModel(TEXT("farm_tank"),Offset+FVector(21.+I*19.5,-16,.12));
    W.LoadModel(TEXT("delivery_box"),Offset+FVector(29,27,.12),6);
}

void Reef(FFlightWorld& W, FRandomStream& Dice, bool Cargo, int Count)
{
    // For both sites, +X follows the surveyed NE runway direction. The
    // two apron centres have different offsets from the runway midpoint.
    const double Length=Cargo?3005.:3006.;
    const double Mid=Cargo?1300.:495., Lane=Cargo?-200.:-210.;
    const double Start=Mid-Length*.5, End=Mid+Length*.5;
    W.Box({Mid,Lane,.02},{Length,60,.08},Surface(0x75766f));
    W.Box({Mid,Lane+93,.02},{Length-59,22,.09},Surface(0x858783));
    for(int I=-36;I<=36;++I)
        W.Box({Mid+I*40.,Lane,.072},{22,.8,.017},Surface(0xe4e4d8));
    for(int Sign:{-1,1})
    {
        W.Box({Mid,Lane+Sign*27.,.07},{Length-7,.4,.035},Surface(0xe4e4d8));
        const double Exit=Mid+Sign*(Length*.5-42.);
        W.Box({Exit,Lane+51,.055},{24,105,.04},Surface(0x939489));
        for(int I=-5;I<=5;++I)
            W.Box({Exit+Sign*16,Lane+I*4.,.08},{27,1.65,.012},Surface(0xe4e4d8));
        const double Link=Sign*196.;
        Strip(W,{Link,Lane+94},{Link,-70},22,.052,.032,0x919386);
        Strip(W,{Link,Lane+94},{Link,-31},.38,.105,.009,0xecbe5e);
    }
    const double Cross=Start+Length*(Cargo?.46:.49);
    Strip(W,{Cross,Lane+28},{Cross,Lane+93},20,.044,.035,0x969785);
    Strip(W,{Start+42,Lane+93},{End-42,Lane+93},.29,.084,.015,0xd7b25f);
    if(Cargo)
    {
        // Northern perpendicular airside apron, inner quay and the separate
        // developed arms of the open lagoon. The target is on the south apron.
        W.Box({3024,-49,.03},{242,150,.08},Surface(0x92928a));
        Strip(W,{3110,35},{3720,509},25,-2.65,2.77,0x929189);
        Strip(W,{3720,509},{3778,887},26,-2.65,2.77,0x98968f);
        Strip(W,{100,150},{-331,150},12,0,.04,0x66665f);
        Strip(W,{100,150},{100,1265},13,0,.04,0x6e6e66);
        Strip(W,{-203,722},{532,1876},14,0,.05,0x696864);
        Strip(W,{532,1876},{781,2088},12,0,.05,0x6f6f69);
        for(int J=0;J<6;++J) W.LoadModel(TEXT("shelter_closed"),{-295.+J*43,252,0},180);
        W.LoadModel(TEXT("reef_dome"),{3791,2221,0});
        W.LoadModel(TEXT("radarsite"),{4103,834,-.5});
        W.LoadModel(TEXT("radarhead"),{4103,834,3.4},45);
        Depot(W,Dice,{-113,398,0});
        Depot(W,Dice,{4070,1035,0});
        Depot(W,Dice,{406,1963,0});
        for(int I=0;I<6;++I)
            W.LoadModel(TEXT("workshop_blue"),{3480.+I*86.,100.+I*70.,0},36);
        for(int I=0;I<7;++I)
            W.LoadModel(TEXT("reef_office"),{-274.+I*61.,710.+I*96.,0},57);
    }
    else
    {
        // Quay cut into the NE end and the long outlying hook on its south.
        Strip(W,{1060,41},{1808,41},14,-2.5,2.7,0x9b9788);
        Strip(W,{1060,40},{1060,556},17,-2.5,2.78,0x908f85);
        Mole(W,Dice,{1175,703},{1864,703},18);
        Mole(W,Dice,{1864,703},{2260,875},21);
        for(double X:{1198.,1320.,1584.,1766.})
        {
            W.LoadModel(TEXT("portal_base"),{X,27,0});
            W.LoadModel(TEXT("portal_upper"),{X,27,0},86);
        }
        for(int Sign:{-1,1}) for(int J=0;J<5;++J)
            W.LoadModel(TEXT("shelter_closed"),{Sign*(360.+J*45),51,0},180);
        W.LoadModel(TEXT("reef_dome"),{2175,263,0});
        W.LoadModel(TEXT("radarsite"),{2190,310,-.5});
        W.LoadModel(TEXT("radarhead"),{2190,310,3.4},45);
        for(double X:{-584.,-282.,312.,664.,951.})
        {
            Strip(W,{X,102},{X,X<0?360.:530.},9,0,.05,0x686965);
            Depot(W,Dice,{X-86,244,0});
        }
        for(double Y:{195.,340.,461.})
        {
            Strip(W,{Y<400?-738.:0.,Y},{1016,Y},12,0,.057,0x6d6d68);
            for(int J=0;J<6;++J) W.LoadModel(TEXT("reef_office"),{76.+J*157.,Y+32,0},180);
        }
    }
    W.Box({0,8,.04},{495,161,.13},Surface(Cargo?0x97998e:0x898b85));
    W.Box({Cargo?-27.:0.,98,.04},{Cargo?710.:1350.,12,.11},Surface(0x626565));
    const auto Yellow=Surface(0xe5b147), White=Surface(0xe3ddc8), Red=Surface(0xa0442f);
    // Replaced concrete slabs, sealant and inspection covers. These stay
    // fixed when an aircraft leaves. The ramp surface is at Z=.105 m.
    for(int I=0;I<155;++I)
    {
        const double X=10.*Dice.RandRange(-24,23)+5., Y=10.*Dice.RandRange(-7,7)+5.;
        W.Box({X,Y,.107},{9.88,9.88,.003},Surface(Dice.RandBool()?0x747974:0x9a9c94));
    }
    for(int I=-24;I<=24;++I) W.Box({I*10.,8,.111},{.075,160,.006},Surface(0x565850));
    for(int I=-7;I<=8;++I) W.Box({0,I*10.,.113},{494,.072,.005},Surface(0x565850));
    for(double Y:{-52.,-49.,46.,59.})
        W.Box({0,Y,.118},{457,.26,.005},Y==46?Red:White);
    for(int J=-25;J<=25;++J)
    {
        W.Box({J*9.,52.5,.12},{4.2,.24,.005},White);
        W.Box({J*9.,-50.5,.12},{.24,3.8,.005},White,39);
        W.Box({J*9.,-59.,.119},{1.1,.75,.005},Surface(0x444845));
    }
    // Fixed, numbered-by-position bays. Indexing outward from the centre
    // keeps every wheel line on its lead-in for even as well as odd counts.
    const double Pitch=Cargo?51.:40.;
    const int Bays=Cargo?4:5;
    W.Box({0,-31,.124},{442,.44,.01},Yellow);
    for(int I=-Bays;I<=Bays;++I)
    {
        const double X=Pitch*I, Stop=Cargo?1.5:7.7; // Offset from the mesh origin to the nose gear.
        W.Box({X,4,.121},{.34,70,.008},Yellow);
        W.Box({X,Stop,.131},{6.5,.43,.01},Yellow);
        W.Box({X,39,.131},{10,.44,.01},Yellow);
        W.Box({X+Pitch*.5,15,.12},{.31,59,.008},Red);
        for(int D:{-1,1})
        {
            W.Box({X+D*Pitch*.385,-14,.119},{Pitch*.21,.33,.007},Red);
            W.Box({X+D*Pitch*.385,44,.119},{Pitch*.21,.33,.007},Red);
            W.Cylinder({X+D*5.6,11,.12},.46,.009,Surface(0x43473e));
        }
        // Service carts and tool cases on the back edge of several stands.
        if(Dice.FRand()>.36f)
        {
            const FVector Cart(X+11.,36.,.11);
            W.Box(Cart+FVector(0,0,.62),{3.3,1.9,.93},Surface(Dice.RandBool()?0x4b5141:0xbe882e));
            for(int Side:{-1,1}) W.Box(Cart+FVector(.6,Side*.98,.32),{.64,.25,.64},Surface(0x252729));
            W.Box(Cart+FVector(.7,0,1.16),{.95,1.1,.15},Surface(0x363a35));
        }
    }
    W.Box({-(Bays+.5)*Pitch,15,.12},{.31,59,.008},Red);
    for(int I=0;I<Count;++I)
    {
        const int Stand=((I+1)/2)*(I%2?-1:1);
        W.LoadModel(Cargo?TEXT("transport"):TEXT("dragon"),{Stand*Pitch,13,.118},-90);
    }
    for(int I=-2;I<=2;++I)
    {
        W.LoadModel(TEXT("hangar"),{I*74.,151,0},180);
        W.LoadModel(TEXT("reef_office"),{I*80.,232,0});
        W.LoadModel(TEXT("floodlight"),{I*74.+29,84,.11},-90);
        if(I!=1) W.LoadModel(I<0?TEXT("delivery_tarp"):TEXT("delivery_box"),
            {I*74.+Dice.FRandRange(-21,18),I==0?55.:71.,.11},I==2?172:0);
    }
    W.LoadModel(TEXT("tower"),{-188,147,0});
    W.LoadModel(TEXT("reef_fire"),{202,145,0});
}

void Harbour(FFlightWorld& W, FRandomStream& Dice, int Count)
{
    // Axes fitted to the mapped roots and heads of the five long
    // finger piers in the surface basin. X east, Y south of camera centre.
    constexpr double Piers[][4]={{-241,-629,-656,-81},{45,-508,-353,15},
        {330,-386,-68,137},{613,-265,202,277},{905,-149,486,398}};
    Strip(W,{-238,-646},{927,-154},55,-2.5,2.84,0x8e9189);
    Strip(W,{-231,-663},{932,-171},14,.34,.058,0x585c5c);
    for(int I=0;I<5;++I)
    {
        const auto& Endpoints=Piers[I];
        const FVector2D Root(Endpoints[0],Endpoints[1]), End(Endpoints[2],Endpoints[3]);
        const FVector2D Along=(End-Root).GetSafeNormal(), Right(-Along.Y,Along.X);
        const double Yaw=FMath::RadiansToDegrees(FMath::Atan2(Along.Y,Along.X));
        const double Half=I==0?20.5:18.5;
        Strip(W,Root,End,Half*2,-2.4,2.64,0x96978f);
        Strip(W,Root,End,8,.24,.02,0x737570);
        for(int S:{-1,1})
        {
            const auto Edge=Right*(S*(Half-1));
            Strip(W,Root+Edge,End+Edge,.46,.24,.03,0xe9dbc2);
            for(double T=18;T<(End-Root).Size();T+=22.)
            {
                const auto P=Root+Along*T+Edge;
                W.Cylinder({P.X,P.Y,.69},.56,.86,Surface(0x323435));
                W.Box({P.X+Right.X*S*1.4,P.Y+Right.Y*S*1.4,-.85},{2,1.5,2.52},Surface(0x232725),Yaw);
            }
        }
        for(double T:{75.,231.,417.,571.})
        {
            const auto P=Root+Along*T-Right*10;
            W.LoadModel(TEXT("floodlight"),{P.X,P.Y,.24},Yaw);
            W.LoadModel(TEXT("freight_40"),{P.X-12*Along.X,P.Y-12*Along.Y,.24},Yaw);
        }
        for(double T:{164.,520.})
        {
            const auto P=Root+Along*T+Right*10;
            W.LoadModel(TEXT("portal_base"),{P.X,P.Y,.24},Yaw);
            W.LoadModel(TEXT("portal_upper"),{P.X,P.Y,.24},Yaw+Dice.FRandRange(60,102));
        }
        const auto P=Root+Along*Dice.FRandRange(199,515);
        W.LoadModel(TEXT("delivery_tarp"),{P.X,P.Y,.26},Yaw);
    }
    // Exercise order fills the middle berth before outer positions, so a
    // sparse watch also keeps the first subject near the optical axis.
    constexpr int Berths[]={2,1,3,0,4};
    for(int I=0;I<Count;++I)
    {
        const auto& E=Piers[Berths[I]];
        const FVector2D Start(E[0],E[1]), Dir=(FVector2D(E[2],E[3])-Start).GetSafeNormal();
        const auto Pos=Start+Dir*(386.+I*14.)+FVector2D(-Dir.Y,Dir.X)*(I%2?34.:41.);
        W.LoadModel(I%2?TEXT("destroyer055_helo"):TEXT("amphib"),{Pos.X,Pos.Y,-2},
                    FMath::RadiansToDegrees(FMath::Atan2(Dir.Y,Dir.X)));
    }
    for(double X:{-140.,99.,329.,592.,813.})
        Depot(W,Dice,{X,.425*X-664.,0});
    for(double X:{8.,239.,460.,699.})
    {
        Strip(W,{X,.425*X-570},{X+52,.425*X-742},12,0,.16,0x635e57);
        W.LoadModel(TEXT("reef_office"),{X-50,.425*X-740,0},23);
    }
    // Smaller inner wharves and the two overlapping offshore barriers.
    Strip(W,{414,1025},{701,1147},39,-2.3,2.55,0x83857f);
    Strip(W,{685,748},{932,841},31,-2.3,2.55,0x83857f);
    Strip(W,{896,468},{1143,565},31,-2.3,2.55,0x83857f);
    Mole(W,Dice,{-2498,-97},{-2498,1599},27);
    Mole(W,Dice,{-2579,2034},{-1487,3739},24);
    Mole(W,Dice,{-1074,3610},{-74,3610},30);
}

void Basco(FFlightWorld& W,FRandomStream& Dice,const FCoastGrid& Survey)
{
    // Cross the measured Basco plateau with the actual graded strip.
    const FVector2D Start(1704,-30), End(2715,-733);
    for(int I=0;I<50;++I)
    {
        const auto A=FMath::Lerp(Start,End,I/50.),B=FMath::Lerp(Start,End,(I+1)/50.);
        const double Z=FMath::Max(Survey.Height(A.X,A.Y),Survey.Height(B.X,B.Y));
        Strip(W,A,B,29,Z-1.45,1.51,0x717572);
        if(I%2==0) Strip(W,A,B,.8,Z+.06,.018,0xd7dbd2);
    }
    Mole(W,Dice,{767,56},{557,46},14);
    Mole(W,Dice,{556,46},{550,-97},12);
    for(int I=0;I<300;++I)
    {
        const double X=Dice.FRandRange(230,2440),Y=Dice.FRandRange(-1100,1510);
        const double Z=Survey.Height(X,Y);
        if(Z<1 || Z>175 || (X>1580 && FMath::Abs(Y+.695*(X-1704)+30)<140)) continue;
        if(Y<0 || X<1000)
        {
            if(I%3==0) W.LoadModel(TEXT("grove"),{X,Y,Z-.45},Dice.FRandRange(0,360),.69);
        }
        else
        {
            const double H=Dice.FRandRange(4,8);
            W.Box({X,Y,Z+H*.5-2.},{14,9,H+4},Surface(0xb2aa98),-35);
            W.Box({X,Y,Z+H+.28},{15,10,.59},Surface(I%3?0x797f7a:0xa76255),-35);
        }
    }
}
}

double Heading(int Site)
{
    static constexpr double Axes[]={44.8634458,90.,90.,29.8517151,90.,90.};
    return Axes[FMath::Clamp(Site,0,5)];
}

double Span(int Site)
{
    static constexpr double SpanM[]={350,1880,920,460,1980,1820};
    return SpanM[FMath::Clamp(Site,0,5)];
}

void Populate(FFlightWorld& W,int Site,int Count)
{
    FRandomStream Dice(3780+Site);
    FCoastGrid Survey;
    if(Site<5 && !Survey.Attach(W.Root(),Site))
        UE_LOG(LogTemp,Error,TEXT("Missing geographic mesh at site %d"),Site);
    if(Site==0 || Site==3) Reef(W,Dice,Site==3,Count);
    else if(Site==1) Harbour(W,Dice,Count);
    else
    {
        if(Site==4) Basco(W,Dice,Survey);
        for(int I=0;I<Count;++I)
        {
            const double Shift=I-(Count-1)*.5;
            const TCHAR* Model=Site==2 ? (I%2 ? TEXT("trawler_cargo1") : TEXT("trawler0")) :
                Site==4 ? TEXT("destroyer054") : (I%2 ? TEXT("destroyer") : TEXT("amphib"));
            const double Yaw=Site==2 ? Dice.FRandRange(-60,60) : -28;
            // Keep the easternmost escort clear of the Basco headland.
            const double X=Site==4 ? Shift*205.-60. : Shift*Span(Site)*.146;
            W.LoadModel(Model,{X,(I%2-.5)*Span(Site)*.16,-2},Yaw);
        }
    }
}
}

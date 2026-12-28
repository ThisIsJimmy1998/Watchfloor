#include "Sites.h"
#include "Engine/Texture2D.h"
#include "Localities/SmokeMotion.h"
#include "Localities/WakeMotion.h"
#include "Misc/Compression.h"
#include "Art/WatchArt.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "ProceduralMeshComponent.h"
#include "Simulation/WatchSim.h"
#include "World/FlightWorld.h"
#include "World/FieldGrove.h"
#include "Localities/CoastGrid.h"

namespace CoralSites
{
namespace
{
// Coordinates of scenery art are relative to the original tile. Shift whole
// districts together to the watch's camera origin, preserving pier and runway
// alignment in the different looks at each island and harbour.
struct FBackdrop
{
    FFlightWorld& World;
    FVector Shift;

    void Box(FVector P,FVector Size,FLinearColor Tint,float Yaw=0) const
    { World.Box(P+Shift,Size,Tint,Yaw); }
    void Cylinder(FVector P,float R,float H,FLinearColor Tint) const
    { World.Cylinder(P+Shift,R,H,Tint); }
    void Sphere(FVector P,FVector Size,FLinearColor Tint,float Yaw=0) const
    { World.Sphere(P+Shift,Size,Tint,Yaw); }
    void LoadModel(const FString& Name,FVector P,float Yaw=0,float Scale=1) const
    { World.LoadModel(Name,P+Shift,Yaw,Scale); }
};

FLinearColor Surface(int RGB)
{
    return FLinearColor::FromSRGBColor(FColor(RGB >> 16, (RGB >> 8) & 255, RGB & 255));
}

// The coastal grids carry the mapped shore. All yards, parked aircraft,
// traffic and berthing choices are illustrative exercise scenery.
void Strip(const FBackdrop& W,FVector2D From,FVector2D To,double Width,double Base,double Height,int RGB)
{
    const FVector2D D=To-From, Mid=(To+From)*.5;
    W.Box({Mid.X,Mid.Y,Base+Height*.5},{D.Size(),Width,Height},Surface(RGB),
        FMath::RadiansToDegrees(FMath::Atan2(D.Y,D.X)));
}

void Mole(const FBackdrop& W,FRandomStream& Dice,FVector2D A,FVector2D B,double Width)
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

void Depot(const FBackdrop& W, FRandomStream& Dice, FVector Offset)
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

#include "Localities/StandPaint.inl"
#include "Localities/StandDolly.inl"
#include "Localities/ReefVerge.inl"
#include "Localities/ReefArt.inl"

void Reef(const FBackdrop& W, FRandomStream& Dice, bool Cargo)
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
        if(Cargo) Strip(W,{Link,Lane+94},{Link,-70},22,.052,.032,0x919386);
        if(Cargo) Strip(W,{Link,Lane+94},{Link,-31},.38,.105,.009,0xecbe5e);
    }
    const double Cross=Cargo?Start+Length*.46:-45.;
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
            W.LoadModel(TEXT("shelter_closed"),{395.+Sign*(387.+J*45),51,0},180);
        // Pale strip on the outer seawall and a low access road at the
        // tip. Keep the two exercise pads clear of permanent structures.
        Strip(W,{1550,21},{2095,21},8,.02,.087,0x6e736e);
        Strip(W,{2095,21},{2095,298},8,.02,.087,0x767975);
        Strip(W,{1960,68},{2140,68},6,.015,.074,0x858479);
        for(int J=0;J<7;++J) W.LoadModel(TEXT("thicket_a"),{2106.+J*8,52,0},Dice.FRandRange(-35,35),.66);
        for(int J=0;J<5;++J) W.LoadModel(TEXT("reef_pump"),{1810.+J*38,39,.04},90,.64);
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
    if(!Cargo)
    {
        // The continuous game parks two rows of four. U, V of the original
        // apron run southwest and northwest, opposite our runway coordinates.
        const auto Sand=Surface(0x9b9b91), Yellow=Surface(0xcbad63);
        constexpr double Centre=395.;
        W.Box({Centre,-5.,.034},{533,149,.132},Sand);
        for(int J=-26;J<=26;++J)
            W.Box({Centre+J*10.,-5,.101},{.056,149,.012},Surface(0x505850));
        for(int J=-7;J<=7;++J)
            W.Box({Centre,-5.+J*10.,.102},{531,.059,.011},Surface(0x53554f));
        for(int J=0;J<66;++J)
            W.Box({Centre+Dice.RandRange(-26,26)*10.+5.,-10.+Dice.RandRange(-6,7)*10.,.101},
                  {9.86,9.86,.007},Surface(Dice.RandBool()?0x9b9a95:0x898e89));
        for(double LaneY:{-67.,-5.}) Strip(W,{145,LaneY},{645,LaneY},.46,.109,.011,0xd6b763);
        for(double LinkX:{145.,645.})
        {
            Strip(W,{LinkX,-121},{LinkX,-60},20,.06,.038,0x8e9086);
            Strip(W,{LinkX,-121},{LinkX,-5},.38,.11,.009,0xd6b763);
        }
        for(int I=0;I<4;++I)
        {
            const double X=Centre+I*100.-150.;
            for(double Y:{-45.,35.})
            {
                W.Box({X,Y-2,.116},{.36,39,.009},Yellow);
                W.Box({X,Y+5.1,.118},{5.7,.39,.01},Yellow);
                for(int Sign:{-1,1})
                {
                    W.Box({X+Sign*16.,Y,.117},{.41,28,.011},Surface(0xb16b50));
                    W.Box({X+Sign*13.5,Y+14,.117},{5.3,.42,.011},Surface(0xb16b50));
                    W.Cylinder({X+Sign*5.6,Y+8,.122},.49,.011,Surface(0x565856));
                }
            }
        }
        for(int J=0;J<5;++J)
        {
            W.LoadModel(TEXT("reef_hangar"),{Centre-140.+J*70.,119,0},180);
            W.LoadModel(TEXT("floodlight"),{Centre-113.+J*70.,81,.04},-90);
        }
        W.LoadModel(TEXT("tower"),{206.,124,0});
        W.LoadModel(TEXT("reef_fire"),{605.,140,0});
        StandPaint(W);
        ReefVerge(W,Start,End,Lane);
        return;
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
    for(int I=-2;I<=2;++I)
    {
        W.LoadModel(TEXT("reef_hangar"),{I*74.,151,0},180);
        W.LoadModel(TEXT("reef_office"),{I*80.,232,0});
        W.LoadModel(TEXT("floodlight"),{I*74.+29,84,.11},-90);
        if(I!=1) W.LoadModel(I<0?TEXT("delivery_tarp"):TEXT("delivery_box"),
            {I*74.+Dice.FRandRange(-21,18),I==0?55.:71.,.11},I==2?172:0);
    }
    W.LoadModel(TEXT("tower"),{-188,147,0});
    W.LoadModel(TEXT("reef_fire"),{202,145,0});
}

#include "Localities/Waterfront.inl"
#include "Localities/HainanArt.inl"
#include "Localities/HarbourArt.inl"

void Harbour(const FBackdrop& W, FRandomStream& Dice)
{
    FWharfFinish Finish{W,FRandomStream(36117)};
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
        Finish.Deck(Root,End,Half*2,.24);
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
    // The continuous exercise uses the full apron immediately behind
    // the seawall to marshal the different vehicle and cargo loads.
    Strip(W,{-268,-704},{885,-214},206,-.65,1.13,0x989a91);
    Finish.Quay();
    for(int I=0;I<5;++I)
    {
        const FVector2D Point(80.+I*175.,.425*(80.+I*175.)-785.);
        Finish.Yard(Point,I,Dice);
    }
    for(double X:{8.,239.,460.,699.})
    {
        Strip(W,{X,.425*X-570},{X+52,.425*X-742},12,0,.16,0x635e57);
        W.LoadModel(TEXT("reef_office"),{X-50,.425*X-922,0},23);
    }
    // Smaller inner wharves and the two overlapping offshore barriers.
    Strip(W,{414,1025},{701,1147},39,-2.3,2.55,0x83857f);
    Strip(W,{685,748},{932,841},31,-2.3,2.55,0x83857f);
    Strip(W,{896,468},{1143,565},31,-2.3,2.55,0x83857f);
    Mole(W,Dice,{-2498,-97},{-2498,1599},27);
    Mole(W,Dice,{-2579,2034},{-1487,3739},24);
    Mole(W,Dice,{-1074,3610},{-74,3610},30);
}

#include "Localities/BascoArt.inl"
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

static wf::J OtherBasin(const wf::Camera& C)
{
    for(const auto& Other:C.data["neighbors"].items())
    {
        if(Other["part"].s()=="moving") continue;
        const auto Key=Other["scene"].s();
        if(C.key=="SUBS" ? (Key=="AMPHIB" || Key=="SORTIE") : Key=="SUBS") return Other;
    }
    return {};
}

static FVector BasinOrigin(const wf::J& Group)
{
    const auto Key=Group["scene"].s();
    const FVector At(Group["dx"].n(),Group["dz"].n(),0.);
    if(Key=="SUBS") return At;
    return At+(Key=="AMPHIB"?FVector(50,289,0):FVector(90,-971,0));
}

wf::J FixedScene(const wf::Camera& C)
{
    // Both Hainan surveys include the entire distant coast. Keep a single
    // one, centred on the fixed basin nearest the actual ground aim. The
    // sortie's moving column is never a second harbour.
    if(C.site==1)
    {
        const double X=C.data["panX"].n(),Y=C.data["panZ"].n();
        const auto Other=OtherBasin(C);
        if(Other.has())
        {
            const double East=Other["dx"].n(),South=Other["dz"].n();
            const double D=East*East+South*South-2.*(East*X+South*Y);
            // Resolve an exact bisector in the same direction from either cue.
            if(D<0. || (D==0. && Other["scene"].s()=="SUBS")) return Other;
        }
    }
    // MILITIA boats and dredgers share the shoal. Only the works have
    // static geometry. Both fleets still animate on their own tracks.
    if(C.site==2 && C.key=="MILITIA")
        for(const auto& Other:C.data["neighbors"].items())
            if(Other["scene"].s()=="DREDGE") return Other;
    return C.data;
}

namespace
{
FVector Loc(const wf::J& O,int Site)
{
    const double Angle=FMath::DegreesToRadians(Heading(Site));
    const double E=O["x"].n(), S=O["z"].n();
    return {E*FMath::Sin(Angle)-S*FMath::Cos(Angle),E*FMath::Cos(Angle)+S*FMath::Sin(Angle),0};
}

void WestBasin(const FBackdrop& W,FRandomStream& Dice)
{
    FWharfFinish Finish{W,FRandomStream(36118)};
    // The six piers of westPiers in the original local frame translated
    // to STANDS.SUBS. Their irregular lengths and headings are intentional.
    constexpr double Piers[][5]={
        {-354.05,-36.75,-520.7,11.45,22.79},{-251.95,143.15,-472.85,205.45,20.70},
        {-196.25,336.3,-417.95,398.4,20.69},{-140.25,529.3,-363.25,592.05,19.36},
        {-84.85,721.5,-310.05,785.05,21.42},{-18.,911,-251.4,977.25,19.13}};
    Strip(W,{-267,-41},{14,952},57,-2.4,2.66,0x92968e);
    Strip(W,{-267,-41},{14,952},8,.26,.065,0x5d6460);
    const FVector2D Drive(-267.,-41.);
    const auto Forward=FVector2D(281.,993.).GetSafeNormal();
    const FVector2D Verge(-Forward.Y,Forward.X);
    for(int S:{-1,1})
    {
        const auto P=Drive+Verge*(S*4.36);
        Strip(W,P,P+Forward*1031.,.29,.28,.05,0xd3c5a7);
    }
    for(double X=6.;X<1020.;X+=13.)
    {
        const auto P=Drive+Forward*X;
        Strip(W,P,P+Forward*4.,.25,.3,.038,0xcebc98);
        Strip(W,P+Verge*6.,P+Verge*27.,.2,.25,.039,0x74776d);
        Strip(W,P-Verge*6.,P-Verge*27.,.2,.25,.039,0x74776d);
    }
    for(const auto& P:Piers)
    {
        FVector2D A(P[0],P[1]),B(P[2],P[3]);
        const auto Dir=(B-A).GetSafeNormal(), Side=FVector2D(-Dir.Y,Dir.X);
        const double Width=P[4],Angle=FMath::RadiansToDegrees(FMath::Atan2(Dir.Y,Dir.X));
        Strip(W,A-Dir*44.,B,Width,-2.65,2.83,0x989a8f);
        Strip(W,A-Dir*44.,B,6.,.18,.04,0x747774);
        Finish.Deck(A,B,Width,.18);
        // A paved connection to the verge stops short of the through lane.
        const double Gap=FVector2D::DotProduct(A-Drive,Verge);
        if(Gap>5.)
            Strip(W,A,A-Verge*(Gap-5.),6.5,.18,.096,0x747774);
        for(int Sign:{-1,1})
        {
            const auto Edge=Side*(Sign*(Width*.5-.6));
            Strip(W,A+Edge,B+Edge,.33,.183,.04,0xd2cdaf);
            for(double T=14;T<(B-A).Size();T+=16.)
            {
                const auto Pt=A+Edge+Dir*T;
                W.Cylinder({Pt.X,Pt.Y,.57},.39,.74,Surface(0x453e33));
                W.Box({Pt.X+Edge.X*.11,Pt.Y+Edge.Y*.11,-1.12},{1.9,.8,2.58},Surface(0x282826),Angle);
            }
        }
        for(int J=0;J<3;J++)
        {
            const auto Pt=A+Dir*(37.+J*57.)+Side*4.;
            W.LoadModel(TEXT("floodlight"),{Pt.X,Pt.Y,.19},Angle);
        }
        W.LoadModel(TEXT("delivery_tarp"),{A.X,A.Y,.23},Angle);
        W.LoadModel(TEXT("lift_crate"),{B.X-Dir.X*12,B.Y-Dir.Y*12,.24},Angle);
    }
    // Two recessed docks cut perpendicular to the long seawall.
    const FVector2D Wall(-149,-291), Along(.811,-.584), Inland(.584,.811);
    for(double Offset:{414.,614.})
    {
        const auto Base=Wall+Along*Offset;
        for(int Sign:{-1,1})
        {
            const auto P=Base+Along*(Sign*23.);
            Strip(W,P-Inland*4.,P+Inland*211.,11,-2.35,2.54,0x9c9d91);
            Strip(W,P-Inland*4.,P+Inland*211.,.6,.19,.06,0xd4b865);
            for(int J=0;J<8;++J)
            {
                const auto A=P+Inland*(14.+J*25.);
                W.Cylinder({A.X,A.Y,.56},.38,.74,Surface(0x464339));
            }
            const auto A=P+Inland*66.;
            W.LoadModel(TEXT("portal_base"),{A.X,A.Y,.2},54);
            W.LoadModel(TEXT("portal_upper"),{A.X,A.Y,.2},Sign==1?210:300);
        }
        const auto End=Base+Inland*206.;
        Strip(W,End-Along*26.,End+Along*26.,13,-2.4,2.65,0xa8a794);
        W.LoadModel(TEXT("dock_vault_grey"),{End.X+24,End.Y+38,.1},-36,.88);
    }
    for(double T:{10.,125.,238.})
    {
        const auto P=Wall+Along*T+Inland*62.;
        W.Box({P.X,P.Y,-.23},{103.,84.,.69},Surface(0xa39f90),-36);
        const auto Lane=P-Inland*29.;
        Strip(W,Lane-Along*58.,Lane+Along*58.,9.,.084,.036,0x686a63);
        const auto Canopy=P-Inland*16.;
        W.Box({Canopy.X,Canopy.Y,5.9},{55.,5.7,.26},Surface(0x89928d),-36);
        for(int J=-3;J<=3;++J)
        {
            const auto Post=Canopy+Along*(8.5*J)-Inland*2.;
            W.Box({Post.X,Post.Y,3.},{.38,.38,5.81},Surface(0x575b58),-36);
        }
        W.LoadModel(TEXT("workshop_long"),{P.X,P.Y,.12},-36);
        W.LoadModel(TEXT("floodlight"),{P.X-13,P.Y-43,.12},-36);
        W.LoadModel(TEXT("delivery_box"),{P.X-19,P.Y-26,.12},-36);
    }
    for(int J=0;J<5;++J)
    {
        const FVector P(-172.+J*45,32.+J*170,.3);
        const auto At=[&](double X,double Y,double Z)
        {
            return P+FRotator(0.,74.,0.).RotateVector({X,Y,Z});
        };
        const bool Vault=J%2!=0;
        const double Span=Vault?155.:101.;
        W.Box(At(0,8.,-.57),{Span,104.,1.1},Surface(Vault?0x90938b:0xa09d94),74);
        W.Box(At(0,48.,-.043),{Span,10.,.08},Surface(0x626662),74);
        for(int Bay=-3;Bay<=3;++Bay)
        {
            // The large hall's arched roof reaches the ridge at 29.08 m.
            // Raised louvers have dark recessed faces under a pale cap.
            const double Station=Bay*(Vault?16.4:7.8);
            const double Ridge=Vault?29.08:13.06;
            const double Run=Vault?11.5:4.8;
            W.Box(At(Station,0,Ridge-.15),{Run,2.76,1.58},Surface(0x495355),74);
            W.Box(At(Station,0,Ridge+.74),{Run+.54,3.13,.24},Surface(0xb1b3aa),74);
            if(Vault)
            {
                for(int Cross:{-1,1})
                    W.Box(At(Station,16.*Cross,27.54),{Run,2.03,1.96},Surface(0x7b898a),74);
            }
        }
        W.LoadModel(J%2?TEXT("ship_hall"):TEXT("workshop_slate"),P,74);
        const auto Pos=P+FVector(-44,+64,0);
        W.LoadModel(TEXT("freight_40"),Pos,74);
        W.LoadModel(TEXT("freight_20"),Pos+FVector(-6,5,0),74);
    }
    Depot(W,Dice,{122,-78,.3});
    Strip(W,Wall,Wall+Along*332.,9.,-2.43,2.68,0x8d8d81);
    for(double T:{34.,104.,174.})
    {
        const auto Pier=Wall+Along*T;
        Strip(W,Pier,Pier-Inland*126.,10.,-2.43,2.68,0x858c8a);
    }
}

#include "Localities/BankArt.inl"

void FieldsOfView(FFlightWorld& W,const wf::Camera& C,FRandomStream& Dice,const wf::J& Fixed,bool Review=false)
{
    FCoastGrid Survey;
    FVector Delta=FVector::ZeroVector;
    int Tile=C.site;
    if(C.site==0)
    {
        // FIGHTERS and RADARS share the island. In the original's island
        // frame a= -100-u, c=165-v. The apron is surveyed 495 m SW.
        const FVector2D Mid=C.key=="RADARS"?FVector2D(-1695.,-354.24):FVector2D(128.35,-233.22);
        Delta={Mid.X-495.,Mid.Y+210.,0};
    }
    else if(C.site==1)
    {
        const auto Basin=Fixed["scene"].s(C.key.c_str());
        if(Basin=="SUBS") Tile=5;
        if(!Review)
        {
            Delta=BasinOrigin(Fixed);
            const auto Far=Basin==C.key?OtherBasin(C):C.data;
            if(Far.has())
            {
                const auto Origin=BasinOrigin(Far);
                Survey.OtherBasinAt({Origin.X,Origin.Y});
            }
        }
    }
    else if(C.site==2)
    {
        const auto Ref=C.data["ref"];
        const double Lat=Ref["lat"].n(15.1234),Lon=Ref["lon"].n(117.836);
        Delta={(117.836-Lon)*111195.*FMath::Cos(FMath::DegreesToRadians(Lat)),(Lat-15.1234)*111195.,0};
    }
    // Live imagery may centre the tile on a moving subject. In the
    // unscored inspector the camera uses the survey origin directly.
    if(Review) Delta=FVector::ZeroVector;
    if(C.site<5 && !Survey.Attach(W,Tile,{Delta.X,Delta.Y}))
        UE_LOG(LogTemp,Error,TEXT("Missing geographic mesh at site %d"),Tile);
    if(C.site<5) Survey.Decorate(W);
    FBackdrop Back{W,Delta};
    if(C.site==0 || C.site==3)
    {
        Reef(Back,Dice,C.site==3);
        ReefArt(Back,Survey,C.site==3);
    }
    else if(C.site==1)
    {
        if(Tile==5) WestBasin(Back,Dice);
        else Harbour(Back,Dice);
        HarbourArt(Back,Survey,Tile==5);
    }
    else if(C.site==4) Basco(Back,Dice,Survey);
    else if(HasChannelShore(C))
    {
        // Fictional outcrops of the original Bashi Channel exercise.
        const FVector Centre=ChannelOrigin(C);
        W.Landform(Centre+FVector(-1750,-700,-9),{1120,1810,391},Surface(0x596e4e),-11);
        W.Landform(Centre+FVector(-1990,-291,-10),{1260,810,225},Surface(0x475e48),4);
        W.Landform(Centre+FVector(1500,900,-6),{422,311,147},Surface(0x5b704c),18);
    }
    if(C.site==2 || C.site==4) BankArt(Back,Survey,C.site);
}

#include "Localities/YardArt.inl"
#include "Localities/HullArt.inl"

// In the original reef frame, TURN plus the station's quarter-turn
// leaves the pad axes rotated by -44.86 degrees.
// Three.js positive Y rotation carries east towards north. Unreal yaw
// increases the other way. The second pad starts a further 1.3 rad on.
double StationYaw(int Site)
{
    return 90.+44.86-Heading(Site);
}

// Both scenes use the time of the current view or archived exposure.
// Never advance a spinner on the render clock, including after a seek.
double SweepYaw(const wf::Camera& C,double Rate)
{
    return -FMath::Fmod(FMath::RadiansToDegrees(C.data["t"].n()*Rate),360.);
}

void FixedDetails(FFlightWorld& W,const wf::Camera& C,const wf::J& Scene,FRandomStream& Dice)
{
    const FBackdrop Art{W,FVector::ZeroVector};
    const auto Key=Scene["scene"].s();
    const auto Rows=Scene["objects"].items();
    if(Key=="RADARS" && C.site==0)
    {
        // The placement vectors are east/south in the feed. The second
        // tarp is a separate cover and the launchers share their pad.
        const auto Variant=Scene["variant"].s();
        for(int Side=0;Side<2;++Side)
        {
            const int I=Rows.Num()==4?Side*2:Side;
            if(!Rows.IsValidIndex(I)) continue;
            auto P=Loc(Rows[I],C.site);
            if(Rows[I]["kind"].s()=="tel" && Rows.IsValidIndex(I+1))
                P=(P+Loc(Rows[I+1],C.site))*.5;
            W.Box(P+FVector(0,0,.08),{66,66,.26},Surface(0x9f9986));
            if(Variant!="benign") W.Earthwork(P);
            if(Rows[I]["kind"].s()=="radar")
            {
                // The native pad top is .21 m. Lower the source half-metre
                // base by .29 m to sit the feet and wheels on this surface.
                W.LoadModel(TEXT("radarsite"),P+FVector(0,0,-.29),StationYaw(C.site));
                W.LoadModel(TEXT("reef_generator"),P+FVector(53,12,.01),90,.7);
                Strip(Art,{P.X+6,P.Y+4},{P.X+54,P.Y+4},.94,.18,.12,0x555043);
                W.LoadModel(TEXT("delivery_tarp"),P+FVector(25,-16,.24),-24,.94);
            }
            if(Rows[I]["kind"].s()=="dome")
                W.LoadModel(TEXT("reef_dome"),P+FVector(0,0,.21),0,.54);
            if(Rows[I]["kind"].s()=="plant")
            {
                W.LoadModel(TEXT("workshop_long"),P+FVector(-10,0,.21),90,.63);
                for(int J=-2;J<=2;++J) W.LoadModel(TEXT("farm_tank"),P+FVector(14,10.*J,.22),0,.45);
            }
        }
    }
    if(Key=="FIGHTERS" && C.site==0 && Scene["variant"].s()=="true")
    {
        const FVector Centre=C.key=="RADARS"?FVector(-1795,-149.24,0):FVector(28.35,-28.22,0);
        for(int J=0;J<8;++J)
        {
            const auto Stand=Centre+FVector(-150.+(J%4)*100,40.-(J/4)*80,.117);
            W.LoadModel(TEXT("delivery_tarp"),Stand+FVector(-22,-6,0),82,.92);
            for(int S:{-1,1})
            {
                StandDolly(Art,Stand+FVector(14.,9.*S,0.));
            }
        }
    }
    for(auto& O:Rows)
    {
        const auto Kind=O["kind"].s();
        const auto P=Loc(O,C.site);
        if(Kind=="ssbn" && O["dock"].b()) {
            DryDock(W,P,O["heading"].n()-Heading(C.site));
        } else if(Kind=="van") {
            W.LoadModel(TEXT("delivery_box"),P+FVector(0,0,.1),-70);
            W.Cylinder(P+FVector(1.,0,4.),.36,1.8,Surface(0x606465));
            W.Sphere(P+FVector(1.,0.,5.),{4,4,.94},Surface(0xd9d5c0));
        } else if(Kind=="tarp") {
            W.Box(P+FVector(0,0,2.),{40,39,4.1},Surface(0x75745a));
            W.Sphere(P+FVector(0,0,3.85),{44,43,3.4},Surface(0x74704e));
        } else if(Kind=="tel") {
            W.LoadModel(TEXT("reef_launcher"),P+FVector(0,0,.21),
                StationYaw(C.site)-FMath::RadiansToDegrees(.5));
        } else if(Kind=="truck" || Kind=="bus" || Kind=="vehicle" || Kind=="mines") {
            Park(W,P,O,Dice);
        } else if(Kind=="fill") {
            // Dredged material enters from the west. Separate fans of wet
            // aggregate taper into the lagoon on either side of the berm.
            W.Landform(P+FVector(-21,4,-3.3),{310.,162.,13.6},Surface(0xb1a487),18);
            W.Landform(P+FVector(-113,34,-3.6),{205.,93.,11.2},Surface(0xa59a80),-38);
            W.Landform(P+FVector(92,62,-3.8),{163.,122.,11.7},Surface(0xb3aa93),-9);
            W.Landform(P+FVector(88,-35,-3.7),{166.,72.,9.9},Surface(0xa99980),-49);
            FRandomStream Spill(656032);
            for(int I=0;I<23;++I) {
                const double A=I*2.39996;
                const FVector Offset(119*cos(A)-14.,64*sin(A)+19.*cos(A),-3.4);
                W.Landform(P+Offset,{Spill.FRandRange(53,139),Spill.FRandRange(29,71),Spill.FRandRange(4.4,10.6)},
                    Surface(I%3==1?0x99876c:0xb2a286),Spill.FRandRange(-26,36));
            }
            // The three floating pipes terminate at the same spoil platform.
            W.Box(P+FVector(-116,1,1.8),{31,18,2.9},Surface(0x897c65),15);
            W.LoadModel(TEXT("reef_pump"),P+FVector(-116,1,3.26),16,.62);
            for(int I=0;I<4;++I) W.LoadModel(TEXT("freight_20"),P+FVector(-107.+I*6.8,-.5+1.7*I,3.34),14,.9);
        } else if(Kind=="dredger") {
            // A MILITIA lens can steer across the shoal onto this work.
            // Follow the translated fill, including when CCD adds boats
            // before the dredgers in the scene's object list.
            const auto* Fill=Rows.FindByPredicate([](const wf::J& Row){ return Row["kind"].s()=="fill"; });
            if(!Fill) continue;
            const FVector Outlet=Loc(*Fill,C.site)+FVector(-127.,1.,0.);
            FVector2D From(P.X,P.Y);
            for(int K=1;K<=32;++K)
            {
                const double Alpha=K/32.;
                FVector2D To(FMath::Lerp(P.X,Outlet.X,Alpha),FMath::Lerp(P.Y,Outlet.Y,Alpha)+
                    59.*FMath::Sin(UE_PI*Alpha));
                Strip(Art,From,To,1.68,-2.38,1.0,0x49473d);
                if(K%2==1) W.Sphere({To.X,To.Y,-1.76},{5.7,3.1,1.7},Surface(0xc49138));
                From=To;
            }
        }
    }
}

// One hull-local mesh. The centreline of each transverse wave remains
// measurable as the crests heave and the shoulders spread into ripples.
// Local +X is the bow. Use metres until the mesh boundary.
struct FShipWake
{
    struct FSample
    {
        FVector2D Point;
        double HalfWidth;
        double Froth;
    };

    FProcMeshSection Section;
    FRandomStream Random;
    const FLinearColor Deep=Surface(0x163441);
    const FLinearColor Aerated=Surface(0x598589);
    const FLinearColor Foam=Surface(0xdaebe8);

    double Range(double A,double B) { return A+(B-A)*Random.FRand(); }

    void Vertex(FVector2D P,double Height,double Value,double Ridge,
                FVector2D Motion,FVector2D Centre)
    {
        const float Air=FMath::Clamp(float(Value),0.f,1.f);
        FLinearColor Tint=Air<.43f ? FMath::Lerp(Deep,Aerated,Air/.43f)
                                  : FMath::Lerp(Aerated,Foam,(Air-.43f)/.57f);
        Tint.A=.34f+.39f*Air;
        auto& V=Section.ProcVertexBuffer.AddDefaulted_GetRef();
        V.Position=FVector(P.X,P.Y,Height)*100.;
        V.Color=Tint.ToFColor(false);
        // A negative ridge is a transverse crest. Its centre stays
        // coherent while the unsteady bubbles on either side drift aft.
        V.UV0=FVector2D(Ridge,Air);
        V.UV1=P;
        // All three vertices at a station move together sideways. This
        // keeps the ribbon continuous even at the frayed ends of the wake.
        V.UV2=Motion;
        V.UV3=Centre;
        Section.SectionLocalBox+=V.Position;
    }

    // A raised breaking ridge and two independently torn, darker skirts.
    // Sample paths run aft or to starboard, so both have the same winding.
    template<class T>
    void Ribbon(int32 Steps,bool Transverse,double Lift,T Sample)
    {
        const FVector2D Across=Transverse ? FVector2D(1.,0.) : FVector2D(0.,1.);
        for(int32 I=0;I<=Steps;++I)
        {
            const auto S=Sample(double(I)/Steps);
            const double Width=FMath::Max(.003,S.HalfWidth);
            const double Bright=S.Froth*(Transverse?Range(.92,1.12):Range(.86,1.13));
            const double Edge=.053+Range(.001,.014);
            const uint32 K=Section.ProcVertexBuffer.Num();
            // At the propellers and bow, pin the wash to the waterline.
            // At transverse crests pin the measured centreline in plan.
            const double Free=Transverse ? FMath::SmoothStep(0.,4.,FMath::Abs(S.Point.Y))
                                         : FMath::SmoothStep(0.,.13,double(I)/Steps);
            const double Swing=Free*FMath::Min(1.18,.32*Width);
            const FVector2D Motion(Transverse?-Swing:Swing,Lift);
            Vertex(S.Point-Across*(Width*Range(.53,1.21)),Edge,Bright*Range(.08,.38),0.,Motion,S.Point);
            Vertex(S.Point,Edge+Lift*Range(.74,1.15),Bright,Transverse?-1.:1.,Motion,S.Point);
            Vertex(S.Point+Across*(Width*Range(.52,1.15)),Edge,Bright*Range(.11,.47),0.,Motion,S.Point);
            if(I)
                for(uint32 J=K;J<K+2;++J)
                    Section.ProcIndexBuffer.Append({J-3,J,J-2,J-2,J,J+1});
        }
    }

    FShipWake(uint32 Seed,double Length,double Beam,double Kn,bool Towed)
        : Random(int32(Seed))
    {
        Section.ProcVertexBuffer.Reserve(5184);
        Section.ProcIndexBuffer.Reserve(19968);
        const double V=Kn*.514444;
        const double Wave=WatchWake::Wavelength(V);
        const double Power=FMath::Clamp(V/FMath::Sqrt(9.80665*Length)*3.7,.09,1.);
        const double WakeLength=Towed ? .68*Length : FMath::Clamp(V*(19.+Beam*.76),.26*Length,10.*Length);
        const double Stern=-.488*Length;
        const double Phase=Range(0.,2.*UE_PI);
        // Broken bow shoulders, narrow hull wash and the two diverging
        // wave trains. Several overlapping streaks taper out at different
        // distances. Their paths start inside the waterline of the bow.
        for(double Side:{-1.,1.})
        {
            for(int32 I=0;I<9;++I)
            {
                const bool Hull=I<2;
                const double Start=I==0 || I==2 ? 0. : Range(.02,.38);
                const double Span=Hull ? 1.-Start : Range(.26,.97)*(.54+.62*Power);
                const double Slope=Range(.24,.354);
                const double Offset=Range(-.065,.076);
                const double Surf=Range(0.,2.*UE_PI);
                Ribbon(Hull ? 42 : 27,false,.07+.14*Power,[&](double T)
                {
                    const double U=Start+Span*T;
                    const double Shoulder=FMath::Min(.52,2.15*U);
                    const double HullWidth=Towed ? .5*FMath::Sqrt(FMath::Max(0.,4.*U*(1.-U))) : Shoulder;
                    const double Out=Hull ? HullWidth*Beam : FMath::Max(Shoulder*Beam,U*Length*Slope);
                    const double Y=Out+Beam*(Offset+Range(-.017,.017)+.042*FMath::Sin(U*29.+Surf));
                    const double Fall=(1.-.92*T)*(1.-.54*T);
                    const double Radius=Beam*(Hull ? .134 : .178)*(.3+.7*Power)*(1.-T*T);
                    const double Spray=Hull ? .92 : .67+.25*FMath::Cos(U*45.+Surf);
                    return FSample{{Length*(.466-U),Side*Y},Radius,(.35+.59*Power)*Fall*Spray};
                });
            }
        }
        // Twin propeller boils unwind into a wider, less saturated slick.
        // Avoid a continuous white stripe. Outer filaments break away and
        // remain visible as the bubbles in the centre disperse.
        for(int32 I=0;I<38;++I)
        {
            const double Side=I%2 ? 1. : -1.;
            const bool Core=I<8;
            const double Start=Core ? 0. : Range(0.,.81);
            const double Span=Core ? Range(.49,1.04) : Range(.061,.34);
            const double Lane=Side*(Core ? Range(.04,.26) : Range(.16,.62));
            const double Bend=Range(0.,2.*UE_PI);
            const double Rise=Range(.018,.093)*(.44+Power);
            Ribbon(Core ? 51 : 13,false,Rise,[&](double T)
            {
                const double U=Start+Span*T;
                const double Drift=U*.11*FMath::Sin(9.*U+Phase);
                const double Eddy=.081*FMath::Sin(36.*U+Bend)+.042*FMath::Cos(77.*U+Bend);
                const double Y=Beam*(Lane*(.73+1.21*U)+Drift+Eddy+Range(-.019,.019));
                const double Fall=(1.-.77*U)*(1.-.49*U);
                const double Radius=Beam*(Core ? .39 : .218)*(.37+.63*Power)*(1.-T*T);
                const double Intensity=(Towed ? .29 : .39+.56*Power)*Fall*(Core ? .98 : .62);
                return FSample{{Stern-U*WakeLength,Y},Radius,Intensity};
            });
        }
        // The original exercise measures 2πv²/g on the centreline. The
        // parabolic shoulders are swept back into the diverging waves.
        for(int32 I=0;I<8;++I)
        {
            const double Aft=(.42+I)*Wave;
            const double Extent=FMath::Min(.82*Beam+.185*Aft,Beam*1.62+Wave*.21)*Range(.81,1.12);
            const double Strength=(.36+.40*Power)*FMath::Exp(-.316*I);
            const double Width=FMath::Min(.121*Wave,.366*Beam);
            const double Gust=Phase+I*2.39;
            const double Skew=.13*FMath::Sin(Gust);
            // Keep the low-speed crests just above the propeller wash.
            Ribbon(40,true,.064+.16*Power,[&](double T)
            {
                const double S=2.*T-1., Edge=FMath::Abs(S);
                // Sweep the outboard lips aft, a little more steeply on
                // the lee side. Both the offset and its derivative vanish
                // at the measured centreline, even during a speed change.
                const double Curl=FMath::Min(.46*Wave,.61*Extent)*S*S*(1.24-.24*Edge+Skew*S);
                // Break each shoulder into isolated spilling sections.
                // Thin and dim the gaps together to avoid a continuous
                // line across both propeller trails as the waves decay.
                const double Churn=.61*FMath::Cos(13.*S+Gust)+.39*FMath::Sin(29.*S-Gust);
                const double Erode=FMath::SmoothStep(.045,.47,Edge*(1.+.092*I));
                const double Froth=1.-Erode*(1.-FMath::SmoothStep(-.21,.51,Churn));
                const double X=Stern-Aft-Curl+Edge*Width*(.39*Churn+Range(-.19,.19));
                return FSample{{X,S*Extent*(1.+Skew*S)},Width*(1.-S*S)*(.035+.965*Froth),
                    Strength*(1.-Edge*.72)*Froth};
            });
        }
        // M_Wake displaces vertices by up to 118 cm in plan and 11 cm in
        // height. Keep moving tips in the culling bounds as the view pans.
        Section.SectionLocalBox=Section.SectionLocalBox.ExpandBy(FVector(122.,122.,12.));
    }
};

#include "Localities/DragonArt.inl"
#include "Localities/ReefAircraft.inl"

// The watch may replace an estimate without rebuilding the 3D backdrop.
// Store movable components separately and update poses from the same reads
// used by the shutter. Reuse a component only for this actor and model.
struct FContact
{
    FDragonRig Dragon;
    FReefAircraft Drone;
    FCabinLights Panes;
    TWeakObjectPtr<UProceduralMeshComponent> Antenna, Tow;
    FString Model;
    TWeakObjectPtr<UProceduralMeshComponent> Body;
    TWeakObjectPtr<UProceduralMeshComponent> Crests;
    TWeakObjectPtr<UMaterialInstanceDynamic> Froth;
    double WakeSpeed=0.;
    FVector WakeScale=FVector::OneVector;
    WatchWake::Current WakeCurrent;
    uint64 Seen=0;
    void Release()
    {
        if(auto* Mesh=Body.Get())
        {
            TArray<USceneComponent*> Parts;
            Mesh->GetChildrenComponents(true,Parts);
            for(auto* Part:Parts) Part->DestroyComponent();
            Mesh->DestroyComponent();
        }
        Dragon=FDragonRig{};
        Drone=FReefAircraft{};
        Panes=FCabinLights{};
        Antenna.Reset(); Tow.Reset();
        Body.Reset(); Crests.Reset(); Froth.Reset(); WakeSpeed=0.;
    }
};
struct FContactLayer
{
    TWeakObjectPtr<AActor> Root;
    TMap<FString,FContact> Objects;
    TWeakPtr<FJsonValue> LastRead;
    uint64 Serial=0;
    bool BankReady=false;
};
TArray<FContactLayer> Layers;

#include "Localities/HarbourMask.inl"
#include "Localities/CounterSmoke.inl"

void Place(FContactLayer& Layer,const wf::Camera& C,const wf::J& O,const FString& ID,
           int Index,const std::string& Key,const std::string& Variant,double TowKn=0.,int WakeSteps=0)
{
    const auto Kind=O["kind"].s();
    FVector P=Loc(O,C.site);
    FString Model;
    double Length=O["L"].n(),Kn=O["wakeKn"].n(O["kn"].n());
    const double Azimuth=O["heading"].n()-Heading(C.site);
    FRotator Rotation(0,Azimuth,0);
    FVector Scale=FVector::OneVector;
    double Elevation=-2;
    if(Kind=="fighter" || Kind=="uav" || (Kind=="decoy" && Key=="FIGHTERS"))
    {
        Elevation=.136+O["alt"].n();
        if(Kind=="uav")
        {
            Model=TEXT("reef_uav_body");
            FReefAircraft::Pose(O,Rotation,Elevation);
        }
        else if(Kind=="decoy") Model=(Index==2 || Index==5)?TEXT("reef_decoy_flat"):TEXT("reef_decoy");
        else Model=FDragonRig::Pose(O,Rotation,Elevation)?TEXT("dragon_body"):TEXT("dragon");
    }
    else if(Kind=="radar")
    {
        Elevation=.21+3.4; Model=TEXT("radarhead");
        Rotation.Yaw=StationYaw(C.site)-O["heading"].n()+SweepYaw(C,.6);
    }
    else if(Kind=="platform")
    {
        // Authored on the waterline, with the deck's X axis facing east.
        Model=TEXT("offshore_deck");
        Rotation.Yaw=90.-Heading(C.site);
    }
    else if(Kind=="ssbn") Model=O["dock"].b()?TEXT("ssbn_dock"):TEXT("ssbn");
    else if(Kind=="ssn") Model=TEXT("ssn");
    else if(Kind=="submarine") { Model=TEXT("submarine"); Length=75.; }
    else if(Kind=="cruiser") { Model=TEXT("destroyer055_helo"); Length=180.; }
    else if(Kind=="frigate") { Model=O["helicopter"].b()?TEXT("destroyer054_helo"):TEXT("destroyer054"); Length=134.; }
    else if(Kind=="destroyer") { Model=O["helicopter"].b()?TEXT("destroyer_helo"):TEXT("destroyer"); Length=157.; }
    else if(Kind=="cover" || (Key=="SORTIE" && Kind=="decoy"))
    {
        // Concealment is visual only. A vacated berth has a low pontoon,
        // not a shortened copy of the amphibious ship that just sailed.
        if(C.mode!=wf::Mode::EO && C.mode!=wf::Mode::IR) return;
        Model=Kind=="cover"?TEXT("yulin_vault"):TEXT("yulin_float");
        Kn=0.;
    }
    else if(Kind=="lhd")
    {
        Model=Key=="SORTIE" && Variant=="benign"?TEXT("amphib_storm"):TEXT("amphib");
        Length=237.;
    }
    else if(Kind=="trawler")
    {
        // Two groups of one support ship, one tanker and five trawlers.
        const int32 Slot=Index%7;
        const int32 Pattern=Key=="SAG"?(Slot<5?Slot-2:Slot-4):Index;
        const int32 Tint=FMath::Abs(int32(O["tint"].n(Pattern)))%3;
        Model=(O["cargo"].b()?FString(TEXT("trawler_cargo")):FString(TEXT("trawler")))+FString::FromInt(Tint);
    }
    else if(Kind=="workboat") { Model=Key=="BARRIER" && Variant=="different"?TEXT("workboat_spheres"):TEXT("workboat"); Length=18.; }
    else if(Kind=="fac") { Model=TEXT("fac"); Length=43.; }
    else if(Kind=="missileboat") { Model=TEXT("missileboat"); Length=43.; }
    else if(Kind=="dredger") { Model=TEXT("dredger"); Length=120.; }
    else if(Kind=="wreck") { Model=TEXT("wreck"); Rotation.Pitch=FMath::RadiansToDegrees(.16); Elevation=-.6; }
    else if(Kind=="bulk")
    {
        // The original shipyard varies the number and spacing of holds.
        Model=Length==190.?TEXT("bulk190"):Length==200.?TEXT("bulk200"):
            Length==225.?TEXT("bulk225"):TEXT("bulk");
        if(Model==TEXT("bulk") && Length>0.) Scale.X=Length/210.;
    }
    else if(Kind=="fishing") Model=FishingHull(O,Index,Key=="MILITIA");
    else if(Kind=="pen") {Model=TEXT("netpen"); Length=28.; Kn=3.;}
    else if(Kind=="pontoon") {Model=TEXT("pontoon"); Rotation.Yaw=21.;}
    else if(Kind=="tanker" || Kind=="replenishment" || Kind=="survey" || Kind=="roro" ||
            Kind=="hospital" || Kind=="minelayer" || Kind=="auxiliary" || Kind=="cable" ||
            Kind=="heavylift" || Kind=="barge" || Kind=="cranebarge" || Kind=="tender" || Kind=="tug")
    {
        Model=UTF8_TO_TCHAR(Kind.c_str());
        if(Length<=0.) Length=Kind=="tug"?32.:Kind=="cable"?139.:Kind=="tender"?153.:178.;
    }
    else return; // Fixed objects have already been prepared once in FixedDetails.
    if(TowKn>0. && (Kind=="pen" || Kind=="workboat")) Kn=TowKn;
    const double East=O["x"].n()-C.data["panX"].n(), South=O["z"].n()-C.data["panZ"].n();
    if(East*East+South*South>FMath::Square(FMath::Max(C.span*1.1+850.,5200.))) return;
    P.Z=Elevation;
    auto* Root=Layer.Root.Get();
    if(!Root) return;
    auto& Contact=Layer.Objects.FindOrAdd(ID);
    Contact.Seen=Layer.Serial;
    if(Contact.Model!=Model || !Contact.Body.IsValid())
    {
        Contact.Release();
        Contact.Model=Model;
        Contact.Body=WatchArt::Spawn(Root,Root->GetRootComponent(),Model,P,Rotation,Scale);
    }
    if(auto* Body=Contact.Body.Get())
    {
        // Only the two dry-dock models include the full submerged hull.
        if(Model==TEXT("ssbn_dock"))
            if(const auto* Hull=Body->GetProcMeshSection(0))
                P.Z=KeelTop-FMath::Min(0.,Hull->SectionLocalBox.Min.Z*.01);
        const FTransform Transform(Rotation,P*100.,Scale);
        if(!Body->GetRelativeTransform().Equals(Transform)) Body->SetRelativeTransform(Transform);
        if(Elevation==-2. || Kind=="wreck") Contact.Panes.Update(Body,C);
        if(Model==TEXT("dragon_body")) Contact.Dragon.Animate(Body,O);
        if(Model==TEXT("reef_uav_body")) Contact.Drone.Animate(Body,O);
        // The ten cages, two deck leads and their tenders turn together.
        // The original marine-lines spans are local to the first cage.
        if(TowKn>0. && Index==0 && Kind=="pen" && !Contact.Tow.IsValid())
        {
            Contact.Tow=WatchArt::Spawn(Root,Body,TEXT("netpen_tow"),FVector::ZeroVector);
            if(Contact.Tow.IsValid()) Contact.Tow->SetCastShadow(false);
        }
        if(Model==TEXT("offshore_deck"))
        {
            if(!Contact.Antenna.IsValid())
                Contact.Antenna=WatchArt::Spawn(Root,Body,TEXT("offshore_antenna"),{12.,10.,42.2});
            if(auto* Head=Contact.Antenna.Get())
                Head->SetRelativeRotation(FRotator(0.,SweepYaw(C,.5),0.));
        }
        // Rebuild a ribbon mesh only at the authored speed increments.
        // The original contact still supplies its exact pose, time and speed.
        Kn=WatchWake::DrawSpeed(Kn,WakeSteps);
        const bool UnderWay=Kn>.8 && Elevation==-2. && (Length>12. || Kind=="trawler" || Kind=="fishing");
        if(UnderWay && (!Contact.Crests.IsValid() || Kn!=Contact.WakeSpeed || !Scale.Equals(Contact.WakeScale)))
        {
            // Scale the actual hull before computing the wake. Cancelling
            // inherited scale keeps the observed wavelength in world metres
            // even for the resized freighters, fishing boats and submarines.
            const auto* Hull=Body->GetProcMeshSection(0);
            if(!Hull) return;
            const FVector Bounds=Hull->SectionLocalBox.GetSize()*Scale*.01;
            const uint32 Seed=GetTypeHash(ID);
            const FShipWake Water(Seed,Bounds.X,Bounds.Y,Kn,Kind=="pen");
            Contact.WakeCurrent=WatchWake::Flow(Bounds.X,Seed,Kind=="pen");
            auto* Wake=Contact.Crests.Get();
            if(!Wake)
            {
                Wake=NewObject<UProceduralMeshComponent>(Root);
                Root->AddInstanceComponent(Wake);
                Wake->SetMobility(EComponentMobility::Movable);
                Wake->SetupAttachment(Body);
                Wake->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Wake->SetCanEverAffectNavigation(false);
                Wake->SetCastShadow(false);
                static TWeakObjectPtr<UMaterialInterface> Base;
                if(!Base.IsValid())
                {
                    Base=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Wake.M_Wake"));
                    // A first-look capture may occur before an asynchronously
                    // compiled Metal material is usable. Wait once on load.
                    if(Base.IsValid()) Base->EnsureIsComplete();
                }
                if(Base.IsValid()) Contact.Froth=UMaterialInstanceDynamic::Create(Base.Get(),Wake);
                if(Contact.Froth.IsValid()) Wake->SetMaterial(0,Contact.Froth.Get());
                else Wake->SetMaterial(0,Body->GetMaterial(0));
                Contact.Crests=Wake;
            }
            Wake->SetRelativeScale3D(Scale.Reciprocal());
            Wake->SetProcMeshSection(0,Water.Section);
            if(!Wake->IsRegistered()) Wake->RegisterComponent();
            Contact.WakeSpeed=Kn;
            Contact.WakeScale=Scale;
        }
        if(auto* Wake=Contact.Crests.Get()) Wake->SetVisibility(UnderWay);
        if(UnderWay && Contact.Froth.IsValid())
        {
            // Advect the bubbles using the exercise clock, including pause,
            // rewind and replay. This also works in a vessel-centred view.
            // Keep sub-metre precision throughout a full watch on Metal.
            // The shader's noise bands each repeat after exactly 256 m.
            const double Phase=WatchWake::Travel(C.data["t"].n());
            Contact.Froth->SetScalarParameterValue(TEXT("WashTravel"),float(Phase));
            Contact.Froth->SetScalarParameterValue(TEXT("WashCurrent"),float(Contact.WakeCurrent.At(C.data["t"].n())));
        }
    }
}
}

void ReviewCoast(FFlightWorld& W,int Tile)
{
    if(!W.Root() || Tile<0 || Tile>5) return;
    wf::Camera C{};
    C.site=Tile==5?1:Tile;
    if(Tile==5) C.key="SUBS";
    FRandomStream Dice(3780+C.site);
    FieldsOfView(W,C,Dice,C.data,true);
}

void Populate(FFlightWorld& W,const wf::Camera& C)
{
    if(!W.Root()) return;
    FRandomStream Dice(3780+C.site);
    const auto Fixed=FixedScene(C);
    FieldsOfView(W,C,Dice,Fixed);
    FixedDetails(W,C,Fixed,Dice);
    for(auto& Neighbour:C.data["neighbors"].items())
        if((C.site==0 && (Neighbour["scene"].s()=="RADARS" || Neighbour["scene"].s()=="FIGHTERS")) ||
           (C.key=="BARRIER" && Neighbour["scene"].s()=="BARRIER"))
            FixedDetails(W,C,Neighbour,Dice);
    Layers.RemoveAll([&](const auto& Entry){ return !Entry.Root.IsValid() || Entry.Root.Get()==W.Root(); });
    auto& Layer=Layers.AddDefaulted_GetRef();
    Layer.Root=W.Root();
    UE_LOG(LogTemp,Display,TEXT("Watchfloor scene %s, %d objects, %d nearby vessels"),
           *C.data["scene"].str(), C.data["objects"].count(), C.data["traffic"].count());
}

void Animate(FFlightWorld& W,const wf::Camera& C,bool ShowSmoke)
{
    auto* Layer=Layers.FindByPredicate([&](const auto& L){return L.Root.Get()==W.Root();});
    if(!Layer || !Layer->Root.IsValid()) return;
    if(!Layer->BankReady && HasChannelShore(C))
        Layer->BankReady=BashiArt(W,C);
    if(Layer->LastRead.Pin()==C.data.value) return;
    Layer->LastRead=C.data.value;
    ++Layer->Serial;
    const auto Read=[&](const wf::J& Group)
    {
        const auto Prefix=Group["pir"].str()+TEXT("/");
        const auto Key=Group["scene"].s(),Variant=Group["variant"].s();
        // Wake speeds from scenes-sea.js, independent of the exercise track.
        const bool PenTow=Key=="BARRIER" && Variant=="benign" && Group["objects"].count()==12;
        const double TowKn=PenTow?(Group["part"].s()=="moving"?3.:4.):0.;
        const int WakeSteps=PenTow?0:WatchWake::Steps(Key,Group["part"].s());
        int Index=0;
        for(const auto& O:Group["objects"].items())
        {
            const FString ID=Prefix+FString::FromInt(Index);
            Place(*Layer,C,O,ID,Index,Key,Variant,TowKn,WakeSteps);
            if(O["covered"].b()) BerthMasks(*Layer,C,Group,O,ID,Index==0);
            ++Index;
        }
    };
    if(ShowSmoke) UpdateSmoke(*Layer,C);
    Read(C.data);
    for(const auto& Other:C.data["neighbors"].items()) Read(Other);
    for(const auto& O:C.data["traffic"].items()) Place(*Layer,C,O,TEXT("traffic/")+O["id"].str(),0,"traffic","");
    for(const auto& O:C.data["redShips"].items()) Place(*Layer,C,O,TEXT("patrol/")+O["id"].str(),0,"traffic","");
    for(auto It=Layer->Objects.CreateIterator();It;++It)
    {
        auto& Contact=It.Value();
        if(Contact.Seen==Layer->Serial) continue;
        Contact.Release();
        It.RemoveCurrent();
    }
}
}

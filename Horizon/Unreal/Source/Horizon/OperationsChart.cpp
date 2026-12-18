#include "OperationsChart.h"
#include "Simulation/ReefWatch.h"
#include "CanvasItem.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Fonts/CompositeFont.h"
#include "Fonts/SlateFontInfo.h"
#include "GameFramework/HUD.h"
#include "Misc/Paths.h"

namespace HorizonChartPrivate
{
using Point = FVector2D;
using Color = FLinearColor;

static Color Ink(uint32 Hex)
{
    return Color::FromSRGBColor(FColor((Hex >> 16) & 255, (Hex >> 8) & 255, Hex & 255));
}

// Reference plate 106–124 E, 4–16 N. Coastlines and shelf contours are illustrative.
struct Plate
{
    AHUD& Hud;
    UCanvas& Canvas;
    float Left, Top, W, H, Scale;

    Point Screen(Point P) const { return {Left + P.X * W / 900., Top + P.Y * H / 600.}; }

    void Rect(double X, double Y, double Width, double Height, Color C) const
    {
        const Point P = Screen({X,Y});
        Hud.DrawRect(C,P.X,P.Y,Width*W/900.,Height*H/600.);
    }

    void Line(Point A, Point B, Color C, float Weight = 1.f) const
    {
        A = Screen(A);
        B = Screen(B);
        Hud.DrawLine(A.X,A.Y,B.X,B.Y,C,FMath::Max(.7f,Scale*Weight));
    }

    void Label(double X, double Y, const FString& Text, Color C, float Size, bool Mono = false) const
    {
        static const auto Sans = MakeShared<FCompositeFont>(FName(TEXT("Regular")),
            FPaths::EngineContentDir()/TEXT("Slate/Fonts/Roboto-Medium.ttf"),
            EFontHinting::Default,EFontLoadingPolicy::LazyLoad);
        static const auto Fixed = MakeShared<FCompositeFont>(FName(TEXT("Regular")),
            FPaths::EngineContentDir()/TEXT("Slate/Fonts/DroidSansMono.ttf"),
            EFontHinting::Default,EFontLoadingPolicy::LazyLoad);
        FSlateFontInfo Font(Mono ? Fixed : Sans, FMath::Max(6.f,Size*Scale));
        FCanvasTextItem Item(Screen({X,Y}),FText::FromString(Text),Font,C);
        Item.Font=GEngine->GetMediumFont();
        Canvas.DrawItem(Item);
    }

    void Ring(Point Center, double Radius, Color C, int Steps=48) const
    {
        Point Previous = Center + Point(Radius,0);
        for (int i=1; i<=Steps; ++i)
        {
            double T = 2.0 * UE_DOUBLE_PI * i / Steps;
            Point Next = Center + Point(FMath::Cos(T),FMath::Sin(T))*Radius;
            Line(Previous,Next,C);
            Previous = Next;
        }
    }

    // Triangulate concave islands once per chart using winding-aware ear clipping.
    void Land(TArray<Point> Points) const
    {
        TArray<FCanvasUVTri> Faces;
        const Color Fill = Ink(0x244253);
        double Area = 0;
        for (int i=0; i<Points.Num(); ++i)
            Area += Point::CrossProduct(Points[i],Points[(i+1)%Points.Num()]);
        auto Side = [Area](Point A, Point B, Point C) {
            return Point::CrossProduct(B-A,C-A) * (Area>0 ? 1. : -1.);
        };
        TArray<Point> Loop = Points;
        while (Loop.Num() >= 3)
        {
            bool Found = false;
            int N = Loop.Num();
            for (int i=0; i<N; ++i)
            {
                Point A = Loop[(i+N-1)%N], B = Loop[i], C = Loop[(i+1)%N];
                if (Side(A,B,C)<=0) continue;
                bool Clear = true;
                for (Point P : Loop)
                {
                    if (P==A || P==B || P==C) continue;
                    if (Side(A,B,P)>=0 && Side(B,C,P)>=0 && Side(C,A,P)>=0)
                    {
                        Clear = false;
                        break;
                    }
                }
                if (!Clear) continue;
                FCanvasUVTri Face{};
                Face.V0_Pos = Screen(A);
                Face.V1_Pos = Screen(B);
                Face.V2_Pos = Screen(C);
                Face.V0_Color = Face.V1_Color = Face.V2_Color = Fill;
                Faces.Add(Face);
                Loop.RemoveAt(i);
                Found = true;
                break;
            }
            if (!Found) break;
        }
        Canvas.K2_DrawTriangle(nullptr,MoveTemp(Faces));
        for (int i=0; i<Points.Num(); ++i)
            Line(Points[i],Points[(i+1)%Points.Num()],Ink(0x416479),1.2f);
    }
};

static void Geography(const Plate& P)
{
    P.Rect(0,0,900,600,Ink(0x0E2433));
    // Parallel shelf lines, deliberately separated from the straight route.
    for (int k=0; k<5; ++k)
    {
        Point Prev;
        for (int i=0; i<=96; ++i)
        {
            double T = i/96.;
            double X = 258+31*k+30*FMath::Sin(T*7.4)-168*T*T+7*FMath::Sin(T*25+k*.3);
            Point Q(X,T*600);
            if (i) P.Line(Prev,Q,Ink(0x163344));
            Prev=Q;
        }
        for (int i=0; i<=108; ++i)
        {
            double T=i/108.;
            Point Q(648+40*k-320*T*T+13*FMath::Sin(24*T+k*.3),600*T);
            if (i) P.Line(Prev,Q,Ink(0x163344));
            Prev=Q;
        }
    }
    P.Land({{0,0},{112,0},{120,16},{139,38},{152,63},{156,85},{150,93},{163,104},
        {159,116},{169,139},{163,151},{166,169},{158,186},{155,206},{144,218},
        {131,226},{120,240},{99,249},{84,264},{67,261},{72,269},{52,277},{44,289},
        {24,296},{35,300},{23,315},{6,321},{0,341}});
    P.Land({{0,600},{0,565},{21,559},{39,565},{66,557},{85,544},{96,553},{124,550},
        {132,535},{151,547},{165,557},{191,564},{201,583},{211,600}});
    P.Land({{253,600},{295,580},{337,571},{356,551},{387,540},{410,512},{432,520},
        {450,493},{469,476},{486,449},{502,435},{506,453},{524,441},{521,461},
        {547,465},{558,479},{536,494},{575,493},{591,502},{558,517},{574,537},
        {546,535},{542,549},{520,561},{512,586},{527,600}});
    // Palawan, Calamian Islands, Mindoro and the western Philippine islands.
    P.Land({{556,412},{562,389},{579,371},{592,347},{609,336},{619,315},{632,305},
        {639,287},{652,291},{658,274},{669,263},{670,242},{681,231},{678,259},
        {685,263},{673,281},{665,300},{646,306},{641,320},{628,325},{620,337},
        {604,350},{598,368},{582,380},{576,394}});
    P.Land({{548,399},{548,382},{557,373},{557,389}});
    P.Land({{681,221},{687,206},{708,198},{714,208},{702,218}});
    P.Land({{715,211},{724,204},{730,215},{721,220}});
    P.Land({{720,157},{735,143},{758,140},{770,152},{760,168},{768,179},
        {749,199},{746,188},{736,180}});
    P.Land({{697,0},{703,24},{720,41},{719,66},{744,82},{738,68},{753,68},
        {750,87},{762,106},{782,115},{795,102},{800,122},{825,134},{840,158},
        {857,151},{872,178},{885,161},{900,166},{900,133},{879,137},{868,113},
        {849,121},{833,109},{814,98},{802,67},{811,48},{789,30},{783,0}});
    P.Land({{796,214},{814,227},{829,224},{842,249},{826,266},{802,261},
        {803,275},{787,283},{798,241}});
    P.Land({{810,292},{832,275},{856,271},{850,302},{833,319},{836,341},
        {817,350},{803,331},{818,313}});
    P.Land({{860,316},{867,288},{886,260},{877,299}});
    P.Land({{900,331},{878,343},{871,361},{856,367},{839,358},{830,379},
        {804,373},{794,393},{778,395},{769,428},{753,455},{769,455},
        {787,426},{811,415},{831,394},{852,416},{879,410},{894,448},{900,452}});
    P.Land({{739,467},{753,462},{762,475},{741,481}});
    for (Point At : TArray<Point>{{412,302},{437,278},{474,324},{395,371},{505,340},
        {468,395},{305,361},{394,334},{536,325},{410,391},{454,372},{359,286}})
    {
        P.Line(At-Point(3,-1),At+Point(3,-1),Ink(0x417781),1.5f);
        P.Line(At+Point(4,-1),At+Point(6,-3),Ink(0x417781));
    }
}

static void Grid(const Plate& P)
{
    const Color Muted = Ink(0x82A5B8);
    Color Rule = Ink(0x4A7187);
    Rule.A=.27f;
    for (int x=100; x<900; x+=100)
    {
        P.Line({double(x),0},{double(x),600},Rule);
        P.Label(x+5,8,FString::Printf(TEXT("%d°E"),106+x/50),Muted,8,true);
        for (int y=100; y<600; y+=100)
        {
            P.Line({x-3.,double(y)},{x+3.,double(y)},Ink(0x476679));
            P.Line({double(x),y-3.},{double(x),y+3.},Ink(0x476679));
        }
    }
    for (int y=100; y<600; y+=100)
    {
        P.Line({0,double(y)},{900,double(y)},Rule);
        P.Label(8,y+4,FString::Printf(TEXT("%d°N"),16-y/50),Muted,8,true);
    }
    P.Label(51,152,TEXT("VIETNAM"),Muted,10);
    P.Label(395,563,TEXT("B O R N E O"),Muted,10);
    P.Label(346,128,TEXT("S O U T H    C H I N A    S E A"),Muted,11);
    P.Label(651,387,TEXT("S U L U   S E A"),Muted,9);
    P.Label(270,413,TEXT("SPRATLY ISLANDS"),Muted,8,true);
    P.Label(628,356,TEXT("PALAWAN"),Muted,9,true);
    P.Label(845,19,TEXT("N"),Ink(0xABC3D3),10);
    P.Line({850,38},{850,76},Muted);
    P.Line({843,57},{850,38},Muted,2);
    P.Line({857,57},{850,38},Muted,2);
    P.Rect(25,559,84,3,Muted);
    P.Rect(67,559,42,3,Ink(0x416479));
    P.Label(25,567,TEXT("100 NM"),Muted,9,true);
}

// Positions on each schematic plate. The right-hand chevron denotes a route
// continuing beyond the chart, not an airfield at the map boundary.
struct Origin
{
    Point Marker;
    Point Caption;
    bool OffChart = false;
};

static Origin FlightOrigin(int Id, bool North)
{
    switch (Id)
    {
    case 0: // Antonio Bautista
        return North ? Origin{{638,513},{380,508}} : Origin{{638,313},{656,219}};
    case 1: case 2: case 5: // Basa
        return North ? Origin{{720,256},{650,291}} : Origin{{735,54},{690,109}};
    case 3: case 4: // Philippine Sea holding area
        return North ? Origin{{845,175},{650,211}} : Origin{{848,232},{650,278}};
    default: // Andersen, east of both plates
        return North ? Origin{{882,335},{650,374},true} : Origin{{882,135},{650,180},true};
    }
}

static void Mission(const Plate& P, const Reef::Watch& Watch)
{
    const Color SiteColor = Ink(0xFFB85F), Route = Ink(0x87DFD0);
    const Color Light = Ink(0xD4E6EC), Soft = Ink(0xABC3D3), Panel = Ink(0x07131D);
    const bool North=Watch.North();
    const Point Site=North ? Point(198,76) : Point(344.5,322.5);
    const auto& S = Watch.View();
    const bool Assigned = S.aircraft >= 0 && S.aircraft < static_cast<int>(Reef::Fleet.size());
    const int Id = Assigned ? S.aircraft : (North ? 3 : 0);
    const auto& Aircraft = Reef::Fleet[Id];
    const int Transit = Assigned ? Watch.TransitSeconds() : Aircraft.transit;
    const Origin From = FlightOrigin(Id,North);
    const Point Base = From.Marker;
    const bool Active = S.now<Reef::Watch::Day;
    const bool Pass = Watch.Available(Reef::Sensor::SAR);
    if (Pass)
    {
        P.Line(Site+Point(-.31*(600-Site.Y),600-Site.Y),Site+Point(.31*Site.Y,-Site.Y),Ink(0x40738B),1.5f);
        P.Ring(Site,48,Ink(0x6697AB));
    }
    for (int i=0; i<25; ++i)
        P.Line(Base+(Site-Base)*(i/25.),Base+(Site-Base)*((i+.55)/25.),Route,1.5f);

    const bool Inbound = S.phase==Reef::Phase::Returning;
    const bool Holding = S.phase==Reef::Phase::Station;
    if (Active && (Holding || Inbound || S.phase==Reef::Phase::Transit))
    {
        const double Left = FMath::Clamp(double(S.phaseEnd-S.now)/FMath::Max(1,Transit),0.,1.);
        const double Fraction = Holding ? 1. : (Inbound ? Left : 1.-Left);
        Point A = Base+(Site-Base)*Fraction;
        if (Holding)
        {
            const double Angle = S.now*UE_DOUBLE_PI/600.;
            A += Point(26*FMath::Cos(Angle),26*FMath::Sin(Angle));
            P.Ring(Site,26,Ink(0x437B7A));
        }
        else P.Line(Inbound ? Site : Base,A,Route,2);
        Point D = Holding ? Point(Site.Y-A.Y,A.X-Site.X).GetSafeNormal() :
            (Inbound ? Base-Site : Site-Base).GetSafeNormal();
        Point Across(-D.Y,D.X);
        P.Line(A-D*9,A+D*10,Panel,6);
        P.Line(A-D*8,A+D*9,Route,3);
        for (double Sign : {-1.,1.})
        {
            P.Line(A+D*2,A-D*2+Across*(Sign*11),Route,2.5f);
            P.Line(A-D*6,A-D*8+Across*(Sign*4),Route,2);
        }
    }
    P.Ring(Site,13,SiteColor);
    P.Rect(Site.X-3,Site.Y-3,6,6,SiteColor);
    if (North)
    {
        P.Line({164,76},{185,76},SiteColor);
        P.Rect(24,45,140,49,Panel);
        P.Label(36,52,TEXT("YULIN"),SiteColor,12);
        P.Label(36,73,TEXT("HAINAN  /  PIERS"),Soft,8,true);
    }
    else
    {
        P.Line({335,313},{295,273},SiteColor);
        P.Line({295,273},{222,273},SiteColor);
        P.Rect(222,227,153,45,Panel);
        P.Label(232,232,TEXT("FIERY CROSS REEF"),SiteColor,11);
        P.Label(232,252,TEXT("09°33'N  112°53'E"),Soft,8,true);
    }

    const double X = From.Caption.X, Y = From.Caption.Y;
    const double Width = 199., Height = 66.;
    const Point Anchor(FMath::Clamp(Base.X,X+10.,X+Width-10.),Base.Y<Y ? Y : Y+Height);
    P.Line(Base,Anchor,Route);
    if (From.OffChart)
    {
        P.Line(Base-Point(6,7),Base+Point(3,0),Route,2);
        P.Line(Base+Point(3,0),Base-Point(6,-7),Route,2);
    }
    else
    {
        P.Rect(Base.X-5,Base.Y-5,10,10,Route);
        P.Rect(Base.X-3,Base.Y-3,6,6,Panel);
    }
    P.Rect(X,Y,Width,Height,Panel);
    P.Rect(X,Y,3,Height,Route);
    const FString BaseName = FString(UTF8_TO_TCHAR(Aircraft.base)).ToUpper();
    P.Label(X+11,Y+6,BaseName,Light,10);
    P.Label(X+11,Y+26,FString(UTF8_TO_TCHAR(Aircraft.name)),Route,10,true);
    P.Label(X+11,Y+45,FString::Printf(TEXT("TRANSIT  %02d:%02d"),
            Transit/3600,(Transit/60)%60),Soft,9,true);

    P.Rect(650,526,229,54,Panel);
    P.Rect(650,526,3,54,Pass ? Route : Soft);
    P.Label(665,534,Pass ? TEXT("SAR  /  ACCESS OPEN") : TEXT("SAR  /  NEXT ACCESS"),
            Pass ? Route : Soft,9,true);
    const int Time = Watch.NextPass() + (Pass ? 360 : 0);
    FString Readout = TEXT("No further passes");
    if (Time<Reef::Watch::Day)
        Readout = FString::Printf(TEXT("%s%02d%02dZ"),Pass ? TEXT("Until ") : TEXT(""),
            Time/3600,(Time/60)%60);
    P.Label(665,552,Readout,Light,12);
}
}

void DrawOperationsChart(AHUD& Hud, UCanvas* Board, float X, float Y, float Width,
                         float Height, const Reef::Watch& Watch)
{
    if (!Board || Width<=0 || Height<=0) return;
    const HorizonChartPrivate::Plate Chart{Hud,*Board,X,Y,Width,Height,
        FMath::Min(Width/900.f,Height/600.f)};
    if(Watch.North())
    {
        // The northern plate covers 106–124 E and 8–20 N.
        using namespace HorizonChartPrivate;
        Chart.Rect(0,0,900,600,Ink(0x0E2433));
        for(int I=0;I<6;++I)
        {
            Point Prev;
            for(int J=0;J<=70;++J)
            {
                double T=J/70.;
                Point Q(240.+I*24+FMath::Sin(8*T)*51+11*FMath::Cos(T*22)-151*T*T,T*600.);
                if(J) Chart.Line(Prev,Q,Ink(0x163344));
                Prev=Q;
            }
        }
        Chart.Land({{0,0},{33,0},{41,15},{17,39},{41,71},{29,104},{83,141},{99,185},
                    {143,213},{162,277},{142,326},{177,363},{157,417},{123,442},{80,473},{58,517},{0,547}});
        Chart.Land({{123,0},{207,0},{241,27},{231,54},{205,72},{198,76},{176,92},{144,66},{128,50},{117,18}});
        Chart.Land({{705,83},{749,72},{801,106},{789,164},{802,212},{761,260},{801,302},{872,333},{900,400},
                    {850,373},{827,334},{789,320},{754,291},{730,296},{731,249},{708,275},{682,244},
                    {688,206},{676,180},{691,118}});
        Chart.Land({{696,331},{733,358},{726,395},{696,378},{677,348}});
        Chart.Land({{679,423},{687,459},{635,521},{587,564},{553,598},{572,545},{612,511},{656,463}});
        Chart.Land({{771,423},{818,417},{841,449},{786,491},{756,451}});
        for(int I=100;I<900;I+=100)
        {
            Chart.Line({double(I),0},{double(I),600},Ink(0x264655));
            Chart.Label(I+5,9,FString::Printf(TEXT("%d°E"),106+I/50),Ink(0x82A5B8),8,true);
        }
        for(int I=100;I<600;I+=100)
        {
            Chart.Line({0,double(I)},{900,double(I)},Ink(0x264655));
            Chart.Label(8,I+5,FString::Printf(TEXT("%d°N"),20-I/50),Ink(0x82A5B8),8,true);
        }
        Chart.Label(246,352,TEXT("S O U T H   C H I N A   S E A"),Ink(0x82A5B8),11);
        Chart.Label(39,273,TEXT("VIETNAM"),Ink(0x82A5B8),10);
        Chart.Label(710,126,TEXT("LUZON"),Ink(0x82A5B8),10);
    }
    else
    {
        HorizonChartPrivate::Geography(Chart);
        HorizonChartPrivate::Grid(Chart);
    }
    HorizonChartPrivate::Mission(Chart,Watch);
}

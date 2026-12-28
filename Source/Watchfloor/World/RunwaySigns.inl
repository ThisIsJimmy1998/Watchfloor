#include <algorithm>
// Illustration of the distance and holding-position conventions in FAA
// AC 150/5340-18H. Locations follow the game's usable pavement and exits.
// Lettering uses filled geometric outlines, so both faces read in their own direction.
namespace WatchLandscape
{
struct FRunwaySigns
{
    FFieldGeometry& Mesh;
    FFieldGeometry* NightFaces=nullptr;
    int32 Glow=Paint;
    const FLinearColor Frame=Color(0x343937),Feet=Color(0x999990), Alloy=Color(0x747b7a);
    const FLinearColor Ink=Color(0x191e1e),Ivory=Color(0xf8f5e4);

    struct FPanel
    {
        FFieldGeometry& Mesh;
        FVector Face,Right;
        int32 Finish=Paint;
        void Rect(double X,double Y,double Width,double Height,FLinearColor Pigment,double Depth=.004)
        {
            const FVector Mid=Face+X*Right+Y*FVector::UpVector+Depth*FVector::CrossProduct(FVector::UpVector,Right);
            const FVector U=Right*(Width*.5),V=FVector::UpVector*(Height*.5);
            Mesh.Quad(Mid-U-V,Mid-U+V,Mid+U+V,Mid+U-V,Pigment,Finish,.53f);
        }
        // Draw filled contours, including the counters in 0, 6, 8, 9 and R.
        // A sign unit is the old stroke grid, keeping the same .5 m letter
        // height, optical axis, tracking and front/rear face separation.
        void Label(const FString& Text,double Height,FLinearColor Pigment)
        {
            const double Unit=Height/11.4;
            const FVector Front=FVector::CrossProduct(FVector::UpVector,Right);
            // Some curve tips are smaller than the generic cross product
            // normalization tolerance. All ink lies on the same known plane.
            auto Fill=[&](FVector A,FVector B,FVector C,FVector D)
            {
                const int32 Start=Mesh.Vertex(A,Front,Pigment,Finish,.45f);
                Mesh.Vertex(B,Front,Pigment,Finish,.45f);
                Mesh.Vertex(C,Front,Pigment,Finish,.45f);
                Mesh.Vertex(D,Front,Pigment,Finish,.45f);
                Mesh.Indices.Append({Start,Start+2,Start+1,Start,Start+3,Start+2});
            };
            for(int32 I=0;I<Text.Len();++I)
            {
                const FVector Base=Face+Front*.011+Right*((I-(Text.Len()-1)*.5)*8.9-3.)*Unit-FVector::UpVector*5.*Unit;
                struct FPoint { double X,Y; };
                struct FEdge { FPoint A,B; };
                FEdge Edges[192];
                double Levels[192];
                int32 Count=0,Rows=0;
                FPoint First{},Last{};
                // Snap near-coincident horizontal cuts to a shared knot.
                auto Knot=[](double Y){return std::round(Y*25.)/25.;};
                auto Move=[&](double X,double Y){First=Last={X,Knot(Y)};};
                auto Line=[&](double X,double Y)
                {
                    Y=Knot(Y);
                    const FPoint Next{X,Y};
                    if(Last.Y!=Y)
                    {
                        Edges[Count++]=Last.Y<Y?FEdge{Last,Next}:FEdge{Next,Last};
                        Levels[Rows++]=Y;
                    }
                    else if(Last.X!=X) Levels[Rows++]=Y;
                    Last=Next;
                };
                auto Close=[&](){Line(First.X,First.Y);};
                auto Curve=[&](double X1,double Y1,double X2,double Y2,double X,double Y)
                {
                    const auto P=Last;
                    for(int32 K=1;K<=10;++K)
                    {
                        const double T=K*.1,U=1.-T;
                        Line(U*U*U*P.X+3.*U*T*(U*X1+T*X2)+T*T*T*X,
                             U*U*U*P.Y+3.*U*T*(U*Y1+T*Y2)+T*T*T*Y);
                    }
                };
                auto Bowl=[&](double Left,double Bottom,double Top,double Radius)
                {
                    const double R=6.-Left, H=Top-Radius, L=Bottom+Radius;
                    const double D=.55228475*(2.9-Left),E=.55228475*Radius;
                    Move(2.9,Top); Line(3.1,Top);
                    Curve(3.1+D,Top,R,H+E,R,H); Line(R,L);
                    Curve(R,L-E,3.1+D,Bottom,3.1,Bottom); Line(2.9,Bottom);
                    Curve(2.9-D,Bottom,Left,L-E,Left,L); Line(Left,H);
                    Curve(Left,H+E,2.9-D,Top,2.9,Top); Close();
                };
                switch(Text[I])
                {
                case '0':
                    Bowl(-.56,-.70,10.70,3.74);
                    Bowl(.93,.75,9.25,2.26);
                    break;
                case '1':
                    Move(-.33,8.12); Line(2.91,10.62); Line(4.02,10.62);
                    Line(4.02,.76); Line(6.04,.76); Line(6.04,-.63); Line(.93,-.63);
                    Line(.93,.76); Line(2.51,.76); Line(2.51,8.49); Line(.51,6.96); Close();
                    break;
                case '2':
                    Move(-.58,7.45);
                    Curve(-.42,9.48,.94,10.70,2.91,10.70); Line(3.09,10.70);
                    Curve(5.28,10.70,6.52,9.36,6.52,7.53);
                    Curve(6.52,5.84,5.68,4.92,4.14,3.56);
                    Line(1.10,.80); Line(6.58,.80); Line(6.58,-.63);
                    Line(-.56,-.63); Line(-.56,.87); Line(3.29,4.84);
                    Curve(4.46,5.96,5.,6.61,5.,7.51);
                    Curve(5.,8.56,4.26,9.25,3.08,9.25); Line(2.91,9.25);
                    Curve(1.78,9.25,1.07,8.58,.91,7.24); Close();
                    break;
                case '3':
                    Move(-.46,8.11);
                    Curve(-.12,9.82,1.17,10.70,2.94,10.70); Line(3.06,10.70);
                    Curve(5.09,10.70,6.35,9.48,6.35,7.73);
                    Curve(6.35,6.52,5.80,5.68,4.83,5.28);
                    Curve(5.96,4.93,6.61,4.02,6.61,2.62);
                    Curve(6.61,.59,5.15,-.70,3.06,-.70); Line(2.91,-.70);
                    Curve(1.18,-.70,-.29,.30,-.61,2.17); Line(.84,2.47);
                    Curve(1.12,1.30,1.86,.75,2.93,.75); Line(3.08,.75);
                    Curve(4.32,.75,5.06,1.52,5.06,2.64);
                    Curve(5.06,3.86,4.26,4.49,2.85,4.49);
                    Line(1.94,4.49); Line(1.94,5.91); Line(2.80,5.91);
                    Curve(4.13,5.91,4.83,6.51,4.83,7.65);
                    Curve(4.83,8.69,4.18,9.25,3.05,9.25); Line(2.93,9.25);
                    Curve(1.89,9.25,1.25,8.73,.99,7.81); Close();
                    break;
                case '4':
                    Move(-.62,3.36); Line(3.84,10.61); Line(5.48,10.61);
                    Line(5.48,3.35); Line(6.69,3.35); Line(6.69,1.92);
                    Line(5.48,1.92); Line(5.48,-.63); Line(4.,-.63);
                    Line(4.,1.92); Line(-.62,1.92); Close();
                    Move(1.05,3.35); Line(3.94,8.10); Line(4.,8.10); Line(4.,3.35); Close();
                    break;
                case '5':
                    Move(-.06,10.61); Line(6.03,10.61); Line(6.03,9.20);
                    Line(1.29,9.20); Line(1.08,6.12);
                    Curve(1.56,6.55,2.24,6.77,3.15,6.77); Line(3.27,6.77);
                    Curve(5.24,6.77,6.59,5.29,6.59,3.05);
                    Curve(6.59,.78,5.19,-.7,3.08,-.7); Line(2.89,-.7);
                    Curve(1.16,-.7,-.27,.23,-.55,2.14); Line(.9,2.45);
                    Curve(1.11,1.41,1.78,.75,2.92,.75); Line(3.07,.75);
                    Curve(4.33,.75,5.04,1.60,5.04,3.07);
                    Curve(5.04,4.49,4.32,5.34,3.05,5.34); Line(2.94,5.34);
                    Curve(2.12,5.34,1.42,5.01,.99,4.25); Line(-.40,4.4); Close();
                    break;
                case '6':
                case '9':
                    Move(-.28,1.6);
                    Curve(.08,.1,1.25,-.7,2.92,-.7); Line(3.08,-.7);
                    Curve(5.54,-.7,6.56,1.07,6.56,4.13); Line(6.56,6.8);
                    Curve(6.56,9.27,5.18,10.70,3.08,10.70); Line(2.92,10.70);
                    Curve(.77,10.70,-.56,9.18,-.56,6.94);
                    Curve(-.56,4.72,.78,3.31,2.73,3.31); Line(2.87,3.31);
                    Curve(3.81,3.31,4.56,3.69,5.08,4.37);
                    Curve(5.08,1.76,4.51,.75,3.07,.75); Line(2.92,.75);
                    Curve(2.03,.75,1.46,1.12,1.17,2.04); Close();
                    Bowl(.92,4.75,9.25,2.25);
                    break;
                case '7':
                    Move(-.56,10.61); Line(6.56,10.61); Line(6.56,9.25);
                    Line(2.51,-.63); Line(.82,-.63); Line(4.95,9.18); Line(-.56,9.18); Close();
                    break;
                case '8':
                    Move(2.92,10.70); Line(3.08,10.70);
                    Curve(5.07,10.70,6.37,9.47,6.37,7.68);
                    Curve(6.37,6.56,5.87,5.76,5.03,5.27);
                    Curve(6.03,4.79,6.63,3.88,6.63,2.63);
                    Curve(6.63,.63,5.15,-.70,3.08,-.70); Line(2.92,-.70);
                    Curve(.85,-.70,-.63,.63,-.63,2.63);
                    Curve(-.63,3.88,-.03,4.79,.97,5.27);
                    Curve(.13,5.76,-.37,6.56,-.37,7.68);
                    Curve(-.37,9.47,.93,10.70,2.92,10.70); Close();
                    Bowl(1.12,5.94,9.30,1.68);
                    Bowl(.87,.70,4.57,1.935);
                    break;
                case 'L':
                    Move(-.27,10.61); Line(1.25,10.61); Line(1.25,.83);
                    Line(6.44,.83); Line(6.44,-.63); Line(-.27,-.63); Close();
                    break;
                case 'R':
                    Move(-.48,10.61); Line(2.95,10.61);
                    Curve(5.18,10.61,6.48,9.45,6.48,7.34);
                    Curve(6.48,5.70,5.61,4.61,4.10,4.17);
                    Line(6.77,-.63); Line(5.02,-.63); Line(2.55,4.01);
                    Line(1.03,4.01); Line(1.03,-.63); Line(-.48,-.63); Close();
                    Move(1.03,9.19); Line(3.01,9.19);
                    Curve(4.30,9.19,4.96,8.54,4.96,7.36);
                    Curve(4.96,6.11,4.25,5.47,2.99,5.47);
                    Line(1.03,5.47); Close();
                    break;
                case '-':
                    Move(.41,5.65); Line(5.59,5.65); Line(5.59,4.25); Line(.41,4.25); Close();
                    break;
                default: continue;
                }
                // Slice the outlines at the sampled curve knots. Every bar
                // meets its neighbour with a shared edge, with no projecting
                // stroke caps or coplanar triangles across a letter joint.
                std::sort(Levels,Levels+Rows);
                auto World=[&](double X,double Y)
                {
                    if(Text[I]=='6') { X=6.-X; Y=10.-Y; }
                    return Base+(Right*X+FVector::UpVector*Y)*Unit;
                };
                for(int32 K=1;K<Rows;++K)
                {
                    const double Y=Levels[K-1],Top=Levels[K];
                    if(Top-Y<1.e-6) continue;
                    struct FCut { double Low,High; };
                    FCut Cuts[8];
                    int32 N=0;
                    const double Middle=.5*(Top+Y);
                    for(int32 J=0;J<Count;++J)
                    {
                        const auto& E=Edges[J];
                        if(E.A.Y>=Middle || E.B.Y<=Middle) continue;
                        const double DX=(E.B.X-E.A.X)/(E.B.Y-E.A.Y);
                        Cuts[N++]={E.A.X+DX*(Y-E.A.Y),E.A.X+DX*(Top-E.A.Y)};
                    }
                    std::sort(Cuts,Cuts+N,[](FCut A,FCut B){return A.Low+A.High<B.Low+B.High;});
                    for(int32 J=1;J<N;J+=2)
                    {
                        const auto A=Cuts[J-1],B=Cuts[J];
                        const auto P=World(A.Low,Y),Q=World(A.High,Top);
                        const auto R=World(B.High,Top),S=World(B.Low,Y);
                        if(B.High-A.High>1.e-7 && B.Low-A.Low>1.e-7)
                            Fill(P,Q,R,S);
                        else
                        {
                            // A diagonal terminal sometimes brings both
                            // edges to one point. Split its triangle into
                            // three proper quads sharing a common centroid.
                            const FVector V[]={P,Q,B.High-A.High>1.e-7?R:S};
                            const FVector Center=(V[0]+V[1]+V[2])*(1./3.);
                            for(int32 M=0;M<3;++M)
                                Fill(V[M],(V[M]+V[(M+1)%3])*.5,Center,
                                     (V[M]+V[(M+2)%3])*.5);
                        }
                    }
                }
            }
        }
    };

    // A sealed light box on a pair of breakaway posts. End channels, the
    // drip cap and the recessed face project different silhouettes in a turn.
    void Case(FVector Center,double Yaw,double Width,double Height)
    {
        const double A=Yaw*3.141592653589793/180.;
        const FVector Axis{std::cos(A),std::sin(A),0.};
        const FVector Z=FVector::UpVector;
        Mesh.Block(Center,{Width,.235,Height},Frame,Yaw);
        Mesh.Block(Center+Z*(Height*.5),{Width+.054,.318,.032},Alloy,Yaw);
        Mesh.Block(Center-Z*(Height*.5-.013),{Width+.018,.286,.038},Frame,Yaw);
        for(double S:{-1.,1.})
        {
            const FVector Edge=Center+Axis*((Width*.5-.012)*S);
            Mesh.Block(Edge,{.043,.28,Height-.016},Alloy,Yaw);
            for(double H:{-.34,.34})
                Mesh.Block(Edge+Z*(Height*H),{.026,.303,.026},Color(0xc0c1b7),Yaw);
            const FVector P=Center+Axis*(Width*.32*S);
            Mesh.Block({P.X,P.Y,-.115},{.47,.48,.28},Feet,Yaw);
            Mesh.Drum({P.X,P.Y,.051},.098,.052,Frame,8);
            Mesh.Drum({P.X,P.Y,.15},.052,.18,Alloy,8);
            Mesh.Drum({P.X,P.Y,.093},.069,.028,Color(0xb7b6a8),8);
            Mesh.Block(P-Z*(Height*.5+.009),{.19,.19,.044},Frame,Yaw);
        }
    }
    // Only the existing dusk rig shows the illuminated face. Daylight keeps
    // its painted colour and specular response. Night faces sit just ahead
    // of the day lettering, inside the housing, so neither can bleed through.
    template <class Draw>
    void Face(FVector Center,FVector Right,Draw Render)
    {
        const FVector Normal=FVector::CrossProduct(FVector::UpVector,Right);
        Render(FPanel{Mesh,Center+Normal*.118,Right,Paint},false);
        if(NightFaces) Render(FPanel{*NightFaces,Center+Normal*.134,Right,Glow},true);
    }
    void Distance(double X,double Y,int32 Left,int32 Right)
    {
        const FVector At(X,Y,.84);
        const double Width=Left>=10 || Right>=10 ? 1.62 : 1.31;
        Case(At,90.,Width,1.22);
        for(double Dir:{1.,-1.})
        {
            const int32 Remaining=Dir>0.?Right:Left;
            Face(At,{0.,Dir,0.},[&](FPanel Panel,bool Lit) {
                Panel.Rect(0.,0.,Width-.082,1.14,Lit?Color(0x050606):Ink);
                Panel.Label(FString::FromInt(Remaining),Remaining>=10?.92:.98,Lit?Color(0x817e70):Ivory);
            });
        }
    }
    static double HoldWidth(const FString& Marking) { return .54+.39*Marking.Len(); }
    void Hold(double X,double Y,double Side,const FString& Marking,double Yaw=0.)
    {
        const FVector At(X,Y,.63);
        const double W=HoldWidth(Marking),A=Yaw*3.141592653589793/180.;
        const FVector Right{Side*std::cos(A),Side*std::sin(A),0.};
        Case(At,Yaw,W,.82);
        Face(At,Right,[&](FPanel Panel,bool Lit) {
            Panel.Rect(0.,0.,W-.082,.74,Lit?Color(0x5e100b):Color(0xb32320));
            Panel.Label(Marking,.5,Lit?Color(0x898574):Ivory);
        });
        Face(At,Right*(-1.),[&](FPanel Panel,bool Lit) {
            Panel.Rect(0.,0.,W-.082,.74,Lit?Color(0x736017):Color(0xeac047));
            // An aircraft leaving the runway crosses the dashed pair first.
            const auto Black=Lit?Color(0x040505):Ink;
            for(int32 I=0;I<2;++I)
            {
                Panel.Rect(0.,.084+I*.14,W-.25,.079,Black,.011);
                for(int32 J=0;J<5;++J)
                    Panel.Rect((J-2.)*(W-.25)/5.,-.084-I*.14,(W-.25)*.125,.079,Black,.011);
            }
        });
    }
};
}

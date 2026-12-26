// Illustration of the distance and holding-position conventions in FAA
// AC 150/5340-18H. Locations follow the game's usable pavement and exits.
// Lettering uses independent strokes, so both faces read in their own direction.
namespace WatchLandscape
{
struct FRunwaySigns
{
    FFieldGeometry& Mesh;
    const FLinearColor Frame=Color(0x35382e),Feet=Color(0x8a8981), Alloy=Color(0x74766d);
    const FLinearColor Ink=Color(0x191e1e),Ivory=Color(0xf8f5e4);

    struct FPanel
    {
        FFieldGeometry& Mesh;
        FVector Face,Right;
        void Rect(double X,double Y,double Width,double Height,FLinearColor Pigment,double Depth=.004)
        {
            const FVector Mid=Face+X*Right+Y*FVector::UpVector+Depth*FVector::CrossProduct(FVector::UpVector,Right);
            const FVector U=Right*(Width*.5),V=FVector::UpVector*(Height*.5);
            Mesh.Quad(Mid-U-V,Mid-U+V,Mid+U+V,Mid+U-V,Pigment,Paint,.53f);
        }
        // One logical letter spans 6 by 10 units. A short overlap at each
        // joint closes angled corners without producing a staircase at 4K.
        void Label(const FString& Text,double Height,FLinearColor Pigment)
        {
            const double Unit=Height/11.4;
            const FVector Front=FVector::CrossProduct(FVector::UpVector,Right);
            for(int32 I=0;I<Text.Len();++I)
            {
                const FVector Base=Face+Front*.011+Right*((I-(Text.Len()-1)*.5)*8.9-3.)*Unit-FVector::UpVector*5.*Unit;
                const auto Stroke=[&](double X0,double Y0,double X1,double Y1)
                {
                    const FVector A=Base+(Right*X0+FVector::UpVector*Y0)*Unit;
                    const FVector B=Base+(Right*X1+FVector::UpVector*Y1)*Unit;
                    const FVector V=(B-A).GetSafeNormal()*(.74*Unit);
                    const FVector U=FVector::CrossProduct(Front,V);
                    Mesh.Quad(A-V-U,B+V-U,B+V+U,A-V+U,Pigment,Paint,.45f);
                };
                // Each pair is a point in the sign face. A space lifts the pen.
                const char* Path="";
                switch(Text[I])
                {
                case '0': Path="1A5A6961501001091A"; break;
                case '1': Path="083A30 1050"; break;
                case '2': Path="08091A5A6967020060"; break;
                case '3': Path="08091A5A69665525 556461501001"; break;
                case '4': Path="505A0363"; break;
                case '5': Path="6A0A0516566561501001"; break;
                case '6': Path="695A1A090110506164551504"; break;
                case '7': Path="0A6A20"; break;
                case '8': Path="1506091A5A6966551504011050616455"; break;
                case '9': Path="01105061695A1A0906155566"; break;
                case 'L': Path="0A0060"; break;
                case 'R': Path="000A5A69665505 3560"; break;
                case '-': Path="1555"; break;
                default: break;
                }
                int32 X0=-1,Y0=0;
                while(*Path)
                {
                    if(*Path==' ') { ++Path; X0=-1; continue; }
                    const int32 X=Path[0]-'0',Y=Path[1]=='A'?10:Path[1]-'0';
                    if(X0>=0) Stroke(X0,Y0,X,Y);
                    X0=X; Y0=Y; Path+=2;
                }
            }
        }
    };

    void Case(FVector Center,bool Across,double Width,double Height)
    {
        const FVector Axis=Across?FVector::ForwardVector:FVector::RightVector;
        const double Yaw=Across?0.:90.;
        Mesh.Block(Center,{Width,.235,Height},Frame,Yaw);
        Mesh.Block(Center+FVector(0.,0.,Height*.5),{Width+.035,.27,.029},Alloy,Yaw);
        for(double S:{-1.,1.})
        {
            const FVector P=Center+Axis*(Width*.345*S);
            Mesh.Block({P.X,P.Y,-.06},{.43,.47,.17},Feet,Yaw);
            Mesh.Drum({P.X,P.Y,.15},.055,.32,Alloy,8);
            Mesh.Drum({P.X,P.Y,.053},.093,.054,Frame,8);
        }
    }
    void Distance(double X,double Y,int32 Left,int32 Right)
    {
        const FVector At(X,Y,.84);
        Case(At,false,1.37,1.22);
        for(double Dir:{1.,-1.})
        {
            FPanel Panel{Mesh,At+FVector(-Dir*.118,0.,0.),FVector(0.,Dir,0.)};
            Panel.Rect(0.,0.,1.30,1.16,Ink);
            Panel.Label(FString::FromInt(Dir>0.?Right:Left),.86,Ivory);
        }
    }
    void Hold(double X,double Y,double Side,const FString& Marking)
    {
        const FVector At(X,Y,.63);
        const double W=.39+.326*Marking.Len();
        Case(At,true,W,.82);
        FPanel Approach{Mesh,At+FVector(0.,.118*Side,0.),FVector(Side,0.,0.)};
        Approach.Rect(0.,0.,W-.075,.75,Color(0xb32320));
        Approach.Label(Marking,.42,Ivory);
        FPanel Return{Mesh,At-FVector(0.,.118*Side,0.),FVector(-Side,0.,0.)};
        Return.Rect(0.,0.,W-.075,.75,Color(0xeac047));
        for(int32 I=0;I<2;++I)
        {
            Return.Rect(0.,-.084-I*.14,W-.25,.068,Ink,.011);
            for(int32 J=0;J<5;++J)
                Return.Rect((J-2.)*(W-.25)/5.,.084+I*.14,(W-.25)*.134,.068,Ink,.011);
        }
    }
};
}

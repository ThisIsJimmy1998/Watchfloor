// Slate and the camera share the physical viewport. Positions are in desk
// units up to this boundary. Coverage is always a single *physical* pixel.
namespace WatchInk
{
struct FBrush
{
    FBatchedElements* Batch;
    FHitProxyId Hit;
    FLinearColor Tint;
    FBrush(UCanvas* HUD,FLinearColor Color)
        : Batch(HUD->Canvas->GetBatchedElements(FCanvas::ET_Triangle,nullptr,GWhiteTexture,SE_BLEND_Translucent)),
          Hit(HUD->Canvas->GetHitProxyId()),Tint(Color) {}

    int32 Point(FVector2f P,float Opacity=1.f)
    {
        FLinearColor C=Tint;
        C.A*=Opacity;
        return Batch->AddVertexf(FVector4f(P.X,P.Y,0,1),FVector2f(.5f,.5f),C,Hit);
    }
    void Triangle(int32 A,int32 B,int32 C)
    {
        Batch->AddTriangle(A,B,C,GWhiteTexture,SE_BLEND_Translucent);
    }
    void Strip(int32 A,int32 B,int32 C,int32 D)
    {
        Triangle(A,B,C); Triangle(C,B,D);
    }
    void Line(FVector2f A,FVector2f B,float Width)
    {
        const FVector2f V=B-A;
        const float D=V.Size();
        if(D<.001f) return;
        const FVector2f N(-V.Y/D,V.X/D);
        const float R=FMath::Max(.5f,Width*.5f);
        int32 LastA=0,LastB=0;
        for(int I=0;I<4;I++)
        {
            const bool Outside=I==0 || I==3;
            const FVector2f Offset=N*((I<2?-1.f:1.f)*(R+(Outside?.5f:-.5f)));
            const int32 P=Point(A+Offset,Outside?0.f:1.f),Q=Point(B+Offset,Outside?0.f:1.f);
            if(I) Strip(LastA,LastB,P,Q);
            LastA=P; LastB=Q;
        }
    }
    void RoundRect(FVector2f Centre,FVector2f Half,float Radius)
    {
        const float R=FMath::Min3(Half.X,Half.Y,Radius);
        const int Steps=FMath::Clamp(FMath::CeilToInt(FMath::Sqrt(R)*1.9f),3,22);
        const FVector2f Inset=Half-FVector2f(R,R);
        const int32 Mid=Point(Centre);
        int32 A=0,B=0,FirstA=0,FirstB=0;
        for(int Corner=0;Corner<4;Corner++)
        {
            const FVector2f Pivot=Centre+FVector2f(Corner==0 || Corner==3 ? Inset.X:-Inset.X,
                                                   Corner<2 ? Inset.Y:-Inset.Y);
            for(int I=0;I<=Steps;I++)
            {
                const float Angle=.5f*UE_PI*(Corner+float(I)/Steps);
                const FVector2f Direction(FMath::Cos(Angle),FMath::Sin(Angle));
                const int32 Inner=Point(Pivot+Direction*FMath::Max(0.f,R-.5f));
                const int32 Outer=Point(Pivot+Direction*(R+.5f),0);
                if(Corner || I) { Triangle(Mid,A,Inner); Strip(A,B,Inner,Outer); }
                else { FirstA=Inner; FirstB=Outer; }
                A=Inner; B=Outer;
            }
        }
        Triangle(Mid,A,FirstA); Strip(A,B,FirstA,FirstB);
    }
};
}
void ACoralHUD::Fill(float X,float Y,float Width,float Height,FLinearColor Color)
{
    if(Width<=0 || Height<=0 || Color.A<=0) return;
    const float L=FMath::RoundToFloat(X*S),T=FMath::RoundToFloat(Y*S);
    DrawRect(Color,L,T,FMath::Max(1.f,FMath::RoundToFloat((X+Width)*S)-L),
                       FMath::Max(1.f,FMath::RoundToFloat((Y+Height)*S)-T));
}
void ACoralHUD::Plate(float X,float Y,float Width,float Height,float Radius,FLinearColor Color)
{
    if(Width<=0 || Height<=0 || Color.A<=0) return;
    if(Radius*S<.75f) { Fill(X,Y,Width,Height,Color); return; }
    const FVector2f Min(FMath::RoundToFloat(X*S),FMath::RoundToFloat(Y*S));
    const FVector2f Max(FMath::RoundToFloat((X+Width)*S),FMath::RoundToFloat((Y+Height)*S));
    WatchInk::FBrush(Canvas,Color).RoundRect((Min+Max)*.5f,(Max-Min)*.5f,Radius*S);
}
void ACoralHUD::Disc(float X,float Y,float Radius,FLinearColor Color)
{
    if(Radius<=0 || Color.A<=0) return;
    WatchInk::FBrush(Canvas,Color).RoundRect({X*S,Y*S},{Radius*S,Radius*S},Radius*S);
}
void ACoralHUD::Stroke(float X,float Y,float X2,float Y2,FLinearColor Color,float Thickness)
{
    if(Color.A<=0 || Thickness<=0) return;
    const float P=FMath::Max(1.f,Thickness*S);
    // Pixel alignment is important for the graticule, rules and tick marks.
    if(FMath::Abs(X-X2)<.001f || FMath::Abs(Y-Y2)<.001f)
    {
        const float Weight=FMath::RoundToFloat(P);
        const bool Vertical=FMath::Abs(X-X2)<.001f;
        const float Length=FMath::RoundToFloat(S*(Vertical?FMath::Abs(Y-Y2):FMath::Abs(X-X2)));
        if(Length<=0) return;
        DrawRect(Color,FMath::RoundToFloat(FMath::Min(X,X2)*S-(Vertical?Weight*.5f:0.f)),
                 FMath::RoundToFloat(FMath::Min(Y,Y2)*S-(Vertical?0.f:Weight*.5f)),
                 Vertical?Weight:Length,Vertical?Length:Weight);
        return;
    }
    WatchInk::FBrush(Canvas,Color).Line({X*S,Y*S},{X2*S,Y2*S},P);
}
void ACoralHUD::Ring(float X,float Y,float Radius,FLinearColor Color,float Thickness)
{
    if(Color.A<=0 || Radius<=0 || Thickness<=0) return;
    if(Radius<=Thickness*.5f) { Disc(X,Y,Radius+Thickness*.5f,Color); return; }
    WatchInk::FBrush Brush(Canvas,Color);
    const float R=Radius*S,P=FMath::Max(.5f,Thickness*S*.5f);
    const int Count=FMath::Clamp(FMath::CeilToInt(FMath::Sqrt(R)*6.8f),20,192);
    int32 PreviousEdge[4]={},FirstEdge[4]={};
    for(int I=0;I<=Count;I++)
    {
        const float A=2.f*UE_PI*I/Count;
        const FVector2f Direction(FMath::Cos(A),FMath::Sin(A));
        int32 Edge[4];
        for(int J=0;J<4;J++)
        {
            const bool Outer=J==0 || J==3;
            const float D=R+(J<2?-1.f:1.f)*(P+(Outer?.5f:-.5f));
            Edge[J]=I==Count?FirstEdge[J]:Brush.Point(FVector2f(X*S,Y*S)+Direction*FMath::Max(0.f,D),Outer?0.f:1.f);
            if(!I) FirstEdge[J]=Edge[J];
            if(I && J) Brush.Strip(PreviousEdge[J-1],PreviousEdge[J],Edge[J-1],Edge[J]);
        }
        for(int J=0;J<4;J++) PreviousEdge[J]=Edge[J];
    }
}

// The glass falls away into the picture. Keep single-pass gradients at
// native resolution, without a stack of translucent full-width strips.
void ACoralHUD::FeedShade()
{
    WatchInk::FBrush Fade(Canvas,DeskInk::Ink(0x020e19));
    const float X=W*S;
    for(bool Bottom:{false,true}) {
        const float Y=Bottom?H*S:0, Rise=(Bottom?-242.f:185.f)*S;
        int32 Left=0,Right=0;
        for(int I=0;I<=8;++I) {
            const float U=I/8.f;
            const float Opacity=(Bottom?.94f:.82f)*(1.f-FMath::SmoothStep(0.f,1.f,U));
            const int32 A=Fade.Point({0,Y+Rise*U},Opacity),B=Fade.Point({X,Y+Rise*U},Opacity);
            if(I) Fade.Strip(Left,Right,A,B);
            Left=A; Right=B;
        }
    }
}

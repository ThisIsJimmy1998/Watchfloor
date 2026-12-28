// Basa only. WorldCover class 80 in the local survey includes seasonal
// channel beds. The colour mosaic and road vectors in the same WFT2 are
// from different dates. Prefer exposed bars and keep mapped roads dry.
// Neither the terrain surface nor the height samples used for AGL change.
if(Scene==0)
{
    constexpr int32 RowWidth=FFieldAtlas::Width;
    constexpr double Pitch=FFieldAtlas::Pitch;
    const auto& Source=Survey.Grid;
    TArray<float> Wet;
    Wet.SetNumZeroed(Source.Num());
    for(int32 J=-FFieldAtlas::NearY;J<=FFieldAtlas::NearY;++J)
    for(int32 I=-FFieldAtlas::NearX;I<=FFieldAtlas::NearX;++I)
    {
        const int32 K=I+FFieldAtlas::RadiusX+(J+FFieldAtlas::RadiusY)*RowWidth;
        const auto& Cell=Source[K];
        if(Cell.Cover==80 && Cell.Shore>0)
        {
            // Pale dry sediment is conspicuous in the historic RGB mosaic,
            // even where a whole 14 m land-cover sample was marked as water.
            const double Brightness=.25*(Cell.R+2.*Cell.G+Cell.B);
            Wet[K]=1.f-Ramp(107.,163.,Brightness);
        }
        // The gravel shader is gated to unmixed mineral faces. Taper its
        // contribution before a turf vertex interrupts the channel bank,
        // avoiding blocks of pale stone ending exactly at a triangle edge.
        if(Cell.Cover==60 && Land.UV[K].Y<0.)
        {
            for(int32 B=-1;B<=1;++B)
            for(int32 A=-1;A<=1;++A)
                if(A*B>=0 && Land.UV[K+A+B*RowWidth].X!=Rock) Land.UV[K].Y=-.08;
        }
    }

    // A single shared, smooth exclusion per lane, including its endpoints.
    // Restrict distance tests to the local bounding box of each segment.
    for(const auto& Route:Survey.Roads)
    {
        const double DX=double(Route.X2)-Route.X1,DY=double(Route.Y2)-Route.Y1;
        const double Length2=DX*DX+DY*DY;
        if(Length2<.25) continue;
        const double Half=FMath::Clamp(.5*Route.Width,1.25,8.);
        const double Buffer=Half+23.;
        const auto Start=FFieldAtlas::Coordinates(FMath::Min(Route.X1,Route.X2)-Buffer,
                                                   FMath::Min(Route.Y1,Route.Y2)-Buffer);
        const auto End=FFieldAtlas::Coordinates(FMath::Max(Route.X1,Route.X2)+Buffer,
                                                 FMath::Max(Route.Y1,Route.Y2)+Buffer);
        for(int32 J=int32(Start.Y);J<=int32(End.Y);++J)
        for(int32 I=int32(Start.X);I<=int32(End.X);++I)
        {
            const int32 K=I+J*RowWidth;
            if(Wet[K]<=0.f) continue;
            const double X=Land.P[K].X*.01-Route.X1,Y=Land.P[K].Y*.01-Route.Y1;
            const double T=FMath::Clamp((X*DX+Y*DY)/Length2,0.,1.);
            const double U=X-T*DX,V=Y-T*DY;
            Wet[K]=FMath::Min(Wet[K],Ramp(6.,23.,FMath::Sqrt(U*U+V*V)-Half));
        }
    }

    // Require three corroborating samples in the local 3 x 3 window. Mark
    // rejections by sign so this pass cannot erode a thin channel in scan
    // order. Only the near grid has positive values, well inside the skirt.
    for(int32 K=0;K<Wet.Num();++K)
    {
        if(Wet[K]<=0.f) continue;
        int32 Nearby=0;
        for(int32 B=-1;B<=1;++B)
        for(int32 A=-1;A<=1;++A)
            Nearby+=FMath::Abs(Wet[K+B*RowWidth+A])>.6f;
        if(Nearby<3) Wet[K]=-Wet[K];
    }
    for(float& W:Wet) W=FMath::Max(0.f,W);

    // A cubic B-spline of the cell weights removes the diagonal bias of
    // binary triangle clipping. A lone wet node peaks at 4/9 and cannot
    // create a puddle. Only subdivide cells that touch a possible reach.
    constexpr int32 Steps=4;
    constexpr double Bank=.51;
    double Basis[Steps+1][4];
    for(int32 Q=0;Q<=Steps;++Q)
    {
        const double T=double(Q)/Steps,U=1.-T;
        Basis[Q][0]=U*U*U/6.;
        Basis[Q][1]=(4.+T*T*(3.*T-6.))/6.;
        Basis[Q][2]=(4.+U*U*(3.*U-6.))/6.;
        Basis[Q][3]=T*T*T/6.;
    }
    struct FReachPoint { FVector Position; double Density; int32 Vertex; };
    auto AddPoint=[&](const FVector& Pos,double Weight)
    {
        const FVector M=Pos*.01;
        const float Edge=1.f-Ramp(Bank,.84,Weight);
        const float Sand=FMath::Clamp(.24f+.44f*Noise(M.X,M.Y,68.)+.16f*Noise(M.X,M.Y,13.)+.55f*Edge,0.f,1.f);
        const FLinearColor Silt=FMath::Lerp(Color(0x3f6766),Color(0x989e7b),Sand);
        return Water.Vertex(M+FVector(0.,0.,.039),FVector::UpVector,Silt,0,.41f+.22f*Edge);
    };
    auto ClipReach=[&](FReachPoint& A,FReachPoint& B,FReachPoint& C)
    {
        FReachPoint* Corners[]={&A,&B,&C};
        int32 Polygon[4],Count=0;
        for(int32 I=0;I<3;++I)
        {
            auto& L=*Corners[I];
            auto& R=*Corners[(I+1)%3];
            const bool In=L.Density>Bank;
            if(In)
            {
                if(L.Vertex==INDEX_NONE) L.Vertex=AddPoint(L.Position,L.Density);
                Polygon[Count++]=L.Vertex;
            }
            if(In==(R.Density>Bank)) continue;
            // Always interpolate from wet to dry so shared edges coincide.
            const auto& Low=In?L:R;
            const auto& High=In?R:L;
            // Keep both endpoints distinct after conversion to GPU floats.
            const double T=FMath::Clamp((Low.Density-Bank)/(Low.Density-High.Density),.001,.999);
            Polygon[Count++]=AddPoint(FMath::Lerp(Low.Position,High.Position,T),Bank);
        }
        for(int32 K=2;K<Count;++K)
            Water.Indices.Append({Polygon[0],Polygon[K],Polygon[K-1]});
    };
    for(int32 J=-FFieldAtlas::NearY;J<FFieldAtlas::NearY;++J)
    for(int32 I=-FFieldAtlas::NearX;I<FFieldAtlas::NearX;++I)
    {
        const int32 A=I+FFieldAtlas::RadiusX+(J+FFieldAtlas::RadiusY)*RowWidth;
        const double X=FFieldAtlas::Centre+I*Pitch;
        if(X> -400. && X<2910. && FMath::Abs(J*Pitch)<606.) continue;
        const int32 B=A+1,D=A+RowWidth,C=D+1;
        if(Wet[A]+Wet[B]+Wet[C]+Wet[D]<=0.f) continue;
        FReachPoint Patch[Steps+1][Steps+1];
        for(int32 V=0;V<=Steps;++V)
        for(int32 U=0;U<=Steps;++U)
        {
            double Density=0.;
            for(int32 N=0;N<4;++N)
            for(int32 M=0;M<4;++M)
                Density+=Wet[A+(N-1)*RowWidth+M-1]*Basis[U][M]*Basis[V][N];
            // Match the two original planar faces exactly, including their
            // A-C diagonal, even where the bed is steep or crosses a road.
            const double S=double(U)/Steps,T=double(V)/Steps;
            const FVector Pos=Land.P[A]*(1.-FMath::Max(S,T))+Land.P[C]*FMath::Min(S,T)
                +(S>T?Land.P[B]*(S-T):Land.P[D]*(T-S));
            Patch[V][U]={Pos,Density,INDEX_NONE};
            if(!U || !V) continue;
            ClipReach(Patch[V-1][U-1],Patch[V-1][U],Patch[V][U]);
            ClipReach(Patch[V-1][U-1],Patch[V][U],Patch[V][U-1]);
        }
    }
    UE_LOG(LogTemp,Display,TEXT("Watchfloor inland water %d triangles"),Water.Indices.Num()/3);
}

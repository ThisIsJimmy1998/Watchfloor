// Keep the WFV1 pavement footprint but lay its top onto the matching WFL1
// facets. A horizontal nine-metre box would vanish uphill and float downhill.
auto LayLane=[&](const FVector& Centre,const FVector& Along,double Length,
                 double Width,FLinearColor Tint)
{
    const FVector Across(-Along.Y,Along.X,0.);
    const double DX=.5*(FMath::Abs(Along.X)*Length+FMath::Abs(Across.X)*Width);
    const double DY=.5*(FMath::Abs(Along.Y)*Length+FMath::Abs(Across.Y)*Width);
    const int X0=FMath::FloorToInt((Centre.X-DX-Left)/Cell);
    const int X1=FMath::FloorToInt((Centre.X+DX-Left)/Cell);
    const int Y0=FMath::FloorToInt((Centre.Y-DY-Top)/Cell);
    const int Y1=FMath::FloorToInt((Centre.Y+DY-Top)/Cell);
    if(X0<1 || X1>=W-2 || Y0<1 || Y1>=H-2) return false;

    // Do not change level streets, steep excavations or cells affected by
    // BuildMesh's shoreline filter. Decide before writing the first face.
    // The maximum cut slope follows Tools/Geography/yalong_grade.py.
    constexpr double MaxSlope=.625;
    const double BaseZ=Elevation(Y0*W+X0);
    bool Relief=false;
    for(int Row=Y0;Row<=Y1+1;++Row) for(int Col=X0;Col<=X1+1;++Col)
    {
        const int K=Row*W+Col;
        const double Z=Elevation(K);
        if(Z<0. || (Z<=1. && (Elevation(K-1)<=-2. || Elevation(K+1)<=-2. ||
            Elevation(K-W)<=-2. || Elevation(K+W)<=-2.))) return false;
        if((Col>X0 && FMath::Abs(Z-Elevation(K-1))>MaxSlope*Cell) ||
           (Row>Y0 && FMath::Abs(Z-Elevation(K-W))>MaxSlope*Cell)) return false;
        if(Z!=BaseZ) Relief=true;
    }
    if(!Relief) return false;
    const auto Vertex=[&](int Col,int Row)
    {
        return FVector(Left+Col*Cell,Top+Row*Cell,Elevation(Row*W+Col)+.08);
    };
    const auto Face=[&](FVector A,FVector B,FVector C)
    {
        // Each half-plane adds at most one point to a convex polygon.
        FVector Poly[7]={A,B,C},Temp[7];
        int N=3;
        auto Clip=[&](FVector Axis,double Limit)
        {
            if(N<3) return;
            int Count=0;
            FVector Prev=Poly[N-1];
            double D=FVector::DotProduct(Prev-Centre,Axis)-Limit;
            for(int I=0;I<N;++I)
            {
                const FVector P=Poly[I];
                const double E=FVector::DotProduct(P-Centre,Axis)-Limit;
                if((D<0. && E>0.) || (D>0. && E<0.))
                    Temp[Count++]=Prev+(P-Prev)*(D/(D-E));
                if(E<=0.) Temp[Count++]=P;
                Prev=P;
                D=E;
            }
            N=Count;
            for(int I=0;I<N;++I) Poly[I]=Temp[I];
        };
        Clip(Along,Length*.5);
        Clip(-Along,Length*.5);
        Clip(Across,Width*.5);
        Clip(-Across,Width*.5);
        if(N<3) return;
        for(int I=0;I<N;++I) Poly[I]+=By;
        const FVector Normal=FVector::CrossProduct(B-A,C-A).GetSafeNormal();
        World.RoadFace(MakeArrayView(Poly,N),Normal,Tint,FMath::Min(Length,Width)>7.);
    };
    for(int Row=Y0;Row<=Y1;++Row) for(int Col=X0;Col<=X1;++Col)
    {
        const auto A=Vertex(Col,Row),B=Vertex(Col+1,Row);
        const auto C=Vertex(Col,Row+1),D=Vertex(Col+1,Row+1);
        Face(A,B,D);
        Face(A,D,C);
    }
    return true;
};

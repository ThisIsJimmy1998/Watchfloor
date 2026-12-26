// Small static details shared by the reef and harbour. These go into the
// same mesh batches as the roads. They never consume an exercise random draw.
void ParkedCompact(const FBackdrop& W,FVector Base,double Yaw,int Paint)
{
    const FRotator Turn(0,Yaw,0);
    auto At=[&](double X,double Y,double Z){return Base+Turn.RotateVector({X,Y,Z});};
    W.Box(At(0.,0.,.64),{4.36,1.81,.81},Surface(Paint),Yaw);
    W.Box(At(-.21,0.,1.18),{2.68,1.73,.54},Surface(0x384447),Yaw);
    W.Box(At(-.35,0.,1.47),{1.91,1.64,.13},Surface(Paint),Yaw);
    for(int Side:{-1,1})
        W.Box(At(1.36*Side,0.,.29),{.64,1.86,.56},Surface(0x303232),Yaw);
    W.Box(At(-2.19,0.,.8),{.09,1.69,.19},Surface(0x87473c),Yaw);
}

// A single-storey utility annex, with a metal roof, deep window shade,
// louvred door and a condenser on a plinth tucked up against the end wall.
void ShoreAnnex(const FBackdrop& W,FVector Base,double Yaw,int Metal)
{
    const FRotator Turn(0,Yaw,0);
    auto Part=[&](double X,double Y,double Z,FVector Size,int Tint)
    {
        W.Box(Base+Turn.RotateVector({X,Y,Z}),Size,Surface(Tint),Yaw);
    };
    Part(0,0,1.57,{13.2,6.6,3.46},0xc3bfb0);
    Part(0,0,3.41,{13.97,7.32,.36},Metal);
    Part(0,-3.55,3.64,{13.97,.23,.22},0xb9b5a7);
    for(int Bay=-2;Bay<=2;++Bay)
        Part(Bay*2.8,0,3.61,{.14,7.29,.11},0x909d9e);
    Part(-3.,3.36,1.93,{5.36,.19,1.23},0x3f5053);
    Part(3.6,3.36,1.33,{3.5,.19,2.65},0x737b76);
    Part(0,3.91,2.93,{12.43,1.48,.21},0x98998c);
    Part(-7.65,1.1,.14,{2.05,3.8,.28},0x898e85);
    Part(-7.58,1.1,1.09,{1.37,2.7,1.62},0xb7b7ac);
    Part(-7.58,1.1,1.94,{1.13,2.24,.1},0x565f5e);
}

#include "ReefFill.inl"

// Read the filtered shoreline directly from the already-registered WFT land.
// The swash line and the stone toe share the same triangular interpolation.
// Only colour, cover and roughness vary. All new points lie on existing faces.
struct FFieryShore
{
    struct FEdge { FVector2D A,D; double Inv; };
    TArray<FEdge> TideLine;

    static bool OnSpit(FVector2D P)
    {
        // The exposed hook, clear of the quay, service streets, runway and
        // the two exercise compounds. Keep the projecting pier unweathered.
        return P.X>1990. && P.Y<465. && P.Y>-404. &&
            (P.Y>340. || P.X>2260. || (P.Y<-317. && P.X>2170.)) &&
            !(P.X>2360. && P.Y> -223. && P.Y< -193.);
    }

    double Nearest(FVector2D P,FVector2D* Foot=nullptr) const
    {
        double Best=1.e12;
        for(const auto& E:TideLine)
        {
            const auto D=P-E.A;
            const auto Offset=D-E.D*FMath::Clamp(FVector2D::DotProduct(D,E.D)*E.Inv,0.,1.);
            const double R2=Offset.SizeSquared();
            if(R2>=Best) continue;
            Best=R2;
            if(Foot) *Foot=P-Offset;
        }
        return FMath::Sqrt(Best);
    }

    void Weather(const FBackdrop& W)
    {
        auto* Root=W.World.Root();
        if(!Root) return;
        TInlineComponentArray<UProceduralMeshComponent*> Parts;
        Root->GetComponents(Parts);
        for(auto* Part:Parts)
        {
            const auto* Mat=Cast<UMaterialInstanceDynamic>(Part->GetMaterial(0));
            const auto* Old=Part->GetProcMeshSection(0);
            if(!Mat || !Mat->Parent || Mat->Parent->GetFName()!=FName(TEXT("M_Land")) ||
               !Old || Old->ProcVertexBuffer.IsEmpty() || Old->ProcVertexBuffer[0].UV0.Y<1.5) continue;
            const auto& Indices=Old->ProcIndexBuffer;
            for(int32 K=0;K+2<Indices.Num();K+=3)
            {
                const auto& V=Old->ProcVertexBuffer;
                const auto A=V[Indices[K]].Position, B=V[Indices[K+1]].Position, C=V[Indices[K+2]].Position;
                if(FMath::Min3(A.Z,B.Z,C.Z)>=-200. || FMath::Max3(A.Z,B.Z,C.Z)<=-200.) continue;
                FVector2D Cross[2];
                int32 Count=0;
                auto Cut=[&](FVector P,FVector Q) {
                    if((P.Z>-200.)==(Q.Z>-200.)) return;
                    const auto Point=FMath::Lerp(P,Q,(-200.-P.Z)/(Q.Z-P.Z))*.01-W.Shift;
                    Cross[Count++]={Point.X,Point.Y};
                };
                Cut(A,B); Cut(B,C); Cut(C,A);
                if(Count!=2 || !OnSpit((Cross[0]+Cross[1])*.5)) continue;
                const auto D=Cross[1]-Cross[0];
                if(D.SizeSquared()>1.e-6) TideLine.Add({Cross[0],D,1./D.SizeSquared()});
            }
            if(TideLine.IsEmpty()) continue;

            FProcMeshSection Shore=*Old;
            auto& Vertices=Shore.ProcVertexBuffer;
            struct FDetail {float Distance; bool Fine;};
            TArray<FDetail> Detail;
            Detail.Reserve(Vertices.Num()+9600);
            auto Measure=[&](const FProcMeshVertex& V)
            {
                const auto Point=V.Position*.01-W.Shift;
                const FVector2D P(Point.X,Point.Y);
                const float D=Point.Z>=-2. && OnSpit(P)?float(Nearest(P)):1000.f;
                return FDetail{D,D<14.f || (Point.Z>=-.01 && FReefFill::Fine(P))};
            };
            for(const auto& V:Vertices) Detail.Add(Measure(V));

            // Refine the 10 m survey only where the narrow band would span
            // a single triangle. Shared midpoints keep the boundary watertight.
            for(int Pass=0;Pass<2;++Pass)
            {
                const auto Faces=MoveTemp(Shore.ProcIndexBuffer);
                auto& Out=Shore.ProcIndexBuffer;
                Out.Reserve(Faces.Num()+12000);
                TMap<uint64,uint32> Cache;
                auto Split=[&](uint32 I,uint32 J)
                {
                    const uint64 Key=(uint64(FMath::Min(I,J))<<32)|FMath::Max(I,J);
                    if(const auto* Existing=Cache.Find(Key)) return *Existing;
                    const auto& A=Vertices[I];
                    const auto& B=Vertices[J];
                    FProcMeshVertex V=A;
                    V.Position=(A.Position+B.Position)*.5;
                    V.Normal=(A.Normal+B.Normal).GetSafeNormal();
                    V.Tangent=FProcMeshTangent(FVector(V.Normal.Z,0.,-V.Normal.X).GetSafeNormal(),false);
                    V.UV0=(A.UV0+B.UV0)*.5;
                    V.Color=((A.Color.ReinterpretAsLinear()+B.Color.ReinterpretAsLinear())*.5f).ToFColor(false);
                    const uint32 Added=Vertices.Add(V);
                    Detail.Add(Measure(V));
                    Cache.Add(Key,Added);
                    return Added;
                };
                for(int32 K=0;K+2<Faces.Num();K+=3)
                {
                    uint32 A=Faces[K], B=Faces[K+1], C=Faces[K+2];
                    const bool I=Detail[A].Fine, J=Detail[B].Fine, L=Detail[C].Fine;
                    const int Count=int(I)+int(J)+int(L);
                    if(!Count) { Out.Append({A,B,C}); continue; }
                    // With one active corner split its two incident edges.
                    // With two or three active corners all edges need a midpoint.
                    if(Count==1 && !I) {
                        if(J) { Swap(A,B); Swap(B,C); }
                        else { Swap(A,C); Swap(B,C); }
                    }
                    const uint32 AB=Split(A,B), CA=Split(C,A);
                    if(Count==1) Out.Append({A,AB,CA, AB,B,C, AB,C,CA});
                    else {
                        const uint32 BC=Split(B,C);
                        Out.Append({A,AB,CA, AB,B,BC, CA,BC,C, AB,BC,CA});
                    }
                }
            }

            const auto Coral=Surface(0xddd2bb), Damp=Surface(0x9e927e);
            for(int32 I=0;I<Vertices.Num();++I)
            {
                const float D=Detail[I].Distance;
                auto& V=Vertices[I];
                const auto Point=V.Position*.01-W.Shift;
                const FVector2D P(Point.X,Point.Y);
                if(D>=14.f)
                {
                    if(Point.Z>=-.01) FReefFill::Tint(V,P);
                    continue;
                }
                const float Swell=FMath::PerlinNoise2D(P*.043);
                const float Scour=FMath::PerlinNoise2D(P*.219);
                const float Reach=FMath::Clamp(10.f+6.f*Swell+3.f*Scour,6.5f,14.f);
                const float Cover=1.f-FMath::SmoothStep(.43f*Reach,Reach,D);
                const float Dry=FMath::SmoothStep(-2.02f,-1.12f,float(Point.Z)+.25f*Scour);
                auto Sand=FMath::Lerp(Damp,Coral,Dry)*(.96f+.14f*Swell+.21f*Scour);
                Sand.A=.63f+.26f*Dry;
                V.Color=FMath::Lerp(V.Color.ReinterpretAsLinear(),Sand,Cover).ToFColor(false);
                V.UV0.Y=FMath::Lerp(V.UV0.Y,2.,double(Cover));
            }
            Part->SetProcMeshSection(0,Shore);
            return;
        }
    }
};

// Fiery Cross in the local frame of fiery-cross.wft and fiery-cross.wfv.
// The shoreline follows the game's OSM grid. The individual stones, planting,
// worn markings and little recreational grounds are illustrative scenery.
void ReefVerge(const FBackdrop& W, double Start, double End, double Lane)
{
    // Keep the random sequence for the original exercise independent of art.
    FRandomStream Tide(381609);
    FFieldGrove Grove;
    auto Hedge=[&](FVector2D A,FVector2D B,double Width,bool Palms=false)
    {
        const FVector2D U=(B-A).GetSafeNormal(), V(-U.Y,U.X);
        const double Span=(B-A).Size();
        for(double S=1.;S<Span;S+=Tide.FRandRange(1.6f,3.6f))
        {
            const FVector2D P=A+S*U+V*(Tide.FRandRange(-.5f,.5f)*Width);
            const bool Palm=Palms && Tide.FRand()<.16f;
            const double Scale=Palm?Tide.FRandRange(.61f,.88f):Tide.FRandRange(.53f,1.02f);
            Grove.Plant(Palm?FFieldGrove::Coconut:FFieldGrove::Brush,
                W.Shift+FVector(P.X,P.Y,-.19),Tide.FRandRange(-180.f,180.f),
                Scale*1.17,Scale*(Palm?1.:.71));
        }
    };

    FFieryShore Shore;
    Shore.Weather(W);

    // A raised cap and a ragged line of dark, wet stone flank the access
    // lane. The short sandy beach on the outer hook has no concrete cap.
    auto Revet=[&](FVector2D A,FVector2D B,bool Capped)
    {
        const double Span=(B-A).Size();
        const FVector2D U=(B-A).GetSafeNormal(), Sea(U.Y,-U.X);
        if(Capped)
        {
            Strip(W,A,B,3.8,-2.69,2.93,0xa9a391);
            Strip(W,A+Sea*1.45,B+Sea*1.45,.65,.22,.32,0xc9c2ae);
        }
        for(double S=.4;S<Span;S+=Tide.FRandRange(1.67f,2.78f))
        {
            const auto P=A+U*S+Sea*(Tide.FRandRange(-.7f,.85f)+(Capped?2.4:0.));
            const double Size=Tide.FRandRange(2.42f,4.78f);
            const auto Tint=Surface(Tide.RandBool()?0x767569:0x979286);
            const float Yaw=Tide.FRandRange(0.f,180.f);
            if(Capped || Shore.TideLine.IsEmpty()) {
                W.Sphere({P.X,P.Y,-2.33},{Size*1.19,Size,Size*.87},Tint,Yaw);
                continue;
            }
            // The old chain sets only the distribution of stones. Project
            // each one to the actual shore and leave the sandy pockets open.
            FVector2D Foot;
            if(Shore.Nearest(P,&Foot)>14.) continue;
            const float Exposure=FMath::PerlinNoise2D(Foot*.079);
            if(Exposure<-.16f) continue;
            const auto Toe=FMath::Lerp(Foot,P,.025);
            const double R=Size*(.58+.34*Exposure);
            W.Sphere({Toe.X,Toe.Y,-2.21},{R*1.25,R,R*.68},Tint,Yaw);
        }
    };
    Revet({-930,-365},{-347,-365},true);
    Revet({-347,-365},{-41,-316},true);
    Revet({-41,-316},{372,-308},true);
    Revet({372,-308},{622,-322},true);
    Revet({622,-322},{2150,-316},true);
    Revet({1981,322},{1818,44},true);
    Revet({1818,47},{1067,47},true);
    const FVector2D SandEdge[]={{2315,-304},{2344,-278},{2358,-227},{2356,-100},
        {2303,-29},{2290,125},{2276,233},{2308,332},{2294,368},{2254,402},
        {2200,419},{2141,414},{2097,401},{2041,369}};
    for(int32 I=1;I<int32(UE_ARRAY_COUNT(SandEdge));++I)
        Revet(SandEdge[I-1],SandEdge[I],false);
    Strip(W,{-930,-300},{2130,-300},4.6,.013,.096,0xb6ac9d);
    Hedge({-910,-306},{1990,-306},3.4);
    Hedge({1841,55},{1994,299},4.);
    Hedge({2257,-22},{2255,288},3.3);
    Hedge({2255,288},{2251,343},2.4);
    Hedge({2251,343},{2227,362},2.2);
    Hedge({2227,362},{2179,389},3.);
    Hedge({2179,389},{2127,390},3.);
    Hedge({2078,38},{1970,36},4.);
    Hedge({1976,96},{2083,96},3.2);
    // Short shoreline paths terminate at the embankment, outside the
    // exercise areas. Leave the whole runway and its approach clear.
    Strip(W,{1976,45},{2065,235},2.4,.011,.064,0xb5ad95);
    Strip(W,{1999,96},{2095,96},1.8,.012,.067,0xb5ad95);
    Strip(W,{2036,169},{2096,169},1.9,.016,.07,0xc4baa4);
    Strip(W,{2096,169},{2236,169},6.,.015,.079,0x918e80);
    Strip(W,{2236,80},{2236,218},5.3,.011,.077,0x969181);
    Hedge({2105,177},{2229,177},2.7);
    Hedge({2104,160},{2204,160},3.4);
    for(int I=0;I<36;++I)
    {
        const double X=Tide.FRandRange(2009.f,2075.f), Y=Tide.FRandRange(109.f,152.f);
        W.Box({X,Y,.082},{Tide.FRandRange(1.9f,5.7f),.58,.029},Surface(0xbeb49f),-24);
    }

    // Keep broken edging clear of the junctions. A pale shoulder, sealed
    // gutter and occasional drain lie along each side of the service roads.
    FRandomStream Verge(174831);
    auto Edges=[&](FVector2D A,FVector2D B,double Half,double Top)
    {
        const FVector2D U=(B-A).GetSafeNormal(), V(-U.Y,U.X);
        const double Span=(B-A).Size();
        for(int Side:{-1,1})
        {
            auto At=[&](double D,double Y){return A+U*D+V*(Y*Side);};
            Strip(W,At(0,Half+.73),At(Span,Half+.73),1.52,.005,Top-.032,0xb7ae99);
            Strip(W,At(0,Half+.21),At(Span,Half+.21),.4,.035,Top-.044,0x545954);
            Strip(W,At(0,Half-.38),At(Span,Half-.38),.28,Top,.014,0xcec8b1);
            for(double D=2.;D<Span-9.;D+=Verge.FRandRange(12.f,25.f))
            {
                Strip(W,At(D,Half+.91),At(D+Verge.FRandRange(2.f,8.f),Half+.91),
                    1.15,Top-.034,.016,Verge.RandBool()?0x989688:0xc7bca4);
                if(Verge.FRand()<.56f)
                    Strip(W,At(D,Half+.38),At(D+1.62,Half+.38),.83,Top-.01,.014,0x4d5350);
            }
        }
        for(double D=3.;D<Span-4.;D+=11.4)
            Strip(W,A+U*D,A+U*(D+3.71),.23,Top,.013,0xd2c9ae);
    };
    Edges({1619,21},{1667,21},4.,.107);
    Edges({1677,21},{1896,21},4.,.107);
    Edges({1908,21},{2090,21},4.,.107);
    Edges({2095,26},{2095,63},4.,.107);
    Edges({2095,73},{2095,164},4.,.107);
    Edges({2095,174},{2095,274},4.,.107);
    Edges({2100,169},{2232,169},3.,.094);
    Edges({2236,82},{2236,165},2.65,.088);
    Edges({2236,173},{2236,216},2.65,.088);

    // The two large mapped workshop roofs have raised transverse ribs.
    // Set the skylights between those ribs, on the side away from the vents.
    auto WorkshopTrim=[&](FVector2D Centre,double L,double D,double Bearing)
    {
        const FRotator Rotation(0,Bearing,0);
        auto At=[&](double X,double Y,double Z)
        {
            return FVector(Centre.X,Centre.Y,Z)+Rotation.RotateVector({X,Y,0.});
        };
        const int Bays=FMath::Clamp(int(L/8.),1,12);
        const double Pitch=L/Bays;
        for(int I=1;I<Bays;++I)
        {
            const double X=I*Pitch-L*.5;
            W.Box(At(X,-6.,10.),{Pitch*.44,4.8,.18},Surface(0x9caeae),Bearing);
            W.Box(At(X,-6.,10.1),{Pitch*.34,4.2,.08},Surface(0x6a8287),Bearing);
            if(I%3==0 && I<Bays-2)
            {
                W.Box(At(X,D*.48,2.83),{6.2,.36,5.63},Surface(0x555f61),Bearing);
                W.Box(At(X,D*.48+1.66,5.81),{7.47,3.91,.33},Surface(0xa4a394),Bearing);
            }
        }
        const double Front=D*.5;
        W.Box(At(0,Front+7.,.018),{L+5.,15.,.082},Surface(0x999a90),Bearing);
        for(double X=-L*.5+3.;X<L*.5;X+=8.3)
            W.Box(At(X,Front+7.,.064),{.17,14.84,.024},Surface(0x747771),Bearing);
        ShoreAnnex(W,At(-L*.5+7.4,Front+8.45,.06),Bearing,0x73888b);
        for(int I=0;I<4;++I)
            W.Box(At(L*.5-14.+I*3.,Front+10.,.074),{.19,5.74,.018},Surface(0xd3cbb2),Bearing);
        ParkedCompact(W,At(L*.5-12.5,Front+10.,.06),Bearing-89.,0xb9bcb5);
        ParkedCompact(W,At(L*.5-6.5,Front+10.,.06),Bearing+92.,0x606e74);
    };
    WorkshopTrim({1668.2,-70.2},51.3,34.5,-.8);
    WorkshopTrim({1902.8,-64.2},116.4,31.5,.2);
    Strip(W,{1902,-34},{1902,17},7.4,.007,.065,0x83867c);
    Edges({1902,-32},{1902,15},3.7,.072);

    // Low, wind-shaped pockets of scrub break up the long bare margins.
    // Keep them off the runway extension, aircraft stands and exercise pads.
    auto Scrub=[&](FVector2D A,FVector2D B,double Width)
    {
        const auto U=(B-A).GetSafeNormal();
        const FVector2D V(-U.Y,U.X);
        for(double X=5.;X<(B-A).Size()-5.;X+=Verge.FRandRange(11.f,28.f))
        {
            const auto Centre=A+U*X+V*Verge.FRandRange(-.41f,.41f)*Width;
            const int Count=Verge.RandRange(4,12);
            for(int J=0;J<Count;++J)
            {
                const auto P=Centre+U*Verge.FRandRange(-5.f,5.f)+V*Verge.FRandRange(-2.6f,2.6f);
                const double Size=Verge.FRandRange(.36f,.84f);
                Grove.Plant(FFieldGrove::Brush,W.Shift+FVector(P.X,P.Y,-.14),
                    Verge.FRandRange(-180.f,180.f),Size*1.25,Size*.45);
            }
        }
    };
    Scrub({1710,-12},{1892,-12},26.);
    Scrub({1913,-12},{2090,-12},27.);
    Scrub({2068,-155},{2098,-42},29.);
    Scrub({2268,40},{2263,216},9.);
    Scrub({1370,-275},{1984,-275},21.);

    // Light concrete shoulders, aiming blocks, old rubber in the wheel
    // lanes and a broken drainage seam. Paint is flush with the deck.
    for(int Sign:{-1,1})
    {
        const double X=Sign<0?Start:End;
        Strip(W,{Start,Lane+Sign*31.5},{End,Lane+Sign*31.5},3.,.005,.04,0xafaa9b);
        Strip(W,{Start,Lane+Sign*33.3},{End,Lane+Sign*33.3},.52,.005,.03,0x524f45);
        for(int Side:{-1,1})
        {
            W.Box({X-305.*Sign,Lane+Side*15.,.087},{42.,7.,.014},Surface(0xd7d7ca));
            for(double D:{152.,472.,612.})
                for(double A:{11.,15.,19.})
                    W.Box({X-D*Sign,Lane+Side*A,.082},{20.,1.37,.013},Surface(0xd4d0c2));
            for(int I=0;I<83;++I)
            {
                const double D=Tide.FRandRange(136.f,715.f), Offset=Tide.FRandRange(2.9f,7.3f);
                W.Box({X-D*Sign,Lane+Side*Offset,.066+I*.000041},
                    {Tide.FRandRange(4.f,44.f),Tide.FRandRange(.17f,.48f),.005},
                    Surface(Tide.RandBool()?0x555651:0x686963),Tide.FRandRange(-.22f,.22f));
            }
        }
    }

    // Back lane and parking bays behind the fixed apron. The same apron
    // remains empty when aircraft depart, including their full wingspans.
    Strip(W,{130,87},{659,87},11.,.009,.054,0x8d8e87);
    for(double X=147;X<654;X+=12.)
        W.Box({X,87,.077},{5.,.29,.008},Surface(0xd6d0bb));
    for(double X:{286.,361.,428.,496.,562.})
        Strip(W,{X,88},{X,140},4.8,.016,.053,0x88897f);
    for(int I=0;I<5;++I)
    {
        const double X=255.+I*70.;
        Strip(W,{X-27.,94.},{X+27.,94.},1.5,.011,.077,0xcabfab);
        Hedge({X-20.,77.},{X+18.,77.},2.5);
        for(int J=0;J<9;++J)
            W.Box({X-21.+J*5.,72.8,.056},{.23,4.8,.011},Surface(0xcac4b0));
    }
    for(double X:{225.,327.,407.,540.})
        W.LoadModel(TEXT("delivery_box"),{X,97.,.07},0,.72f);
    for(double X:{371.,467.,565.})
    {
        Strip(W,{X-23.,264.},{X+23.,264.},4.,.014,.054,0xb4af9f);
        Hedge({X-23.,260.},{X+23.,260.},2.3,true);
    }

    // A pocket park and worn athletics oval in the open courtyard between
    // mapped blocks. Give the perimeter a planted border and a walkway.
    Hedge({360.,279.},{529.,279.},4.,true);
    Hedge({360.,324.},{529.,324.},4.,true);
    Hedge({360.,283.},{360.,322.},3.2,true);
    Hedge({530.,283.},{530.,322.},3.2,true);
    for(double X:{364.,526.}) for(double Y:{285.,319.})
        Strip(W,{X,Y},{445.,302.},1.63,.013,.057,0xb2a489);
    W.Cylinder({445.,302.,.057},7.1,.092,Surface(0xc9ad83));
    W.Cylinder({445.,302.,.29},1.5,.41,Surface(0x6d7266));
    Hedge({356.,389.},{356.,450.},3.,true);
    Hedge({521.,389.},{521.,450.},3.,true);
    Grove.Submit(W.World.Root(),LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));
}

// The two rocky island scenes share the existing animated surf material.
// Measure the actual triangles after shoreline smoothing, so a change to a
// DEM or to the fictional outcrops cannot leave breakers stranded offshore.
namespace BankScenery
{
    UProceduralMeshComponent* SurfaceMesh(AActor* Stage,const TCHAR* Name)
    {
        if(!Stage) return nullptr;
        TInlineComponentArray<UProceduralMeshComponent*> Parts;
        Stage->GetComponents(Parts);
        const FName Wanted(Name);
        for(auto* Part:Parts)
        {
            const auto* Mat=Cast<UMaterialInstanceDynamic>(Part->GetMaterial(0));
            if(Mat && Mat->Parent && Mat->Parent->GetFName()==Wanted &&
               Part->GetProcMeshSection(0)) return Part;
        }
        return nullptr;
    }

    // The water vertices are a rectangular, nonuniform grid in row order.
    // Rasterize short segments into a narrow band of that grid. No lookup
    // texture, separate surf mesh or per-frame CPU shoreline work.
    struct FShoreBand
    {
        FProcMeshSection& Sea;
        int32 Columns=0,Rows=0;
        TArray<float> Distance;
        static constexpr double Reach=142.;

        explicit FShoreBand(FProcMeshSection& Mesh): Sea(Mesh)
        {
            const auto& V=Sea.ProcVertexBuffer;
            while(Columns<V.Num() && V[Columns].Position.Y==V[0].Position.Y) ++Columns;
            if(Columns<2 || V.Num()%Columns) return;
            Rows=V.Num()/Columns;
            Distance.Init(float(Reach),V.Num());
        }

        int32 Lower(double Value,bool X) const
        {
            int32 A=0,B=X?Columns:Rows;
            while(A<B)
            {
                const int32 I=(A+B)/2;
                const auto& P=Sea.ProcVertexBuffer[X?I:I*Columns].Position;
                if((X?P.X:P.Y)*.01<Value) A=I+1;
                else B=I;
            }
            return A;
        }

        void Segment(FVector2D A,FVector2D B,FVector2D Dry)
        {
            const auto U=B-A;
            const double Length2=U.SizeSquared();
            if(Length2<.0001) return;
            const FVector2D Across(-U.Y,U.X);
            const double Side=FVector2D::DotProduct(Across,Dry-A);
            const int32 X0=Lower(FMath::Min(A.X,B.X)-Reach,true);
            const int32 X1=Lower(FMath::Max(A.X,B.X)+Reach,true);
            const int32 Y0=Lower(FMath::Min(A.Y,B.Y)-Reach,false);
            const int32 Y1=Lower(FMath::Max(A.Y,B.Y)+Reach,false);
            for(int32 J=Y0;J<Y1;++J) for(int32 I=X0;I<X1;++I)
            {
                const int32 K=J*Columns+I;
                const auto& Pos=Sea.ProcVertexBuffer[K].Position;
                const FVector2D Offset(Pos.X*.01-A.X,Pos.Y*.01-A.Y);
                const double T=FMath::Clamp(FVector2D::DotProduct(Offset,U)/Length2,0.,1.);
                const double D2=(Offset-T*U).SizeSquared();
                if(D2>=FMath::Square(double(Distance[K]))) continue;
                const double Sign=Side*FVector2D::DotProduct(Across,Offset)>0.?-1.:1.;
                Distance[K]=float(Sign*FMath::Sqrt(D2));
            }
        }

        void Finish(bool Batan)
        {
            // M_Water takes signed shore distance plus 2048 m. Keep the
            // same bias offshore to avoid a second interpolated zero line.
            for(int32 K=0;K<Distance.Num();++K)
            {
                auto& V=Sea.ProcVertexBuffer[K];
                const float D=Distance[K];
                V.UV0=FVector2D(0.,2048.+D);
                if(D>=Reach) continue;
                const float Shelf=1.f-FMath::SmoothStep(6.f,132.f,D);
                const float Strand=1.f-FMath::SmoothStep(-5.f,34.f,D);
                const float Exposure=FMath::PerlinNoise2D(
                    {V.Position.X/15500.,V.Position.Y/15500.});
                // Pale sand in sheltered pockets alternates with blue-green
                // channels along the more exposed rocky promontories.
                const float Sand=1.f-FMath::SmoothStep(-.28f,.11f,Exposure);
                const auto Bottom=FMath::Lerp(Surface(0x347778),
                    Surface(Batan?0xbbaa88:0x998f72),Strand*Sand);
                const auto Tint=FMath::Lerp(V.Color.ReinterpretAsLinear(),Bottom,.59f*Shelf);
                const uint8 Alpha=V.Color.A;
                V.Color=Tint.ToFColor(false);
                V.Color.A=Alpha;
            }
        }
    };

    // Scarborough remains completely submerged. Retain both the measured
    // survey soundings and the original fallback depths used by M_Water.
    // The illustrative sand tongues and darker coral ridges follow the
    // local slope and stay in the same place across recentered views.
    void Shoal(FProcMeshSection& Sea,const FCoastGrid& Survey,FVector Shift)
    {
        const FLinearColor Sand=Surface(0x759986);
        const FLinearColor Coral=Surface(0x235e63);
        const FLinearColor Flat=Surface(0x35aaa6);
        for(auto& V:Sea.ProcVertexBuffer)
        {
            if(V.UV0.X>-.5 || V.UV0.Y>=21.) continue;
            const double X=V.Position.X*.01,Y=V.Position.Y*.01;
            const FVector2D P(X-Shift.X,Y-Shift.Y);
            const double DX=Survey.Height(X+34.,Y)-Survey.Height(X-34.,Y);
            const double DY=Survey.Height(X,Y+34.)-Survey.Height(X,Y-34.);
            const float Depth=float(V.UV0.Y);
            const float Edge=FMath::SmoothStep(2.f,16.f,float(FMath::Sqrt(DX*DX+DY*DY)));
            const float Rise=1.f-FMath::SmoothStep(12.f,21.f,Depth);
            const float Rim=1.f-FMath::SmoothStep(3.6f,7.2f,Depth);
            const float Bend=FMath::PerlinNoise2D(P/143.);
            // Weight two crossed sets of fingers by the gradient. Avoid
            // rotating the noise domain itself at discontinuous contours.
            const float Across=FMath::PerlinNoise2D({P.X/89.,P.Y/21.+Bend});
            const float Along=FMath::PerlinNoise2D({P.X/21.+Bend,P.Y/89.});
            const float Spine=FMath::Lerp(Along,Across,float((DX*DX+.5)/(DX*DX+DY*DY+1.)));
            const float Patches=FMath::PerlinNoise2D(P/31.);
            const float Cover=FMath::SmoothStep(-.19f,.39f,Spine+.49f*Patches+.21f*Bend);
            const auto RimTint=FMath::Lerp(Sand,Coral,Cover*.76f);
            const auto Pool=FMath::Lerp(Flat,Coral,Cover);
            const auto Bed=FMath::Lerp(Pool,RimTint,Rim);
            const float Weight=Rise*(.29f+.29f*Rim+.23f*Edge);
            const float Shade=1.f+.16f*Patches+.085f*Bend;
            const uint8 Alpha=V.Color.A;
            V.Color=FMath::Lerp(V.Color.ReinterpretAsLinear(),Bed*Shade,Weight).ToFColor(false);
            V.Color.A=Alpha;
        }
    }

    bool Islands(FFlightWorld& World,bool Batan)
    {
        auto* Water=SurfaceMesh(World.Root(),TEXT("M_Water"));
        auto* Land=SurfaceMesh(World.Root(),TEXT("M_Land"));
        if(!Water || !Land) return false;
        const auto* Ground=Land->GetProcMeshSection(0);
        FProcMeshSection Sea=*Water->GetProcMeshSection(0);
        FShoreBand Band(Sea);
        if(Band.Rows<2) return false;
        FRandomStream Drift(Batan?39941:85879);
        FFieldGrove Grove;
        int Trees=0,Stones=0;
        const auto& Indices=Ground->ProcIndexBuffer;
        const auto& Vertices=Ground->ProcVertexBuffer;
        for(int K=0;K+2<Indices.Num();K+=3)
        {
            FVector P[3];
            int Above=0;
            for(int I=0;I<3;++I)
            {
                P[I]=Vertices[Indices[K+I]].Position*.01;
                if(P[I].Z>-2.) ++Above;
            }
            if(!Above) continue;
            if(Above<3)
            {
                FVector2D Ends[2],Dry;
                int Count=0;
                for(int I=0;I<3;++I)
                {
                    const auto A=P[I],B=P[(I+1)%3];
                    if(A.Z>-2.) Dry=FVector2D(A.X,A.Y);
                    if((A.Z>-2.)==(B.Z>-2.)) continue;
                    const auto Q=A+(B-A)*((-2.-A.Z)/(B.Z-A.Z));
                    Ends[Count++]=FVector2D(Q.X,Q.Y);
                }
                if(Count!=2) continue;
                Band.Segment(Ends[0],Ends[1],Dry);
                if(Stones>=520 || (Ends[1]-Ends[0]).SizeSquared()<22. ||
                   Drift.FRand()>(Batan?.35f:.68f)) continue;
                const auto Q=FMath::Lerp(Ends[0],Ends[1],double(Drift.FRand()));
                if(Q.SizeSquared()>3100.*3100.) continue;
                if(Batan && Q.X>450. && Q.X<890. && Q.Y>-190. && Q.Y<155.) continue;
                const float Exposure=FMath::PerlinNoise2D(Q/155.);
                if(Exposure<-.04f) continue;
                const double Size=Drift.FRandRange(2.9f,8.1f);
                World.Sphere({Q.X,Q.Y,-2.47},{Size*1.39,Size,Size*.72},
                    Surface(Drift.RandBool()?0x606458:0x817c68),Drift.FRandRange(0.f,180.f));
                ++Stones;
                continue;
            }

            // Distribute clumps inside the original upper triangles using
            // barycentric weights. Keep steep faces, beaches, Basco's
            // existing settlement and the full graded runway clear.
            if(Trees>=4300 || Drift.FRand()>(Batan?.12f:.28f)) continue;
            if(FMath::Abs(P[0].X)>3150. || FMath::Abs(P[0].Y)>3150.) continue;
            if(Batan && P[0].X>165. && P[0].X<3070. && P[0].Y>-1190. && P[0].Y<1590.) continue;
            const FVector Normal=FVector::CrossProduct(P[1]-P[0],P[2]-P[0]).GetSafeNormal();
            if(FMath::Abs(Normal.Z)<.74) continue;
            const double U=FMath::Sqrt(double(Drift.FRand()));
            const double V=Drift.FRand();
            const auto Q=P[0]*(1.-U)+P[1]*(U*(1.-V))+P[2]*(U*V);
            if(Q.Z<8. || Q.Z>280.) continue;
            const float Cover=FMath::PerlinNoise2D({Q.X/119.,Q.Y/119.});
            if(Cover<-.18f) continue;
            const bool Tall=Cover>.08f && Q.Z>18. && Drift.FRand()<.55f;
            const double Scale=Drift.FRandRange(.63f,1.22f);
            Grove.Plant(Tall?FFieldGrove::Almond:FFieldGrove::Brush,
                Q-FVector(0.,0.,Tall?.63:.21),Drift.FRandRange(-180.f,180.f),
                Scale*1.26,Scale*(Tall?.82:.67));
            ++Trees;
        }
        Band.Finish(Batan);
        Water->SetProcMeshSection(0,Sea);
        Grove.Submit(World.Root(),LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));
        return true;
    }
}

void BankArt(const FBackdrop& W,const FCoastGrid& Survey,int Site)
{
    if(Site==4) BankScenery::Islands(W.World,true);
    if(Site!=2) return;
    auto* Water=BankScenery::SurfaceMesh(W.World.Root(),TEXT("M_Water"));
    if(!Water) return;
    FProcMeshSection Sea=*Water->GetProcMeshSection(0);
    BankScenery::Shoal(Sea,Survey,W.Shift);
    Water->SetProcMeshSection(0,Sea);
}

bool BashiArt(FFlightWorld& World)
{
    return BankScenery::Islands(World,false);
}

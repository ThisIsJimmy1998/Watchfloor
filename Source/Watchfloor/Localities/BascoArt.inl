// Batan Island in the original batanes.wft frame. Geometry from basco.py,
// © OpenStreetMap contributors and Overture Maps Foundation, ODbL 1.0.
// Roof construction, planting and field boundaries are illustrative.
// The survey remains the sole height source for every point on the island.
struct FBascoTown
{
    const FBackdrop& W;
    const FCoastGrid& Survey;
    FProcMeshSection Skin;
    FFieldGrove Grove;
    FRandomStream Style{50752};

    struct FHeader { uint8 Magic[4]; uint32 Houses,Points,Indices,Plants; };
    struct FLot { float X,Y,Length,Width,Yaw,Height; };
    struct FPoint { float X,Y,Finish; };
    struct FPlant { int16 X4,Y4; uint8 Height,Family; };
    static_assert(sizeof(FHeader)==20 && sizeof(FLot)==24 && sizeof(FPoint)==12 && sizeof(FPlant)==6);
    static constexpr int32 Columns=582,Rows=667;

    double Z(double X,double Y) const
    {
        return Survey.Height(X+W.Shift.X,Y+W.Shift.Y);
    }

    uint32 Vertex(FVector P,FVector Normal,FLinearColor Hue)
    {
        auto& V=Skin.ProcVertexBuffer.AddDefaulted_GetRef();
        V.Position=(P+W.Shift)*100.;
        V.Normal=Normal;
        const auto Axis=FMath::Abs(Normal.X)<.9?FVector::ForwardVector:FVector::RightVector;
        V.Tangent=FProcMeshTangent((Axis-Normal*FVector::DotProduct(Axis,Normal)).GetSafeNormal(),false);
        V.UV0=FVector2D::ZeroVector;
        Hue.A=.88f;
        V.Color=Hue.ToFColor(false);
        Skin.SectionLocalBox+=V.Position;
        return Skin.ProcVertexBuffer.Num()-1;
    }

    void Face(FVector A,FVector B,FVector C,FLinearColor Hue,const FVector* D=nullptr)
    {
        const FVector N=FVector::CrossProduct(B-A,C-A).GetSafeNormal();
        const uint32 K=Vertex(A,N,Hue);
        Vertex(B,N,Hue);
        Vertex(C,N,Hue);
        Skin.ProcIndexBuffer.Append({K,K+2,K+1});
        if(D)
        {
            Vertex(*D,N,Hue);
            Skin.ProcIndexBuffer.Append({K,K+3,K+2});
        }
    }

    void House(const FLot& Lot)
    {
        const double Yaw=FMath::DegreesToRadians(double(Lot.Yaw));
        const FVector Along(FMath::Cos(Yaw),FMath::Sin(Yaw),0.);
        const FVector Across(-Along.Y,Along.X,0.);
        const auto A=Along*(.5*Lot.Length), B=Across*(.5*Lot.Width);
        const FVector Centre(Lot.X,Lot.Y,0.);
        double Low=Z(Lot.X,Lot.Y),High=Low;
        for(int I=-1;I<=1;++I) for(int J=-1;J<=1;++J)
        {
            const auto P=Centre+I*A+J*B;
            const double Sample=Z(P.X,P.Y);
            Low=FMath::Min(Low,Sample);
            High=FMath::Max(High,Sample);
        }
        if(Low<2.6 || High-Low>3.9) return;
        const bool Large=Lot.Length*Lot.Width>188.f;
        const double Storeys=Lot.Height>2.?Lot.Height:
            Style.FRandRange(3.1f,4.1f)+(Large || Style.FRand()<.09f?2.6:0.);
        const double Top=High+Storeys;
        const FVector Base=Centre+FVector(0.,0.,Low-.91);
        const FVector Cap=Centre+FVector(0.,0.,Top);
        const FVector Corners[]={-A-B,A-B,A+B,-A+B};
        const auto Stucco=Surface(Style.RandBool()?0xbbb6a3:0xc1bcae)*Style.FRandRange(.69f,1.09f);
        const int Palette[]={0x9f5547,0x7d9297,0x6a767a,0x9b988a,0x7d837d,0x927468,0x859095};
        const auto Zinc=Surface(Palette[Style.RandRange(0,6)])*Style.FRandRange(.78f,1.12f);
        const FVector Ridge=Cap+FVector(0.,0.,FMath::Clamp(.22*Lot.Width,.75,3.4));
        const auto Hip=A*(Large?.83:.57);
        const FVector Peak[]={Ridge-Hip,Ridge+Hip,Ridge+Hip,Ridge-Hip};
        for(int I=0;I<4;++I)
        {
            const int J=(I+1)%4;
            const auto D=Cap+Corners[I];
            Face(Base+Corners[I],Base+Corners[J],Cap+Corners[J],Stucco,&D);
            const auto E=Peak[I];
            Face(D,Cap+Corners[J],Peak[J],Zinc,I%2?nullptr:&E);
        }
        // Restrict the extra glazing to the long walls of the larger lots.
        if(Large)
        {
            for(int S:{-1,1})
            {
                const auto Mid=Cap+S*(B+.055*Across)-FVector(0.,0.,1.36);
                const auto U=A*(S*.72);
                const FVector Rise(0.,0.,.48),D=Mid+U+Rise;
                Face(Mid+U-Rise,Mid-U-Rise,Mid-U+Rise,Surface(0x536266),&D);
            }
        }
    }

    // Apply the underlying cover to the original DEM only. Negative UV0.Y
    // selects the existing procedural crop rows. Coast positions, soundings
    // and the animated shoreline distance used by BankArt stay untouched.
    void Ground(AActor* Stage,const uint8* Mask)
    {
        TInlineComponentArray<UProceduralMeshComponent*> Parts;
        Stage->GetComponents(Parts);
        for(auto* Part:Parts)
        {
            auto* Mat=Cast<UMaterialInstanceDynamic>(Part->GetMaterial(0));
            const auto* Section=Part->GetProcMeshSection(0);
            if(!Mat || !Mat->Parent || Mat->Parent->GetFName()!=FName(TEXT("M_Land")) || !Section) continue;
            FProcMeshSection Land=*Section;
            for(auto& V:Land.ProcVertexBuffer)
            {
                const FVector P=V.Position*.01-W.Shift;
                const int32 I=FMath::RoundToInt((P.X+6500.)/27.);
                const int32 J=FMath::RoundToInt((P.Y+5800.)/27.);
                if(I<0 || I>=Columns || J<0 || J>=Rows || P.Z<=2.) continue;
                const int32 Kind=Mask[I+J*Columns];
                if(!Kind) continue;
                const auto Original=V.Color.ReinterpretAsLinear();
                const auto Noise=FMath::PerlinNoise2D({P.X/129.,P.Y/95.});
                const auto Alt=Surface(Kind==3?0x234231:Kind==2?0x38512f:
                    Noise>.06f?0x8d8e59:0x637b3c);
                const uint8 Alpha=V.Color.A;
                V.Color=FMath::Lerp(Original,Alt,Kind==3?.76f:Kind==2?.36f:.54f).ToFColor(false);
                V.Color.A=Alpha;
                V.UV0=FVector2D(1.,Kind==1?-.78:0.);
            }
            Part->SetProcMeshSection(0,Land);
            Grove.ShadeGround(Mat,4);
            return;
        }
    }

    bool Draw()
    {
        auto* Stage=W.World.Root();
        if(!Stage || Z(1704.,-30.)<1.) return false;
        TArray<uint8> File;
        const FString Path=FPaths::ProjectContentDir()/TEXT("Art/Localities/basco.wfb");
        if(!FFileHelper::LoadFileToArray(File,*Path) || File.Num()<=int32(sizeof(FHeader))) return false;
        FHeader H;
        FMemory::Memcpy(&H,File.GetData(),sizeof(H));
        if(FMemory::Memcmp(H.Magic,"WFB1",4) || H.Houses>4096 || H.Points>120000 ||
           H.Indices>360000 || !H.Points || !H.Indices || H.Indices%3 || H.Plants>120000) return false;
        const int32 Bytes=sizeof(FLot)*H.Houses+sizeof(FPoint)*H.Points+
            sizeof(uint32)*H.Indices+sizeof(FPlant)*H.Plants+Columns*Rows;
        TArray<uint8> Data;
        Data.SetNumUninitialized(Bytes);
        if(!FCompression::UncompressMemory(NAME_Zlib,Data.GetData(),Bytes,File.GetData()+sizeof(H),
            File.Num()-int32(sizeof(H)))) return false;
        const uint8* Lots=Data.GetData();
        const uint8* Points=Lots+H.Houses*sizeof(FLot);
        const uint8* Indices=Points+H.Points*sizeof(FPoint);
        const uint8* Plants=Indices+H.Indices*sizeof(uint32);
        const uint8* Mask=Plants+H.Plants*sizeof(FPlant);
        Skin.ProcVertexBuffer.Reserve(H.Points+H.Houses*32);
        Skin.ProcIndexBuffer.Reserve(H.Indices+H.Houses*48);
        // Road, main street, creek, runway, markings, apron and taxiway.
        constexpr int Palette[]={0x94958c,0x757a76,0x354c3d,0x737572,0xdeddd3,0xa29f90,0x81847d};
        constexpr double Lift[]={.073,.09,.044,.133,.158,.113,.102};
        for(uint32 I=0;I<H.Points;++I)
        {
            FPoint P;
            FMemory::Memcpy(&P,Points+I*sizeof(P),sizeof(P));
            if(!(FMath::Abs(P.X)<5700.f && P.Y> -3900.f && P.Y<11600.f &&
                 P.Finish>=0.f && P.Finish<7.f && P.Finish==float(int32(P.Finish))))
                return false;
            const int Kind=int(P.Finish);
            const double X=P.X,Y=P.Y;
            const FVector Normal=FVector(Z(X-2.,Y)-Z(X+2.,Y),Z(X,Y-2.)-Z(X,Y+2.),4.).GetSafeNormal();
            Vertex({X,Y,Z(X,Y)+Lift[Kind]},Normal,Surface(Palette[Kind]));
        }
        Skin.ProcIndexBuffer.SetNumUninitialized(H.Indices);
        FMemory::Memcpy(Skin.ProcIndexBuffer.GetData(),Indices,H.Indices*sizeof(uint32));
        for(uint32 K:Skin.ProcIndexBuffer) if(K>=H.Points) return false;
        for(uint32 I=0;I<H.Houses;++I)
        {
            FLot Lot;
            FMemory::Memcpy(&Lot,Lots+I*sizeof(Lot),sizeof(Lot));
            if(!(FMath::Abs(Lot.X)<5000.f && Lot.Y> -3800.f && Lot.Y<11500.f && FMath::Abs(Lot.Yaw)<=180.f &&
                Lot.Width>2.f && Lot.Width<50.f && Lot.Length>2.f && Lot.Length<80.f &&
                Lot.Height>=0.f && Lot.Height<12.f)) return false;
            House(Lot);
        }
        for(uint32 I=0;I<H.Plants;++I)
        {
            FPlant Stem;
            FMemory::Memcpy(&Stem,Plants+I*sizeof(Stem),sizeof(Stem));
            const double X=.25*Stem.X4,Y=.25*Stem.Y4;
            const double Height=Z(X,Y);
            if(Height<4. || Stem.Height>180 || Stem.Height<12 || Stem.Family>3) continue;
            const auto Type=Stem.Family==0?FFieldGrove::Brush:
                Stem.Family==1?FFieldGrove::Almond:
                Style.RandBool()?FFieldGrove::Broadleaf:FFieldGrove::Laurel;
            constexpr double Tops[]={11.90,13.,11.84,9.65,12.12,5.70};
            const double Root=Stem.Family==0?.26:.56;
            const double Size=(.1*Stem.Height+Root)/Tops[Type];
            const double Breadth=FMath::Clamp(Size*.79+.38,.67,1.57)*Style.FRandRange(.88f,1.15f);
            Grove.Plant(Type,W.Shift+FVector(X,Y,Height-Root),Style.FRandRange(-180.f,180.f),
                Breadth,Size);
        }
        Ground(Stage,Mask);
        auto* Solid=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid"));
        if(!Solid) return false;
        auto* Part=NewObject<UProceduralMeshComponent>(Stage);
        Stage->AddInstanceComponent(Part);
        Part->SetupAttachment(Stage->GetRootComponent());
        Part->SetMobility(EComponentMobility::Movable);
        Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Part->SetCanEverAffectNavigation(false);
        Part->SetProcMeshSection(0,Skin);
        Part->SetMaterial(0,Solid);
        Part->RegisterComponent();
        Grove.Submit(Stage,Solid);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor Basco %u lots %u plants %u surface triangles"),
            H.Houses,H.Plants,H.Indices/3);
        return true;
    }
};

void Basco(const FBackdrop& W,FRandomStream& Dice,const FCoastGrid& Survey)
{
    FBascoTown Town{W,Survey,{},{}};
    if(!Town.Draw())
    {
        UE_LOG(LogTemp,Warning,TEXT("Basco scenery unavailable. Using graded strip only."));
        const FVector2D A(1704.,-30.),B(2715.,-733.);
        for(int I=0;I<50;++I)
        {
            const auto P=FMath::Lerp(A,B,I/50.),Q=FMath::Lerp(A,B,(I+1)/50.);
            const double Z=FMath::Max(Town.Z(P.X,P.Y),Town.Z(Q.X,Q.Y));
            Strip(W,P,Q,29.,Z-1.45,1.51,0x717572);
            if(I%2==0) Strip(W,P,Q,.8,Z+.06,.018,0xd7dbd2);
        }
    }
    Mole(W,Dice,{767,56},{557,46},14);
    Mole(W,Dice,{556,46},{550,-97},12);
}

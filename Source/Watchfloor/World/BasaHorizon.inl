// Beyond the detailed height map for crowns, the relief atlas still
// records forest cover. Sparse groups soften the transition at the two
// outer edges of the valley. Reuse the normal grove and shade batches.
if(Scene==0)
{
    FRandomStream EdgeTrees(82614);
    int32 Added=0;
    for(int Side:{-1,1})
    for(double Row=2886.;Row<4170.;Row+=29.)
    for(double Column=-1900.;Column<5900.;Column+=29.)
    {
        const double X=Column+EdgeTrees.FRandRange(-12.f,12.f);
        const double Y=Side*(Row+EdgeTrees.FRandRange(-12.f,12.f));
        const float Fade=(1.f-Ramp(3380.,4170.,FMath::Abs(Y)))*
                         (1.f-Ramp(3240.,3900.,FMath::Abs(X-2000.)));
        if(EdgeTrees.FRand()>=Fade) continue;
        const auto& Centre=Survey.Nearest(X,Y);
        if(Centre.Cover!=10 || Centre.Shore<6) continue;
        const int32 Count=EdgeTrees.RandRange(1,3);
        const float Bearing=EdgeTrees.FRandRange(-180.f,180.f);
        for(int32 I=0;I<Count;++I)
        {
            const double Angle=FMath::DegreesToRadians(Bearing+I*126.);
            const double Radius=I?EdgeTrees.FRandRange(7.f,11.f):0.;
            const double U=X+Radius*FMath::Cos(Angle);
            const double V=Y+Radius*FMath::Sin(Angle);
            // A 3.6 m gap between adjacent sample cells keeps trunks
            // separated without allocating a second occupancy map.
            if(FMath::Abs(V)<2884. || FMath::Abs(U-Column)>12.7 ||
               FMath::Abs(V-Side*Row)>12.7) continue;
            const auto& Cell=Survey.Nearest(U,V);
            if(Cell.Cover!=10 || Cell.Shore<6) continue;
            const double GroundZ=SurfaceHeight(U,V);
            if(GroundZ<2.-Survey.Datum) continue;
            const float HeightScale=EdgeTrees.FRandRange(.57f,1.08f);
            const float Spread=EdgeTrees.FRandRange(1.07f,1.51f);
            const auto Species=EdgeTrees.RandBool()?FFieldGrove::Broadleaf:FFieldGrove::Laurel;
            Plants.Plant(Species,{U,V,GroundZ-.42},EdgeTrees.FRandRange(-180.f,180.f),
                         Spread,HeightScale);
            ++Added;
        }
    }
    UE_LOG(LogTemp,Display,TEXT("Watchfloor Basa forest edge %d trees"),Added);

    // Narrow tree silhouettes beyond the measured valley crop. WFH1 uses
    // the original WorldCover and DEM tiles, with local WRI height samples.
    // Keep the mesh separate from terrain elevation and from the near RNG.
    auto AddRidgeCrowns=[&]() -> int32
    {
        TArray<uint8> RidgeFile;
        const FString RidgePath=FPaths::ProjectContentDir()/TEXT("Art/Relief/Basa.wfh");
        if(!FFileHelper::LoadFileToArray(RidgeFile,*RidgePath) || RidgeFile.Num()<8 ||
           FMemory::Memcmp(RidgeFile.GetData(),"WFH1",4)) return 0;
        struct FCrest { int16 X,Y; uint8 Metres,Flags; };
        static_assert(sizeof(FCrest)==6);
        int32 N;
        FMemory::Memcpy(&N,RidgeFile.GetData()+4,4);
        if(N<1 || N>8192 || RidgeFile.Num()!=8+N*6) return 0;
        auto ReadCrest=[&](int32 I)
        {
            FCrest C;
            FMemory::Memcpy(&C,RidgeFile.GetData()+8+I*6,6);
            return C;
        };
        // Validate the whole stream before submitting any transforms.
        for(int32 I=0;I<N;++I)
        {
            const FCrest C=ReadCrest(I);
            const int32 SideM=FMath::Abs(int32(C.Y));
            if(C.X<6000 || C.X>22110 || SideM>16510 || (C.X<10560 && SideM<2888) ||
               C.Metres<4 || C.Metres>28 || (C.Flags&3)>2) return 0;
        }
        constexpr float CrownTop[]={11.90f,13.f,11.84f};
        for(int32 I=0;I<N;++I)
        {
            const FCrest C=ReadCrest(I);
            const double X=C.X,Y=C.Y;
            const auto Species=FFieldGrove::EPlant(C.Flags&3);
            const float Heading=((C.Flags>>2)&31)*11.25f;
            // GLO-30 already includes some of the upper canopy. Retain
            // a partial envelope above it and sit the root in the mesh.
            const float Vertical=(.70f*C.Metres+.42f)/CrownTop[Species];
            const float Spread=1.38f*FMath::Clamp(.49f+.53f*Vertical,.59f,1.38f);
            Plants.Plant(Species,{X,Y,SurfaceHeight(X,Y)-.42},Heading,Spread,Vertical);
        }
        return N;
    };
    const int32 RidgeCrowns=AddRidgeCrowns();
    if(RidgeCrowns>0)
    {
        UE_LOG(LogTemp,Display,TEXT("Watchfloor Basa forest crest %d trees"),RidgeCrowns);
    }
    else
    {
        UE_LOG(LogTemp,Warning,TEXT("Watchfloor missing or invalid forest crest. Retaining local Basa groves."));
    }
}

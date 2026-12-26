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
}

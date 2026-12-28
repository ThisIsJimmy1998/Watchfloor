// Called inside FCoastGrid::BuildMesh after Point, before the WFL1 cell loop.
// WFE1 uses the same east/south metre frame, pigment and sea datum as WFL1.
// Validate before appending so an unavailable shell preserves the original tile.
const int32 FirstColumn=[&]() -> int32
{
    if(Zone!=1 && Zone!=5) return 0;
    struct FEdgeHeader { uint8 Magic[4]; int32 Site,NX,NY,X0,Y0,Step,Joined,Count,Indices; };
    struct FEdgePoint { int32 X,Y; int16 Z4; uint8 R,G,B; int8 East,South,Up; };
    static_assert(sizeof(FEdgeHeader)==40 && sizeof(FEdgePoint)==16);
    const FString Path=FPaths::ProjectContentDir()/TEXT("Art/Localities")/
        (Zone==1?TEXT("yulin.wfe"):TEXT("yulin-west.wfe"));
    TArray<uint8> Encoded;
    if(!FFileHelper::LoadFileToArray(Encoded,*Path) || Encoded.Num()<=int32(sizeof(FEdgeHeader))) return 0;
    FEdgeHeader Info;
    FMemory::Memcpy(&Info,Encoded.GetData(),sizeof(Info));
    if(FMemory::Memcmp(Info.Magic,"WFE1",4) || Info.Site!=Zone || Info.NX!=W || Info.NY!=H ||
        Info.X0!=Left || Info.Y0!=Top || Info.Step!=Cell || Info.Joined<=0 || Info.Joined>2*(W+H-2) ||
        Info.Count<=Info.Joined || Info.Count>270000 || Info.Indices<3 ||
        Info.Indices%3 || Info.Indices>Info.Count*6) return 0;
    const int32 Body=Info.Count*int32(sizeof(FEdgePoint));
    const int32 Bytes=Body+Info.Indices*4;
    TArray<uint8> Raw;
    Raw.SetNumZeroed(Bytes);
    if(!FCompression::UncompressMemory(NAME_Zlib,Raw.GetData(),Bytes,
        Encoded.GetData()+sizeof(Info),Encoded.Num()-int32(sizeof(Info)))) return 0;
    const auto* Pts=reinterpret_cast<const FEdgePoint*>(Raw.GetData());
    const auto* Faces=reinterpret_cast<const uint32*>(Raw.GetData()+Body);
    // The legacy polygon clip marked only these terminal columns as water.
    const int32 Trim=Zone==1?1:4;
    const int32 X0=Left+Trim*Cell,X1=Left+(W-1)*Cell,Y1=Top+(H-1)*Cell;
    if(Cell<=0 || W<=Trim || H<2) return 0;
    for(int32 J=0;J<H;++J) for(int32 I=0;I<Trim;++I)
        if(Level[J*W+I]>-2.) return 0;
    for(int32 I=0;I<Info.Count;++I)
    {
        const auto& P=Pts[I];
        if(P.X< -214000 || P.X>214000 || P.Y< -258000 || P.Y>258000 || P.Z4< -20 || P.Z4>8000 || P.Up<=0)
            return 0;
        if(I<Info.Joined)
        {
            if(P.X<X0 || P.X>X1 || P.Y<Top || P.Y>Y1 || (P.X-X0)%Cell || (P.Y-Top)%Cell ||
                (P.X!=X0 && P.X!=X1 && P.Y!=Top && P.Y!=Y1)) return 0;
            const int32 K=(P.Y-Top)/Cell*W+(P.X-Left)/Cell;
            if(FMath::Max(-7.,Elevation(K))!=P.Z4*.25-2.) return 0;
        }
        else if(P.X>=X0 && P.X<=X1 && P.Y>=Top && P.Y<=Y1) return 0;
    }
    for(int32 I=0;I<Info.Indices;++I)
        if(Faces[I]>=uint32(Info.Count)) return 0;

    // Both surveys include the full island. On a wide image, the coarse
    // continuation of one can rise through the other basin's ships. Read
    // only the other height grid, keeping a single land and ocean mesh.
    FCoastGrid Basin;
    if(OtherBasin.IsSet())
    {
        const FString File=FPaths::ProjectContentDir()/TEXT("Art/Localities")/
            (Zone==1?TEXT("yulin-west.wft"):TEXT("yulin.wft"));
        if(Basin.LoadGrid(File)) Basin.Shift=OtherBasin.GetValue();
    }
    TArray<uint32> Map;
    Map.Reserve(Info.Count);
    // AppendLand follows this shell with the detailed harbour grid.
    // Reserve both together, allowing two perimeter rows for wet
    // neighbours and the inlet cuts. Avoid copying the full island when
    // appending the first unshared harbour cell.
    const int32 HarbourBudget=DrySamples+4*(W+H);
    Skin.ProcVertexBuffer.Reserve(Info.Count+HarbourBudget);
    Skin.ProcIndexBuffer.Reserve(Info.Indices+6*HarbourBudget);
    for(int32 I=0;I<Info.Count;++I)
    {
        const auto& P=Pts[I];
        const bool Shared=I<Info.Joined;
        const int32 Id=Shared?Point((P.Y-Top)/Cell*W+(P.X-Left)/Cell):Skin.ProcVertexBuffer.AddDefaulted();
        Map.Add(uint32(Id));
        auto& V=Skin.ProcVertexBuffer[Id];
        // Replace the one-sided lighting gradient at the former clipped edge.
        V.Normal=FVector(P.East,P.South,P.Up).GetSafeNormal();
        V.Tangent=FProcMeshTangent(FVector(V.Normal.Z,0.,-V.Normal.X).GetSafeNormal(),false);
        if(Shared) continue;
        double Z=P.Z4*.25-2.;
        const double X=Shift.X+P.X,Y=Shift.Y+P.Y;
        FLinearColor Paint=FLinearColor::FromSRGBColor(FColor(P.R,P.G,P.B));
        if(Basin.W>0)
        {
            const double R2=FMath::Square(X-Basin.Shift.X)+FMath::Square(Y-Basin.Shift.Y);
            if(R2<2600.*2600.)
            {
                const double T=1.-FMath::SmoothStep(1400.,2600.,FMath::Sqrt(R2));
                const int32 K=Basin.Index(X,Y);
                const double Bed=FMath::Max(-7.,Basin.Height(X,Y));
                // Lower excess relief only. Never raise waterline vertices
                // around holes in the outer mesh or touch its joined rim.
                if(K!=INDEX_NONE && Bed<Z)
                {
                    Z=FMath::Lerp(Z,Bed,T);
                    Paint=FMath::Lerp(Paint,Basin.Pigment(K),float(T));
                    const double S=Basin.Cell;
                    const FVector N(Basin.Height(X-S,Y)-Basin.Height(X+S,Y),
                                    Basin.Height(X,Y-S)-Basin.Height(X,Y+S),2.*S);
                    V.Normal=FMath::Lerp(V.Normal,N.GetSafeNormal(),T).GetSafeNormal();
                    V.Tangent=FProcMeshTangent(FVector(V.Normal.Z,0.,-V.Normal.X).GetSafeNormal(),false);
                }
            }
        }
        const double Drop=WatchHorizon::Drop(X,Y);
        // Submerged vertices terminate below the interpolated ocean
        // surface, including the wider water cells on the far coast.
        const double Seabed=Z<=-2. ? FMath::Min(12.,.04*Drop) : 0.;
        V.Position=FVector(X,Y,Z-Drop-Seabed)*100.;
        if(Drop>0.)
        {
            const double Distance=FMath::Sqrt(X*X+Y*Y);
            const double Slope=(Distance-52500.)/(6371000.*Distance);
            V.Normal=(V.Normal+FVector(X,Y,0.)*(V.Normal.Z*Slope)).GetSafeNormal();
            V.Tangent=FProcMeshTangent(FVector(V.Normal.Z,0.,-V.Normal.X).GetSafeNormal(),false);
        }
        HainanSurface(V,Paint,Z);
        Skin.SectionLocalBox+=V.Position;
    }
    for(int32 I=0;I<Info.Indices;++I) Skin.ProcIndexBuffer.Add(Map[Faces[I]]);
    return Trim;
}();

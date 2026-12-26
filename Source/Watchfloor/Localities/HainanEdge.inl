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
        Info.Count<=Info.Joined || Info.Count>180000 || Info.Indices<3 ||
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

    TArray<uint32> Map;
    Map.Reserve(Info.Count);
    Skin.ProcVertexBuffer.Reserve(Info.Count);
    Skin.ProcIndexBuffer.Reserve(Info.Indices);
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
        const double Z=P.Z4*.25-2.;
        const double X=Shift.X+P.X,Y=Shift.Y+P.Y;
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
        FLinearColor Paint=FLinearColor::FromSRGBColor(FColor(P.R,P.G,P.B));
        const bool Green=Paint.G>Paint.R*1.08f && Paint.G>Paint.B;
        V.UV0=FVector2D(Green?1.:2.,0.);
        if(Z<=-2.) Paint=FLinearColor::FromSRGBColor(FColor(138,139,113));
        else if(Green && Z>4.5) Paint=Paint*1.02f+FLinearColor(.005f,.017f,.013f);
        else if(Green) Paint=Paint*1.4f+FLinearColor(.007,.015,.006);
        else Paint=Paint*.96f+FLinearColor(.018,.018,.014);
        Paint.A=.87f;
        V.Color=Paint.ToFColor(false);
        Skin.SectionLocalBox+=V.Position;
    }
    for(int32 I=0;I<Info.Indices;++I) Skin.ProcIndexBuffer.Add(Map[Faces[I]]);
    return Trim;
}();

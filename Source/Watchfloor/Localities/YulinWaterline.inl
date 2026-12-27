// Along the mapped eastern inlet, one 20 m triangle can cover 30 sensor
// pixels. Split only the triangles crossing the tide line. Each original
// vertex keeps its position, including the graded quay and all dry roads.
const bool TraceInlet=Zone==1 && W==451 && H==441 && Left==-4600 && Top==-3400 && Cell==20;
TMap<uint64,uint32> InletHits;
const auto InletEdge=[&](uint32 A,uint32 B) -> uint32
{
    const uint32 Low=FMath::Min(A,B),High=FMath::Max(A,B);
    const uint64 Key=(uint64(Low)<<32)|High;
    if(const auto* Found=InletHits.Find(Key)) return *Found;
    const auto& P=Skin.ProcVertexBuffer[Low];
    const auto& Q=Skin.ProcVertexBuffer[High];
    const FVector2D U(P.Position.X*.01-Shift.X,P.Position.Y*.01-Shift.Y);
    const FVector2D V(Q.Position.X*.01-Shift.X,Q.Position.Y*.01-Shift.Y);
    // Keep clear of the service grade and the mapped coast road.
    if(FMath::Min(U.X,V.X)<999.9 || FMath::Max(U.X,V.X)>1260.1) return MAX_uint32;
    static constexpr double Line[][2]={
#include "YulinOutline.inl"
    };
    const auto Cross=[](FVector2D R,FVector2D S){ return R.X*S.Y-R.Y*S.X; };
    double Hit=-1.;
    for(int32 J=1;J<int32(UE_ARRAY_COUNT(Line));++J)
    {
        const FVector2D L(Line[J-1][0],Line[J-1][1]),R(Line[J][0],Line[J][1]);
        const double Det=Cross(V-U,R-L);
        if(FMath::Abs(Det)<1.e-7) continue;
        const double T=Cross(L-U,R-L)/Det;
        const double S=Cross(L-U,V-U)/Det;
        if(S<0. || S>=1. || T<.01 || T>.99) continue;
        if(Hit>=0.) return MAX_uint32;
        Hit=T;
    }
    if(Hit<0.) return MAX_uint32;
    // Share each intersection across both adjoining faces. The new point
    // lies inside the original XY edge and at the mesh's exact water level.
    auto Shore=P;
    Shore.Position=P.Position+(Q.Position-P.Position)*Hit;
    Shore.Position.Z=-200.;
    Shore.Normal=(P.Normal+(Q.Normal-P.Normal)*Hit).GetSafeNormal();
    Shore.Tangent=FProcMeshTangent(FVector(Shore.Normal.Z,0.,-Shore.Normal.X).GetSafeNormal(),false);
    Shore.UV0=P.UV0+(Q.UV0-P.UV0)*Hit;
    Shore.Color=FMath::Lerp(P.Color.ReinterpretAsLinear(),Q.Color.ReinterpretAsLinear(),float(Hit)).ToFColor(false);
    const uint32 Id=Skin.ProcVertexBuffer.Add(Shore);
    InletHits.Add(Key,Id);
    return Id;
};
const auto InletFace=[&](uint32 A,uint32 B,uint32 C)
{
    const auto Wet=[&](uint32 K){ return Skin.ProcVertexBuffer[K].Position.Z<=-200.; };
    auto& Indices=Skin.ProcIndexBuffer;
    if(Wet(A)==Wet(B) && Wet(A)==Wet(C)) { Indices.Append({A,B,C}); return; }
    // Rotate the single wet or dry vertex to A without changing winding.
    if(Wet(A)==Wet(B)) { const uint32 K=C; C=B; B=A; A=K; }
    else if(Wet(A)==Wet(C)) { const uint32 K=A; A=B; B=C; C=K; }
    const uint32 E=InletEdge(A,B),F=InletEdge(A,C);
    if(E!=MAX_uint32 && F!=MAX_uint32) Indices.Append({A,E,F,E,B,C,E,C,F});
    else if(E!=MAX_uint32) Indices.Append({A,E,C,E,B,C});
    else if(F!=MAX_uint32) Indices.Append({A,B,F,F,B,C});
    else Indices.Append({A,B,C});
};

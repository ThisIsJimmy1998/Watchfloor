// The dry/wet sign in the 10 m terrain grid comes from the largest
// coastline polygon. Recover the actual tide crossings and small outcrop
// from those same map coordinates in the existing land mesh batch.
namespace FieryStrand
{
#include "FieryBeach.inl"
constexpr int32 Count=UE_ARRAY_COUNT(Beach);
constexpr int32 Return=24;
inline FVector2D Point(int32 I)
{
    return {Beach[I%Count][0],Beach[I%Count][1]};
}
inline double Cross(FVector2D A,FVector2D B) { return A.X*B.Y-A.Y*B.X; }

inline float SandCover(FVector2D P)
{
    // Preserve the head of the pier and all inland roads. Fade up over
    // the first several metres seaward of the mapped vegetation edge.
    if(P.X<2014. || P.X>2360. || P.Y< -349. || P.Y>434. ||
        (P.X>2348. && P.Y> -226. && P.Y< -186.)) return 0.f;
    bool Inside=false;
    double Best=1.e8;
    for(int32 I=0;I<Count;++I)
    {
        const auto A=Point(I),B=Point(I+1);
        const auto D=B-A;
        if((A.Y>P.Y)!=(B.Y>P.Y) && P.X<A.X+(P.Y-A.Y)*D.X/D.Y) Inside=!Inside;
        if(I>=Return) continue;
        const auto Q=P-A;
        Best=FMath::Min(Best,(Q-D*FMath::Clamp(FVector2D::DotProduct(Q,D)/D.SizeSquared(),0.,1.)).SizeSquared());
    }
    return Inside?.93f*FMath::SmoothStep(1.f,58.f,float(Best)):0.f;
}

inline bool Trace(FProcMeshSection& Land,FVector Shift)
{
    TMap<uint64,uint32> Cache;
    auto& V=Land.ProcVertexBuffer;
    const auto Cut=[&](uint32 A,uint32 B)->uint32
    {
        const uint32 I=FMath::Min(A,B),J=FMath::Max(A,B);
        const uint64 Key=(uint64(I)<<32)|J;
        if(const auto* Existing=Cache.Find(Key)) return *Existing;
        const auto& P=V[I];
        const auto& Q=V[J];
        const auto Start=P.Position*.01-Shift;
        if(Start.X<2000. || Start.X>2370. || Start.Y< -360. || Start.Y>450.) return MAX_uint32;
        const FVector2D U(Start.X,Start.Y);
        const FVector2D D((Q.Position.X-P.Position.X)*.01,(Q.Position.Y-P.Position.Y)*.01);
        double T=-1.;
        for(int32 K=Return;K<Count;++K)
        {
            const auto R=Point(K)-U,S=Point(K+1)-Point(K);
            const double Det=Cross(D,S);
            if(FMath::Abs(Det)<1.e-7) continue;
            const double Along=Cross(R,S)/Det,Across=Cross(R,D)/Det;
            if(Across<0. || Across>=1. || Along<.02 || Along>.98) continue;
            if(T>=0.) return MAX_uint32;
            T=Along;
        }
        if(T<0.) return MAX_uint32;
        const auto Hit=U+D*T;
        if(Hit.X>2348. && Hit.Y> -226. && Hit.Y< -186.) return MAX_uint32;
        auto New=P;
        New.Position=P.Position+(Q.Position-P.Position)*T;
        New.Position.Z=-200.;
        New.Normal=(P.Normal+(Q.Normal-P.Normal)*T).GetSafeNormal();
        New.Tangent=FProcMeshTangent(FVector(New.Normal.Z,0.,-New.Normal.X).GetSafeNormal(),false);
        New.UV0=P.UV0+(Q.UV0-P.UV0)*T;
        New.Color=FMath::Lerp(P.Color.ReinterpretAsLinear(),Q.Color.ReinterpretAsLinear(),float(T)).ToFColor(false);
        const uint32 Id=V.Add(New);
        Cache.Add(Key,Id);
        return Id;
    };
    // Rotating the unique dry or wet vertex to A preserves face winding.
    // Intersections are shared by both incident triangles.
    const auto Faces=MoveTemp(Land.ProcIndexBuffer);
    auto& Out=Land.ProcIndexBuffer;
    Out.Reserve(Faces.Num()+1800);
    const auto Wet=[&](uint32 K){return V[K].Position.Z<=-200.;};
    for(int32 K=0;K+2<Faces.Num();K+=3)
    {
        uint32 A=Faces[K],B=Faces[K+1],C=Faces[K+2];
        if(Wet(A)==Wet(B) && Wet(A)==Wet(C)) { Out.Append({A,B,C}); continue; }
        const auto Rotate=[](uint32& I,uint32& J,uint32& L){ const uint32 N=I; I=J; J=L; L=N; };
        if(Wet(A)==Wet(B)) Rotate(A,C,B);
        else if(Wet(A)==Wet(C)) Rotate(A,B,C);
        const uint32 E=Cut(A,B),F=Cut(A,C);
        if(E!=MAX_uint32 && F!=MAX_uint32) Out.Append({A,E,F,E,B,C,E,C,F});
        else if(E!=MAX_uint32) Out.Append({A,E,C,E,B,C});
        else if(F!=MAX_uint32) Out.Append({A,B,F,F,B,C});
        else Out.Append({Faces[K],Faces[K+1],Faces[K+2]});
    }
    return Cache.Num()>0;
}

inline void Outcrop(FProcMeshSection& Land,FVector Shift)
{
    // A separate eight-point coastline occurs twice in the source chart.
    // Use a single low, weathered cap within that footprint. Its relief is
    // illustrative, below the level of the reclaimed ground. No structures.
    constexpr int32 N=UE_ARRAY_COUNT(Rock);
    FVector2D Centre(0.,0.);
    for(const auto& P:Rock) Centre=Centre+FVector2D(P[0],P[1])*(1./N);
    auto Vertex=[&](FVector2D P,double Z,int RGB)
    {
        FProcMeshVertex V;
        V.Position=(Shift+FVector(P.X,P.Y,Z))*100.;
        V.Normal=FVector(0.,0.,1.);
        V.Tangent=FProcMeshTangent(FVector(1.,0.,0.),false);
        V.UV0=FVector2D(2.,2.);
        V.Color=Surface(RGB).ToFColor(false);
        Land.SectionLocalBox+=V.Position;
        return uint32(Land.ProcVertexBuffer.Add(V));
    };
    const uint32 Top=Vertex(Centre,-1.06,0xc3bca8);
    for(int32 K=0;K<N;++K)
    {
        const FVector2D Ring(Rock[K][0],Rock[K][1]);
        Vertex(Centre+(Ring-Centre)*.69,-1.43+.08*(K%3),K%2?0xa99e8a:0xb1ab95);
        Vertex(Ring,-2.,0x796f62);
        Vertex(Centre+(Ring-Centre)*1.13,-2.77,0x605f54);
    }
    for(int32 K=0;K<N;++K)
    {
        const uint32 A=Top+1+3*K,B=Top+1+3*((K+1)%N);
        Land.ProcIndexBuffer.Append({Top,A,B,A,A+1,B+1,A,B+1,B,A+1,A+2,B+2,A+1,B+2,B+1});
    }
}
}

#pragma once
#include "FieldAtlas.h"

// WFD1 stores deviations from the exact triangles of the regional mesh.
// An unsplit adjacent cell always has a zero-deviation shared edge.
class FCliffDetail
{
    struct FPatch { int32 Cell; int16 Height[64]; };
    TArray<FPatch> Patches;
    TArray<int32> Lookup;
    static constexpr int32 Stride=FFieldAtlas::Width;
public:
    bool Load()
    {
        static_assert(sizeof(FPatch)==132);
        TArray<uint8> Data;
        if(!FFileHelper::LoadFileToArray(Data,*(FPaths::ProjectContentDir()/TEXT("Art/Relief/Andersen.wfd"))) ||
           Data.Num()<=8 || FMemory::Memcmp(Data.GetData(),"WFD1",4)) return false;
        int32 Count;
        FMemory::Memcpy(&Count,Data.GetData()+4,4);
        if(Count<=0 || Count>7010) return false;
        Patches.SetNumUninitialized(Count);
        if(!FCompression::UncompressMemory(NAME_Zlib,Patches.GetData(),sizeof(FPatch)*Count,
            Data.GetData()+8,Data.Num()-8)) return false;
        for(int32 I=0;I<Count;I++)
        {
            const int32 K=Patches[I].Cell;
            if(K<0 || K>=Stride*(FFieldAtlas::Rows-1) || K%Stride>=Stride-1 ||
               (I && Patches[I-1].Cell>=K)) return false;
        }
        Lookup.Init(INDEX_NONE,Stride*FFieldAtlas::Rows);
        for(int32 I=0;I<Count;I++) Lookup[Patches[I].Cell]=I;
        UE_LOG(LogTemp,Display,TEXT("Watchfloor lidar %d detailed coastal cells"),Count);
        return true;
    }
    bool Split(int32 K) const {return Lookup.IsValidIndex(K) && Lookup[K]!=INDEX_NONE;}

    double Offset(double X,double Y) const
    {
        if(Lookup.IsEmpty()) return 0.;
        const auto UV=FFieldAtlas::Coordinates(X,Y);
        const int32 I=int32(UV.X), J=int32(UV.Y), K=I+Stride*J;
        if(!Split(K)) return 0.;
        const double U=(UV.X-I)*7., V=(UV.Y-J)*7.;
        const int32 S=int32(U), T=int32(V);
        const double A=U-S,B=V-T;
        const auto* H=Patches[Lookup[K]].Height+8*T+S;
        return ((1.-FMath::Max(A,B))*H[0]+FMath::Max(0.,A-B)*H[1]+
            FMath::Max(0.,B-A)*H[8]+FMath::Min(A,B)*H[9])/64.;
    }

    template<typename TMesh>
    void Add(TMesh& Mesh) const
    {
        if(Lookup.IsEmpty()) return;
        Mesh.Reserve(Mesh.P.Num()+Patches.Num()*64,Mesh.Indices.Num()+Patches.Num()*294);
        const int32 OriginIndex=Mesh.P.Num();
        for(const auto& Patch:Patches)
        {
            const int32 K=Patch.Cell;
            const FVector Origin=Mesh.P[K]*.01;
            for(int32 V=0;V<=7;V++) for(int32 U=0;U<=7;U++)
            {
                const double A=double(U)/7., B=double(V)/7.;
                const double C0=1.-FMath::Max(A,B), C1=FMath::Max(0.,A-B);
                const double C2=FMath::Max(0.,B-A), C3=FMath::Min(A,B);
                const double Z=(Mesh.P[K].Z*C0+Mesh.P[K+1].Z*C1+Mesh.P[K+Stride].Z*C2+
                    Mesh.P[K+Stride+1].Z*C3)*.01+Patch.Height[8*V+U]/64.;
                const auto Hue=Mesh.Colors[K].ReinterpretAsLinear()*float(C0)+
                    Mesh.Colors[K+1].ReinterpretAsLinear()*float(C1)+
                    Mesh.Colors[K+Stride].ReinterpretAsLinear()*float(C2)+
                    Mesh.Colors[K+Stride+1].ReinterpretAsLinear()*float(C3);
                const int32 Id=Mesh.Vertex({Origin.X+2.*U,Origin.Y+2.*V,Z},FVector::UpVector,
                    Hue,2,.94f);
                if(U && V) Mesh.Indices.Append({Id-9,Id,Id-8,Id-9,Id-1,Id});
            }
        }
        // Central differences extend across shared boundaries so a vertex
        // on either patch receives the same normal in grazing sunlight.
        for(const auto& Patch:Patches)
        {
            const int32 K=Patch.Cell;
            auto Base=[&](int32 Cell){return OriginIndex+Lookup[Cell]*64;};
            for(int32 V=0;V<=7;V++) for(int32 U=0;U<=7;U++)
            {
                const int32 P=Base(K)+8*V+U;
                const int32 Left=U>0?P-1:Split(K-1)?Base(K-1)+8*V+6:P;
                const int32 Right=U<7?P+1:Split(K+1)?Base(K+1)+8*V+1:P;
                const int32 Up=V>0?P-8:Split(K-Stride)?Base(K-Stride)+48+U:P;
                const int32 Down=V<7?P+8:Split(K+Stride)?Base(K+Stride)+8+U:P;
                const auto T=(Mesh.P[Right]-Mesh.P[Left]).GetSafeNormal();
                const auto Across=Mesh.P[Down]-Mesh.P[Up];
                Mesh.N[P]=FVector::CrossProduct(T,Across).GetSafeNormal();
                Mesh.Tangents[P]=FProcMeshTangent(T,false);
            }
        }
    }
};

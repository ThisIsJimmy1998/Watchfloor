#pragma once
#include "FieldAtlas.h"

// Optional distant terrain from Tools/Geography/ridges.py. Subdivision counts
// follow the actual metre span of each WFT2 cell independently along X and Y.
class FRidgeDetail
{
    struct FPatch { int32 Cell,Start; int16 SX,SY; };
    TArray<FPatch> Patches;
    TArray<int16> Delta;
    TArray<int32> Lookup;
    static constexpr int32 Row=FFieldAtlas::Width;
    static constexpr int32 Rows=FFieldAtlas::Rows;

    static int32 Index(const FPatch& Patch,int32 I,int32 J)
    {
        return Patch.Start+I+J*(Patch.SX+1);
    }
    double Level(const FPatch& Patch,int32 I,int32 J,const TArray<float>& Grid) const
    {
        const int32 K=Patch.Cell;
        const double A=double(I)/Patch.SX,B=double(J)/Patch.SY;
        const double Base=(1.-FMath::Max(A,B))*Grid[K]+FMath::Max(0.,A-B)*Grid[K+1]+
            FMath::Max(0.,B-A)*Grid[K+Row]+FMath::Min(A,B)*Grid[K+Row+1];
        return Base+Delta[Index(Patch,I,J)]/16.;
    }

public:
    bool Load(int32 Scene)
    {
        struct FHeader { uint8 Magic[4]; int32 Site,Count,Nodes; };
        static_assert(sizeof(FHeader)==16 && sizeof(FPatch)==12);
        constexpr const TCHAR* Names[]={TEXT("Basa.wfp"),TEXT("Bautista.wfp"),TEXT("Andersen.wfp")};
        if(Scene<0 || Scene>2) return false;
        TArray<uint8> File;
        const FString Path=FPaths::ProjectContentDir()/TEXT("Art/Relief")/Names[Scene];
        if(!FFileHelper::LoadFileToArray(File,*Path) || File.Num()<=int32(sizeof(FHeader))) return false;
        FHeader Info;
        FMemory::Memcpy(&Info,File.GetData(),sizeof(Info));
        if(FMemory::Memcmp(Info.Magic,"WFP1",4) || Info.Site!=Scene || Info.Count<=0 ||
           Info.Count>15000 || Info.Nodes<=0 || Info.Nodes>320000) return false;
        const int32 TableBytes=Info.Count*int32(sizeof(FPatch));
        const int32 Bytes=TableBytes+Info.Nodes*2;
        TArray<uint8> Raw;
        Raw.SetNumZeroed(Bytes);
        if(!FCompression::UncompressMemory(NAME_Zlib,Raw.GetData(),Bytes,
            File.GetData()+sizeof(Info),File.Num()-int32(sizeof(Info)))) return false;
        const auto* Table=reinterpret_cast<const FPatch*>(Raw.GetData());
        int32 Next=0;
        for(int32 I=0;I<Info.Count;++I)
        {
            const auto& Patch=Table[I];
            const int32 K=Patch.Cell;
            if(K<0 || K>=Row*(Rows-1) || K%Row==Row-1 || (I && Table[I-1].Cell>=K) ||
                Patch.Start!=Next || Patch.SX<1 || Patch.SX>16 || Patch.SY<1 || Patch.SY>16) return false;
            const int32 Col=K%Row-FFieldAtlas::RadiusX,Line=K/Row-FFieldAtlas::RadiusY;
            if(Col>=-FFieldAtlas::NearX && Col<FFieldAtlas::NearX &&
               Line>=-FFieldAtlas::NearY && Line<FFieldAtlas::NearY) return false;
            Next+=(Patch.SX+1)*(Patch.SY+1);
        }
        if(Next!=Info.Nodes) return false;
        const auto* Values=reinterpret_cast<const int16*>(Raw.GetData()+TableBytes);
        for(int32 I=0;I<Next;++I) if(Values[I]<=-8192 || Values[I]>=8192) return false;
        Patches.Append(Table,Info.Count);
        Delta.Append(Values,Info.Nodes);
        Lookup.Init(INDEX_NONE,Row*Rows);
        for(int32 I=0;I<Patches.Num();++I) Lookup[Patches[I].Cell]=I;
        UE_LOG(LogTemp,Display,TEXT("Watchfloor field %d ridges %d cells, %d samples"),Scene,Info.Count,Next);
        return true;
    }
    bool Split(int32 K) const { return Lookup.IsValidIndex(K) && Lookup[K]!=INDEX_NONE; }

    double Height(double X,double Y,const TArray<float>& Grid,double Fallback) const
    {
        if(Lookup.IsEmpty()) return Fallback;
        const auto UV=FFieldAtlas::Coordinates(X,Y);
        const int32 U=int32(UV.X),V=int32(UV.Y),K=U+V*Row;
        if(!Split(K)) return Fallback;
        const auto& Patch=Patches[Lookup[K]];
        const double S=(UV.X-U)*Patch.SX,T=(UV.Y-V)*Patch.SY;
        const int32 I=int32(S),J=int32(T);
        const double A=S-I,B=T-J;
        return (1.-FMath::Max(A,B))*Level(Patch,I,J,Grid)+FMath::Max(0.,A-B)*Level(Patch,I+1,J,Grid)+
            FMath::Max(0.,B-A)*Level(Patch,I,J+1,Grid)+FMath::Min(A,B)*Level(Patch,I+1,J+1,Grid);
    }

    template<typename TMesh>
    void Add(TMesh& Mesh,const TArray<float>& Grid) const
    {
        if(Lookup.IsEmpty()) return;
        const int32 Base=Mesh.P.Num();
        Mesh.Reserve(Base+Delta.Num(),Mesh.Indices.Num()+Delta.Num()*6);
        for(const auto& Patch:Patches)
        {
            const int32 K=Patch.Cell;
            const FVector Origin=Mesh.P[K]*.01,Span=(Mesh.P[K+Row+1]-Mesh.P[K])*.01;
            for(int32 J=0;J<=Patch.SY;++J) for(int32 I=0;I<=Patch.SX;++I)
            {
                const double A=double(I)/Patch.SX,B=double(J)/Patch.SY;
                const float C0=1.-FMath::Max(A,B),C1=FMath::Max(0.,A-B);
                const float C2=FMath::Max(0.,B-A),C3=FMath::Min(A,B);
                const auto Color=Mesh.Colors[K].ReinterpretAsLinear()*C0+Mesh.Colors[K+1].ReinterpretAsLinear()*C1+
                    Mesh.Colors[K+Row].ReinterpretAsLinear()*C2+Mesh.Colors[K+Row+1].ReinterpretAsLinear()*C3;
                const FVector Position(Origin.X+A*Span.X,Origin.Y+B*Span.Y,Level(Patch,I,J,Grid));
                const int32 Id=Mesh.Vertex(Position,FVector::UpVector,Color,1,.94f);
                Mesh.UV[Id]=Mesh.UV[K]*C0+Mesh.UV[K+1]*C1+Mesh.UV[K+Row]*C2+Mesh.UV[K+Row+1]*C3;
                const int32 Stride=Patch.SX+1;
                if(I && J) Mesh.Indices.Append({Id-Stride-1,Id,Id-Stride,Id-Stride-1,Id-1,Id});
            }
        }
        // Average the slope across adjacent refined cells. On an unsplit
        // boundary retain the original grid normals for continuous lighting.
        for(const auto& Patch:Patches)
        {
            const int32 K=Patch.Cell;
            auto Adjacent=[&](int32 Key,bool Across)->const FPatch*
            {
                if(!Split(Key) || (Across && Key/Row!=K/Row)) return nullptr;
                const auto& Other=Patches[Lookup[Key]];
                if(Across?Other.SY!=Patch.SY:Other.SX!=Patch.SX) return nullptr;
                return &Other;
            };
            const auto* L=Adjacent(K-1,true);
            const auto* R=Adjacent(K+1,true);
            const auto* U=Adjacent(K-Row,false);
            const auto* D=Adjacent(K+Row,false);
            for(int32 J=0;J<=Patch.SY;++J) for(int32 I=0;I<=Patch.SX;++I)
            {
                const int32 Id=Base+Index(Patch,I,J);
                FVector N;
                if((I==0 && !L)||(I==Patch.SX && !R)||(J==0 && !U)||(J==Patch.SY && !D))
                {
                    const double A=double(I)/Patch.SX,B=double(J)/Patch.SY;
                    N=FMath::Lerp(FMath::Lerp(Mesh.N[K],Mesh.N[K+1],A),
                        FMath::Lerp(Mesh.N[K+Row],Mesh.N[K+Row+1],A),B).GetSafeNormal();
                }
                else
                {
                    const int32 West=I>0 ? Id-1 : Base+Index(*L,L->SX-1,J);
                    const int32 East=I<Patch.SX ? Id+1 : Base+Index(*R,1,J);
                    const int32 North=J>0 ? Id-Patch.SX-1 : Base+Index(*U,I,U->SY-1);
                    const int32 South=J<Patch.SY ? Id+Patch.SX+1 : Base+Index(*D,I,1);
                    N=FVector::CrossProduct(Mesh.P[East]-Mesh.P[West],Mesh.P[South]-Mesh.P[North]).GetSafeNormal();
                }
                Mesh.N[Id]=N;
                Mesh.Tangents[Id]=FProcMeshTangent(FVector(N.Z,0.,-N.X).GetSafeNormal(),false);
            }
        }
    }
};

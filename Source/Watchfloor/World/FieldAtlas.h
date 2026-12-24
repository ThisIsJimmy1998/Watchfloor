#pragma once
#include "CoreMinimal.h"
#include "Misc/Compression.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

// Baked locally by Tools/Geography/terrain.py. Grid indices increase down the
// runway (X) and to starboard (Y). Positions are metres, measured from the
// first threshold, with a shared horizon of lower density samples.
class FFieldAtlas
{
public:
    static constexpr int32 NearX=468, NearY=170, Skirt=116;
    static constexpr int32 RadiusX=NearX+Skirt, RadiusY=NearY+Skirt;
    static constexpr int32 Width=2*RadiusX+1, Rows=2*RadiusY+1;
    static constexpr double Centre=1600., Pitch=14.;
    struct FBuilding { float X,Y,Length,Width,Yaw,Height; };
    struct FRoad { float X1,Y1,X2,Y2,Width; };
    struct FCell
    {
        uint8 Low,High;
        int8 Shore;
        uint8 R,G,B,Cover;
        double Altitude() const { return double(int16(uint16(Low)|(uint16(High)<<8)))*.25; }
        FLinearColor Reflectance() const { return FLinearColor::FromSRGBColor(FColor(R,G,B)); }
    };
    static_assert(sizeof(FCell)==7 && sizeof(FBuilding)==24 && sizeof(FRoad)==20);
    TArray<FCell> Grid;
    TArray<FBuilding> Buildings;
    TArray<FRoad> Roads;
    double Datum=2.;
    bool Ready() const { return !Grid.IsEmpty(); }

    bool Load(int32 SceneIndex)
    {
        static constexpr const TCHAR* Names[]={TEXT("Basa.wft"),TEXT("Bautista.wft"),TEXT("Andersen.wft")};
        struct FHeader { uint8 Magic[4]; uint16 NX,NY; float Grade,Span; uint32 Houses,Segments; };
        static_assert(sizeof(FHeader)==24);
        TArray<uint8> File;
        const FString Path=FPaths::ProjectContentDir()/TEXT("Art/Relief")/Names[SceneIndex];
        if(!FFileHelper::LoadFileToArray(File,*Path) || File.Num()<=int32(sizeof(FHeader))) return false;
        FHeader Header;
        FMemory::Memcpy(&Header,File.GetData(),sizeof(Header));
        if(FMemory::Memcmp(Header.Magic,"WFT2",4) || Header.NX!=Width || Header.NY!=Rows ||
            Header.Houses>5000 || Header.Segments>18000 || !(Header.Grade>0 && Header.Grade<200)) return false;
        constexpr int32 CellBytes=Width*Rows*sizeof(FCell);
        const int32 BuildingBytes=Header.Houses*sizeof(FBuilding);
        const int32 RoadBytes=Header.Segments*sizeof(FRoad);
        TArray<uint8> Data;
        Data.SetNumUninitialized(CellBytes+BuildingBytes+RoadBytes);
        if(!FCompression::UncompressMemory(NAME_Zlib,Data.GetData(),Data.Num(),
            File.GetData()+sizeof(Header),File.Num()-int32(sizeof(Header)))) return false;
        Datum=Header.Grade;
        Grid.SetNumUninitialized(Width*Rows);
        Buildings.SetNumUninitialized(Header.Houses);
        Roads.SetNumUninitialized(Header.Segments);
        FMemory::Memcpy(Grid.GetData(),Data.GetData(),CellBytes);
        if(BuildingBytes) FMemory::Memcpy(Buildings.GetData(),Data.GetData()+CellBytes,BuildingBytes);
        if(RoadBytes) FMemory::Memcpy(Roads.GetData(),Data.GetData()+CellBytes+BuildingBytes,RoadBytes);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor terrain %s, %.1f m datum, %d footprints, %d roads"),
            Names[SceneIndex],Datum,Buildings.Num(),Roads.Num());
        return true;
    }

    static double Distance(int32 I,int32 Inner)
    {
        const double L=FMath::Max(0,FMath::Abs(I)-Inner);
        return I*Pitch+FMath::Sign(double(I))*2.*L*L;
    }
    static double Index(double M,int32 Inner)
    {
        const double Extra=FMath::Abs(M)-Inner*Pitch;
        if(Extra<=0.) return M/Pitch;
        return FMath::Sign(M)*(Inner+.25*(FMath::Sqrt(Pitch*Pitch+8.*Extra)-Pitch));
    }
    static FVector2D Coordinates(double X,double Y)
    {
        return {FMath::Clamp(Index(X-Centre,NearX)+RadiusX,0.,Width-1.001),
                FMath::Clamp(Index(Y,NearY)+RadiusY,0.,Rows-1.001)};
    }
    const FCell& Nearest(double X,double Y) const
    {
        const FVector2D UV=Coordinates(X,Y);
        return Grid[FMath::RoundToInt(UV.X)+Width*FMath::RoundToInt(UV.Y)];
    }
    template<typename Read>
    static double Interpolate(double X,double Y,Read Value)
    {
        const FVector2D UV=Coordinates(X,Y);
        const int32 I=int32(UV.X), J=int32(UV.Y), K=J*Width+I;
        const double A=UV.X-I, B=UV.Y-J;
        // The diagonal matches the triangle index order in Landscape().
        return A>B ? (1.-A)*Value(K)+(A-B)*Value(K+1)+B*Value(K+Width+1) :
                     (1.-B)*Value(K)+(B-A)*Value(K+Width)+A*Value(K+Width+1);
    }
    double ShoreDistance(double X,double Y) const
    {
        return Interpolate(X,Y,[this](int32 K){ return double(Grid[K].Shore)*8.; });
    }
};

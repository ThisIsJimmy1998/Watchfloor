#pragma once

#include "CoreMinimal.h"
#include "Misc/Compression.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

// WFC1 from Tools/Geography/canopy.py. These are estimated heights above
// ground. Never add these values to the DEM or to the altimeter reading.
class FCanopyGrid
{
    static constexpr int32 Left=-2100, Top=-2880, Pitch=4, Rows=1440;
    int32 Columns=0;
    TArray<uint8> Heights;

public:
    bool Load(int32 Field)
    {
        static constexpr const TCHAR* Files[]={TEXT("Basa.wfc"),TEXT("Bautista.wfc"),TEXT("Andersen.wfc")};
        static constexpr int32 Widths[]={3164,1414,2056};
        struct FHeader
        {
            uint8 Magic[4];
            uint16 Width,Height;
            int16 X,Y;
            uint16 Step,Scene;
        };
        static_assert(sizeof(FHeader)==16);
        if(Field<0 || Field>=3) return false;
        const FString File=FPaths::ProjectContentDir()/TEXT("Art/Relief")/Files[Field];
        TArray<uint8> Data;
        if(!FFileHelper::LoadFileToArray(Data,*File) || Data.Num()<=int32(sizeof(FHeader))) return false;
        FHeader H;
        FMemory::Memcpy(&H,Data.GetData(),sizeof(H));
        if(FMemory::Memcmp(H.Magic,"WFC1",4) || H.Scene!=Field || H.Width!=Widths[Field] ||
           H.Height!=Rows || H.Step!=Pitch || H.X!=Left || H.Y!=Top) return false;
        Heights.SetNumUninitialized(H.Width*Rows);
        if(!FCompression::UncompressMemory(NAME_Zlib,Heights.GetData(),Heights.Num(),
            Data.GetData()+sizeof(H),Data.Num()-int32(sizeof(H)))) return false;
        Columns=H.Width;
        UE_LOG(LogTemp,Display,TEXT("Watchfloor canopy %s %d x %d at %d m"),Files[Field],Columns,Rows,Pitch);
        return true;
    }

    // Each eight-metre patch contributes at most one crown. Choose a peak
    // with a small local variation so continuous, even stands have no rows.
    // A sparse patch can be the end of a windbreak or an isolated palm.
    template<typename FPlant>
    void Scatter(int32 Field,FPlant Plant) const
    {
        FRandomStream Samples(26309+Field);
        for(int32 J=0;J<Rows;J+=2)
        for(int32 I=0;I<Columns;I+=2)
        {
            int32 Best=0, Count=0;
            float Peak=0.f;
            const int32 Offset=I+J*Columns;
            for(int32 N=0;N<4;++N)
            {
                const uint8 H=Heights[Offset+(N&1)+(N>>1)*Columns];
                if(H<6) continue;
                ++Count;
                const float Score=H*Samples.FRandRange(.78f,1.22f);
                if(Score>Peak) { Best=N; Peak=Score; }
            }
            if(!Count) continue;
            const double X=Left+(I+(Best&1)+.5)*Pitch+Samples.FRandRange(-1.88f,1.88f);
            const double Y=Top+(J+(Best>>1)+.5)*Pitch+Samples.FRandRange(-1.88f,1.88f);
            const float Distance=FMath::Max3(FMath::SmoothStep(490.f,2450.f,float(FMath::Abs(Y))),
                FMath::SmoothStep(5700.f,10300.f,float(X)),FMath::SmoothStep(420.f,2150.f,float(-X)));
            // Thin remote forest continuously, compensating its projected
            // area with wider crowns. Keep the vertical profile unchanged.
            const float Chance=(.31f+.171f*Count)*(1.f-.64f*Distance);
            if(Samples.FRand()>=Chance) continue;
            const float Height=.5f*Heights[Offset+(Best&1)+(Best>>1)*Columns];
            Plant(X,Y,Height,Distance);
        }
    }
};

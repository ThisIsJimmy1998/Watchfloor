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

    // Sample 4 m height cells independently. Thin closed stands, retain peaks
    // and the ends of narrow windbreaks, then exclude overlapping trunks.
    // Only the current and preceding row can contain a stem within 3.4 m.
    template<typename FPlant>
    void Scatter(int32 Field,FPlant Plant) const
    {
        FRandomStream Samples(26309+Field);
        const int32 Stride=Columns+2;
        TArray<FVector2f> Stems;
        const FVector2f Empty(1.e8f,1.e8f);
        Stems.Init(Empty,2*Stride);
        for(int32 J=1;J<Rows-1;++J)
        {
            auto* Current=Stems.GetData()+(J&1)*Stride;
            const auto* Above=Stems.GetData()+((J+1)&1)*Stride;
            for(int32 I=1;I<Columns-1;++I)
            {
                Current[I]=Empty;
                const int32 Offset=I+J*Columns;
                const int32 H=Heights[Offset];
                if(H<4) continue;
                const float Roll=Samples.FRand();
                if(Roll>.78f) continue;
                const float X=Left+(I+Samples.FRand())*Pitch;
                const float Y=Top+(J+Samples.FRand())*Pitch;
                const float Distance=FMath::Max3(FMath::SmoothStep(490.f,2450.f,FMath::Abs(Y)),
                    FMath::SmoothStep(5700.f,10300.f,X),FMath::SmoothStep(420.f,2150.f,-X));
                // The height map also records crop and scrub. Below three
                // metres keep only a fraction adjacent to established crowns.
                int32 Count=0,Sum=0;
                for(int32 B=-1;B<=1;++B)
                for(int32 A=-1;A<=1;++A)
                {
                    const int32 Adjacent=Heights[Offset+B*Columns+A];
                    if(Adjacent>=6) { ++Count; Sum+=Adjacent; }
                }
                if(Count==0) continue;
                const float Peak=FMath::Clamp((H-float(Sum)/Count)*.008f,-.094f,.128f);
                const float Chance=H<6 ? .138f*(1.f-Distance) : .298f+.038f*(9-Count)+Peak;
                const int32 Edge=FMath::Min(FMath::Min(I,Columns-1-I),FMath::Min(J,Rows-1-J));
                const float Fade=FMath::SmoothStep(0.f,64.f,float(Edge));
                if(Roll>=Chance*(1.f-.68f*Distance)*Fade) continue;
                const FVector2f P(X,Y);
                constexpr float Exclude=3.4f*3.4f;
                if((Current[I-1]-P).SizeSquared()<Exclude || (Above[I-1]-P).SizeSquared()<Exclude ||
                   (Above[I]-P).SizeSquared()<Exclude || (Above[I+1]-P).SizeSquared()<Exclude) continue;
                Current[I]=P;
                Plant(double(X),double(Y),.5f*H,Distance);
            }
        }
    }
};

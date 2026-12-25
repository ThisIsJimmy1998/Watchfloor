#pragma once
#include "CoreMinimal.h"
#include "Engine/Texture2D.h"
#include "Materials/MaterialInstanceDynamic.h"

// Map the local metre frame of a flight or a recentered collection to one
// offline texture. Only the earth and sea meshes receive this transform.
// Moving actors, roofs, markings and roads have their own surface response.
namespace WatchSurvey
{
    struct FChart
    {
        const TCHAR* Name;
        const TCHAR* Texture;
        int Left, Top, Width, Height, Columns, Rows;
    };
    inline constexpr FChart Charts[] = {
#include "SurveyMaps.inl"
    };

    inline void Bind(UMaterialInstanceDynamic* Mat, int32 Index, FVector2D Shift = FVector2D::ZeroVector)
    {
        if(!Mat || Index<0 || Index>=int32(UE_ARRAY_COUNT(Charts))) return;
        const FChart& Grid=Charts[Index];
        UTexture2D* Map=LoadObject<UTexture2D>(nullptr,Grid.Texture);
        if(!Map)
        {
            UE_LOG(LogTemp,Error,TEXT("Missing survey texture %s"),Grid.Name);
            return;
        }
#if WITH_EDITOR
        Map->BlockOnAnyAsyncBuild();
#endif
        Mat->SetTextureParameterValue(TEXT("SurveyImage"),Map);
        Mat->SetVectorParameterValue(TEXT("SurveyFrame"), FLinearColor(
            float(Shift.X+Grid.Left),float(Shift.Y+Grid.Top),float(Grid.Width),float(Grid.Height)));
        Mat->SetScalarParameterValue(TEXT("SurveyWeight"),Index==2?.91f:Index<3?.94f:Index==3?.63f:.77f);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor survey %s %d x %d"),Grid.Name,Map->GetSizeX(),Map->GetSizeY());
    }
}

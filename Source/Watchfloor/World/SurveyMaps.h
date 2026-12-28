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

    inline bool BindChart(UMaterialInstanceDynamic* Mat, const FChart& Grid, FVector2D Shift, float Weight)
    {
        UTexture2D* Map=LoadObject<UTexture2D>(nullptr,Grid.Texture);
        if(!Map)
        {
            UE_LOG(LogTemp,Error,TEXT("Missing survey texture %s"),Grid.Name);
            return false;
        }
#if WITH_EDITOR
        Map->BlockOnAnyAsyncBuild();
#endif
        Mat->SetTextureParameterValue(TEXT("SurveyImage"),Map);
        Mat->SetVectorParameterValue(TEXT("SurveyFrame"), FLinearColor(
            float(Shift.X+Grid.Left),float(Shift.Y+Grid.Top),float(Grid.Width),float(Grid.Height)));
        Mat->SetScalarParameterValue(TEXT("SurveyWeight"),Weight);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor survey %s %d x %d"),Grid.Name,Map->GetSizeX(),Map->GetSizeY());
        return true;
    }

    inline void Bind(UMaterialInstanceDynamic* Mat, int32 Index, FVector2D Shift = FVector2D::ZeroVector)
    {
        if(!Mat || Index<0 || Index>=int32(UE_ARRAY_COUNT(Charts))) return;
        BindChart(Mat,Charts[Index],Shift,Index==2?.91f:Index<3?.94f:Index==3?.63f:.77f);
    }

    // The inland hills fill much of an oblique 12 km view. Sample their
    // extended land colour in the same metre frame as the harbour. Keep
    // water on its original chart, including depth and shoreline data.
    inline void BindCoastalLand(UMaterialInstanceDynamic* Mat, int32 Zone, FVector2D Shift)
    {
        if(!Mat) return;
        static constexpr FChart YulinLand[] = {
            {TEXT("yulin-land"), TEXT("/Game/Art/Survey/T_YulinLand.T_YulinLand"), -13056, -15360, 24576, 24576, 4096, 4096},
            {TEXT("yulin-west-land"), TEXT("/Game/Art/Survey/T_YulinWestLand.T_YulinWestLand"), -13056, -15360, 24576, 24576, 4096, 4096},
        };
        if((Zone==1 || Zone==5) && BindChart(Mat,YulinLand[Zone==1?0:1],Shift,.77f)) return;
        Bind(Mat,Zone+3,Shift);
    }
}

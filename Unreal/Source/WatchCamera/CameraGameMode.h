#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "CameraGameMode.generated.h"

UCLASS()
class ACameraGameMode final : public AGameModeBase
{
    GENERATED_BODY()
public:
    ACameraGameMode();
    virtual void BeginPlay() override;
    virtual void Tick(float Delta) override;
private:
    UPROPERTY() TObjectPtr<AActor> Stage;
    UPROPERTY() TObjectPtr<class USceneCaptureComponent2D> Capture;
    UPROPERTY() TObjectPtr<class UTextureRenderTarget2D> Target;
    UPROPERTY() TObjectPtr<class UDirectionalLightComponent> Sun;
    UPROPERTY() TObjectPtr<class UMaterialInstanceDynamic> Surface;
    UPROPERTY() TObjectPtr<class UMaterialInstanceDynamic> Wash;
    UPROPERTY() TObjectPtr<class UMaterialInstanceDynamic> Rotor;
    UPROPERTY() TObjectPtr<class UMaterialInstanceDynamic> SeaMaterial;
    UPROPERTY() TObjectPtr<class UProceduralMeshComponent> Sea;
    UPROPERTY() TArray<TObjectPtr<class UProceduralMeshComponent>> Pool;
    double SeaGrid[6] = {};
    bool PrepareSea(const class FJsonObject& View);
    TArray<FString> MeshKeys;
    TArray<uint64> LastUsed;
    FString Exchange;
    double NextHeartbeat = 0;
    int32 LastSeq = 0;
    uint64 Frame = 0;
    void Render(const TSharedPtr<class FJsonObject>& View);
    bool Populate(class UProceduralMeshComponent* Part, const FString& Key, const TArray<uint8>& Paint);
};

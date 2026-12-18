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
    UPROPERTY() TArray<TObjectPtr<class UProceduralMeshComponent>> Pool;
    TArray<FString> MeshKeys;
    TArray<uint64> LastUsed;
    FString Exchange;
    double NextHeartbeat = 0;
    int32 LastSeq = 0;
    uint64 Frame = 0;
    void Render(const TSharedPtr<class FJsonObject>& View);
    bool Populate(class UProceduralMeshComponent* Part, const FString& Key);
};

#include "ReefScene.h"
#include "Simulation/Flightline.h"

#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Misc/Compression.h"
#include "Misc/FileHelper.h"
#include "ProceduralMeshComponent.h"

namespace {
constexpr int FirstShip = 5;
const FVector Basa(-18000,0,0);
constexpr double OpenWaterCm = -120.;
struct FSurface
{
    TArray<FVector> Positions, Normals;
    TArray<int32> Indices;
    TArray<FColor> Colors;
};

// Format shared with Pipeline/export.py. Read scalars with memcpy to support
// unaligned 19-byte records on arm64, and reject corrupt or oversized input.
bool ReadMesh(const FString& Name, FSurface (&Parts)[2])
{
    TArray<uint8> File, Raw;
    if (!FFileHelper::LoadFileToArray(File, *(FPaths::ProjectContentDir() / TEXT("Watchfloor/Meshes") / (Name + TEXT(".wfm"))))
        || File.Num() < 8 || FMemory::Memcmp(File.GetData(), "WFM1", 4)) return false;
    int32 Size = 0;
    FMemory::Memcpy(&Size, File.GetData()+4, 4);
    if (Size < 16 || Size > 128*1024*1024) return false;
    Raw.SetNumUninitialized(Size);
    if (!FCompression::UncompressMemory(NAME_Zlib, Raw.GetData(), Size, File.GetData()+8, File.Num()-8)) return false;
    const uint8* Cursor = Raw.GetData();
    const uint8* End = Cursor + Size;
    for (auto& Part : Parts)
    {
        if (End-Cursor < 8) return false;
        uint32 V, I;
        FMemory::Memcpy(&V,Cursor,4); FMemory::Memcpy(&I,Cursor+4,4); Cursor+=8;
        if (I%3 || int64(V)*19+int64(I)*4 > End-Cursor) return false;
        Part.Positions.Reserve(V); Part.Normals.Reserve(V); Part.Colors.Reserve(V);
        for (uint32 K=0; K<V; ++K, Cursor+=19)
        {
            float P[3]; FMemory::Memcpy(P,Cursor,12);
            if (!FMath::IsFinite(P[0]+P[1]+P[2])) return false;
            Part.Positions.Emplace(P[0],P[1],P[2]);
            Part.Normals.Add(FVector(int8(Cursor[12]),int8(Cursor[13]),int8(Cursor[14])).GetSafeNormal());
            Part.Colors.Emplace(Cursor[15],Cursor[16],Cursor[17],Cursor[18]);
        }
        Part.Indices.SetNumUninitialized(I);
        if (I) FMemory::Memcpy(Part.Indices.GetData(),Cursor,I*4);
        Cursor+=I*4;
        for (int32 Index : Part.Indices) if (uint32(Index)>=V) return false;
    }
    return Cursor==End && !Parts[0].Indices.IsEmpty();
}

template<class T> T* Component(UWorld* World)
{
    AActor* Owner = World->SpawnActor<AActor>();
    T* Item = NewObject<T>(Owner);
    Owner->SetRootComponent(Item);
    Item->SetMobility(EComponentMobility::Movable);
    Item->RegisterComponent();
    return Item;
}
}

void FReefScene::Create(UWorld* World, APlayerController* PC)
{
    Camera=World->SpawnActor<ACameraActor>();
    UCameraComponent* Lens=Camera->GetCameraComponent();
    Lens->bConstrainAspectRatio=false;
    PC->SetViewTarget(Camera);
    UMaterialInterface* Surface=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Watchfloor/M_Surface.M_Surface"));
    UMaterialInterface* Water=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Watchfloor/M_Lagoon.M_Lagoon"));
    UMaterialInterface* Filter=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Watchfloor/M_Optics.M_Optics"));
    if (!Surface || !Water || !Filter) return;
    Optics=UMaterialInstanceDynamic::Create(Filter,Lens);
    Lens->AddOrUpdateBlendable(Optics);
    Lens->PostProcessSettings.bOverride_VignetteIntensity=true;
    Lens->PostProcessSettings.VignetteIntensity=.3f;
    Lens->PostProcessSettings.bOverride_AutoExposureBias=true;
    Lens->PostProcessSettings.AutoExposureBias=0;

    Sun = Component<UDirectionalLightComponent>(World);
    Sun->SetDynamicShadowDistanceMovableLight(230000);
    Sun->SetDynamicShadowCascades(4);
    Sun->SetAtmosphereSunLight(true);
    Fill = Component<UDirectionalLightComponent>(World);
    Fill->SetWorldRotation(FRotator(-58,-60,0));
    Fill->SetCastShadows(false);
    Component<USkyAtmosphereComponent>(World);
    Sky = Component<USkyLightComponent>(World);
    Sky->SetLowerHemisphereColor(FLinearColor(.07f,.12f,.15f));
    Mist = Component<UExponentialHeightFogComponent>(World);
    Mist->SetFogHeightFalloff(.16f);
    Mist->SetStartDistance(12000);
    DefaultFog=Mist->FogInscatteringLuminance;
    Conditions(false,0,false);
    Sky->RecaptureSky();

    auto Make = [&](const TCHAR* Name, int Count, FVector Start, double Spacing, TArray<UProceduralMeshComponent*>& Out)
    {
        FSurface Parts[2];
        if (!ReadMesh(Name,Parts))
        {
            UE_LOG(LogTemp,Error,TEXT("Cannot read Watchfloor mesh %s"),Name);
            return false;
        }
        for (int Index=0; Index<Count; ++Index)
        {
            auto* Model = Component<UProceduralMeshComponent>(World);
            Model->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Model->SetWorldLocation((Start+FVector(Spacing*Index,0,0))*100.);
            for(int P=0; P<2; ++P)
            {
                const auto& Part=Parts[P];
                if (Part.Indices.IsEmpty()) continue;
                Model->CreateMeshSection(P,Part.Positions,Part.Indices,Part.Normals,{},Part.Colors,{},false);
                Model->SetMaterial(P,P ? Water : Surface);
            }
            Out.Add(Model);
        }
        return true;
    };
    // Extend the ocean beyond each authored bathymetry tile. From the hangar
    // the view can pitch down through the entire horizon.
    auto* Offshore=Component<UProceduralMeshComponent>(World);
    const double Edge=12000000.;
    TArray<FVector> Corners{{-Edge,-Edge,OpenWaterCm},{Edge,-Edge,OpenWaterCm},{Edge,Edge,OpenWaterCm},{-Edge,Edge,OpenWaterCm}};
    TArray<FVector> Up;
    Up.Init(FVector::UpVector,4);
    TArray<FColor> Blue;
    Blue.Init(FColor(2,9,19,75),4);
    Offshore->CreateMeshSection(0,Corners,{0,2,1,0,3,2},Up,{},Blue,{},false);
    Offshore->SetMaterial(0,Water);
    Offshore->SetCastShadow(false);
    TArray<UProceduralMeshComponent*> Site;
    bool Good=Make(TEXT("Reef"),1,FVector::ZeroVector,0,Site);
    Good &= Make(TEXT("Dragon"),6,FVector(-640,-48,4),38,Jets);
    Good &= Make(TEXT("Dome"),3,FVector(1370,-122,4),80,Domes);
    Good &= Make(TEXT("Support"),3,FVector(530,-125,0),300,Ships);
    for(auto* Jet:Jets) Jet->SetWorldRotation(FRotator(0,90,0));
    for(const TCHAR* Name:{TEXT("Reaper"),TEXT("Triton"),TEXT("GlobalHawk"),TEXT("Sentinel"),TEXT("WhiteBat")})
        Good &= Make(Name,1,FVector(0,0,900),0,Fleet);
    // Local sites occupy disjoint tiles. The chart determines which tile is in view.
    Good &= Make(TEXT("Yulin"),1,FVector(16000,0,0),0,Site);
    const TCHAR* Hulls[]={TEXT("Destroyer"),TEXT("Frigate"),TEXT("Support")};
    for(int H=0;H<3;++H)
    {
        // An independent fourth copy keeps identification views unrelated to
        // the current watch. Its authored waterline matches the offshore plane.
        if (!Make(Hulls[H],4,FVector(15858,322,0),0,Berths[H]))
        {
            Good=false;
            continue;
        }
        auto* Exhibit=Berths[H].Pop();
        Exhibit->SetWorldLocation(FVector(0,3000000,OpenWaterCm));
        Fleet.Add(Exhibit);
        for(int I=0;I<Berths[H].Num();++I)
            Berths[H][I]->SetWorldLocation(FVector(15858,322-250*I,0)*100.);
    }
    for (auto* Exhibit:Fleet) Exhibit->SetVisibility(false);
    ApplyPopulation();
    Good &= Make(TEXT("Basa"),1,Basa,0,Site);
    Good &= Make(TEXT("Falcon"),6,Basa,0,Fighters);
    Good &= Make(TEXT("FalconClean"),1,Basa,0,Airborne);
    for(int I=1;I<Fighters.Num();++I)
    {
        Fighters[I]->SetWorldLocation((Basa+FVector(-304+48*(I-1),-148,4))*100.);
        Fighters[I]->SetWorldRotation(FRotator(0,90,0));
    }
    Ready=Good;
    UE_LOG(LogTemp,Display,TEXT("WATCHFLOOR scene ready=%d"),int(Ready));
}

void FReefScene::Conditions(bool bLiveOptical, int Seconds, bool bCloudy)
{
    if (!Sun || !Fill || !Sky || !Mist) return;

    // UTC+8. Keep the reference lighting for every non-optical view.
    const int Minute=bLiveOptical ? (Seconds/60+480)%1440 : -1;
    const bool Overcast=bLiveOptical && bCloudy;
    if (LightingMinute==Minute && bOvercast==Overcast) return;
    LightingMinute=Minute;
    bOvercast=Overcast;

    FRotator Direction(-33,128,0);
    FLinearColor Direct(1.f,.875f,.72f), Bounce(.55f,.75f,1.f);
    FLinearColor Ambient=FLinearColor::White, Haze=DefaultFog;
    float KeyPower=6.5f, FillPower=1.4f, SkyPower=1.05f, Density=.004f;
    if (bLiveOptical)
    {
        // Watch::Quality opens EO at 06:00 local and closes it at 18:00.
        // Keep low-angle and overcast shadows readable without changing exposure.
        const bool Daylight=Minute>=360 && Minute<1080;
        const float Progress=FMath::Clamp((Minute-360)/720.f,0.f,1.f);
        const float HighSun=FMath::Sin(UE_PI*Progress);
        const float Warmth=1.f-HighSun;
        Direction=FRotator(-(12.f+52.f*HighSun),88.f+180.f*Progress,0.f);
        Direct=FLinearColor(1.f,.95f-.27f*Warmth,.87f-.43f*Warmth);
        Ambient=FLinearColor(.87f+.09f*Warmth,.94f,1.f);
        KeyPower=4.3f+1.8f*HighSun;
        FillPower=1.25f+.38f*Warmth;
        Haze=FLinearColor(.29f+.22f*Warmth,.39f+.036f*Warmth,.5f-.16f*Warmth);
        Density=.0035f+.002f*Warmth;
        if (Overcast)
        {
            Direct=FLinearColor(.86f,.91f,.97f);
            KeyPower*=.58f;
            Bounce=FLinearColor(.74f,.81f,.89f);
            FillPower=2.1f;
            Ambient=FLinearColor(.83f,.87f,.92f);
            Haze=FLinearColor(.34f,.39f,.44f);
            Density=.011f;
        }
        if (!Daylight)
        {
            // EO is unavailable. A dim cool background covers mode transitions.
            Direction=FRotator(-24,130,0);
            Direct=FLinearColor(.39f,.54f,.78f);
            Ambient=FLinearColor(.43f,.58f,.82f);
            Haze=FLinearColor(.07f,.1f,.17f);
            KeyPower=1.8f;
            FillPower=.8f;
            SkyPower=.62f;
        }
    }
    Sun->SetWorldRotation(Direction);
    Sun->SetLightColor(Direct);
    Sun->SetIntensity(KeyPower);
    Fill->SetLightColor(Bounce);
    Fill->SetIntensity(FillPower);
    Sky->SetLightColor(Ambient);
    Sky->SetIntensity(SkyPower);
    Mist->SetFogInscatteringColor(Haze);
    Mist->SetFogDensity(Density);
}

void FReefScene::SetPopulation(Reef::SceneCounts Counts, std::array<Reef::Hull,3> Hulls)
{
    Population=Counts;
    Occupants=Hulls;
    ApplyPopulation();
}

void FReefScene::ApplyPopulation()
{
    auto Show=[this](const auto& Group,int Count)
    {
        for(int I=0;I<Group.Num();++I) Group[I]->SetVisibility(bShowingTargets && I<Count);
    };
    for(int H=0;H<3;++H)
        for(int I=0;I<Berths[H].Num();++I)
            Berths[H][I]->SetVisibility(bShowingTargets && int(Occupants[I])==H+1);
    Show(Jets,Population.aircraft); Show(Domes,Population.radomes); Show(Ships,Population.ships);
}

void FReefScene::Frame(bool bSensor, int Subject, int Mode, int Quality, FVector2D Pan,
                       float Zoom, float Bearing, float Elevation, float Elapsed, bool bInspect, int DisplayModel, int Sector)
{
    if (!Camera || !Optics || !Ready) return;
    auto* Lens=Camera->GetCameraComponent();
    Lens->PostProcessBlendWeight=bSensor ? 1.f : 0.f;
    Optics->SetScalarParameterValue(TEXT("Band"),float(Mode));
    Optics->SetScalarParameterValue(TEXT("Quality"),float(Quality));
    if (bShowingTargets!=bSensor)
    {
        bShowingTargets=bSensor;
        ApplyPopulation();
    }
    const int Selected=bInspect && Fleet.IsValidIndex(DisplayModel) ? DisplayModel : 0;
    for(int I=0;I<Fleet.Num();++I) Fleet[I]->SetVisibility(!bSensor && I==Selected);
    FVector Eye, Aim;
    if (bSensor)
    {
        static constexpr double X[] = {-545,1450,830};
        static constexpr double Y[] = {-48,-122,-125};
        static constexpr double Distance[] = {290,340,1000};
        Aim = (Sector ? FVector(15858,72,4) : FVector(X[Subject],Y[Subject],4)) + FVector(Pan.X,Pan.Y,0);
        Eye = Aim - FRotator(-Elevation,Bearing,0).Vector()*(Sector ? 810. : Distance[Subject]);
        Lens->SetFieldOfView(56.f/Zoom);
    }
    else if (Selected>=FirstShip)
    {
        // Keep the orbit above the sea. At steep angles the length of the
        // vessel can project onto the short axis of a widescreen viewport.
        constexpr double Lengths[]={180.,147.,130.};
        constexpr double AimHeights[]={12.,9.,10.};
        const int HullIndex=Selected-FirstShip;
        // Compress the negative part of the hangar tilt into a waterline view.
        const float Tilt=Elevation<0.f ? FMath::Max(-2.f,Elevation*.08f) : Elevation;
        const FRotator View(-Tilt,Bearing,0);
        const double PitchFactor=FMath::Abs(View.Vector().Z);
        const double Radius=Lengths[HullIndex]*(1.35+1.08*PitchFactor*PitchFactor);
        Aim=Fleet[Selected]->GetComponentLocation()/100.+FVector(0,0,AimHeights[HullIndex]);
        Eye=Aim-View.Vector()*Radius;
        Lens->SetFieldOfView(55.f/Zoom);
    }
    else
    {
        auto* Aircraft=Fleet[Selected];
        // A separate flight portrait. The live scene is exposed only through a collector.
        const double Drift=FMath::Sin(Elapsed*.07);
        const FVector Centre(640+Drift*60, 1740, 1120);
        Aircraft->SetWorldLocation(Centre*100.);
        Aircraft->SetWorldRotation(FRotator(2, 4, -8+2*Drift));

        if(bInspect)
        {
            constexpr double Radius[]={25.,53.,53.,24.,65.};
            Eye=Centre-FRotator(-Elevation,Bearing,0).Vector()*Radius[Selected];
            Aim=Centre;
            Lens->SetFieldOfView(55.f/Zoom);
        }
        else
        {
            Eye=Centre+FVector(12., 19., 14.8+Drift*.5);
            Aim=Centre+FVector(-5.,3.3,-1.2);
            Lens->SetFieldOfView(59);
        }
    }
    Camera->SetActorLocationAndRotation(Eye*100.,(Aim-Eye).Rotation());
}

// The camera tracks the same clock as the tasking desk. The chase path
// releases the jet into the distance before the next runway cycle.
void FReefScene::Field(double Seconds,int Angle,float Bearing,float Elevation,float Zoom)
{
    if(!Ready || !Camera) return;
    auto* Lens=Camera->GetCameraComponent();
    Lens->PostProcessBlendWeight=0;
    if(bShowingTargets) { bShowingTargets=false; ApplyPopulation(); }
    for(auto* Model:Fleet) Model->SetVisibility(false);
    const auto T=Reef::Departure(Seconds);
    const double Phase=FMath::Fmod(Seconds,90.);
    const FVector Centre(T.x,T.y,T.z);
    const bool bGear=Phase<23.;
    Fighters[0]->SetVisibility(T.visible && bGear);
    Airborne[0]->SetVisibility(T.visible && !bGear);
    auto* Model=bGear ? Fighters[0] : Airborne[0];
    Model->SetWorldLocationAndRotation((Centre+Basa)*100.,FRotator(T.pitch,0,T.roll));
    FVector Aim=Centre+FVector(0,0,1.9), Eye;
    double Fov=50.;
    if(Angle==2 || !T.visible)
    {
        Aim=FVector(0,-108,7);
        Eye=Aim-FRotator(-FMath::Clamp(Elevation+6.f,9.f,82.f),Bearing+66,0).Vector()*665;
        Fov=68.;
    }
    else if(Angle==1)
    {
        Eye=FVector(-120,95,11);
        Fov=FMath::Clamp(3500./FVector::Distance(Aim,Eye),7.,48.);
    }
    else
    {
        const double Follow=FMath::Clamp((Phase-35.)/12.,0.,1.);
        const double Range=24.+FMath::Max(0.,Phase-35.)*FMath::Max(0.,Phase-35.)*1.5;
        Eye=Aim-FRotator(-Elevation*(1-Follow),FMath::Lerp(double(Bearing),0.,Follow),0).Vector()*Range;
    }
    SoundRange=float((Eye-Centre).Size());
    Lens->SetFieldOfView(FMath::Clamp(float(Fov/Zoom),3.f,90.f));
    Camera->SetActorLocationAndRotation((Eye+Basa)*100.,(Aim-Eye).Rotation());
}

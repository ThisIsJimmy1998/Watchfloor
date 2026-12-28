#include "FlightWorld.h"
#include "SeaHorizon.h"
#include "FieldAtlas.h"
#include "SurveyMaps.h"
#include "FieldGrove.h"
#include "../Simulation/LaunchLine.h"
#include "FieldTracks.h"
#include "Canopy.h"
#include "../Art/WatchArt.h"
#include "Components/ActorComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/ExponentialHeightFogComponent.h"
#include "Components/SkyAtmosphereComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/VolumetricCloudComponent.h"
#include "Engine/World.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/Material.h"
#include "ProceduralMeshComponent.h"
#include "RenderingThread.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"

namespace WatchLandscape
{
    constexpr double Tau = 6.283185307179586;
    constexpr double WaterLevel = -2.;
    constexpr int32 Paving = 0, Turf = 1, Rock = 2, Tarmac = 3, Paint = 4, Emitter = 9;

    FLinearColor Color(uint32 Rgb)
    {
        return FLinearColor::FromSRGBColor(FColor(Rgb >> 16, (Rgb >> 8) & 255, Rgb & 255));
    }

    float Ramp(double Low, double High, double Value)
    {
        return FMath::SmoothStep(0.f, 1.f, float((Value - Low) / (High - Low)));
    }

    float Noise(double X, double Y, double Size)
    {
        return FMath::PerlinNoise2D(FVector2D(X/Size + 7.42, Y/Size - 3.18));
    }

    // Within the mapped cropland, vary planting and harvest stages by
    // parcel rather than giving the entire valley a single field pattern.
    // Terrain vertices and the sparse hedgerows use the same warped axes.
    struct FBasaPlot
    {
        float Crop, Boundary, Rows;
        FBasaPlot(double X,double Y)
        {
            const double U=.966*X-.259*Y+136.*Noise(X,Y,598.)+32.*Noise(Y,X,213.);
            const double V=.259*X+.966*Y+142.*Noise(Y+374.,X,760.)+43.*Noise(X,Y,248.);
            const int32 Belt=FMath::FloorToInt(U/236.);
            FRandomStream Block(27191+431*Belt);
            const double Length=Block.FRandRange(63.f,158.f);
            const double T=V+Block.FRandRange(.0f,148.f)+Block.FRandRange(-.31f,.31f)*(U-236.*Belt);
            const int32 Row=FMath::FloorToInt(T/Length);
            FRandomStream Plot(19021+971*Belt+17239*Row);
            const double A=U-236.*Belt,B=T-Length*Row;
            const double Split=Plot.FRandRange(77.f,166.f);
            const bool Divide=Plot.FRand()<.68f;
            const double Edge=FMath::Min(FMath::Min(A,236.-A),FMath::Min(B,Length-B));
            const double Margin=Divide ? FMath::Min(Edge,FMath::Abs(A-Split)) : Edge;
            Boundary=1.f-Ramp(.5,6.3,Margin);
            Crop=Plot.FRand();
            if(Divide && A>Split) Crop=Plot.FRand();
            Rows=Plot.FRandRange(.12f,.72f);
        }
        FLinearColor Stubble() const
        {
            if(Crop<.18f) return Color(0x3d6750);
            if(Crop<.39f) return Color(0x60803d);
            if(Crop<.58f) return Color(0x838e49);
            if(Crop<.80f) return Color(0xb59a6d);
            return Color(0x967354);
        }
    };

    // Use only the regular 14 m survey grid. Keep bare bars within
    // 98 m and 4 m elevation of a mapped inland reach. Leave a cell of
    // clearance around crops and buildings to protect mixed triangles.
    bool BasaGravel(const FFieldAtlas& Atlas,int32 I,int32 J)
    {
        constexpr int32 Reach=7, Width=FFieldAtlas::Width;
        if(FMath::Abs(I-FFieldAtlas::RadiusX)>FFieldAtlas::NearX-Reach ||
           FMath::Abs(J-FFieldAtlas::RadiusY)>FFieldAtlas::NearY-Reach) return false;
        const int32 Centre=J*Width+I;
        const auto& Site=Atlas.Grid[Centre];
        if(Site.Cover!=60 || Site.Shore<=0) return false;
        bool NearWater=false;
        for(int32 B=-Reach;B<=Reach;++B)
        for(int32 A=-Reach;A<=Reach;++A)
        {
            const int32 Squared=A*A+B*B;
            if(Squared>Reach*Reach) continue;
            const auto& Other=Atlas.Grid[Centre+B*Width+A];
            if(Squared<=2 && (Other.Cover==40 || Other.Cover==50)) return false;
            if(Other.Cover==80 && Other.Shore>0 && FMath::Abs(Site.Altitude()-Other.Altitude())<=4.)
                NearWater=true;
        }
        return NearWater;
    }

    // The cleared field dries in long swaths beside the runway. Retain a
    // short scale of mottling separate from the drainage and mowing pattern.
    float DryGrass(int32 Field,double X,double Y)
    {
        const float Large=Noise(X,Y,143.);
        const float Swath=Noise(X*.31,Y+Large*12.,47.);
        const float Fine=Noise(X+Swath*11.,Y,24.);
        float Dry=(Field==0?.39f:Field==1?.24f:.42f)+.42f*Large+.53f*Swath+.29f*Fine;
        if(Field==0)
        {
            const float Infield=Ramp(42.,185.,X)*(1.f-Ramp(786.,975.,X))*
                                  Ramp(43.,92.,-Y)*(1.f-Ramp(226.,306.,-Y));
            Dry-=.47f*Infield;
            Dry+=.16f*Ramp(962.,1220.,X)*(1.f-Ramp(2100.,2540.,X));
        }
        else if(Field==1)
        {
            // The infield is greener by the terminal and grades into pale
            // sparse grass towards the shore. Break the transition across
            // the centreline so it does not look like another taxiway.
            Dry+=.43f*Ramp(1030.,2170.,X+Y*.64+Large*122.)-.21f;
        }
        else if(Field==2)
        {
            // Moist central grass and redder, exposed shoulders at the ends.
            const float Middle=Ramp(165.,760.,X)*(1.f-Ramp(2420.,3380.,X));
            const float Belt=Ramp(25.,93.,-Y)*(1.f-Ramp(517.,781.,-Y));
            Dry+=.59f*Noise(X+Swath*46.,Y*1.48,216.)-.23f*Middle*Belt;
            Dry+=.24f*Ramp(2730.,3430.,X);
        }
        return FMath::Clamp(Dry,.02f,1.f);
    }

    template<class T>
    T* Attach(AActor* Owner)
    {
        T* Part = NewObject<T>(Owner);
        Owner->AddInstanceComponent(Part);
        Part->SetMobility(EComponentMobility::Movable);
        if (Owner->GetRootComponent()) Part->SetupAttachment(Owner->GetRootComponent());
        else Owner->SetRootComponent(Part);
        Part->RegisterComponent();
        return Part;
    }

    // Batching keeps markings, vegetation and the field lights independent of
    // the frame rate. Convert metres to centimetres at this boundary only.
    struct FFieldGeometry
    {
        TArray<FVector> P, N;
        TArray<int32> Indices;
        TArray<FColor> Colors;
        TArray<FVector2D> UV;
        TArray<FProcMeshTangent> Tangents;
        TStrongObjectPtr<UMaterialInstanceDynamic> Material;

        void Start(AActor* Stage, const TCHAR* Path, FName InstanceName=NAME_None)
        {
            UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr, Path);
            if (!Base)
            {
                UE_LOG(LogTemp, Warning, TEXT("Missing flight surface %s, loading vertex material."), Path);
                Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Engine/EngineDebugMaterials/VertexColorMaterial.VertexColorMaterial"));
            }
            if (Base)
            {
                // A paused or newly captured frame must never contain the
                // editor's asynchronous checkerboard material.
                Base->EnsureIsComplete();
                Material.Reset(UMaterialInstanceDynamic::Create(Base, Stage, InstanceName));
            }
        }

        void Reserve(int32 Vertices,int32 Corners)
        {
            P.Reserve(Vertices); N.Reserve(Vertices); Indices.Reserve(Corners);
            Colors.Reserve(Vertices); UV.Reserve(Vertices); Tangents.Reserve(Vertices);
        }

        int32 Vertex(FVector Point, FVector Normal, FLinearColor Tint, int32 Substrate, float Roughness = .82f)
        {
            Tint.A = Roughness;
            Colors.Add(Tint.ToFColor(false));
            N.Add(Normal);
            UV.Emplace(double(Substrate), 0.);
            // For profiled sheet metal the second channel stores a negative
            // bearing of the ridge. This stays constant across a roof face,
            // including the separate triangles on hipped roofs.
            if(Substrate==8) UV.Last().Y=FMath::Atan2(Normal.X,-Normal.Y)-2.*UE_DOUBLE_PI;
            FVector Guide = FMath::Abs(Normal.X) < .9 ? FVector::ForwardVector : FVector::RightVector;
            Tangents.Emplace((Guide - Normal * FVector::DotProduct(Guide, Normal)).GetSafeNormal(), false);
            return P.Add(Point * 100.);
        }

        void Quad(FVector A, FVector B, FVector C, FVector D, FLinearColor Tint, int32 Substrate = Paint, float Roughness = .82f)
        {
            const FVector Normal = FVector::CrossProduct(B-A, D-A).GetSafeNormal();
            const int32 I = Vertex(A, Normal, Tint, Substrate, Roughness);
            Vertex(B, Normal, Tint, Substrate, Roughness);
            Vertex(C, Normal, Tint, Substrate, Roughness);
            Vertex(D, Normal, Tint, Substrate, Roughness);
            Indices.Append({I,I+2,I+1,I,I+3,I+2});
        }

        void Rect(FVector Center, double Length, double Width, FLinearColor Tint, int32 Substrate, double Yaw = 0.)
        {
            const double A = FMath::DegreesToRadians(Yaw);
            const FVector X = FVector(FMath::Cos(A), FMath::Sin(A), 0.) * (Length*.5);
            const FVector Y = FVector(-FMath::Sin(A), FMath::Cos(A), 0.) * (Width*.5);
            Quad(Center-X-Y, Center+X-Y, Center+X+Y, Center-X+Y, Tint, Substrate,
                 Substrate == Paving ? .76f : Substrate == Tarmac ? .87f : .68f);
        }

        void Block(FVector Center, FVector Size, FLinearColor Tint, double Yaw = 0., int32 Substrate = Paint)
        {
            const double A = FMath::DegreesToRadians(Yaw);
            const FVector X = FVector(FMath::Cos(A), FMath::Sin(A), 0.) * (Size.X*.5);
            const FVector Y = FVector(-FMath::Sin(A), FMath::Cos(A), 0.) * (Size.Y*.5);
            const FVector Z(0., 0., Size.Z*.5);
            auto Face = [&](FVector O, FVector U, FVector V)
            {
                Quad(O-U-V, O+U-V, O+U+V, O-U+V, Tint, Substrate);
            };
            Face(Center+X,Y,Z); Face(Center-X,Z,Y);
            Face(Center+Y,Z,X); Face(Center-Y,X,Z);
            Face(Center+Z,X,Y); Face(Center-Z,Y,X);
        }

        void Drum(FVector Center, double Radius, double Height, FLinearColor Tint, int32 Sides = 20)
        {
            const FVector H(0.,0.,Height*.5);
            const int32 T = Vertex(Center+H, FVector::UpVector, Tint, Paint);
            const int32 B = Vertex(Center-H, -FVector::UpVector, Tint, Paint);
            for (int32 I = 0; I <= Sides; ++I)
            {
                const double A = Tau*I/Sides;
                const FVector Radial(FMath::Cos(A), FMath::Sin(A), 0.);
                const FVector C = Center + Radial*Radius;
                const int32 K = Vertex(C+H, FVector::UpVector, Tint, Paint);
                Vertex(C-H, -FVector::UpVector, Tint, Paint);
                Vertex(C+H, Radial, Tint, Paint); Vertex(C-H, Radial, Tint, Paint);
                if (I) Indices.Append({T,K,K-4, B,K-3,K+1, K-1,K+2,K+3, K-1,K-2,K+2});
            }
        }

        UProceduralMeshComponent* Flush(AActor* Stage, bool Shadows)
        {
            if (Indices.IsEmpty()) return nullptr;
            auto* Part = Attach<UProceduralMeshComponent>(Stage);
            Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
            Part->SetCastShadow(Shadows);
            Part->SetCanEverAffectNavigation(false);
            if (Material.IsValid()) Part->SetMaterial(0,Material.Get());
            Part->CreateMeshSection(0,P,Indices,N,UV,Colors,Tangents,false);
            P.Empty(); N.Empty(); Indices.Empty(); UV.Empty(); Colors.Empty(); Tangents.Empty();
            return Part;
        }
    };
}

#include "AirsideDetail.inl"
#include "RampShade.inl"
#include "RunwaySigns.inl"
#include "CliffDetail.h"
#include "RidgeDetail.h"

using namespace WatchLandscape;

struct FFlightWorldData
{
    struct FRelief
    {
        FVector Center, Dimensions;
        FLinearColor Tint;
        double Yaw;
    };
    TArray<FRelief> Hills;
    FFieldAtlas Survey;
    FCliffDetail Cliffs;
    FRidgeDetail Ridges;
    TArray<float> GroundSamples;
    double Grade(double X, double Y, double Altitude, double Inland) const;
    double SurfaceHeight(double X,double Y) const;
    TWeakObjectPtr<AActor> Stage;
    UDirectionalLightComponent* Sun = nullptr;
    UDirectionalLightComponent* MoonLamp = nullptr;
    USkyLightComponent* Sky = nullptr;
    USkyAtmosphereComponent* Air = nullptr;
    UExponentialHeightFogComponent* Fog = nullptr;
    UVolumetricCloudComponent* Cloud = nullptr;
    TStrongObjectPtr<UMaterialInstanceDynamic> CloudMaterial, NavigationClouds;
    bool UsingNavigationClouds=false;
    TStrongObjectPtr<UMaterialInstanceDynamic> GroundMaterial;
    FFieldGeometry Solid, Land, Water, LightHalos;
    FRampShade RampShade;
    UProceduralMeshComponent* NightRig = nullptr;
    void Beacon(const FVector& Site, double Radius, FLinearColor Tint)
    {
        // Make subpixel fixtures legible at dusk. The light spread sits at the
        // emitter in world space so terrain, aircraft and structures occlude it.
        const FVector Hub=Site+FVector::UpVector*(Radius*.2);
        for(FVector Across:{FVector::RightVector,FVector::ForwardVector})
        {
            const FVector Side=Across*Radius;
            const FVector High=FVector::UpVector*(Radius*.72);
            LightHalos.Quad(Hub-Side,Hub+High,Hub+Side,Hub-High,Tint,Emitter);
        }
    }
    FRandomStream Random;
    int32 Scene = 0;
    double Length = 2600.;
    float LastWeather = -1.f;
    bool LastFreeCamera = false;
    bool LastOpticalPaint = true;

    float Range(float A, float B) const { return Random.FRandRange(A,B); }
    void Model(const FString& Asset, FVector P, float Yaw = 0.f, float Scale = 1.f)
    {
        auto* Part = WatchArt::Spawn(Stage.Get(),Stage->GetRootComponent(),Asset,P,FRotator(0.,Yaw,0.),FVector(Scale));
        if (Part && Solid.Material.IsValid()) Part->SetMaterial(0,Solid.Material.Get());
    }

    void Environment();
    void Light(float Seconds, float Weather, double Solar=100., double SolarAz=0.,bool FreeCamera=false,FNavigationLight Moon={});
    double Shore(double X, double Y) const;
    double Height(double X, double Y) const;
    void Landscape();
    void Islands();
    void Ocean();
    void Runway(double Start, double Center, double Span, double Width, const FString& Near, const FString& Far);
    void Facilities();
    void Surroundings();
};

FFlightWorld::FFlightWorld() = default;
FFlightWorld::~FFlightWorld() { Clear(); }

AActor* FFlightWorld::Root() const { return Data ? Data->Stage.Get() : nullptr; }

double FFlightWorld::FieldSurface(double X, double Y) const
{
    if (!Data || !Data->Survey.Ready()) return 0.;
    // Heights are relative to the active runway. The altimeter reads the
    // pavement on the centreline, terrain past the threshold and sea over water.
    if (X>=0 && X<=Data->Length && FMath::Abs(Y)<=22.5) return 0.;
    return FMath::Max(Data->Height(X,Y), -Data->Survey.Datum);
}

static bool RampControl()
{
    // A paired QA run keeps the pavement scan, optical exposure and clock
    // identical while measuring only the foundation shadow under the gear.
    static const bool Baseline=FParse::Param(FCommandLine::Get(),TEXT("WatchRampBaselineQA")) &&
        (FParse::Param(FCommandLine::Get(),TEXT("WatchBlueQA")) ||
         FParse::Param(FCommandLine::Get(),TEXT("WatchTrafficQA")));
    return Baseline;
}

void FFlightWorld::ShadeAirframe(const FString& Type,double X,double Y,double Yaw,double AGL)
{
    if(!RampControl() && Data && Data->Scene<3) Data->RampShade.Add(Data->Land.Material.Get(),Type,X,Y,Yaw,AGL);
}

void FFlightWorld::ShadeVehicle(double X,double Y,double Angle,double Length,double Width,double Strength)
{
    if(RampControl() || !Data || Data->Scene>=3 || !(Strength>0.)) return;
    // Negative strength selects the compact body and four tyre contacts.
    Data->RampShade.Submit(Data->Land.Material.Get(),FLinearColor(X,Y,-Strength,1.f),
        FLinearColor(FMath::Cos(Angle)/Length,FMath::Sin(Angle)/Length,Length/Width,1.f));
}

void FFlightWorld::FinishRampShade()
{
    if(Data && Data->Scene<3) Data->RampShade.Finish(Data->Land.Material.Get());
}

void FFlightWorld::RegisterGround(UMaterialInstanceDynamic* Ground)
{
    if(!Data) return;
    Data->GroundMaterial.Reset(Ground);
    Data->LastWeather=-1.f;
}

// Render one control exposure in the automated watch. This is deliberately
// applied after the matching normal exposure to validate the GPU result.
void FFlightWorld::DisableSurveyForReview()
{
    if(Data && Data->GroundMaterial.IsValid())
        Data->GroundMaterial->SetScalarParameterValue(TEXT("SurveyWeight"),0.f);
}

void FFlightWorld::ClearSkyForReview(bool Inspector,bool Oblique)
{
    if(!Data) return;
    if(Data->Fog) Data->Fog->SetVisibility(Oblique);
    if(Data->Cloud) Data->Cloud->SetVisibility(false);
    if(Data->Air) Data->Air->SetAerialPespectiveViewDistanceScale(Oblique?.91f:.025f);
    if(Inspector)
    {
        // Fixed daylight for the menu camera, which bypasses the sensor's
        // exposure curve. Repeated changes of view never accumulate gain.
        Data->Sun->SetIntensity(Data->Scene>=3?3.88f:4.62f);
        Data->Sky->SetIntensity(Data->Scene>=3?.78f:.95f);
    }
}

void FFlightWorld::Clear()
{
    if(AActor* Stage=Root())
    {
        // The renderer owns a copy of every submitted surface. Once this
        // stage is retired, free its game-thread staging buffers before
        // building the next one. Garbage collection can otherwise retain
        // several whole terrain grids between successive camera changes.
        TInlineComponentArray<UProceduralMeshComponent*> Meshes;
        Stage->GetComponents(Meshes);
        const int64 Groves=FFieldGrove::Retire(Stage);
        int64 Retired=0;
        for(auto* Mesh:Meshes)
        {
            if(!IsValid(Mesh) || Mesh->GetCollisionEnabled()!=ECollisionEnabled::NoCollision) continue;
            if(Mesh->IsRegistered()) Mesh->UnregisterComponent();
            for(int32 K=0;K<Mesh->GetNumSections();++K)
            {
                if(auto* Section=Mesh->GetProcMeshSection(K))
                {
                    Retired+=Section->ProcVertexBuffer.GetAllocatedSize()+Section->ProcIndexBuffer.GetAllocatedSize();
                    Section->Reset();
                }
            }
        }
        UE_LOG(LogTemp,Display,TEXT("Watchfloor released %lld KiB of geometry from scene %d"),
            Retired/1024,Data->Scene);
        if(Groves) UE_LOG(LogTemp,Display,TEXT("Watchfloor released %lld KiB of grove transforms"),Groves/1024);
        Stage->Destroy();
    }
    Data.Reset();
}

void FFlightWorld::Build(UWorld* World, int32 Scene)
{
    const bool Replacing=World && Root() && Root()->GetWorld()==World;
    Clear();
    if (!World) return;
    if(Replacing && World->Scene && !World->bIsTearingDown)
    {
        // A direct switch between live feeds removes one complete environment
        // and uploads another in the same game frame. Process the removals now
        // so Metal need not hold both sets of render buffers during upload.
        const double Start=FPlatformTime::Seconds();
        UpdateAllPrimitiveSceneInfosForScenes({World->Scene});
        FlushRenderingCommands();
        UE_LOG(LogTemp,Display,TEXT("Watchfloor retired render buffers in %.1f ms before scene %d"),
            1000.*(FPlatformTime::Seconds()-Start),Scene);
    }
    Data = MakeUnique<FFlightWorldData>();
    Data->Stage = World->SpawnActor<AActor>();
    if (!Root()) { Data.Reset(); return; }
    Attach<USceneComponent>(Root());
    Data->Scene = Scene;
    Data->Random.Initialize(9831 + Scene * 513);
    if(Scene<3 && !Data->Survey.Load(Scene))
    {
        UE_LOG(LogTemp,Error,TEXT("Watchfloor missing field data for scene %d"),Scene);
    }
    Data->Length = Scene == 2 ? 3410. : 2600.;
    // Scene 99 is the independently lit hangar studio.
    Data->Solid.Start(Root(), TEXT("/Game/Art/M_Solid.M_Solid"),
        Scene==99?NAME_None:WatchArt::StageSurface());
    Data->Land.Start(Root(), TEXT("/Game/Art/M_Land.M_Land"));
    Data->Water.Start(Root(), TEXT("/Game/Art/M_Water.M_Water"));
    Data->Environment();
    Data->LastWeather=-1.f;
    Data->Ocean();
    Data->Water.Flush(Root(),false);
    if (Scene < 3)
    {
        Data->LightHalos.Material.Reset(Data->Solid.Material.Get());
        if(Data->Land.Material.IsValid())
            Data->Land.Material->SetScalarParameterValue(TEXT("FieldPaving"),1.f);
        Data->Landscape();
        Data->Water.Flush(Root(),false);
        if(auto* Terrain=Data->Land.Flush(Root(),false))
        {
            RegisterGround(Terrain->CreateDynamicMaterialInstance(0,Data->Land.Material->GetMaterial()));
            WatchSurvey::Bind(Data->GroundMaterial.Get(),Scene);
            if(Scene!=0) WatchSurvey::Bind(Data->Water.Material.Get(),Scene);
        }
        Data->Runway(0,0,Data->Length,Scene == 2 ? 61. : 45.,
            Scene == 2 ? TEXT("06R") : Scene ? TEXT("09") : TEXT("21"),
            Scene == 2 ? TEXT("24L") : Scene ? TEXT("27") : TEXT("03"));
        // The two Guam pavement centrelines are separated by about 550 m.
        // 06L's surveyed midpoint is 134 m farther along the departure axis.
        if (Scene == 2) Data->Runway(230,-550,3218,61,TEXT("06L"),TEXT("24R"));
        Data->Facilities();
        Data->Land.Flush(Root(),false);
        Data->Solid.Flush(Root(),true);
        Data->Surroundings();
        Data->NightRig=Data->LightHalos.Flush(Root(),false);
    }
}

void FFlightWorld::Update(float TimeOfDaySeconds, float Weather01,double Elevation,double SunBearing,
                          bool FreeCamera,bool OpticalPaint,FNavigationLight Moon)
{
    if (!Root()) return;
    if(Data->LastOpticalPaint!=OpticalPaint && Data->Solid.Material.IsValid())
    {
        Data->Solid.Material->SetScalarParameterValue(TEXT("OpticalPaint"),OpticalPaint?1.f:0.f);
        if(Data->GroundMaterial.IsValid()) Data->GroundMaterial->SetScalarParameterValue(TEXT("OpticalPaint"),OpticalPaint?1.f:0.f);
        Data->LastOpticalPaint=OpticalPaint;
    }
    if (!Data->Hills.IsEmpty()) Data->Islands();
    Data->Land.Flush(Root(),false);
    Data->Solid.Flush(Root(),true);
    Data->Light(TimeOfDaySeconds, FMath::Clamp(Weather01,0.f,1.f),Elevation,SunBearing,FreeCamera,Moon);
}

void FFlightWorld::NavigationDeck(FVector2D Drift,double Threshold,FVector2D Gradient,double Bearing)
{
    if(!Root() || !Data->UsingNavigationClouds || !Data->NavigationClouds.IsValid()) return;
    const double A=FMath::DegreesToRadians(Bearing);
    auto* Volume=Data->NavigationClouds.Get();
    Volume->SetScalarParameterValue(TEXT("OffsetEast"),Drift.X);
    Volume->SetScalarParameterValue(TEXT("OffsetSouth"),Drift.Y);
    Volume->SetScalarParameterValue(TEXT("Cutoff"),Threshold);
    Volume->SetScalarParameterValue(TEXT("SlopeEast"),Gradient.X);
    Volume->SetScalarParameterValue(TEXT("SlopeSouth"),Gradient.Y);
    Volume->SetScalarParameterValue(TEXT("AxisSine"),FMath::Sin(A));
    Volume->SetScalarParameterValue(TEXT("AxisCosine"),FMath::Cos(A));
}

void FFlightWorld::LoadModel(const FString& Name, FVector Center, float YawDeg, float Scale)
{
    if (Root()) Data->Model(Name, Center, YawDeg, Scale);
}

// One upward-facing quad per marking in the existing batch. Narrow paint
// does not need the four side walls, bottom face or shadow of a box.
void FFlightWorld::PavingMark(FVector Center,double Length,double Width,FLinearColor Tint,double Yaw,bool Slab)
{
    if(Root()) Data->Land.Rect(Center,Length,Width,Tint,Slab?Paving:Paint,Yaw);
}

void FFlightWorld::RoadFace(TConstArrayView<FVector> Points,FVector Normal,FLinearColor Tint,bool Asphalt)
{
    if(!Root() || Points.Num()<3) return;
    auto& Batch=Asphalt?Data->Land:Data->Solid;
    const int32 Start=Batch.P.Num();
    for(const auto& Point:Points) Batch.Vertex(Point,Normal,Tint,Asphalt?Tarmac:Paint);
    for(int32 I=2;I<Points.Num();++I)
        Batch.Indices.Append({Start,Start+I,Start+I-1});
}

void FFlightWorld::Box(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg)
{
    if (!Root()) return;
    // Large flat pads receive the same textured surfaces as departure bases.
    if (FMath::Min(Dimensions.X,Dimensions.Y) > 7. && Dimensions.Z < 5.)
    {
        const bool Subgrade = Dimensions.Z > 2.;
        const int32 Finish = Subgrade ? Rock : Tint.R < .18f ? Tarmac : Paving;
        Data->Land.Block(Center, Dimensions, Tint, YawDeg, Finish);
    }
    else Data->Solid.Block(Center, Dimensions, Tint, YawDeg);
}

#include "Earthwork.inl"

void FFlightWorld::Cylinder(FVector Center, float Radius, float Height, FLinearColor Tint)
{
    if (Root()) Data->Solid.Drum(Center, Radius, Height, Tint);
}

void FFlightWorld::Sphere(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg)
{
    if (!Root()) return;
    const FRotator Rotate(0.,YawDeg,0.);
    const bool Stone = Center.Z < WaterLevel;
    const int32 Segments = Stone ? 9 : 24, Rings = Stone ? 5 : 12;
    FFieldGeometry& Mesh = Stone ? Data->Land : Data->Solid;
    for (int32 J=0; J<=Rings; ++J)
    {
        const double Latitude = (double(J)/Rings - .5) * Tau * .5;
        for (int32 I=0; I<=Segments; ++I)
        {
            const double Angle = Tau*I/Segments;
            const FVector V(FMath::Cos(Angle)*FMath::Cos(Latitude), FMath::Sin(Angle)*FMath::Cos(Latitude), FMath::Sin(Latitude));
            const FVector Normal = Rotate.RotateVector(V / Dimensions.ComponentMax(FVector(.001))).GetSafeNormal();
            const FVector Point = Rotate.RotateVector(V*Dimensions*.5);
            const float Grain = Stone ? Noise(Center.X+Point.X, Center.Y+Point.Y+Point.Z,1.7) : 0.f;
            const int32 K = Mesh.Vertex(Center+Point*(1.+.41*Grain), Normal, Tint*(1.f+.52f*Grain), Stone ? Rock : Paint);
            if (I && J) Mesh.Indices.Append({K-Segments-2, K, K-Segments-1, K-Segments-2, K-1, K});
        }
    }
}

void FFlightWorld::Landform(FVector Center, FVector Dimensions, FLinearColor Tint, float YawDeg)
{
    if (Root()) Data->Hills.Add({Center,Dimensions,Tint,FMath::DegreesToRadians(double(YawDeg))});
}

void FFlightWorldData::Islands()
{
    const bool Shoal = Scene == 5;
    const double Cell = Shoal ? 3. : 11.;
    // Keep the island shape fixed when a different cue shifts the local origin.
    const FVector Origin=Shoal ? FVector::ZeroVector : Hills[0].Center;
    const double Floor = Shoal ? -4.5 : -30.;
    FBox2D Bounds(ForceInit);
    for (const FRelief& Hill : Hills)
    {
        const FVector2D C(Hill.Center.X,Hill.Center.Y);
        const FVector2D R(FMath::Max(Hill.Dimensions.X,Hill.Dimensions.Y)*.58 + Cell*3.);
        Bounds += C-R;
        Bounds += C+R;
    }
    const int32 NX = FMath::CeilToInt(Bounds.GetSize().X/Cell)+2;
    const int32 NY = FMath::CeilToInt(Bounds.GetSize().Y/Cell)+2;
    TArray<float> Ground;
    TArray<FLinearColor> RockHue;
    Ground.Init(Floor,NX*NY);
    RockHue.Init(Color(Shoal ? 0xb1a58b : 0x716c56),NX*NY);
    for (const FRelief& Hill : Hills)
    {
        const FVector2D C(Hill.Center.X-Bounds.Min.X,Hill.Center.Y-Bounds.Min.Y);
        const double R=FMath::Max(Hill.Dimensions.X,Hill.Dimensions.Y)*.57;
        const double Cos=FMath::Cos(Hill.Yaw), Sin=FMath::Sin(Hill.Yaw);
        const int32 A=FMath::Max(0,FMath::FloorToInt((C.X-R)/Cell));
        const int32 B=FMath::Min(NX-1,FMath::CeilToInt((C.X+R)/Cell));
        const int32 L=FMath::Max(0,FMath::FloorToInt((C.Y-R)/Cell));
        const int32 H=FMath::Min(NY-1,FMath::CeilToInt((C.Y+R)/Cell));
        for(int32 J=L; J<=H; ++J)
        {
            for(int32 I=A; I<=B; ++I)
            {
                const double DX=I*Cell-C.X, DY=J*Cell-C.Y;
                const double U=(DX*Cos+DY*Sin)*2./Hill.Dimensions.X;
                const double V=(DY*Cos-DX*Sin)*2./Hill.Dimensions.Y;
                const double Power=1.-U*U-V*V;
                if(Power<=0.) continue;
                const int32 K=J*NX+I;
                const double Elevation=Hill.Center.Z+Hill.Dimensions.Z*.5*FMath::Pow(Power,.81);
                if(Elevation>Ground[K])
                {
                    Ground[K]=Elevation;
                    RockHue[K]=Hill.Tint;
                }
            }
        }
    }
    // Merge the ridgelines before erosion. At an analyst's zoom this avoids
    // both intersections between domes and discontinuous shading at saddles.
    TArray<float> Smooth=Ground;
    for(int32 Pass=0; Pass<(Shoal?2:5);++Pass)
    {
        for(int32 K=NX+1; K<Ground.Num()-NX-1; ++K)
            Smooth[K]=(Ground[K]*3.f+Ground[K-NX]+Ground[K+NX]+Ground[K-1]+Ground[K+1])/7.f;
        Swap(Ground,Smooth);
    }
    for(int32 J=0; J<NY; ++J)
    {
        for(int32 I=0; I<NX; ++I)
        {
            const int32 K=J*NX+I;
            if(Ground[K]<=Floor) continue;
            const double X=Bounds.Min.X+I*Cell, Y=Bounds.Min.Y+J*Cell;
            const double N=Noise(X-Origin.X,Y-Origin.Y,Cell*12.)*.65+Noise(X-Origin.X,Y-Origin.Y,Cell*4.3)*.38+
                Noise(X-Origin.X,Y-Origin.Y,Cell*1.67)*.23;
            Ground[K]+=N*(Shoal ? 1.45 : 31.+.29*Ground[K]);
            if(Shoal) {
                // Water-filled channels and sediment ridges radiate from
                // the end of the pipeline. Flatten the working pad at grade.
                const double R=FMath::Sqrt(FMath::Square(X-524.)+FMath::Square(Y-151.));
                const double A=FMath::Atan2(Y-151.,X-524.)+.32*Noise(X,Y,49.);
                const double Channel=FMath::Pow(FMath::Abs(FMath::Cos(5.*A+.011*R)),10.);
                Ground[K]-=Channel*1.73*Ramp(19.,66.,R);
                Ground[K]=FMath::Lerp(2.64f,Ground[K],Ramp(18.,26.,R));
            }
        }
    }
    for(int32 J=0; J<NY; ++J)
    {
        for(int32 I=0; I<NX; ++I)
        {
            const int32 K=J*NX+I;
            const double X=Bounds.Min.X+I*Cell, Y=Bounds.Min.Y+J*Cell;
            const double Z=Ground[K];
            const double Dx=(I>0 && I<NX-1) ? Ground[K+1]-Ground[K-1] : 0.;
            const double Dy=(J>0 && J<NY-1) ? Ground[K+NX]-Ground[K-NX] : 0.;
            const FVector Normal = FVector(-Dx,-Dy,Cell*2.).GetSafeNormal();
            const float Plant = Shoal ? 0.f : Ramp(.5,12.,Z)*Ramp(.51,.9,Normal.Z);
            const float Grain = Noise(X-Origin.X,Y-Origin.Y,Cell*2.)*.26f+Noise(X-Origin.X,Y-Origin.Y,Cell*10.)*.5f;
            const FLinearColor Base = FMath::Lerp(RockHue[K],Color(0x304526),Plant*.72f);
            const FLinearColor Sand = Color(Shoal ? 0xbfb89d : 0xa2997c);
            FLinearColor Hue = FMath::Lerp(Sand,Base,Ramp(-1.,Shoal ? 1. : 5.,Z));
            if(Shoal) Hue=FMath::Lerp(Color(0x666754),Hue,Ramp(-2.,1.85,Z+Noise(X,Y,6.)*.72));
            const int32 V=Land.Vertex(FVector(X,Y,Z),Normal,Hue*(.96f+Grain),Plant>.55f ? Turf : Rock);
            if(I && J && FMath::Max(FMath::Max(Z,double(Ground[K-1])),
               double(FMath::Max(Ground[K-NX],Ground[K-NX-1])))>=WaterLevel-.5)
                Land.Indices.Append({V-NX-1,V,V-NX,V-NX-1,V-1,V});
        }
    }
    Hills.Empty();
}

void FFlightWorldData::Environment()
{
    AActor* Owner = Stage.Get();
    Air = Attach<USkyAtmosphereComponent>(Owner);
    Air->SetRayleighScatteringScale(.032f);
    Sun = Attach<UDirectionalLightComponent>(Owner);
    Sun->SetAtmosphereSunLight(true);
    Sun->SetLightSourceAngle(.54f);
    Sun->SetDynamicShadowDistanceMovableLight(Scene>=3?865000.f:257000.f);
    Sun->SetDynamicShadowCascades(4);
    Sun->SetCascadeDistributionExponent(Scene>=3?1.38f:2.2f);
    Sun->SetShadowBias(.30f);
    Sun->SetShadowSlopeBias(.44f);
    // Contact shadows retain fine roof and wheel detail within the nearest
    // shadow cascade. Limit their physical range in the orbital projection.
    Sun->ContactShadowLengthInWS=true;
    Sun->ContactShadowLength=Scene>=3?165.f:76.f;
    Sun->ContactShadowCastingIntensity=.64f;
    Sun->bCastCloudShadows=Scene<3;
    Sun->CloudShadowExtent=11.f;
    Sun->CloudShadowStrength=.67f;
    Sun->CloudShadowOnAtmosphereStrength=.36f;
    Sun->CloudShadowOnSurfaceStrength=.64f;
    Sun->MarkRenderStateDirty();
    Sky = Attach<USkyLightComponent>(Owner);
    Sky->SetRealTimeCapture(true);
    Sky->SetLowerHemisphereColor(FLinearColor(.07f,.065f,.055f));
    Fog = Attach<UExponentialHeightFogComponent>(Owner);
    Fog->SetFogHeightFalloff(.065f);
    Fog->SetStartDistance(4500.f);
    Fog->SetFogMaxOpacity(.92f);
    Cloud = Attach<UVolumetricCloudComponent>(Owner);
    Cloud->SetLayerHeight(4.f);
    Cloud->SetViewSampleCountScale(Scene<3?1.55f:.7f);
    Cloud->SetShadowViewSampleCountScale(.55f);
    if (auto* Base = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/EngineSky/VolumetricClouds/m_SimpleVolumetricCloud_Inst.m_SimpleVolumetricCloud_Inst")))
    {
        Base->EnsureIsComplete();
        CloudMaterial.Reset(UMaterialInstanceDynamic::Create(Base,Owner));
        // The stock cloud material advects using engine uptime, even while
        // the watch is paused. Hold its wind for the paired navigation
        // heat check so an intervening cloud shadow cannot disguise a leak.
        // Keep the scenario cloud coverage, lighting and both sensor passes.
        if(FParse::Param(FCommandLine::Get(),TEXT("WatchBlueQA")) &&
           FParse::Param(FCommandLine::Get(),TEXT("WatchBlueThermalQA")) && CloudMaterial.IsValid())
        {
            CloudMaterial->SetVectorParameterValue(TEXT("Layout_WindControls"),FLinearColor::Transparent);
            UE_LOG(LogTemp,Display,TEXT("Blue thermal pair holding cloud wind"));
        }
        Cloud->SetMaterial(CloudMaterial.Get());
    }
    Light(32400.f,.2f);
}

void FFlightWorldData::Light(float Seconds, float Weather, double Solar, double SolarAz, bool FreeCamera,FNavigationLight Moon)
{
    const double Angle = (Seconds / 86400. - .5)*Tau;
    const double Elevation = Solar<=90.?Solar:73. * FMath::Cos(Angle);
    const double Bearing = Scene == 0 ? 206.65 : Scene == 1 ? 92.53 : Scene == 2 ? 65.73 : 0.;
    const float Day = Ramp(-6.,12.,Elevation);
    const float Gold = Ramp(30.,1.,Elevation);
    if(NightRig) NightRig->SetVisibility(Elevation<4.);
    const float Brightness = Day * (1.f-.63f*Weather);
    // Do not swing the sunlight 180 degrees when a forward optical camera
    // crosses sunset. Dim it in place and light the ground from the actual
    // lunar bearing when the moon is up. No second shadow map or fake disk.
    const bool Navigation=Moon.Active() && Solar<=90.;
    const float Reflected=Navigation?float(Moon.MoonPower(Elevation,Weather)):0.f;
    if(Reflected>0.f && !MoonLamp)
    {
        MoonLamp=Attach<UDirectionalLightComponent>(Stage.Get());
        MoonLamp->SetCastShadows(false);
        MoonLamp->SetAtmosphereSunLight(false);
        MoonLamp->SetLightColor(FLinearColor(.59f,.68f,.86f));
    }
    if(MoonLamp)
    {
        if(Reflected>0.f) MoonLamp->SetWorldRotation(FRotator(-Moon.Elevation,Moon.Bearing+180.,0.));
        MoonLamp->SetIntensity(Reflected);
    }
    const double Heading=Solar<=90.?SolarAz+180.:FMath::RadiansToDegrees(Angle)-Bearing;
    Sun->SetWorldRotation(Navigation?FRotator(-Elevation,Heading,0.):
        FRotator(-FMath::Max(4.,FMath::Abs(Elevation)),Heading+(Elevation<0.?180.:0.),0.));
    Sun->SetLightColor(FMath::Lerp(FLinearColor(.47,.59,.86), FLinearColor(1.,.982-.24*Gold,.93-.41*Gold), Day));
    const float Direct=Navigation?float(FNavigationLight::SunPower(Elevation)):1.f;
    Sun->SetIntensity(Direct*(.092f + Brightness*(Scene<3?9.3f:8.2f)));
    // At the solar horizon the atmosphere loses its direct source before
    // it loses its diffuse sky. Restore cool fill and localise the remaining
    // amber light along the actual evening or morning solar azimuth.
    const float Twilight=Navigation?float(FNavigationLight::Twilight(Elevation)):0.f;
    Sky->SetIntensity((Scene>=3?.77f:.96f) + Weather*.52f + 1.15f*Twilight);
    const FLinearColor Scatter=FLinearColor(.35f,.45f,.56f)*(.015f+.85f*Brightness);
    Fog->SetFogInscatteringColor(Scatter+FLinearColor(.044f,.073f,.146f,0.f)*Twilight);
    Fog->SetDirectionalInscatteringColor(FLinearColor(.46f,.166f,.046f)*Twilight*(1.f-.8f*Weather));
    // The default engine cloud field still produces opaque cells at zero
    // coverage. Do not let them erase clear-sky traffic in the hold view.
    constexpr float TraceCover=.02f;
    if (FreeCamera!=LastFreeCamera || FMath::Abs(Weather - LastWeather) > .002f ||
        (Weather<TraceCover)!=(LastWeather<TraceCover))
    {
        LastWeather = Weather;
        LastFreeCamera = FreeCamera;
        const bool Overflight=Scene>=3;
        Air->SetMieScatteringScale(Overflight ? .002f : .0048f + Weather*.008f);
        // A forward-looking lens sees the full air column, whereas the
        // evidence projection uses a compressed camera range.
        Air->SetAerialPespectiveViewDistanceScale(Overflight && !FreeCamera ? .28f : 1.01f);
        Fog->SetStartDistance(Overflight ? 4500.f : FMath::Lerp(35000.f,4500.f,Weather));
        Fog->SetFogDensity(Overflight ? .00018f+.00058f*Weather : .00295f+.0073f*Weather*Weather);
        // The free camera is at the simulated altitude. Only the
        // compressed evidence camera needs a separate planar weather pass.
        const bool Forward=Overflight && FreeCamera;
        // Sky pixels have effectively infinite depth. Stop the flat fog
        // integral at the free lens's 150 km reach (sensor-horizon.js).
        // The atmosphere continues beyond it. Zero restores the other views.
        Fog->SetEndDistance(Forward ? 15000000.f : 0.f);
        if(Forward && !NavigationClouds.IsValid())
        {
            if(auto* Base=LoadObject<UMaterialInterface>(nullptr,
                TEXT("/Game/Art/M_NavigationClouds.M_NavigationClouds")))
            {
                Base->EnsureIsComplete();
                NavigationClouds.Reset(UMaterialInstanceDynamic::Create(Base,Stage.Get()));
            }
            else UE_LOG(LogTemp,Warning,TEXT("Missing navigation cloud material"));
        }
        const bool Volume=Forward && NavigationClouds.IsValid();
        if(Volume!=UsingNavigationClouds)
        {
            UsingNavigationClouds=Volume;
            Cloud->SetMaterial(Volume ? NavigationClouds.Get() : CloudMaterial.Get());
            Cloud->SetLayerHeight(Volume?2.6f:4.f);
            Cloud->SetViewSampleCountScale(Volume?1.45f:.7f);
            Sun->bCastCloudShadows=Volume;
            Sun->CloudShadowExtent=Volume?54.f:11.f;
            Sun->MarkRenderStateDirty();
        }
        Cloud->SetLayerBottomAltitude(Volume?.91f:Overflight ? 18.5f : 2.65f-Weather*1.65f);
        Cloud->SetVisibility(Overflight || Weather>=TraceCover);
        const float Coverage=FMath::Lerp(0.f,.075f,FMath::SmoothStep(TraceCover,.16f,Weather))+.50f*Weather;
        if (CloudMaterial.IsValid()) CloudMaterial->SetScalarParameterValue(TEXT("Cloud_GlobalCoverage"),Overflight?0.f:Coverage);
        if(GroundMaterial.IsValid()) GroundMaterial->SetScalarParameterValue(TEXT("Weather"), Weather);
        for (auto* Surface : { &Solid, &Land, &Water })
            if (Surface->Material.IsValid()) Surface->Material->SetScalarParameterValue(TEXT("Weather"), Weather);
    }
    if (Water.Material.IsValid()) Water.Material->SetScalarParameterValue(TEXT("WatchTime"), Seconds);
    if (Solid.Material.IsValid()) {
        Solid.Material->SetScalarParameterValue(TEXT("WatchTime"), Seconds);
        Solid.Material->SetScalarParameterValue(TEXT("BladeLight"), Brightness);
    }
}

// Airfield land masks, sampled water depth and terrain share a datum.
double FFlightWorldData::Shore(double X, double Y) const
{
    if (Scene < 3) return Survey.Ready() ? Survey.ShoreDistance(X,Y) : 28000.;
    const double Ripple = Noise(X,Y,680.)*205. + Noise(X,Y,210.)*70. + Noise(X,Y,73.)*19.;
    if (Scene == 3 || Scene == 6)
    {
        // Reclaimed strip with a shelf of fragmented near-surface coral.
        const double U = FMath::Max(0.,FMath::Abs(X)-1310.);
        return 293. - FMath::Sqrt(U*U + (Y-31.)*(Y-31.)) + .58*Ripple;
    }
    if (Scene == 5)
    {
        const double Angle = FMath::Atan2(Y/.7,X);
        const double Radial = FMath::Sqrt(X*X+Y*Y/.49);
        const double Rim = 550.+57.*FMath::Cos(6.*Angle);
        return 27.-FMath::Abs(Radial-Rim)+.23*Ripple;
    }
    if (Scene == 4 || Scene == 7)
    {
        const double D = Y - 555. - FMath::Abs(Y-1450.)*.19 + Ripple;
        const double Quay = FMath::Min(1120.-FMath::Abs(X),Y);
        return FMath::Min(3060.-Y,FMath::Min(3200.-FMath::Abs(X),
            Scene == 4 ? FMath::Max(D,Quay) : D));
    }
    return -28000.;
}

// The plateau narrows east of the service yards. Keep both runways,
// the northern spur, the southern service road and the approach arrays
// flat. Outside them return to the measured scarp on either flank.
// guam.py only adds 2 m relief beyond the end of this transition.
static float GuamScarp(double X,double Y)
{
    const double Side=FMath::Max(-Y-969.,Y-620.);
    const double End=FMath::Min(X-3530.,FMath::Max(-Y-710.,Y-312.));
    return Ramp(2180.,2320.,X)*Ramp(0.,105.,FMath::Max(Side,End));
}

double FFlightWorldData::Grade(double X,double Y,double Altitude,double Inland) const
{
    // Flatten only the authored pavement and its apron. Blend down to the
    // surveyed shoreline at Puerto Princesa and the northern cliff on Guam.
    const double Side = Scene==2 ? FMath::Max(-Y-1280.,Y-635.) : FMath::Abs(Y)-635.;
    const double Past = Scene==1 ? 82. : 348.;
    const double FromField=FMath::Max3(-X-335.,X-Length-Past,Side);
    float Grading=(1.f-Ramp(0.,Scene==1?148.:294.,FromField))*Ramp(0.,Scene==1?90.:125.,Inland);
    if(Scene==2) Grading*=1.f-GuamScarp(X,Y);
    double Z=Altitude-Survey.Datum;
    if(Inland<=0.) return FMath::Min(-Survey.Datum-.25,Z);
    if(X<0. && X>=-5700. && FMath::Abs(Y)<190.)
    {
        // GLO-30 can include canopy and rooftops. Preserve a protected
        // centreline below the three-degree final without losing the ridges.
        const double Limit=.022*(-X)+.25;
        Z=FMath::Lerp(FMath::Min(Z,Limit),Z,double(Ramp(60.,190.,FMath::Abs(Y))));
    }
    return FMath::Lerp(Z,-.12,double(Grading));
}

double FFlightWorldData::Height(double X,double Y) const
{
    if(!Survey.Ready()) return -.12;
    if(!GroundSamples.IsEmpty()) return SurfaceHeight(X,Y);
    const double Altitude=FFieldAtlas::Interpolate(X,Y,[this](int32 K){ return Survey.Grid[K].Altitude(); });
    return Grade(X,Y,Altitude,Shore(X,Y));
}

double FFlightWorldData::SurfaceHeight(double X,double Y) const
{
    if(GroundSamples.IsEmpty()) return Height(X,Y);
    const double Base=FFieldAtlas::Interpolate(X,Y,[this](int32 K){ return double(GroundSamples[K]); });
    return Cliffs.Offset(X,Y)+Ridges.Height(X,Y,GroundSamples,Base);
}

// Guam's eastern shelf has a 2 m cliff mesh but the water phase still uses
// the 14 m atlas. Smooth its axis-distance steps before the 18 m sea mesh
// resamples them. Retain the original distance for tint and all terrain.
static double GuamBreakerDistance(const FFieldAtlas& Survey,double X,double Y,double Shore)
{
    if(!Survey.Ready() || X<=1200. || X>=5600. || FMath::Abs(Y)>=2330. || FMath::Abs(Shore)>=172.)
        return Shore;
    const double Blend=Ramp(1200.,1700.,X)*(1.-Ramp(5200.,5600.,X))*
        (1.-Ramp(2170.,2330.,FMath::Abs(Y)))*(1.-Ramp(106.,172.,FMath::Abs(Shore)));
    // This window stays entirely in the regular part of the atlas. A
    // binomial filter of radius two has a standard deviation of one cell.
    const double D=FFieldAtlas::Interpolate(X,Y,[&Survey](int32 K)
    {
        static constexpr int32 Weight[5]={1,4,6,4,1};
        int32 Sum=0, Along=0, Across=0;
        for(int32 J=-2;J<=2;++J)
            for(int32 I=-2;I<=2;++I)
            {
                const int32 Tap=Weight[J+2]*Weight[I+2]*Survey.Grid[K+J*FFieldAtlas::Width+I].Shore;
                Sum+=Tap;
                Along+=I*Tap;
                Across+=J*Tap;
            }
        // The same taps give the local gradient in atlas axes. Blend the
        // local stretch with the mean axis-path stretch to reject outliers.
        constexpr double Units=8./256., Cell=FFieldAtlas::Pitch;
        const double Slope=FMath::Sqrt(double(Along)*Along+double(Across)*Across)*Units/Cell;
        const double Scale=.5*(UE_DOUBLE_PI*.25+1./FMath::Clamp(Slope,1.,FMath::Sqrt(2.)));
        // Samples measure to the opposite cell centre. Remove the
        // half-cell bias smoothly so the sign survives the crossing.
        const double Raw=Sum*Units;
        return Raw*(1.-.5*Cell/FMath::Sqrt(Cell*Cell+Raw*Raw))*Scale;
    });
    return FMath::Lerp(Shore,D,Blend);
}

void FFlightWorldData::Ocean()
{
    // A dense grid over the littoral gives way to a curved horizon.
    const bool CoastalField=Scene==1 || Scene==2;
    const int32 Radius=CoastalField ? 203 : Scene>=3 && Scene<=7 ? 184 : 126;
    Water.Reserve((2*Radius+1)*(2*Radius+1),24*Radius*Radius);
    auto Axis = [this,CoastalField,Radius](double T)
    {
        const double A = FMath::Abs(T);
        const double Pitch = CoastalField ? 18. : Scene == 5 ? 9. : Scene >= 3 ? 23. : 46.;
        const double Distance=FMath::Sign(T) * (A * Pitch + FMath::Pow(FMath::Max(A-double(Radius-27),0.),3.)*8.);
        return Scene>=3?WatchHorizon::Extend(Distance):Distance;
    };
    for (int32 J=-Radius;J<=Radius;++J)
    {
        const double Y = Axis(J);
        for (int32 I=-Radius;I<=Radius;++I)
        {
            const double X = Axis(I) + (Scene < 3 ? Length*.5 : 0.);
            const double R = FMath::Max(0., FMath::Sqrt(X*X+Y*Y)-(Scene>=3?52500.:6800.));
            const double Shoreline = Shore(X,Y);
            const bool Reef = Scene==3 || Scene==5 || Scene==6;
            const double Faults = 92.*Noise(X,Y,181.) + 74.*Noise(X,Y,77.) + 34.*Noise(X,Y,29.);
            const float Shelf = Ramp(Reef ? -575. : -820.,-45.,Shoreline + 165.*Noise(X,Y,440.)+Faults);
            const float Shallows = Ramp(Reef ? -175. : -230.,0.,Shoreline + Faults);
            const FLinearColor Deep = FMath::Lerp(Color(0x0a2632),Color(Reef ? 0x185c70 : 0x1e5259),Shelf);
            const FLinearColor Tide = FMath::Lerp(Color(0x207976), Color(0x81b9a6),Ramp(-26.,41.,Faults));
            const FLinearColor Albedo = FMath::Lerp(Deep,Reef ? Tide : Color(0x397f79),Shallows);
            FLinearColor WaterTint=Albedo;
            if(Survey.Ready() && Shoreline<0.)
            {
                const auto& Sea=Survey.Nearest(X,Y);
                const float ReefDepth=Ramp(-23.,-1.,Sea.Altitude());
                // A land-colour vertex at the water's edge produces bright triangular
                // patches. Fade the measured seabed into a continuous coastal tint.
                const FLinearColor Bottom=FMath::Lerp(Deep,Sea.Reflectance()*.88f,.42f+ReefDepth*.30f);
                WaterTint=FMath::Lerp(Color(0x2c696d),Bottom,Ramp(12.,131.,-Shoreline));
            }
            if(Survey.Ready() && Shoreline>=0.) WaterTint=Color(0x2c696d);
            const double SeaLevel=Survey.Ready() ? -Survey.Datum : WaterLevel;
            const int32 K = Water.Vertex(FVector(X,Y,SeaLevel-R*R/12742000.),
                FVector::UpVector, WaterTint*(1.f + Noise(X,Y,230.)*.12f),0,.22f);
            // Other open seas keep a zero channel. Positive bias lets the
            // pixel shader distinguish signed coastal distances from deep sea.
            if(CoastalField) Water.UV.Last().Y=2048.-(Scene==2 ? GuamBreakerDistance(Survey,X,Y,Shoreline) : Shoreline);
            const int32 Prev = K - (2*Radius+1);
            if (I > -Radius && J > -Radius) Water.Indices.Append({Prev-1,K,Prev,Prev-1,K-1,K});
        }
    }
}

void FFlightWorldData::Landscape()
{
    if(!Survey.Ready())
    {
        Land.Rect({0.,0.,-.12},23000.,23000.,Color(0x627041),Turf);
        return;
    }
    constexpr int32 Row=FFieldAtlas::Width;
    const int32 Total=Survey.Grid.Num();
    if(Scene==2 && !Cliffs.Load()) UE_LOG(LogTemp,Error,TEXT("Missing Guam lidar detail"));
    if(!Ridges.Load(Scene)) UE_LOG(LogTemp,Warning,TEXT("Using base terrain for distant ridges"));
    GroundSamples.SetNumUninitialized(Total);
    Land.Reserve(Total,Total*6);
    for(int32 J=0;J<FFieldAtlas::Rows;++J)
    {
        const double Y=FFieldAtlas::Distance(J-FFieldAtlas::RadiusY,FFieldAtlas::NearY);
        for(int32 I=0;I<Row;++I)
        {
            const int32 K=J*Row+I;
            const double X=FFieldAtlas::Centre+FFieldAtlas::Distance(I-FFieldAtlas::RadiusX,FFieldAtlas::NearX);
            const auto& Cell=Survey.Grid[K];
            const double Inland=Cell.Shore*8.;
            const double Z=Grade(X,Y,Cell.Altitude(),Inland);
            GroundSamples[K]=float(Z);

            // Compensate the historic satellite mosaic for the illumination
            // applied again by Unreal. Preserve recorded forest and crop colour
            // contrasts, suppress low-resolution aprons beneath modelled ones.
            const bool Built=Cell.Cover==50;
            const bool Trees=Cell.Cover==10 || Cell.Cover==95;
            FLinearColor Tint=Cell.Reflectance()*(Trees ? 1.14f : 1.29f);
            if(Cell.Cover==40 || Cell.Cover==30)
                Tint=FMath::Lerp(Tint,Color(0x88854c),.14f);
            if(Built) Tint=FMath::Lerp(Tint,Color(0x716b61),.27f);
            const double Side=Scene==2 ? FMath::Max(-Y-1210.,Y-560.) :
                              Scene==1 ? FMath::Max(-Y-410.,Y-520.) : FMath::Max(-Y-540.,Y-128.);
            float Apron=1.f-Ramp(0.,83.,FMath::Max3(-X-65.,X-Length-53.,Side));
            if(Scene==2) Apron*=1.f-GuamScarp(X,Y);
            const float Dry=Apron>0.f ? DryGrass(Scene,X,Y) : 0.f;
            float Rows=1.f;
            if(Scene==0 && (Cell.Cover==40 || Cell.Cover==30) && Apron<1. && Inland>38.)
            {
                const FBasaPlot Plot(X,Y);
                const float Fields=Ramp(38.,96.,Inland)*(1.f-Apron);
                const float Influence=Fields*(Cell.Cover==40?.72f:.32f);
                Tint=FMath::Lerp(Tint,Plot.Stubble(),Influence);
                Tint*=1.f-Influence*.29f*Plot.Boundary;
                Rows=Plot.Rows;
            }
            const FLinearColor Verge=Scene==2 ?
                FMath::Lerp(Color(0x27582e),Color(0xa77151),Dry*Dry) :
                FMath::Lerp(Color(0x375d40),Color(0x9c865f),Dry);
            // Preserve more of the survey's soil colour in the cleared
            // verges, while suppressing old roofs and duplicate taxiways.
            const float Mown=Built?.97f:Trees?.84f:Scene==2?.65f:Scene==1?.76f:.73f;
            Tint=FMath::Lerp(Tint,Verge,Apron*Ramp(21.,83.,Inland)*Mown);
            if(Scene==0 && Cell.Cover==60 && Apron<.25f)
            {
                // Light, exposed gravel beside the dry-season channel.
                const float Pale=Ramp(.105,.36,Tint.GetLuminance());
                Tint=FMath::Lerp(Tint,Color(0xc2b89d),Pale*.61f);
            }
            if(Trees)
                Tint=FMath::Lerp(Tint,Color(0x263f24),.42f*(1.f-Apron));
            if(Scene==0 && Inland>46. && I>=2 && I+2<Row &&
               (FMath::Abs(Y)>2710. || X< -980. || X>10150.))
            {
                // Outside T_Basa the sampled rows grow to 100 m or more,
                // while columns remain 14 m apart. Soften narrow colour
                // streaks with a short cross-row filter, retaining cover,
                // drainage and all original vertex positions.
                const double Edge=FMath::Max3(FMath::Abs(Y)-2710.,(-980.-X)*.58,(X-10150.)*.58);
                const float Fade=Ramp(0.,380.,Edge);
                FLinearColor Swatch=Cell.Reflectance()*4.f;
                float Sum=4.f;
                for(int Offset:{-2,-1,1,2})
                {
                    const auto& Adjacent=Survey.Grid[K+Offset];
                    if(Adjacent.Shore<=0 || (Adjacent.Cover==80)!=(Cell.Cover==80)) continue;
                    const float Weight=(FMath::Abs(Offset)==1?2.f:1.f)*
                        (Adjacent.Cover==Cell.Cover?1.f:.44f);
                    Swatch+=Adjacent.Reflectance()*Weight;
                    Sum+=Weight;
                }
                // Match the late dry-season palette at the image margin.
                const FLinearColor MineralTone(1.35f,1.20f,1.02f);
                const FLinearColor LeafTone(1.38f,1.33f,1.01f);
                const auto Filtered=(Swatch*(1.f/Sum))*(Trees?LeafTone:MineralTone);
                Tint=FMath::Lerp(Tint,Filtered,Fade*.72f);
                if(Cell.Cover==40) Rows=FMath::Lerp(Rows,.81f,Fade);
            }
            if(Inland<46.)
            {
                const float Wet=Ramp(-8.,27.,Inland);
                const FLinearColor Beach=FMath::Lerp(Color(0x706755),Color(Scene==2?0x918977:0xc2b289),Wet);
                Tint=FMath::Lerp(Beach,Tint,Ramp(0.,46.,Inland+Noise(X,Y,64.)*11.));
            }
            const float Tone=1.f+.23f*Noise(X,Y,38.)+.12f*Noise(X,Y,114.);
            const bool Mineral=Inland<22. || ((Cell.Cover==60 || Built) && Apron<.5f);
            Land.Vertex(FVector(X,Y,Z),FVector::UpVector,Tint*Tone,Mineral?Rock:Turf,.94f);
            // On natural rock only, -.125 identifies the pale inland gravel.
            // Turf retains its independent crop and drying channels.
            if(Scene==0 && Cell.Cover==60 && Apron==0.f && Inland>86. &&
               (X< -400. || X>3010. || FMath::Abs(Y)>680.) && BasaGravel(Survey,I,J))
                Land.UV.Last().Y=-.125;
            if (Cell.Cover==40) Land.UV.Last().Y=-Rows*(1.-Apron)*Ramp(38.,86.,Inland);
            if (Apron>.5f) Land.UV.Last().Y=Dry*Ramp(.5,1.,Apron)*(Scene==2?.51:Scene==1?.60:.71);
            // The opaque water surface covers the submerged mesh. Retain the
            // four shoreline neighbours of each cell for seamless shallows.
            if(I && J && !Cliffs.Split(K-Row-1) && !Ridges.Split(K-Row-1) && (Cell.Shore>=0 || Survey.Grid[K-1].Shore>=0 ||
                       Survey.Grid[K-Row].Shore>=0 || Survey.Grid[K-Row-1].Shore>=0))
                Land.Indices.Append({K-Row-1,K,K-Row,K-Row-1,K-1,K});
        }
    }
    for(int32 J=1;J<FFieldAtlas::Rows-1;++J)
    for(int32 I=1;I<Row-1;++I)
    {
        const int32 K=J*Row+I;
        const FVector T=(Land.P[K+1]-Land.P[K-1]).GetSafeNormal();
        Land.N[K]=FVector::CrossProduct(T,Land.P[K+Row]-Land.P[K-Row]).GetSafeNormal();
        Land.Tangents[K]=FProcMeshTangent(T,false);
    }
#include "InlandWater.inl"
    Cliffs.Add(Land);
    Ridges.Add(Land,GroundSamples);
    // GroundSamples retains the complete regular height surface for AGL.
    // Remove submerged and replaced geometry before creating the much
    // larger procedural render buffers on unified memory.
    TArray<int32> Compact;
    Compact.Init(INDEX_NONE,Land.P.Num());
    for(int32 V:Land.Indices) Compact[V]=0;
    int32 Count=0;
    for(int32 V=0;V<Compact.Num();++V)
    {
        if(Compact[V]==INDEX_NONE) continue;
        Compact[V]=Count;
        if(Count!=V)
        {
            Land.P[Count]=Land.P[V]; Land.N[Count]=Land.N[V];
            Land.Colors[Count]=Land.Colors[V]; Land.UV[Count]=Land.UV[V];
            Land.Tangents[Count]=Land.Tangents[V];
        }
        ++Count;
    }
    for(int32& V:Land.Indices) V=Compact[V];
    Land.P.SetNum(Count,EAllowShrinking::No); Land.N.SetNum(Count,EAllowShrinking::No);
    Land.Colors.SetNum(Count,EAllowShrinking::No); Land.UV.SetNum(Count,EAllowShrinking::No);
    Land.Tangents.SetNum(Count,EAllowShrinking::No);
    UE_LOG(LogTemp,Display,TEXT("Watchfloor landscape %d uses %d vertices of %d"),Scene,Count,Compact.Num());
}

// The numbers use the same nominal 18 by 6 m character box on each strip.
// Ends are drawn in their own approach frame so both read toward midfield.
void FFlightWorldData::Runway(double Start, double Center, double Span, double Width, const FString& Near, const FString& Far)
{
    const double Half = Width*.5, Mid = Start+Span*.5;
    const FLinearColor White = Color(0xe1dfd0), Black = Color(0x343533), Yellow = Color(0xe4b646);
    // Surveyed northern concrete is greyer and slightly darker than 06R.
    // Correct for the linear aggregate response in M_Land. Tyre deposits
    // and the weather state are applied separately.
    const FLinearColor Deck = Color(Scene == 2 ? (Center<0.?0xc2c6c0:0xcdcfca) :
        Scene == 1 ? 0x59585e : 0x60615f);
    const FLinearColor Amber = Color(0xf7bd54), Lamp = Color(0xffefd8);
    // Keep the existing usable lengths and the forward camera's threshold
    // origin. Add the surveyed pavement beyond the markings separately.
    const double Overrun=Scene==0 ? 151. : Scene==1 ? 40. : Center==0. ? 150. : 246.;
    const double Total=Span+2.*Overrun;
    Land.Rect(FVector(Mid,Center,-.073),Total+7.,Width+10.,Color(0x777263),Paving);
    if(Scene==2)
    {
        // Both eastern overruns read as pale concrete in the local Guam
        // survey. Split the existing plate at the last threshold, keeping
        // the same footprint, taxiway overlap, paint and approach lights.
        Land.Rect(FVector(Mid-Overrun*.5,Center,-.042),Total-Overrun,Width+3.,Color(0x474843),Tarmac);
        Land.Rect(FVector(Start+Span+Overrun*.5,Center,-.042),Overrun,Width+3.,Deck*.96f,Paving);
    }
    else Land.Rect(FVector(Mid,Center,-.042),Total,Width+3.,Color(0x474843),Tarmac);
    if(Scene==1) Land.Rect(FVector(-117.,0.,-.055),157.,43.,Color(0x50524c),Tarmac);

    // Longitudinal resurfacing passes, with visible, slightly irregular
    // boundaries between fresh tar and worn concrete on the centre bays.
    FAirsideDetail Finish{Solid,Land};
    // Tag both receiving asphalt and the existing threshold bars. This
    // coordinate is reserved for the 45 m Bautista runway in M_Land.
    auto ThresholdUV = [&](int32 Begin)
    {
        if(Scene==1)
            for(int32 K=Begin;K<Land.UV.Num();++K) Land.UV[K].Y=12.;
    };
    const int32 Bands = Scene == 2 ? 11 : 9;
    for (int32 I = 0; I < Bands; ++I)
    {
        const double Y = Center + Width*((I+.5)/Bands-.5);
        const float Tone = Range(.95f,1.04f)*(I == Bands/2 ? .96f : 1.f);
        double A = 0.;
        while (A < Span)
        {
            const double B = FMath::Min(Span,A + Range(75,248));
            const int32 First=Land.UV.Num();
            Finish.RunwayBay(Start,Span,Center,A,B,Y,Width/Bands,Deck*(Tone*Range(.95f,1.04f)),Scene==2);
            if(A<42. || B>Span-42.) ThresholdUV(First);
            A = B;
        }
    }
    for (double S : {-1.,1.})
    {
        // Leave gaps at actual exits for the taxi paint and edge fittings.
        TArray<FVector2D> Gaps;
        if(Scene==0 && S<0.) Gaps={{19,56},{935,968},{1638,1669},{2549,2581}};
        if(Scene==1 && S<0.) Gaps={{0,7},{562,610},{668,695},{1136,1183},{1405,1465},{2370,2576}};
        if(Scene==1 && S>0.) Gaps={{48,96},{872,938},{1129,1198},{2402,2454}};
        if(Scene==2 && Center==0.) Gaps={{157,232},{2114,2171},{2678,2755}};
        if(Scene==2 && Center==0. && S>0.) Gaps.Insert(FVector2D(1504.,1559.),1);
        if(Scene==2 && Center<0.) Gaps={{279,333},{2119,2175},{2826,2887}};
        FRandomStream EdgeWear(19751+Scene*211+(Center<0.?73:0)+(S>0.?11:0));
        double Last=Start;
        auto Edge = [&](double Until)
        {
            if(Until<=Last) return;
            const double X=(Until+Last)*.5;
            // The seal sits on the recessed asphalt, clear of the lamp bases.
            Land.Rect(FVector(X,Center+S*(Half+.54),-.032),Until-Last,.1,Color(0x30302d),Paint);
            // Repairs renew a stretch of paint at a time. A worn, irregular
            // gravel margin overlaps the concrete edge and tapers into grass.
            double A=Last;
            double Gravel=5.43;
            while(A<Until)
            {
                const double B=FMath::Min(Until,A+EdgeWear.FRandRange(13.f,48.f));
                const double Next=EdgeWear.FRandRange(5.1f,6.9f);
                const float Fade=EdgeWear.FRandRange(.66f,.98f);
                Finish.PaintBar((A+B)*.5,Center+S*(Half-.52),.01,B-A,.87,White*Fade,Deck);
                const auto Soil=Color(Scene==2?0x81775d:0x928064)*EdgeWear.FRandRange(.77f,1.13f);
                auto Rim=[&](double U,double D)
                {
                    return FVector(U,Center+S*(Half+D),-.063-(D-4.48)*.011);
                };
                const FVector P=Rim(A,4.48),Q=Rim(B,4.48),R=Rim(B,Next),T=Rim(A,Gravel);
                if(S>0.) Land.Quad(P,Q,R,T,Soil,Rock,.91f);
                else Land.Quad(P,T,R,Q,Soil,Rock,.91f);
                if(B-A>14. && EdgeWear.FRand()<.37f)
                {
                    const double Extra=EdgeWear.FRandRange(.32f,1.18f);
                    Land.Rect({(A+B)*.5,Center+S*(Half+2.89),-.06},(B-A)*.76,Extra,
                              Soil*1.08f,Paving);
                }
                Gravel=Next;
                A=B;
            }
        };
        for(const FVector2D& Gap : Gaps) { Edge(Gap.X); Last=Gap.Y; }
        Edge(Start+Span);
        auto OnExit = [&](double X)
        {
            for(const FVector2D& Gap : Gaps) if(X+Start>=Gap.X-3. && X+Start<=Gap.Y+3.) return true;
            return false;
        };
        for (double X = 9.; X < Span; X += 60.)
        {
            if(OnExit(X)) continue;
            const double Y = Center + S*(Half+1.74);
            Beacon({Start+X,Y,.4},.58,X<Span-600. ? Lamp : Amber);
            Solid.Drum(FVector(Start+X,Y,.01),.57,.1,Color(0x8a8372),8);
            if (Center==0. && X<Span-600.) Model(TEXT("edge_light"),FVector(Start+X,Y,.06));
            else
            {
                Solid.Drum(FVector(Start+X,Y,.205),.064,.33,Amber,6);
                Solid.Block(FVector(Start+X,Y,.405),FVector(.19,.19,.14),X<Span-600. ? Lamp : Amber,0.,Emitter);
            }
        }
        // Inset half of the residual length at each end. Both numbers
        // are in thousands of feet. Omit a board on a taxiway mouth.
        constexpr double Unit=304.8;
        const int32 Units=FMath::FloorToInt(Span/Unit);
        const double Extra=.5*(Span-Units*Unit);
        FRunwaySigns Boards{Solid,&LightHalos,Emitter};
        for(int32 Index=1;Index<Units;++Index)
        {
            const double Station=Extra+Index*Unit;
            if(OnExit(Station)) continue;
            Boards.Distance(Start+Station,Center+S*(Half+6.7),Index,Units-Index);
        }
    }
    for (double X = 105.; X < Span-94.; X += 60.)
        Finish.PaintBar(Start+X,Center,.011,30.,.88,White*Range(.76f,.96f),Deck);
    for (double X = 85.; X < Span-64.; X += 15.)
    {
        Beacon({Start+X,Center+.57,.07},.27,X<Span-300. ? Lamp*.35f : Color(0xff2511));
        Solid.Drum(FVector(Start+X,Center+.57,.013),.15,.021,Color(0x464743),8);
        Solid.Block(FVector(Start+X,Center+.57,.031),FVector(.072,.134,.018),X < Span-300. ? Lamp : Color(0xf4341a),0.,Emitter);
    }

    for (int32 End = 0; End < 2; ++End)
    {
        const double Dir = End ? -1. : 1.;
        const double Origin = End ? Start+Span : Start;
        const FString& Digits = End ? Far : Near;
        auto Stripe = [&](double X, double Y, double L, double W, FLinearColor Tint, double Yaw = 0.)
        {
            Land.Rect(FVector(Origin+Dir*X,Center+Dir*Y,.012), L,W,Tint,Paint,Yaw);
        };
        Stripe(1.1,0.,1.9,Width,White);
        for (double S : {-1.,1.})
        {
            const int32 Stripes = Width > 50. ? 8 : 6;
            for (int32 I = 0; I < Stripes; ++I)
            {
                const int32 First=Land.UV.Num();
                Finish.PaintBar(Origin+Dir*21.5,Center+Dir*S*(2.4+3.56*I),.012,
                                30.,1.78,White*Range(.82f,1.f),Deck);
                ThresholdUV(First);
                Beacon({Origin-Dir,Center+S*(2.4+3.56*I),.16},.47,Color(End?0xff2d1e:0x4fedac));
                Solid.Block(FVector(Origin-Dir,Center+S*(2.4+3.56*I),.155),FVector(.25,.22,.23),Color(0x4fedac),0.,Emitter);
            }
            for (double X=13.;X<Overrun-6.;X+=19.)
                Stripe(-X,S*9.,22.,.95,Yellow,S*124.);
            Finish.PaintBar(Origin+Dir*321.,Center+Dir*S*11.,.012,44.,6.2,White*.93f,Deck);
            for (int32 I=1;I<=6;++I)
            {
                if (I==2) continue;
                const int32 Count = I < 3 ? 3 : I < 5 ? 2 : 1;
                for (int32 K=0;K<Count;++K)
                    Finish.PaintBar(Origin+Dir*150.*I,Center+Dir*S*(9.5+2.85*K),.012,
                                    22.,1.8,White*Range(.8f,.94f),Deck);
            }
        }
        for (int32 I=0; I<Digits.Len(); ++I)
        {
            const double X = I < 2 ? 52. : 75.;
            const double Y = I < 2 ? (I-.5)*10. : 0.;
            const TCHAR C = Digits[I];
            if (C == 'L' || C == 'R')
            {
                Stripe(X,Y-2.25,16.,1.5,White);
                if (C == 'L') Stripe(X-7.25,Y+1.,1.5,5.,White);
                else
                {
                    Stripe(X+7.25,Y+.75,1.5,4.5,White);
                    Stripe(X+.8,Y+.75,1.5,4.5,White);
                    Stripe(X+4.,Y+2.25,5.,1.5,White);
                    Stripe(X-3.8,Y+.9,8.,1.55,White,-25.);
                }
                continue;
            }
            if (C == '1')
            {
                Stripe(X,Y,18.,1.8,White);
                Stripe(X+7.1,Y-1.6,3.6,1.65,White,43.);
                continue;
            }
            constexpr uint8 Masks[] = {0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f};
            const uint8 Bits = Masks[C-'0'];
            if (Bits&1) Stripe(X+8.,Y,2.,6.,White);
            if (Bits&2) Stripe(X+4.,Y+2.,6.,2.,White);
            if (Bits&4) Stripe(X-4.,Y+2.,6.,2.,White);
            if (Bits&8) Stripe(X-8.,Y,2.,6.,White);
            if (Bits&16) Stripe(X-4.,Y-2.,6.,2.,White);
            if (Bits&32) Stripe(X+4.,Y-2.,6.,2.,White);
            if (Bits&64) Stripe(X,Y,2.,6.,White);
            else if (C=='0') for(double S : {-2.,2.}) Stripe(X,Y+S,2.,2.,White);
        }

        // Touchdown rubber: paired tracks diverge slightly downfield.
        // Individual filaments taper, darken and break as the wheels spin up.
        for (int32 Track=0; Track<118; ++Track)
        {
            const double X = Range(152.f,576.f), Y = Range(-1.8f,1.8f);
            const double L = Range(13.f,165.f), Drift = Range(-1.f,1.f);
            const double G = Range(1.35f,4.1f), R = Range(.026f,.153f);
            for (double S : {-1.,1.})
            {
                const double Side = Center+Y+S*G;
                const double Z = .003 + Track*.000045;
                const float Core=1.f-Ramp(3.,6.,FMath::Abs(Side-Center));
                const float Deposit=Core*Ramp(114.,284.,X)*(Scene==2?.36f:.25f);
                Finish.TyreMark(Origin+Dir*X,Side,Z,Dir*L,Drift,R,Black,Deck*(1.f-Deposit));
            }
        }

        // Approach bars and the four precision slope indicators.
        for (int32 I=0;I<17;++I)
        {
            const double X = Origin-Dir*(Overrun+24.+I*29.);
            if (Shore(X,Center)<12.) break;
            const int32 Bar = I==8 ? 8 : I==3 ? 5 : 1;
            const double Ground = Height(X,Center);
            const double Z = FMath::Max(Ground+.8,.8);
            Solid.Block(FVector(X,Center,Z),FVector(.17,Bar*2.6,.13),Black);
            for (int32 K=-Bar;K<=Bar;++K)
                Solid.Block(FVector(X,Center+K*1.23,Z+.11),FVector(.21,.32,.19),Lamp,0.,Emitter);
            Solid.Block(FVector(X,Center,(Ground+Z)*.5),FVector(.12,.12,Z-Ground),Yellow);
        }
        for (int32 I=0; I<4;++I)
        {
            const double X = Origin+Dir*303., Y = Center-Dir*(Half+18.+I*9.);
            Solid.Block(FVector(X,Y,.4),FVector(1.2,1.1,.85),Color(0xcbcec2));
            Solid.Block(FVector(X-Dir*.62,Y,.61),FVector(.095,.93,.22),
                I<2 ? Color(0xff2c15) : Lamp,0.,Emitter);
        }
    }
}

void FFlightWorldData::Facilities()
{
    // Local plan derived from © OpenStreetMap contributors (ODbL), the
    // project's 4242bba geo/areas/{basa,bautista,guam}.json vectors.
    // The projection follows field-anchors.js: put the surveyed midpoint at
    // Length/2 and round to metres. Curves are simplified for runtime meshes.
    // Ramp subdivisions, roofs, vehicles and stand occupancy are illustrative.
    FAirsideDetail Detail{Solid,Land};
    const FLinearColor Tar=Color(0x545651), Cement=Color(Scene==2?0xcacfc8:0x989588), Yellow=Color(0xdcaf46);
    const FLinearColor Bone=Color(0xcecdc0), Glass=Color(0x30454b), Red=Color(0xbd4836);
    auto Mark = [&](double X,double Y,double L,double W,FLinearColor Tint,double Angle=0.)
    {
        Land.Rect(FVector(X,Y,-.006),L,W,Tint,Paint,Angle);
    };
    auto Apron = [&](double A,double B,double L,double R,FLinearColor Tint)
    {
        // The wide slabs on the Philippine ramps have also aged in batches.
        if(Scene==2 || (B-A>35. && FMath::Abs(R-L)>32.)) Detail.ApronPours(A,B,L,R,Tint);
        else Land.Rect(FVector((A+B)*.5,(L+R)*.5,-.064),B-A,FMath::Abs(R-L),Tint,Paving);
    };
    // Join the opposite edges at shared mitres. The painted guide line and
    // its two borders follow the same bends as the surface, including all
    // the oblique connections to the strips.
    auto Lane = [&](const TArray<FVector2D>& Path,double Width,bool Service=false,float CivilPour=0.f)
    {
        const int32 Last=Path.Num()-1;
        TArray<FVector> Offset;
        for(int32 I=0;I<=Last;++I)
        {
            const FVector2D A=(Path[I]-Path[FMath::Max(0,I-1)]).GetSafeNormal();
            const FVector2D B=(Path[FMath::Min(Last,I+1)]-Path[I]).GetSafeNormal();
            const FVector2D M=(A+B).GetSafeNormal();
            const double Scale=1./FMath::Max(.68,FVector2D::DotProduct(M,I==0 ? B : A));
            Offset.Emplace(-M.Y*Scale,M.X*Scale,0.);
        }
        double NextInset=16.;
        for(int32 I=0;I<Last;++I)
        {
            auto Strip = [&](double Y,double W,double Z,FLinearColor Hue,int32 Finish)
            {
                const FVector A(Path[I].X,Path[I].Y,Z), B(Path[I+1].X,Path[I+1].Y,Z);
                // Keep painted borders out of the two southern junctions.
                // The curved returns pick up both lines at the tangencies.
                if(Scene==2 && Finish==Paint && Y!=0. && Path[I+1].Y>=274.)
                {
                    const auto Piece=[&](double Start,double Stop)
                    {
                        const auto At=[&](double U,double Side)
                        {
                            return FMath::Lerp(A,B,U)+FMath::Lerp(Offset[I],Offset[I+1],U)*Side;
                        };
                        if(Stop>Start)
                            Land.Quad(At(Start,Y-W*.5),At(Stop,Y-W*.5),
                                At(Stop,Y+W*.5),At(Start,Y+W*.5),Hue,Finish);
                    };
                    if(Width==41. && Y<0. && B.X>A.X)
                    {
                        double Begin=0.;
                        for(double Junction : {1532.,2139.})
                        {
                            const double Mouth=Junction>2000.?32.5:26.;
                            const double L=FMath::Clamp((Junction-Mouth-A.X)/(B.X-A.X),0.,1.);
                            const double R=FMath::Clamp((Junction+Mouth-A.X)/(B.X-A.X),0.,1.);
                            Piece(Begin,L);
                            Begin=R;
                        }
                        Piece(Begin,1.);
                        return;
                    }
                    if((Width==34. || Width==43.) && A.Y==0. && B.Y==274.)
                    {
                        Piece(0.,1.-(Width==43.?31.5:29.5)/274.);
                        return;
                    }
                }
                Land.Quad(A+Offset[I]*(Y-W*.5),B+Offset[I+1]*(Y-W*.5),
                    B+Offset[I+1]*(Y+W*.5),A+Offset[I]*(Y+W*.5),Hue,Finish);
            };
            if(Service)
            {
                Strip(0.,Width+1.25,-.092,Color(Scene==2?0x797564:0x93816a),Rock);
                Strip(0.,Width,-.078,Tar,Tarmac);
                if((Path[I+1]-Path[I]).Size()>36.)
                {
                    // Faded wheel paths and resealed edges follow the road
                    // mitres. Layers sit below the aprons at intersections.
                    for(double S:{-1.,1.})
                    {
                        Strip(S*.87,.40,-.071,Tar*.82f,Tarmac);
                        Strip(S*(Width*.5-.11),.18,-.069,Tar*.69f,Tarmac);
                    }
                }
                if(Scene==1 && Width>=5.)
                    for(double S:{-1.,1.}) Strip(S*(Width*.5-.29),.105,-.057,Bone*.77f,Paint);
                continue;
            }
            const bool Concrete=Scene==2 || CivilPour>0.f;
            const float Pour=CivilPour>0.f ? CivilPour : .94f;
            Strip(0.,Width+4.,-.057,Color(0x79766d),Paving);
            Detail.TaxiSurface(Path[I],Path[I+1],Offset[I],Offset[I+1],Width,
                               Concrete ? Cement*Pour : Tar,Concrete);
            Strip(0.,.31,-.011,Yellow,Paint);
            // Inset fittings follow the painted centreline through the
            // bends. Leave both runway surfaces and their shoulders clear.
            const FVector2D Delta=Path[I+1]-Path[I];
            const double Distance=Delta.Size();
            for(;NextInset<Distance;NextInset+=31.)
            {
                const FVector2D P=Path[I]+Delta*(NextInset/Distance);
                if(FMath::Abs(P.Y)<42. || (Scene==2 && FMath::Abs(P.Y+550.)<42.)) continue;
                Beacon({P.X,P.Y,.035},.25,Color(0x239864));
                Solid.Block({P.X,P.Y,-.002},{.14,.14,.012},Color(0x4dbb8b),0.,Emitter);
            }
            NextInset-=Distance;
            for(double S : {-1.,1.})
            {
                Strip(S*(Width*.5-.36),.16,-.015,Bone,Paint);
                Strip(S*(Width*.5-.82),.14,-.015,Yellow,Paint);
            }
        }
    };
    // Paint the lead-on turn using the same local points that drive
    // the selected aircraft. The stripe ends tangent to the runway axis.
    {
        const auto& Link=WatchLaunch::Paths[Scene];
        auto From=WatchLaunch::At(Link,0.);
        for(int Step=1;Step<=40;++Step) {
            const auto To=WatchLaunch::At(Link,Step/40.);
            const double DX=To.x-From.x,DY=To.y-From.y;
            const double Width=.135;
            const double Angle=FMath::Atan2(DY,DX);
            const FVector Across(-Width*FMath::Sin(Angle),Width*FMath::Cos(Angle),0.);
            const FVector A(From.x,From.y,.018), B(To.x,To.y,.018);
            Land.Quad(A-Across,B-Across,B+Across,A+Across,Yellow*.93f,Paint);
            From=To;
        }
    }
    auto Hold = [&](double X,double Y,double Width,double Sign,bool Departure=false)
    {
        // The two Philippine links have a slight skew. The 06R entry at
        // Andersen is diagonal. Paint perpendicular to the incoming taxi.
        FVector2D Across(1.,0.);
        if(Departure)
        {
            const auto& Link=WatchLaunch::Paths[Scene];
            const double DX=Link.bend.x-Link.start.x,DY=Link.bend.y-Link.start.y;
            X=Link.start.x+(Y-Link.start.y)*DX/DY;
            Across=FVector2D(-DY,DX).GetSafeNormal()*Sign;
        }
        const FVector2D Center(X,Y),Out(-Across.Y*Sign,Across.X*Sign);
        const double Yaw=FMath::RadiansToDegrees(FMath::Atan2(Across.Y,Across.X));
        // Solid pair toward the apron, broken pair toward the runway.
        const int32 Dashes=FMath::RoundToInt(Width*.5);
        const double Pitch=Width/Dashes;
        for(double D : {.30,.90})
        {
            const auto Line=Center+Out*D;
            Mark(Line.X,Line.Y,Width,.28,Yellow,Yaw);
            for(int32 I=0;I<Dashes;++I)
            {
                const auto Dash=Center-Out*D+Across*((I+.5)*Pitch-Width*.5);
                Mark(Dash.X,Dash.Y,Pitch*.5,.28,Yellow,Yaw);
            }
        }
        const bool Parallel=Scene==2 && Y< -550.;
        const FString First=Scene==0 ? TEXT("21") : Scene==1 ? TEXT("09") :
            Parallel ? TEXT("06L") : TEXT("06R");
        const FString Other=Scene==0 ? TEXT("03") : Scene==1 ? TEXT("27") :
            Parallel ? TEXT("24R") : TEXT("24L");
        const double Begin=Parallel ? 230. : 0.;
        const double End=Parallel ? 3448. : Length;
        const FString Marking=X<Begin+100. ? First : X>End-100. ? Other :
            Sign>0. ? First+TEXT("-")+Other : Other+TEXT("-")+First;
        // Include the paved 2 m shoulder and half the case, even on a
        // seven-character parallel runway sign. Keep the legs off the lane.
        const double Offset=Width*.5+2.9+.5*FRunwaySigns::HoldWidth(Marking);
        for(double S : {-1.,1.})
        {
            const auto Site=Center+Across*(Offset*S);
            FRunwaySigns{Solid,&LightHalos,Emitter}.Hold(Site.X,Site.Y,Sign,Marking,Yaw);
        }
    };
    auto Stand = [&](double X,double Y,double Direction,const TCHAR* Aircraft)
    {
        Mark(X,Y+Direction*16.,.24,42.,Yellow);
        Mark(X,Y-Direction*4.,10.,.25,Yellow);
        for(double S : {-1.,1.})
        {
            Mark(X+S*23.,Y,.17,43.,Bone);
            Mark(X+S*22.5,Y,.17,43.,Red);
        }
        Mark(X,Y-Direction*21.5,46.,.17,Bone);
        if(Aircraft) Model(Aircraft,{X,Y,0.},Direction*90.);
    };
    auto Shed = [&](double X,double Y,double W,double D,double H,double Forecourt=-.086)
    {
        // The four Bautista sheds sit on top of the larger concrete apron.
        Detail.Workshop(X,Y,W,D,H,Scene,Range(.76f,1.08f),Scene==1?-.064:Forecourt);
    };
#include "ThresholdPaving.inl"
    for(double X : {382.,Length-364.})
    {
        const double Y=Scene==0 ? 84. : -88.;
        Model(TEXT("windsock"),{X,Y,-.08},Scene==0 ? 126.f : 48.f);
        Apron(X-3.,X+3.,Y-3.,Y+3.,Cement);
    }
    if(Scene==0)
    {
        // Basa: the eastern parallel lies well away from the runway. The
        // concrete holding pads sit inside the loop at opposite ends.
        Lane({{38,0},{34,-253},{37,-268},{46,-282},{60,-295},{80,-306},
              {98,-311},{948,-311},{1654,-307},{2061,-311},{2474,-312},
              {2513,-311},{2531,-298},{2543,-286},{2552,-273},{2559,-253},{2565,0}},18.);
        Lane({{948,-311},{951,0}},18.);
        Lane({{1654,-307},{1653,0}},18.);
        Lane({{2513,-311},{2584,-306},{2609,-303},{2635,-291},{2647,-279},{2717,-201}},16.);
        Lane({{2062,-420},{2064,-591}},12.);
        Lane({{2063,-501},{2090,-501},{2101,-493},{2106,-482},{2109,-417}},9.);
        for(double X : {36.,950.,1654.,2563.}) Hold(X,-78.,18.,-1.,X==36.);
        Apron(1675.,1786.,-390.,-322.,Tar*1.16f);
        Apron(1786.,2417.,-427.,-322.,Tar*1.22f);
        Apron(194.,499.,-468.,-322.,Cement*.8f);
#include "Pampanga.inl"
        Lane({{90,-542},{510,-542},{640,-525},{1080,-494},{1632,-485},
              {1920,-477},{2028,-477},{2031,-526}},7.,true);
        Lane({{2112,-477},{2465,-479},{2534,-465},{2611,-411}},7.,true);
        for(double X : {252.,331.,406.}) Model(TEXT("shelter_closed"),{X,-432.,0.});
        Model(TEXT("workshop_blue"),{494.,-496.,0.});
        Model(TEXT("tower"),{1698.,-444.,0.});
        Model(TEXT("reef_fire"),{1795.,-456.,0.});
        Model(TEXT("hangar"),{1876.,-453.,0.});
        // Two staggered pairs of vaulted roofs, matching the four mapped
        // footprints in the east shelter row. Leave the service gate clear.
        Apron(2118.,2257.,-471.,-427.,Cement*.86f);
        for(double X:{2139.,2175.,2199.,2236.})
        {
            const bool Occupied=X==2175. || X==2236.;
            Detail.GableBay(X,-452.,Occupied);
            if(Occupied) Model(TEXT("falcon"),{X,-450.,0.},90.);
        }
        Detail.Welcome();
        Detail.Van(2127.,-426.,0);
        Detail.Cart(2156.,-423.,true);
        Detail.Cart(2161.,-423.,false);
        Model(TEXT("hangar"),{2336.,-454.,0.});
        Model(TEXT("reef_office"),{2282.,-511.,0.});
        for(int32 K=0;K<9;++K)
        {
            const double X=1819.+K*68.;
            Stand(X,-370.,1.,K%3==1 ? nullptr : TEXT("falcon"));
            if(K%3==0) Model(TEXT("floodlight"),{X+29.,-417.,0.});
            if(K%4==1) Model(TEXT("delivery_tarp"),{X+31.,-389.,0.},90.);
        }
        // Circular helicopter marking on the inset of the stepped apron.
        for(int32 K=0; K<48; ++K)
        {
            const double A=K*Tau/48.;
            Mark(1731.+10.4*FMath::Cos(A),-369.+10.4*FMath::Sin(A),1.45,.38,Bone,90.+7.5*K);
        }
        for(double X : {1729.6,1732.4}) Mark(X,-369.,.45,4.5,Bone);
        Mark(1731.,-369.,2.8,.45,Bone);
        // The instanced tree belt in Surroundings opens onto the apron.
        for(double X : {757.,1024.,1270.,1489.,1572.})
        {
            const double Road=X<1080. ? -525.+31.*(X-640.)/440. : -494.+9.*(X-1080.)/552.;
            Detail.ServiceDrive(X,-535.,Road);
            Shed(X,-535.,32.,18.,6.);
        }
        return;
    }

    if(Scene==1)
    {
        // Puerto Princesa: only the western civil apron has a parallel lane.
        // The two 24 m returns and their parallel taxiway read as light
        // concrete in the local survey. The west bend is more weathered.
        // The narrower link at X=681 m and the other spurs remain asphalt.
        Lane({{20,0},{3,-6},{-9,-13},{-17,-26},{-18,-129},{-17,-148},
              {-14,-158},{-8,-166},{4,-176},{10,-178},{128,-179},{448,-181},{681,-180}},24.,false,.86f);
        Lane({{547,0},{564,-4},{577,-14},{585,-31},{586,-180}},24.,false,1.02f);
        Lane({{585,-31},{592,-18},{600,-9},{618,0}},24.,false,1.02f);
        Lane({{682,0},{681,-230}},15.);
        Lane({{105,0},{84,11},{35,54},{31,67},{30,97}},16.);
        Lane({{867,0},{880,10},{969,98},{1103,99},{1122,88},{1207,0}},17.);
        Lane({{922,0},{913,20},{912,33},{916,46}},15.);
        Lane({{1119,0},{1145,-20},{1221,-94},{1232,-101},{1243,-105},
              {1346,-104},{1369,-97},{1380,-86},{1470,0}},17.);
        Lane({{2347,0},{2453,-54},{2460,-56},{2529,-56},{2544,-51},{2557,-36},
              {2560,-18},{2554,0},{2542,15},{2527,19},{2506,14},{2492,0}},17.);
        Lane({{2410,0},{2428,26},{2436,46},{2437,132},{2454,140},{2468,139},
              {2480,132},{2490,117},{2491,98},{2483,83},{2469,74},{2447,66},{2436,46}},14.);
        for(double X : {-18.,586.,681.}) Hold(X,-81.,X==681. ? 15. : 24.,-1.,X==-18.);
        Apron(-26.,42.,81.,179.,Cement*.73f);
        Apron(-96.,-28.,-151.,-88.,Cement*.82f);
        Apron(179.,493.,-318.,-173.,Cement*1.12f);
        Apron(538.,648.,-298.,-168.,Cement*.97f);
        Apron(648.,918.,-229.,-176.,Cement*.92f);
        Apron(906.,1141.,84.,179.,Tar*1.19f);
        Apron(1141.,1254.,129.,186.,Cement*.76f);
        Apron(1201.,1393.,-186.,-89.,Tar*1.18f);
        Apron(1393.,1452.,-163.,-128.,Cement*1.08f);
        Apron(1452.,1621.,-217.,-127.,Cement*1.16f);
        Apron(1492.,1650.,-337.,-217.,Cement*1.12f);
        Apron(151.,519.,-403.,-318.,Tar*1.08f);

#include "Terminal.inl"
        Lane({{49,-414},{156,-416},{282,-414},{528,-413},{720,-392},{1145,-390},{1654,-391}},9.,true);
        Lane({{90,202},{895,208},{908,236},{1276,237},{1313,213},{2242,214}},6.,true);
        Model(TEXT("hangar"),{595.,-319.,0.});
        Model(TEXT("reef_fire"),{724.,-245.,0.});
        Model(TEXT("tower"),{947.,-258.,0.});
        Model(TEXT("reef_office"),{1185.,-228.,0.});
        Model(TEXT("hangar"),{1035.,205.,0.},180.);
        Model(TEXT("shelter_open"),{1114.,205.,0.},180.);
        Model(TEXT("shelter_closed"),{1196.,210.,0.},180.);
        Model(TEXT("delivery_box"),{985.,165.,0.});
        Stand(1021.,135.,-1.,TEXT("falcon"));
        Stand(1083.,135.,-1.,nullptr);
        Stand(1286.,-146.,1.,TEXT("transport"));
        Stand(1350.,-146.,1.,nullptr);
        for(int32 I=0;I<4;++I)
        {
            const double X=1513.+39.*I;
            Model(I%2 ? TEXT("shelter_open") : TEXT("shelter_closed"),{X,-362.,0.});
            if(I<3) Model(TEXT("falcon"),{X,-278.,0.},90.);
        }
        for(double X : {196.,207.,484.,492.,542.,697.,764.,812.})
            Model(TEXT("palm"),{X,-363.,0.},Range(0,360),Range(.84f,1.26f));
        // The desktop overview shows a long, tree-lined clearing between
        // the west workshop cluster and the short ramp near the shore.
        // Keep the parallel tracks clear of the gate and taxi lanes.
        Detail.ServiceLane(1622.,2212.,-118.);
        // Short, unpaved maintenance turnouts beside the southern edge of
        // the service lane. Mown double tracks fade before the drainage bank.
        FRandomStream Verge(29923);
        for(double X:{1686.,1831.,2074.,2178.})
        {
            const double Travel=Verge.FRandRange(8.f,17.f);
            const double Angle=Verge.FRandRange(-24.f,24.f);
            const FVector Forward=FRotator(0.,90.+Angle,0.).Vector();
            const FVector Side(Forward.Y,-Forward.X,0.);
            const FVector Gate(X,-114.85,-.098);
            Land.Rect(Gate+Forward*1.25,5.7,2.9,Color(0x897959),Rock,Angle);
            for(double S:{-1.,1.})
                for(int32 I=0;I<4;++I)
                {
                    const FVector P=Gate+Forward*(Travel*(I+.5)*.25)+Side*(S*.84);
                    Land.Rect(P+FVector(0.,0.,.008),Travel*.25,.44-.075*I,
                              Color(0x7a6849)*(.95f+.09f*I),Rock,90.+Angle);
                }
            // Sun-bleached verge marker with a small reflective band.
            Solid.Block({X+3.56,-112.78,.25},{.16,.16,.74},Bone*.81f);
            Solid.Block({X+3.56,-112.78,.48},{.17,.17,.095},Red);
        }
        Lane({{2211,-118},{2231,-121},{2254,-135},{2270,-138},{2609,-138}},5.,true);
        Lane({{1631,-117},{1635,-138},{1638,-233},{1655,-247},{1802,-246},{1868,-245},{2607,-247}},5.,true);
        Lane({{1802,-246},{1802,-395}},4.,true);
        Lane({{2424,-138},{2425,-211},{2443,-247}},5.,true);
        Apron(1652.,1714.,-301.,-242.,Cement*.81f);
        Apron(1746.,1786.,-296.,-244.,Cement*.83f);
        Apron(2423.,2531.,-279.,-184.,Cement*1.08f);
        Shed(1689.,-282.,28.,14.,5.3);
        Shed(1768.,-285.,24.,13.,6.);
        Shed(2457.,-220.,27.,18.,7.);
        Shed(2496.,-220.,31.,19.,7.);
        Model(TEXT("freight_20"),{1725.,-249.,-.066});
        Model(TEXT("delivery_box"),{2460.,-236.,-.064},180.);
        Detail.Van(1925.,-117.,0,-.047);
        Detail.Van(2374.,-137.,2,-.078);
        return;
    }

    // Andersen: outer loops and a central connector between parallel strips.
    // Repeated concrete hardstands line the central lane on both sides.
    Lane({{4,276},{-30,265},{-62,253},{-89,238},{-117,214},{-137,185},{-151,143},
          {-153,90},{-150,0},{-149,-78},{-133,-165},{-97,-251},{-60,-318},{-35,-383},
          {-18,-463},{-14,-605},{-12,-659},{6,-708},{35,-749},{89,-788},{163,-805},
          {252,-823},{300,-828}},38.);
    Lane({{4,276},{79,279},{802,276},{1547,274},{2139,274},{3207,275},{3444,276},
          {3486,272},{3509,256},{3525,234},{3531,200},{3532,0}},41.);
    Lane({{255,-277},{2148,-271},{2794,-271},{3669,-270}},53.);
    Lane({{300,-828},{803,-827},{1889,-827},{2112,-827},{2131,-822},
          {2142,-811},{2148,-792},{2147,-550}},39.);
    Lane({{4,276},{10,239},{43,206},{177,59},{195,0},{255,-277},{308,-549},{310,-804},{300,-828}},44.);
    Lane({{1532,0},{1532,274}},34.);
    Lane({{2147,-550},{2148,-271},{2143,0},{2139,274}},43.);
    Lane({{2458,274},{2474,269},{2486,258},{2678,66},{2704,40},{2718,9},
          {2744,-91},{2794,-271},{2857,-548}},35.);
    Lane({{3662,-547},{3669,-455},{3669,-270},{3660,-226},{3639,-189},
          {3578,-91},{3541,-36},{3532,0}},39.);
    Lane({{1228,275},{1232,350},{1226,364},{1046,540},{1024,554},{987,555},
          {108,556},{84,547},{11,474},{4,459},{4,276}},27.);
    Lane({{300,-828},{291,-860},{292,-1055},{301,-1074},{325,-1085},{1205,-1085},
          {1226,-1073},{1235,-1050},{1234,-827}},32.);
    Hold(195.,94.,44.,1.,true);
    Hold(1532.,94.,34.,1.);
    Hold(2143.-4.*94./274.,94.,43.,1.);
    Hold(3532.-94./200.,94.,41.,1.);
    Hold(310.-2.*155./255.,-650.,44.,-1.);
    Hold(2147.+100./242.,-650.,39.,-1.);

    Apron(70.,964.,285.,398.,Cement*.74f);
    for(double X : {163.,466.,765.})
    {
        Apron(X,X+222.,429.,555.,Cement*.63f);
        for(int32 K=0;K<4;++K)
            Model(K==1 ? TEXT("shelter_closed") : TEXT("shelter_open"),{X+32.+53.*K,491.,0.},180.);
    }
    Apron(1819.,2001.,172.,246.,Cement);
    Apron(2564.,3130.,286.,395.,Cement);
    Apron(3220.,3442.,288.,395.,Cement*.95f);
#include "AndersenRamp.inl"
    Apron(1416.,1841.,-1110.,-950.,Cement*.72f);
    Apron(3334.,3478.,-915.,-853.,Cement*.74f);
    Lane({{323.,-1023.},{1206.,-1023.}},22.,true);
    Lane({{1105,576},{2521,570},{3477,567}},9.,true);
    for(int32 I=0;I<41;++I)
    {
        const double X=395.+78.*I;
        if(FMath::Abs(X-2148.)<65. || FMath::Abs(X-2794.)<69.) continue;
        const double Y=FMath::Min(-271.,-277.+(X-255.)*.0032);
        for(double S : {-1.,1.})
        {
            if((S>0. && I>=36) || (I<3 && S<0.) || (I%13==4 && S>0.)) continue;
            const double W=I%6==1 ? 36. : 55.;
            const double D=I%5==1 ? 70. : 91.;
            const double Far=Y+S*(D+21.);
            const bool Occupied=I%7==0 || (I%11==3 && S<0.);
            const float Tone=.79f+.31f*FMath::Abs(Noise(X,Far,43.))+.08f*(I%3);
            Detail.ApronPours(X-W*.5,X+W*.5,Y+S*21.,Far,Cement*Tone,true);
            Detail.Hardstand(X,Far,W,D,S,I,Occupied);
            Mark(X,Y+S*(D*.41+25.),.26,D*.79,Yellow);
            Mark(X,Far-S*18.,9.,.36,Yellow);
            if(Occupied)
                Model(W>45 ? TEXT("transport") : TEXT("falcon"),{X,Far-S*33.,0.},-90.*S);
        }
    }
#include "Terrace.inl"
#include "SouthTurns.inl"
    for(int32 I=0;I<12;++I)
    {
        const double X=404.+I*139.;
        Stand(X,-888.,1.,I%3==0 ? TEXT("transport") : nullptr);
        if(I%3==1) Model(TEXT("delivery_box"),{X+30.,-918.,0.});
        if(I%2==0) Model(TEXT("floodlight"),{X+40.,-943.,0.});
    }
    for(int32 I=0;I<7;++I)
    {
        const double X=2608.+I*78.;
        Stand(X,344.,-1.,I%3==1 ? TEXT("falcon") : nullptr);
    }
    for(double X : {425.,583.,746.,904.,1051.}) Model(TEXT("hangar"),{X,-1157.,0.});
    // Pale outer service aprons and deep, wide-roof hangars on the south
    // terrace break up the line of smaller workshops. Footprints follow
    // the local survey. The occupation of the yards is illustrative.
    for(double X:{1624.,1980.,2296.,2479.})
    {
        const bool Long=X<2100.;
        const double W=Long?93.:X<2400.?109.:98.;
        const double D=Long?80.:57.;
        const double Y=Long?375.:373.;
        Apron(X-W*.5-11.,X+W*.5+11.,291.,Y+D*.5+4.,Cement*(Long?.78f:.96f));
        Shed(X,Y,W,D,Long?9.8:12.1);
        Mark(X,Y-D*.5-19.,W,.25,Yellow);
        for(int32 I=-2;I<=2;++I)
            Mark(X+I*17.,Y-D*.5-21.,.19,6.,Bone);
    }
    for(double X : {1393.,1498.,1702.,1857.,2036.,2248.,2391.,2779.,2910.,3315.})
    {
        Model(TEXT("workshop_blue"),{X,446.,0.},180.);
        Model(TEXT("delivery_tarp"),{X-21.,400.,0.});
        Detail.ServiceDrive(X+47.,514.,570.);
        Shed(X+47.,514.,37.,25.,8.);
    }
    for(double X : {1810.,2540.,3040.,3200.})
    {
        Model(TEXT("reef_office"),{X,533.,0.},180.);
        Model(TEXT("grove"),{X-34.,548.,0.},83.,.9f);
    }
#include "TowerCourt.inl"
    Model(TEXT("reef_fire"),{2583.,459.,0.},180.);
    Model(TEXT("reef_dome"),{2100.,-1016.,0.});
    for(int32 I=0;I<4;++I) Model(TEXT("farm_tank"),{1462.+I*53.,-1030.,0.});
}

void FFlightWorldData::Surroundings()
{
    const double ClearLeft = Scene==2 ? -1290. : Scene==1 ? -458. : -596.;
    const double ClearRight = Scene==2 ? 711. : Scene==1 ? 557. : 148.;
    auto Obstructs = [&](double X, double Y)
    {
        // Puerto Princesa has a thin southern boundary opposite the
        // terminal. Keep the road and hangar row clear but allow the mapped
        // neighbourhood to approach the verge on either side of that row.
        if(Scene==1 && X>-190. && X<Length+155.)
        {
            if(Y>=0.)
            {
                if(X>=848. && X<=1310.) return Y<254.;
                if(X<84.) return Y<196.;
                if(X>2350.) return Y<163.;
                return Y<148. || FMath::Abs(Y-(X<885.?205.:214.))<7.;
            }
            // Preserve the western passenger terminal, taxiways, service
            // lanes and the eastern hangars within the northern tree belt.
            if(X<540.) return Y>-435.;
            if(X<705.) return Y>-357. || FMath::Abs(Y+402.)<21.;
            if(X<1458.) return Y>-301. || FMath::Abs(Y+391.)<13.;
            if(X<1668.) return Y>-410.;
            if(X<2540. && (Y>-313. || (Y>-402. && FMath::Abs(X-1802.)<6.))) return true;
            return Y>-154.;
        }
        // The mapped neighbourhood begins at the road at the back of the
        // service courts. Keep the tower and the southern loop clear.
        if(Scene==2 && X>40. && X<3460. && Y>585.)
            // The authored court replaces the surveyed tower and its
            // office. Leave both mapped streets outside the reservation.
            return X>1535. && X<1622. && Y>595. && Y<643.;
        // North of the parallel at Andersen the far apron ends before
        // the last connector. Allow the mapped verge and road to resume
        // beyond the taxiway, except at the detached concrete hardstand.
        if(Scene==2 && X>2185. && X<3310. && Y< -788.) return false;
        return (X>-190. && X<Length+(Scene==2 ? 333. : 155.) && Y>ClearLeft && Y<ClearRight) ||
            ((X>-1220. && X<Length+740.) &&
             (FMath::Abs(Y)<95. || (Scene==2 && FMath::Abs(Y+550.)<95.)));
    };
#include "FieldMargins.inl"
    FFieldGrove Plants;
    FRandomStream Wood(7183+Scene);
    TArray<FFieldAtlas::FBuilding> Infill;
    if(Survey.Ready())
    {
        // Four-metre occupancy cells keep trees out of individual roads and
        // roofs while allowing a canopy to overhang their edges. Only root
        // locations are tested. The full mask costs less than one MiB.
        constexpr int32 Columns=3000, Rows=1300;
        TBitArray<> Paved(false,Columns*Rows);
        auto Address=[](double X,double Y)
        {
            const int32 I=FMath::FloorToInt((X+2400.)*.25), J=FMath::FloorToInt((Y+2600.)*.25);
            return I<0 || I>=Columns || J<0 || J>=Rows ? INDEX_NONE : I+J*Columns;
        };
        auto Cover=[&](FVector2D P)
        {
            const int32 Index=Address(P.X,P.Y);
            if(Index!=INDEX_NONE) Paved[Index]=true;
        };
        auto CoverBuilding=[&](const FFieldAtlas::FBuilding& House)
        {
            const double Angle=FMath::DegreesToRadians(House.Yaw);
            const FVector2D U(FMath::Cos(Angle),FMath::Sin(Angle)), V(-U.Y,U.X);
            const double A=House.Length*.5+1.5, B=House.Width*.5+1.5;
            for(double X=-A;X<=A;X+=2.3)
                for(double Y=-B;Y<=B;Y+=2.3)
                    Cover(FVector2D(House.X,House.Y)+U*X+V*Y);
        };
        for(const auto& House:Survey.Buildings) CoverBuilding(House);
        for(const auto& House:Survey.Infill) CoverBuilding(House);
        for(const auto& Route:Survey.Roads)
        {
            const FVector2D Start(Route.X1,Route.Y1), D(Route.X2-Route.X1,Route.Y2-Route.Y1);
            const double Span=D.Size();
            if(Span<.5 || Span>900.) continue;
            const FVector2D Along=D/Span, Across(-Along.Y,Along.X);
            const double Half=FMath::Clamp(Route.Width*.5,1.25,8.)+1.4;
            for(double X=0.;X<Span;X+=2.4)
                for(double Y=-Half;Y<=Half;Y+=2.4)
                    Cover(Start+Along*X+Across*Y);
        }
        if(Scene==1)
        {
            // The source tile retains the largest roofs. Restore some of
            // the small dwellings lost to that limit in mapped urban cells.
            // Test the entire lot against existing footprints and streets.
            FRandomStream Lots(51519);
            constexpr int32 LimitHomes=172;
            for(const auto& Route:Survey.Roads)
            {
                if(Infill.Num()>=LimitHomes) break;
                const FVector2D A(Route.X1,Route.Y1), D(Route.X2-Route.X1,Route.Y2-Route.Y1);
                const double Span=D.Size();
                if(Span<20. || Span>510. || Route.Width<3. || Route.Width>10.) continue;
                const FVector2D Along=D/Span, Across(-Along.Y,Along.X);
                const auto Angle=FMath::RadiansToDegrees(FMath::Atan2(Along.Y,Along.X));
                for(double T=10.;T<Span-6. && Infill.Num()<LimitHomes;T+=Lots.FRandRange(15.f,28.f))
                {
                    const double Setback=Route.Width*.5+Lots.FRandRange(11.f,17.f);
                    const FVector2D P=A+Along*T+Across*(Lots.FRand()<.5f?Setback:-Setback);
                    if(P.X<70. || P.X>2550. || FMath::Abs(P.Y)>1110. ||
                       (P.Y<0.?P.Y> -452.:P.Y<281.)) continue;
                    if(Survey.Nearest(P.X,P.Y).Cover!=50 || Shore(P.X,P.Y)<88.) continue;
                    const double Z=SurfaceHeight(P.X,P.Y);
                    const float L=Lots.FRandRange(7.f,13.f), W=Lots.FRandRange(5.3f,8.f);
                    const int32 NX=FMath::CeilToInt(L*.25f+1.f), NY=FMath::CeilToInt(W*.25f+1.f);
                    bool Free=true;
                    for(int32 I=-NX;I<=NX && Free;++I) for(int32 J=-NY;J<=NY;++J)
                    {
                        const auto Q=P+Along*(2.*I)+Across*(2.*J);
                        const int32 At=Address(Q.X,Q.Y);
                        if(At==INDEX_NONE || Paved[At] || Obstructs(Q.X,Q.Y) ||
                           Survey.Nearest(Q.X,Q.Y).Cover!=50 || FMath::Abs(SurfaceHeight(Q.X,Q.Y)-Z)>1.8)
                        {
                            Free=false;
                            break;
                        }
                    }
                    if(!Free) continue;
                    Infill.Add(FFieldAtlas::FBuilding{float(P.X),float(P.Y),L,W,float(Angle),Lots.FRandRange(3.2f,5.5f)});
                    for(int32 I=-NX;I<=NX;++I) for(int32 J=-NY;J<=NY;++J)
                        Cover(P+Along*(2.*I)+Across*(2.*J));
                }
            }
        }
        // The hand-built aprons define narrow unpaved strips inside the
        // protected area. Permit estimated tree cover only in those gaps.
        auto InBelt=[&](double X,double Y)
        {
            auto Inside=[&](double A,double B,double C,double D)
            {
                return X>A && X<B && Y>C && Y<D;
            };
            if(Scene==0)
                return Inside(560.,1620.,-458.,-345.) || Inside(572.,1606.,-590.,-564.) ||
                       Inside(168.,344.,134.,153.) || Inside(490.,1024.,139.,166.);
            if(Scene==1)
                return Inside(1684.,1791.,-395.,-318.) || Inside(1813.,2407.,-395.,-259.) ||
                       Inside(2420.,2505.,-395.,-293.) || Inside(1677.,2186.,-171.,-145.) ||
                       Inside(1860.,2160.,-234.,-215.) || Inside(2208.,2393.,-207.,-185.) ||
                       Inside(1681.,1756.,-223.,-214.) || Inside(739.,1102.,-353.,-300.);
            // The forest reaches the diagonal coast south of the last
            // connector. Follow the service road, then the turning loop,
            // instead of clipping the canopy at the apron bounding box.
            const double Edge=603.-(175.*Ramp(3493.,3525.,X)+225.*Ramp(3525.,3620.,X));
            if(X>1610. && Y>Edge+18.*Noise(X,Y,65.)) return true;
            if(X>3590. && Y>118.+17.*Noise(X,Y,38.)) return true;
            return Inside(1135.,1385.,-1252.,-1132.);
        };
        FCanopyGrid Canopy;
        if(!Canopy.Load(Scene))
        {
            UE_LOG(LogTemp,Error,TEXT("Watchfloor missing canopy grid for scene %d"),Scene);
        }
        else Canopy.Scatter(Scene,[&](double X,double Y,float Metres,float Distance)
        {
            const int32 Index=Address(X,Y);
            if(Index!=INDEX_NONE && Paved[Index]) return;
            const bool Belt=InBelt(X,Y);
            if(Scene==2 && X>Length+342.)
            {
                // Beyond the Guam taxiway loops, the mapped canopy closes
                // around the two approach light arrays. Fade the clearance
                // out after each final lamp, leaving the cliff edge wooded.
                const bool North=Y< -275.;
                const double PastLights=X-(North?4182.:4048.);
                const double Lateral=FMath::Abs(Y+(North?550.:0.));
                const double Margin=18.+(80.+13.*Noise(X,Y,39.))*(1.-Ramp(342.,555.,X-Length));
                if(Lateral<Margin*(1.-Ramp(18.,96.,PastLights))) return;
            }
            else if(Obstructs(X,Y) && !Belt) return;
            if(X<0. && (FMath::Abs(Y)<122. || (Scene==2 && FMath::Abs(Y+550.)<122.))) return;
            const auto& Cell=Survey.Nearest(X,Y);
            if(Cell.Cover==80 || Cell.Cover==0 || Shore(X,Y)<22.) return;
            const double Z=SurfaceHeight(X,Y);
            if(Z < -Survey.Datum+1.8) return;
            const bool Garden=(Belt && !(Scene==2 && X>3350.)) || Cell.Cover==50;
            // Lidar cliffs have isolated forest predictions on rock faces.
            // Keep scrub on ledges and avoid placing vertical trees on walls.
            float Steep=0.f;
            if(Scene==2 && (X>3690. || FMath::Abs(Y)>900.) && Z< -15.)
            {
                const double DX=SurfaceHeight(X+2.,Y)-SurfaceHeight(X-2.,Y);
                const double DY=SurfaceHeight(X,Y+2.)-SurfaceHeight(X,Y-2.);
                const double Rise=FMath::Sqrt(DX*DX+DY*DY);
                if(Rise>6.6) return;
                Steep=Ramp(1.45,5.8,Rise);
            }
            // Vary the local height ceiling rather than levelling every
            // tall crown in the roadside belt at exactly the same height.
            const float Stand=Noise(X,Y,68.);
            const float Ceiling=(Garden?(Belt?12.f:18.f):28.f)*(1.f+.23f*Stand)*
                                Wood.FRandRange(.82f,1.12f);
            const float H=FMath::Min(Metres*Wood.FRandRange(.92f,1.06f),Ceiling)*(1.f-.61f*Steep);
            const float Choice=Wood.FRand();
            const float Mix=Wood.FRand()+Stand*.32f;
            auto Species=Mix<.36f ? FFieldGrove::Broadleaf :
                         Mix<.71f ? FFieldGrove::Laurel : FFieldGrove::Olive;
            if(H<4.6f || Steep>.53f) Species=FFieldGrove::Brush;
            else if(Garden && Choice<.19f) Species=FFieldGrove::Almond;
            else if(H>6.5f && Steep<.2f && Distance<.76f &&
                    Choice>(Garden?.84f:.969f)+.14f*Stand)
                Species=FFieldGrove::Coconut;

            // Maximum local Z of the six near meshes in FFieldGrove order,
            // measured in metres. Sink the root ball further on steep slopes.
            constexpr float Tops[]={11.90f,13.f,11.84f,9.65f,12.12f,5.70f};
            static_assert(UE_ARRAY_COUNT(Tops)==FFieldGrove::Reeds);
            const float Root=.23f+.43f*Steep;
            const float Vertical=(H+Root)/Tops[Species];
            const float Radius=FMath::Clamp(.49f+.53f*Vertical,.59f,1.38f);
            const float Scale=Radius*Wood.FRandRange(.80f,1.21f)*(1.f+.53f*Distance)*
                              (Garden?.92f:1.f)*(1.f-.33f*Steep);
            const float Heading=Wood.FRandRange(-180.f,180.f);
            const float Spread=Wood.FRandRange(.86f,1.16f);
            const float Lean=Wood.FRandRange(-1.f,1.f)*(Species==FFieldGrove::Coconut?9.f:4.5f);
            Plants.Plant(Species,{X,Y,Z-Root},Heading,Scale,Vertical,Spread,Lean);
            if(Scene==0 && H>=3.5f)
                FarmMargin(X,Y,FMath::DegreesToRadians(Heading),.33*Scale+.28,.29*Scale+.28,true);
            if(Index!=INDEX_NONE) Paved[Index]=true;
        });
#include "BasaHorizon.inl"
    }
    // Drop the decoded height grid and paving mask before shading.
    if(Survey.Ready()) Plants.ShadeGround(GroundMaterial.Get(),Scene);

#include "Settlement.inl"

#include "StreetSurface.inl"

    // Coastal craft are invented traffic, placed on the local water datum.
    if(Scene==1 && Survey.Ready())
    {
        for(int32 I=0;I<5;++I)
        {
            const double X=4020.+Range(-133.,273.), Y=Range(-740.,210.);
            if(Shore(X,Y)<-100.)
                Model(I%2==0?TEXT("workboat"):TEXT("trawler0"),
                    FVector(X,Y,-Survey.Datum),Range(-39.,74.));
        }
    }
    // Well-watered infield strips are reconstructed scenery. The crowns of
    // the two banks rise independently of a narrow, shaded channel. Feather
    // each end before a cross taxiway and match the adjacent turf hue.
    auto Swale=[&](double Begin,double End,double Offset,double Radius)
    {
        constexpr int32 Across=9;
        constexpr double Stations[Across]={-1.,-.75,-.41,-.18,0.,.19,.45,.72,1.};
        const int32 Steps=FMath::CeilToInt((End-Begin)/3.6);
        for(int32 I=0;I<=Steps;++I)
        {
            const double X=FMath::Lerp(Begin,End,double(I)/Steps);
            const double Y=Offset+Noise(X,Offset,81.)*Radius*.35+Noise(X,Offset,23.)*2.1;
            const float Taper=Ramp(0.,35.,FMath::Min(X-Begin,End-X));
            const float Drainage=Ramp(-.37,.45,Noise(X,Offset,68.)+.44*Noise(X,Offset,17.));
            const double Breadth=Radius*(.43+.36*Drainage+.16*Noise(X,Offset,13.))*(.18+.82*Taper);
            for(int32 J=0;J<Across;++J)
            {
                const double V=Y+Stations[J]*Breadth*Wood.FRandRange(.91f,1.08f);
                const double D=FMath::Abs(Stations[J]);
                const double Z=SurfaceHeight(X,V);
                const float Dry=DryGrass(Scene,X,V);
                const FLinearColor Base=Scene==2 ?
                    FMath::Lerp(Color(0x27582e),Color(0xa77151),Dry*Dry) :
                    FMath::Lerp(Color(0x375d40),Color(0x9c865f),Dry);
                const FLinearColor Green=FMath::Lerp(Color(0x38492a),Color(0x718048),
                    Ramp(.01,.48,D))*(.97f+Noise(X,V,8.)*.41f);
                const float Wet=Taper*(1.f-Ramp(.15,.95,D))*
                    FMath::Clamp(.45f+.51f*Drainage+.22f*Noise(X,V,5.),.18f,1.f);
                const double Bank=(.04+.17*(1.-Ramp(0.,.61,FMath::Abs(D-.31))))*Taper;
                const int32 K=Land.Vertex({X,V,Z+Bank+.035},FVector::UpVector,
                    FMath::Lerp(Base,Green,Wet),Turf,.92f);
                Land.UV.Last().Y=Dry*(1.-Wet)*(Scene==2?.51:Scene==1?.60:.71);
                if(I>0 && J>0)
                    Land.Indices.Append({K-Across-1,K,K-1,K-Across-1,K-Across,K});
                if(Wet>.35f)
                {
                    const double Scale=Wood.FRandRange(.59f,1.39f);
                    Plants.Plant(FFieldGrove::Reeds,
                        {X+Wood.FRandRange(-1.32f,1.32f),V+Wood.FRandRange(-.53f,.53f),Z+Bank},
                        Wood.FRandRange(0.f,360.f),Scale,Scale*(.69+.57*Wet));
                }
            }
        }
    };
    if(Scene==0)
    {
        Swale(186.,919.,-115.,23.);
        Swale(197.,924.,-224.,19.);
        Swale(1061.,2530.,99.,21.);
    }
    else if(Scene==1)
    {
        Swale(147.,493.,-93.,13.);
        Swale(1511.,2263.,-71.,12.);
    }
    else
    {
        Swale(244.,1493.,114.,14.);
        Swale(341.,2102.,-119.,15.);
        Swale(175.,2078.,-683.,14.);
    }
    // Use the same local survey and shade as the infield on either side
    // of the banks. A generic pavement instance leaves a hard colour seam.
    if(auto* Banks=Land.Flush(Stage.Get(),false); Banks && GroundMaterial.IsValid())
        Banks->SetMaterial(0,GroundMaterial.Get());

    // Moisture drives broad clumps of straw and fresh growth, with shorter
    // cut grass close to the shoulders. Keep the connectors and lights clear.
    const double Verge=Scene==2 ? 43. : 31.;
    for (int32 I=0;I<35600;++I)
    {
        const double X=Wood.FRandRange(70.f,float(Length-78.));
        const double D=1.+30.*FMath::Square(Wood.FRand());
        const double Y=(Wood.FRand()<.5f?-1.:1.)*(Verge+D);
        if(Scene==0 && Y<0. && (FMath::Abs(X-950.)<16. || FMath::Abs(X-1654.)<16.)) continue;
        if(Scene==1 && ((Y<0. && ((X>515. && X<693.) || (X>1080. && X<1483.) || X>2317.)) ||
            (Y>0. && (X<123. || (X>846. && X<1225.) || X>2380.)))) continue;
        if(Scene==2 && (X<350. || FMath::Abs(X-1532.)<28. || FMath::Abs(X-2143.)<32. ||
           (X>2570. && X<2880.))) continue;
        const float Tuft=Noise(X,Y,5.6)+.43f*Noise(X,Y,1.7);
        if(Wood.FRand()>.84f+Tuft*.66f) continue;
        const bool Dry=Wood.FRand()<DryGrass(Scene,X,Y)-.54f*Tuft;
        const double Scale=Wood.FRandRange(.66f,1.49f);
        Plants.Plant(Dry ? FFieldGrove::Straw : FFieldGrove::Reeds,
            {X,Y,SurfaceHeight(X,Y)-.012},Wood.FRandRange(0.f,360.f),
            Scale,Scale*(.32+.37*Ramp(0.,13.,D))*(.99+.42*Tuft));
    }
    if(Scene==1)
    {
        // The mown verge inside the Puerto Princesa return extends west
        // of the long grass strip. Keep the shoulder, lights and the
        // curved taxi corridor clear. Use a separate random stream so
        // this patch cannot change the rest of the field.
        FRandomStream Border(53157);
        for(int32 I=0;I<2600;++I)
        {
            const double X=Border.FRandRange(10.f,62.f);
            const double Y=Border.FRandRange(-64.f,-33.f);
            const double Track=-17.+(Y+26.)*.01;
            const float Clear=Ramp(7.,12.,FMath::Abs(X-Track));
            const float Growth=Ramp(-.44,.48,Noise(X,Y,3.8)+.38*Noise(X,Y,1.1));
            if(Border.FRand()>=Clear*(.22f+.72f*Growth)) continue;
            const float Width=Border.FRandRange(.62f,1.13f);
            const float BladeHeight=Width*(.30f+.27f*Growth)*(.67f+.33f*Ramp(33.,44.,-Y));
            const bool Straw=Border.FRand()<DryGrass(Scene,X,Y)+.22f-.35f*Growth;
            Plants.Plant(Straw?FFieldGrove::Straw:FFieldGrove::Reeds,
                         {X,Y,SurfaceHeight(X,Y)-.012},Border.FRandRange(0.f,360.f),Width,BladeHeight);
        }

        // Drainage along the north service lane is more overgrown than
        // the runway strip. Leave room for the maintenance turnouts.
        for(int32 I=0;I<6800;++I)
        {
            const double X=Wood.FRandRange(1651.f,2206.f);
            const double Side=Wood.FRand()>.51f?1.:-1.;
            if(Side>0. && (FMath::Abs(X-1686.)<12. || FMath::Abs(X-1831.)<12. ||
                FMath::Abs(X-2074.)<12. || FMath::Abs(X-2178.)<12.)) continue;
            const double Y=-118.+Side*(5.9+11.*FMath::Square(Wood.FRand()));
            const float Growth=Ramp(-.4,.47,Noise(X,Y,8.4)+.4*Noise(X,Y,2.7));
            if(Wood.FRand()>.2f+.7f*Growth) continue;
            const float Scale=Wood.FRandRange(.63f,1.44f);
            Plants.Plant(Wood.FRand()<Growth*.66f?FFieldGrove::Reeds:FFieldGrove::Straw,
                         {X,Y,SurfaceHeight(X,Y)-.01},Wood.FRandRange(0.f,360.f),
                         Scale,Scale*(.37f+.55f*Growth));
        }
    }
    Plants.Submit(Stage.Get(),Solid.Material.Get());
    Solid.Flush(Stage.Get(),false);
}

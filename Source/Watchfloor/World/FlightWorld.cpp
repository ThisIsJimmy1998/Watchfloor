#include "FlightWorld.h"
#include "FieldAtlas.h"
#include "SurveyMaps.h"
#include "FieldGrove.h"
#include "Canopy.h"
#include "../Art/WatchArt.h"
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

    // The cleared field dries in long swaths beside the runway. Retain a
    // short scale of mottling separate from the drainage and mowing pattern.
    float DryGrass(int32 Field,double X,double Y)
    {
        const float Large=Noise(X,Y,143.);
        const float Swath=Noise(X*.31,Y+Large*12.,47.);
        const float Fine=Noise(X+Swath*11.,Y,24.);
        float Dry=(Field==0?.59f:Field==1?.31f:.42f)+.42f*Large+.53f*Swath+.29f*Fine;
        if(Field==0)
        {
            const float Infield=Ramp(42.,185.,X)*(1.f-Ramp(786.,975.,X))*
                                  Ramp(43.,92.,-Y)*(1.f-Ramp(226.,306.,-Y));
            Dry-=.47f*Infield;
            Dry+=.16f*Ramp(962.,1220.,X)*(1.f-Ramp(2100.,2540.,X));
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

        void Start(AActor* Stage, const TCHAR* Path)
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
                Material.Reset(UMaterialInstanceDynamic::Create(Base, Stage));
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
#include "CliffDetail.h"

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
    TArray<float> GroundSamples;
    double Grade(double X, double Y, double Altitude, double Inland) const;
    double SurfaceHeight(double X,double Y) const;
    TWeakObjectPtr<AActor> Stage;
    UDirectionalLightComponent* Sun = nullptr;
    USkyLightComponent* Sky = nullptr;
    USkyAtmosphereComponent* Air = nullptr;
    UExponentialHeightFogComponent* Fog = nullptr;
    UVolumetricCloudComponent* Cloud = nullptr;
    TStrongObjectPtr<UMaterialInstanceDynamic> CloudMaterial;
    TStrongObjectPtr<UMaterialInstanceDynamic> GroundMaterial;
    FFieldGeometry Solid, Land, Water, LightHalos;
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

    float Range(float A, float B) const { return Random.FRandRange(A,B); }
    void Model(const FString& Asset, FVector P, float Yaw = 0.f, float Scale = 1.f)
    {
        auto* Part = WatchArt::Spawn(Stage.Get(),Stage->GetRootComponent(),Asset,P,FRotator(0.,Yaw,0.),FVector(Scale));
        if (Part && Solid.Material.IsValid()) Part->SetMaterial(0,Solid.Material.Get());
    }

    void Environment();
    void Light(float Seconds, float Weather, double Solar=100., double SolarAz=0.);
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

void FFlightWorld::RegisterGround(UMaterialInstanceDynamic* Ground)
{
    if(!Data) return;
    Data->GroundMaterial.Reset(Ground);
    Data->LastWeather=-1.f;
}

void FFlightWorld::Clear()
{
    if (AActor* Stage = Root()) Stage->Destroy();
    Data.Reset();
}

void FFlightWorld::Build(UWorld* World, int32 Scene)
{
    Clear();
    if (!World) return;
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
    Data->Solid.Start(Root(), TEXT("/Game/Art/M_Solid.M_Solid"));
    Data->Land.Start(Root(), TEXT("/Game/Art/M_Land.M_Land"));
    Data->Water.Start(Root(), TEXT("/Game/Art/M_Water.M_Water"));
    Data->Environment();
    Data->LastWeather=-1.f;
    Data->Ocean();
    Data->Water.Flush(Root(),false);
    if (Scene < 3)
    {
        Data->LightHalos.Material.Reset(Data->Solid.Material.Get());
        Data->Landscape();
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

void FFlightWorld::Update(float TimeOfDaySeconds, float Weather01,double Elevation,double SunBearing)
{
    if (!Root()) return;
    if (!Data->Hills.IsEmpty()) Data->Islands();
    Data->Land.Flush(Root(),false);
    Data->Solid.Flush(Root(),true);
    Data->Light(TimeOfDaySeconds, FMath::Clamp(Weather01,0.f,1.f),Elevation,SunBearing);
}

void FFlightWorld::LoadModel(const FString& Name, FVector Center, float YawDeg, float Scale)
{
    if (Root()) Data->Model(Name, Center, YawDeg, Scale);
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
    const double Cell = Shoal ? 3. : 16.;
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
            const double N=Noise(X,Y,Cell*12.)*.65+Noise(X,Y,Cell*4.3)*.38+
                Noise(X,Y,Cell*1.67)*.23;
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
            const float Grain = Noise(X,Y,Cell*2.)*.26f+Noise(X,Y,Cell*10.)*.5f;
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
    Cloud->SetViewSampleCountScale(Scene<3?1.16f:.7f);
    Cloud->SetShadowViewSampleCountScale(.55f);
    if (auto* Base = LoadObject<UMaterialInterface>(nullptr,
        TEXT("/Engine/EngineSky/VolumetricClouds/m_SimpleVolumetricCloud_Inst.m_SimpleVolumetricCloud_Inst")))
    {
        Base->EnsureIsComplete();
        CloudMaterial.Reset(UMaterialInstanceDynamic::Create(Base,Owner));
        Cloud->SetMaterial(CloudMaterial.Get());
    }
    Light(32400.f,.2f);
}

void FFlightWorldData::Light(float Seconds, float Weather, double Solar, double SolarAz)
{
    const double Angle = (Seconds / 86400. - .5)*Tau;
    const double Elevation = Solar<=90.?Solar:73. * FMath::Cos(Angle);
    const double Bearing = Scene == 0 ? 206.65 : Scene == 1 ? 92.53 : Scene == 2 ? 65.73 : 0.;
    const float Day = Ramp(-6.,12.,Elevation);
    const float Gold = Ramp(30.,1.,Elevation);
    if(NightRig) NightRig->SetVisibility(Elevation<4.);
    const float Brightness = Day * (1.f-.63f*Weather);
    // A dim cool illuminant substitutes for moonlight after sunset.
    Sun->SetWorldRotation(FRotator(-FMath::Max(4., FMath::Abs(Elevation)), (Solar<=90.?SolarAz+180.:FMath::RadiansToDegrees(Angle)-Bearing) + (Elevation < 0. ? 180. : 0.), 0.));
    Sun->SetLightColor(FMath::Lerp(FLinearColor(.47,.59,.86), FLinearColor(1.,.982-.24*Gold,.93-.41*Gold), Day));
    Sun->SetIntensity(.092f + Brightness*8.2f);
    Sky->SetIntensity((Scene>=3?.77f:1.08f) + Weather*.52f);
    Fog->SetFogInscatteringColor(FLinearColor(.35f,.45f,.56f) * (.015f+.85f*Brightness));
    if (FMath::Abs(Weather - LastWeather) > .002f)
    {
        LastWeather = Weather;
        const bool Overflight=Scene>=3;
        Air->SetMieScatteringScale(Overflight ? .002f : .0065f + Weather*.009f);
        Air->SetAerialPespectiveViewDistanceScale(Overflight ? .28f : 1.12f);
        Fog->SetFogDensity(Overflight ? .00018f+.00058f*Weather : .0037f+.0085f*Weather*Weather);
        // The orbital view uses a short-range projection of the sensor.
        // Keep clouds above it and let the sensor mode control obscuration.
        Cloud->SetLayerBottomAltitude(Overflight ? 18.5f : 2.65f-Weather*1.65f);
        if (CloudMaterial.IsValid()) CloudMaterial->SetScalarParameterValue(TEXT("Cloud_GlobalCoverage"),Overflight?0.f:.075f+Weather*.50f);
        if(GroundMaterial.IsValid()) GroundMaterial->SetScalarParameterValue(TEXT("Weather"), Weather);
        for (auto* Surface : { &Solid, &Land, &Water })
            if (Surface->Material.IsValid()) Surface->Material->SetScalarParameterValue(TEXT("Weather"), Weather);
    }
    if (Water.Material.IsValid()) Water.Material->SetScalarParameterValue(TEXT("WatchTime"), Seconds);
    if (Solid.Material.IsValid()) Solid.Material->SetScalarParameterValue(TEXT("WatchTime"), Seconds);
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

double FFlightWorldData::Grade(double X,double Y,double Altitude,double Inland) const
{
    // Flatten only the authored pavement and its apron. Blend down to the
    // surveyed shoreline at Puerto Princesa and the northern cliff on Guam.
    const double Side = Scene==2 ? FMath::Max(-Y-1280.,Y-635.) : FMath::Abs(Y)-635.;
    const double Past = Scene==1 ? 82. : 348.;
    const double FromField=FMath::Max3(-X-335.,X-Length-Past,Side);
    const float Grading=(1.f-Ramp(0.,Scene==1?148.:294.,FromField))*Ramp(0.,Scene==1?90.:125.,Inland);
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
    return Cliffs.Offset(X,Y)+FFieldAtlas::Interpolate(X,Y,[this](int32 K){ return double(GroundSamples[K]); });
}

void FFlightWorldData::Ocean()
{
    // A dense grid over the littoral gives way to a curved horizon.
    const bool CoastalField=Scene==1 || Scene==2;
    const int32 Radius=CoastalField ? 203 : 126;
    Water.Reserve((2*Radius+1)*(2*Radius+1),24*Radius*Radius);
    auto Axis = [this,CoastalField,Radius](double T)
    {
        const double A = FMath::Abs(T);
        const double Pitch = CoastalField ? 18. : Scene == 5 ? 9. : Scene >= 3 ? 23. : 46.;
        return FMath::Sign(T) * (A * Pitch + FMath::Pow(FMath::Max(A-double(Radius-27),0.),3.)*8.);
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
            if(CoastalField) Water.UV.Last().Y=2048.-Shoreline;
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
            const float Apron=1.f-Ramp(0.,83.,FMath::Max3(-X-65.,X-Length-53.,Side));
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
                FMath::Lerp(Color(0x445f31),Color(0xa48a60),Dry);
            const float Mown=Scene==2 && Cell.Cover==30 ? .66f : .91f;
            Tint=FMath::Lerp(Tint,Verge,Apron*Ramp(21.,83.,Inland)*Mown);
            if(Trees)
                Tint=FMath::Lerp(Tint,Color(0x263f24),.42f*(1.f-Apron));
            if(Inland<46.)
            {
                const float Wet=Ramp(-8.,27.,Inland);
                const FLinearColor Beach=FMath::Lerp(Color(0x706755),Color(Scene==2?0x918977:0xc2b289),Wet);
                Tint=FMath::Lerp(Beach,Tint,Ramp(0.,46.,Inland+Noise(X,Y,64.)*11.));
            }
            const float Tone=1.f+.23f*Noise(X,Y,38.)+.12f*Noise(X,Y,114.);
            const bool Mineral=Inland<22. || ((Cell.Cover==60 || Built) && Apron<.5f);
            Land.Vertex(FVector(X,Y,Z),FVector::UpVector,Tint*Tone,Mineral?Rock:Turf,.94f);
            // Negative UV.y is a continuous crop mask, zero on airfield clearings.
            if (Cell.Cover==40) Land.UV.Last().Y=-Rows*(1.-Apron)*Ramp(38.,86.,Inland);
            if (Apron>.5f) Land.UV.Last().Y=Dry*Ramp(.5,1.,Apron)*(Scene==2?.51:1.);
            // The opaque water surface covers the submerged mesh. Retain the
            // four shoreline neighbours of each cell for seamless shallows.
            if(I && J && !Cliffs.Split(K-Row-1) && (Cell.Shore>=0 || Survey.Grid[K-1].Shore>=0 ||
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
    Cliffs.Add(Land);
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
    const FLinearColor Deck = Color(Scene == 2 ? 0x9d9d97 : Scene == 1 ? 0x5e5c57 : 0x61615e);
    const FLinearColor Amber = Color(0xf7bd54), Lamp = Color(0xffefd8);
    // Keep the existing usable lengths and the forward camera's threshold
    // origin. Add the surveyed pavement beyond the markings separately.
    const double Overrun=Scene==0 ? 151. : Scene==1 ? 40. : Center==0. ? 150. : 246.;
    const double Total=Span+2.*Overrun;
    Land.Rect(FVector(Mid,Center,-.073),Total+7.,Width+10.,Color(0x777263),Paving);
    Land.Rect(FVector(Mid,Center,-.042),Total,Width+3.,Color(0x474843),Tarmac);
    if(Scene==1) Land.Rect(FVector(-117.,0.,-.055),157.,43.,Color(0x50524c),Tarmac);

    // Longitudinal resurfacing passes, with visible, slightly irregular
    // boundaries between fresh tar and worn concrete on the centre bays.
    const int32 Bands = Scene == 2 ? 11 : 9;
    for (int32 I = 0; I < Bands; ++I)
    {
        const double Y = Center + Width*((I+.5)/Bands-.5);
        const float Tone = Range(.95f,1.04f)*(I == Bands/2 ? .96f : 1.f);
        double A = 0.;
        while (A < Span)
        {
            const double B = FMath::Min(Span,A + Range(75,248));
            Land.Rect(FVector(Start+(A+B)*.5,Y,0),B-A,Width/Bands,Deck*(Tone*Range(.95f,1.04f)),Scene == 2 ? Paving : Tarmac);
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
                Land.Rect({(A+B)*.5,Center+S*(Half-.52),.01},B-A,.87,White*Fade,Paint);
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
        for (double X = 164.; X < Span-160.; X += 312.)
        {
            if(OnExit(X)) continue;
            const double Y = Center+S*(Half+6.7);
            Solid.Block(FVector(Start+X,Y,.53),FVector(.27,2.1,1.04),Color(0x23241e));
            Solid.Block(FVector(Start+X-.15,Y,.56),FVector(.05,1.92,.84),Color(0xc7a242));
            Solid.Block(FVector(Start+X-.18,Y,.54),FVector(.03,.85,.15),Black);
        }
    }
    for (double X = 105.; X < Span-94.; X += 60.)
        Land.Rect(FVector(Start+X,Center,.011),30.,.88,White*Range(.76f,.96f),Paint);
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
                Stripe(21.5,S*(2.4+3.56*I),30.,1.78,White*Range(.82f,1.f));
                Beacon({Origin-Dir,Center+S*(2.4+3.56*I),.16},.47,Color(End?0xff2d1e:0x4fedac));
                Solid.Block(FVector(Origin-Dir,Center+S*(2.4+3.56*I),.155),FVector(.25,.22,.23),Color(0x4fedac),0.,Emitter);
            }
            for (double X=13.;X<Overrun-6.;X+=19.)
                Stripe(-X,S*9.,22.,.95,Yellow,S*124.);
            Stripe(321.,S*11.,44.,6.2,White*.93f);
            for (int32 I=1;I<=6;++I)
            {
                if (I==2) continue;
                const int32 Count = I < 3 ? 3 : I < 5 ? 2 : 1;
                for (int32 K=0;K<Count;++K)
                    Stripe(150.*I,S*(9.5 + 2.85*K),22.,1.8,White*Range(.8f,.94f));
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
                auto Wheel = [&](double T, double Offset)
                {
                    return FVector(Origin + Dir*(X+L*T),Side+Drift*T+Offset,Z);
                };
                for (int32 I=0; I<4; ++I)
                {
                    const double T=I*.25, U=T+.25;
                    const double A=R*(I==0 ? .34 : 1.-T), B=R*(1.-U*.93);
                    Land.Quad(Wheel(T,-A),Wheel(U,-B),Wheel(U,B),Wheel(T,A),
                        FMath::Lerp(Black,Deck,float(U*.75)),Paint,.69f);
                    if (Dir<0.) // reverse the upper surface for the opposite approach
                    {
                        const int32 K=Land.Indices.Num();
                        Land.Indices.Swap(K-5,K-4); Land.Indices.Swap(K-2,K-1);
                        for(int32 V=Land.N.Num()-4;V<Land.N.Num();++V) Land.N[V]=FVector::UpVector;
                    }
                }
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
    const FLinearColor Tar=Color(0x545651), Cement=Color(Scene==2?0xb4b4ac:0x989588), Yellow=Color(0xdcaf46);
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
    auto Lane = [&](const TArray<FVector2D>& Path,double Width,bool Service=false)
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
            const bool Concrete=Scene==2;
            Strip(0.,Width+4.,-.057,Color(0x79766d),Paving);
            Strip(0.,Width,-.036,Concrete ? Cement*.94f : Tar,Concrete ? Paving : Tarmac);
            if(Concrete)
            {
                for(double S:{-1.,1.})
                {
                    Strip(S*3.58,1.09,-.028,Cement*.72f,Paving);
                    Strip(S*(Width*.5-1.69),.98,-.03,Cement*.78f,Paving);
                }
            }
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
    auto Hold = [&](double X,double Y,double Width,double Sign)
    {
        for(double D : {0.,.46})
        {
            Mark(X,Y+Sign*D,Width,.19,Yellow);
            for(double U=1.;U<Width;U+=2.) Mark(X+U-Width*.5,Y+Sign*(1.4+D),1.,.2,Yellow);
        }
        for(double S : {-1.,1.})
        {
            const double SX=X+S*(Width*.5+3.);
            Solid.Block({SX,Y,.4},{3.,.25,.89},Color(0x24251e));
            Solid.Block({SX-.43,Y+.14*Sign,.44},{1.9,.042,.71},Red);
            Solid.Block({SX+1.,Y+.14*Sign,.44},{.83,.042,.71},Yellow);
            for(int32 I=0;I<7;++I)
                Solid.Block({SX-1.14+I*.224,Y+.18*Sign,.45},{.08,.05,.37},Bone);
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
    auto Shed = [&](double X,double Y,double W,double D,double H)
    {
        Detail.Workshop(X,Y,W,D,H,Scene,Range(.76f,1.08f));
    };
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
        for(double X : {36.,950.,1654.,2563.}) Hold(X,-78.,18.,-1.);
        Apron(53.,149.,-214.,-77.,Cement*1.17f);
        Apron(2452.,2549.,-217.,-83.,Cement*1.17f);
        Apron(1675.,1786.,-390.,-322.,Tar*1.16f);
        Apron(1786.,2417.,-427.,-322.,Tar*1.22f);
        Apron(194.,499.,-468.,-322.,Cement*.8f);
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
        // Two shorter, opposing ramps have separate diagonal entries.
        Lane({{20,0},{3,-6},{-9,-13},{-17,-26},{-18,-129},{-17,-148},
              {-14,-158},{-8,-166},{4,-176},{10,-178},{128,-179},{448,-181},{681,-180}},24.);
        Lane({{547,0},{564,-4},{577,-14},{585,-31},{586,-180}},24.);
        Lane({{585,-31},{592,-18},{600,-9},{618,0}},24.);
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
        for(double X : {-18.,586.,681.}) Hold(X,-81.,X==681. ? 15. : 24.,-1.);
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

        // Recessed terminal facade, split roof and covered access lane.
        Solid.Block({346.,-364.,7.5},{203.,68.,15.},Color(0xb2ac96));
        Solid.Block({346.,-329.,9.2},{195.,2.3,7.6},Glass);
        for(double X=249.;X<446.;X+=7.8)
            Solid.Block({X,-327.6,9.},{.52,1.35,11.},Bone);
        for(int32 K=0;K<4;++K)
        {
            const double X=270.+51.*K;
            Solid.Block({X,-363.,16.2},{50.6,76.,2.8},Color(0xb6babc));
            Solid.Block({X,-363.,18.3},{14.,51.,1.7},Glass);
            Solid.Block({X,-314.,5.9},{4.,32.,4.1},Bone);
            Solid.Block({X-4.,-297.,4.9},{10.,6.,6.},Color(0x828887));
            Detail.TerminalBridge(X,K);
            Stand(X,-253.,-1.,K==2 ? nullptr : TEXT("transport"));
        }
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
        for(double X : {196.,225.,463.,492.,542.,697.,764.,812.})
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
        Detail.Van(1925.,-117.,0);
        Detail.Van(2374.,-137.,2);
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
    for(double X : {1532.,2143.,3532.}) Hold(X,94.,34.,1.);
    for(double X : {310.,2147.}) Hold(X,-650.,36.,-1.);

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
    Apron(264.,2084.,-950.,-841.,Cement);
    Apron(195.,1235.,-1112.,-950.,Cement*1.08f);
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
            Apron(X-W*.5,X+W*.5,Y+S*21.,Far,Cement*Tone);
            Detail.Hardstand(X,Far,W,D,S,I,Occupied);
            Mark(X,Y+S*(D*.41+25.),.26,D*.79,Yellow);
            Mark(X,Far-S*18.,9.,.36,Yellow);
            if(Occupied)
                Model(W>45 ? TEXT("transport") : TEXT("falcon"),{X,Far-S*33.,0.},-90.*S);
        }
    }
    for(int32 K=0;K<26;++K)
    {
        const double X=319.+K*85.;
        if(FMath::Abs(X-1532.)<72. || FMath::Abs(X-2139.)<60.) continue;
        Apron(X-21.,X+21.,201.,258.,Cement);
        Mark(X,233.,.25,61.,Yellow);
    }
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
    for(double X : {1610.,1810.,2210.,2540.,3040.,3200.})
    {
        Model(TEXT("reef_office"),{X,533.,0.},180.);
        Model(TEXT("grove"),{X-34.,548.,0.},83.,.9f);
    }
    Model(TEXT("tower"),{1553.,601.,0.},180.);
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
        // North of the parallel at Andersen the far apron ends before
        // the last connector. Allow the mapped verge and road to resume
        // beyond the taxiway, except at the detached concrete hardstand.
        if(Scene==2 && X>2185. && X<3310. && Y< -788.) return false;
        return (X>-190. && X<Length+(Scene==2 ? 333. : 155.) && Y>ClearLeft && Y<ClearRight) ||
            ((X>-1220. && X<Length+740.) &&
             (FMath::Abs(Y)<95. || (Scene==2 && FMath::Abs(Y+550.)<95.)));
    };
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
        for(const auto& House:Survey.Buildings)
        {
            const double Angle=FMath::DegreesToRadians(House.Yaw);
            const FVector2D U(FMath::Cos(Angle),FMath::Sin(Angle)), V(-U.Y,U.X);
            const double A=House.Length*.5+1.5, B=House.Width*.5+1.5;
            for(double X=-A;X<=A;X+=2.3)
                for(double Y=-B;Y<=B;Y+=2.3)
                    Cover(FVector2D(House.X,House.Y)+U*X+V*Y);
        }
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
            return Inside(1135.,1385.,-1252.,-1132.) || Inside(1610.,2280.,637.,679.) ||
                   Inside(2665.,3321.,610.,695.);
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
            if(Obstructs(X,Y) && !Belt) return;
            if(X<0. && (FMath::Abs(Y)<122. || (Scene==2 && FMath::Abs(Y+550.)<122.))) return;
            const auto& Cell=Survey.Nearest(X,Y);
            if(Cell.Cover==80 || Cell.Cover==0 || Shore(X,Y)<22.) return;
            const double Z=SurfaceHeight(X,Y);
            if(Z < -Survey.Datum+1.8) return;
            const bool Garden=Belt || Cell.Cover==50;
            // The height model occasionally includes buildings. Limit
            // isolated peaks near roads, taxiways and the flight line.
            const float H=FMath::Min(Metres,Belt?12.f:Garden?19.f:29.f);
            const float Choice=Wood.FRand();
            auto Species=FFieldGrove::EPlant(Wood.RandRange(0,2));
            if(H<4.5f) Species=FFieldGrove::Brush;
            else if(Garden && Choice<.26f) Species=FFieldGrove::Almond;
            else if(H>7.f && Distance<.76f && Choice>(Garden?.83f:.969f))
                Species=FFieldGrove::Coconut;

            // Maximum local Z of the six near meshes in FFieldGrove order,
            // measured in metres. Reserve 23 cm for the buried root anchor.
            constexpr float Tops[]={11.90f,13.f,11.84f,9.65f,12.12f,5.70f};
            static_assert(UE_ARRAY_COUNT(Tops)==FFieldGrove::Reeds);
            const float Vertical=(H+.23f)/Tops[Species];
            const float Radius=FMath::Clamp(.46f+.56f*Vertical,.59f,1.43f);
            const float Scale=Radius*Wood.FRandRange(.84f,1.16f)*(1.f+.53f*Distance);
            Plants.Plant(Species,{X,Y,Z-.23},Wood.FRandRange(-180.f,180.f),Scale,Vertical);
            if(Index!=INDEX_NONE) Paved[Index]=true;
        });
    }

    // Distinct local roofs and road widths keep the land texture at
    // human scale when the stabilised camera starts to look down.
    const uint32 Roofs[] = {0x898e89,0x915c46,0x696d68,0x999587,0x627d84,0x786354,0x767c78};
    const uint32 Plaster[]={0xb9ad97,0xb4a485,0x929793,0xc7c2ae,0xb1ab95,0x8b816c};
    FAirsideDetail Detail{Solid,Land};
    auto Home = [&](const FFieldAtlas::FBuilding& House)
    {
        const double X=House.X,Y=House.Y,Yaw=House.Yaw;
        const double W=House.Width*.94, L=House.Length*.94;
        if (Obstructs(X,Y) || Shore(X,Y)<FMath::Max(24.,.56*FMath::Max(L,W))) return;
        if ((FMath::Abs(Y)<95. || (Scene==2 && FMath::Abs(Y+550.)<95.)) && X<0.) return;
        const FRotator Rot(0.,Yaw,0.);
        const FVector DX=Rot.RotateVector(FVector(.5*L+.47,0.,0.));
        const FVector DY=Rot.RotateVector(FVector(0.,.5*W+.38,0.));
        const double Z=SurfaceHeight(X,Y);
        double Low=Z, High=Z;
        for(double U:{-1.,1.}) for(double V:{-1.,1.})
        {
            const FVector P=DX*U+DY*V;
            if(Obstructs(X+P.X,Y+P.Y) || Shore(X+P.X,Y+P.Y)<6.) return;
            const double Corner=SurfaceHeight(X+P.X,Y+P.Y);
            Low=FMath::Min(Low,Corner); High=FMath::Max(High,Corner);
        }
        if(High-Low>8.) return;
        // Treat height=0 as unknown. Ground the foundations below the
        // lowest corner and keep pitched roofs clear of uphill terrain.
        const double H=FMath::Max(High-Z+2.5, House.Height>=3.f ?
            FMath::Min(double(House.Height),58.) : W*L>900.?8.2:Random.FRand()<.25?6.4:3.7);
        const uint32 Coastal[]={0xbcbeb6,0xa05c49,0x757e81,0xadac99,0x648693,0x8f604c,0x939486};
        const int32 Sheet=Random.RandRange(0,6);
        const FLinearColor Metal=Color(Scene==1?Coastal[Sheet]:Roofs[Sheet])*Range(.76f,1.24f);
        const FLinearColor Wall=Color(Plaster[Random.RandRange(0,5)])*Range(.6f,1.01f);
        // A few residential windows remain lit after dark.
        if(FMath::Fmod(FMath::Abs(X*.9813+Y*.149),7.)<1.6)
            Beacon(FVector(X,Y,Z+H-1.34)+DY*.99,.62,Color(0xe1964f)*.4f);
        const float Pitch=Range(.95f,2.28f);
        const float Hip=Random.FRand()<.42f?Range(.18f,.45f):.02f;
        Solid.Block(FVector(X,Y,(Low-.9+Z+H)*.5),FVector(L,W,Z+H-Low+.9),Wall,Yaw);
        const FVector Ridge(X,Y,Z+H+Pitch);
        const FVector Apex=DX*(1.f-Hip);
        const FVector Foot(X,Y,Z+H);
        const bool Large=L*W>720. && FMath::Abs(Y)<1550. && X<6800.;
        if(Large) Detail.FarmRoof(Foot,Ridge,Apex,DX,DY,H,Yaw,Metal);
        for(double S:{-1.,1.})
        {
            const FVector Eave=FVector(X,Y,Z+H)+S*DY;
            Solid.Quad(Ridge-S*Apex,Ridge+S*Apex,Eave+S*DX,Eave-S*DX,Metal,Paint,.65f);
            const FVector Tip=Ridge+S*Apex;
            Solid.Quad(Foot+S*DX-S*DY,Foot+S*DX+S*DY,Tip+S*DY*.025,Tip-S*DY*.025,
                       Hip>.1f?Metal:Wall,Paint,.67f);
            const FVector WallCentre=Foot+Rot.RotateVector({0.,S*W*.5,0.});
            if(Random.FRand()<.25f)
                Solid.Block(WallCentre+Rot.RotateVector({0.,S*1.22,-1.03}),FVector(L*.71,3.4,.17),Metal*.73f,Yaw);
            if(!Large) Solid.Block(WallCentre-FVector(0.,0.,1.34),FVector(L*.57,.27,1.04),Color(0x3b4343),Yaw);
        }
    };
    for(const auto& House:Survey.Buildings)
    {
        Home(House);
        if(Solid.P.Num()>54000) Solid.Flush(Stage.Get(),true);
    }
    for(const auto& House:Infill) Home(House);
    Solid.Flush(Stage.Get(),true);

    // Resample each road centreline on the same interpolated height mesh.
    // Short segments follow the bank, including at sloping intersections.
    for(const auto& Route:Survey.Roads)
    {
        const FVector A(Route.X1,Route.Y1,0.), B(Route.X2,Route.Y2,0.);
        const double Span=(B-A).Size();
        if(Span<.5 || Span>900.) continue;
        const FVector Dir=(B-A)/Span;
        const FVector Across(-Dir.Y,Dir.X,0.);
        const double Half=FMath::Clamp(double(Route.Width)*.5,1.25,8.);
        const bool Wide=Half>=3.6;
        const FLinearColor Tint=Scene==1 ? Color(Wide?0x717470:Half<=1.9?0x9d8865:0x898981) :
            Color(Wide?0x575955:Half<=1.9?0x8b7f65:0x68685e);
        const int32 Steps=FMath::CeilToInt(Span/7.);
        auto Edge=[&](FVector P,double Offset)
        {
            P+=Across*Offset;
            P.Z=SurfaceHeight(P.X,P.Y)+(Wide?.19:.15);
            return P;
        };
        for(int32 J=0;J<Steps;++J)
        {
            const FVector Start=A+Dir*(Span*J/Steps-.28),End=A+Dir*(Span*(J+1)/Steps+.28);
            if(Obstructs(Start.X,Start.Y) || Obstructs(End.X,End.Y) ||
                Shore(Start.X,Start.Y)<12. || Shore(End.X,End.Y)<12.) continue;
            Land.Quad(Edge(Start,-Half),Edge(End,-Half),Edge(End,Half),Edge(Start,Half),Tint,Half<2.?Rock:Tarmac);
            if(Scene==1 && Half>=2.35 && FMath::Abs(Start.Y)<935. && Start.X>0. && Start.X<Length)
            {
                const FVector Down(0.,0.,.044);
                for(double S:{-1.,1.})
                {
                    const double In=S*(Half-.23), Out=S*(Half+.85);
                    const auto Shoulder=Color(0xa59c87);
                    if(S>0.) Land.Quad(Edge(Start,In)-Down,Edge(End,In)-Down,
                                        Edge(End,Out)-Down,Edge(Start,Out)-Down,Shoulder,Rock);
                    else Land.Quad(Edge(Start,Out)-Down,Edge(End,Out)-Down,
                                   Edge(End,In)-Down,Edge(Start,In)-Down,Shoulder,Rock);
                }
            }
            if(Wide && J%2==0)
            {
                const FVector Lift(0.,0.,.03);
                Land.Quad(Edge(Start,-.077)+Lift,Edge(End,-.077)+Lift,Edge(End,.077)+Lift,
                          Edge(Start,.077)+Lift,Color(0xc9c1a2));
            }
        }
        if(Land.P.Num()>56000) Land.Flush(Stage.Get(),false);
    }
    Land.Flush(Stage.Get(),false);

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
            const double Y=Offset+Noise(X,Offset,81.)*Radius*.35+Noise(X,Offset,27.)*1.6;
            const float Taper=Ramp(0.,35.,FMath::Min(X-Begin,End-X));
            const double Breadth=Radius*(.76+.37*Noise(X,Offset,51.)+.23*Noise(X,Offset,16.))*(.18+.82*Taper);
            for(int32 J=0;J<Across;++J)
            {
                const double V=Y+Stations[J]*Breadth*Wood.FRandRange(.91f,1.08f);
                const double D=FMath::Abs(Stations[J]);
                const double Z=SurfaceHeight(X,V);
                const float Dry=DryGrass(Scene,X,V);
                const FLinearColor Base=FMath::Lerp(Color(0x445f31),Color(0xa48a60),Dry);
                const FLinearColor Green=FMath::Lerp(Color(0x284226),Color(0x557538),
                    Ramp(.02,.52,D))*(.91f+Noise(X,V,8.)*.41f);
                const float Wet=Taper*(1.f-Ramp(.49,1.,D));
                const double Bank=(.04+.17*(1.-Ramp(0.,.61,FMath::Abs(D-.31))))*Taper;
                const int32 K=Land.Vertex({X,V,Z+Bank+.035},FVector::UpVector,
                    FMath::Lerp(Base,Green,Wet),Turf,.92f);
                Land.UV.Last().Y=Dry*(1.-Wet);
                if(I>0 && J>0)
                    Land.Indices.Append({K-Across-1,K,K-1,K-Across-1,K-Across,K});
                if(Wet>.35f)
                {
                    const double Scale=Wood.FRandRange(.74f,1.41f);
                    Plants.Plant(FFieldGrove::Reeds,{X,V,Z+Bank},Wood.FRandRange(0.f,360.f),Scale,Scale);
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
    Land.Flush(Stage.Get(),false);

    // Close grass uses clumps of separate tapered blades. Leave the paved
    // connectors, shoulders and threshold lights free of vegetation.
    const double Verge=Scene==2 ? 43. : 31.;
    for (int32 I=0;I<28600;++I)
    {
        const double X=Wood.FRandRange(70.f,float(Length-78.));
        const double D=Wood.FRandRange(.1f,31.f);
        const double Y=(Wood.FRand()<.5f?-1.:1.)*(Verge+D);
        if(Scene==0 && Y<0. && (FMath::Abs(X-950.)<16. || FMath::Abs(X-1654.)<16.)) continue;
        if(Scene==1 && ((Y<0. && ((X>515. && X<693.) || (X>1080. && X<1483.) || X>2317.)) ||
            (Y>0. && (X<123. || (X>846. && X<1225.) || X>2380.)))) continue;
        if(Scene==2 && (X<350. || FMath::Abs(X-1532.)<28. || FMath::Abs(X-2143.)<32. ||
           (X>2570. && X<2880.))) continue;
        const bool Dry=Wood.FRand()<DryGrass(Scene,X,Y);
        const double Scale=Wood.FRandRange(.59f,1.64f);
        Plants.Plant(Dry ? FFieldGrove::Straw : FFieldGrove::Reeds,
            {X,Y,SurfaceHeight(X,Y)-.012},Wood.FRandRange(0.f,360.f),
            Scale,Scale*(.26+.29*Ramp(0.,15.,D)));
    }
    Plants.Submit(Stage.Get(),Solid.Material.Get());
    Solid.Flush(Stage.Get(),false);
}

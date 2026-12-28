#include "CoastGrid.h"
#include "../World/SurveyMaps.h"
#include "../World/FlightWorld.h"
#include "../World/SeaHorizon.h"
#include "../World/FieldGrove.h"
#include "GameFramework/Actor.h"
#include "Materials/MaterialInterface.h"
#include "Materials/Material.h"
#include "Misc/Compression.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "ProceduralMeshComponent.h"

int32 FCoastGrid::Index(double X,double Y) const
{
    if(!W || !H) return INDEX_NONE;
    const int32 I=FMath::RoundToInt((X-Shift.X-Left)/Cell);
    const int32 J=FMath::RoundToInt((Y-Shift.Y-Top)/Cell);
    return I<0 || I>=W || J<0 || J>=H ? INDEX_NONE : J*W+I;
}

double FCoastGrid::Elevation(int32 K) const
{
    if(K<0) return -20.;
    const double Depth=.25*int16(Samples[5*K]|(Samples[5*K+1]<<8));
    return Depth-2.;
}

double FCoastGrid::Height(double X,double Y) const
{
    const double I=(X-Shift.X-Left)/Cell,J=(Y-Shift.Y-Top)/Cell;
    if(I<0 || J<0 || I>=W-1 || J>=H-1) return -22.;
    const int32 K=int(J)*W+int(I);
    const double U=I-int(I),V=J-int(J);
    const double A=Elevation(K), D=Elevation(K+W+1);
    // Use the same diagonal as the procedural terrain indices.
    return U>=V ? A*(1.-U)+Elevation(K+1)*(U-V)+D*V :
                  A*(1.-V)+Elevation(K+W)*(V-U)+D*U;
}

FLinearColor FCoastGrid::Pigment(int32 K) const
{
    return FLinearColor::FromSRGBColor(FColor(Samples[5*K+2],Samples[5*K+3],Samples[5*K+4]));
}

void FCoastGrid::TintWater(AActor* Root) const
{
    // Reuse the live ocean mesh and its clock/weather instance. Relief
    // below the resolution of the original coastal grid is illustrative.
    const bool Atoll=Zone==0 || Zone==2;
    const bool Bay=Zone==1 || Zone==5;
    const bool Reef=Atoll || Zone==3;
    const auto Deep=FLinearColor::FromSRGBColor(Atoll?FColor(14,36,68):
        Bay?FColor(17,52,70):Zone==4?FColor(9,32,58):FColor(13,41,66));
    const auto Edge=FLinearColor::FromSRGBColor(Atoll?FColor(29,153,161):
        Bay?FColor(42,91,94):Reef?FColor(64,174,168):FColor(33,82,88));
    const auto Lagoon=FLinearColor::FromSRGBColor(FColor(17,68,98));
    TInlineComponentArray<UProceduralMeshComponent*> Parts;
    Root->GetComponents(Parts);
    for(auto* Part:Parts)
    {
        auto* Mat=Part->GetMaterial(0);
        if(!Mat || !Mat->GetBaseMaterial() || Mat->GetBaseMaterial()->GetFName()!=FName(TEXT("M_Water"))) continue;
        auto* Original=Part->GetProcMeshSection(0);
        if(!Original) continue;
        WatchSurvey::Bind(Cast<UMaterialInstanceDynamic>(Mat),Zone+3,Shift);
        FProcMeshSection Sea=*Original;
        // Match the water sampling grid to the mapped area before sampling.
        // A scene-centred grid grows to kilometre-wide cells at the remote
        // end of the bank, stretching one nearshore colour across open sea.
        const int32 Side=FMath::RoundToInt(FMath::Sqrt(double(Sea.ProcVertexBuffer.Num())));
        if(Side<61 || Side*Side!=Sea.ProcVertexBuffer.Num()) continue;
#include "ReefShelf.inl"
        const int32 Skirt=Bay && Side>130?56:26;
        const auto Axis=[Side,Skirt](int32 I,int32 Count,double Origin,double Pitch)
        {
            const double Span=(Count-1)*Pitch;
            const double Step=Span/(Side-1-2*Skirt);
            const double Tail=I<Skirt?double(I-Skirt):FMath::Max(0.,double(I+Skirt+1-Side));
            const double Base=Origin+(I-Skirt)*Step;
            if(Skirt==56) return Base+WatchHorizon::BayEdge(Tail);
            return WatchHorizon::Extend(Base+Tail*Tail*Tail*9.);
        };
        auto FarWater=Deep;
        FarWater.A=.24f;
        const auto Offshore=FarWater.ToFColor(false);
        Sea.SectionLocalBox.Init();
        for(int32 Id=0;Id<Sea.ProcVertexBuffer.Num();++Id)
        {
            auto& V=Sea.ProcVertexBuffer[Id];
            const double X=Axis(Id%Side,W,Shift.X+Left,Cell);
            const double Y=Axis(Id/Side,H,Shift.Y+Top,Cell);
            V.Position=FVector(X,Y,-2.-WatchHorizon::Drop(X,Y))*100.;
            Sea.SectionLocalBox+=V.Position;
            V.Color=Offshore;
            if(Atoll)
            {
                // UV0.x distinguishes the island (+) from the shoal (-).
                // UV0.y is the water column, UV1 anchors the fixed bottom
                // to the tile even when a different task recentres the sea.
                V.UV0=FVector2D(Zone==0?1.:-1.,32.);
                V.UV1=Shift;
            }
            const int32 K=Index(X,Y);
            if(K==INDEX_NONE) continue;
            const double Depth=FMath::Max(0.,-2.-Height(X,Y));
            const double I=(X-Shift.X-Left)/Cell,J=(Y-Shift.Y-Top)/Cell;
            const double Inset=FMath::Min(FMath::Min(I,W-1.-I),FMath::Min(J,H-1.-J));
            // A narrow transition at the shoreline retains measured shoals.
            // Broaden it where the tile contains only offshore radiometry.
            const float DeepWeight=FMath::SmoothStep(7.f,24.f,float(Depth));
            const float Margin=FMath::Lerp(Bay?.104f*FMath::Min(W,H):2.f,.13f*FMath::Min(W,H),DeepWeight);
            const float Fade=FMath::SmoothStep(0.f,Margin,float(Inset));
            const float Shallow=1.f-FMath::SmoothStep(.5f,Reef?17.f:10.f,float(Depth));
            FLinearColor Water=FMath::Lerp(Deep,Edge,Shallow);
            if(Atoll)
            {
                V.UV0.Y=FMath::Lerp(32.,FMath::Min(Depth,32.),double(Fade));
                // A narrower attenuated cyan band over the shelf leaves
                // deeper channels visibly blue even near the reclaimed shore.
                Water=FMath::Lerp(Deep,Lagoon,1.f-FMath::SmoothStep(10.f,23.f,float(Depth)));
                Water=FMath::Lerp(Water,Edge,1.f-FMath::SmoothStep(3.f,11.5f,float(Depth)));
            }
            if(Depth>.3)
            {
                if(I>=0 && J>=0 && I<W-1 && J<H-1)
                {
                    const int32 P=int(J)*W+int(I);
                    const float U=I-int(I),T=J-int(J);
                    const auto Swatch=FMath::Lerp(FMath::Lerp(Pigment(P),Pigment(P+1),U),
                                                  FMath::Lerp(Pigment(P+W),Pigment(P+W+1),U),T);
                    if(Atoll)
                    {
                        // Avoid bleeding dry ground into the water at the
                        // resolution of the coast tile.
                        const float Coverage=FMath::SmoothStep(1.f,4.5f,float(Depth));
                        Water=FMath::Lerp(Water,Swatch*1.23f,.39f*Coverage);
                    }
                    else Water=FMath::Lerp(Water,Swatch*1.45f,Reef?.49f:.24f);
                }
            }
            Water=FMath::Lerp(Deep,Water,Fade*(1.f-.69f*DeepWeight));
            Water.A=.24f;
            V.Color=Water.ToFColor(false);
        }
        Part->SetProcMeshSection(0,Sea);
    }
}

void FCoastGrid::AppendLand(FProcMeshSection& Skin) const
{
    TArray<int32> Remap;
    Remap.Init(INDEX_NONE,W*H);
    // Preserve quay and pier elevations. Only the exposed land/sea
    // transition receives a separable five-sample shoreline filter.
    int32 DrySamples=0;
    TArray<float> Level;
    Level.SetNumUninitialized(W*H);
    for(int32 J=0;J<H;++J) for(int32 I=0;I<W;++I)
    {
        const int32 P=J*W+I;
        const auto Z=Elevation(P);
        Level[P]=FMath::Max(-7.,Z);
        DrySamples+=Z>-2. ? 1 : 0;
        if(Zone==2 || Z>1. || I<2 || I>=W-2 || J<2 || J>=H-2) continue;
        const bool Land=Z>-2.;
        if(Land==(Elevation(P-1)>-2.) && Land==(Elevation(P+1)>-2.) &&
           Land==(Elevation(P-W)>-2.) && Land==(Elevation(P+W)>-2.)) continue;
        constexpr int Weight[]={1,4,6,4,1};
        int Sum=0;
        for(int A=-2;A<=2;++A) for(int B=-2;B<=2;++B)
            Sum+=Weight[A+2]*Weight[B+2]*(Elevation(P+A+B*W)>-2.?1:-1);
        const float Side=Land?1.f:-1.f;
        Level[P]=-2.f+Side*FMath::Clamp(Sum*Side/51.f,.17f,2.f);
    }
    // Keep the shader on a single surface response throughout both
    // Hainan meshes. Switching M_Land at UV0.x=1.5 drew perfectly straight
    // edges between cover samples on otherwise continuous slopes.
    const auto HainanSurface=[](FProcMeshVertex& V,FLinearColor Paint,double Z)
    {
        V.UV0=FVector2D(2.,0.);
        const float Green=FMath::Min(Paint.G-Paint.R*1.08f,Paint.G-Paint.B);
        const float Leaves=FMath::SmoothStep(-.016f,.033f,Green);
        const float Hill=FMath::SmoothStep(.5f,9.f,float(Z));
        const auto Mineral=Paint*.96f+FLinearColor(.018f,.018f,.014f);
        const auto Foliage=(Paint*FMath::Lerp(1.4f,1.02f,Hill)+
            FLinearColor(.006f,.016f,.010f))*FLinearColor(.65f,.77f,.63f);
        const auto Bank=FLinearColor::FromSRGBColor(FColor(138,139,113));
        Paint=FMath::Lerp(Bank,FMath::Lerp(Mineral,Foliage,Leaves),
                          FMath::SmoothStep(-2.f,-.45f,float(Z)));
        Paint.A=.87f;
        V.Color=Paint.ToFColor(false);
    };
    auto Point=[&](int32 K)
    {
        int32& ID=Remap[K];
        if(ID!=INDEX_NONE) return ID;
        const int32 I=K%W,J=K/W;
        const double Z=Level[K];
        auto Slope=[&](int32 A,int32 B){ return Level[A]-Level[B]; };
        auto& V=Skin.ProcVertexBuffer.AddDefaulted_GetRef();
        ID=Skin.ProcVertexBuffer.Num()-1;
        V.Position=FVector(Shift.X+Left+I*Cell,Shift.Y+Top+J*Cell,Z)*100.;
        V.Normal=FVector(I>0&&I<W-1 ? Slope(K-1,K+1) : 0.,
                         J>0&&J<H-1 ? Slope(K-W,K+W) : 0.,2.*Cell).GetSafeNormal();
#include "HainanCut.inl"
        V.Tangent=FProcMeshTangent(FVector(V.Normal.Z,0.,-V.Normal.X).GetSafeNormal(),false);
        FLinearColor Paint=Pigment(K);
        if(Zone==1 || Zone==5)
        {
            HainanSurface(V,Paint,Z);
            Skin.SectionLocalBox+=V.Position;
            return ID;
        }
        const bool Green=Paint.G>Paint.R*1.08f && Paint.G>Paint.B;
        V.UV0=FVector2D(Green?1.:2.,0.);
        if(Zone==0)
        {
            // The original DEM assigns vegetation even to older exposed
            // fill. Keep the stronger green patches and blend the rest
            // into weathered coral aggregate, paler at the waterline.
            const float Cover=FMath::SmoothStep(.025f,.097f,Paint.G-Paint.R);
            const float Rim=1.f-FMath::SmoothStep(-1.8f,-.05f,float(Z));
            const auto Fill=FLinearColor::FromSRGBColor(FColor(164,153,143));
            const auto Sand=FLinearColor::FromSRGBColor(FColor(205,195,177));
            const float DryTone=FMath::Clamp(.76f+.81f*Paint.G,.72f,1.18f);
            // Recover the oxidised patches visible in the WFT along
            // the north bank. Avoid changing the pale tide line, access
            // lane and runway grading, or tinting the whole fill red.
            const float Along=float(Left+I*Cell),Across=float(Top+J*Cell);
            const float Shoulder=FMath::SmoothStep(340.f,770.f,Along)*
                FMath::SmoothStep(-313.f,-291.f,Across)*(1.f-FMath::SmoothStep(-278.f,-251.f,Across));
            const float Rust=Shoulder*(1.f-Rim)*(.25f+.64f*FMath::SmoothStep(-.038f,.052f,Paint.R-Paint.G));
            const auto Oxide=FLinearColor::FromSRGBColor(FColor(157,89,71));
            Paint=FMath::Lerp(FMath::Lerp(Fill,Oxide,Rust)*DryTone,Sand,Rim);
            V.UV0=FVector2D(2.,2.+Cover*(1.-Rim)*(1.-Rust));
        }
        else if(Z<=-2.) Paint=FLinearColor::FromSRGBColor(FColor(138,139,113));
        else if(Green) Paint=Paint*1.4f+FLinearColor(.007,.015,.006);
        else Paint=Paint*.96f+FLinearColor(.018,.018,.014);
        Paint.A=.87f;
        V.Color=Paint.ToFColor(false);
        Skin.SectionLocalBox+=V.Position;
        return ID;
    };
#include "HainanEdge.inl"
#include "YulinWaterline.inl"
    for(int32 J=0;J<H-1;++J) for(int32 I=FirstColumn;I<W-1;++I)
    {
        const int32 K=J*W+I;
        if(Elevation(K)<=-2. && Elevation(K+1)<=-2. &&
           Elevation(K+W)<=-2. && Elevation(K+W+1)<=-2.) continue;
        const uint32 A=Point(K), B=Point(K+1), C=Point(K+W), D=Point(K+W+1);
        // Include a full cell on either side for shared waterline nodes.
        if(TraceInlet && I>=279 && I<=293 && J>=148 && J<=165)
        {
            InletFace(A,D,B);
            InletFace(A,C,D);
        }
        else Skin.ProcIndexBuffer.Append({A,D,B,A,C,D});
    }
}

void FCoastGrid::BuildMesh(FFlightWorld& World) const
{
    AActor* Root=World.Root();
    FProcMeshSection Skin;
    AppendLand(Skin);
    if(Skin.ProcIndexBuffer.IsEmpty()) return;
#include "YalongRim.inl"
    if(Zone==4)
    {
        // The southwest islands sit across open water. Keep the original
        // Batan height queries, survey frame and sea grid on the main tile.
        FCoastGrid South;
        const FString File=FPaths::ProjectContentDir()/TEXT("Art/Localities/batanes-south.wft");
        if(South.LoadGrid(File) && South.Left==-19800 && South.Top==9720 &&
           South.W==363 && South.H==330 && South.Cell==36)
        {
            South.Zone=Zone;
            South.Shift=Shift;
            South.AppendLand(Skin);
        }
        else UE_LOG(LogTemp,Warning,TEXT("Missing or mismatched Batanes southwest grid"));
    }
    auto* Part=NewObject<UProceduralMeshComponent>(Root);
    Root->AddInstanceComponent(Part);
    Part->SetupAttachment(Root->GetRootComponent());
    Part->SetMobility(EComponentMobility::Movable);
    Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Part->SetCanEverAffectNavigation(false);
    Part->SetProcMeshSection(0,Skin);
    if(auto* Mat=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Land.M_Land")))
    {
        auto* Ground=Part->CreateDynamicMaterialInstance(0,Mat);
        WatchSurvey::BindCoastalLand(Ground,Zone,Shift);
        World.RegisterGround(Ground);
    }
    Part->RegisterComponent();
}

bool FCoastGrid::Attach(FFlightWorld& World,int Site,FVector2D Offset)
{
    AActor* Root=World.Root();
    if(!Root || Site<0 || Site>=6) return false;
    static const TCHAR* Names[]={TEXT("fiery-cross"),TEXT("yulin"),TEXT("scarborough"),TEXT("subi"),TEXT("batanes"),TEXT("yulin-west")};
    const FString File=FPaths::ProjectContentDir()/TEXT("Art/Localities")/(FString(Names[Site])+TEXT(".wft"));
    if(!LoadGrid(File)) return false;
    Zone=Site; Shift=Offset;
    TintWater(Root);
    BuildMesh(World);
    UE_LOG(LogTemp,Display,TEXT("Watchfloor mapped coast %s %d x %d"),Names[Site],W,H);
    return true;
}

bool FCoastGrid::LoadGrid(const FString& File)
{
    TArray<uint8> Buffer;
    if(!FFileHelper::LoadFileToArray(Buffer,*File) || Buffer.Num()<=20 ||
        FMemory::Memcmp(Buffer.GetData(),"WFL1",4)!=0) return false;
    const uint8* Src=Buffer.GetData();
    const int32 NX=Src[4]+256*Src[5], NY=Src[6]+256*Src[7];
    FMemory::Memcpy(&Left,Src+8,4);
    FMemory::Memcpy(&Top,Src+12,4);
    FMemory::Memcpy(&Cell,Src+16,4);
    if(NX<2 || NY<2 || NX>1024 || NY>1024 || Cell<2 || Cell>100 ||
        Left < -50000 || Left>50000 || Top < -50000 || Top>50000) return false;
    Samples.SetNumUninitialized(NX*NY*5);
    if(!FCompression::UncompressMemory(NAME_Zlib,Samples.GetData(),Samples.Num(),Src+20,Buffer.Num()-20)) return false;
    W=NX; H=NY;
    return true;
}

void FCoastGrid::Decorate(FFlightWorld& World) const
{
    if(!World.Root() || (Zone!=0 && Zone!=1 && Zone!=5)) return;
    const TCHAR* Tag=Zone==0?TEXT("fiery-cross"):Zone==1?TEXT("yulin"):TEXT("yulin-west");
    const FString File=FPaths::ProjectContentDir()/TEXT("Art/Localities")/(FString(Tag)+TEXT(".wfv"));
    TArray<uint8> Source;
    if(!FFileHelper::LoadFileToArray(Source,*File) || Source.Num()<=12 || FMemory::Memcmp(Source.GetData(),"WFV1",4)) return;
    int32 Roofs,Roads;
    FMemory::Memcpy(&Roofs,Source.GetData()+4,4);
    FMemory::Memcpy(&Roads,Source.GetData()+8,4);
    if(Roofs<0 || Roofs>2150 || Roads<0 || Roads>5600) return;
    TArray<float> Values;
    Values.SetNumUninitialized(Roofs*6+Roads*5);
    if(!FCompression::UncompressMemory(NAME_Zlib,Values.GetData(),Values.Num()*4,Source.GetData()+12,Source.Num()-12)) return;
    for(float V:Values) if(!FMath::IsFinite(V) || FMath::Abs(V)>9000.) return;
    FRandomStream Dice(6422+Zone);
    auto Color=[](int RGB){return FLinearColor::FromSRGBColor(FColor(RGB>>16,(RGB>>8)&255,RGB&255));};
    const FVector By(Shift.X,Shift.Y,0);
    auto Reserved=[&](double X,double Y)
    {
        if(Zone==0) return (X>2130 && X<2248 && (FMath::Abs(Y)<69. || FMath::Abs(Y-284.)<57.)) ||
            (X>94 && X<712 && Y<167.) || (FMath::Abs(Y+210.)<42 && X<2002);
        if(Zone==1) return X>-285. && X<965. && Y<.425*X-460. && Y>.425*X-972.;
        return (X>-570. && X<27. && Y>-128. && Y<1060.) || (X>-180. && X<636. && Y< -219. && Y>-736.);
    };
    const int Palette[]={0x787c78,0x918e87,0x697b83,0x646969,0x7f8c8c,0xa49584};
    int32 Houses=0,Segments=0;
    for(int I=0;I<Roofs;++I)
    {
        const float* R=Values.GetData()+I*6;
        const double X=R[0],Y=R[1],L=R[2],D=R[3],Yaw=R[4];
        if(L<2 || D<2 || L>190 || D>140 || Reserved(X,Y)) continue;
        const double Z=Height(X+Shift.X,Y+Shift.Y);
        if(Z<-.05) continue;
        const FRotator Turn(0,Yaw,0);
        double Low=Z,High=Z;
        for(int A:{-1,1}) for(int B:{-1,1})
        {
            const auto P=By+FVector(X,Y,0)+Turn.RotateVector({.49*L*A,.49*D*B,0});
            const auto V=Height(P.X,P.Y);
            Low=FMath::Min(Low,V); High=FMath::Max(High,V);
        }
        if(Low<-.7 || High-Low>9.) continue;
        ++Houses;
        const auto Metal=Color(Palette[Dice.RandRange(0,5)])*Dice.FRandRange(.73f,1.05f);
        const auto Wall=Color(0xb8b6a9)*Dice.FRandRange(.6f,.98f);
        const double Eaves=High+(R[5]>2.?FMath::Min(38.,double(R[5])):L*D>1100?9.2:Dice.FRandRange(3.8f,7.6f));
        auto At=[&](double A,double B,double C){return By+FVector(X,Y,C)+Turn.RotateVector({A,B,0});};
        const int Bays=L*D>390. ? FMath::Clamp(int(L/8.),1,12) : 0;
        // The single radome at the road junction uses the mapped footprint,
        // separate from the bank of smaller domes and the two exercise pads.
        if(Zone==0 && FMath::Abs(X-1954.)<3. && FMath::Abs(Y-49.)<3. &&
           L>19. && L<21. && FMath::Abs(L-D)<.5)
        {
            constexpr double DomeDiameter=13.; // reef_dome.wfr, metres
            World.LoadModel(TEXT("reef_dome"),At(0,0,High),0.f,float(.95*FMath::Min(L,D)/DomeDiameter));
            // Preserve the roof detail sequence on all subsequent buildings.
            for(int B=0;B<Bays;++B) Dice.FRand();
            continue;
        }
        if(Zone==0 && X>2050 && Y>258 && L<22 && D<22)
        {
            const auto P=At(0,0,.58);
            World.Cylinder(P,.43*L,1.25,Color(0x93968b));
            World.Sphere(At(0,0,1.9),{.95*L,.95*L,.82*L},Color(0xcfcbbf));
            continue;
        }
        World.Box(At(0,0,(Eaves+Low-.8)*.5),{L*.96,D*.96,Eaves-Low+.8},Wall,Yaw);
        World.Box(At(0,0,Eaves+.35),{L+.33,D+.33,.86},Metal,Yaw);
#include "ReefRoof.inl"
        if(Bays>0)
        {
            for(int A:{-1,1})
                World.Box(At(0,A*D*.48,Eaves+1.),{L,.35,.56},Wall,Yaw);
            for(int B=0;B<Bays;++B)
            {
                const double PX=L*((B+.5)/Bays-.5);
                World.Box(At(PX,0,Eaves+.83),{.23,D,.22},Wall,Yaw);
                World.Box(At(PX,D*.481,Eaves-2.2),{L/(Bays*2.),.19,1.73},Color(0x35434b),Yaw);
                if(Dice.FRand()<.46f) World.Box(At(PX,D*.2,Eaves+1.32),{2.1,1.82,1.32},Wall,Yaw);
            }
        }
    }
#include "HainanLanes.inl"
#include "ReefEnds.inl"
    for(int I=0;I<Roads;++I)
    {
        const float* R=Values.GetData()+Roofs*6+I*5;
        const FVector A(R[0],R[1],0),B(R[2],R[3],0);
        const double Width=FMath::Clamp(double(R[4]),2.3,15.);
        const FVector Axis=B-A;
        if(Axis.Size()>775. || Axis.Size()<1.2) continue;
        const double Yaw=FMath::RadiansToDegrees(FMath::Atan2(Axis.Y,Axis.X));
        const int Steps=1+int(Axis.Size()/(Zone==0?27.:9.));
        for(int J=0;J<Steps;++J)
        {
            const FVector P=A+Axis*((J+.5)/Steps);
            // The graded west-bank approach is clear to the first bend.
            // Draw this run of the original street through the exclusion,
            // stopping short of the end hall and its raised plinth.
            const bool Approach=Zone==5 && P.X> -199. && P.X< -90. &&
                P.Y> -128. && P.Y< -42. && Width==6.;
            // The mapped perimeter lane runs outside the eastern face of
            // the second clearing. The rectangular building setback used
            // to clip the last 107 m out of this uninterrupted bend.
            const bool Perimeter=Zone==0 && Width==6. && P.X>2229. && P.X<2240. &&
                P.Y>227. && P.Y<341. && FMath::Min(A.X,B.X)>2227.;
            if(!Approach && !Perimeter && Reserved(P.X,P.Y)) continue;
            const auto M=P+By;
            const double Z=Height(M.X,M.Y);
            if(Z<-.07 || Z>95.) continue;
            ++Segments;
            const double Length=Axis.Size()/Steps+.47;
            const auto Tint=Color(Width>5.8?0x595f60:0x72756e);
            if((Zone==1 || Zone==5) && !Approach &&
                LayLane(P,Axis.GetSafeNormal(),Length,Width,Tint)) continue;
            if(Zone==0 && FMath::Abs(Z)<.001 &&
                FinishReefLane(P,Axis.GetSafeNormal(),Length,Width,Tint)) continue;
            World.Box(M+FVector(0,0,Z-.45),{Length,Width,1.06},Tint,Yaw);
            // Weathered pale slabs along the lagoon road. The original
            // roadbed stays in place under the narrow sealed margins.
            if(Zone==0 && Width==6. && P.Y>29. && P.Y<339. &&
               FMath::Abs(.9018*(P.X-1929.6)-.4321*(P.Y-28.7))<.6 && FMath::Abs(Z)<.01)
            {
                const double Span=Axis.Size()/Steps;
                const auto Slab=Color(0xa7a6a3)*float(.99+.12*FMath::PerlinNoise2D(FVector2D(P.X,P.Y)*.017));
                World.PavingMark(M+FVector(0,0,.103),Span-.17,Width-.34,Slab,Yaw,true);
            }
            if(Approach && FMath::Abs(Z)<.01)
            {
                const auto U=Axis.GetSafeNormal();
                const FVector V(-U.Y,U.X,0.);
                for(double S:{-1.,1.})
                {
                    World.Box(M+S*4.3*V+FVector(0,0,-.19),
                        {Axis.Size()/Steps+.21,2.61,.53},Color(0xa29c8b),Yaw);
                    World.PavingMark(M+S*2.69*V+FVector(0,0,.098),
                        Axis.Size()/Steps-.24,.16,Color(0xd6cea9),Yaw);
                    World.PavingMark(M+S*3.19*V+FVector(0,0,.09),
                        Axis.Size()/Steps-.12,.29,Color(0x424b48),Yaw);
                }
                World.PavingMark(M+FVector(0,0,.095),2.74,.19,Color(0xc6af79),Yaw);
            }
        }
    }
    FFieldGrove Grove;
    if(Zone==0)
    {
        // Narrow coastal scrub, broken windbreaks and shrubs lining the
        // perimeter access lane. Leave paved areas and exercise pads clear.
        for(int J=0;J<1450;++J)
        {
            const double T=Dice.FRandRange(-1.82f,2.45f);
            const double X=1993.+221.*FMath::Cos(T)+Dice.FRandRange(-8,8);
            const double Y=121.+228.*FMath::Sin(T)+Dice.FRandRange(-7,7);
            if(Reserved(X,Y) || FMath::Abs(X-2095.)<4.) continue;
            const FVector P=By+FVector(X,Y,-.11);
            if(Height(P.X,P.Y)<-.1) continue;
            const auto Scale=Dice.FRandRange(.38f,.84f);
            Grove.Plant(FFieldGrove::Brush,P,Dice.FRandRange(-180,180),Scale,Scale);
        }
        for(int J=0;J<1620;++J)
        {
            const double X=Dice.FRandRange(-935,1978);
            const double Y=Dice.FRand()<.5f?Dice.FRandRange(-321,-308):Dice.FRandRange(6,18);
            if(Reserved(X,Y)) continue;
            const FVector P=By+FVector(X,Y,-.35);
            if(Height(P.X,P.Y)<-.1) continue;
            const auto Scale=Dice.FRandRange(.25f,.79f);
            Grove.Plant(FFieldGrove::Brush,P,Dice.FRandRange(-180,180),Scale,Scale);
        }
    }
    else
    {
#include "HainanGrove.inl"
    }
    Grove.Submit(World.Root(),LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Solid.M_Solid")));
    UE_LOG(LogTemp,Display,TEXT("Watchfloor coastal detail %s, %d roofs, %d road segments"),Tag,Houses,Segments);
}

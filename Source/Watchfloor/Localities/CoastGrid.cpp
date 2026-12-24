#include "CoastGrid.h"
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
    const int32 I=FMath::RoundToInt((X-Left)/Cell);
    const int32 J=FMath::RoundToInt((Y-Top)/Cell);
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
    const double I=(X-Left)/Cell,J=(Y-Top)/Cell;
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
    // Reuse the live ocean mesh and its clock/weather instance. Only
    // pigments change. The relief of the submerged reef is illustrative.
    TInlineComponentArray<UProceduralMeshComponent*> Parts;
    Root->GetComponents(Parts);
    for(auto* Part:Parts)
    {
        auto* Mat=Part->GetMaterial(0);
        if(!Mat || !Mat->GetBaseMaterial() || Mat->GetBaseMaterial()->GetFName()!=FName(TEXT("M_Water"))) continue;
        auto* Original=Part->GetProcMeshSection(0);
        if(!Original) continue;
        FProcMeshSection Sea=*Original;
        for(auto& V:Sea.ProcVertexBuffer)
        {
            const double X=V.Position.X*.01,Y=V.Position.Y*.01;
            const int32 K=Index(X,Y);
            if(K==INDEX_NONE) continue;
            const double Depth=FMath::Max(0.,-2.-Elevation(K));
            const bool Reef=Zone==0||Zone==2||Zone==3;
            const auto Deep=FLinearColor::FromSRGBColor(Zone==4?FColor(9,32,58):FColor(13,41,66));
            const auto Edge=FLinearColor::FromSRGBColor(Reef?FColor(64,174,168):FColor(33,82,88));
            const float Shallow=1.f-FMath::SmoothStep(.5f,Reef?17.f:10.f,float(Depth));
            FLinearColor Water=FMath::Lerp(Deep,Edge,Shallow);
            if(Depth>.3) Water=FMath::Lerp(Water,Pigment(K)*1.45f,Reef?.49f:.24f);
            Water.A=.24f;
            V.Color=Water.ToFColor(false);
        }
        Part->SetProcMeshSection(0,Sea);
    }
}

void FCoastGrid::BuildMesh(AActor* Root) const
{
    FProcMeshSection Skin;
    TArray<int32> Remap;
    Remap.Init(INDEX_NONE,W*H);
    auto Point=[&](int32 K)
    {
        int32& ID=Remap[K];
        if(ID!=INDEX_NONE) return ID;
        const int32 I=K%W,J=K/W;
        const double Z=FMath::Max(-7.,Elevation(K));
        auto Slope=[&](int32 A,int32 B){ return FMath::Max(-7.,Elevation(A))-FMath::Max(-7.,Elevation(B)); };
        auto& V=Skin.ProcVertexBuffer.AddDefaulted_GetRef();
        ID=Skin.ProcVertexBuffer.Num()-1;
        V.Position=FVector(Left+I*Cell,Top+J*Cell,Z)*100.;
        V.Normal=FVector(I>0&&I<W-1 ? Slope(K-1,K+1) : 0.,
                         J>0&&J<H-1 ? Slope(K-W,K+W) : 0.,2.*Cell).GetSafeNormal();
        V.Tangent=FProcMeshTangent(FVector(V.Normal.Z,0.,-V.Normal.X).GetSafeNormal(),false);
        FLinearColor Paint=Pigment(K);
        const bool Green=Paint.G>Paint.R*1.08f && Paint.G>Paint.B;
        if(Z<=-2.) Paint=FLinearColor::FromSRGBColor(FColor(138,139,113));
        else if(Green) Paint=Paint*1.4f+FLinearColor(.007,.015,.006);
        else Paint=Paint*.96f+FLinearColor(.018,.018,.014);
        Paint.A=.87f;
        V.Color=Paint.ToFColor(false);
        V.UV0=FVector2D(Green?1.:2.,0.);
        Skin.SectionLocalBox+=V.Position;
        return ID;
    };
    for(int32 J=0;J<H-1;++J) for(int32 I=0;I<W-1;++I)
    {
        const int32 K=J*W+I;
        if(Elevation(K)<=-2. && Elevation(K+1)<=-2. &&
           Elevation(K+W)<=-2. && Elevation(K+W+1)<=-2.) continue;
        const uint32 A=Point(K), B=Point(K+1), C=Point(K+W), D=Point(K+W+1);
        Skin.ProcIndexBuffer.Append({A,D,B,A,C,D});
    }
    if(Skin.ProcIndexBuffer.IsEmpty()) return;
    auto* Part=NewObject<UProceduralMeshComponent>(Root);
    Root->AddInstanceComponent(Part);
    Part->SetupAttachment(Root->GetRootComponent());
    Part->SetMobility(EComponentMobility::Movable);
    Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Part->SetCanEverAffectNavigation(false);
    Part->SetProcMeshSection(0,Skin);
    if(auto* Mat=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Land.M_Land")))
        Part->SetMaterial(0,Mat);
    Part->RegisterComponent();
}

bool FCoastGrid::Attach(AActor* Root,int Site)
{
    if(!Root || Site<0 || Site>=5) return false;
    static const TCHAR* Names[]={TEXT("fiery-cross"),TEXT("yulin"),TEXT("scarborough"),TEXT("subi"),TEXT("batanes")};
    const FString File=FPaths::ProjectContentDir()/TEXT("Art/Localities")/(FString(Names[Site])+TEXT(".wft"));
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
    W=NX; H=NY; Zone=Site;
    TintWater(Root);
    BuildMesh(Root);
    UE_LOG(LogTemp,Display,TEXT("Watchfloor mapped coast %s %d x %d"),Names[Site],W,H);
    return true;
}

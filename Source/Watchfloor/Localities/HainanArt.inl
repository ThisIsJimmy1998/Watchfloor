// Supplement the rectangular woodland exclusion on the existing graded
// banks. The small WFH1 files come from Tools/Geography/hainan.py.
// No moving scenery and no change to either land or water registration.
void HainanWoods(const FBackdrop& W,const FCoastGrid& Coast,bool West,FFieldGrove& Grove)
{
    auto* Stage=W.World.Root();
    if(!Stage) return;
    struct FHeader { uint8 Magic[4]; int32 Left,Top; uint16 NX,NY; uint32 Count; };
    struct FStem { int16 X4,Y4; uint8 Height,Species; };
    static_assert(sizeof(FHeader)==20 && sizeof(FStem)==6);
    const FString Path=FPaths::ProjectContentDir()/TEXT("Art/Localities")/
        (West?TEXT("yulin-west.wfh"):TEXT("yulin.wfh"));
    TArray<uint8> File;
    if(!FFileHelper::LoadFileToArray(File,*Path) || File.Num()<=int32(sizeof(FHeader))) return;
    FHeader H;
    FMemory::Memcpy(&H,File.GetData(),sizeof(H));
    if(FMemory::Memcmp(H.Magic,"WFH1",4) || H.Count>15000 ||
       H.NX!=(West?1600:2304) || H.NY!=(West?2048:1728) ||
       H.Left!=(West?-480:-576) || H.Top!=(West?-896:-1472)) return;
    TArray<uint8> Data;
    const int32 Offset=H.Count*sizeof(FStem);
    const int32 Bytes=Offset+H.NX*H.NY;
    Data.SetNumUninitialized(Bytes);
    if(!FCompression::UncompressMemory(NAME_Zlib,Data.GetData(),Bytes,
        File.GetData()+sizeof(H),File.Num()-int32(sizeof(H)))) return;

    File.Empty();
    constexpr FFieldGrove::EPlant Species[]={FFieldGrove::Brush,FFieldGrove::Broadleaf,
        FFieldGrove::Laurel,FFieldGrove::Olive};
    constexpr double Tops[]={5.70,11.90,13.,11.84};
    FRandomStream Leaf(West?12923:12924);
    for(uint32 I=0;I<H.Count;++I)
    {
        FStem S;
        FMemory::Memcpy(&S,Data.GetData()+I*sizeof(S),sizeof(S));
        const double U=S.X4*.25,V=S.Y4*.25;
        if(U<H.Left || U>H.Left+H.NX || V<H.Top || V>H.Top+H.NY ||
           S.Species>=UE_ARRAY_COUNT(Species) || S.Height<12 || S.Height>155) continue;
        const double X=U+W.Shift.X,Y=V+W.Shift.Y;
        const double Z=Coast.Height(X,Y);
        if(Z<-.01) continue;
        const double Root=S.Species?.55:.29;
        const double Scale=(.1*S.Height+Root)/Tops[S.Species];
        const double Width=FMath::Clamp(.38+.64*Scale,.57,1.26)*Leaf.FRandRange(.88f,1.12f);
        Grove.Plant(Species[S.Species],{X,Y,Z-Root},Leaf.FRandRange(-180.f,180.f),
            Width,Scale,Leaf.FRandRange(.89f,1.13f));
    }

    // A single-channel, one-metre ambient shade field. The existing M_Land
    // shader multiplies only ground pigment. Keep the coordinates in tile
    // metres when the camera switches between the two surface-basin views.
    TInlineComponentArray<UProceduralMeshComponent*> Parts;
    Stage->GetComponents(Parts);
    for(auto* Part:Parts)
    {
        auto* Mat=Cast<UMaterialInstanceDynamic>(Part->GetMaterial(0));
        if(!Mat || !Mat->Parent || Mat->Parent->GetFName()!=FName(TEXT("M_Land"))) continue;
        auto* Shade=UTexture2D::CreateTransient(H.NX,H.NY,PF_G8);
        if(!Shade) return;
        auto& Mip=Shade->GetPlatformData()->Mips[0];
        FMemory::Memcpy(Mip.BulkData.Lock(LOCK_READ_WRITE),Data.GetData()+Offset,H.NX*H.NY);
        Mip.BulkData.Unlock();
        Data.Empty();
        Shade->SRGB=true;
        Shade->AddressX=TA_Clamp;
        Shade->AddressY=TA_Clamp;
        Shade->Filter=TF_Bilinear;
        Shade->UpdateResource();
        Mat->SetTextureParameterValue(TEXT("CrownShade"),Shade);
        Mat->SetVectorParameterValue(TEXT("CrownFrame"),FLinearColor(
            float(H.Left+W.Shift.X),float(H.Top+W.Shift.Y),float(H.NX),float(H.NY)));
        Mat->SetScalarParameterValue(TEXT("CrownWeight"),1.f);
        UE_LOG(LogTemp,Display,TEXT("Watchfloor Hainan woodland %u plants, shade %d x %d"),
            H.Count,int32(H.NX),int32(H.NY));
        break;
    }
}

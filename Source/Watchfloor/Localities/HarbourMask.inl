// Included after FContactLayer. The same immutable camera rows describe a
// live view and a stored exposure. Keep masks in the ordinary contact layer
// so a sensor change, departure or rewind also retires a neighbour's mask.
void HarbourNet(FContactLayer& Layer,const wf::Camera& C,const FString& ID,
                const TCHAR* Name,FVector P,double Yaw)
{
    if(C.mode!=wf::Mode::EO && C.mode!=wf::Mode::IR) return;
    auto* Root=Layer.Root.Get();
    if(!Root) return;
    const bool Optical=C.mode==wf::Mode::EO;
    const FString Tag=FString(Name)+(Optical?TEXT("/EO"):TEXT("/IR"));
    auto& Cover=Layer.Objects.FindOrAdd(ID);
    Cover.Seen=Layer.Serial;
    P.Z=-2.; // Original netSheet heights start at the waterline.
    const FTransform Transform(FRotator(0.,Yaw,0.),P*100.);
    if(Cover.Model==Tag && Cover.Body.IsValid())
    {
        if(!Cover.Body->GetRelativeTransform().Equals(Transform)) Cover.Body->SetRelativeTransform(Transform);
        return;
    }
    Cover.Release();
    Cover.Model=Tag;
    Cover.Body=WatchArt::Spawn(Root,Root->GetRootComponent(),Name,P,FRotator(0.,Yaw,0.));
    auto* Net=Cover.Body.Get();
    if(!Net) return;
    if(Optical)
    {
        // The existing lit, one-sided alpha surface reads the original
        // mottled colours and 94% coverage directly from the net vertices.
        static TWeakObjectPtr<UMaterialInterface> Fabric;
        if(!Fabric.IsValid())
        {
            Fabric=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Propeller.M_Propeller"));
            if(Fabric.IsValid()) Fabric->EnsureIsComplete();
        }
        if(Fabric.IsValid()) Net->SetMaterial(0,Fabric.Get());
    }
    else if(const auto* Base=Net->GetProcMeshSection(0))
    {
        // The IR operator sees an even, ambient-temperature sheet. Write
        // opaque depth for the thermal pass to block underlying heat. Do
        // not alter section zero, the shared optical geometry in WatchArt.
        auto Sheet=*Base;
        Sheet.bSectionVisible=true;
        for(auto& V:Sheet.ProcVertexBuffer) V.Color=FColor(122,122,122,255);
        Net->SetMeshSectionVisible(0,false);
        Net->SetProcMeshSection(1,Sheet);
        Net->SetMaterial(1,Net->GetMaterial(0));
    }
}

void BerthMasks(FContactLayer& Layer,const wf::Camera& C,const wf::J& Group,const wf::J& O,
                const FString& ID,bool First)
{
    // A distant or failed hull is not part of this view. Follow the
    // same range gate already applied in Place before adding its mask.
    const auto* Berth=Layer.Objects.Find(ID);
    if(!Berth || Berth->Seen!=Layer.Serial || !Berth->Body.IsValid()) return;
    const auto Scene=Group["scene"].s();
    if(Scene!="AMPHIB" && Scene!="SORTIE") return;
    const bool Fake=O["kind"].s()=="decoy";
    HarbourNet(Layer,C,ID+TEXT("/net"),Fake?TEXT("yulin_float_net"):TEXT("yulin_berth_net"),
               Loc(O,C.site),O["heading"].n()-Heading(C.site));
    if(First && Scene=="AMPHIB")
    {
        // eastSite(STANDS.AMPHIB.point).point(-200,-460,'lanes') and
        // heading(90,'lanes') from yulin-plan.js. Honour the scene offset
        // if this is a nearby group rather than the primary target.
        const double East=246.092622644+Group["dx"].n(),South=-293.469588483+Group["dz"].n();
        const double A=FMath::DegreesToRadians(Heading(C.site));
        const FVector At(East*FMath::Sin(A)-South*FMath::Cos(A),East*FMath::Cos(A)+South*FMath::Sin(A),0.);
        HarbourNet(Layer,C,ID+TEXT("/lanes"),TEXT("yulin_lane_net"),At,112.752142074-Heading(C.site));
    }
}

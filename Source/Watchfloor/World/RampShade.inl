// The sun already casts directional shadows. Restore the original aircraft
// sky occlusion on the optical pavement alone. Keep the eight inputs local
// to this field so a paused frame or a retired scene has no live references.
struct FRampShade
{
    struct FPlan { const TCHAR* Type; double Length,Span; };
    enum { Capacity=8 };
    FLinearColor Locations[Capacity]{},Bases[Capacity]{};
    int32 Used=0,Published=0;

    void Submit(UMaterialInstanceDynamic* Deck,const FLinearColor& At,const FLinearColor& UV)
    {
        if(!Deck || Used>=Capacity) return;
        static const FName Centres[Capacity]={TEXT("RampAt0"),TEXT("RampAt1"),TEXT("RampAt2"),TEXT("RampAt3"),
            TEXT("RampAt4"),TEXT("RampAt5"),TEXT("RampAt6"),TEXT("RampAt7")};
        static const FName Axes[Capacity]={TEXT("RampUV0"),TEXT("RampUV1"),TEXT("RampUV2"),TEXT("RampUV3"),
            TEXT("RampUV4"),TEXT("RampUV5"),TEXT("RampUV6"),TEXT("RampUV7")};
        const int32 I=Used++;
        if(I>=Published || At!=Locations[I]) {
            Locations[I]=At;
            Deck->SetVectorParameterValue(Centres[I],At);
        }
        if(I>=Published || UV!=Bases[I]) {
            Bases[I]=UV;
            Deck->SetVectorParameterValue(Axes[I],UV);
        }
    }

    void Add(UMaterialInstanceDynamic* Deck,const FString& Type,double X,double Y,double Yaw,double AGL)
    {
        if(!Deck || Used>=Capacity || !(AGL>=0. && AGL<12.) || !FMath::IsFinite(Yaw)) return;
        // Metre dimensions from blue-bases.js and aircraft-shade.js.
        static constexpr FPlan Plans[]={
            {TEXT("MQ9"),11.,20.}, {TEXT("MQ4"),14.5,39.9}, {TEXT("RQ4"),14.5,39.9},
            {TEXT("RQ170"),4.5,11.6}, {TEXT("RQ180"),14.,40.},
            {TEXT("F35"),15.7,10.7}, {TEXT("F16"),15.,10.}, {TEXT("F22"),18.9,13.6},
            {TEXT("KC130"),30.,40.}, {TEXT("E3"),46.6,44.4}, {TEXT("C17"),53.,51.8}
        };
        for(const auto& Plan:Plans) if(Type==Plan.Type)
        {
            // Local yaw zero is +X along the runway. Pack the inverse scale
            // and trigonometry once per pose instead of once per pixel.
            const double Angle=FMath::DegreesToRadians(Yaw);
            const double Spread=1./(1.+.18*AGL),Along=Spread/Plan.Length;
            const FLinearColor At(X,Y,Spread*(1.-AGL/12.),1.f);
            const FLinearColor UV(Along*FMath::Cos(Angle),Along*FMath::Sin(Angle),Plan.Length/Plan.Span,1.f);
            Submit(Deck,At,UV);
            return;
        }
    }

    void Finish(UMaterialInstanceDynamic* Deck)
    {
        // Discard stale slots on liftoff, suppression, rewind or EO exit.
        // A stationary watch requires no per-frame material writes.
        if(Deck && Published!=Used) Deck->SetScalarParameterValue(TEXT("RampCount"),float(Used));
        Published=Deck?Used:0;
        Used=0;
    }
};

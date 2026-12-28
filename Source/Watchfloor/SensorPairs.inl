// Exercise actual collector windows. Within a trio only the lens changes.
// For waves the last frame returns to the original time in a fresh watch.
if(Preview)
{
    const bool Clip=FParse::Param(FCommandLine::Get(),TEXT("WatchRipples"));
    const bool Waves=Clip || FParse::Param(FCommandLine::Get(),TEXT("WatchWakes"));
    const bool Pairs=FParse::Param(FCommandLine::Get(),TEXT("WatchPairs"));
    const bool Neighbors=FParse::Param(FCommandLine::Get(),TEXT("WatchNeighbors"));
    if(Waves || Pairs || Neighbors)
    {
        struct FCase {
            int Look,Seed,Order,Second;
            const char *Observer,*Target,*Key,*Answer;
        };
        static constexpr FCase Rows[]={
#include "PairCases.inl"
        };
        static_assert(UE_ARRAY_COUNT(Rows)==30);
        const int Index=PreviewStep-1;
        if(Index>=(Clip?72:(Waves || Neighbors)?8:3*int(UE_ARRAY_COUNT(Rows))))
        {
            UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
            return;
        }
        const auto& Row=Rows[Index/3];
        const bool Destroyer=!Clip && Index<4;
        const auto& Ship=VariantLooks[(Destroyer?58:86)-FirstVariant];
        const bool Reef=Index<4;
        const int Seed=Waves?Ship.Seed:Neighbors?(Reef?218:15):Row.Seed;
        const char* Target=Waves?Ship.Target:Neighbors?
            (Reef?(Index%2?"PIR-5":"PIR-6"):(Index%2?"PIR-6":"PIR-1")):Row.Target;
        constexpr double Offsets[]={0.,.33,.83,0.};
        const double Second=Waves?Ship.Second+(Clip?Index/24.:Offsets[Index%4]):Neighbors?(Reef?30180:30660):Row.Second;
        using Mode=wf::Mode;
        const Mode Lens=Waves?(Destroyer?Mode::SAR:Mode::EO):Neighbors?(Index<2?Mode::EO:Mode::SAR):
            (Index%3==0?Mode::EO:Index%3==1?Mode::IR:Mode::SAR);
        const bool Follow=Clip && Index>0;
        if(PreviewFrame==1)
        {
            if(Follow)
            {
                Advance(Second);
                Game.refreshView();
            }
            else if(Waves || (Neighbors?Index%4==0:Index%3==0))
            {
                Game.observing=false; Landscape.Clear(); Scene=-1;
                ReviewSeed=Seed; Heavy=Seed!=42; Start(false); Rate=0;
                if(!Require(Started && Game.seed==Seed && Game.now==0,TEXT("open sensor comparison"))) return;
                if(!Waves) Advance(Neighbors?(Reef?23880:0):Row.Order);
                Asset=Game.collector(Waves?Ship.Collector:Neighbors?"MQ9-3":Row.Observer);
                if(!Require(Asset>=0 && (Waves || Game.task(Asset,Game.target(Target))),TEXT("task observer"))) return;
                Advance(Second);
            }
            if(!Follow && (Waves || Neighbors || Index%3==0))
            {
                Pir=Game.target(Target);
                if(!Require(Pir>=0,TEXT("select comparison cue"))) return;
                OpenSensor(Asset); Clean=true;
            }
            const auto& Modes=Game.assets[Asset].modes;
            for(int I=0;I<int(Modes.size());++I)
                if(Modes[I]==Lens && Game.assets[Asset].mode()!=Lens) { Game.selectMode(Asset,I); break; }
            const auto C=Game.camera(Asset);
            if(!Require(C.live && C.canCapture && C.mode==Lens && C.pir==Game.target(Target),
                TEXT("comparison lens"))) return;
            NotifyUntil=0; MX=MY=-1;
        }
        // Scene acquisition resets the lens on its first draw. Steer after
        // that cut and carry the same ground aim through both mode switches.
        if(PreviewFrame==(Follow?1:3))
        {
            const auto C=Game.camera(Asset);
            if(Waves || Neighbors || Index%3==0)
            {
                Locked=false;
                if(Neighbors)
                {
                    if(Index>=6)
                    {
                        // Steer to the same broad view from opposite basins.
                        // Keep both just west of the survey handoff.
                        Game.panX=Index==6?.505*13837.5814343:-.495*13836.1512111;
                        Game.panZ=Index==6?.505*1996.5666838:-.495*2006.4541201;
                        Game.fieldWidth=25000.;
                    }
                    else
                    {
                        Game.panX=Index%2?0.:(Reef?9017.5480443:13837.5814343);
                        Game.panZ=Index%2?0.:(Reef?3000.5422811:1996.5666838);
                        Game.fieldWidth=2400.;
                    }
                }
                else
                {
                    if(!Require(C.count>0,TEXT("comparison subject"))) return;
                    double Nearest=DBL_MAX;
                    for(int I=0;I<C.count;++I)
                    {
                        const auto O=C.data["objects"][I];
                        const double X=O["x"].n(), Z=O["z"].n();
                        if(Waves?I!=Ship.Index:X*X+Z*Z>=Nearest) continue;
                        Nearest=X*X+Z*Z;
                        const double A=FMath::DegreesToRadians(O["heading"].n());
                        Game.panX=X-(Waves?130.*sin(A):0.);
                        Game.panZ=Z+(Waves?130.*cos(A):0.);
                    }
                    Game.fieldWidth=Waves?(Destroyer?720.:400.):C.data["extent"].n();
                }
                Zoom=float(C.data["extent"].n()/Game.fieldWidth);
                Game.refresh();
            }
        }
        // Match the 64-frame blue-noise mask as well as temporal AA.
        if(PreviewFrame==(Follow?8:Waves?64:24))
        {
            const auto C=Game.camera(Asset);
            if(!Require(C.live && C.canCapture && C.mode==Lens && C.pir==Game.target(Target) &&
                FMath::Abs(Game.now-Second)<.001 && Scene==C.site+3 && Population==C.count && FrameAge>=4 &&
                (Neighbors || (Waves?C.data["objects"][Ship.Index]["kind"].s()==Ship.Kind:
                    C.key==Row.Key && C.variant==Row.Answer)),TEXT("settled sensor comparison"))) return;
            const auto Data=wf::obj({{"step",PreviewStep},{"seed",Seed},{"t",Game.now},
                {"asset",Game.assets[Asset].uid},{"pir",Game.pirs[C.pir].id},{"key",C.key},
                {"variant",C.variant},{"mode",wf::name(C.mode)},{"width",C.span},{"panX",C.data["panX"]},
                {"panZ",C.data["panZ"]},{"ccd",C.data["ccd"]},{"object",C.data["objects"][0]},
                {"objects",C.data["objects"]},{"neighbors",C.data["neighbors"]},
                {"look",Pairs?Row.Look:0},{"bearing",LookAz},{"pitch",LookEl}}).dump();
            if(!Require(FFileHelper::SaveStringToFile(Data,*(Store/FString::Printf(TEXT("QA-%02d.json"),PreviewStep)),
                FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM),TEXT("save sensor comparison"))) return;
            FScreenshotRequest::RequestScreenshot(false);
            PreviewFrame=0;
        }
        return;
    }
}

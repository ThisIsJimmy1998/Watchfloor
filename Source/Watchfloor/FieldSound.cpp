#include "CoralHUD.h"
#include "Palette.h"
#include "FieldMixer.h"
#include "Components/AudioComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/App.h"
#include "Sound/SoundWaveProcedural.h"

using namespace DeskInk;

namespace
{
void QueueFX(USoundWaveProcedural* Wave,const WatchFX::Samples& PCM)
{
    Wave->QueueAudio(reinterpret_cast<const uint8*>(PCM.data()),int32(PCM.size()*sizeof(int16)));
}
}

// A click is tied to a completed exposure, never a shutter key or an
// evidence replay. The mixer, its clock and its preferences are transient.
void ACoralHUD::SoundShutter()
{
    if(!RadioEnabled || RadioQA || Preview || !AmbientLevel || !FApp::HasFocus()) return;
    if(auto* Prior=ClickOutput.Get()) Prior->Stop();
    auto* Wave=NewObject<USoundWaveProcedural>(this);
    Wave->NumChannels=1;
    Wave->SetSampleRate(WatchFX::Hz);
    Wave->Duration=.119f;
    QueueFX(Wave,WatchFX::Shutter(AmbientLevel/100.,22883u+uint32(Game.shots.size())));
    ClickOutput=UGameplayStatics::SpawnSound2D(this,Wave);
    ClickUntil=FPlatformTime::Seconds()+.23;
}

void ACoralHUD::StopFieldSound()
{
    if(auto* Component=FieldOutput.Get()) Component->Stop();
    FieldOutput.Reset();
    FieldStream.Reset();
    if(FieldMixer) FieldMixer->Reset();
    SoundSource=INDEX_NONE;
    SoundPoll=0.;
}

void ACoralHUD::UpdateFieldSound()
{
    // A silent radio diagnostic decodes its own clips, but never
    // creates an effects component, reads preferences or plays a sound.
    if(!RadioEnabled || RadioQA || Preview) return;
    const double Wall=FPlatformTime::Seconds();
    const bool Listening=Started && !Starting && !Rewinding && Game.now>=Game.highWater &&
        Page!=Screen::Brief && Page!=Screen::Menu && Page!=Screen::Shelf && Page!=Screen::Hangar &&
        Page!=Screen::End && Page!=Screen::Airfields && FApp::HasFocus();
    if(ClickOutput.IsValid() && (!Listening || Wall>=ClickUntil))
    {
        ClickOutput->Stop();
        ClickOutput.Reset();
    }
    if(!Listening || (!JetLevel && !AmbientLevel))
    {
        if(FieldStream.IsValid() || SoundPoll>0.) StopFieldSound();
        return;
    }
    const int32 Observer=Page==Screen::Feed && Asset>=0 && Asset<int(Game.assets.size()) &&
        Game.assets[Asset].field>=0?Asset:INDEX_NONE;
    const bool Playing=Rate>0 && !Rewinding;
    const bool Jump=Game.now<SoundTime || Game.now-SoundTime>Rates[Rate]*.5+.0001;
    if(SoundSource!=Observer || Jump || (!Playing && WasFlying)) StopFieldSound();
    SoundSource=Observer;
    WasFlying=Playing;
    SoundTime=Game.now;
    if(Wall>=SoundPoll)
    {
        SoundPoll=Wall+.1;
        WatchFX::Target Goal;
        Goal.Ambient=AmbientLevel/100.;
        if(Observer!=INDEX_NONE)
        {
            const auto C=Game.camera(Observer);
            const bool Field=C.field>=0;
            const bool Jets=Field && JetLevel && Playing;
            const bool Weather=AmbientLevel && C.live && C.mode!=wf::Mode::SAR && C.mode!=wf::Mode::ISAR;
            Goal.Sea=C.live && (C.key=="COMBATANTS" || C.key=="SAG" || C.key=="MILITIA" ||
                C.key=="BARRIER" || C.key=="DREDGE");
            if(Jets || Weather)
            {
                const auto Reply=Game.request(wf::obj({{"op","fieldSound"},{"asset",Game.assets[Observer].uid},
                    {"t",Game.now},{"field",Field},{"jets",Jets},{"weather",Weather},{"mode",wf::name(C.mode)},
                    {"lat",C.data["lat"].n()},{"lon",C.data["lon"].n()},{"cover",C.cloud}}));
                const auto Pass=Reply["pass"];
                Goal.Jet=Pass["level"].n()*JetLevel/100.;
                Goal.Pan=Pass["pan"].n(); Goal.Pitch=Pass["pitch"].n(1.);
                Goal.Cutoff=Pass["cutoff"].n(350.);
                Goal.Wind=Reply["wind"].n(); Goal.Rain=Reply["rain"].n();
                if(Playing && !Jump && Game.now>LastWeather && Game.now-LastWeather<1.)
                    Goal.Thunder=Reply["thunder"].n();
            }
        }
        LastWeather=Game.now;
        if(!FieldMixer && !Goal.Jet && !Goal.Ambient) return;
        if(!FieldMixer) FieldMixer=MakeShared<WatchFX::Mixer>();
        FieldMixer->Goal=Goal;
    }
    if(!FieldMixer) return;
    if(!FieldMixer->Needed())
    {
        if(FieldStream.IsValid()) StopFieldSound();
        return;
    }

    // Keep a small stereo queue. Audio timing follows the mixer, so a
    // watch jump does not accelerate the engine, wind or sea.
    auto* Stream=FieldStream.Get();
    if(!FieldOutput.IsValid() || !Stream)
    {
        Stream=NewObject<USoundWaveProcedural>(this);
        Stream->SetSampleRate(WatchFX::Hz);
        Stream->NumChannels=2;
        Stream->Duration=10000.f; // Manually stopped procedural stream.
        FieldStream=Stream;
        QueueFX(Stream,FieldMixer->Render(WatchFX::Hz/8));
        FieldOutput=UGameplayStatics::SpawnSound2D(this,Stream);
        if(!FieldOutput.IsValid()) { StopFieldSound(); SoundPoll=Wall+1.; }
    }
    else
    {
        const int32 Frames=Stream->GetAvailableAudioByteCount()/(2*int32(sizeof(int16)));
        if(Frames<WatchFX::Hz/12) QueueFX(Stream,FieldMixer->Render(WatchFX::Hz/8-Frames));
    }
}

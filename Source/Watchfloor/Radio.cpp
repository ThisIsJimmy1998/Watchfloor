#include "CoralHUD.h"
#include "Palette.h"
#include "RadioDecode.h"
#include "FeedAssignments.h"
#include "Components/AudioComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/App.h"
#include "Misc/ConfigCacheIni.h"
#include "Misc/FileHelper.h"
#include "Sound/SoundWaveProcedural.h"

using namespace DeskInk;

namespace
{
constexpr TCHAR RadioSection[]=TEXT("Watchfloor.Radio");

bool BuildSpeech(const TArray<uint8>& Bank,const wf::J& Call,WatchRadio::Samples& Out)
{
    const auto Clips=Call["parts"];
    if(Clips.count()<1 || Clips.count()>2) return false;
    std::vector<WatchRadio::Samples> Phrases;
    for(const auto& Clip:Clips.items())
    {
        const double At=Clip[0].n(-1), Size=Clip[1].n(-1);
        if(At<0 || Size<=0 || At+Size>Bank.Num()) return false;
        if(!WatchRadio::Phrase(Phrases.emplace_back(),Bank.GetData()+int32(At),int32(Size))) return false;
    }
    Out=WatchRadio::Mix(Phrases);
    return FMath::Abs(Call["duration"].n()-double(Out.size())/WatchRadio::Hz)<.001;
}
}

void ACoralHUD::BeginRadio()
{
    if(RadioQA)
    {
        RadioEnabled=true;
        RadioLevel=0;
        RadioCaptions=true;
        return;
    }
    const auto* Args=FCommandLine::Get();
    if(Preview || MenuQA || TrafficQA || TransitionQA || SensorQA || IsRunningCommandlet() ||
        FApp::IsUnattended() || FParse::Param(Args,TEXT("NoSound")) ||
        FParse::Param(Args,TEXT("RenderOffscreen"))) return;
    RadioEnabled=true;
    if(GConfig)
    {
        GConfig->GetInt(RadioSection,TEXT("Volume"),RadioLevel,GGameUserSettingsIni);
        GConfig->GetBool(RadioSection,TEXT("Captions"),RadioCaptions,GGameUserSettingsIni);
        RadioLevel=FMath::Clamp(RadioLevel,0,100);
        GConfig->GetInt(RadioSection,TEXT("Jets"),JetLevel,GGameUserSettingsIni);
        GConfig->GetInt(RadioSection,TEXT("Ambient"),AmbientLevel,GGameUserSettingsIni);
        JetLevel=FMath::Clamp(JetLevel,0,100);
        AmbientLevel=FMath::Clamp(AmbientLevel,0,100);
    }
}

void ACoralHUD::RadioOptions(float X,float Y)
{
    if(!RadioEnabled) return;
    bool Changed=false;
    const FString Volume=RadioLevel?Num(RadioLevel)+TEXT("%"):TEXT("Muted");
    if(Button(TEXT("Radio calls    /    ")+Volume,X,Y,248,36,RadioLevel?2:0))
    {
        RadioLevel=RadioLevel<25?25:RadioLevel<50?50:RadioLevel<70?70:RadioLevel<100?100:0;
        Changed=true;
    }
    if(Button(RadioCaptions?TEXT("Radio captions    /    On"):TEXT("Radio captions    /    Off"),
              X+258,Y,248,36,RadioCaptions?2:0))
    {
        RadioCaptions=!RadioCaptions;
        Changed=true;
    }
    const auto LevelButton=[&](const FString& Title,float Left,int32& Value)
    {
        const FString Level=Value?Num(Value)+TEXT("%"):TEXT("Off");
        if(Button(Title+TEXT("   /   ")+Level,Left,Y+42,248,36,Value?2:0,15))
        {
            Value=Value<25?25:Value<55?55:Value<75?75:Value<100?100:0;
            Changed=true;
        }
    };
    LevelButton(TEXT("Fighter takeoffs"),X,JetLevel);
    LevelButton(TEXT("Ambience and effects"),X+258,AmbientLevel);
    if(Changed && !RadioQA && GConfig)
    {
        GConfig->SetInt(RadioSection,TEXT("Volume"),RadioLevel,GGameUserSettingsIni);
        GConfig->SetBool(RadioSection,TEXT("Captions"),RadioCaptions,GGameUserSettingsIni);
        GConfig->SetInt(RadioSection,TEXT("Jets"),JetLevel,GGameUserSettingsIni);
        GConfig->SetInt(RadioSection,TEXT("Ambient"),AmbientLevel,GGameUserSettingsIni);
        GConfig->Flush(false,GGameUserSettingsIni);
    }
}

void ACoralHUD::SilenceRadio()
{
    if(auto* Component=RadioOutput.Get()) Component->Stop();
    RadioOutput.Reset();
    RadioUntil=RadioHide=0;
    RadioSubtitle.Reset();
}

void ACoralHUD::EndRadio()
{
    if(RadioLastAsset==INDEX_NONE) return;
    SilenceRadio();
    Game.request(wf::obj({{"op","radio"},{"stop",true}}));
    RadioLastAsset=INDEX_NONE;
    RadioPoll=0;
}

void ACoralHUD::PlayRadio(const wf::J& Call,double Wall)
{
    SilenceRadio();
    const double Duration=Call["duration"].n();
    RadioUntil=Wall+Duration;
    RadioHide=RadioUntil+.7;
    if(RadioCaptions) RadioSubtitle=Call["caption"].str();
    if((!RadioLevel && !RadioQA) || RadioFault) return;
    if(RadioBank.IsEmpty()) FFileHelper::LoadFileToArray(RadioBank,*(FPaths::ProjectContentDir()/TEXT("Rules/radio-bank.mp3")));
    WatchRadio::Samples Speech;
    if(BuildSpeech(RadioBank,Call,Speech))
    {
        auto* Wave=NewObject<USoundWaveProcedural>(this);
        Wave->SetSampleRate(WatchRadio::Hz);
        Wave->NumChannels=1;
        Wave->Duration=float(Duration);
        Wave->QueueAudio(reinterpret_cast<const uint8*>(Speech.data()),int32(Speech.size()*sizeof(int16)));
        if(RadioQA)
        {
            // Test the real queue, never attach it to an output device.
            RadioCheckedBytes=Wave->GetAvailableAudioByteCount();
            RadioFault=RadioCheckedBytes!=int32(Speech.size()*sizeof(int16));
            ++RadioChecked;
            return;
        }
        RadioOutput=UGameplayStatics::SpawnSound2D(this,Wave,RadioLevel/100.f);
        if(RadioOutput.IsValid()) return;
    }
    RadioFault=true;
    UE_LOG(LogTemp,Warning,TEXT("Watch radio unavailable. Radio captions remain available."));
}

void ACoralHUD::UpdateRadio()
{
    if(!RadioEnabled) return;
    if(!Started || Starting || Page!=Screen::Feed || Pending>=0 || Rewinding || Rate<=0 ||
        Game.now<Game.highWater || Asset<0 || Asset>=int(Game.assets.size()) ||
        Game.assets[Asset].field<0 || (!RadioLevel && !RadioCaptions) || (!RadioQA && !FApp::HasFocus()))
    {
        EndRadio();
        return;
    }

    const bool Field=Game.camera(Asset).field>=0;
    const bool Challenge=Game.state["intercept"].object();
    const double Wall=RadioQA?10.*PreviewStep:FPlatformTime::Seconds();
    if(RadioLastAsset!=Asset || Game.now<RadioTime || Game.now-RadioTime>Rates[Rate]*.5) EndRadio();
    if(!Field && !Challenge && Wall>=RadioUntil) { EndRadio(); return; }
    if(Wall>=RadioPoll || RadioRate!=Rate)
    {
        const auto Reply=Game.request(wf::obj({{"op","radio"},{"t",Game.now},{"asset",Game.assets[Asset].uid},
            {"field",Field},{"wall",Wall},{"rate",Rates[Rate]}}));
        RadioLastAsset=Asset;
        RadioPoll=Wall+.1;
        RadioRate=Rate;
        if(Reply["call"].object()) PlayRadio(Reply["call"],Wall);
        else if(!Reply["ok"].b() || Reply["stop"].b()) SilenceRadio();
    }
    RadioTime=Game.now;
    // Procedural tones do not terminate automatically on an empty PCM queue.
    if(Wall>=RadioUntil && RadioOutput.IsValid())
    {
        RadioOutput->Stop();
        RadioOutput.Reset();
    }
    if(!Clean && !Challenge && !ShowAlert() && CollectorCursor==INDEX_NONE && !SensorInfo &&
       Wall<RadioHide && !RadioSubtitle.IsEmpty())
    {
        // Keep the caption in the visible sensor area during tasking.
        const float Clear=FeedMenu.Panel==FFeedMenu::EPanel::Orders ?
            W-WatchAssignments::FLayout::PanelWidth(W)-16 : W;
        const float Span=FMath::Min(810.f,Clear-36.f);
        Fill((Clear-Span)/2,H-189,Span,40,Ink(0x06101a,.93f));
        Label(RadioSubtitle,Clear/2,H-180,18,Paper,1,1,Span-30);
    }
}

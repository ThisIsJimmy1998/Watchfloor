#include "CoralHUD.h"
#include "Components/AudioComponent.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/App.h"
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Sound/SoundWaveProcedural.h"

namespace WatchMission
{
    constexpr int SampleRate=24000, BytesPerMs=SampleRate/1000*sizeof(int16);
    static FString CallPath(const FString& File)
    {
        return FPaths::ProjectContentDir()/TEXT("Art/Call")/File;
    }
}

// Use the same text in the conference and in Watch log, even for a save
// created with the older title cards. No changes to the simulation payload.
void ACoralHUD::BriefTranscript(wf::J& Brief)
{
    if(Brief["voiced"].b()) return;
    if(!CallData.has())
    {
        FString Script;
        if(FFileHelper::LoadFileToString(Script,*WatchMission::CallPath(TEXT("script.json"))))
        {
            // The watch protocol parses a JSON object. The script is an array.
            CallData=wf::J::parse(TEXT("{\"speakers\":")+Script+TEXT("}"))["speakers"];
        }
        if(CallData.count()!=3) CallData=wf::obj();
    }
    if(CallData.count()!=3) return;
    TArray<wf::J> Rows;
    for(int I=0;I<3;++I)
    {
        const auto Clip=CallData[I];
        if(Clip["name"].str().IsEmpty() || Clip["line"].str().IsEmpty()) return;
        Rows.Add(wf::obj({{"name",Clip["name"]},{"role",Clip["role"]},{"line",Clip["line"]},
            {"label",Brief["speakers"][I]["label"]}}));
    }
    Brief.set(TEXT("speakers"),wf::array(Rows));
    Brief.set(TEXT("voiced"),true);
}

void ACoralHUD::PrepareCall()
{
    BriefVoice(-1,0,false);
    BriefTranscript(Mission.Data);
    LoadBriefFrames();
}

void ACoralHUD::ApplyBriefTiming()
{
    auto& Cue=Mission.Sequence;
    if(!Mission.Data["voiced"].b()) { Cue.VoiceFault=true; return; }
    for(int I=0;I<Cue.Count();++I)
    {
        const auto Clip=CallData[I], Schedule=Clip["times"];
        const int Duration=FMath::RoundToInt(Clip["duration"].n());
        bool Good=Duration>0 && Duration<=120000 && Schedule.count()==int(Cue.Times[I].size());
        std::vector<int> At;
        At.reserve(Cue.Times[I].size());
        for(int N=0;Good && N<Schedule.count();++N)
        {
            const int Ms=FMath::RoundToInt(Schedule[N].n(-1));
            Good=Ms>=0 && Ms<Duration && (At.empty() || Ms>=At.back());
            At.push_back(Ms);
        }
        if(Good)
        {
            Cue.Times[I]=std::move(At);
            Cue.Durations[I]=Duration;
        }
        else
        {
            Cue.VoiceFault=true;
            UE_LOG(LogTemp,Warning,TEXT("Briefing clip %d has no valid timing track. Using captions."),I);
        }
    }
}

void ACoralHUD::BriefVoice(int Index,double AgeMs,bool Playing)
{
    auto& Cue=Mission.Sequence;
    if(Index<0)
    {
        CallFrames.Reset();
        LastExpression=INDEX_NONE;
    }
    const bool Enabled=Playing && Index>=0 && !Cue.Muted && !Cue.VoiceFault &&
        (MissionQA || (!Preview && !MenuQA && !FApp::IsUnattended() && !FParse::Param(FCommandLine::Get(),TEXT("NoSound"))));
    const double Wall=FPlatformTime::Seconds();
    // A seek within the same speaker must restart from its new PCM position.
    // Normal frame jitter must never create overlapping voices.
    if(Enabled && VoiceIndex==Index && FMath::Abs((Wall-VoiceStart)*1000.-AgeMs)<120.) return;
    if(IsValid(CallAudio.Get())) CallAudio->Stop();
    CallAudio=nullptr;
    VoiceIndex=INDEX_NONE;
    Cue.QueuedBytes=0;
    if(!Enabled) return;

    const auto Fault=[&]()
    {
        Cue.Captions=true;
        Cue.VoiceFault=true;
        UE_LOG(LogTemp,Warning,TEXT("Briefing voice %d unavailable. Captions remain enabled."),Index);
    };
    using namespace WatchMission;
    TArray<uint8> PCM;
    if(!FFileHelper::LoadFileToArray(PCM,*CallPath(FString::Printf(TEXT("%d.pcm"),Index))) ||
       PCM.IsEmpty() || PCM.Num()%2 || FMath::Abs(PCM.Num()-Cue.End()*BytesPerMs)>BytesPerMs*20)
    { Fault(); return; }
    const int Offset=FMath::Max(0,FMath::FloorToInt(AgeMs*SampleRate/1000.))*int(sizeof(int16));
    const int Remaining=PCM.Num()-Offset;
    if(Remaining<=0) return;

    // Sample the actual recording in short windows for the level meter.
    if(Cue.MeterSpeaker!=Index)
    {
        Cue.Meter.clear();
        constexpr int Step=BytesPerMs*WatchMission::FSequence::WindowMs;
        for(int Start=0;Start<PCM.Num();Start+=Step)
        {
            int Peak=0;
            for(int N=Start;N<FMath::Min(Start+Step,PCM.Num());N+=2)
            {
                int16 Raw;
                FMemory::Memcpy(&Raw,PCM.GetData()+N,sizeof(Raw));
                Peak=FMath::Max(Peak,FMath::Abs(int(Raw)));
            }
            Cue.Meter.push_back(FMath::Min(1.f,FMath::Sqrt(Peak/18000.f)));
        }
        Cue.MeterSpeaker=Index;
    }
    auto* Wave=NewObject<USoundWaveProcedural>(this);
    Wave->SetSampleRate(SampleRate);
    Wave->NumChannels=1;
    Wave->Duration=float(Remaining)/(SampleRate*sizeof(int16));
    Wave->QueueAudio(PCM.GetData()+Offset,Remaining);
    Cue.QueuedBytes=Wave->GetAvailableAudioByteCount();
    if(Cue.QueuedBytes!=Remaining) { Fault(); return; }
    if(!MissionQA)
    {
        CallAudio=UGameplayStatics::SpawnSound2D(this,Wave);
        if(!IsValid(CallAudio.Get())) { Fault(); return; }
    }
    VoiceIndex=Index;
    VoiceStart=Wall-AgeMs*.001;
}

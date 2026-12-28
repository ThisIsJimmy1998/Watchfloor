#include "Rules.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"
#include "HAL/PlatformProcess.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Misc/CommandLine.h"
#include "Mac/MacSystemIncludes.h"
THIRD_PARTY_INCLUDES_START
#include <JavaScriptCore/JavaScript.h>
THIRD_PARTY_INCLUDES_END

namespace wf {
FString J::dump() const {
    FString out;
    auto writer=TJsonWriterFactory<TCHAR,TCondensedJsonPrintPolicy<TCHAR>>::Create(&out);
    if(object()) FJsonSerializer::Serialize(value->AsObject().ToSharedRef(),writer);
    else if(has() && value->Type==EJson::Array) FJsonSerializer::Serialize(value->AsArray(),writer);
    else out=TEXT("null");
    return out;
}
J J::parse(const FString& text) {
    TSharedPtr<FJsonObject> out;
    auto reader=TJsonReaderFactory<>::Create(text);
    if(!FJsonSerializer::Deserialize(reader,out) || !out) return J();
    return J(MakeShared<FJsonValueObject>(out));
}
static J error(const FString& why) {
    UE_LOG(LogTemp,Warning,TEXT("Watchfloor rules: %s"),*why);
    return obj({{"ok",false},{"why",why}});
}
struct Rules::Runtime {
    JSGlobalContextRef context=JSGlobalContextCreate(nullptr);
    JSObjectRef invoke=nullptr;
    ~Runtime(){ if(invoke) JSValueUnprotect(context,invoke); JSGlobalContextRelease(context); }
    FString string(JSValueRef v) const {
        if(!v) return {};
        JSStringRef js=JSValueToStringCopy(context,v,nullptr);
        if(!js) return {};
        TArray<ANSICHAR> buffer;
        buffer.SetNumUninitialized(JSStringGetMaximumUTF8CStringSize(js));
        JSStringGetUTF8CString(js,buffer.GetData(),buffer.Num());
        JSStringRelease(js);
        return FString(UTF8_TO_TCHAR(buffer.GetData()));
    }
    FString load() {
        FString source;
        if(!FFileHelper::LoadFileToString(source,*(FPaths::ProjectContentDir()/TEXT("Rules/watch.js"))))
            return TEXT("Cannot read the bundled watch rules.");
        source+=TEXT("\n;watchRequest;");
        JSStringRef script=JSStringCreateWithUTF8CString(TCHAR_TO_UTF8(*source));
        JSValueRef exception=nullptr;
        JSValueRef entry=JSEvaluateScript(context,script,nullptr,nullptr,1,&exception);
        JSStringRelease(script);
        if(exception || !entry) return TEXT("Watch initialization failed. ")+string(exception);
        JSObjectRef f=JSValueToObject(context,entry,&exception);
        if(exception || !f || !JSObjectIsFunction(context,f)) return TEXT("The rules entry point is missing.");
        invoke=f; JSValueProtect(context,invoke);
        return {};
    }
    J send(const FString& data) {
        if(!invoke) return error(TEXT("No exercise loaded."));
        // Client messages and saves are data. Only the cooked script above can run.
        JSStringRef text=JSStringCreateWithUTF8CString(TCHAR_TO_UTF8(*data));
        JSValueRef arg=JSValueMakeString(context,text),exception=nullptr;
        JSStringRelease(text);
        JSValueRef result=JSObjectCallAsFunction(context,invoke,nullptr,1,&arg,&exception);
        if(exception || !result) return error(TEXT("Rules exception. ")+string(exception));
        auto reply=J::parse(string(result));
        if(!reply.object()) return error(TEXT("Malformed reply from the rules engine."));
        return reply;
    }
};
Rules::Rules()=default;
Rules::~Rules()=default;
J Rules::call(const J& request) {
    return vm ? vm->send(request.dump()) : error(TEXT("No exercise loaded."));
}
J Rules::open(const FString& directory,int seed,bool heavy,const FString& resume,bool restart,int commandSeed) {
    const FString file=FPaths::ConvertRelativePathToFull(directory/TEXT("Exercise.json"));
    J saved=J::parse(resume);
    // A snapshot may be taken while reviewing old imagery. The full log and
    // picture index belong to the latest time reached, not that display time.
    const double Display=saved["time"].n(-1.);
    const double Latest=saved["high"].has()?saved["high"].n(-1.):Display;
    if(!resume.IsEmpty() && (!saved["record"].object() || saved["format"].s()!="sentry-native-1" ||
       Display<0. || Latest<Display || Latest>86400.))
        return error(TEXT("This save belongs to another game version or is incomplete."));
    // A restart must use the active world's orbit samples and a fresh
    // decision log. Never silently recompile or reuse a saved decision.
    if(restart && (!resume.IsEmpty() || worldID.IsEmpty())) return error(TEXT("Cannot restart this watch."));
    if(!restart && resume.IsEmpty()) {
        const FString program=FPaths::ConvertRelativePathToFull(
            FPlatformProperties::RequiresCookedData() ?
            // In a cooked Mac game BaseDir is a virtual UE/Binaries/Mac root.
            // Resolve the helper relative to the signed bundle's real Mach-O.
            FPaths::GetPath(FPaths::GetPath(FPlatformProcess::ExecutablePath()))/TEXT("Helpers/WatchWorld") :
            FPaths::ProjectDir()/TEXT("Binaries/Generator/WatchWorld"));
        int32 exitCode=-1;
        FString diag,out;
        const FString args=FString::Printf(TEXT("--seed %d --load %s --output \"%s\""),seed,heavy?TEXT("heavy"):TEXT("standard"),*file);
        if(!FPlatformProcess::ExecProcess(*program,*args,&exitCode,&out,&diag) || exitCode!=0) {
            UE_LOG(LogTemp,Warning,TEXT("WatchWorld %s exited %d. %s"),*program,exitCode,*diag.Left(1500));
            if(FParse::Param(FCommandLine::Get(),TEXT("WatchQA"))) {
                const FString Info=FString::Printf(TEXT("%s exited %d. %s"),*program,exitCode,*diag.Left(1500));
                FFileHelper::SaveStringToFile(Info,*(directory/TEXT("GeneratorFailure.txt")));
            }
            return error(TEXT("Could not compile the exercise. Check WatchWorld and available disk space."));
        }
    }
    FString world;
    if(!FFileHelper::LoadFileToString(world,*file)) return error(TEXT("The exercise file is unavailable."));
    auto candidate=MakeUnique<Runtime>();
    FString issue=candidate->load();
    if(!issue.IsEmpty()) return error(issue);
    // Do not parse and round-trip the 11,528 orbital samples through Unreal's
    // numeric serializer. Pass the original compiler output to JSON.parse intact.
    const auto record=saved["record"].dump();
    J state=candidate->send(FString::Printf(TEXT("{\"op\":\"open\",\"world\":%s,\"save\":%s,\"commandSeed\":%d,\"t\":%.17g}"),*world,*record,commandSeed,resume.IsEmpty()?0.:Latest));
    if(!state["ok"].b()) return error(state["why"].str(TEXT("Exercise could not be opened.")));
    auto payload=J::parse(world);
    if(!payload["id"].has() || state["pirs"].count()==0 || state["aircraft"].count()!=7 ||
       (restart && payload["id"].str()!=worldID) ||
       (saved.has() && saved["id"].str()!=payload["id"].str()))
        return error(TEXT("Exercise and record do not match."));
    vm=MoveTemp(candidate);
    worldID=payload["id"].str();
    epoch=payload["epoch"].str();
    weather=payload["weather"];
    classification=payload["meta"]["classification"].str();
    UE_LOG(LogTemp,Display,TEXT("Watchfloor exercise %s at %s, %d satellites"),*worldID,*epoch,state["satellites"].count());
    return state;
}
}

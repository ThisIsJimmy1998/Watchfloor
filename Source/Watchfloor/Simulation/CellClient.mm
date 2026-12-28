#include "CellClient.h"
#include "Async/Async.h"
#include "Async/TaskGraphInterfaces.h"
#include "Mac/MacSystemIncludes.h"
#include "CellTransport.inl"

namespace wf {
const TCHAR* CellProvider(int Provider)
{
    static const TCHAR* const Names[]={TEXT("OpenAI"),TEXT("Anthropic"),TEXT("OpenRouter")};
    return Provider>=0 && Provider<3 ? Names[Provider] : TEXT("Unknown");
}

const TCHAR* CellModel(int Provider)
{
    static const TCHAR* const Models[]={TEXT("gpt-5.4-mini"),TEXT("claude-haiku-4-5"),TEXT("openai/gpt-5.4-mini")};
    return Provider>=0 && Provider<3 ? Models[Provider] : TEXT("");
}

void RequestCell(int Provider,const FString& Model,const FString& Key,
    const FString& Prompt,const FString& Field,CellCallback Callback)
{
    @autoreleasepool {
        if(!Callback) return;
        auto Deliver = [Reply=MoveTemp(Callback)](NSString* Value,NSString* Error) {
            if(IsEngineExitRequested() || !FTaskGraphInterface::IsRunning()) return;
            AsyncTask(ENamedThreads::GameThread,[Reply,Result=FString(Value ? Value : @""),Issue=FString(Error ? Error : @"")]() {
                Reply(Issue.IsEmpty() && !Result.IsEmpty(),Result,Issue);
            });
        };
        NSString* Expected = Field.GetNSString();
        NSURLRequest* Request = cell::Build(Provider,Model.GetNSString(),Key.GetNSString(),Prompt.GetNSString(),Expected);
        if(!Request) {
            Deliver(nil,@"Check the provider, model and API key.");
            return;
        }
        cell::Start(cell::Configuration(),Request,Provider,Expected,^(NSString* Value,NSString* Error) {
            Deliver(Value,Error);
        });
    }
}
}

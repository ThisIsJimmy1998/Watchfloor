#pragma once
#include "CoreMinimal.h"

namespace wf {
using CellCallback = TFunction<void(bool,const FString&,const FString&)>;

const TCHAR* CellProvider(int Provider);
const TCHAR* CellModel(int Provider);

// Completion runs on the game thread with one validated string field or a
// short diagnostic. Request bodies, credentials and raw replies stay local
// to the transport and are never passed to the simulation or error log.
void RequestCell(int Provider,const FString& Model,const FString& Key,
    const FString& Prompt,const FString& Field,CellCallback Callback);
}

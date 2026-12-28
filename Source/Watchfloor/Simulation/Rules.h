#pragma once
#include "CoreMinimal.h"
#include "Dom/JsonObject.h"
#include "Dom/JsonValue.h"
#include <initializer_list>
#include <string>

namespace wf {
// Small, immutable handles into the original watch's JSON protocol. Missing and
// explicit null fields are common for unavailable data in the watch.
struct J {
    TSharedPtr<FJsonValue> value;
    J() : value(MakeShared<FJsonValueNull>()) {}
    J(const TSharedPtr<FJsonValue>& v) : value(v) {}
    J(const FString& s) : value(MakeShared<FJsonValueString>(s)) {}
    J(const char* s) : J(FString(UTF8_TO_TCHAR(s))) {}
    J(const std::string& s) : J(s.c_str()) {}
    J(double n) : value(MakeShared<FJsonValueNumber>(n)) {}
    J(int n) : J(double(n)) {}
    J(bool b) : value(MakeShared<FJsonValueBoolean>(b)) {}
    bool has() const { return value.IsValid() && !value->IsNull(); }
    bool object() const { return has() && value->Type==EJson::Object; }
    J operator[](const FString& key) const {
        return object() ? J(value->AsObject()->TryGetField(key)) : J();
    }
    J operator[](const char* key) const { return (*this)[FString(UTF8_TO_TCHAR(key))]; }
    J operator[](int i) const {
        return has() && value->Type==EJson::Array && value->AsArray().IsValidIndex(i) ? J(value->AsArray()[i]) : J();
    }
    int count() const { return has() && value->Type==EJson::Array ? value->AsArray().Num() : 0; }
    TArray<J> items() const {
        TArray<J> rows;
        if(count()) for(const auto& v:value->AsArray()) rows.Emplace(v);
        return rows;
    }
    FString str(const FString& fallback={}) const {
        FString text;
        return has() && value->TryGetString(text) ? text : fallback;
    }
    std::string s(const char* fallback="") const {
        const FString text=str();
        return text.IsEmpty()?std::string(fallback):std::string(TCHAR_TO_UTF8(*text));
    }
    double n(double fallback=0.) const { double x; return has() && value->TryGetNumber(x) ? x : fallback; }
    bool b() const { bool x; return has() && value->TryGetBool(x) && x; }
    // A field lookup can legitimately return an empty shared pointer.
    // Unreal requires an explicit JSON null when writing it into a container.
    TSharedPtr<FJsonValue> fieldValue() const {
        if(value.IsValid()) return value;
        return MakeShared<FJsonValueNull>();
    }
    void set(const FString& key,const J& v) { if(object()) value->AsObject()->SetField(key,v.fieldValue()); }
    FString dump() const;
    static J parse(const FString& text);
};
inline J obj(std::initializer_list<std::pair<const char*,J>> fields={}) {
    auto p=MakeShared<FJsonObject>();
    for(const auto& v:fields) p->SetField(UTF8_TO_TCHAR(v.first),v.second.fieldValue());
    return J(MakeShared<FJsonValueObject>(p));
}
inline J array(const TArray<J>& items) {
    TArray<TSharedPtr<FJsonValue>> values;
    for(const auto& v:items) values.Add(v.fieldValue());
    return J(MakeShared<FJsonValueArray>(values));
}
class Rules {
public:
    Rules();
    ~Rules();
    Rules(const Rules&)=delete;
    Rules& operator=(const Rules&)=delete;
    J open(const FString& directory,int seed,bool heavy,const FString& resume,bool restart=false,int commandSeed=0);
    J call(const J& request);
    FString worldID, epoch, classification;
    J weather; // immutable exercise weather, shared with the planning map
private:
    struct Runtime;
    TUniquePtr<Runtime> vm;
};
}

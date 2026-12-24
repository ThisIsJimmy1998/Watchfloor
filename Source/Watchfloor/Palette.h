#pragma once
#include "CoreMinimal.h"
#include "Simulation/WatchSim.h"

namespace DeskInk
{
inline FLinearColor Ink(uint32 RGB,float Alpha=1)
{
    auto V=FLinearColor::FromSRGBColor(FColor((RGB>>16)&255,(RGB>>8)&255,RGB&255));
    V.A=Alpha; return V;
}
inline const FLinearColor Navy=Ink(0x08121c), Panel=Ink(0x0f1f2d), Raised=Ink(0x182e40),
    Rule=Ink(0x2a4151), Paper=Ink(0xf3f8fc), Fog=Ink(0xa1b9cc), Teal=Ink(0x64e2ca),
    Gold=Ink(0xffbb69), Ice=Ink(0x7fc4fb), Black=Ink(0x02080d), Coral=Ink(0xf78e74);
inline FString Utf(const std::string& S) { return UTF8_TO_TCHAR(S.c_str()); }
inline FString Num(int I) { return FString::FromInt(I); }
inline FString Clock(double T) { return Utf(wf::clockText(T)); }
inline FString Hm(double T) { return Clock(T).Left(5)+TEXT("Z"); }
inline FString Zero(int I) { return FString::Printf(TEXT("%02d"),I); }
inline constexpr int Rates[]={0,1,10,50,100,1000};
}

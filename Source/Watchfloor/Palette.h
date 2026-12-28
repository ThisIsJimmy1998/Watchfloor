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
inline const FLinearColor Navy=Ink(0x06111b), Panel=Ink(0x0c1c28), Raised=Ink(0x132b3a),
    Rule=Ink(0x294352), Paper=Ink(0xebf4f7), Fog=Ink(0xa3bbc9), Teal=Ink(0x84e5ce),
    Gold=Ink(0xf4c389), Ice=Ink(0x88cff9), Black=Ink(0x02080d), Coral=Ink(0xff9e90),
    AlertRed=Ink(0xff5c61);
inline FString Utf(const std::string& S) { return UTF8_TO_TCHAR(S.c_str()); }
inline FString Num(int I) { return FString::FromInt(I); }
inline FString Clock(double T) { return Utf(wf::clockText(T)); }
inline FString Hm(double T) { return Clock(T).Left(5)+TEXT("Z"); }
inline FString Zero(int I) { return FString::Printf(TEXT("%02d"),I); }
inline constexpr int Rates[]={0,1,10,50,100,1000};
}

#pragma once
#include "CoreMinimal.h"

// Geographic tile order and local metres from Tools/Geography/compare.py.
// The Yalong grid origin is offset from the centre of its map.
namespace CoastalReview
{
    struct FStation { const TCHAR* Name; double X,Y,Span; };
    inline constexpr FStation Plans[]={
        {TEXT("Fiery Cross"),495.,-210.,5250.},
        {TEXT("Yulin"),0.,0.,8800.},
        {TEXT("Scarborough"),-5200.,-5100.,20900.},
        {TEXT("Subi Reef"),1560.,880.,8650.},
        {TEXT("Batanes"),1500.,3470.,20280.},
        {TEXT("Yalong Bay"),440.,1318.,8250.}
    };
}

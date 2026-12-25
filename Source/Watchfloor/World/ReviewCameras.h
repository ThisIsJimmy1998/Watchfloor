#pragma once
#include "CoreMinimal.h"

// Centre and full horizontal ground span in the field's local metre frame.
// The geographic bookmarks and the interactive and scripted cameras must
// agree here. Tests/survey.py compares the entries against compare.py.
namespace AirfieldReview
{
    struct FView { double X,Y,Width; };
    inline constexpr FView Plans[]={
        {1300.,0.,6600.},
        {1300.,0.,4480.},
        {1775.,-88.,6250.}
    };
    inline FVector Position(int32 Field)
    {
        const FView& V=Plans[Field];
        return {V.X,V.Y,.68*V.Width};
    }
    inline double FieldOfView(double Zoom=1.)
    {
        return FMath::RadiansToDegrees(2.*FMath::Atan(.5/(.68*Zoom)));
    }
}

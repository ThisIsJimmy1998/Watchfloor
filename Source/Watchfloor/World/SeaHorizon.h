#pragma once

#include "CoreMinimal.h"

namespace WatchHorizon
{
// In the highest free view the geometric horizon can be more than 400 km
// from the eye. The original grid stopped near 160 km and exposed a
// rectangular edge. Stretch just the outer rows. Do the two axes separately
// to keep the coastal lookup rectilinear and all cells monotone.
inline double Extend(double Axis)
{
    const double Reach=FMath::Max(FMath::Abs(Axis)-78000.,0.);
    return Axis+FMath::Sign(Axis)*Reach*(Reach/11000.);
}
}

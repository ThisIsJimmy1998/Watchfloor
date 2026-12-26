#pragma once

#include "CoreMinimal.h"

namespace WatchHorizon
{
// Both coastal terrain and water use this datum in the local view. Keep
// the central survey and the positions of every game object unchanged.
inline double Drop(double X,double Y)
{
    const double Beyond=FMath::Max(0.,FMath::Sqrt(X*X+Y*Y)-52500.);
    return Beyond*Beyond/12742000.;
}

// Retain the existing grid size. Allocate more of it to the offshore
// bands where inland slopes and sea meet again in a long oblique view.
inline double BayEdge(double Cells)
{
    const double T=FMath::Abs(Cells);
    const double A=FMath::Min(T,12.);
    const double B=FMath::Clamp(T-12.,0.,40.);
    const double C=FMath::Max(T-52.,0.);
    return FMath::Sign(Cells)*(2.5*A*A*A+1080.*B+147.*B*B+12840.*C+23200.*C*C);
}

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

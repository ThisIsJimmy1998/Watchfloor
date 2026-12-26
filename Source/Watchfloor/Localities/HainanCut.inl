// Yalong's wooded bank rises up to 40 m in a single 12 m grid cell.
// Estimate its lighting normal over two intervals, tapering back to the
// original outside the cut. Do not move any vertex or alter ground heights.
if(Zone==5 && I>=2 && I+2<W && J>=2 && J+2<H && Z>=0.)
{
    const double X=Left+I*Cell,Y=Top+J*Cell;
    const double Rim=FMath::Min(FMath::Min(X+169.,119.-X),FMath::Min(Y+123.,487.-Y));
    if(Rim>0. && V.Normal.Z<.995)
    {
        // Filter across and along the bank, keeping a sharp contact at
        // level ground and retaining the original normal near the sea.
        const double East=(Slope(K-2,K+2)*2.+Slope(K-2-W,K+2-W)+Slope(K-2+W,K+2+W))*.125;
        const double South=(Slope(K-2*W,K+2*W)*2.+Slope(K-2*W-1,K+2*W-1)+Slope(K-2*W+1,K+2*W+1))*.125;
        const FVector Bank=FVector(East,South,2.*Cell).GetSafeNormal();
        const double Weight=.71*FMath::SmoothStep(0.,31.,Rim)*
            FMath::SmoothStep(.012,.33,1.-V.Normal.Z);
        V.Normal=FMath::Lerp(V.Normal,Bank,Weight).GetSafeNormal();
    }
}

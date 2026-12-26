// Fiery Cross, the reclaimed lot and grassy drain either side of the
// diagonal lagoon road. All distances are in the original survey frame.
// These bands tint the existing terrain, including its weather response.
struct FReefFill
{
    static bool OnLot(FVector2D P)
    {
        return P.X>1812. && P.X<2110. && P.Y>31. && P.Y<300.;
    }

    static double Across(FVector2D P)
    {
        // Normal to the surveyed straight between the junction and bend.
        return .9018*(P.X-1929.6)-.4321*(P.Y-28.7);
    }

    static bool Fine(FVector2D P)
    {
        if(!OnLot(P)) return false;
        const double D=Across(P);
        return (D> -65. && D< -30.) || (D> -12. && D<24.) ||
               (D>34. && P.Y<182. && P.X<2090.);
    }

    static void Tint(FProcMeshVertex& V,FVector2D P)
    {
        if(!OnLot(P)) return;
        const double D=Across(P);
        // The survey separates the darker swale from the grass. Its 10 m
        // cells otherwise smear the narrow strips into the bare fill.
        const float Edge=FMath::SmoothStep(1812.,1842.,P.X)*(1.-FMath::SmoothStep(2081.,2110.,P.X))*
            FMath::SmoothStep(31.,48.,P.Y)*(1.-FMath::SmoothStep(256.,300.,P.Y))*
            FMath::SmoothStep(-94.,-78.,D);
        if(Edge<=0.f) return;
        const float Patch=FMath::PerlinNoise2D(P*.037);
        const float Grit=FMath::PerlinNoise2D(P*.129);
        const double Offset=D+2.8*Patch+.91*Grit;
        const float Drain=1.-FMath::SmoothStep(4.3,8.8,FMath::Abs(Offset+47.));
        const float Verge=1.-FMath::SmoothStep(1.9,4.8,FMath::Abs(Offset-6.4));
        const float Turf=FMath::Max(Drain,Verge);
        // Pale grey rubble islands break up the inland side. Compensate
        // for the warmer aggregate and green survey colour in M_Land.
        const float Inland=FMath::SmoothStep(7.,52.,Offset);
        const float Crust=Inland*FMath::SmoothStep(-.36f,.16f,Patch+.46f*Grit);
        auto Coat=FMath::Lerp(Surface(0x8c98a7),Surface(0xa093a7),Inland);
        Coat=FMath::Lerp(Coat,Surface(0xbcadcc),Crust);
        Coat=FMath::Lerp(Coat,Surface(0x23374c),Turf)*(.99f+.24f*Grit+.13f*Patch);
        const float Cover=FMath::Clamp(.29f-.17f*Inland-.07f*Crust+.16f*Turf+.19f*Grit,0.f,.68f);
        const auto Old=V.Color.ReinterpretAsLinear();
        Coat.A=Old.A;
        V.Color=FMath::Lerp(Old,Coat,.92f*Edge).ToFColor(false);
        V.UV0.Y=FMath::Lerp(V.UV0.Y,2.+Cover,double(Edge));
    }
};

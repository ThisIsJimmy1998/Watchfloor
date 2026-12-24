#pragma once

#include <cmath>

// Camera-forward depths, including non-unit off-axis rays. Kept independent
// of the RHI so the same projection can be checked against the watch's
// pointing equations in the portable test suite.
namespace WatchSensor
{
    struct FGroundRay
    {
        static constexpr double Radius = 6371008.8;
        bool Curved;
        double Height, X, Y, Z, Shell;

        FGroundRay(bool InCurved, double EyeX, double EyeY, double EyeZ,
                   double AnchorX, double AnchorZ, double Level)
            : Curved(InCurved), Height(EyeY - Level), X(EyeX - AnchorX),
              Y(Height + Radius), Z(EyeZ - AnchorZ),
              Shell(X*X + Z*Z + Height * (2.*Radius + Height))
        {}

        // A free lens is tangent to the aim point. Its origin can be far
        // behind that point and below the tangent plane, even in flight.
        // Plan and sheared survey frames use the flat map instead.
        double Metres(double DX, double DY, double DZ) const
        {
            if (!Curved) return DY < 0. && Height > 0. ? -Height / DY : 0.;
            const double Toward = -(DX*X + DY*Y + DZ*Z);
            if (Toward <= 0. || Shell <= 0.) return 0.;
            const double Delta = Toward*Toward - (DX*DX + DY*DY + DZ*DZ)*Shell;
            if (Delta < 0.) return 0.;
            return Shell / (Toward + std::sqrt(Delta));
        }
    };

    // The depth channel of a cleared capture can reconstruct to its far
    // plane. A one-centimetre clear alpha is also in front of the near clip.
    // An ocean surface can extend past the mesh pool's farthest solid.
    struct FCaptureBounds
    {
        double NearCm, FarCm, SolidLimit;
        FCaptureBounds(double ProjectionZ, double ProjectionW, double InLimit)
            : NearCm(100. * ProjectionW / (ProjectionZ - 1.) * .99999),
              FarCm(100. * ProjectionW / (ProjectionZ + 1.) * .999998),
              SolidLimit(InLimit)
        {}
        bool Visible(double Depth, bool Ocean = false) const
        {
            return Depth > 0. && Depth >= NearCm && Depth < FarCm && (Ocean || Depth < SolidLimit);
        }
    };

    // Mask samples in a free look lie on the same cloud plane that the
    // client used when sampling the weather. Camera depth is in cm.
    inline double CloudMetres(double EyeY, double RayY, double DepthCm)
    {
        if (std::abs(RayY) < 1.e-9) return 0.;
        const double T = (1700. - EyeY) / RayY;
        return T > 0. && (DepthCm == 0. || 100.*T < DepthCm) ? T : 0.;
    }
}

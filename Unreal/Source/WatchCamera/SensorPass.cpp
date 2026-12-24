#include "SensorPass.h"
#include "SensorGeometry.h"

#include "Async/ParallelFor.h"
#include "Dom/JsonObject.h"
#include "Dom/JsonValue.h"

namespace WatchSensor
{
namespace
{
    constexpr int32 CloudWidth = 96, CloudHeight = 72;

    float Unit(double X) { return float(FMath::Clamp(X, 0., 1.)); }

    struct FMask
    {
        TArray<float> Values;
        bool Load(const FJsonObject& View)
        {
            const TArray<TSharedPtr<FJsonValue>>* Array = nullptr;
            if (!View.HasField(TEXT("cloudMask"))) return true;
            if (!View.TryGetArrayField(TEXT("cloudMask"), Array) ||
                Array->Num() != CloudWidth*CloudHeight) return false;
            Values.Reserve(Array->Num());
            for (const auto& Entry : *Array)
            {
                double Byte;
                if (!Entry->TryGetNumber(Byte) || !(Byte >= 0. && Byte <= 255.)) return false;
                Values.Add(float(Byte / 255.));
            }
            return true;
        }

        float Sample(float U, float V) const
        {
            const float X = FMath::Clamp(U*CloudWidth - .5f, 0.f, float(CloudWidth-1));
            const float Y = FMath::Clamp(V*CloudHeight - .5f, 0.f, float(CloudHeight-1));
            const int32 Left = int32(X), Top = int32(Y);
            const int32 Right = FMath::Min(Left+1,CloudWidth-1);
            const auto Row = [&](int32 J)
            {
                return FMath::Lerp(Values[J*CloudWidth + Left],Values[J*CloudWidth + Right],X-Left);
            };
            return FMath::Lerp(Row(Top),Row(FMath::Min(Top+1,CloudHeight-1)),Y-Top);
        }
    };

    // A soft shoulder keeps bright cloud and white concrete distinct.
    float Expose(float X)
    {
        X = FMath::Max(0.f, X);
        X *= (X + .005f)/(X + .021f);
        if (X <= .36f) return X;
        const float Z = (X - .36f)/.64f;
        return .36f + .64f*Z / FMath::Pow(1.f + FMath::Pow(Z,1.35f),1.f/1.35f);
    }
}

bool Resolve(const FJsonObject& View, int32 Width, int32 Height, double Limit,
    const double* Camera, const double* Projection, const double* Sun, bool HasSea,
    TArray<FLinearColor>& Pixels, const TArray<FLinearColor>& Blades)
{
    // Use the submitted basis (x east, y up, z south) for the analytic
    // horizon. The capture itself has already been rotated into UE space.
    const auto V3 = [](const double* A) { return FVector(A[0], A[1], A[2]); };
    const FVector Right = V3(Camera), Up = V3(Camera+4), Forward = -V3(Camera+8);
    const FVector Eye = V3(Camera+12), Light = V3(Sun).GetSafeNormal();
    if (Projection[0] <= 0. || Projection[5] <= 0. || Width*Height != Pixels.Num()) return false;
    const FString Mode = View.GetStringField(TEXT("mode"));
    const bool Optical = Mode == TEXT("EO");
    const bool Thermal = Mode == TEXT("IR");
    const bool Radar = !Optical && !Thermal;
    FMask Mask;
    if (!Mask.Load(View)) return false;
    FString SurfaceType;
    View.TryGetStringField(TEXT("groundType"), SurfaceType);
    const bool Land = SurfaceType == TEXT("land");
    double Level = 0., Cover = 0., Clock = 0.;
    View.TryGetNumberField(Land ? TEXT("groundLevel") : TEXT("seaLevel"), Level);
    View.TryGetNumberField(TEXT("cloudCover"), Cover);
    View.TryGetNumberField(TEXT("time"), Clock);
    const float Overcast = Unit(Cover);
    const float Day = FMath::SmoothStep(-.12f,.16f,float(Light.Y));
    const float Bright = .012f + .48f*Day + .52f*Unit(Light.Y);
    const FLinearColor Horizon = FLinearColor(.55f,.68f,.8f)*Bright;
    const FLinearColor Zenith = FLinearColor(.074f,.21f,.48f)*Bright;
    const FLinearColor Veil = FMath::Lerp(Horizon,FLinearColor(.47f,.49f,.52f)*Bright,Overcast);
    const FLinearColor Deck = FLinearColor(.93f,.96f,1.f)*(Bright*(1.f-.32f*Overcast));
    const FVector Origin = Eye - Right*(Projection[12]/Projection[0]) - Up*(Projection[13]/Projection[5]);
    const float Phase = float(FMath::Fmod(Clock, 3600.));
    double Visibility = 0.;
    View.TryGetNumberField(TEXT("fog"),Visibility);
    const float Fog = Unit(Visibility);
    bool Free = false;
    View.TryGetBoolField(TEXT("free"), Free);
    const float Extinction = .000017f + .00009f*Fog + .000018f*Overcast;
    double AnchorX = 0., AnchorZ = 0.;
    if (Free && (!View.TryGetNumberField(TEXT("anchorX"), AnchorX) ||
                 !View.TryGetNumberField(TEXT("anchorZ"), AnchorZ) ||
                 !FMath::IsFinite(AnchorX) || !FMath::IsFinite(AnchorZ))) return false;
    const FGroundRay Surface(Free, Origin.X, Origin.Y, Origin.Z, AnchorX, AnchorZ, Level);
    const FVector LocalUp = Free ? FVector(Surface.X,Surface.Y,Surface.Z).GetSafeNormal() : FVector(0.,1.,0.);
    if (Projection[10] >= -1. || Projection[14] >= 0.) return false;
    const FCaptureBounds Bounds(Projection[10],Projection[14],Limit);
    constexpr int32 Block = 8;
    ParallelFor(FMath::DivideAndRoundUp(Height,Block), [&](int32 RowIndex)
    {
        const int32 End = FMath::Min(Height, (RowIndex+1)*Block);
        for (int32 Y=RowIndex*Block; Y<End; ++Y)
        {
            const float V = (Y+.5f)/Height;
            const FVector Row = Forward + Up*((1.-2.*V + Projection[9])/Projection[5]);
            for (int32 X=0; X<Width; ++X)
            {
                const float U = (X+.5f)/Width;
                const int32 I = Y*Width + X;
                FLinearColor& Sample = Pixels[I];
                const FVector Ray = Row + Right*((2.*U-1. + Projection[8])/Projection[0]);
                const FVector Direction = Ray.GetSafeNormal();
                const bool Sea = HasSea && Bounds.Visible(Sample.A, true) && Sample.R>=16.f && Sample.R<=17.f &&
                    Sample.G>=16.f && Sample.G<=17.f && Sample.B>=16.f && Sample.B<=17.f;
                float Depth = Bounds.Visible(Sample.A) ? Sample.A : 0.f;
                FLinearColor Radiance = Sample;
                if (Sea || !Depth)
                {
                    const double Range = Sea ? Sample.A*.01 : Surface.Metres(Ray.X,Ray.Y,Ray.Z);
                    const bool Ground = Range > 0.;
                    if (Ground)
                    {
                        Depth = float(100.*Range);
                        if (Land && !Sea)
                            Radiance = FLinearColor(.103f,.14f,.063f)*Bright;
                        else
                        {
                            // M_Sea packs the two wave slopes and breaking
                            // fraction above the ordinary radiance range.
                            const float SX = Sea ? Sample.R-16.5f : 0.f;
                            const float SZ = Sea ? Sample.G-16.5f : 0.f;
                            const float Foam = Sea ? Sample.B-16.f : 0.f;
                            const FVector N = FVector(-SX,1.,-SZ).GetSafeNormal();
                            const float Grazing = 1.f-Unit(-(Direction|N));
                            const float Reflection = .028f+.972f*FMath::Pow(Grazing,5.f);
                            const FVector Half = (Light-Direction).GetSafeNormal();
                            const float Glint = Day*FMath::Pow(Unit(Half|N),320.f)*(1.f-Overcast);
                            Radiance = FMath::Lerp(FLinearColor(.006f,.046f,.078f)*Bright, Veil, Reflection)
                                + FLinearColor(1.f,.9f,.7f)*(Glint*1.8f);
                            Radiance = FMath::Lerp(Radiance,Deck,Unit(Foam));
                        }
                    }
                    else
                    {
                        const float Alt = Unit(Direction | LocalUp);
                        Radiance = FMath::Lerp(Veil,Zenith,FMath::Sqrt(Alt)*(1.f-Overcast));
                        Radiance += FLinearColor(1.f,.79f,.48f) *
                            (Day*(1.f-Overcast)*FMath::Pow(Unit(Direction|Light),750.f));
                    }
                    if (!Optical)
                    {
                        const float Tone = Thermal ? (Ground ? (Land ? .44f : .23f) : .09f)
                            : (Ground ? (Land ? .17f : .028f) : .003f);
                        Radiance = FLinearColor(Tone,Tone,Tone);
                    }
                }
                if (!Blades.IsEmpty())
                {
                    const FLinearColor& Blade = Blades[I];
                    if (Blade.B > .5f && Blade.G > .006f && Bounds.Visible(Blade.A) &&
                        (Depth == 0.f || Blade.A < Depth))
                    {
                        Radiance = FMath::Lerp(Radiance,FLinearColor(Blade.R,Blade.R,Blade.R),Unit(Blade.G));
                        Depth = Blade.A;
                    }
                }
                if (Optical && Free && Depth > 0.f)
                {
                    const float Transmission = FMath::Exp(-Depth*.01f*Extinction);
                    Radiance = FMath::Lerp(Veil,Radiance,Transmission);
                }
                if (!Radar)
                {
                    float Cloud = 0.f;
                    const double T = Free ? CloudMetres(Origin.Y,Ray.Y,Depth) : 0.;
                    if (!Mask.Values.IsEmpty())
                    {
                        if (!Free || T > 0.) Cloud = Mask.Sample(U,V);
                    }
                    else if (Free && Overcast > 0.f)
                    {
                        if (T > 0. && T < 170000.)
                        {
                            const FVector P = Origin+Ray*T;
                            const FVector2D UV((P.X-Phase*6.)*.00024, P.Z*.00024);
                            const float Density = .5f + .35f*FMath::PerlinNoise2D(UV)
                                + .14f*FMath::PerlinNoise2D(UV*4.7);
                            Cloud = FMath::SmoothStep(.34f,.67f,Overcast+Density-.5f);
                        }
                    }
                    Radiance = FMath::Lerp(Radiance,Thermal ? FLinearColor(.18f,.18f,.18f) : Deck,Cloud);
                }
                if (Optical)
                    Sample = FLinearColor(Expose(Radiance.R),Expose(Radiance.G),Expose(Radiance.B),Depth);
                else
                {
                    const float Tone = Unit(.2126f*Radiance.R + .7152f*Radiance.G + .0722f*Radiance.B);
                    Sample = FLinearColor(Tone,Tone,Tone,Depth);
                }
            }
        }
    });
    return true;
}
}

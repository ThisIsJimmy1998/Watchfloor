#include "WatchGlobe.h"

#include "Async/ParallelFor.h"
#include "Dom/JsonObject.h"
#include "Dom/JsonValue.h"
#include "ImageCore.h"
#include "ImageUtils.h"
#include "Misc/Base64.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "Misc/Paths.h"

namespace WatchGlobe
{
namespace
{
    // The same registered mosaics are shared by all four planning views and
    // the independent Earth camera. Only the launcher can select their folder.
    struct FAtlas
    {
        FImage Image;
        const FColor* Texels = nullptr;
        bool Load(const FString& File)
        {
            if (!FImageUtils::LoadImage(*File, Image) || Image.SizeX < 2 || Image.SizeY < 2) return false;
            Image.ChangeFormat(ERawImageFormat::BGRA8, EGammaSpace::sRGB);
            Texels = Image.AsBGRA8().GetData();
            return true;
        }

        FLinearColor Sample(float U, float V, bool Wrap = true) const
        {
            const int32 W = Image.SizeX, H = Image.SizeY;
            const float X = U*W - .5f, Y = FMath::Clamp(V*H - .5f, 0.f, float(H - 1));
            const int32 Left = FMath::FloorToInt(X), Top = int32(Y);
            const int32 X0 = Wrap ? (Left + W) % W : FMath::Clamp(Left, 0, W - 1);
            const int32 X1 = Wrap ? (X0 + 1) % W : FMath::Clamp(Left + 1, 0, W - 1);
            const int32 Bottom = FMath::Min(Top + 1, H - 1);
            const FColor* Data = Texels;
            auto Row = [&](int32 I) {
                return FMath::Lerp(FLinearColor::FromSRGBColor(Data[I*W + X0]),
                                   FLinearColor::FromSRGBColor(Data[I*W + X1]), X - Left);
            };
            return FMath::Lerp(Row(Top), Row(Bottom), Y - Top);
        }
    };

    struct FEarth
    {
        FAtlas Day, Pacific, Night;
        bool Ready;
        FEarth()
        {
            FString Root;
            if (!FParse::Value(FCommandLine::Get(), TEXT("EarthAssets="), Root))
                Root = FPaths::ProjectDir() / TEXT("../watchfloor/web/assets");
            Ready = Day.Load(Root / TEXT("earth-day.jpg")) &&
                    Pacific.Load(Root / TEXT("earth-pacific.jpg")) &&
                    (Night.Load(Root / TEXT("earth-lights-small.jpg")) ||
                     Night.Load(Root / TEXT("earth-lights.jpg")));
            if (!Ready) UE_LOG(LogTemp, Error, TEXT("Earth imagery unavailable under %s"), *Root);
        }
    };

    // Two consecutive fields, each consisting of a global grid followed by
    // the theatre grid. Keep sizes, bounds and row order in sync with
    // frontend/src/wide-weather.js. Both are north-up, sampled at cell centres.
    struct FWeather
    {
        static constexpr int32 Columns = 256, WorldRows = 128, LocalRows = 160;
        static constexpr int32 Count = Columns * (WorldRows + LocalRows);
        TArray<uint8> A, B;
        float Blend = 0.f;

        bool Load(const FJsonObject& Data)
        {
            FString Before, After;
            double Fraction;
            if (!Data.HasField(TEXT("fieldA"))) return !Data.HasField(TEXT("fieldB"));
            if (!Data.TryGetStringField(TEXT("fieldA"), Before) ||
                !Data.TryGetStringField(TEXT("fieldB"), After) ||
                !Data.TryGetNumberField(TEXT("blend"), Fraction) ||
                !(Fraction >= 0. && Fraction <= 1.) ||
                !FBase64::Decode(Before, A) || A.Num() != Count ||
                !FBase64::Decode(After, B) || B.Num() != Count) return false;
            Blend = float(Fraction);
            return true;
        }

        float Sample(float U, float V, bool Local) const
        {
            const int32 Rows = Local ? LocalRows : WorldRows;
            const int32 Offset = Local ? WorldRows * Columns : 0;
            const float X = Columns*U - .5f, Y = FMath::Clamp(Rows*V - .5f, 0.f, float(Rows - 1));
            const int32 Left = FMath::FloorToInt(X), Top = int32(Y);
            const int32 X0 = (Left + Columns) % Columns, X1 = (X0 + 1) % Columns;
            auto Value = [&](int32 I) {return FMath::Lerp(float(A[I]), float(B[I]), Blend);};
            auto Row = [&](int32 I) {
                I = Offset + I*Columns;
                return FMath::Lerp(Value(I + X0), Value(I + X1), X - Left);
            };
            return FMath::Lerp(Row(Top), Row(FMath::Min(Top + 1, Rows - 1)), Y - Top) / 255.f;
        }

        float Density(float Lon, float Lat) const
        {
            if (A.IsEmpty()) return 0.f;
            const float Border = FMath::Min(FMath::Min(Lon - 94.f, 150.f - Lon),
                                             FMath::Min(Lat + 4.f, 36.f - Lat));
            const float Detail = FMath::SmoothStep(0.f, 3.f, Border);
            const float Global = Detail < 1.f ? Sample((Lon + 180.f)/360.f, (90.f - Lat)/180.f, false) : 0.f;
            return Detail > 0.f ? FMath::Lerp(Global, Sample((Lon - 94.f)/56.f, (36.f - Lat)/40.f, true), Detail) : Global;
        }
    };

    float Grid(float Angle, float Step)
    {
        const float Distance = FMath::Abs(Angle - Step * FMath::RoundToFloat(Angle / Step));
        return 1.f - FMath::SmoothStep(0.f, .012f * Step, Distance);
    }
}

bool Shade(const FJsonObject& View, int32 Width, int32 Height, TArray<FLinearColor>& Pixels)
{
    // CameraGameMode already validated the pose, sun and projection before
    // CaptureScene. Reconstruct positions from the depth actually rendered,
    // using the source coordinate basis to preserve geographic longitudes.
    const TSharedPtr<FJsonObject>* Globe = nullptr;
    if (!View.TryGetObjectField(TEXT("globe"), Globe) || !Globe || !Globe->IsValid()) return false;
    const auto& C = View.GetArrayField(TEXT("camera"));
    const auto& Q = View.GetArrayField(TEXT("projection"));
    const auto& S = View.GetArrayField(TEXT("sun"));
    auto AxisAt = [](const TArray<TSharedPtr<FJsonValue>>& Values, int32 I) {
        return FVector(Values[I]->AsNumber(), Values[I+1]->AsNumber(), Values[I+2]->AsNumber());
    };
    const FVector Right = AxisAt(C, 0), Up = AxisAt(C, 4), Forward = -AxisAt(C, 8);
    const FVector Eye = AxisAt(C, 12), Sun = AxisAt(S, 0).GetSafeNormal();
    const double ScaleX = Q[0]->AsNumber(), ScaleY = Q[5]->AsNumber();
    const double OffsetX = Q[8]->AsNumber(), OffsetY = Q[9]->AsNumber();
    if (ScaleX <= 0. || ScaleY <= 0. || Width * Height != Pixels.Num()) return false;

    FWeather Weather;
    if (!Weather.Load(**Globe)) return false;
    double Weight = 0.;
    (*Globe)->TryGetNumberField(TEXT("chart"), Weight);
    const float Chart = float(FMath::Clamp(Weight, 0., 1.));
    bool Forecast = false;
    (*Globe)->TryGetBoolField(TEXT("forecast"), Forecast);
    static const FEarth Earth;
    if (!Earth.Ready) return false;

    // The planning sphere has radius 100 metres. Empty pixels keep the
    // capture's background. Ignore depths outside the surface band.
    constexpr int32 Band = 12;
    ParallelFor(FMath::DivideAndRoundUp(Height, Band), [&](int32 Block) {
        const int32 End = FMath::Min(Height, (Block + 1) * Band);
        for (int32 Y = Block * Band; Y < End; ++Y)
        {
            const FVector Row = Forward + Up * ((1. - (2.*Y+1.)/Height + OffsetY)/ScaleY);
            for (int32 X = 0; X < Width; ++X)
            {
                FLinearColor& Sample = Pixels[Y*Width + X];
                const float Depth = Sample.A;
                if (!(Depth > 0.f && Depth < 180000.f)) continue;
                const FVector Ray = Row + Right * (((2.*X+1.)/Width - 1. + OffsetX)/ScaleX);
                const FVector Point = Eye + Ray * (Depth * .01);
                if (FMath::Abs(Point.SizeSquared() - 10000.) > 60.)
                {
                    Sample.A = 0.f;
                    continue;
                }
                const FVector N = Point.GetSafeNormal();
                const float Lat = float(FMath::RadiansToDegrees(FMath::Asin(N.Y)));
                const float Lon = float(FMath::RadiansToDegrees(FMath::Atan2(-N.Z, N.X)));
                const float U = (Lon+180.f)/360.f, V = (90.f-Lat)/180.f;
                FLinearColor Photo = Earth.Day.Sample(U, V);
                const float Inset = FMath::Min(FMath::Min(Lon - 100.f, 142.f - Lon), FMath::Min(Lat - 1.f, 34.f - Lat));
                if (Inset > 0.f) Photo = FMath::Lerp(Photo, Earth.Pacific.Sample((Lon-100.f)/42.f, (34.f-Lat)/33.f, false),
                    FMath::SmoothStep(0.f, 2.f, Inset));

                const float Cosine = float(N | Sun);
                const float Day = FMath::SmoothStep(-.14f, .15f, Cosine);
                const float Light = .08f + .17f*Day + .85f*FMath::Sqrt(FMath::Max(0.f, Cosine));
                const float Ocean = FMath::Max(FMath::SmoothStep(.001f, .012f, Photo.B - FMath::Max(Photo.G, Photo.R)),
                    1.f - FMath::SmoothStep(.001f, .009f, FMath::Max(Photo.R, Photo.G)));
                const FLinearColor Water(.004f, .019f, .045f);
                FLinearColor Colour = (Photo * 1.18f + Water * Ocean) * Light;
                const float Night = Day < 1.f ? Earth.Night.Sample(U, V).R * (1.f-Day) : 0.f;
                Colour += FLinearColor(.92f,.54f,.18f) * Night;
                if (Chart > 0.f)
                {
                    const float Ink = FMath::Max(Grid(Lat, 1.f), Grid(Lon, 1.f));
                    const FLinearColor Base = FMath::Lerp(FLinearColor(.09f,.135f,.115f), Water, Ocean);
                    Colour = FMath::Lerp(Colour, Base * (.68f + .32f*Day) + FLinearColor(.012f,.035f,.055f)*Ink, Chart);
                }
                const float Bank = Weather.Density(Lon, Lat);
                if (Bank > .12f)
                {
                    const float Cloud = FMath::SmoothStep(.12f,.82f,Bank);
                    const FLinearColor Deck = FLinearColor(.82f,.89f,.98f) * (.07f + .2f*Day + .66f*FMath::Max(0.f,Cosine));
                    Colour = FMath::Lerp(Colour, Deck, Cloud * (.72f - .31f*Chart));
                    if (Forecast && Bank > .55f)
                    {
                        const FLinearColor Rain = FMath::Lerp(FLinearColor(.01f,.44f,.30f), FLinearColor(.89f,.64f,.08f),
                            FMath::SmoothStep(.64f,.79f,Bank));
                        const FLinearColor Storm = FMath::Lerp(Rain, FLinearColor(.95f,.045f,.22f), FMath::SmoothStep(.78f,.93f,Bank));
                        Colour = FMath::Lerp(Colour, Storm, .56f * FMath::SmoothStep(.55f,.73f,Bank));
                    }
                }
                const float Limb = 1.f - FMath::Clamp(float(N | -Ray.GetSafeNormal()), 0.f, 1.f);
                Colour += FLinearColor(.08f,.27f,.55f) * (Limb*Limb*Limb * (.13f + .87f*Day) * (1.f-Chart));
                Colour.A = Depth;
                Sample = Colour;
            }
        }
    });
    return true;
}
}

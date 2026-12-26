#include "Sites.h"
#include "World/ReviewCoasts.h"

// A stand-alone, unscored inspection of the same meshes used in the feed.
// Do not start the generator, step the simulation or save a player watch.
void ACoralHUD::DrawAirfields(float Delta)
{
    auto& R=FieldReview;
    auto* Lens=Camera->GetCameraComponent();
    const auto Hit=[&](FKey K){ return PlayerOwner->WasInputKeyJustPressed(K); };
    const auto Held=[&](FKey K){ return PlayerOwner->IsInputKeyDown(K)?1.:0.; };
    if(Hit(EKeys::H)) R.Hide=!R.Hide;
    if(Hit(EKeys::Escape) || (!R.Hide && Button(TEXT("<   Back"),22,17,120,42)))
    {
        Landscape.Clear(); Scene=-1; FrameAge=0;
        Lens->PostProcessBlendWeight=1.f;
        Lens->bOverrideAspectRatioAxisConstraint=false;
        Page=Screen::Brief;
        Fill(0,0,W,H,Navy);
        return;
    }
    const int32 OldField=R.Field,OldView=R.View,OldCoast=R.Coast;
    const bool Switch=Hit(EKeys::C) || (!R.Hide && Button(R.Coastal?TEXT("Airfields   C"):TEXT("Coasts   C"),
        R.Coastal?W-160:744,17,136,42,2));
    if(Switch) { R.Coastal=!R.Coastal; R.View=0; }
    if(R.Coastal)
    {
        const FKey Numbers[]={EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five,EKeys::Six};
        for(int32 I=0;I<6;++I)
        {
            const double Step=(W-336.)/6.;
            const auto& Zone=CoastalReview::Plans[I];
            if(Hit(Numbers[I]) || (!R.Hide && Button(Zone.Name,160+I*Step,17,Step-6,42,R.Coast==I?2:0,16)))
                R.Coast=I;
        }
        if(Hit(EKeys::Tab)) R.Coast=(R.Coast+1)%6;
    }
    else
    {
        if(!R.Hide)
        {
            Fill(154,12,575,52,Ink(0x08121c,.94f));
            for(int32 I=0;I<3;++I)
                if(Button(Utf(Game.fields[I].name),160+188*I,17,182,42,R.Field==I?2:0))
                    R.Field=I;
            constexpr const TCHAR* Angles[]={TEXT("North up"),TEXT("Apron"),TEXT("Landscape")};
            for(int32 I=0;I<3;++I)
                if(Button(Angles[I],W-540+172*I,17,166,42,R.View==I?2:0))
                    R.View=I;
        }
        if(Hit(EKeys::One)) R.Field=0;
        if(Hit(EKeys::Two)) R.Field=1;
        if(Hit(EKeys::Three)) R.Field=2;
        if(Hit(EKeys::Tab)) R.View=(R.View+1)%3;
    }
    if(Switch || R.Coast!=OldCoast || R.Field!=OldField || R.View!=OldView || Hit(EKeys::R) ||
       (!R.Hide && Button(TEXT("Reset"),W-235,H-67,105,42)))
    {
        R.Shift=FVector2D::ZeroVector; R.Magnification=1.;
    }
    if(Hit(EKeys::MouseScrollUp) || (!R.Hide && Button(TEXT("+"),W-69,H-67,46,42)))
        R.Magnification=FMath::Min(8.,R.Magnification*1.3);
    if(Hit(EKeys::MouseScrollDown) || (!R.Hide && Button(TEXT("-"),W-122,H-67,46,42)))
        R.Magnification=FMath::Max(1.,R.Magnification/1.3);
    const auto& Coast=CoastalReview::Plans[R.Coast];
    const int32 Key=R.Coastal?3+R.Coast:R.Field;
    const int32 Site=R.Coast==5?1:R.Coast;
    const double Heading=R.Coastal?CoralSites::Heading(Site):Game.fields[R.Field].heading;
    if(Scene!=Key)
    {
        Landscape.Build(GetWorld(),R.Coastal?3+Site:R.Field);
        if(R.Coastal) CoralSites::ReviewCoast(Landscape,R.Coast);
        Scene=Key; FrameAge=0;
        Landscape.Update(35100.f,.16f,42.,129.-Heading);
        Landscape.ClearSkyForReview(true,R.View!=0);
    }
    else if(R.View!=OldView)
    {
        Landscape.ClearSkyForReview(true,R.View!=0);
    }
    Lens->PostProcessBlendWeight=0.f;
    Lens->bOverrideAspectRatioAxisConstraint=true;
    Lens->SetAspectRatioAxisConstraint(AspectRatio_MaintainXFOV);
    const auto& Plan=AirfieldReview::Plans[R.Field];
    FVector Eye=AirfieldReview::Position(R.Field);
    FRotator Look(-90.,-Heading,0.);
    double Width=Plan.Width;
    double Angle=AirfieldReview::FieldOfView(R.Magnification);
    if(R.Coastal)
    {
        // Keep the complete north-up extent on wide screens. The local
        // coordinates refer to the same world frame as CoastalViews.kml.
        Width=Coast.Span*FMath::Max(1.,double(W)/H);
        Eye={Coast.X,Coast.Y,.68*Width-2.};
    }
    else if(R.View!=0)
    {
        // A low oblique look across the apron and a wider view of the
        // transition from the field to the river or the sea.
        struct FPair { FVector Eye,Focus; };
        const FPair Points[]={
            {{2025.,-76.,74.},{2080.,-430.,3.}},
            {{416.,-37.,52.},{347.,-327.,6.}},
            {{1896.,-48.,136.},{2043.,420.,6.}},
            {{5360.,1050.,413.},{4510.,-70.,-9.}},
            {{3560.,850.,360.},{2050.,-80.,0.}},
            {{5270.,1430.,283.},{4000.,-55.,-50.}}
        };
        const auto& P=Points[R.Field+3*(R.View-1)];
        Eye=P.Eye;
        Look=(P.Focus-Eye).Rotation();
        Width=(P.Focus-Eye).Size()*1.37;
        Angle=FMath::RadiansToDegrees(2.*FMath::Atan(.685/R.Magnification));
    }
    R.Shift+=FVector2D(Held(EKeys::Right)-Held(EKeys::Left),
        Held(EKeys::Up)-Held(EKeys::Down))*(double(Delta)*Width*.39/R.Magnification);
    if(R.Shift.Size()>Width*.55) R.Shift=R.Shift.GetSafeNormal()*Width*.55;
    const FVector Right=FRotationMatrix(Look).GetUnitAxis(EAxis::Y);
    const FVector Up=FRotationMatrix(Look).GetUnitAxis(EAxis::Z);
    if(R.View==0) Eye+=Right*R.Shift.X+Up*R.Shift.Y;
    else Look=(Look.Vector()*(Width/1.37)+Right*R.Shift.X+Up*R.Shift.Y).Rotation();
    Camera->SetActorLocationAndRotation(100.*Eye,Look);
    Lens->SetFieldOfView(Angle);
    if(++FrameAge<3) { Fill(0,0,W,H,Navy); return; }
    if(R.Hide) return;

    const TCHAR* Caption[]={
        TEXT("Pampanga  /  east apron"),TEXT("Puerto Princesa  /  passenger terminal"),
        TEXT("Guam  /  south terrace"),TEXT("Pampanga  /  river and farmland"),
        TEXT("Puerto Princesa  /  reef and runway"),TEXT("Guam  /  limestone coast")
    };
    const FString Text=R.Coastal?FString::Printf(TEXT("%s   /   %.2f km across"),Coast.Name,Width*.001/R.Magnification):R.View?FString(Caption[R.Field+(R.View-1)*3]):
        FString::Printf(TEXT("North up   /   %.2f km across"),Width*.001/R.Magnification);
    Fill(22,H-73,970,54,Ink(0x08121c,.92f));
    Label(Text,40,H-57,17,Teal,1,0,398);
    Label(TEXT("Arrows   Pan      Scroll   Zoom      H   Hide      Esc   Back"),457,H-56,16,Paper);
    Label(FString::Printf(TEXT("%.1f x"),R.Magnification),W-260,H-57,17,Paper,2,2);
}

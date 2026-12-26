// A separate offscreen menu test. Leave Preview false so DrawBrief presents
// the same Airfield review button as a player sees. Queue real input events
// through the controller and supply only the cursor location for hit tests.
void ACoralHUD::RunMenuCheck()
{
    using Keys=EKeys;
    const auto Stop=[&](const TCHAR* Reason) {
        const FString Detail=FString::Printf(TEXT("Menu check failed at %d, %s"),MenuStep,Reason);
        UE_LOG(LogTemp,Error,TEXT("%s"),*Detail);
        FFileHelper::SaveStringToFile(Detail,*(Store/TEXT("Failure.txt")));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
    };
    if(Started || Starting || !Slot.IsEmpty() || Game.now!=0 || !Game.shots.empty() ||
       !Game.reports.empty() || FPaths::FileExists(Store/TEXT("Current.txt")))
    {
        Stop(TEXT("unexpected watch activity"));
        return;
    }
    MX=MY=-1;
    if(FScreenshotRequest::IsScreenshotRequested()) return;
    // Field -1 means the title screen. Offset tests check that panning has
    // moved in the expected direction before R restores the initial view.
    struct FAction
    {
        FKey Key;
        int32 Field, View;
        float X=-1, Y=-1;
        bool Hidden=false;
        double Zoom=1.;
        int32 Offset=0;
        int32 Coast=-1;
    };
    const float OpenX=W*.064f+371.f,OpenY=H*.5f+324.f;
    const FAction Actions[]={
        {Keys::Invalid,-1,0},                                      // 01 title
        {Keys::LeftMouseButton,0,0,OpenX,OpenY},                   // 02 Basa
        {Keys::MouseScrollUp,0,0,-1,-1,false,1.3},                // 03
        {Keys::Right,0,0,-1,-1,false,1.3,1},                      // 04
        {Keys::Up,0,0,-1,-1,false,1.3,2},                         // 05
        {Keys::R,0,0},                                             // 06 reset
        {Keys::Tab,0,1}, {Keys::Tab,0,2}, {Keys::Tab,0,0},         // 07–09 wrap
        {Keys::Two,1,0},                                           // 10 Bautista
        {Keys::LeftMouseButton,1,1,W-285,38},                     // 11 apron
        {Keys::LeftMouseButton,1,2,W-113,38},                     // 12 landscape
        {Keys::LeftMouseButton,1,2,W-46,H-46,false,1.3},          // 13 +
        {Keys::LeftMouseButton,1,2,W-99,H-46},                    // 14 -
        {Keys::MouseScrollUp,1,2,-1,-1,false,1.3},                // 15
        {Keys::MouseScrollDown,1,2},                               // 16
        {Keys::LeftMouseButton,1,2,W-46,H-46,false,1.3},          // 17
        {Keys::LeftMouseButton,1,2,W-183,H-46},                   // 18 reset
        {Keys::LeftMouseButton,1,0,W-457,38},                     // 19 north up
        {Keys::Three,2,0},                                         // 20 Andersen
        {Keys::Tab,2,1}, {Keys::Tab,2,2},                          // 21–22
        {Keys::H,2,2,-1,-1,true},                                 // 23 hide
        {Keys::LeftMouseButton,2,2,82,38,true},                   // 24 invisible Back
        {Keys::H,2,2},                                             // 25 show
        {Keys::LeftMouseButton,1,2,439,38},                       // 26 field button
        {Keys::One,0,2},                                           // 27 field key
        {Keys::H,0,2,-1,-1,true},                                 // 28
        {Keys::Escape,-1,0},                                       // 29 return while hidden
        {Keys::LeftMouseButton,0,0,OpenX,OpenY},                   // 30 reopen at defaults
        {Keys::LeftMouseButton,-1,0,82,38},                       // 31 Back
        {Keys::LeftMouseButton,0,0,OpenX,OpenY},                   // 32 reopen
        {Keys::C,0,0,-1,-1,false,1.,0,0},                         // 33 Fiery Cross
        {Keys::Two,0,0,-1,-1,false,1.,0,1},                       // 34 Yulin
        {Keys::Three,0,0,-1,-1,false,1.,0,2},                     // 35 Scarborough
        {Keys::Four,0,0,-1,-1,false,1.,0,3},                      // 36 Subi
        {Keys::Five,0,0,-1,-1,false,1.,0,4},                      // 37 Batanes
        {Keys::Six,0,0,-1,-1,false,1.,0,5},                       // 38 Yalong
        {Keys::Tab,0,0,-1,-1,false,1.,0,0},                       // 39 wrap
        {Keys::LeftMouseButton,0,0,W-46,H-46,false,1.3,0,0},     // 40 zoom
        {Keys::Right,0,0,-1,-1,false,1.3,1,0},                    // 41 pan
        {Keys::LeftMouseButton,0,0,W-99,H-46,false,1.,1,0},      // 42 zoom out
        {Keys::R,0,0,-1,-1,false,1.,0,0},                         // 43 reset
        {Keys::LeftMouseButton,0,0,W-260,38,false,1.,0,5},        // 44 click Yalong
        {Keys::One,0,0,-1,-1,false,1.,0,0},                       // 45 Fiery Cross
        {Keys::C,0,0},                                             // 46 back to Basa
        {Keys::Escape,-1,0}                                       // 47 title
    };
    static_assert(UE_ARRAY_COUNT(Actions)==47);
    if(++MenuFrame==1) ++MenuStep;
    if(MenuStep>int32(UE_ARRAY_COUNT(Actions)))
    {
        UE_LOG(LogTemp,Display,TEXT("Airfield menu check completed with 47 frames and no active watch"));
        UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false);
        return;
    }
    const auto& A=Actions[MenuStep-1];
    if(A.Key.IsValid())
    {
        if(MenuFrame==1) PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(A.Key,IE_Pressed,1.f));
        if(MenuFrame==2)
        {
            if(!PlayerOwner->WasInputKeyJustPressed(A.Key)) { Stop(TEXT("controller input missing")); return; }
            if(A.Key==Keys::LeftMouseButton) { MX=A.X; MY=A.Y; }
        }
        if(MenuFrame==(A.Offset?6:2))
            PlayerOwner->InputKey(FInputKeyEventArgs::CreateSimulated(A.Key,IE_Released,0.f));
    }
    if(MenuFrame<16) return;
    const auto* Lens=Camera->GetCameraComponent();
    if(A.Field<0)
    {
        if(Page!=Screen::Brief || Scene!=-1 || FrameAge!=0 || Lens->bOverrideAspectRatioAxisConstraint ||
           !FMath::IsNearlyEqual(Lens->PostProcessBlendWeight,1.f))
        { Stop(TEXT("title or lens restoration")); return; }
    }
    else
    {
        const auto& R=FieldReview;
        if(Page!=Screen::Airfields || R.Field!=A.Field || R.View!=A.View || R.Coastal!=(A.Coast>=0) ||
           (R.Coastal && R.Coast!=A.Coast) || Scene!=(R.Coastal?3+A.Coast:A.Field) ||
           FrameAge<4 || R.Hide!=A.Hidden || !Lens->bOverrideAspectRatioAxisConstraint ||
           !FMath::IsNearlyZero(Lens->PostProcessBlendWeight) ||
           !FMath::IsNearlyEqual(R.Magnification,A.Zoom,1.e-6))
        { Stop(TEXT("field, camera or controls")); return; }
        if((!A.Offset && !R.Shift.IsNearlyZero()) ||
           (A.Offset && R.Shift.X<=0.) || (A.Offset==2 && R.Shift.Y<=0.))
        { Stop(TEXT("pan or reset")); return; }
    }
    FScreenshotRequest::RequestScreenshot(false);
    MenuFrame=0;
}

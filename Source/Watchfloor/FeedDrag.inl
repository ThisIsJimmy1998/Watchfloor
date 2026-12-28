// Capture only the press that started on the picture. Once acquired, keep
// tracking across instruments until release. A control's press can never
// turn into a camera drag when the pointer leaves its button.
const bool InViewport=Inside(0,0,W,H);
const bool CanSteer=C.live && !Blocked && !C.orbitalPreview && FrameAge>=3 &&
    !FeedMenu.Open() && CollectorCursor==INDEX_NONE && Work.LiveFixID.IsEmpty() &&
    Pending<0 && !PreviewFrameHold && !Decision && InViewport;
const FVector2D Pointer(MX,MY);
const bool Surface=CanSteer && !OnPanel && !OnGimbal;
if(FeedDrag.Button.IsValid() && (!CanSteer || !PlayerOwner->IsInputKeyDown(FeedDrag.Button) ||
    FeedDrag.Width!=W || FeedDrag.Height!=H || FeedDrag.Mode!=C.mode || FeedDrag.Free!=C.freeLook))
    FeedDrag={};
if(!FeedDrag.Button.IsValid() && Surface && (Click || PlayerOwner->WasInputKeyJustPressed(EKeys::RightMouseButton)))
{
    FeedDrag.Button=Click?EKeys::LeftMouseButton:EKeys::RightMouseButton;
    FeedDrag.Last=Pointer;
    FeedDrag.Width=W; FeedDrag.Height=H; FeedDrag.Mode=C.mode; FeedDrag.Free=C.freeLook;
    Click=false;
}
double DragEast=0.,DragSouth=0.;
if(FeedDrag.Button.IsValid())
{
    const FVector2D Travel=Pointer-FeedDrag.Last;
    if(Travel.SizeSquared()>=(FeedDrag.Moving?.000001:4.))
    {
        FeedDrag.Moving=true;
        if(C.field>=0 || C.freeLook)
        {
            FollowingTraffic=Locked=false;
            Pan-=Travel.X*LookFOV/W;
            Tilt+=Travel.Y*LookFOV/W;
            if(C.field>=0) {
                Pan=FMath::UnwindDegrees(Pan);
                Tilt=FMath::Clamp(Tilt,float(-89.-C.pitch),float(36.-C.pitch));
            }
        }
        else if(C.canCapture)
        {
            // The ground under the original pointer should follow it on
            // an oblique feed as well as on a north-up image.
            auto Ground=[&](const FVector2D& P) {
                return WatchLens::GroundAt(P.X/W-.5,(P.Y-CY)/W,C.span,LookAz,LookEl,Orbital);
            };
            const auto From=Ground(FeedDrag.Last),To=Ground(Pointer);
            if(From.Valid && To.Valid) {
                Locked=false;
                DragEast=From.East-To.East;
                DragSouth=From.South-To.South;
            }
        }
        FeedDrag.Last=Pointer;
    }
}

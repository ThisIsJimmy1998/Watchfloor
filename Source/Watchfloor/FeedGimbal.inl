// Included in DrawSensor before applying the lens inputs. The same bounds
// drive hit testing and painting. DrawGimbal runs later, after PointCamera.
const bool GimbalVisible=HUD && !Decision && Work.LiveFixID.IsEmpty() && !PreviewFrameHold && C.live && !Blocked && !C.orbitalPreview && FrameAge>=3;
const bool GimbalAngles=C.field>=0 || C.freeLook;
const bool GimbalLock=!Orbital;
const float GimbalWidth=GimbalAngles?182.f:156.f;
const float GimbalHeight=GimbalAngles?384.f:GimbalLock?420.f:378.f;
const float GimbalX=W-43.f-GimbalWidth, GimbalY=.49f*H-.5f*GimbalHeight;
const float GimbalMid=.5f*GimbalWidth, GimbalZoom=GimbalAngles?133.f:GimbalMid;
const float GimbalDivider=GimbalLock?286.f:244.f;
enum { GMNone, GMPlate, GMNear, GMFar, GMUp, GMDown, GMLeft, GMRight,
       GMLock, GMPitch, GMZoom, GMYaw };
const bool GimbalOver=GimbalVisible && Inside(GimbalX,GimbalY,GimbalWidth,GimbalHeight);
const auto GimbalHit=[&]() -> int32
{
    if(!FeedInput || Pending>=0 || !GimbalOver || OnPanel) return GMNone;
    const float X=MX-GimbalX, Y=MY-GimbalY;
    if(Y>=25.f && Y<240.f)
    {
        const bool IsPitch=GimbalAngles && X<GimbalMid;
        if(Y<66.f) return IsPitch?GMUp:GMNear;
        if(Y<202.f) return IsPitch?GMPitch:GMZoom;
        return IsPitch?GMDown:GMFar;
    }
    if(Y<25.f) return GMPlate;
    if(GimbalLock && Y<GimbalDivider) return GMLock;
    if(GimbalAngles)
    {
        if(Y>=337.f) return GMYaw;
        if(X<57.f) return GMLeft;
        if(X>GimbalWidth-57.f) return GMRight;
    }
    else
    {
        if(X<GimbalMid-23.f) return GMLeft;
        if(X>GimbalMid+23.f) return GMRight;
        return Y<GimbalDivider+66.f?GMUp:GMDown;
    }
    return GMPlate;
};
const int32 GimbalHot=GimbalHit();
const bool GimbalPress=Click && GimbalHot!=GMNone;
if(GimbalPress)
{
    Click=Dragging=false;
    GimbalHeld=GimbalHot;
    GimbalRepeatAt=Elapsed+.29f;
}
else if(!FeedInput || Pending>=0 || !GimbalVisible || !PlayerOwner->IsInputKeyDown(EKeys::LeftMouseButton) || MX<0 || MY<0)
    GimbalHeld=GMNone;
const bool OnGimbal=GimbalOver || GimbalHeld!=GMNone;

// A target view adjusts ground span in metres. An airborne view adjusts
// horizontal lens angle, including the airfield lens's tangent projection.
const auto GimbalHalfTan=[](double Degrees) { return tan(FMath::DegreesToRadians(Degrees*.5)); };
const auto GimbalField=[&](double Factor) {
    return FMath::RadiansToDegrees(2.*atan(GimbalHalfTan(C.fov)/Factor));
};
const double GimbalNarrow=C.field>=0?GimbalField(16.):C.data["narrowest"].n(C.freeLook?.1:50.);
const double GimbalWide=C.field>=0?GimbalField(.75):C.data["widest"].n(C.freeLook?42.:40000.);
const bool GimbalHasRange=GimbalNarrow>0. && GimbalWide>GimbalNarrow;
const bool GimbalStep=GimbalHeld>=GMNear && GimbalHeld<=GMRight;
if(GimbalPress || GimbalHeld>=GMPitch || (GimbalStep && Elapsed>=GimbalRepeatAt))
{
    if(!GimbalPress && GimbalStep) GimbalRepeatAt=Elapsed+.09f;
    if(GimbalHeld==GMLock)
    {
        ToggleTracking();
        if(C.freeLook) C=Game.camera(Asset);
    }
    else if((GimbalHeld==GMZoom || GimbalHeld==GMNear || GimbalHeld==GMFar) && GimbalHasRange)
    {
        FollowingTraffic=false;
        const double Level=FMath::Clamp((GimbalY+174.f-MY)/98.f,0.f,1.f);
        const double Current=C.field>=0?GimbalField(Zoom):C.freeLook?C.fov:C.span;
        const double Next=GimbalHeld==GMZoom?GimbalWide*pow(GimbalNarrow/GimbalWide,Level):
            FMath::Clamp(Current*(GimbalHeld==GMNear?.75:4./3.),GimbalNarrow,GimbalWide);
        if(GimbalAngles)
            Zoom=float(GimbalHalfTan(C.fov)/GimbalHalfTan(Next));
        else
            Zoom=FMath::Clamp(float(C.data["extent"].n(1800.)/Next),.025f,128.f);
    }
    else if(GimbalHeld==GMPitch || GimbalHeld==GMYaw ||
            (GimbalHeld>=GMUp && GimbalHeld<=GMRight))
    {
        FollowingTraffic=Locked=false;
        const int DX=int(GimbalHeld==GMRight)-int(GimbalHeld==GMLeft);
        const int DY=int(GimbalHeld==GMUp)-int(GimbalHeld==GMDown);
        if(GimbalAngles)
        {
            if(GimbalHeld==GMYaw)
            {
                const float U=FMath::Clamp((MX-GimbalX-16.f)/(GimbalWidth-32.f),0.f,1.f);
                const float Base=float(C.yaw+(C.field>=0?Game.fields[C.field].heading:0.));
                Pan=FMath::FindDeltaAngleDegrees(Base,float(FMath::RoundToInt(U*359.f)));
            }
            else Pan+=DX*FMath::Max(.02f,.24f*LookFOV);
            if(GimbalHeld==GMPitch)
                Tilt=-90.f*FMath::Clamp((MY-GimbalY-76.f)/98.f,0.f,1.f)-float(C.pitch);
            else Tilt+=DY*FMath::Max(.02f,.18f*LookFOV);
            Tilt=FMath::Clamp(Tilt,float((C.freeLook?-89.5:-89.)-C.pitch),float((C.freeLook?14.:36.)-C.pitch));
        }
        else
        {
            // Keep the selected site and its shutter while nudging the aim.
            Pan+=DX*.18f*LookFOV;
            Tilt+=DY*.18f*LookFOV*H/W;
        }
    }
}

const auto DrawGimbal=[&]()
{
    if(!GimbalVisible || !C.live || FrameAge<3) return;
    const float X=GimbalX,Y=GimbalY,Mid=X+GimbalMid;
    const FLinearColor Accent=Ink(0xa1f2e8),Muted=Ink(0xc2d7df),Tick=Ink(0xc5dce7,.65f);
    Plate(X,Y,GimbalWidth,GimbalHeight,14,Ink(0x90b6c9,.36f));
    Plate(X+1,Y+1,GimbalWidth-2,GimbalHeight-2,13,Ink(0x071b29,.95f));
    auto Lit=[&](int32 Id){ return GimbalHeld==Id || GimbalHot==Id; };
    auto Arrow=[&](int32 Id,float U,float V,int DX,int DY)
    {
        const float AX=X+U,AY=Y+V;
        if(Lit(Id)) Plate(AX-21,AY-18,42,36,7,Ink(0x225061));
        const FLinearColor Tint=Lit(Id)?Accent:Paper;
        for(int Side:{-1,1})
            Stroke(AX+3*DX,AY+3*DY,AX-3*DX+Side*6*DY,AY-3*DY+Side*6*DX,Tint,1.75f);
    };
    auto Scale=[&](float U,bool IsPitch,float Level,const FString& Value)
    {
        const float AX=X+U;
        Label(IsPitch?TEXT("PITCH"):TEXT("ZOOM"),AX,Y+10,12,Muted,2,1);
        if(IsPitch) { Arrow(GMUp,U,47,0,-1); Arrow(GMDown,U,220,0,1); }
        else
        {
            for(int Id:{GMNear,GMFar})
            {
                const float AY=Y+(Id==GMNear?47:220);
                if(Lit(Id)) Plate(AX-21,AY-18,42,36,7,Ink(0x225061));
                const FLinearColor Tint=Lit(Id)?Accent:Paper;
                Stroke(AX-7,AY,AX+7,AY,Tint,1.75f);
                if(Id==GMNear) Stroke(AX,AY-7,AX,AY+7,Tint,1.75f);
            }
        }
        if(Lit(IsPitch?GMPitch:GMZoom)) Plate(AX-21,Y+68,42,114,7,Ink(0x143a4b));
        for(int I=0;I<=10;++I)
        {
            const float Half=I%5?5.5f:8.f;
            Fill(AX-Half,Y+76+9.8f*I,2*Half,1,Tick);
        }
        const float MarkY=Y+174-FMath::Clamp(Level,0.f,1.f)*98;
        Plate(AX-15,MarkY-3.5f,30,7,3,Ink(0x58e0cf,.18f));
        Fill(AX-13,MarkY-1.5f,26,3,Accent);
        Label(Value,AX,Y+183,14,Accent,2,1,GimbalAngles?77:132);
    };
    if(GimbalAngles)
    {
        Fill(Mid,Y+13,1,221,Ink(0xd1e4ef,.2f));
        Scale(49,true,1.f+LookEl/90.f,FString::Printf(TEXT("%.0f°"),double(LookEl)));
    }
    const double Across=GimbalAngles?LookFOV:C.span;
    const float Magnified=GimbalHasRange && Across>0.?
        float(log(GimbalWide/Across)/log(GimbalWide/GimbalNarrow)):0.f;
    Scale(GimbalZoom,false,Magnified,GimbalAngles?WatchLens::FieldAngle(LookFOV):WatchLens::Distance(Across));
    if(GimbalLock)
    {
        const bool Active=C.freeLook?C.headingLocked:Locked;
        const FString Title=Active?TEXT("Unlock camera"):GimbalAngles?TEXT("Lock forward"):TEXT("Lock target");
        Plate(X+9,Y+244,GimbalWidth-18,32,7,Lit(GMLock)?Paper:Active?Accent:Ink(0x6999a9));
        Plate(X+10,Y+245,GimbalWidth-20,30,6,Active?Accent:Lit(GMLock)?Ink(0x215266):Ink(0x143846));
        Label(Title,Mid,Y+251,14,Active?Navy:Paper,5,1,GimbalWidth-30);
    }
    Fill(X+9,Y+GimbalDivider,GimbalWidth-18,1,Ink(0xd1e4ef,.2f));
    if(GimbalAngles)
    {
        Arrow(GMLeft,31,316,-1,0); Arrow(GMRight,GimbalWidth-31,316,1,0);
        Label(TEXT("YAW"),Mid,Y+299,12,Muted,2,1);
        Label(WatchLens::Bearing(LookAz),Mid,Y+316,16,Accent,2,1);
        if(Lit(GMYaw)) Plate(X+7,Y+339,GimbalWidth-14,39,7,Ink(0x143a4b));
        const float Span=GimbalWidth-32;
        for(int I=0;I<=16;++I)
        {
            const float AX=X+16+I*Span/16;
            Fill(AX,Y+348,1,I%4?5:8,Tick);
            if(I%4==0) Label(FString::Chr(TEXT("NESWN")[I/4]),AX,Y+361,12,Muted,2,1);
        }
        const float Needle=X+16+FMath::Fmod(LookAz+360.f,360.f)*Span/360.f;
        Fill(Needle-1,Y+344,2,14,Accent);
    }
    else
    {
        const float V=GimbalDivider+66;
        Arrow(GMLeft,GimbalMid-49,V,-1,0); Arrow(GMRight,GimbalMid+49,V,1,0);
        Arrow(GMUp,GimbalMid,V-40,0,-1); Arrow(GMDown,GimbalMid,V+40,0,1);
    }
};

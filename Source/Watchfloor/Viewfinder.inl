// The live view is full-bleed. Only the instruments own pointer presses.
// This file is drawn after the clean evidence pass has returned.
const FLinearColor Aqua=Ink(0xa1f2e8), GlassTint=Ink(0x061520,.86f);
const auto Chip=[&](float X,float Y,const FString& Text,float Limit,FLinearColor Tint=Paper) {
    const float Width=FMath::Min(TextWidth(Text,13,2)+20.f,Limit);
    Plate(X,Y,Width,24,4,GlassTint);
    Label(Text,X+10,Y+4,13,Tint,2,0,Width-20);
    return X+Width+6;
};
const auto ShadowText=[&](const FString& Text,float X,float Y,float Size,FLinearColor Tint,int Face,int Align,float Cap) {
    Label(Text,X+1,Y+1,Size,Ink(0x02070a,.84f),Face,Align,Cap);
    Label(Text,X,Y,Size,Tint,Face,Align,Cap);
};
const auto& D=C.data;
const bool Nav=C.field>=0 || C.freeLook;
const bool CanAim=C.live && FrameAge>=3 && !Blocked;
const bool Impaired=C.canCapture && (D["dark"].b() || D["jam"].n()>0 || D["dazzle"].n()>0);
if(CanAim)
{
    // Thin viewfinder corners, clear of both the picture and shutter dock.
    for(int I:{-1,1}) for(int J:{-1,1}) {
        const float X=I<0?43:W-43,Y=J<0?111:H-145;
        const auto Edge=Ink(0xd0e5e9,.61f);
        Stroke(X,Y,X-I*23,Y,Edge,1.3f);
        Stroke(X,Y,X,Y-J*23,Edge,1.3f);
    }
    const bool Question=C.canCapture && C.pir>=0;
    if(Question) {
        const auto& P=Game.pirs[C.pir];
        Chip(43,98,Utf(P.id)+TEXT("  ·  ")+Utf(P.question),W-445);
    }
    float At=43;
    const float Row=Question?129:98;
    const auto Read=[&](const FString& Text,FLinearColor Tint=Paper) {
        if(At<W-355) At=Chip(At,Row,Text,FMath::Min(245.f,W-240-At),Tint);
    };
    const TCHAR* Band=C.mode==wf::Mode::EO?TEXT("Electro-optical"):C.mode==wf::Mode::IR?
        TEXT("Infrared"):C.mode==wf::Mode::ISAR?TEXT("Inverse SAR"):TEXT("Radar");
    Read(Utf(wf::name(C.mode))+TEXT("  ")+Band,Aqua);
    if(Nav) {
        Read(TEXT("LOOK ")+WatchLens::Bearing(LookAz));
        Read(FString::Printf(TEXT("PITCH %+.1f°"),double(LookEl)));
        Read(TEXT("LENS ")+WatchLens::FieldAngle(LookFOV));
        Read(C.field>=0?FString::Printf(TEXT("AGL %.1f m"),double(HeightAGL)):TEXT("ALT ")+WatchLens::Distance(C.height));
        Read(TEXT("HDG ")+WatchLens::Bearing(C.field>=0?Game.fields[C.field].heading+C.yaw:A.data["flight"]["heading"].n()));
        Read(FString::Printf(TEXT("SUN %.0f°"),D["solar"]["elevation"].n()));
        Read(FollowingTraffic?TEXT("TRACKING"):Locked?TEXT("LOCKED"):TEXT("FREE"),Aqua);
    } else {
        const double PreviewSample=D["previewGsd"].n(C.gsd);
        if(C.canCapture) {
            Read(FString::Printf(TEXT("GSD %.2f m"),C.gsd));
            if(PreviewSample>C.gsd) Read(FString::Printf(TEXT("PREVIEW %.2f m"),PreviewSample),Gold);
            if(D["niirs"].has()) Read(FString::Printf(TEXT("NIIRS %.1f"),D["niirs"].n()));
            Read(FString::Printf(TEXT("EL %.1f°"),D["elevation"].n()));
            Read(TEXT("AZ ")+WatchLens::Bearing(C.azimuth));
            Read(FString::Printf(TEXT("SLANT %.1f km"),D["slantKm"].n()));
            if(C.mode==wf::Mode::EO || C.mode==wf::Mode::IR)
                Read(FString::Printf(TEXT("CLOUD %.0f%%  CFLOS %.0f%%"),100.*C.cloud,100.*D["cflos"].n(1)));
        }
        Read(TEXT("VIEW ")+WatchLens::Distance(C.span));
        Read(TEXT("FOV ")+WatchLens::FieldAngle(LookFOV));
        if(Orbital) Read(TEXT("NORTH UP"),Aqua);
    }
    // North rotates around a fixed sight-line reference.
    const float AX=W-152, AY=140;
    const float Angle=FMath::DegreesToRadians(-LookAz);
    const float DX=FMath::Sin(Angle),DY=-FMath::Cos(Angle);
    Disc(AX,AY,24,GlassTint); Ring(AX,AY,24,Ink(0xd4e6eb,.64f),1);
    Label(TEXT("N"),AX+DX*15,AY+DY*15-7,12,Paper,1,1);
    for(int I=-5;I<=5;++I)
        Stroke(AX+DX*7,AY+DY*7,AX-DX*10+DY*I,AY-DY*10-DX*I,Aqua,1.3f);
    if(Button(TEXT("Hide H"),W-108,122,66,36,0,14)) { Clean=true; return; }
    DrawGimbal();
}
if(DrawFeedSelection(C)) return;
const auto Targets=FeedTargets(C);
const bool CanCycle=Targets.Num()>1 && Targets.Contains(C.pir);
if(CanCycle) {
    for(int I:{-1,1}) {
        const float X=90+I*24;
        const bool Hot=Inside(X-22,H-85,44,48);
        Plate(X-22,H-85,44,48,6,Hot?Raised:GlassTint);
        for(int J:{-1,1}) Stroke(X+4*I,H-61,X-4*I,H-61+J*8,Hot?Aqua:Paper,1.7f);
        if(Tap(X-22,H-85,44,48)) { CycleFeedTarget(I); return; }
    }
}
const float LeftText=CanCycle?150.f:43.f, TitleSpace=CX-205-LeftText;
const FString Count=Num(Targets.Num())+(Targets.Num()==1?TEXT(" TARGET IN REACH"):TEXT(" TARGETS IN REACH"));
const bool Named=C.pir>=0 && !Nav && !C.orbitalPreview;
// The playback clock already shows LIVE. Keep the PIR title or the
// standby indication when applicable, and close the gap on a live flight.
ShadowText(Count,LeftText,Named || !C.live?H-98:H-69,13,Aqua,2,0,TitleSpace);
if(Named) {
    const auto& P=Game.pirs[C.pir];
    ShadowText(Utf(P.id)+TEXT(" · ")+Utf(P.title),LeftText,H-77,28,Paper,1,0,TitleSpace);
} else if(!C.live) {
    Disc(LeftText+7,H-61,7,Gold);
    ShadowText(TEXT("Standby"),LeftText+23,H-80,31,Gold,3,0,TitleSpace-23);
}
FString Status=Utf(C.status);
if(C.field>=0) {
    const auto FieldName=Utf(Game.fields[C.field].name);
    if(!Status.Contains(FieldName)) Status=FieldName+TEXT("  ·  ")+Status;
} else if(C.freeLook) Status=TEXT("Navigation camera  ·  ")+Status;
else if(Impaired) {
    if(D["dark"].b()) Status=A.field<0?TEXT("Too dark for usable EO"):TEXT("Too dark for EO · Switch sensor");
    else Status=D["dazzle"].n()>0?TEXT("Laser dazzle"):TEXT("Radar jamming");
}
const double Delay=C.canCapture && !Historical?D["latency"].n():0.;
if(Delay>0.) Chip(43,H-179,(D["commercial"].b()?TEXT("Commercial preview · delivery in "):TEXT("PED backlog · "))+WatchLens::Delay(Delay),CX-256,Gold);
if(!Status.IsEmpty()) Chip(43,Named || !C.live?H-149:H-117,Status,CX-256,Impaired?Gold:Aqua);

const auto Round=[&](float X,bool Active,const TCHAR* Tip) {
    const bool Hot=Inside(X-29,DockY-29,58,58);
    Disc(X,DockY,28,Hot?Ink(0x225467):Active?Ink(0x30535b):GlassTint);
    Ring(X,DockY,28,Hot || Active?Aqua:Ink(0x536d78),1.4f);
    if(Hot) Chip(X-55,DockY-66,Tip,174,Aqua);
    return Tap(X-29,DockY-29,58,58);
};
const float GridX=CX-134,ResetX=CX+54,AheadX=CX+134;
if(C.live && Round(GridX,FeedGrid,TEXT("Grid   G"))) FeedGrid=!FeedGrid;
if(C.live) {
    for(int I=0;I<=3;++I) {
        Stroke(GridX-8,DockY-8+I*16.f/3,GridX+8,DockY-8+I*16.f/3,Paper,1.4f);
        Stroke(GridX-8+I*16.f/3,DockY-8,GridX-8+I*16.f/3,DockY+8,Paper,1.4f);
    }
    if(Round(ResetX,false,C.freeLook?TEXT("Return to cue   R"):TEXT("Reset   R"))) ChangeSight(true);
    for(int I=0;I<19;++I) {
        const float U=I*.272f+3.43f;
        Stroke(ResetX+8*cos(U),DockY+8*sin(U),ResetX+8*cos(U+.28f),DockY+8*sin(U+.28f),Aqua,1.6f);
    }
    Stroke(ResetX-8,DockY-9,ResetX-8,DockY-2,Aqua,1.5f);
    Stroke(ResetX-8,DockY-2,ResetX-1,DockY-2,Aqua,1.5f);
    if(C.canLookAhead || C.freeLook || C.field>=0) {
        if(Round(AheadX,C.freeLook,C.field>=0?TEXT("Look forward"):C.freeLook?TEXT("Return   V"):TEXT("Look ahead   V"))) {
            if(C.field>=0) { Pan=Tilt=0; Locked=true; FollowingTraffic=false; }
            else ChangeSight(false);
        }
        for(int I=0;I<12;++I) {
            const float U=I*UE_PI/12;
            Stroke(AheadX-6*cos(U),DockY+1-6*sin(U),AheadX-6*cos(U+.27f),DockY+1-6*sin(U+.27f),Aqua,1.5f);
        }
        Stroke(AheadX-10,DockY+1,AheadX+10,DockY+1,Aqua,1.6f);
        Stroke(AheadX-4,DockY+6,AheadX+4,DockY+6,Aqua,1.5f);
        Stroke(AheadX,DockY-8,AheadX,DockY-11,Aqua,1.5f);
    }
}
DrawShutter();
const FString Hint=Pending>=0?(D["commercial"].b()?TEXT("Ordering image"):TEXT("Exposing")):
    ShutterShown && C.canCapture?(D["commercial"].b()?TEXT("C  Order image"):TEXT("C  Take exposure")):
    C.freeLook?TEXT("R  Return to cue"):TEXT("Shutter unavailable");
if(!Inside(GridX-29,DockY-29,58,58) && !Inside(ResetX-29,DockY-29,58,58) && !Inside(AheadX-29,DockY-29,58,58))
    ShadowText(C.orbitalPreview || !C.live?Hint:TEXT("Drag to aim   ·   Scroll to zoom   ·   ")+Hint,CX,H-142,15,Paper,5,1,392);
int Photos=0;
for(const auto& Photo:Game.shots) if(Photo.asset==Asset) ++Photos;
const float PhotoX=W-281;
if(Inside(W-304,H-94,191,60)) Plate(W-304,H-94,191,60,6,Raised);
if(Tap(W-304,H-94,191,60)) { OpenImageLibrary(); return; }
for(int I:{0,4}) {
    const float X=PhotoX-I,Y=H-71+I;
    if(!I) { Stroke(X,Y,X+15,Y,Aqua,1.5f); Stroke(X+15,Y,X+15,Y+13,Aqua,1.5f); }
    Stroke(X,Y,X,Y+13,Aqua,1.5f); Stroke(X,Y+13,X+15,Y+13,Aqua,1.5f);
}
Stroke(PhotoX+3,H-62,PhotoX+7,H-66,Aqua,1.5f); Stroke(PhotoX+7,H-66,PhotoX+13,H-60,Aqua,1.5f);
Label(Num(Photos)+(Photos==1?TEXT(" exposure"):TEXT(" exposures")),W-247,H-74,16,Paper,2,0,128);
if(Button(TEXT(""),W-99,H-93,56,56)) { ReturnTo=Page; Page=Screen::Menu; SaveGame(); return; }
for(int I:{-1,0,1}) Stroke(W-77,H-65+I*4,W-65,H-65+I*4,Paper,1.5f);

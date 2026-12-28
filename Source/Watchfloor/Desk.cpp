#include "CoralHUD.h"
#include "Palette.h"
#include "Engine/Texture2D.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/KismetSystemLibrary.h"

using namespace DeskInk;

void ACoralHUD::DrawBrief()
{
    Globe.Latitude=14.5; Globe.Longitude=126; MapZoom=1;
    Globe.Origin={W*.73,H*.50}; Globe.Radius=H*.445;
    const int Width=FMath::RoundToInt(W*.54f);
    Map=Globe.Raster(Width,int(H),-1,Map);
    DrawTexture(Map,(W-Width)*S,0,Width*S,H*S,0,0,1,1);
    for(int I=0;I<42;++I) Fill(W-Width+I*4,0,4,H,Ink(0x08121c,1-I/42.f));
    const float X=W*.064f, Y=H*.50f-275;
    for(int I=0;I<3;++I)
    {
        Stroke(X,Y+I*8+10,X+18,Y+I*8,Teal,3);
        Stroke(X+18,Y+I*8,X+36,Y+I*8+10,Teal,3);
    }
    Label(TEXT("W A T C H F L O O R"),X+54,Y+2,22,Paper,3);
    Label(TEXT("OPERATIONS BRIEF     /     01"),X,Y+92,15,Teal,2);
    Label(TEXT("Coral Sentry"),X-4,Y+120,83,Paper,3);
    Label(TEXT("Western Pacific     /     24-hour watch"),X,Y+229,24,Fog,4);
    Stroke(X,Y+294,X+478,Y+294,Rule);
    const TCHAR* Steps[]={TEXT("Select a PIR and task an aircraft."),TEXT("Collect imagery from aircraft or satellites."),TEXT("Exploit the imagery. Report by LTIOV.")};
    for(int I=0;I<3;++I)
    {
        Label(Zero(I+1),X,Y+322+I*38,16,Teal,2);
        Label(Steps[I],X+49,Y+319+I*38,20,Paper);
    }
    if(Button(Heavy?TEXT("Heavy   /   08"):TEXT("Standard   /   06"),X,Y+442,171,38,Heavy?2:0,16)) Heavy=!Heavy;
    FString SeedLabel=SeedText.IsEmpty()?TEXT("Random"):SeedText;
    if(Button(TEXT("Seed    ")+SeedLabel+(SeedEdit?TEXT("   |"):TEXT("")),X+181,Y+442,203,38,SeedEdit?2:0)) SeedEdit=!SeedEdit;
    if(Button(TEXT("Random"),X+394,Y+442,94,38,3)) {SeedText.Reset();SeedEdit=false;}
    if(Button(CanLoad?TEXT("Resume watch    >"):TEXT("Begin watch    >"),X,Y+508,236,58,1,19)) Start(CanLoad);
    if(CanLoad && Button(TEXT("New Game"),X+254,Y+508,234,58)) Start(false);
    if(Button(TEXT("Load game"),X,Y+580,236,38,3)) OpenShelf();
    if(!Preview && Button(TEXT("Airfield review"),X+254,Y+580,234,38,3))
    {
        SeedEdit=false;
        FieldReview=FFieldReview{};
        Page=Screen::Airfields;
    }
    if(Button(Cells.Online?TEXT("Red & White    /    Connected"):TEXT("Red & White    /    Agent settings"),X,Y+631,488,41,Cells.Online?2:0,16))
        OpenCells();
    Label(TEXT("FICTIONAL EXERCISE     /     ALL TIMES UTC"),X,H-58,14,Fog,2);
    Label(TEXT("D1     0000Z"),W-X,H-58,14,Teal,2,2);
    for(int I=0;I<3;++I)
    {
        auto P=Globe.Project(Game.fields[I].loc.lat,Game.fields[I].loc.lon);
        Ring(P.X,P.Y,7,Gold,1.5); Fill(P.X-2,P.Y-2,4,4,Gold);
    }
}

void ACoralHUD::Header()
{
    Fill(0,0,W,76,Navy);
    Fill(0,75,W,1,Rule);
    for(int I=0;I<3;++I)
    {
        Stroke(30,33+I*7,44,25+I*7,Teal,2.5f);
        Stroke(44,25+I*7,58,33+I*7,Teal,2.5f);
    }
    Label(TEXT("WATCHFLOOR"),73,14,21,Paper,3);
    Label(TEXT("CORAL SENTRY"),74,42,13,Fog,2);
    Fill(239,17,1,42,Rule);
    const TCHAR* Tabs[]={TEXT("Requirements"),TEXT("Tasking"),TEXT("Imagery"),TEXT("Report"),TEXT("Watch log")};
    for(int I=0;I<5;++I)
    {
        float X=240+I*168;
        Screen Dest=I==0?Screen::Desk:I==1?Screen::Plan:I==2?Screen::Image:I==3?Screen::Report:Screen::Log;
        const bool Active=Dest==Page || (Dest==Screen::Image && Page==Screen::Library);
        const bool Hover=Inside(X,0,168,75);
        if(Active || Hover) Fill(X,0,168,75,Active?Ink(0x112e39):Panel);
        if(Active) Fill(X,73,168,3,Teal);
        Label(Zero(I+1),X+16,29,14,Active?Teal:Fog,2);
        Label(Tabs[I],X+43,27,17,Active||Hover?Paper:Fog,Active?1:5,0,117);
        if(Tap(X,0,168,76)) {
            if(Dest==Screen::Image) OpenImageLibrary(); else Page=Dest;
            if(Dest!=Screen::Report) Board.FromReports=false;
            if(Dest==Screen::Desk || Dest==Screen::Plan) PanelClosed=false;
        }
    }
    if(Page==Screen::Report && Board.FromReports) {
        if(Button(TEXT("<   Reports"),W-344,18,97,40,0,14)) {
            Page=Board.ReportsCollect?Screen::Plan:Screen::Desk;
            PanelClosed=Board.ReportsClosed;
            OpenBoard(EBoardDialog::Reports);
        }
    } else Label(Game.rules.epoch.Left(10),W-251,29,15,Fog,2,2);
    Fill(W-236,24,1,28,Rule);
    Label(Clock(Game.now),W-99,23,23,Paper,2,2,127);
    if(Button(TEXT("Menu"),W-86,18,66,40))
    { ReturnTo=Page; Page=Screen::Menu; SaveGame(); }
}
void ACoralHUD::Timeline()
{
    const float Y=H-86;
    Fill(0,Y,W,86,Navy);
    const float Now=W*Game.now/wf::Day;
    Fill(0,Y,W,3,Rule);
    if(Now>0) Fill(0,Y,Now,3,Teal);
    for(int I=1;I<24;++I) Fill(W*I/24,Y+3,1,I%6==0?9:4,I%6==0?Fog:Rule);
    for(auto& P:Game.passes) if(P.start>=Game.now && P.pir==Pir)
        Fill(W*P.start/wf::Day,Y+2,3,8,Gold);
    Disc(FMath::Clamp(Now,4.f,W-4),Y+2,4,Teal);
    // The transport symbols are independent of the caption font's glyph set.
    auto Arrow=[&](float X,int Direction,FLinearColor Hue) {
        Stroke(X-3*Direction,Y+39,X+4*Direction,Y+45,Hue,2);
        Stroke(X-3*Direction,Y+51,X+4*Direction,Y+45,Hue,2);
    };
    const bool Reverse=Button(TEXT(""),20,Y+26,45,39,Rewinding?2:0);
    if(Rewinding) Arrow(42,1,Teal);
    else { Arrow(38,-1,Paper); Arrow(46,-1,Paper); }
    if(Reverse) {
        Rewinding=!Rewinding && Game.now>0;
        if(!Rate) Rate=ResumeRate;
    }
    const bool Toggle=Button(TEXT(""),70,Y+26,45,39,Rate?0:2);
    if(Rate) { Fill(87,Y+39,3,13,Paper); Fill(95,Y+39,3,13,Paper); }
    else { Arrow(93,1,Teal); Stroke(90,Y+39,90,Y+51,Teal,2); }
    if(Toggle) {
        if(Rate) { ResumeRate=Rate; Rate=0; } else Rate=ResumeRate;
    }
    for(int I=1;I<=5;++I) if(Button(Num(Rates[I])+TEXT("x"),120+(I-1)*62,Y+26,57,39,(Rate?Rate:ResumeRate)==I?2:0,15)) {
        ResumeRate=I; if(Rate) Rate=I;
    }
    if(Button(TEXT("Next event   N"),440,Y+26,152,39,0))
    { Rewinding=false; NextWatchEvent(); if(!Rate && Page!=Screen::End) Rate=ResumeRate; }
    Fill(606,Y+28,1,35,Rule);
    if(Game.now<Game.highWater) {
        if(Button(TEXT("Return to live    ")+Clock(Game.highWater),623,Y+26,308,39,1))
            ReturnToLatest();
    }
    else if(!Game.log.empty())
    {
        const auto& Event=Game.log.back();
        if(Inside(617,Y+20,W-750,58)) Plate(614,Y+23,W-747,46,5,Panel);
        Label(Hm(Event.time),623,Y+36,15,Teal,2);
        auto Message=Utf(Event.text).Replace(TEXT("\n"),TEXT(" "));
        const float Room=W-837;
        if(TextWidth(Message,16)>Room) {
            const float Limit=Room-TextWidth(TEXT("…"),16);
            int Good=0,Bad=Message.Len();
            while(Bad-Good>1) {
                const int Mid=(Good+Bad)/2;
                if(TextWidth(Message.Left(Mid),16)<=Limit) Good=Mid;
                else Bad=Mid;
            }
            const int Word=Message.Left(Good).Find(TEXT(" "),ESearchCase::CaseSensitive,ESearchDir::FromEnd);
            Message=Message.Left(Word>Good-12?Word:Good).TrimEnd()+TEXT("…");
        }
        Label(Message,697,Y+35,16,Paper,0,0,Room);
    }
    if(Tap(617,Y+20,W-750,58)) Page=Screen::Log;
    const bool Live=Rate && !Rewinding && Game.now>=Game.highWater;
    const FLinearColor Hue=Live?Teal:Gold;
    const TCHAR* State=Rate==0?TEXT("PAUSED"):Rewinding?TEXT("REWIND"):Live?TEXT("LIVE"):TEXT("REPLAY");
    Fill(W-122,Y+28,1,35,Rule);
    Disc(W-96,Y+46,4,Hue);
    Label(State,W-81,Y+36,15,Hue,2);
}
#include "ChartAircraft.h"
#include "AircraftPins.inl"
#include "TrackSelection.inl"
#include "MapBoard.inl"

#include "WatchBoard.inl"

void ACoralHUD::DrawWatchSummary()
{
    const float X=W/2-598, Top=H/2-345;
    Fill(X-34,Top-28,1264,746,Panel);
    Label(TEXT("CORAL SENTRY    /    LATEST TIME REACHED"),X,Top,14,Teal,2);
    Label(TEXT("Watch summary"),X,Top+30,38,Paper,1);
    Label(Clock(WatchSummary["at"].n()),X+1196,Top+33,30,Teal,2,2);
    const float HeaderY=Top+112;
    Label(TEXT("PIR"),X+15,HeaderY,14,Fog,2);
    Label(TEXT("PRIORITY"),X+127,HeaderY,14,Fog,2);
    Label(TEXT("LTIOV"),X+600,HeaderY,14,Fog,2);
    Label(TEXT("HELD"),X+751,HeaderY,14,Fog,2);
    Label(TEXT("ON ORDER"),X+825,HeaderY,14,Fog,2);
    Label(TEXT("REPORT"),X+944,HeaderY,14,Fog,2);
    int I=0;
    for(const auto& Row:WatchSummary["rows"].items())
    {
        const float Y=Top+141+I++*52;
        Fill(X,Y,1196,49,I%2?Raised:Navy);
        Label(Row["id"].str(),X+15,Y+14,16,Teal,2);
        Label(Num(int(Row["priority"].n())),X+159,Y+14,16,Paper,2);
        Label(Row["title"].str(),X+219,Y+14,16,Paper,1,0,363);
        Label(Clock(Row["deadline"].n()),X+600,Y+14,16,Fog,2);
        Label(Num(int(Row["held"].n())),X+764,Y+14,16,Paper,2);
        Label(Num(int(Row["pending"].n())),X+850,Y+14,16,Fog,2);
        Label(Row["status"].str().ToUpper(),X+944,Y+14,15,Paper,2,0,146);
        Label(Row["latest"].str(),X+1180,Y+14,15,Teal,2,2);
    }
    Label(TEXT("The outbrief reveals the score, ground truth and OPFOR decisions at the end of the watch."),
          X,Top+590,17,Fog);
    if(WatchSummary["at"].n()>Game.now)
        Label(TEXT("Reviewing  ")+Clock(Game.now)+TEXT("    /    The summary includes all progress through the latest time."),
              X,Top+633,16,Gold);
    if(Button(TEXT("Back   /   Esc"),X+1006,Top+626,190,48,1)) WatchSummary=wf::J();
}

void ACoralHUD::DrawMenu()
{
    if(WatchSummary.object()) { DrawWatchSummary(); return; }
    float X=W/2-253, Y=H/2-238;
    if(Shelf.ConfirmRestart)
    {
        const float Top=H/2-107;
        Fill(X-42,Top-37,590,278,Panel);
        Label(TEXT("Restart Game?"),X,Top,33,Paper,1);
        Label(TEXT("Replay this exercise from 0000Z with fresh orders,"),X,Top+60,18,Fog);
        Label(TEXT("imagery and reports. Prior progress stays"),X,Top+86,18,Fog);
        Label(TEXT("available under Load game."),X,Top+112,18,Fog);
        if(Button(TEXT("Cancel"),X,Top+154,248,50)) Shelf.ConfirmRestart=false;
        if(Button(TEXT("Restart Game"),X+258,Top+154,248,50,1))
        { Shelf.ConfirmRestart=false; RestartWatch(); }
        return;
    }
    Fill(X-42,Y-40,590,608,Panel);
    Label(TEXT("Game menu"),X,Y,35,Paper,1);
    Label(Clock(Game.now),X+506,Y+12,17,Teal,2,2);
    const FString Filter=Game.holdPasses=="all"?TEXT("All"):Game.holdPasses=="p1"?TEXT("Priority 1"):TEXT("Off");
    if(Button(TEXT("Pass alerts    /    ")+Filter,X,Y+60,248,42,Game.holdPasses=="off"?0:2))
        Game.holdPasses=Game.holdPasses=="all"?"p1":Game.holdPasses=="p1"?"off":"all";
    if(Button(Game.holdEvents?TEXT("Watch alerts    /    All"):TEXT("Essential alerts only"),X+258,Y+60,248,42,Game.holdEvents?2:0))
        Game.holdEvents=!Game.holdEvents;
    if(Button(TEXT("Return to game"),X,Y+124,248,55,1)) Page=ReturnTo;
    if(Button(TEXT("Blue hangar"),X+258,Y+124,248,55)) OpenHangar();
    if(Button(TEXT("Save and return to briefing"),X,Y+190,248,55,0,16)) { SaveGame(); Page=Screen::Brief; }
    if(Button(TEXT("Restart Game"),X+258,Y+190,248,55)) Shelf.ConfirmRestart=true;
    if(Button(TEXT("Watch summary"),X,Y+256,248,55))
    {
        // Keep a paused replay exactly where the analyst left it.
        const auto Reply=Game.request(wf::obj({{"op","standing"},{"t",Game.highWater}}));
        if(Reply["ok"].b()) WatchSummary=Reply;
        else Say(TEXT("Summary unavailable."));
    }
    if(Button(TEXT("Save and quit"),X+258,Y+256,248,55)) { SaveGame(); UKismetSystemLibrary::QuitGame(this,PlayerOwner,EQuitPreference::Quit,false); }
    if(Button(TEXT("Save game   F5     /     Load game   F9"),X,Y+322,506,46)) OpenShelf();
    RadioOptions(X,Y+378);
    const FString Status=Cells.Online?(Cells.AtLimit()?TEXT("Limit reached"):TEXT("Connected")):TEXT("Local");
    if(Button(TEXT("Red & White    /    ")+Status+TEXT("    /    Settings"),X,Y+464,506,42,Cells.Online?2:0,16)) OpenCells();
    Label(TEXT("Space    Pause or play     N    Next event     Esc    Back"),X,Y+519,14,Fog,2);
}

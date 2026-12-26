#pragma once

struct FWatchFinding {
    TMap<FString,FString> Answers;
    FString Note;
};

struct FWatchDraft {
    FString Action, Reading, Certainty, Via, Comment, Caveats;
    TArray<FString> Cited, Limits;
    wf::J Payload(const FString& Requirement) const;
};

struct FWatchDesk {
    TMap<FString,FWatchFinding> Findings;
    TMap<FString,FWatchDraft> Drafts;
    FString Directory, ImageID, Subject, ViewingReport, LastDraft;
    int Observation=0, Tab=0, Scroll=0, CiteOffset=0, HistoryOffset=0, ReportIndex=0;
    bool Fixing=false, Keys=false, Dismissing=false;
    int Measurements=0, KeysOffset=0;
    double Exposure=0, Contrast=0;
    bool Tone=false, NativePixels=false;
    double DraftTime=-1, LastFixQuery=-1;
    wf::J Sheet, DraftView, Fixes, Prior;
    FString EditedKey, LiveFixID;
    TSharedPtr<class SWidget> Editor;
    TSharedPtr<class SMultiLineEditableTextBox> TextInput;
};

#define WORKSHEET_STATE \
    FWatchDesk Work; \
    bool WorksheetInput(); \
    void EditWorksheet(const FString& Field,const FString& Initial); \
    void DrawWorksheet(float X,float Width); \
    void CloseWorksheetEditor(bool Apply); \
    void DrawReport(); \
    void WriteLiveFix(const wf::Camera& View,FVector2D UV,double Height); \
    void WriteFix(FVector2D UV,double Aspect); \
    double SheetBearing(FVector2D A,FVector2D B,double Aspect); \
    void AdjustPicture(); \
    void SheetText(const FString& Text,float X,float Y,float Width,float Height,int& Offset);

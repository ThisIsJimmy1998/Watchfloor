#pragma once
#include "FixGesture.h"

// The imagery browser and a rewound worksheet share the delivery gate.
namespace WatchLibrary
{
    bool Delivered(const wf::Shot& Photo,double Time);
}

struct FWatchFinding {
    TMap<FString,FString> Answers;
    FString Note;
};

struct FWatchDraft {
    FString Action, Reading, Certainty, Via, Comment, Caveats;
    TArray<FString> Cited, Limits;
    wf::J Payload(const FString& Requirement) const;
};

// One sidecar read per gesture, shared by the preview and the released line.
struct FWatchRulerView {
    double Camera[6]{};
    bool Ready=false;
    void Read(const FString& File);
    bool Measure(double Aspect,FVector2D A,FVector2D B,double& Length,double& Bearing) const;
};

struct FWatchDesk {
    TMap<FString,FWatchFinding> Findings;
    TMap<FString,FWatchDraft> Drafts;
    // Replay cannot expose or replace the analyst's live, unfiled edits.
    FWatchFinding Historical;
    FWatchDraft HistoricalDraft;
    double SheetTime=-1;
    FString Directory, ImageID, Subject, ViewingReport, LastDraft;
    int Observation=0, Tab=0, Scroll=0, CiteOffset=0, HistoryOffset=0, ReportIndex=0;
    bool Fixing=false, Keys=false, Dismissing=false;
    // Input ownership and navigation are transient, never watch decisions.
    bool BackToLibrary=false;
    int BackToReport=INDEX_NONE;
    FWatchRulerView RulerView;
    FWatchFixGesture FixGesture;
    int Measurements=0, KeysOffset=0;
    double Exposure=0, Contrast=0;
    bool Tone=false, NativePixels=false;
    double DraftTime=-1, LastFixQuery=-1;
    wf::J Sheet, DraftView, Fixes, Prior;
    // A reference follows the evidence until the analyst navigates B.
    // Only the centre and magnification persist when cycling references.
    struct FCrop {
        FVector2D Centre{.5,.5};
        float Scale=1.f;
        void Limit()
        {
            const double Edge=.5/Scale;
            Centre.X=FMath::Clamp(Centre.X,Edge,1.-Edge);
            Centre.Y=FMath::Clamp(Centre.Y,Edge,1.-Edge);
        }
        void ZoomAt(FVector2D Point,float Factor)
        {
            const float Old=Scale;
            Scale=FMath::Clamp(Old*Factor,1.f,32.f);
            Centre+=Point*(1./Old-1./Scale);
            Limit();
        }
    };
    TMap<FString,FCrop> ReferenceCrops;
    FString DraggingReference;
    wf::J ReferenceInfo; // Only the displayed B frame’s immutable metadata.
    FString EditedKey, LiveFixID;
    TSharedPtr<class SWidget> Editor;
    TSharedPtr<class SMultiLineEditableTextBox> TextInput;
};

#define WORKSHEET_STATE \
    FWatchDesk Work; \
    bool BlockReviewKeys=false; \
    bool ReviewKey(FKey Key) const; \
    bool WorksheetInput(); \
    void EditWorksheet(const FString& Field,const FString& Initial); \
    void DrawWorksheet(float X,float Width); \
    void CloseWorksheetEditor(bool Apply); \
    void DrawReport(); \
    void WriteLiveFix(const wf::Camera& View,FVector2D UV,double Height); \
    void WriteFix(FVector2D UV,double Aspect); \
    void AdjustPicture(); \
    void SheetText(const FString& Text,float X,float Y,float Width,float Height,int& Offset);

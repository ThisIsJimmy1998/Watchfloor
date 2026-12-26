#pragma once

struct FWatchShelfEntry {
    FString ID;
    wf::J Meta;
    bool Previous=false;
};

struct FWatchShelf {
    TArray<FWatchShelfEntry> Rows;
    TSharedPtr<class SWidget> Editor;
    TSharedPtr<class SEditableTextBox> Input;
    FString RenameID, PreviousID, ForkID;
    wf::J View;
    int Offset=0;
    bool ConfirmRestart=false, Restarting=false, ShowTheatre=false;
    bool FromBrief=false, Dismissing=false, Archived=false;
};

#define SAVES_STATE \
    FWatchShelf Shelf; \
    FString RequestedSlot; \
    void RestartWatch(); \
    void OpenShelf(); \
    bool ShelfInput(); \
    void DrawShelf(); \
    void EditSnapshotName(const FString& Initial,const FString& ID={}); \
    void CloseShelfEditor(bool Apply); \
    void RefreshShelf(); \
    bool SaveSnapshot(const FString& Title,bool Quick); \
    bool LoadSnapshot(const FWatchShelfEntry& Entry); \
    void RestoreShelfView();

#pragma once

// Presentation state only. Decisions stay in the original watch record.
struct FWatchOperations {
    FString Slot, EventID, LastAircraft;
    wf::J Brief, Entries, Intercepts, Search;
    int Tab=0, Top=0, Selected=0, Scroll=0, EventCount=-1, Revision=-1;
    double SearchAt=-1;
    bool Follow=true;
};

#define OPERATIONS_STATE \
    FWatchOperations Ops;

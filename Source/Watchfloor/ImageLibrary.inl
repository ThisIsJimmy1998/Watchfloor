// Exposures are numbered in capture order. An undelivered order can already
// have a PNG on disk. Never probe that file, even for a thumbnail or in replay.
namespace WatchLibrary
{
constexpr int Capacity=6;
bool Delivered(const wf::Shot& Photo,double Time)
{
    return Photo.available && Photo.time<=Time && !Photo.data["bumped"].b() &&
        Photo.data["availableAt"].has() && Photo.data["availableAt"].n()<=Time;
}
}

void ACoralHUD::OpenImageLibrary()
{
    if(Page==Screen::Library || Pending>=0) return;
    Library.Back=Page==Screen::Feed?Screen::Plan:Page;
    Library.Cursor=0; Library.OrderPage=INDEX_NONE;
    Page=Screen::Library;
    Dragging=DrawingRule=false;
    Work.Fixing=false;
    Work.LiveFixID.Reset();
}

void ACoralHUD::ClearImageLibrary()
{
    // Do not block playback on an old job. Removing its destination means
    // its completion cannot publish into another page, replay time or watch.
    Library.Loading=INDEX_NONE;
    Library.Rows.Reset();
    Library.Metadata.Reset();
    Library.Failed.Reset();
    Library.Directory.Reset();
    Thumbnails.Reset();
}

void ACoralHUD::LoadImagePage(const TArray<int>& Rows)
{
    if(Library.Directory!=Slot || Rows!=Library.Rows) {
        ClearImageLibrary();
        Library.Directory=Slot;
        Library.Rows=Rows;
        Library.Failed.Init(false,Rows.Num());
        Thumbnails.SetNum(Rows.Num());
        for(const int Index:Rows) {
            const auto& Photo=Game.shots[Index];
            const auto Fields=Game.request(wf::obj({{"op","worksheet"},{"shot",Photo.id},{"t",Game.now}}));
            Library.Metadata.Add(wf::obj({{"elevation",Fields["shot"]["elevation"]},{"cloud",Fields["shot"]["cloud"]}}));
        }
    }
    if(Library.Job.IsValid()) {
        if(!Library.Job.IsReady()) return;
        auto Result=Library.Job.Consume();
        const int Tile=Library.Loading;
        if(Rows.IsValidIndex(Tile) && WatchLibrary::Delivered(Game.shots[Rows[Tile]],Game.now)) {
            if(Result) Thumbnails[Tile]=FImageUtils::CreateTexture2DFromImage(*Result);
            Library.Failed[Tile]=!Thumbnails[Tile];
        }
        Library.Loading=INDEX_NONE;
    }
    // A single image at a time bounds the temporary cost of a full 4K PNG.
    // No HUD, simulation or texture objects are accessed on the worker.
    for(int Tile=0;Tile<Rows.Num();++Tile) {
        const int Index=Rows[Tile];
        if(Thumbnails[Tile] || Library.Failed[Tile] || !WatchLibrary::Delivered(Game.shots[Index],Game.now)) continue;
        const FString Path=PhotoName(Slot,Index);
        auto* Decoder=&FModuleManager::LoadModuleChecked<IImageWrapperModule>(TEXT("ImageWrapper"));
        Library.Loading=Tile;
        Library.Job=Async(EAsyncExecution::ThreadPool,[Path,Decoder]() -> TSharedPtr<FImage,ESPMode::ThreadSafe> {
            TArray<uint8> Bytes;
            FImage Source;
            if(!FFileHelper::LoadFileToArray(Bytes,*Path) || Bytes.IsEmpty() ||
                !Decoder->DecompressImage(Bytes.GetData(),Bytes.Num(),Source) ||
                Source.NumSlices!=1 || Source.SizeX<=0 || Source.SizeY<=0) return nullptr;
            auto Small=MakeShared<FImage,ESPMode::ThreadSafe>();
            const double Scale=FMath::Min(1.,FMath::Min(640./Source.SizeX,400./Source.SizeY));
            const int X=FMath::Max(1,int(FMath::RoundToInt(Source.SizeX*Scale)));
            const int Y=FMath::Max(1,int(FMath::RoundToInt(Source.SizeY*Scale)));
            FImageCore::ResizeImageAllocDest(Source,*Small,X,Y,ERawImageFormat::BGRA8,EGammaSpace::sRGB);
            return Small;
        });
        break;
    }
}

void ACoralHUD::DrawImageLibrary()
{
    using namespace WatchLibrary;
    TArray<int> Held,Orders;
    int Waiting=0,Ready=0,Preempted=0;
    double NextDelivery=DBL_MAX;
    for(int I=int(Game.shots.size())-1;I>=0;--I) {
        const auto& Photo=Game.shots[I];
        if(Photo.time>Game.now) continue;
        if(Delivered(Photo,Game.now)) {
            Held.Add(I);
            if(!Photo.data["exploited"].b()) ++Ready;
            continue;
        }
        Orders.Add(I);
        if(Photo.data["bumped"].b()) ++Preempted;
        else {
            ++Waiting;
            NextDelivery=FMath::Min(NextDelivery,Photo.data["availableAt"].n(DBL_MAX));
        }
    }
    const float Width=FMath::Min(W-64,1690.f),X=(W-Width)*.5f,Right=X+Width;
    const float Top=181,Gap=16,TileW=(Width-Gap)*.5f;
    const float TileH=FMath::Min(202.f,(H-Top-133-2*Gap)/3);
    Label(TEXT("Imagery library"),X,96,30,Paper,1);
    FString Status=Num(Held.Num())+TEXT(" delivered   ·   ")+Num(Ready)+TEXT(" to exploit");
    const bool Compact=ShowAlert();
    FString DetailLine;
    if(Waiting) {
        Status+=TEXT("   ·   ")+Num(Waiting)+TEXT(" on order");
        if(NextDelivery<DBL_MAX) {
            DetailLine=TEXT("Next delivery ")+DeliveryStamp(NextDelivery);
            if(!Compact) Status+=TEXT("   ·   ")+DetailLine;
        }
    }
    if(Preempted) Status+=TEXT("   ·   ")+Num(Preempted)+TEXT(" preempted");
    Label(Status,X,Compact?137:141,16,Waiting?Gold:Fog,0,0,Compact?442:Width-465);
    if(Compact) Label(DetailLine,X,157,15,Gold,0,0,442);
    // An order carries useful metadata even when it has no usable image.
    // It must never become a thumbnail, a worksheet or a selectable shot.
    if(Orders.IsEmpty()) Library.OrderPage=INDEX_NONE;
    else if(Button(Library.OrderPage==INDEX_NONE?TEXT("Order status   (")+Num(Orders.Num())+TEXT(")"):
        FString(TEXT("Delivered imagery")),X+253,98,188,36,Library.OrderPage==INDEX_NONE?0:2,16))
        Library.OrderPage=Library.OrderPage==INDEX_NONE?0:INDEX_NONE;
    if(Button(TEXT("<   Back"),Right-104,107,104,42)) {
        if(Library.OrderPage!=INDEX_NONE) Library.OrderPage=INDEX_NONE;
        else Page=Library.Back;
        return;
    }
    const auto Key=[this](FKey K){ return ReviewKey(K); };
    if(Library.OrderPage!=INDEX_NONE) {
        if(!Library.Directory.IsEmpty()) ClearImageLibrary();
        const int PageCount=(Orders.Num()+Capacity-1)/Capacity;
        if(PageCount>1) {
            if(Button(TEXT("<"),Right-335,107,48,42) || Key(EKeys::PageUp) || Key(EKeys::MouseScrollUp)) --Library.OrderPage;
            if(Button(TEXT(">"),Right-168,107,48,42) || Key(EKeys::PageDown) || Key(EKeys::MouseScrollDown)) ++Library.OrderPage;
        }
        Library.OrderPage=FMath::Clamp(Library.OrderPage,0,PageCount-1);
        if(PageCount>1) Label(Num(Library.OrderPage+1)+TEXT(" / ")+Num(PageCount),Right-228,118,16,Teal,2,1,104);
        const float SubjectX=X+160, SourceX=X+Width*.43f, OrderedX=X+Width*.62f, DeliveryX=X+Width*.79f;
        const float Step=FMath::Min(88.f,(H-314)/Capacity);
        Label(TEXT("Order"),X+24,Top,15,Fog,5);
        Label(TEXT("Requirement"),SubjectX,Top,15,Fog,5);
        Label(TEXT("Collector"),SourceX,Top,15,Fog,5);
        Label(TEXT("Ordered"),OrderedX,Top,15,Fog,5);
        Label(TEXT("Delivery"),DeliveryX,Top,15,Fog,5);
        for(int J=0;J<Capacity;++J) {
            const int I=Library.OrderPage*Capacity+J;
            if(!Orders.IsValidIndex(I)) break;
            const auto& Order=Game.shots[Orders[I]];
            const auto& Target=Game.pirs[Order.pir];
            const bool Bumped=Order.data["bumped"].b();
            const double Due=Order.data["availableAt"].n();
            const float Y=Top+31+J*Step;
            Plate(X,Y,Width,Step-7,6,Panel);
            const auto Tint=Bumped?Coral:Gold;
            Disc(X+27,Y+27,3,Tint);
            Label(Utf(Order.id),X+41,Y+16,17,Paper,2,0,108);
            Label(Utf(Target.id),SubjectX,Y+14,16,Teal,2);
            Label(Utf(Target.title),SubjectX,Y+40,17,Paper,5,0,SourceX-SubjectX-28);
            Label(Utf(Game.assets[Order.asset].id)+TEXT("   ·   ")+Utf(wf::name(Order.camera.mode)),
                SourceX,Y+14,16,Paper,5,0,OrderedX-SourceX-24);
            Label(FString::Printf(TEXT("GSD %.2f m"),Order.camera.gsd),SourceX,Y+40,15,Fog,0);
            Label(Clock(Order.time),OrderedX,Y+14,16,Paper,2);
            Label(TEXT("LTIOV  ")+Clock(Target.deadline),OrderedX,Y+40,14,Fog,2);
            Label(Bumped?FString(TEXT("Vendor preempted")):TEXT("Due  ")+DeliveryStamp(Due),DeliveryX,Y+14,16,Tint,5);
            Label(Bumped?TEXT("No delivery"):Due>wf::Day?TEXT("After watch"):Due>Target.deadline?
                TEXT("After LTIOV"):TEXT("On order"),DeliveryX,Y+40,15,Fog,0);
        }
        Label(TEXT("Images appear in the library on delivery."),X,Top+36+Step*Capacity,15,Fog);
        Label(TEXT("Esc returns to delivered imagery."),Right,Top+36+Step*Capacity,15,Fog,0,2);
        return;
    }
    const int Count=Held.Num();
    Library.Cursor=FMath::Clamp(Library.Cursor,0,FMath::Max(0,Count-1));
    const int Pages=(Count+Capacity-1)/Capacity;
    if(Pages>1) {
        int Step=0;
        if(Button(TEXT("<"),Right-335,107,48,42) || Key(EKeys::PageUp) || Key(EKeys::MouseScrollUp)) --Step;
        if(Button(TEXT(">"),Right-168,107,48,42) || Key(EKeys::PageDown) || Key(EKeys::MouseScrollDown)) ++Step;
        if(Step) Library.Cursor=FMath::Clamp(Library.Cursor/Capacity+Step,0,Pages-1)*Capacity;
    }
    if(Count) {
        const int Delta=Key(EKeys::Right)-Key(EKeys::Left)+2*(Key(EKeys::Down)-Key(EKeys::Up));
        if(Delta) Library.Cursor=FMath::Clamp(Library.Cursor+Delta,0,Count-1);
    }
    const int First=Library.Cursor/Capacity*Capacity;
    if(Pages>1) Label(Num(First/Capacity+1)+TEXT(" / ")+Num(Pages),Right-228,118,16,Teal,2,1,104);
    TArray<int> Rows;
    for(int I=First;I<FMath::Min(First+Capacity,Count);++I) Rows.Add(Held[I]);
    LoadImagePage(Rows);
    if(!Count) {
        const float Mid=H*.5f;
        Label(Waiting?TEXT("Awaiting delivery"):Preempted?TEXT("No imagery delivered"):TEXT("No exposures yet"),
            W*.5f,Mid-75,32,Paper,1,1);
        FString Detail=Orders.IsEmpty()?TEXT("Open a sensor with a PIR in reach and press C to take an exposure."):
            TEXT("Open Order status for delivery times and vendor notices.");
        if(Orders.Num()==1) {
            const auto& Order=Game.shots[Orders[0]];
            Detail=Utf(Order.id)+TEXT("   /   ")+Utf(Game.pirs[Order.pir].id)+TEXT("   /   ")+Utf(Game.assets[Order.asset].id)+
                (Preempted?FString(TEXT("   /   Vendor preempted")):TEXT("   /   Due  ")+DeliveryStamp(NextDelivery));
        }
        Label(Detail,W*.5f,Mid-18,18,Fog,0,1,W-90);
        if(Button(TEXT("Tasking & Sensors"),W*.5f-120,Mid+39,240,48,1)) { Page=Screen::Plan; PanelClosed=false; Chart.Expanded=false; Board.Scroll=0; }
        return;
    }
    for(int J=0;J<Rows.Num();++J) {
        const int Index=Rows[J];
        const auto& Photo=Game.shots[Index];
        const auto& Target=Game.pirs[Photo.pir];
        const auto& Details=Library.Metadata[J];
        const float L=X+(TileW+Gap)*(J%2),Y=Top+(TileH+Gap)*(J/2),R=L+TileW;
        const bool Focused=Library.Cursor==First+J,Hot=Inside(L,Y,TileW,TileH);
        const bool Complete=Photo.data["exploited"].b();
        const bool Late=Photo.data["availableAt"].n()>Target.deadline;
        Plate(L,Y,TileW,TileH,7,Focused?Teal:Hot?Ice:Rule);
        Plate(L+1,Y+1,TileW-2,TileH-2,6,Hot?Ink(0x143443):Focused?Ink(0x102c38):Panel);
        const float IW=FMath::Min(296.f,TileW*.385f),IH=TileH-26;
        Plate(L+13,Y+13,IW,IH,3,Ink(0x050d15));
        const auto* PreviewImage=Thumbnails[J].Get();
        if(PreviewImage) {
            const float Ratio=float(PreviewImage->GetSizeX())/FMath::Max(1,PreviewImage->GetSizeY());
            const float D=FMath::Min(IW,IH*Ratio),E=D/Ratio;
            DrawTexture(Thumbnails[J],(L+13+(IW-D)*.5f)*S,(Y+13+(IH-E)*.5f)*S,D*S,E*S,0,0,1,1,
                FLinearColor::White,BLEND_Opaque);
        } else Label(Library.Failed[J]?TEXT("Preview unavailable"):TEXT("Loading image"),
            L+13+IW*.5f,Y+TileH*.5f-9,15,Fog,0,1,IW-12);
        const float A=L+IW+32,Room=R-A-20;
        Label(Utf(Photo.id)+TEXT("   /   ")+Utf(Target.id),A,Y+19,14,Teal,2,0,Room-131);
        Label(Clock(Photo.time),R-20,Y+18,15,Fog,2,2,128);
        Label(Utf(Target.title),A,Y+46,19,Paper,1,0,Room);
        Label(Utf(Game.assets[Photo.asset].id)+TEXT("   ·   ")+Utf(wf::name(Photo.camera.mode)),
            A,Y+77,16,Paper,0,0,Room);
        FString Optical=FString::Printf(TEXT("GSD %.2f m"),Photo.camera.gsd);
        if(Details["elevation"].has()) Optical+=FString::Printf(TEXT("   ·   EL %.0f°"),Details["elevation"].n());
        if(Details["cloud"].has() && (Photo.camera.mode==wf::Mode::EO || Photo.camera.mode==wf::Mode::IR))
            Optical+=FString::Printf(TEXT("   ·   Cloud %.0f%%"),100.*Details["cloud"].n());
        Label(Optical,A,Y+101,15,Fog,0,0,Room);
        Fill(A,Y+TileH-55,Room,1,Rule);
        Disc(A+4,Y+TileH-29,3,Complete?Teal:Gold);
        Label(Complete?TEXT("Exploited"):TEXT("To exploit"),A+15,Y+TileH-39,15,Complete?Teal:Gold,5);
        if(Late) Label(TEXT("After LTIOV"),A+119,Y+TileH-38,14,Gold,0,0,Room-218);
        Label(TEXT("Review   >"),R-20,Y+TileH-39,15,Hot?Paper:Teal,1,2,94);
        if(Tap(L,Y,TileW,TileH) || (Focused && Key(EKeys::Enter))) {
            // Recheck eligibility before the full-resolution read. A replay
            // or delivery may have changed the list since the last frame.
            if(Delivered(Photo,Game.now)) { Library.Cursor=First+J; PickShot(Index); Page=Screen::Image; }
            return;
        }
    }
    const float Bottom=Top+TileH*3+2*Gap+15;
    Label(TEXT("Arrow keys to select    /    Enter to review"),X,Bottom,14,Fog);
    Label(TEXT("Reports cite exploited imagery only."),Right,Bottom,14,Fog,0,2);
}

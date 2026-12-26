// Mapped woodland replaces the fixed rectangle in FCoastGrid::Decorate.
// Stems use local tile coordinates so they follow the same offset as the
// terrain during both coastal inspection and live imagery.
struct FGroveHeader { uint8 Magic[4]; uint32 Site,Count; };
struct FGroveStem { int16 X4,Y4; uint8 Decimetres,Species; };
static_assert(sizeof(FGroveHeader)==12 && sizeof(FGroveStem)==6);
const FString GroveFile=FPaths::ProjectContentDir()/TEXT("Art/Localities")/(FString(Tag)+TEXT(".wfg"));
TArray<uint8> Packed;
if(!FFileHelper::LoadFileToArray(Packed,*GroveFile) || Packed.Num()<=int32(sizeof(FGroveHeader))) return;
FGroveHeader Header;
FMemory::Memcpy(&Header,Packed.GetData(),sizeof(Header));
if(FMemory::Memcmp(Header.Magic,"WFG1",4) || Header.Site!=uint32(Zone) ||
   Header.Count==0 || Header.Count>56000) return;
TArray<FGroveStem> Stems;
Stems.SetNumUninitialized(Header.Count);
if(!FCompression::UncompressMemory(NAME_Zlib,Stems.GetData(),Header.Count*sizeof(FGroveStem),
   Packed.GetData()+sizeof(Header),Packed.Num()-int32(sizeof(Header)))) return;
Packed.Empty();
constexpr double Tops[]={11.90,13.,11.84};
FRandomStream Leaf(17311+Zone);
for(const FGroveStem& Tree:Stems)
{
    if(Tree.Species>=UE_ARRAY_COUNT(Tops) || Tree.Decimetres<33 || Tree.Decimetres>190) continue;
    const double East=.25*Tree.X4,South=.25*Tree.Y4;
    if(Reserved(East,South)) continue;
    const double X=East+Shift.X,Y=South+Shift.Y;
    const double Z=Height(X,Y);
    if(Z<=4.5) continue;
    const double Size=Tree.Decimetres*.1;
    const double Root=FMath::Min(1.,.27+Size*.049);
    const double Scale=(Size+Root)/Tops[Tree.Species];
    const double Spread=FMath::Clamp(.28+.92*Scale,.48,1.66);
    Grove.Plant(FFieldGrove::EPlant(Tree.Species),{X,Y,Z-Root},Leaf.FRandRange(-180.,180.),
        Spread*Leaf.FRandRange(.88f,1.14f),Scale,Leaf.FRandRange(.87f,1.16f));
}

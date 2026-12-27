// Included inside WatchArt.cpp. Tools/Art/visitors.mjs appends the original
// 55 by 37 cockpit grid after all opaque triangles. Do not split a lens,
// unrecognised airframe or a revised casting with a different topology.
bool SeparateCockpit(FProcMeshSection& Body,FProcMeshSection& Pane)
{
    constexpr int32 Points=55*37, Indices=54*36*6;
    const int32 Start=Body.ProcVertexBuffer.Num()-Points, Index=Body.ProcIndexBuffer.Num()-Indices;
    if(Start<=0 || Index<=0) return false;
    const FColor Colour=Body.ProcVertexBuffer[Start].Color;
    if(Colour!=FColor(2,5,10,40) && Colour!=FColor(13,10,7,40)) return false;
    for(int32 I=Start;I<Body.ProcVertexBuffer.Num();++I)
    {
        const auto& V=Body.ProcVertexBuffer[I];
        if(V.Color!=Colour || V.UV0.X!=-5. || V.Position.X<100. || V.Position.Z<230. ||
           FMath::Abs(V.Position.Y)>60.) return false;
    }
    for(int32 I=0;I<Body.ProcIndexBuffer.Num();++I)
        if((I>=Index)!=(Body.ProcIndexBuffer[I]>=uint32(Start))) return false;
    Pane.ProcVertexBuffer.Append(Body.ProcVertexBuffer.GetData()+Start,Points);
    for(const auto& V:Pane.ProcVertexBuffer) Pane.SectionLocalBox+=V.Position;
    Pane.ProcIndexBuffer.Reserve(Indices);
    for(int32 I=Index;I<Body.ProcIndexBuffer.Num();++I)
        Pane.ProcIndexBuffer.Add(Body.ProcIndexBuffer[I]-Start);
    Body.ProcVertexBuffer.SetNum(Start,EAllowShrinking::No);
    Body.ProcIndexBuffer.SetNum(Index,EAllowShrinking::No);
    return true;
}

// Original waterfront material groups. Keep the art and motion channels
// intact, including the baseline view for paired recognition checks.
namespace WatchShore
{
    struct FShoreBand { int32 First, Last, Kind; };
    struct FShoreEdge { int32 Index; float Across, Soft; };
#include "ShoreData.inl"

    template<class TBands,class TEdges>
    bool Bind(FProcMeshSection& Mesh,int32 Count,const TBands& Bands,const TEdges& Edges,bool Island)
    {
        if(Mesh.ProcVertexBuffer.Num()!=Count) return false;
        for(auto Band:Bands)
        {
            if(Band.First<0 || Band.Last>Count || Band.First>=Band.Last) return false;
            // Exact half-float increments retain the existing [1,1.5) tag.
            const double Code=1.+(Band.Kind+(Island?16:0))/64.;
            for(int32 I=Band.First;I<Band.Last;++I)
                Mesh.ProcVertexBuffer[I].UV2.Y=Code;
        }
        for(auto Edge:Edges)
        {
            if(Edge.Index<0 || Edge.Index>=Count) return false;
            Mesh.ProcVertexBuffer[Edge.Index].UV0=FVector2D(Edge.Across,Edge.Soft);
        }
        return true;
    }
}

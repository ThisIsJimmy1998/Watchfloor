// The original Yalong chart includes two northern decks and three western
// breakwaters missing above the WFL1 waterline. The two southern walls
// already have dry terrain. Add only the missing surfaces to the existing
// non-colliding coast section, in the same local frame as WestBasin.
if(Zone==5 && W==601 && H==553 && Left==-3500 && Top==-3000 && Cell==12)
{
    struct FYalongRing
    {
        int32 Count;
        bool Deck;
        double XY[8][2];
        uint8 Faces[18];
        uint8 Span[4];
    };
    static constexpr FYalongRing Rings[]={
#include "YalongOutline.inl"
    };
    const auto AddRimVertex=[&](FVector2D P,double Z,FVector Normal,FVector Tangent,
                                double Material,int32 Hue)
    {
        auto& V=Skin.ProcVertexBuffer.AddDefaulted_GetRef();
        V.Position=FVector(P.X+Shift.X,P.Y+Shift.Y,Z)*100.;
        V.Normal=Normal;
        V.Tangent=FProcMeshTangent(Tangent,false);
        V.UV0=FVector2D(Material,0.);
        V.Color=FLinearColor::FromSRGBColor(FColor(Hue>>16,(Hue>>8)&255,Hue&255)).ToFColor(false);
        Skin.SectionLocalBox+=V.Position;
    };
    for(const FYalongRing& Ring:Rings)
    {
        // Heights from scenes-yulin.js, relative to this mesh's -2 m tide.
        const double DeckZ=Ring.Deck?1.7:2.6;
        const auto XY=[&](int32 K){ return FVector2D(Ring.XY[K][0],Ring.XY[K][1]); };
        const uint32 First=Skin.ProcVertexBuffer.Num();
        for(int32 K=0;K<Ring.Count;++K)
            AddRimVertex(XY(K),DeckZ,FVector::UpVector,FVector::ForwardVector,
                Ring.Deck?0.:2.,Ring.Deck?0xbab3a3:0x6e6b63);
        for(int32 K=0;K<3*(Ring.Count-2);++K) Skin.ProcIndexBuffer.Add(First+Ring.Faces[K]);

        for(int32 K=0;K<Ring.Count;++K)
        {
            const auto A=XY(K),B=XY((K+1)%Ring.Count);
            const FVector2D U=(B-A).GetSafeNormal();
            const FVector Normal(-U.Y,U.X,0.),Tangent(U.X,U.Y,0.);
            // The darker, wetted masonry continues below the water plane.
            const auto Course=[&](double Low,double High,int32 Hue)
            {
                const uint32 I=Skin.ProcVertexBuffer.Num();
                AddRimVertex(A,Low, Normal,Tangent,2.,Hue);
                AddRimVertex(A,High,Normal,Tangent,2.,Hue);
                AddRimVertex(B,High,Normal,Tangent,2.,Hue);
                AddRimVertex(B,Low, Normal,Tangent,2.,Hue);
                Skin.ProcIndexBuffer.Append({I,I+2,I+1,I,I+3,I+2});
            };
            Course(-3.5,-1.23,0x394943);
            Course(-1.23,DeckZ,Ring.Deck?0x888678:0x565952);
        }

        // Retain the taper at the pier heads. Lane, coping and joints
        // stay inside the measured outlines. Leave the fairways clear.
        const FVector2D A=XY(Ring.Span[0]),B=XY(Ring.Span[1]);
        const FVector2D C=XY(Ring.Span[2]),D=XY(Ring.Span[3]);
        const auto At=[&](double U,double V)
        {
            const FVector2D P=A+(B-A)*U,Q=D+(C-D)*U;
            return P+(Q-P)*V;
        };
        const auto Stripe=[&](double X0,double Y0,double X1,double Y1,double Raise,int32 Hue)
        {
            const uint32 I=Skin.ProcVertexBuffer.Num();
            const auto Corner=[&](double X,double Y)
            {
                AddRimVertex(At(X,Y),DeckZ+Raise,FVector::UpVector,FVector::ForwardVector,4.,Hue);
            };
            Corner(X0,Y0); Corner(X1,Y0); Corner(X1,Y1); Corner(X0,Y1);
            Skin.ProcIndexBuffer.Append({I,I+1,I+2,I,I+2,I+3});
        };
        if(Ring.Deck)
        {
            Stripe(.39,.008,.61,.992,.043,0x7a796f);
            for(double Side:{.024,.976})
                Stripe(Side-.011,.004,Side+.011,.996,.072,0xc8c2b2);
            const double Span=(At(.5,1.)-At(.5,0.)).Size();
            for(double X=8.;X<Span-2.;X+=12.)
                Stripe(.049,(X-.10)/Span,.951,(X+.10)/Span,.056,0x676961);
        }
        else Stripe(.38,.04,.62,.96,.072,0x9a9789);
    }
}

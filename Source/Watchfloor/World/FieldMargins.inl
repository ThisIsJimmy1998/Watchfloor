// Scuffed earth around isolated sheds, and leaf litter immediately
// beneath the roadside trees. These are part of the field surface, so
// keep them below the road shoulders and clip to the original terrain.
const auto FarmMargin=[&](double X,double Y,double Angle,double A,double B,bool Tree)
{
    if(Scene!=0 || X<2850. || X>6040. || FMath::Abs(Y)>875. || A>14.) return;
    const auto& Cell=Survey.Nearest(X,Y);
    if(Cell.Cover!=40 && Cell.Cover!=30) return;
    const auto Base=Cell.Reflectance();
    const auto Soil=FMath::Lerp(Color(0x756448),Color(0x887559),.5f+Noise(X,Y,78.));
    const auto Contact=Tree?Color(0x373e26):Color(0x514433);
    const auto Perimeter=FMath::Lerp(Base,FBasaPlot(X,Y).Stubble(),Cell.Cover==40?.57f:.28f);
    const FieldTracks::Point U{FMath::Cos(Angle),FMath::Sin(Angle)}, V=U.normal();
    const double Thickness=Tree?.91:1.62;
    // Start beneath the walls, carry the dark line up to the foot of
    // the building and break up the outside edge of its trampled yard.
    auto Sample=[&](int32 Corner,int32 Ring)
    {
        constexpr double SX[]={1.,1.,0.,-1.,-1.,-1.,0.,1.};
        constexpr double SY[]={0.,1.,1.,1.,0.,-1.,-1.,-1.};
        const double Dx=SX[Corner],Dy=SY[Corner];
        const double Edge=Noise(X+Dx*4.,Y+Dy*4.,7.);
        const double Radius=Ring==0?-.21:Ring==1?.44:Thickness*(1.45+.71*Edge);
        const double Skew=Corner%2 && Tree?.72:1.;
        const double Rim=Corner%2 && !Tree && Ring==2?.8*Radius:Radius;
        const auto P=FieldTracks::Point{X,Y}+U*(Skew*Dx*(A+Rim))+V*(Skew*Dy*(B+Rim));
        return FieldTracks::Vertex{P,double(Ring),0.};
    };
    auto Write=[&](const FieldTracks::Vertex* Vertices,int Count,int,int)
    {
        FVector P[8];
        for(int I=0;I<Count;++I)
        {
            const auto XY=Vertices[I].p;
            if(Obstructs(XY.x,XY.y) || Survey.Nearest(XY.x,XY.y).Cover==80) return;
            P[I]=FVector(XY.x,XY.y,SurfaceHeight(XY.x,XY.y)+.012+.004*Noise(X,Y,4.));
        }
        int32 First=INDEX_NONE;
        for(int I=2;I<Count;++I)
        {
            const auto N=FVector::CrossProduct(P[I-1]-P[0],P[I]-P[0]);
            if(N.Z<.0002) continue;
            if(First==INDEX_NONE)
            {
                First=Land.P.Num();
                const auto Normal=N.GetSafeNormal();
                for(int K=0;K<Count;++K)
                {
                    const float At=float(Vertices[K].side);
                    const auto Middle=Tree?FMath::Lerp(Soil,Contact,.72f):Soil;
                    auto Hue=At<=1.f?FMath::Lerp(Contact,Middle,At):FMath::Lerp(Middle,Perimeter,At-1.f);
                    Land.Vertex(P[K],Normal,Hue*(1.f+.24f*Noise(P[K].X,P[K].Y,2.9)),Rock,.96f);
                }
            }
            Land.Indices.Append({First,First+I,First+I-1});
        }
    };
    for(int32 K=0;K<8;++K)
    {
        const int32 Next=(K+1)%8;
        for(int32 Ring=0;Ring<2;++Ring)
            FieldTracks::Drape(Sample(K,Ring),Sample(K,Ring+1),Sample(Next,Ring+1),Sample(Next,Ring),
                FFieldAtlas::Centre,FFieldAtlas::Pitch,Write);
    }
    if(Land.P.Num()>52000) Land.Flush(Stage.Get(),false);
};

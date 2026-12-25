// The Pampanga riverbed cuts across the direction of departure. The ocean
// plane is well below these inland reaches. Clip a separate film of water
// to WorldCover class 80, keeping the original terrain and AGL unchanged.
if(Scene==0)
{
    constexpr int32 RowWidth=FFieldAtlas::Width;
    const auto& Source=Survey.Grid;
    const auto Wet=[&](int32 I){return Source[I].Cover==80 && Source[I].Shore>0;};
    auto ClipReach=[&](int32 A,int32 B,int32 C)
    {
        if(!Wet(A) && !Wet(B) && !Wet(C)) return;
        const int32 Base=Water.P.Num();
        const int32 Triangle[]={A,B,C};
        auto Point=[&](const FVector& Pos,float Edge)
        {
            const FVector M=Pos*.01;
            const float Sand=FMath::Clamp(.29f+.52f*Noise(M.X,M.Y,68.)+.18f*Noise(M.X,M.Y,13.)+.36f*Edge,0.f,1.f);
            const FLinearColor Silt=FMath::Lerp(Color(0x3f6766),Color(0x8d967d),Sand);
            Water.Vertex(M+FVector(0.,0.,.039),FVector::UpVector,Silt,0,.41f);
        };
        for(int32 I=0;I<3;++I)
        {
            const int32 L=Triangle[I], R=Triangle[(I+1)%3];
            const bool In=Wet(L);
            if(In) Point(Land.P[L],0.f);
            if(In==Wet(R)) continue;
            // A shared edge must yield exactly the same shoreline vertex
            // from either direction. Prefer the wet bank of a steep cell.
            const auto& Low=Land.P[In?L:R];
            const auto& High=Land.P[In?R:L];
            const FVector Mid=(Low+High)*.005;
            const double Weight=.56-.19*Ramp(80.,380.,High.Z-Low.Z)+.20*Noise(Mid.X,Mid.Y,19.);
            Point(FMath::Lerp(Low,High,Weight),1.f);
        }
        for(int32 K=Base+2;K<Water.P.Num();++K)
            Water.Indices.Append({Base,K,K-1});
    };
    for(int32 J=-FFieldAtlas::NearY;J<FFieldAtlas::NearY;++J)
    for(int32 I=-FFieldAtlas::NearX;I<FFieldAtlas::NearX;++I)
    {
        const int32 A=I+FFieldAtlas::RadiusX+(J+FFieldAtlas::RadiusY)*RowWidth;
        const double X=FFieldAtlas::Centre+I*FFieldAtlas::Pitch;
        if(X> -400. && X<2910. && FMath::Abs(J*FFieldAtlas::Pitch)<606.) continue;
        const int32 B=A+1,D=A+RowWidth,C=D+1;
        if(!Wet(A) && !Wet(B) && !Wet(C) && !Wet(D)) continue;
        ClipReach(A,B,C);
        ClipReach(A,C,D);
    }
    UE_LOG(LogTemp,Display,TEXT("Watchfloor inland water %d triangles"),Water.Indices.Num()/3);
}

// Ground geometry in the site's metre frame. The exercise uses open-ended
// pads bounded on three sides. A continuous crown avoids intersecting caps
// at the two corners and leaves the entire access side open.
void FFlightWorld::Earthwork(FVector Centre)
{
    if(!Root()) return;
    auto& Soil=Data->Land;
    constexpr int32 Radius=61,Side=2*Radius+1;
    constexpr double Step=.68;
    TArray<float> Samples;
    Samples.SetNumUninitialized(Side*Side);
    for(int32 J=-Radius;J<=Radius;++J) for(int32 I=-Radius;I<=Radius;++I)
    {
        const double X=I*Step,Y=J*Step;
        const double U=X+Centre.X,V=Y+Centre.Y;
        const double NoiseM=Noise(U,V,11.)+.31*Noise(U,V,3.4);
        const double East=X+.39*NoiseM,North=FMath::Abs(Y+.34*NoiseM);
        const double dx=East-FMath::Clamp(East,-33.,33.);
        const double dy=FMath::Max(0.,North-33.);
        const double d2=FMath::Min(dx*dx+FMath::Square(North-33.),
                                   FMath::Square(East+33.)+dy*dy);
        const double Edge=FMath::Sqrt(d2);
        const double Fade=1.-Ramp(3.5,5.65,Edge-.38*NoiseM);
        const double Cap=3.76+.42*NoiseM+.093*Noise(U,V,1.74);
        const double Slope=FMath::Clamp((Edge-1.04)/4.57,0.,1.);
        const double Z=Cap*(1.-Slope)+.16*Noise(U,V,1.57);
        Samples[(J+Radius)*Side+I+Radius]=float(FMath::Lerp(-.42,Z,Fade));
    }
    for(int32 J=0;J<Side;++J) for(int32 I=0;I<Side;++I)
    {
        const int32 K=J*Side+I;
        const double X=(I-Radius)*Step,Y=(J-Radius)*Step,Z=Samples[K];
        const double U=X+Centre.X,V=Y+Centre.Y;
        const float SX=I && I<Side-1 ? Samples[K-1]-Samples[K+1] : 0.f;
        const float SY=J && J<Side-1 ? Samples[K-Side]-Samples[K+Side] : 0.f;
        const auto Normal=FVector(SX,SY,2.*Step).GetSafeNormal();
        const float Grain=.41f*Noise(U,V,3.73)+.26f*Noise(U,V,1.43);
        const float Scrub=Ramp(.11,.55,Noise(U,V,7.82)+Grain)*(1.f-Ramp(.7,2.7,Z));
        const float Crown=Ramp(2.6,3.84,Z);
        auto Hue=FMath::Lerp(Color(0x968464),Color(0xc8b495),Crown);
        Hue=FMath::Lerp(Hue,Color(0x58623a),Scrub);
        const int32 Id=Soil.Vertex(Centre+FVector(X,Y,Z),Normal,Hue*(1.f+Grain),Rock,.94f);
        if(I && J && (Z>-.41 || Samples[K-1]>-.41 || Samples[K-Side]>-.41 || Samples[K-Side-1]>-.41))
            Soil.Indices.Append({Id-Side-1,Id,Id-Side,Id-Side-1,Id-1,Id});
    }
}

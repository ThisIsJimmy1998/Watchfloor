// The first clearing interrupts three lengths of existing pavement. Work
// back from their old ends, leaving the marked-out area and scene RNG alone.
auto FinishReefLane=[&](FVector P,FVector U,double Length,double Width,FLinearColor Tint)
{
    const bool Bend=Width==4. && P.X>2248. && P.X<2250. && P.Y> -64. && P.Y< -61. && U.Y<-.8;
    const bool Verge=Width==6. && P.X>2237. && P.X<2239. && P.Y>91. && P.Y<93. && U.Y<-.99;
    const bool Spur=Width==6. && P.X>2113. && P.X<2115. && P.Y>27. && P.Y<29. && U.X>.99;
    if(!Bend && !Verge && !Spur) return false;

    // The whole four-metre bend used to project beyond its midpoint
    // check. Pull it back far enough to keep even the loose edge clear.
    if(Bend) U=-U;
    const FVector Back=P-U*(.5*Length);
    const double Lead=Bend?1.45:Verge?(93.95-Back.Y)/U.Y:Length-13.7;
    if(Lead<=0. || Lead>=Length) return false;
    World.Box(By+Back+U*(Lead*.5)+FVector(0,0,-.45),{Lead,Width,1.06},Tint,
        FMath::RadiansToDegrees(FMath::Atan2(U.Y,U.X)));

    // At the verge the two bands of the road and its original kerb meet.
    // Draw one continuous cap within that union instead of stacking faces.
    const FVector Start=By+(Verge?FVector(2236.45,94.,0.):Back+U*Lead);
    if(Verge) U=FVector(0.,-1.,0.);
    const FVector V(-U.Y,U.X,0.);
    const double Run=Bend?8.25:Verge?13.55:13.4;
    const double Half=Verge?4.53:Width*.5;
    const double HeightAtJoin=Verge?.088:.08;
    const auto Bed=Verge?Color(0x969181):Tint;
    const auto Gravel=Color(Bend?0x9a9981:Verge?0xaca48d:0x949078);
    // Sections across the worn shoulders and a narrowing strip between
    // them. The two edges erode at different rates along each road.
    static constexpr double Profiles[][5]={
        {0.,-1.,-.92,.91,1.}, {.19,-.97,-.86,.70,.96},
        {.39,-.89,-.73,.62,.98}, {.53,-.91,-.56,.43,.76},
        {.77,-.63,-.32,.24,.71}, {.89,-.50,-.29,.09,.34},
        {1.,-.31,-.19,-.13,.02}
    };
    FVector Previous[4];
    for(int Section=0;Section<7;++Section)
    {
        const auto& Row=Profiles[Section];
        const double T=Row[0];
        FVector Current[4];
        for(int Edge=0;Edge<4;++Edge)
        {
            const double Across=Bend?-Row[4-Edge]:Row[Edge+1];
            const double Chip=Spur?.067*Edge:Verge?.08*(3-Edge):.10*Edge;
            const double Wear=T*(1.-Chip*T*.56);
            Current[Edge]=Start+U*(Run*Wear)+V*(Half*Across)+
                FVector(0.,0.,FMath::Lerp(HeightAtJoin,.012,T*T));
        }
        if(Section>0)
        {
            for(int Band=0;Band<3;++Band)
            {
                const FVector Face[]={Previous[Band],Current[Band],Current[Band+1],Previous[Band+1]};
                const float Mix=Band==1?float(.78*T*T):float(.51+.38*T);
                const float Grain=((Section+Band+(Verge?1:0))%3-1)*.048f;
                World.RoadFace(MakeArrayView(Face,4),FVector::UpVector,
                    FMath::Lerp(Bed,Gravel,Mix)*(1.f+Grain),false);
            }
        }
        for(int Edge=0;Edge<4;++Edge) Previous[Edge]=Current[Edge];
    }
    return true;
};

// Paired red wings on the mapped southwest block. The northern strip
// stays clear for the existing vents and adjacent shelter roofs. Keep the
// metal deck, wall openings, plinth and random stream unchanged.
if(Zone==0 && X> -75. && X< -40. && Y>80. && Y<100. && L>120. && D>65.)
{
    for(double S:{-1.,1.})
    {
        const double Ridge=D*(-.15+.17*S);
        for(int Band=-2;Band<2;++Band)
        {
            const bool Peak=Band==-1 || Band==0;
            const double Pitch=D*.063;
            World.Box(At(0.,Ridge+Pitch*(Band+.5),Peak?1.26:1.14),
                {L*.92,Pitch,Peak?1.04:.78},Color(Band<0?0xb55549:0x96453e),Yaw);
        }
        World.Box(At(0.,Ridge,1.82),{L*.92,.63,.16},Color(0xd27a5c),Yaw);
        for(double Side:{-1.,1.})
            World.Box(At(0.,Ridge+Side*D*.126,1.54),{L*.92,.33,.22},Color(0xd4c7ad),Yaw);
        World.Box(At(S*L*.398,Ridge,2.06),{4.1,5.6,.69},Color(0xc2b5a2),Yaw);
    }
}

// Existing mapped Fiery Cross footprints retain their exact plinths, doors
// and random sequence. Differentiate the atrium blocks and the narrow sheds.
if(Zone==0 && X> -525. && X<1025. && Y>160. && Y<495. && L>=37. && D>=14.)
{
    const bool Court=D>=47. && L>=55. && X>120.;
    const bool Terracotta=(X< -330. && Y<195.) || (X>535. && X<640. && Y<255.);
    const auto Roof=Color(Terracotta?0xad5d4b:Court?0x74808a:0x979d98);
    const auto Coping=Color(0xd5d2be),Glazing=Color(0x455459);
    auto Block=[&](double U,double V,double Z,double A,double B,double C,FLinearColor Tint)
    {
        World.Box(At(U,V,Eaves+Z),{A,B,C},Tint,Yaw);
    };
    if(Court)
    {
        // A recessed service deck remains open to the sky between the four
        // wings. Narrow roof panels stay in the existing solid mesh batch.
        constexpr double Wing=11.6;
        const double Deck=4.65,HalfX=L*.48,HalfY=D*.48;
        for(double S:{-1.,1.})
        {
            const double U=S*(HalfX-Wing*.5),V=S*(HalfY-Wing*.5);
            Block(0,V,2.56,2.*HalfX,Wing,4.08,Wall);
            Block(U,0,2.56,Wing,2.*(HalfY-Wing),4.08,Wall);
            for(double Side:{-1.,1.})
            {
                Block(0,V+Side*2.93,Deck,2.*HalfX+1.3,5.86,.48,Roof);
                Block(U+Side*2.93,0,Deck,5.86,2.*(HalfY-Wing)-.12,.48,Roof);
            }
            Block(0,S*(HalfY+.08),2.57,2.*HalfX-3.,.27,1.69,Glazing);
            Block(S*(HalfX+.08),0,2.57,.27,2.*HalfY-3.,1.69,Glazing);
            Block(0,S*(HalfY+.18),3.58,2.*HalfX-2.,.95,.16,Coping);
            Block(S*(HalfX+.18),0,3.58,.95,2.*HalfY-2.,.16,Coping);
            Block(0,S*(HalfY-.26),5.,2.*HalfX,.43,.47,Coping);
            Block(S*(HalfX-.26),0,5.,.43,2.*HalfY,.47,Coping);
            Block(U,V,5.54,6.2,7.3,1.4,Coping);
            Block(U,V,6.34,6.6,7.7,.25,Roof);
            for(double Q=-HalfX+6.;Q<HalfX-4.;Q+=5.9)
                Block(Q,S*(HalfY+.22),2.58,.49,.28,1.88,Coping);
            for(double Q=-HalfY+6.;Q<HalfY-4.;Q+=5.9)
                Block(S*(HalfX+.22),Q,2.58,.28,.49,1.88,Coping);
        }
    }
    else
    {
        // Skylights stay clear of the centre vent line on each existing shed.
        const double Bay=L/FMath::Clamp(int(L/8.),1,12);
        for(double Q=.5*Bay;Q<L-.2;Q+=Bay)
        {
            Block(Q-L*.5,-D*.23,1.,Bay*.62,3.65,.25,Roof);
            Block(Q-L*.5,-D*.23,1.16,Bay*.48,2.87,.12,Glazing);
        }
        Block(0,-D*.486,-2.18,L-2.,.37,1.25,Glazing);
        Block(0,-D*.494,-1.32,L-1.,1.21,.2,Coping);
        if(Terracotta)
            for(double S:{-1.,1.}) Block(0,S*D*.41,1.18,L-1.,D*.105,.32,Roof);
    }
}

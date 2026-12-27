// Details on the service terrace south of the Guam runways. The visible
// features are the pale roofs, crossing streets and the ends of the paved
// fingers. Individual facade bays, parked cars and roof plant are illustrative.
{
    // The four empty bays beside the southern cross taxiway have different
    // widths at the head and at the taxiway. Keep their ends clear of the
    // through lane. All dimensions here are approximate local metres.
    struct FParkingSpur { double X,Tip,HeadWidth,StemWidth,Shoulder; bool Square; };
    auto PaveSpur=[&](const FParkingSpur& Pad)
    {
        const double X=Pad.X, Radius=Pad.HeadWidth*.5;
        const double Head=Pad.Square?Pad.Tip:Pad.Tip+Radius;
        const FLinearColor Base=Cement*(.92f+.20f*Noise(X,Head,100.));
        if(Pad.Shoulder>0.)
        {
            const double Stem=Pad.StemWidth*.5;
            const double A=Pad.Shoulder-2., B=Pad.Shoulder+2.;
            Apron(X-Radius,X+Radius,Head,A,Base);
            Land.Quad({X-Radius,A,-.064},{X+Radius,A,-.064},
                      {X+Stem,B,-.064},{X-Stem,B,-.064},Base,Paving,.76f);
            Apron(X-Stem,X+Stem,B,255.,Base);
        }
        else Apron(X-Radius,X+Radius,Head,255.,Base);
        if(!Pad.Square)
        {
            const int32 Start=Land.Vertex({X,Head,-.064},FVector::UpVector,Base,Paving);
            for(int J=0;J<=12;++J)
            {
                const double Angle=Tau*J/24.;
                const FVector Rim(X-Radius*FMath::Cos(Angle),Head-Radius*FMath::Sin(Angle),-.064);
                const int32 K=Land.Vertex(Rim,FVector::UpVector,Base,Paving);
                if(J) Land.Indices.Append({Start,K,K-1});
            }
        }
        const double Stop=Pad.Square?Head+14.:Head;
        Mark(X,(Stop+274.)*.5,.23,274.-Stop,Yellow*.79f);
        Mark(X,Stop+1.,6.4,.21,Yellow*.83f);
    };
    constexpr double Centres[]={337.,449.,565.,713.,763.,903.,1031.,1159.,
        1258.,1321.,1438.,1650.,1731.,1799.};
    for(double X:Centres)
    {
        const double Head=X<1100.?218.:X==1731.?197.:209.;
        const double Radius=(X==1650. || X==1731.)?19.:12.5;
        PaveSpur({X,Head-Radius,2.*Radius,2.*Radius,0.,false});
    }
    constexpr FParkingSpur SouthBays[]={
#include "SouthSpurs.inl"
    };
    for(const auto& Pad:SouthBays) PaveSpur(Pad);

    // Access roads around the hangars. Small parking courts sit directly
    // on the flatter section of the graded terrace.
    Lane({{1122,562},{1205,492},{1262,449},{1338,425},{1540,424},
          {1897,430},{2164,428},{2412,421},{2542,424}},8.,true);
    Lane({{1302,436},{1311,504},{1324,575}},8.,true);
    Lane({{1782,428},{1784,485}},7.,true);
    Lane({{2110,429},{2116,493},{2120,572}},8.,true);
    Lane({{2529,425},{2531,508},{2501,564}},7.,true);
    Lane({{2619,407},{3070,412},{3192,421},{3390,420}},7.,true);
    Lane({{2857,412},{2862,493},{2863,566}},7.,true);
    Lane({{3065,413},{3081,556},{3082,568}},7.,true);
    Lane({{1314,486},{1759,485},{2120,487},{2512,484}},5.,true);

    // Flat parapet roofs and covered fronts break up the repetitive pitched
    // workshops. Keep the street, neighboring doors and driveways open.
    auto Office=[&](double X,double Y,double W,double D,double H)
    {
        const FLinearColor Wall=Color(0xb0aa99), Trim=Color(0xc9c9c1);
        const FLinearColor Membrane=Color(0xbebeb5)*(.95f+.2f*Noise(X,Y,60.));
        const double Half=W*.5, Side=D*.5;
        Land.Rect({X,Y,-.060},W+6.,D+7.,Tar*1.07f,Tarmac);
        Solid.Block({X,Y,(H-.2)*.5},{W,D,H+.2},Wall);
        Solid.Block({X,Y,H+.06},{W+.2,D+.2,.16},Membrane);
        for(double Sign:{-1.,1.})
        {
            Solid.Block({X,Y+Sign*Side,H+.17},{W+.3,.26,.49},Trim);
            Solid.Block({X+Sign*Half,Y,H+.17},{.24,D,.49},Trim);
            for(double Z=H-1.65;Z>1.75;Z-=3.25)
                Solid.Block({X,Y+Sign*Side,Z},{W-2.,.13,1.27},Glass);
            const int32 Bays=FMath::CeilToInt(W/4.6);
            for(int32 J=1;J<Bays;++J)
                Solid.Block({X-Half+W*J/Bays,Y+Sign*(Side+.09),H*.5},{.46,.28,H},Wall);
        }
        Solid.Block({X+W*.19,Y-Side-1.3,3.1},{W*.32,3.8,.28},Trim);
        for(double Sign:{-1.,1.})
            Solid.Block({X+W*(.19+.14*Sign),Y-Side-2.86,1.5},{.2,.2,3.2},Wall);
        for(int32 J=0;J<3;++J)
        {
            const double Unit=X-Half+4.+3.3*J;
            Solid.Block({Unit,Y+1.7,H+.73},{2.5,3.3,1.22},Color(0x939691));
            Solid.Drum({Unit,Y+1.7,H+1.38},.83,.14,Color(0x55585a),10);
        }
    };
    // Keep aisle widths and the roof equipment independent of aircraft
    // randomisation. All court coordinates lie inside the graded area.
    for(double X:{1484.,1673.,2017.,2337.,2660.,3112.})
    {
        Land.Rect({X,529.,-.072},32.,53.,Tar*1.21f,Tarmac);
        Land.Rect({X,561.,-.071},6.,14.,Tar,Tarmac);
        FRandomStream Lots(FMath::RoundToInt(X*9.));
        for(double S:{-1.,1.})
        for(int32 I=0;I<14;++I)
        {
            const double Y=507.+3.15*I;
            const double Bay=X+S*10.;
            Mark(Bay,Y,5.9,.13,Bone*.72f);
            if(I==13 || Lots.FRand()<.49f) continue;
            constexpr uint32 Paints[]={0x595d60,0xbeb6a5,0x888e8b,0x384658,0x76423f,0xb5b5ae};
            const auto Finish=Color(Paints[Lots.RandRange(0,5)]);
            const double A=Bay+Lots.FRandRange(-.35f,.35f), B=Y+1.55;
            Solid.Block({A,B,.18},{4.15,1.64,.52},Color(0x242320));
            Solid.Block({A,B,.69},{4.58,1.83,.61},Finish);
            Solid.Block({A-.25*S,B,1.21},{2.72,1.63,.45},Glass*.6f);
            Solid.Block({A-.31*S,B,1.47},{2.24,1.68,.09},Finish);
        }
    }
    Office(1362.,520.,47.,24.,7.8);
    Office(1609.,516.,52.,19.,7.1);
    Office(1959.,518.,44.,29.,6.9);
    Office(2182.,522.,65.,32.,8.8);
    Office(2371.,525.,43.,18.,4.5);
    Office(2739.,518.,53.,26.,6.9);
    Office(3031.,461.,47.,27.,4.2);
    Office(3210.,461.,62.,37.,8.8);
    Office(3255.,527.,43.,26.,4.5);
}

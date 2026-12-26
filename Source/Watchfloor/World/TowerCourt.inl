// Andersen.wft and the ODbL guam.json ring place one 50 m tower here.
// The adjoining 53.5 x 16.2 m block follows the neighbouring mapped lot.
// Recessed glazing, awnings and the court finish are illustrative.
{
    constexpr double TX=1553.18, TY=634.49;
    Model(TEXT("tower_andersen"),{TX,TY,0.},90.);
    // The base office of the original model now faces the west access
    // road. Set the foundation through the last gently graded terrain row.
    Solid.Block({1548.5,624.9,-.17},{24.6,32.8,.34},Cement*.85f);
    Land.Rect({1531.4,620.,-.071},12.4,6.7,Tar,Tarmac);
    Land.Rect({1558.,600.,-.072},7.,24.,Tar,Tarmac);
    Land.Rect({1588.,610.,-.074},66.,28.,Cement*.83f,Paving);
    constexpr double Angle=-.72;
    const double Radians=FMath::DegreesToRadians(Angle);
    const FVector E(FMath::Cos(Radians),FMath::Sin(Radians),0.);
    const FVector S(-E.Y,E.X,0.);
    auto At=[&](double X,double Y,double Z)
    {
        return FVector(1591.94,612.77,Z)+E*X+S*Y;
    };
    auto Panel=[&](double X,double Y,double Z,double L,double D,double H,FLinearColor Hue)
    {
        Solid.Block(At(X,Y,Z),{L,D,H},Hue,Angle);
    };
    const auto Chalk=Color(0xd6d4c9), Aggregate=Color(0xaaa99c);
    const auto Recess=Color(0x3b4b50), Rail=Color(0x7a8382);
    // Two recessed storeys and a lower service wing under a membrane
    // roof. Use different bay widths on the gallery and stair enclosure.
    Panel(-5.7,0.,3.41,41.5,15.36,7.18,Aggregate);
    Panel(-5.7,0.,7.12,42.1,16.19,.27,Chalk);
    Panel(20.81,0.,2.11,11.66,15.17,4.58,Aggregate*.91f);
    Panel(20.86,0.,4.51,11.63,15.8,.28,Chalk*.91f);
    for(double Side:{-1.,1.})
    {
        Panel(-5.7,Side*7.95,7.34,41.99,.19,.39,Rail);
        for(int32 Floor=0;Floor<2;++Floor)
        {
            const double H=2.08+3.19*Floor;
            for(int32 Bay=0;Bay<10;++Bay)
            {
                const double X=-24.4+4.11*Bay;
                Panel(X,Side*7.71,H,3.43,.17,1.87,Recess*(.82f+.08f*(Bay%4)));
                Panel(X,Side*7.84,H,.12,.14,1.89,Chalk);
            }
            Panel(-5.7,Side*8.,H+1.06,41.72,.94,.17,Chalk);
        }
        for(int32 I=0;I<=10;++I)
            Panel(-26.45+4.11*I,Side*7.76,3.45,.36,.48,7.2,Chalk*.96f);
        Panel(20.87,Side*7.62,2.18,8.57,.21,1.4,Rail*.48f);
        for(int32 I=0;I<4;++I)
            Panel(20.87,Side*7.79,1.75+I*.29,8.82,.19,.12,Rail);
    }
    // Entrance on the end facing the tower. The awning sits just
    // inside the walkway. Neither the stair nor its posts cross a road.
    Panel(-26.49,0.,1.37,.26,3.8,2.86,Recess);
    Panel(-27.86,0.,3.06,3.36,6.24,.29,Chalk);
    for(double Y:{-2.73,2.73})
        Panel(-29.18,Y,1.43,.21,.21,3.18,Rail);
    for(double X:{-21.,7.,11.})
    {
        const auto Unit=At(X,2.19,7.22);
        Detail.Vent(Unit.X,Unit.Y,Unit.Z,1.13);
    }
}

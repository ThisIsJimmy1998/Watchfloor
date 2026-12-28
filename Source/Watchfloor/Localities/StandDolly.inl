// Parked service trolley. The stand point is the original tyre datum.
// Keep both trucks on the same 3.70 x 1.61 m pad and reuse the solid batch.
void StandDolly(const FBackdrop& W,FVector Centre)
{
    constexpr int Gold=0xb19555,Sun=0xc8aa66,Trim=0x77603b,Seal=0x343831;
    constexpr int Cover=0x5d6558,Steel=0x858981,Tyre=0x332e2a;
    auto Block=[&](double X,double Y,double Z,double L,double B,double H,int Tint)
    {
        W.Box(Centre+FVector(X,Y,Z),{L,B,H},Surface(Tint));
    };
    auto Face=[&](FVector A,FVector B,FVector C,FVector D,int Hue)
    {
        const auto P=Centre+W.Shift;
        const FVector Corners[]={P+A,P+B,P+C,P+D};
        W.World.RoadFace(Corners,FVector::CrossProduct(B-A,D-A).GetSafeNormal(),Surface(Hue),false);
    };
    // Cast frame, sprung axles, step and the recessed service cabinet.
    Block(0,0,.293,3.10,1.08,.139,Trim);
    Block(0,0,.512,3.13,1.136,.36,Gold);
    Block(0,0,.684,3.14,1.36,.069,Sun);
    for(double X:{-.849,.849})
    {
        Block(X,0,.242,.097,1.32,.104,Seal);
        for(double D:{1.,-1.})
        {
            const double Y=D*.68;
            // Radial profiles run across the shoulder, sidewall, recessed
            // hub and centre cap. Reverse winding on the far wheel.
            constexpr double Profile[][2]={{-.105,.006},{-.105,.216},{-.074,.252},
                {.075,.252},{.103,.224},{.103,.145},{.108,.121},{.097,.106},
                {.089,.063},{.116,.055},{.116,.002}};
            constexpr int Hue[]={Tyre,Tyre,0x292b29,Tyre,0x393c39,Trim,Steel,Sun,Seal,Steel};
            auto Point=[&](int I,int K)
            {
                const double Angle=D*6.283185307179586*I/14.;
                return FVector(X+Profile[K][1]*std::sin(Angle),Y+D*Profile[K][0],
                               .252+Profile[K][1]*std::cos(Angle));
            };
            for(int I=0;I<14;++I) for(int K=0;K<10;++K)
                Face(Point(I,K),Point(I+1,K),Point(I+1,K+1),Point(I,K+1),Hue[K]);
            Block(X,Y,.558,.692,.25,.068,Gold);
            for(double End:{-1.,1.})
            {
                Block(X+End*.316,Y,.467,.048,.245,.19,Trim);
                Block(X+End*.239,D*.801,.559,.109,.008,.038,0xe6d6a6);
            }
        }
    }
    // Roll-formed upper housing, inspection lids and raised retaining straps.
    auto Rib=[&](double A,double B,double R,int Pigment)
    {
        const double Y=.177;
        for(double D:{-1.,1.})
        {
            auto Point=[&](double X,int I)
            {
                const double Angle=1.5707963267948966*I/4.;
                return FVector(X,D*(Y+R*std::cos(Angle)),.883+R*std::sin(Angle));
            };
            for(int I=0;I<4;++I)
                Face(Point(A*D,I),Point(A*D,I+1),Point(B*D,I+1),Point(B*D,I),Pigment);
            for(double S:{-1.,1.})
            {
                const double X=S>0.?B:A;
                const auto P=Centre+W.Shift;
                FVector End[6];
                End[0]=P+FVector(X,D*Y,.883);
                for(int I=0;I<=4;++I) End[I+1]=P+Point(X,D==S?I:4-I);
                W.World.RoadFace(End,{S,0.,0.},Surface(Pigment),false);
            }
        }
        Block((A+B)*.5,0,.795,B-A,(Y+R)*2.,.176,Pigment);
        Block((A+B)*.5,0,.883+.5*R,B-A,2.*Y,R,Pigment);
    };
    Rib(-1.544,1.544,.065,Cover);
    for(double D:{-1.,1.})
    {
        for(double X:{.496,1.254}) Rib(D*X-.036,D*X+.036,.082,Steel);
        Block(D*1.549,0,.812,.022,.437,.179,Seal);
        Block(D*1.615,0,.342,.139,.22,.105,Steel);
        Block(D*1.751,0,.342,.198,.125,.081,Seal);
        Block(0,D*.582,.492,.84,.043,.28,Trim);
        Block(0,D*.607,.492,.802,.026,.236,Gold);
        for(int J=0;J<4;++J) Block(-.12,D*.626,.422+.045*J,.419,.018,.021,Seal);
        Block(.284,D*.633,.529,.12,.04,.042,Steel);
        for(int J=0;J<3;++J)
        {
            const double X=-1.+J;
            Block(X,D*.456,.723,.917,.328,.02,Trim);
            Block(X,D*.456,.735,.894,.309,.02,Gold);
            Block(X+.396,D*.456,.75,.047,.165,.023,Steel);
        }
        for(double Side:{-1.,1.})
        {
            Block(D*1.538,Side*.507,.512,.131,.164,.251,Trim);
            Block(D*1.609,Side*.507,.526,.025,.119,.091,D<0?0xb74126:0xd88b28);
        }
    }
}

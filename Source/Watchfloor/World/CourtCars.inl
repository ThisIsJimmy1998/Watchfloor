// Terrace parking is visible from the runway. Keep every existing stall,
// orientation, colour and clearance, using the same batch as the offices.
const auto ParkCar=[&](double CenterX,double CenterY,double Facing,FLinearColor Finish,bool Hatch)
{
    const auto Black=Color(0x202228), Hub=Color(0x9e9e99), Glaze=Color(0x304650);
    const auto Position=[&](double U,double V,double Z)
    {
        return FVector(CenterX+Facing*U,CenterY+Facing*V,Z-.072);
    };
    // Sew the skirt around four wheel arches. The lower edge follows
    // the tyre cutout and the upper edge tapers at the bumper corners.
    struct FSta { double X,W,Arch,Top; };
    const FSta Rows[]={
        {-2.29,.683,.274,.771},{-2.18,.838,.214,.887},{-1.762,.891,.183,.952},
        {-1.744,.894,.422,.955},{-1.612,.899,.612,.964},{-1.392,.909,.69,.978},
        {-1.177,.912,.614,.976},{-1.039,.912,.42,.969},{-1.018,.913,.166,.969},
        {1.018,.913,.166,.924},{1.039,.912,.42,.92},{1.177,.912,.614,.915},
        {1.392,.908,.69,.896},{1.612,.9,.612,.868},{1.744,.891,.422,.845},
        {1.762,.887,.2,.842},{2.157,.84,.214,.723},{2.29,.665,.284,.625}
    };
    for(int I=1;I<int(UE_ARRAY_COUNT(Rows));++I)
    {
        const auto& A=Rows[I-1];
        const auto& B=Rows[I];
        for(double Side:{-1.,1.})
        {
            auto Point=[&](FSta At,int K)
            {
                const double W=K==2?At.W-.109:At.W;
                return Position(At.X,Side*W,K==0?At.Arch:K==1?At.Top-.125:At.Top);
            };
            const auto& L=Side<0.?A:B;
            const auto& R=Side<0.?B:A;
            Solid.Quad(Point(L,0),Point(R,0),Point(R,1),Point(L,1),Finish*.78f,Paint,.58f);
            Solid.Quad(Point(L,1),Point(R,1),Point(R,2),Point(L,2),Finish,Paint,.49f);
        }
        Solid.Quad(Position(A.X,.109-A.W,A.Top),Position(B.X,.109-B.W,B.Top),
            Position(B.X,B.W-.109,B.Top),Position(A.X,A.W-.109,A.Top),Finish,Paint,.49f);
    }
    const double Z=Hatch?1.515:1.435, Aft=Hatch?-1.472:-1.062;
    const double Heel=Hatch?-1.808:-1.65;
    auto Roof=[&](double X,double Y){return Position(X,Y,Z);};
    Solid.Quad(Roof(Aft,-.623),Roof(.469,-.623),Roof(.469,.623),Roof(Aft,.623),Finish,Paint,.48f);
    Solid.Quad(Position(1.198,-.788,.914),Position(1.198,.788,.914),Roof(.469,.623),
               Roof(.469,-.623),Glaze*1.3f,Paint,.21f);
    Solid.Quad(Position(Heel,.784,.95),Position(Heel,-.784,.95),Roof(Aft,-.623),
               Roof(Aft,.623),Glaze,Paint,.24f);
    for(double S:{-1.,1.})
    {
        const auto E=Rows[S<0.?0:UE_ARRAY_COUNT(Rows)-1];
        const double X=E.X;
        Solid.Quad(Position(X,-S*E.W,E.Arch),Position(X,S*E.W,E.Arch),
            Position(X,S*(E.W-.109),E.Top),Position(X,-S*(E.W-.109),E.Top),Finish*.76f);
        Solid.Quad(Position(X+S*.006,-S*.41,.32),Position(X+S*.006,S*.41,.32),
            Position(X+S*.006,S*.35,.51),Position(X+S*.006,-S*.35,.51),Black);
        Solid.Quad(Position(X+S*.012,-S*.20,.341),Position(X+S*.012,S*.20,.341),
            Position(X+S*.012,S*.20,.456),Position(X+S*.012,-S*.20,.456),Hub);
        // Side windows and painted pillars, then a slim belt moulding.
        auto SideGlass=[&](double U,double V)
        {
            const double D=Heel+(1.198-Heel)*U;
            const double Top=Aft+(.469-Aft)*U;
            const double Low=.95-.036*U,Edge=.784+.004*U;
            return Position(D+(Top-D)*V,S*(Edge+(.623-Edge)*V),Low+(Z-Low)*V);
        };
        const double Breaks[]={0.,.053,.502,.529,.964,1.};
        for(int J=0;J<5;++J)
        {
            const double A=Breaks[J+(S>0.)],B=Breaks[J+(S<0.)];
            Solid.Quad(SideGlass(A,0.),SideGlass(B,0.),SideGlass(B,1.),SideGlass(A,1.),
                J%2?Glaze*.72f:Finish,Paint,J%2?.21f:.68f);
        }
        Solid.Quad(Position(S*.989,S*.915,.294),Position(-S*.989,S*.915,.294),
                   Position(-S*.989,S*.915,.336),Position(S*.989,S*.915,.336),Black);
        Solid.Block(Position(.9,S*.851,.993),{.135,.128,.082},Finish);
        for(double T:{-1.,1.})
        {
            Solid.Block(Position(S*2.192,T*.612,S>0.?.581:.684),
                {.188,.267,.131},Color(S>0.?0xe2dcc3:0xb73227));
            // Three concentric vertex rings, with a dark inner tyre and
            // a bright recessed steel centre. Drop the bottom onto the slab.
            const int Base=Solid.P.Num();
            constexpr int Segments=12;
            for(int Ring=0;Ring<3;++Ring)
            for(int K=0;K<Segments;++K)
            {
                const double A=Tau*K*T/Segments, X0=FMath::Cos(A), Z0=FMath::Sin(A);
                const double R=Ring==2?.167:.312;
                const auto P=Position(S*1.392+X0*R,T*(Ring==0?.681:Ring==1?.898:.912),.312+Z0*R);
                const FVector N=Ring==0?FVector(Facing*X0,0.,Z0):FVector(0.,Facing*T,0.);
                Solid.Vertex(P,N,Ring==2?Hub:Black,Paint,Ring==2?.41f:.9f);
            }
            for(int K=0;K<Segments;++K)
            {
                for(int Ring=0;Ring<2;++Ring)
                {
                    const int I=Base+Ring*Segments+K,J=Base+Ring*Segments+(K+1)%Segments;
                    Solid.Indices.Append({I,J+Segments,I+Segments,I,J,J+Segments});
                }
                const int C=Base+2*Segments;
                if(K>=2) Solid.Indices.Append({C,C+K-1,C+K});
            }
        }
    }
};

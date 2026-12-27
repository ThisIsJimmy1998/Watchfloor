// Rounded concrete returns where the two cross-field links meet the
// southern taxiway. Keep the surveyed centrelines and apron elevations.
// All four corners use the same local coordinates, mirrored on the left.
for(const double Junction : {1532.,2139.})
{
    const bool East=Junction>2000.;
    const double Half=East?21.5:17.;
    const double Top=20.5;
    const double Bend=East?11.:9.;
    for(const double Side : {-1.,1.})
    {
        const auto Point=[&](double Across,double Back,double Z)
        {
            const double X=Junction+Side*Across;
            const double Y=274.+FMath::Max(0.,1547.-X)*(2./745.)+
                FMath::Max(0.,X-2139.)/1068.;
            return FVector(X+(East?4.*Back/274.:0.),Y-Back,Z);
        };
        const auto Corner=[&](double Angle,double Radius,double Z)
        {
            return Point(Half+Bend-Radius*FMath::Cos(Angle),
                         Top+Bend-Radius*FMath::Sin(Angle),Z);
        };
        const auto Guide=[&](double Angle,double Radius,double Z)
        {
            constexpr double Run=44.;
            return Point(Run-Radius*FMath::Cos(Angle),Run-Radius*FMath::Sin(Angle),Z);
        };
        const auto Ribbon=[&](const auto& Curve,double R1,double R2,double Z,FLinearColor Tint,int Kind)
        {
            const int N=Kind==Paint?32:20;
            for(int I=0;I<N;++I)
            {
                const double A=Tau*.25*I/N,B=Tau*.25*(I+1)/N;
                const auto P=Curve(A,R1,Z),Q=Curve(B,R1,Z),R=Curve(B,R2,Z),T=Curve(A,R2,Z);
                if(Side>0.) Land.Quad(P,Q,R,T,Tint,Kind,.76f);
                else Land.Quad(T,R,Q,P,Tint,Kind,.76f);
            }
        };
        const int32 Pivot=Land.Vertex(Point(Half-.45,Top-.45,-.034),
            FVector::UpVector,Cement*.91f,Paving,.76f);
        for(int I=0;I<=20;++I)
        {
            const int32 K=Land.Vertex(Corner(Tau*.25*I/20.,Bend,-.034),
                FVector::UpVector,Cement*.80f,Paving,.76f);
            if(I && Side>0.) Land.Indices.Append({Pivot,K,K-1});
            if(I && Side<0.) Land.Indices.Append({Pivot,K-1,K});
        }
        Ribbon(Corner,Bend-2.,Bend,-.052,Color(0x79766d),Paving);
        Ribbon(Corner,Bend+.28,Bend+.44,-.013,Bone,Paint);
        Ribbon(Corner,Bend+.75,Bend+.89,-.013,Yellow,Paint);
        // Slightly darkened tire paths drift into the join on either side
        // of the yellow turning line. Leave the insets on the main lanes.
        for(const double Offset : {-3.6,3.6})
            Ribbon(Guide,43.4+Offset,44.6+Offset,-.032,Cement*.79f,Paving);
        Ribbon(Guide,43.85,44.15,-.004,Yellow*.89f,Paint);
    }
}

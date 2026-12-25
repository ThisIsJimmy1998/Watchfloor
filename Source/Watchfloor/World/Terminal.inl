// Puerto Princesa passenger hall. Keep the covered walkways and skylights
// registered with the bridge details. The mullions, shade fins and sheet
// seams are lightweight visual details within the modelled roof envelope.
{
    const FLinearColor Ivory=Color(0xd9d2bf);
    const FLinearColor Steel=Color(0x616b6c);
    Solid.Block({346.,-364.,7.41},{203.,68.,15.},Color(0xb2ac96));
    Solid.Block({346.,-329.,2.4},{195.,2.3,5.},Color(0x727168));
    for(int32 I=0;I<25;++I)
    {
        const double X=252.4+I*7.8;
        const float Exposure=.92f+.46f*Noise(X,0.,8.);
        Solid.Block({X,-329.,9.2},{7.82,2.3,8.6},Glass*Exposure);
        Solid.Block({X-3.9,-327.6,7.33},{.55,1.35,14.8},Ivory);
        for(double Offset:{-1.95,0.,1.95})
            Solid.Block({X+Offset,-327.8,9.2},{.12,.25,8.8},Steel);
        if(I%3==1) Solid.Block({X,-327.74,1.65},{4.1,.26,3.47},Glass*.63f);
    }
    for(double Z:{5.,8.15,11.6,13.43})
        Solid.Block({346.,-327.42,Z},{196.,1.48,.23},Ivory);
    for(int32 K=0;K<4;++K)
    {
        const double X=270.+51.*K;
        // A continuous slatted sun screen below the high roof casts a
        // deeper shadow on the glazing than a painted strip would.
        Solid.Block({X,-363.,16.2},{50.6,76.,2.8},Color(0xb7b8b3));
        Solid.Block({X,-363.,18.3},{14.,51.,1.7},Glass);
        Solid.Block({X,-325.,16.07},{50.9,1.8,1.78},Steel);
        for(int J=0;J<6;++J)
            Solid.Block({X,-323.98,15.27+J*.31},{50.9,.66,.13},Ivory);
        Solid.Block({X,-324.,14.92},{51.,6.6,.22},Bone);
        for(int J=0;J<25;++J)
        {
            const double U=X-24.+2.*J;
            const float Shade=1.f+.23f*Noise(U,-386.,2.8);
            Solid.Quad({U-1.,-401.,17.615},{U+1.,-401.,17.615},
                       {U+1.,-325.,17.615},{U-1.,-325.,17.615},Color(0xb9b9b2)*Shade,Paint,.63f);
        }
        Solid.Block({X,-314.,5.9},{4.,32.,4.1},Bone);
        Solid.Block({X-4.,-297.,4.9},{10.,6.,6.},Color(0x828887));
        Detail.TerminalBridge(X,K);
        constexpr const TCHAR* Civil[]={TEXT("visit_airlinerblue"),TEXT("visit_airlineryellow"),
                                       TEXT("visit_commuter"),TEXT("visit_airlinerred")};
        Stand(X,-253.,-1.,Civil[K]);
        for(double S:{-1.,1.})
        {
            for(int J=0;J<7;++J)
                Mark(X+S*22.7,-301.+2.8*J,3.4,.19,Yellow,35.*S);
            // A shadowed underside and bright parapet on the road side.
            Solid.Block({X+S*16.,-404.5,3.48},{.35,.35,7.19},Ivory);
        }
        Solid.Block({X,-402.2,7.04},{51.,8.8,.39},Steel);
        Solid.Block({X,-402.2,7.33},{51.,9.2,.25},Ivory);
    }
    for(double X:{226.,467.})
    {
        const double D=(X==226.?1.:-1.);
        Solid.Block({X,-372.,3.38},{26.,39.,7.},Color(0xb4ad96));
        Solid.Block({X,-372.,6.94},{27.,40.,.37},Ivory);
        Solid.Block({X+17.*D,-363.,3.1},{10.,8.,6.41},Steel);
        for(double U:{-8.,0.,8.})
        {
            Solid.Block({X+U,-352.4,2.25},{5.4,.28,4.63},Steel);
            Solid.Block({X+U,-351.8,4.79},{5.9,1.8,.26},Ivory);
            Detail.Vent(X+U,-380.,7.12,1.32);
        }
        Detail.Van(X,-342.,1);
    }
}

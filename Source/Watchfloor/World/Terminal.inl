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
    // The original airfield-terminal.js uses ten chords and eight pairs
    // of roof lights. Fit them to this shorter hall at the existing crest.
    // Panel edges share the same chords, including the cast shadow mesh.
    Solid.Block({346.5,-363.,15.93},{204.,76.,2.26},Color(0xb7b8b3));
    const auto Vault=[](double U,int32 Chord)
    {
        const double Angle=Chord*UE_DOUBLE_PI/10.;
        return FVector(U,-363.-38.*FMath::Cos(Angle),17.30+1.85*FMath::Sin(Angle));
    };
    const FLinearColor Aluminium=Color(0xc7cbc9);
    const FLinearColor Frost=Color(0xa1b8be);
    const FLinearColor Frame=Color(0x70797b);
    for(int32 J=0;J<10;++J)
    {
        const bool Light=J==2 || J==3 || J==6 || J==7;
        for(int32 Bay=0;Bay<8;++Bay)
        {
            const double U=257.25+25.5*Bay;
            auto Sheet=[&](double From,double To,FLinearColor Tint,float Finish)
            {
                Solid.Quad(Vault(U+From,J),Vault(U+To,J),
                           Vault(U+To,J+1),Vault(U+From,J+1),Tint,Paint,Finish);
            };
            for(int32 Side:{-1,1})
            {
                for(int32 Panel=0;Panel<5;++Panel)
                {
                    const double Mid=Side*(2.85+2.2*Panel);
                    const float Shade=.98f+.18f*Noise(U+Mid,-386.,2.8)+.05f*Noise(U+Mid,J*7.,16.);
                    Sheet(Mid-1.1,Mid+1.1,Color(0xb9b9b2)*Shade,.61f);
                }
            }
            if(Light)
            {
                Sheet(-1.75,-1.55,Frame,.55f);
                Sheet(-1.55,-.08,Frost,.32f);
                Sheet(-.08,.08,Aluminium,.45f);
                Sheet(.08,1.55,Frost,.32f);
                Sheet(1.55,1.75,Frame,.55f);
            }
            else Sheet(-1.75,1.75,Color(0xb9b9b2),.63f);
        }
        // Close each end down to the soffit without overlapping the skin.
        for(int32 Side:{-1,1})
        {
            const double U=346.5+Side*102.;
            const FVector A=Vault(U,Side>0?J+1:J);
            const FVector B=Vault(U,Side>0?J:J+1);
            Solid.Quad({A.X,A.Y,17.06},A,B,{B.X,B.Y,17.06},Aluminium,Paint,.62f);
        }
    }
    for(double Y:{-401.,-325.})
        Solid.Block({346.5,Y,17.18},{204.,.33,.26},Aluminium);
    for(int32 K=0;K<4;++K)
    {
        const double X=270.+51.*K;
        // A continuous slatted sun screen below the high roof casts a
        // deeper shadow on the glazing than a painted strip would.
        Solid.Block({X,-325.,16.07},{50.9,1.8,1.78},Steel);
        for(int J=0;J<6;++J)
            Solid.Block({X,-323.98,15.27+J*.31},{50.9,.66,.13},Ivory);
        Solid.Block({X,-324.,14.92},{51.,6.6,.22},Bone);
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

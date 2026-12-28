// Included in FFlightWorldData::Surroundings after vegetation placement.
// The surveyed rectangle describes the roof. Set walls inside its edges so
// that the eaves cast a real shadow without enlarging neighbouring lots.
{
    constexpr uint32 Pampanga[]={0xb2aba0,0xa84f39,0x868a8a,0xb05240,0x526f82,0x975b48,0xa9a9a5,0x8c918f};
    constexpr uint32 Palawan[]={0xc6c7bf,0xb55439,0x8a919a,0xc6bba8,0x44839f,0x9c493e,0xbabcb8,0xb4a995};
    constexpr uint32 Guam[]={0xc4c3b6,0xaca69a,0xbabcb6,0xbec6c4,0x92999b,0xc9c5ba,0x89918b,0xa4a7a4};
    constexpr uint32 SheetSteel[]={0x989d99,0xadaba1,0x87969a,0x857b70,0x668095,0xa79c8e,0x92918d,0xb6b6af};
    constexpr uint32 Plaster[]={0xb9ad97,0xa49377,0x929793,0xc7c2ae,0xada795,0x8b816c,0x9caeab,0xbf9b79};
    FAirsideDetail Detail{Solid,Land};
    auto Home = [&](const FFieldAtlas::FBuilding& House,bool Small)
    {
        const double X=House.X,Y=House.Y;
        const bool Turn=House.Width>House.Length;
        const double L=FMath::Max(House.Length,House.Width), W=FMath::Min(House.Length,House.Width);
        const double Yaw=House.Yaw+(Turn?90.:0.);
        if(W<2.5 || Obstructs(X,Y) || Shore(X,Y)<FMath::Max(24.,.56*L)) return;
        if((FMath::Abs(Y)<95. || (Scene==2 && FMath::Abs(Y+550.)<95.)) && X<0.) return;
        const double Angle=FMath::DegreesToRadians(Yaw);
        const FVector U(FMath::Cos(Angle),FMath::Sin(Angle),0.),V(-U.Y,U.X,0.),Up=FVector::UpVector;
        const FVector DX=U*(L*.497), DY=V*(W*.497);
        const double Z=SurfaceHeight(X,Y);
        double Low=Z,High=Z;
        for(double S:{-1.,1.}) for(double T:{-1.,1.})
        {
            const FVector P=DX*S+DY*T;
            if(Obstructs(X+P.X,Y+P.Y) || Shore(X+P.X,Y+P.Y)<6.) return;
            const double Corner=SurfaceHeight(X+P.X,Y+P.Y);
            Low=FMath::Min(Low,Corner); High=FMath::Max(High,Corner);
        }
        if(High-Low>(Small?3.6:8.)) return;
        if(Scene==0) FarmMargin(X,Y,Angle,L*.49,W*.49,false);

        // Keep each parcel's appearance stable if the footprint list changes.
        const uint32 Key=uint32(FMath::RoundToInt(X*16.))*0x85ebca6bu ^
                         uint32(FMath::RoundToInt(Y*16.))*0xc2b2ae35u;
        FRandomStream Finish(int32(Key&0x7fffffffu));
        const double Area=L*W;
        const bool Shed=Area>820. || (L>28. && L>2.4*W);
        const double Distance=FMath::Max3(-X,FMath::Abs(Y),X-(Scene==2?6900.:5550.));
        const bool Close=!Small && Distance<(Scene==2?1120.:730.);
        const bool Middle=!Small && Distance<1320.;
        const bool Warehouse=!Small && Shed && Distance<1460.;
        const bool Storeys=!Shed && Area>72. && Finish.FRand()<(Scene==1?.34f:.19f);
        const double WallHeight=House.Height>=3.f ? FMath::Min(double(House.Height),58.) :
            Shed ? FMath::Clamp(W*.26+1.45,4.,10.) : (Storeys?6.1:3.03)+Finish.FRandRange(-.26f,.58f);
        const double H=FMath::Max(High-Z+2.45,WallHeight);
        const FVector Foot(X,Y,Z+H);
        const double Rise=Z+H-Low+.62;
        const float District=Noise(X,Y,227.);
        const int32 Sheet=Finish.RandRange(0,7);
        const uint32* Palette=Shed?SheetSteel:Scene==0?Pampanga:Scene==1?Palawan:Guam;
        FLinearColor Metal=Color(Palette[Sheet])*(Finish.FRandRange(.75f,1.14f)+District*.22f);
        if(Scene<2 && !Shed)
        {
            // Newer sheet metal and oxide red tiles cluster along adjacent
            // streets. Keep a minority of older roofs within each group.
            const float Row=Noise(X,Y,97.)+.42f*Noise(X,Y,35.);
            const float Mix=FMath::Clamp(.24f+1.6f*FMath::Abs(Row),0.f,.73f);
            if(Key%5u!=2u)
                Metal=FMath::Lerp(Metal,Color(Row>.062f?0xb3553d:0xa7b0b1),Mix*.67f);
        }
        const FLinearColor Wall=Color(Plaster[Finish.RandRange(0,7)])*Finish.FRandRange(.67f,.98f);
        const bool Flat=!Small && !Shed && W>6. && (WallHeight>10. ||
            Finish.FRand()<(Scene==2?.62f:Scene==1?.18f:.08f));
        const double Pitch=Flat?0.:FMath::Clamp(W*(Shed?.09:Finish.FRandRange(.132f,.218f)),.55,3.25);
        const double Setback=Flat || Shed || Finish.FRand()<(Small?.60f:.43f) ? 0. :
            FMath::Min(.34*L,W*Finish.FRandRange(.26f,.53f));
        const FVector Ridge=Foot+Up*Pitch, Apex=DX-U*Setback;
        const double Eave=Small || Flat?0.:FMath::Min(.55,.058*W);
        const FVector A=DX-U*Eave,B=DY-V*Eave;
        // Older corrugated and coated roofing scatters light over a wider
        // angle than fresh sheet metal. Use a separate per-lot stream so
        // appearance changes never move a window, door or navigation light.
        FRandomStream Patina(int32((Key^0x35f67a91u)&0x7fffffffu));
        const bool Fresh=Patina.FRand()<(Shed?.34f:.14f);
        const float Matte=Fresh?Patina.FRandRange(.45f,.55f):Patina.FRandRange(.61f,.77f);
        const FLinearColor Trim=Metal*.46f;
        const FLinearColor Pane=Color(0x34484c)*Finish.FRandRange(.57f,1.14f);

        // Four walls share their upper edge with the gable triangles.
        // Tint the lower courses for contact darkening and rain staining.
        auto Face=[&](FVector Out,FVector Half,FVector Normal,bool Gable)
        {
            const FVector Top=Foot+Out;
            const int32 K=Solid.Vertex(Top-Half-Up*Rise,Normal,Wall*.48f,Paint);
            Solid.Vertex(Top+Half-Up*Rise,Normal,Wall*.48f,Paint);
            Solid.Vertex(Top+Half,Normal,Wall,Paint);
            Solid.Vertex(Top-Half,Normal,Wall,Paint);
            Solid.Indices.Append({K,K+2,K+1,K,K+3,K+2});
            if(Gable)
            {
                Solid.Vertex(Top+Up*Pitch,Normal,Wall*.72f,Paint);
                Solid.Indices.Append({K+3,K+4,K+2});
            }
        };
        for(double S:{-1.,1.})
        {
            Face(A*S,B*S,U*S,!Flat && Setback==0.);
            Face(B*S,-A*S,V*S,false);
            if(Flat) continue;
            const FVector Tip=Ridge+S*Apex,Edge=Foot+S*DY;
            // Parallel seams in corrugated sheeting, with occasional repairs.
            const int32 Count=Small && Distance<690. && L>7. && Key%3u!=0u?2:
                    Shed && !Small ? FMath::Clamp(FMath::RoundToInt(L/5.2),3,18)
                    : Close ? FMath::Clamp(FMath::RoundToInt(L/3.3),2,7) : 1;
            for(int32 I=0;I<Count;++I)
            {
                const double M0=S*(2.*I/Count-1.), M1=S*(2.*(I+1)/Count-1.);
                const float Tone=Count>1?Finish.FRandRange(.78f,1.10f):1.f;
                const float SheetFinish=Matte+Patina.FRandRange(-.036f,.036f);
                Solid.Quad(Ridge+Apex*M0,Ridge+Apex*M1,Edge+DX*M1,Edge+DX*M0,
                    Metal*Tone*(Small && ((Key>>6)%6u)==0u && S<0.?.76f:1.f),FAirsideDetail::SheetRoof,SheetFinish);
            }
            if(Setback>0.)
            {
                const FVector P=Foot+S*(DX-DY),Q=Foot+S*(DX+DY);
                const FVector Normal=FVector::CrossProduct(Q-P,Tip-P).GetSafeNormal();
                const int32 K=Solid.Vertex(P,Normal,Metal*.93f,Paint,Matte+.025f);
                Solid.Vertex(Q,Normal,Metal*.93f,Paint,Matte+.025f);
                Solid.Vertex(Tip,Normal,Metal*.93f,Paint,Matte+.025f);
                Solid.Indices.Append({K,K+2,K+1});
            }
            if(Middle && !Warehouse)
            {
                const FVector Down=Up*.21;
                Solid.Quad(Edge+DX*S-Down,Edge-DX*S-Down,Edge-DX*S,Edge+DX*S,Trim);
            }
        }
        // The small footprint set also contains houses. Treat near ones as
        // inhabited, leaving narrow outbuildings and distant sheds alone.
        if(Small)
        {
            if(L>=5. && W>=3.5 && Distance<900. && !Shed)
            {
                const double Side=Key&1u ? 1.:-1.;
                const FVector Front=Foot+Side*(B+V*.04);
                const FVector R=U*Side*FMath::Min(.89,.13*L),T=Up*.51;
                const FVector Mid=Front-A*.40-Up*1.42;
                Solid.Quad(Mid+R-T,Mid-R-T,Mid-R+T,Mid+R+T,Pane,Paint,.32f);
                const FVector J=U*Side*.49;
                const FVector Entry=Front+A*.42-Up*WallHeight;
                Solid.Quad(Entry+J,Entry-J,Entry-J+Up*2.1,Entry+J+Up*2.1,Trim);
                const FVector End=Foot+Side*(A+U*.04)-Up*1.48;
                const FVector Q=V*(Side*.69);
                Solid.Quad(End-Q-T,End+Q-T,End+Q+T,End-Q+T,Pane,Paint,.32f);
            }
            return;
        }
        // Close the underside of the overhang where the sloping panels
        // extend beyond the wall plane. Use the existing warehouse doors.
        if(!Flat) Solid.Quad(Foot-DX-DY,Foot-DX+DY,Foot+DX+DY,Foot+DX-DY,Trim);
        if(Warehouse)
        {
            Detail.FarmRoof(Foot,Ridge,Apex,DX,DY,H,Yaw,Metal);
            return;
        }
        if(Flat)
        {
            const FLinearColor Slab=Color(0x989992)*Finish.FRandRange(.78f,1.14f);
            Solid.Quad(Foot-DX-DY,Foot+DX-DY,Foot+DX+DY,Foot-DX+DY,Slab,Paint,.89f);
            if(Middle)
            {
                // Low parapets and an offset stair enclosure on flat decks.
                for(double S:{-1.,1.})
                {
                    const FVector Top=Foot+Up*.33;
                    Solid.Quad(Foot+S*(DY+DX),Foot+S*(DY-DX),Top+S*(DY-DX),Top+S*(DY+DX),Wall);
                    Solid.Quad(Foot+S*(DX-DY),Foot+S*(DX+DY),Top+S*(DX+DY),Top+S*(DX-DY),Wall);
                }
                const FVector Hut=Foot+DX*.45-DY*.43;
                Solid.Block(Hut+Up*.81,{FMath::Min(L*.37,4.3),2.2,1.64},Wall*.82f,Yaw);
                if(Close) Solid.Block(Foot-DX*.52+Up*.31,{1.5,1.1,.64},Slab*1.24f,Yaw);
            }
        }
        else if(Close)
        {
            const FVector Cap=Ridge+Up*.07;
            Solid.Quad(Cap-Apex-V*.14,Cap+Apex-V*.14,Cap+Apex+V*.14,Cap-Apex+V*.14,Metal*.71f);
        }

        // Separate bays, small window recesses and a shaded entrance break
        // up the blank ends visible as the camera crosses a neighbourhood.
        const double DoorSign=Finish.FRand()<.5f?-1.:1.;
        const int32 Floors=Close && WallHeight>=5.7?FMath::Min(4,FMath::FloorToInt(WallHeight/2.8)):1;
        const int32 Bays=Close ? FMath::Clamp(FMath::FloorToInt(L/3.6),2,6) : Middle?2:1;
        for(double S:{-1.,1.})
        {
            const FVector Front=Foot+S*(B+V*.045);
            const FVector End=Foot+S*(A+U*.045);
            for(int32 Row=0;Row<Floors;++Row)
            {
                const FVector Level=Front-Up*(1.53+2.75*Row);
                for(int32 I=0;I<Bays;++I)
                {
                    const FVector Mid=Level+A*((2.*I+1.)/Bays-1.);
                    const FVector R=U*FMath::Min(1.65,L*.29/Bays);
                    const FVector T=Up*.61;
                    const FLinearColor Glass=Pane*Finish.FRandRange(.66f,1.32f);
                    Solid.Quad(Mid+S*R-T,Mid-S*R-T,Mid-S*R+T,Mid+S*R+T,Glass,Paint,.34f);
                    if(Close && Distance<545.)
                    {
                        // Projecting jamb and sill use real depth and cast
                        // small shadows onto the recessed window plane.
                        const FVector Post=Mid+V*(S*.028),Bar=U*(S*.038);
                        Solid.Quad(Post+Bar-T,Post-Bar-T,Post-Bar+T,Post+Bar+T,Wall*.79f);
                        const FVector FrontLip=V*(S*.18),Sill=Mid-T;
                        Solid.Quad(Sill+S*R,Sill-S*R,Sill-S*R+FrontLip,Sill+S*R+FrontLip,Wall*.78f);
                    }
                }
            }
            if(S>0. && (Key%7u)==0u) Beacon(Front-Up*1.53,.52,Color(0xe1964f)*.37f);
            if(!Middle) continue;
            if(!Close || S!=DoorSign || WallHeight>5.8)
            {
                const FVector Mid=End-Up*1.56;
                const FVector R=V*FMath::Min(1.9,W*.16),T=Up*.57;
                Solid.Quad(Mid-S*R-T,Mid+S*R-T,Mid+S*R+T,Mid-S*R+T,Pane,Paint,.31f);
            }
            if(!Close || S!=DoorSign) continue;
            const FVector Entry=End+U*(S*.05);
            const double Ground=SurfaceHeight(Entry.X,Entry.Y);
            const FVector Base(Entry.X,Entry.Y,Ground-.1);
            const double Span=FMath::Min(W*.34,Shed?4.85:1.45);
            const FVector Jamb=V*(Span*.5*S);
            const FVector Lintel=Up*FMath::Min(Entry.Z-Base.Z-.22,Shed?3.25:2.29);
            Solid.Quad(Base-Jamb,Base+Jamb,Base+Jamb+Lintel,Base-Jamb+Lintel,Trim);
            // Sample the actual terrain at all four apron corners, including
            // lots where the road runs across a slope.
            const FVector Side=V*S*FMath::Min(W*.39,Span*1.26);
            const FVector Reach=U*(S*(Shed?4.2:2.1));
            // Keep even the corners of the cantilever and its forecourt
            // clear of the narrow service lanes at Puerto Princesa.
            auto Clear=[&](FVector P){ return !Obstructs(P.X,P.Y); };
            if(!Clear(Base+Reach-Side) || !Clear(Base+Reach+Side) ||
               !Clear(Base+Reach*.76-Side) || !Clear(Base+Reach*.76+Side)) continue;
            const FVector Canopy=Base+Lintel+Up*.12;
            const FVector Lip=Canopy+Reach*.76-Up*.31;
            Solid.Quad(Canopy+Side,Canopy-Side,Lip-Side,Lip+Side,Metal*.81f,Paint,.62f);
            auto Pave=[&](FVector P)
            {
                P.Z=SurfaceHeight(P.X,P.Y)+.068;
                return P;
            };
            const FVector P=Base-U*(S*.24);
            if(Clear(P+Reach-Side) && Clear(P+Reach+Side))
                Solid.Quad(Pave(P-Side),Pave(P+Reach-Side),Pave(P+Reach+Side),Pave(P+Side),
                    Color(0x908776)*Finish.FRandRange(.72f,1.12f),Paint,.91f);
        }
    };
    auto AddBlock=[&](const auto& Buildings,bool Small)
    {
        for(const auto& House:Buildings)
        {
            Home(House,Small);
            if(Solid.P.Num()>54000) Solid.Flush(Stage.Get(),true);
        }
    };
    AddBlock(Survey.Buildings,false);
    AddBlock(Infill,false);
    AddBlock(Survey.Infill,true);
    Solid.Flush(Stage.Get(),true);
}

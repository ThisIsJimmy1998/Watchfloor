// Only player-known geometry from movingSites. Keep the estimate centred
// on the live PIR pin between chart reads. Never sample the subject's route.
const auto DrawEstimates=[&]()
{
    const auto Trace=[&](const wf::J& Path,FLinearColor Tint,bool Solid,const wf::Pir* Live)
    {
        const double Period=FMath::Clamp(Globe.Radius*.002,5.,19.);
        double Phase=0.;
        FVector2D Prior(0.,0.);
        for(int I=0;I<Path.count();++I)
        {
            const auto Knot=Path[I];
            auto A=Prior;
            auto B=Live && I==1?Globe.Project(Live->loc.lat,Live->loc.lon,3.):Globe.Project(Knot[0].n(),Knot[1].n(),3.);
            Prior=B;
            if(!I || !Clip(A,B)) continue;
            const double Length=(B-A).Size();
            if(Length<.01) continue;
            const auto Segment=[&](FVector2D From,FVector2D To)
            {
                Stroke(From.X,From.Y,To.X,To.Y,Ink(0x091623,.58f),2.5f);
                Stroke(From.X,From.Y,To.X,To.Y,Tint,1.25f);
            };
            if(Solid) { Segment(A,B); continue; }
            const auto Direction=(B-A)/Length;
            for(double Along=-Phase;Along<Length;Along+=Period)
            {
                if(Along+.6*Period<=0.) continue;
                const auto From=A+Direction*FMath::Max(0.,Along);
                const auto To=A+Direction*FMath::Min(Along+.6*Period,Length);
                Segment(From,To);
            }
            Phase=FMath::Fmod(Phase+Length,Period);
        }
    };
    const auto Layers=Chart.Data["moving"];
    for(const auto& Q:Game.pirs)
    {
        if(!Q.moving || Q.issued>Game.now || Game.now>=Q.deadline+3600 ||
            (Game.now>=Q.deadline && Q.state!="open")) continue;
        const auto Layer=Layers[Utf(Q.id)];
        const auto MapMarks=Layer["marks"];
        for(int I=0;I<MapMarks.count();++I)
        {
            const auto M=MapMarks[I];
            if(M["ringKm"].n()>0) Radius(M["lat"].n(),M["lon"].n(),M["ringKm"].n(),
                Ink(M["kind"].s()=="fix"?0xfff3d6:0xf1d2a0,.22f),true,3.);
        }
        Radius(Q.loc.lat,Q.loc.lon,FMath::Max(1.,FMath::RoundToDouble(Q.data["estimate"]["radiusKm"].n())),
            Ink(0xf1d2a0,.50f),true,3.);
        Trace(Layer["path"],Ink(0xf1d2a0,.80f),false,&Q);
        const auto Crew=Chart.Data["crewSites"][Utf(Q.id)];
        // Crew search patterns belong to the operational sites group. The
        // flown legs remain solid, and the next twelve public legs dashed.
        for(int I=0;I<Crew.count();++I)
        {
            const auto Item=Crew[I];
            const bool Flown=Item["solid"].b();
            Trace(Item["path"],Ink(0x75dcff,Flown?.75f:.80f),Flown,nullptr);
        }
        // Still exports contain only the plotted lines. These passive
        // markers stay under aircraft, launch controls and current cues.
        if(Chart.Snapshot) continue;
        for(int I=0;I<MapMarks.count();++I)
        {
            const auto M=MapMarks[I];
            const auto P=Globe.Project(M["lat"].n(),M["lon"].n(),2.);
            if(!OnMap(P,9.)) continue;
            const bool Fix=M["kind"].s()=="fix";
            const auto Tone=Ink(Fix?0xfff3d6:0xf1d2a0);
            Disc(P.X,P.Y,8.f,Ink(0x04121e,.91f));
            Ring(P.X,P.Y,8.f,Tone,1.f);
            for(int Side:{-1,1})
                Stroke(P.X+(Fix?-Side*3.:0.),P.Y-3.5,P.X+Side*3.5,P.Y+3.,Tone,1.2f);
            if(!Fix) Stroke(P.X-3.5,P.Y+3.,P.X+3.5,P.Y+3.,Tone,1.2f);
        }
        for(int I=0;I<Crew.count();++I)
        {
            const auto Item=Crew[I];
            const auto P=Globe.Project(Item["lat"].n(),Item["lon"].n(),2.);
            if(!OnMap(P,10.)) continue;
            const auto Tone=Ink(0x75dcff);
            Disc(P.X,P.Y,9.f,Ink(0x04121e,.93f));
            if(Item["kind"].s()=="contact")
            {
                for(int Side:{-1,1}) for(int Tip:{-1,1})
                    Stroke(P.X+Side*5.,P.Y,P.X,P.Y+Tip*5.,Tone,2.2f);
            }
            else
            {
                Ring(P.X,P.Y,5.f,Tone,1.1f);
                for(int Side:{-1,1})
                {
                    Stroke(P.X+Side*3.,P.Y,P.X+Side*8.,P.Y,Tone,1.3f);
                    Stroke(P.X,P.Y+Side*3.,P.X,P.Y+Side*8.,Tone,1.3f);
                }
            }
        }
    }
};

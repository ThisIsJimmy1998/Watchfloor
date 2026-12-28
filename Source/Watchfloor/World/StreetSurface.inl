// Mapped streets ride on the same two triangles per 14 m cell as the terrain.
// Clipping the ribbon in road coordinates keeps its edges on the bank even
// where consecutive centreline samples straddle a sharp change of grade.
{
    constexpr double Pitch=FFieldAtlas::Pitch, Centre=FFieldAtlas::Centre;
    FRandomStream Repairs(73119+Scene*17);
    int32 Faces=0;
    FieldTracks::Network Paths;
    if(Scene==0) Paths.Build(Survey.Roads.GetData(),Survey.Roads.Num());
    for(const auto& Route:Survey.Roads)
    {
        const FVector2D A(Route.X1,Route.Y1), B(Route.X2,Route.Y2);
        const double Span=(B-A).Size();
        if(Span<.5 || Span>900.) continue;
        const FVector2D Dir=(B-A)/Span, Across(-Dir.Y,Dir.X);
        const double Half=FMath::Clamp(double(Route.Width)*.5,1.25,8.);
        const bool Track=Half<2., Wide=Half>=3.5;
        const FLinearColor Tint=Scene==1 ? Color(Wide?0x777973:Track?0xa18c6d:0x84837a) :
            Color(Wide?0x656562:Track?0x998568:0x76756f);
        const float Treatment=Repairs.FRandRange(.89f,1.14f);
        // Give the wider street precedence at crossings. Small independent
        // offsets avoid coplanar faces where mapped links join or overlap.
        const double Bias=Repairs.FRandRange(.0001f,.0054f);
        const bool Lines=Wide || (Half>=2.95 && Span>98. && Repairs.FRand()<.41f);
        const auto Project=[&](double U,double V){return A+Dir*U+Across*V;};
        const int32 Pieces=FMath::CeilToInt(Span/39.);
        if(Scene==0 && Track)
        {
            // Farm access is worn into unpaved ground. Keep both tyre
            // lines running through joints, fade into the actual field at
            // dead ends and avoid a new length of road beyond the survey.
            const int32 Index=int32(&Route-Survey.Roads.GetData());
            Paths.Draw(Index,[&](FieldTracks::CrossSection P,FieldTracks::CrossSection Q)
            {
                auto Edge=[&](FieldTracks::CrossSection Section,double Side)
                {
                    const auto Pos=Section.p;
                    const double R=Half*(.13+.87*Section.worn)*
                        (1.+.16*Noise(Pos.x,Pos.y,18.));
                    const double Dust=(.15+.48*Section.worn)*
                        (1.+.64*Noise(Pos.x,Pos.y,9.));
                    const double Width=R+(FMath::Abs(Side)>1.?Dust:0.);
                    return FieldTracks::Vertex{Pos+Section.side*(Side<0.?-Width:Width),Side,Section.worn};
                };
                const auto Write=[&](const FieldTracks::Vertex* V,int Count,int I,int J)
                {
                    if(FMath::Abs(I)>=FFieldAtlas::NearX || FMath::Abs(J)>=FFieldAtlas::NearY) return;
                    FVector Points[8];
                    FVector2D Center(0.,0.);
                    for(int K=0;K<Count;++K)
                    {
                        const auto At=V[K].p;
                        if(Obstructs(At.x,At.y) || Shore(At.x,At.y)<12.) return;
                        Center+=FVector2D(At.x,At.y);
                        const double EdgeDrop=.023*(FMath::Abs(V[K].side)-1.);
                        Points[K]={At.x,At.y,SurfaceHeight(At.x,At.y)+.052+Bias-FMath::Max(0.,EdgeDrop)};
                    }
                    if(Obstructs(Center.X/Count,Center.Y/Count)) return;
                    int32 First=INDEX_NONE;
                    for(int T=2;T<Count;++T)
                    {
                        const auto Plane=FVector::CrossProduct(Points[T-1]-Points[0],Points[T]-Points[0]);
                        if(Plane.Z<.0002) continue;
                        if(First==INDEX_NONE)
                        {
                            const auto Normal=Plane.GetSafeNormal();
                            First=Land.P.Num();
                            for(int K=0;K<Count;++K)
                            {
                                const double X=V[K].p.x,Y=V[K].p.y;
                                const auto Field=Survey.Nearest(X,Y).Reflectance()*.84f;
                                const float Silt=Ramp(1.,2.,FMath::Abs(V[K].side));
                                const auto Dirt=Tint*(.94f+.33f*Noise(X,Y,13.)+.21f*Noise(X,Y,3.8));
                                const float Use=(.18f+.82f*float(V[K].worn))*(1.f-.93f*Silt);
                                Land.Vertex(Points[K],Normal,FMath::Lerp(Field,Dirt,Use),Rock,.94f);
                                Land.UV.Last().Y=-3.+FMath::Clamp(V[K].side,-1.,1.);
                            }
                        }
                        Land.Indices.Append({First,First+T,First+T-1});
                        ++Faces;
                    }
                };
                const double Sides[]={-2.,-1.,1.,2.};
                for(int32 K=0;K<3;++K)
                {
                    const double L=Sides[K],R=Sides[K+1];
                    FieldTracks::Drape(Edge(P,L),Edge(Q,L),Edge(Q,R),Edge(P,R),Centre,Pitch,Write);
                }
                if(Land.P.Num()>52000) Land.Flush(Stage.Get(),false);
            });
            // Keep the repair pattern on all other surveyed streets stable.
            for(int32 K=0;K<Pieces;++K)
            {
                const auto Mid=Project(.5*((K?Span*K/Pieces:-.28)+(K+1==Pieces?Span+.28:Span*(K+1)/Pieces)),0.);
                if(Mid.X> -160. && Mid.X<6040. && FMath::Abs(Mid.Y)<927.)
                { Repairs.FRand(); Repairs.FRand(); }
            }
            continue;
        }
        for(int32 Part=0;Part<Pieces;++Part)
        {
            const double Start=Part?Span*Part/Pieces:-.28;
            const double End=Part+1==Pieces?Span+.28:Span*(Part+1)/Pieces;
            const auto Mid=Project(.5*(Start+End),0.);
            const bool Near=Mid.X> -160. && Mid.X<(Scene==1?3290.:6040.) &&
                FMath::Abs(Mid.Y)<(Scene==2?1390.:927.);
            const double Verge=Track?.59:Wide?1.06:.81;
            const double Raise=(Track?.052:Wide?.100:Half>=2.9?.082:.067)+Bias;
            // One convex polygon fits in seven points after clipping a triangle
            // against four planes. Local storage avoids allocations per piece.
            auto Ribbon=[&](double Begin,double Finish,double Left,double Right,double Lift,
                            FLinearColor Hue,int32 Layer,float Matte,bool Shoulder=false)
            {
                const auto C=Project((Begin+Finish)*.5,(Left+Right)*.5);
                const double Ex=(FMath::Abs(Dir.X)*(Finish-Begin)+FMath::Abs(Across.X)*(Right-Left))*.5;
                const double Ey=(FMath::Abs(Dir.Y)*(Finish-Begin)+FMath::Abs(Across.Y)*(Right-Left))*.5;
                const int32 I0=FMath::FloorToInt((C.X-Ex-Centre)/Pitch);
                const int32 I1=FMath::FloorToInt((C.X+Ex-Centre)/Pitch);
                const int32 J0=FMath::FloorToInt((C.Y-Ey)/Pitch);
                const int32 J1=FMath::FloorToInt((C.Y+Ey)/Pitch);
                for(int32 J=J0;J<=J1;++J)
                for(int32 I=I0;I<=I1;++I)
                {
                    // All road vectors lie in the inner grid. On Guam, expose
                    // the surveyed rock face instead of spanning a split cell.
                    if(FMath::Abs(I)>=FFieldAtlas::NearX || FMath::Abs(J)>=FFieldAtlas::NearY) continue;
                    const int32 K=I+FFieldAtlas::RadiusX+(J+FFieldAtlas::RadiusY)*FFieldAtlas::Width;
                    if(Cliffs.Split(K)) continue;
                    const FVector2D O(Centre+Pitch*I,Pitch*J);
                    auto Local=[&](FVector2D P){
                        return FVector2D(FVector2D::DotProduct(P-A,Dir),FVector2D::DotProduct(P-A,Across));};
                    const auto Base=Local(O), U=Local(O+FVector2D(Pitch,0.));
                    const auto Far=Local(O+FVector2D(Pitch,Pitch)), V=Local(O+FVector2D(0.,Pitch));
                    for(int32 Side=0;Side<2;++Side)
                    {
                        FVector2D Temp[2][8];
                        Temp[0][0]=Base; Temp[0][1]=Side?Far:U; Temp[0][2]=Side?V:Far;
                        int32 N=3;
                        const double Limits[]={Begin,Finish,Left,Right};
                        for(int32 M=0;M<4 && N>=3;++M)
                        {
                            const auto* In=Temp[M&1];
                            auto* Out=Temp[1-(M&1)];
                            auto Dist=[&](FVector2D P){return ((M<2?P.X:P.Y)-Limits[M])*(M%2?-1.:1.);};
                            int32 Count=0;
                            auto P=In[N-1]; double D=Dist(P);
                            for(int32 Q=0;Q<N;++Q)
                            {
                                const auto R=In[Q]; const double E=Dist(R);
                                if((D>0. && E<0.) || (D<0. && E>0.)) Out[Count++]=P+(R-P)*(D/(D-E));
                                if(E>=0.) Out[Count++]=R;
                                P=R; D=E;
                            }
                            N=Count;
                        }
                        if(N<3) continue;
                        FVector P[8];
                        float Fringe[8]={};
                        bool Clear=true;
                        FVector2D Mean(0.,0.);
                        for(int32 Q=0;Q<N;++Q)
                        {
                            const auto XY=Project(Temp[0][Q].X,Temp[0][Q].Y);
                            if(Obstructs(XY.X,XY.Y) || Shore(XY.X,XY.Y)<12.) {Clear=false; break;}
                            Mean+=XY;
                            if(Shoulder)
                            {
                                const double FromLane=FMath::Abs(Temp[0][Q].Y)-Half+.09;
                                Fringe[Q]=float(FMath::Clamp(FromLane/(Right-Left),0.,1.));
                            }
                            P[Q]=FVector(XY.X,XY.Y,SurfaceHeight(XY.X,XY.Y)+Lift-.016*Fringe[Q]);
                        }
                        if(!Clear || Obstructs(Mean.X/N,Mean.Y/N)) continue;
                        int32 First=INDEX_NONE;
                        for(int32 Q=2;Q<N;++Q)
                        {
                            const auto Plane=FVector::CrossProduct(P[Q-1]-P[0],P[Q]-P[0]);
                            if(Plane.Z<.0002) continue;
                            if(First==INDEX_NONE)
                            {
                                const auto Normal=Plane.GetSafeNormal();
                                First=Land.P.Num();
                                for(int32 T=0;T<N;++T)
                                {
                                    const float Gain=(1.f+Noise(P[T].X,P[T].Y,18.)*.29f)*
                                        (1.f-.42f*Fringe[T]);
                                    Land.Vertex(P[T],Normal,Hue*Gain,Layer,Matte);
                                    // Encode signed lane position only on the main surface,
                                    // after clipping. Negative values below -1 are unused
                                    // by the crop, rock, verge and apron layers.
                                    if(!Shoulder && Left==-Half && Right==Half)
                                        Land.UV.Last().Y=-3.+Temp[0][T].Y/Half;
                                }
                            }
                            Land.Indices.Append({First,First+Q,First+Q-1});
                            ++Faces;
                        }
                    }
                }
            };
            Ribbon(Start,End,-Half,Half,Raise,Tint*Treatment,Track?Rock:Tarmac,Track?.94f:.83f);
            if(Near)
            {
                for(double Side:{-1.,1.})
                {
                    // Feather the soft earth margin from the paved edge to a
                    // slightly wandering lip of ballast or compacted soil.
                    const double W=Verge*(1.+.49*Noise(Mid.X+Side*38.,Mid.Y,22.));
                    const FLinearColor Gravel=Color(Track?0x726847:Scene==1?0xae9c81:0x968665);
                    Ribbon(Start,End,Side<0.?-Half-W:Half-.09,Side<0.?-Half+.09:Half+W,
                           .042+Bias,Gravel*Repairs.FRandRange(.80f,1.12f),Rock,.94f,true);
                }
                if(Track && End-Start>8.)
                    Ribbon(Start,End,-.29,.29,Raise+.014,Color(0x827c4d),Rock,.94f);
                else if(!Track && End-Start>12. && Repairs.FRand()<.31f)
                {
                    const double At=Start+(End-Start)*Repairs.FRandRange(.14f,.60f);
                    const double Offset=Half*Repairs.FRandRange(-.56f,.56f);
                    Ribbon(At,At+Repairs.FRandRange(1.4f,4.4f),Offset-.54,Offset+.58,
                           Raise+.013,Tint*Repairs.FRandRange(.52f,.82f),Tarmac,.87f);
                }
            }
            if(Lines)
            {
                // A dash and its gap continue across chunk boundaries.
                for(double D=FMath::CeilToInt((Start-2.)/11.)*11.+2.;D<End;D+=11.)
                {
                    if(D+3.4>Span-1. || Repairs.FRand()<.09f) continue;
                    Ribbon(D,D+3.4,-.082,.082,Raise+.028,Color(0xd6ca9f)*Repairs.FRandRange(.57f,.90f),Paint,.74f);
                }
            }
            if(Land.P.Num()>52000) Land.Flush(Stage.Get(),false);
        }
    }
    Land.Flush(Stage.Get(),false);
    UE_LOG(LogTemp,Display,TEXT("Watchfloor streets field %d, %d triangles"),Scene,Faces);
}

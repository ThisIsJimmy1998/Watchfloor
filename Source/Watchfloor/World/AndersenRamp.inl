// Preserve the existing apron limits. The airborne survey resolves grass
// in the western court and a separate row of slabs along the taxiway.
{
#include "AndersenSlabs.inl"
    // Break the pours at the inset grass. Retain a concrete footing under
    // each existing light and keep the north service route continuous.
    const auto Outer=Cement*1.08f;
    Apron(195.,1235.,-1112.,-1039.,Outer);
    Apron(195.,West,-1039.,-950.,Outer);
    Apron(EastEnd,1235.,-1039.,-950.,Outer);
    Apron(WestEnd,East,-1039.,North,Outer);
    Apron(264.,West,-950.,-850.,Cement);
    Apron(EastEnd,2084.,-950.,-850.,Cement);
    Apron(WestEnd,East,South,-850.,Cement);
    Apron(264.,2084.,-850.,-841.,Cement);
    for(double X:{444.,722.,1000.})
        Apron(X-6.,X+6.,-949.,South,Cement*.87f);

    // Follow the existing north taxiway's two tangents at the shoulder.
    // The land, all concrete and the slab joints keep their usual heights.
    auto Lip=[](double X){return -806.5+FMath::Clamp((X-300.)/503.,0.,1.);};
    const auto Band=[&](double A,double B)
    {
        for(double X=A;X<B;)
        {
            const double R=FMath::Min(X+35.,B);
            const auto Shade=Cement*(.95f+.08f*Noise(X,Front,42.));
            Land.Quad({X,Lip(X),-.064},{R,Lip(R),-.064},{R,Front,-.064},{X,Front,-.064},
                Shade,Paving,.76f);
            X=R;
        }
    };
    Band(351.,803.);
    Band(803.,2094.);
    for(const auto& Pad:Slabs)
    {
        const double L=Pad[0],R=Pad[1],Y=Pad[2],D=Y-Front,W=R-L;
        const auto Slab=Cement*(.92f+.16f*Noise(L,Y,101.));
        Apron(L,R,Front,Y,Slab);
        // Fine aggregate, edge joints and a narrow settling strip. This is
        // weathering only. No new stand numbers, traffic or equipment.
        Land.Rect({(L+R)*.5,Y-.8,-.048},W,1.6,Slab*.75f,Paving);
        for(double S:{-1.,1.})
        {
            const double Edge=S>0.?R:L;
            Land.Rect({Edge+S*.61,Y-D*.5,-.093},1.22,D,Color(0x776f57),Rock);
            Land.Rect({Edge-S*.66,Y-D*.5-.8,-.048},1.32,D-1.6,Slab*.78f,Paving);
            Land.Rect({Edge-S*1.65,Y-D*.5,-.032},.18,D-2.9,Color(0x7e7f72),Tarmac);
            Land.Rect({Edge-S*2.55,Y-3.1,-.044},.71,2.3,Color(0x6c6b5e),Tarmac);
        }
    }
}

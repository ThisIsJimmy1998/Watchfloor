#include "World/NavigationLight.h"
#include <cassert>
#include <iostream>

int main()
{
    const FNavigationLight Full{90.,214.,1.}, Quarter{40.,90.,.5};
    const FNavigationLight Below{-3.,130.,1.}, New{80.,109.,0.};
    assert(!FNavigationLight{}.Active() && Full.Active() && Below.Active());
    assert(Full.MoonPower(-9.,.1)>Quarter.MoonPower(-9.,.1));
    assert(Full.MoonPower(-7.,.0)>Full.MoonPower(-7.,.7));
    assert(Full.MoonPower(-7.,.7)>0. && Full.MoonPower(4.,.0)==0.);
    assert(New.MoonPower(-7.,.0)==0. && Below.MoonPower(-7.,.0)==0.);
    assert(Full.Twilight(-7.)==0. && Full.Twilight(0.)==1. && Full.Twilight(9.)==0.);
    double Previous=1.8, Sun=0., Moon=.092, Glow=0.;
    for(int I=-18000;I<=18000;++I) {
        const double Elevation=I/1000.;
        const double Gain=Full.Gain(Elevation,true);
        const double Scatter=Full.Twilight(Elevation);
        assert(Scatter>=0. && Scatter<=1. && std::abs(Scatter-Glow)<.00024);
        Glow=Scatter;
        const double Direct=Full.SunPower(Elevation);
        const double Reflected=Full.MoonPower(Elevation,0.);
        assert(std::abs(Previous-Gain)<.00017 && Previous>=Gain);
        assert(std::abs(Direct-Sun)<.00051 && Direct>=Sun);
        assert(std::abs(Moon-Reflected)<.000018 && Moon>=Reflected);
        assert(std::isfinite(Gain+Direct+Reflected));
        Previous=Gain; Sun=Direct; Moon=Reflected;
    }
    assert(std::abs(Previous+.10)<1.e-9 && Sun==1. && Moon==0.);
    assert(std::abs(Full.Gain(30.,false)+.73)<1.e-9);
    std::cout<<"36,001 daylight and lunar lighting samples, camera endpoints and smooth horizon transitions verified.\n";
}

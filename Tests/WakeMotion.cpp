// Watchtime and speed fixture runner. Called from wake-motion.mjs.
#include "../Source/Watchfloor/Localities/WakeMotion.h"
#include <cassert>
#include <iomanip>
#include <iostream>
#include <string>
int main()
{
    using namespace WatchWake;
    assert(Steps("SORTIE","fixed")==2 && Steps("SORTIE","moving")==10);
    assert(Steps("COMBATANTS","none")==10 && Steps("SAG","none")==10);
    assert(Steps("BARRIER","moving")==10 && Steps("BARRIER","fixed")==0);
    assert(Steps("traffic","none")==0 && Steps("patrol","none")==0);
    assert(DrawSpeed(3.,0)==3. && DrawSpeed(4.,0)==4. && DrawSpeed(5.237,0)==5.237);
    assert(DrawSpeed(.249999,2)==0. && DrawSpeed(.25,2)==.5);
    assert(DrawSpeed(14.05,10)==14.1 && DrawSpeed(0.,10)==0.);
    std::cout<<std::setprecision(17);
    double Time,Knots;
    std::string Key,Part;
    while(std::cin>>Time>>Knots>>Key>>Part)
        std::cout<<float(Travel(Time))<<' '<<DrawSpeed(Knots,Steps(Key,Part))<<'\n';
    return std::cin.eof()?0:1;
}

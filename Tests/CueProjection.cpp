// Called by Tests/cue-projection.mjs without an engine or display.
#include "../Source/Watchfloor/CueProjection.h"
#include <cassert>
#include <iomanip>
#include <iostream>
int main()
{
    using namespace WatchCue;
    const Lens test{{0.,0.},0.,0.,2000.,0.,-45.,45.,1600.,900.};
    ImagePoint a{-1e7,450,true},b{1e7,450,true};
    assert(test.Clip(a,b) && std::abs(a.X)<.001 && std::abs(b.X-1600)<.001);
    a={500,-1e7,true}; b={500,1e7,true};
    assert(test.Clip(a,b) && std::abs(a.Y-71)<.001 && std::abs(b.Y-810)<.001);
    a={-4,70,true}; b={10,64,true};
    assert(!test.Clip(a,b));
    a={0,70,false}; b={800,450,true};
    assert(!test.Clip(a,b));
    assert(!test.Project(Destination(test.Origin,180.,10.)).Visible);
    std::cout<<std::setprecision(17);
    Lens lens{};
    Geo centre{};
    double heading{},radius{};
    while(std::cin>>lens.Origin.Lat>>lens.Origin.Lon>>lens.East>>lens.South
        >>lens.Range>>lens.Yaw>>lens.Pitch>>lens.Fov>>lens.Width>>lens.Height
        >>centre.Lat>>centre.Lon>>heading>>radius)
    {
        const Geo point=Destination(centre,heading,radius);
        const auto pixel=lens.Project(point);
        std::cout<<point.Lat<<' '<<point.Lon<<' '<<pixel.Visible<<' '<<pixel.X<<' '<<pixel.Y<<'\n';
    }
    return std::cin.eof()?0:1;
}

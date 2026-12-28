// clang++ -std=c++20 -O2 Tests/FieldTrackTests.cpp -lz -o /tmp/check-tracks
// /tmp/check-tracks Content/Art/Relief/Basa.wft
#include "../Source/Watchfloor/World/FieldTracks.h"
#include <cassert>
#include <fstream>
#include <iostream>
#include <cstring>
#include <zlib.h>

using namespace FieldTracks;
struct Road { float X1,Y1,X2,Y2,Width; };
struct Header { char tag[4]; unsigned short w,h; float z,length; unsigned houses,roads; };

static void controls()
{
    const Road roads[]={{0,0,80,0,3},{80,0,80,40,3},{80.51f,40.f,120,40,3},
                        {40,25,40,2,3},{20,0,20,-60,4}};
    Network n;
    n.Build(roads,5);
    int ends=0;
    std::vector<CrossSection> seams;
    for(int i=0;i<4;++i) n.Draw(i,[&](CrossSection a,CrossSection b)
    {
        for(const auto& t : {a,b})
        {
            if(t.worn==0.) ++ends;
            if((t.p-Point{80.,0.}).size()<2.) seams.push_back(t);
        }
    });
    // Two open ends on the L and its extension, and both ends on
    // the separated spur. No fabricated bridge over a two-metre gap.
    assert(ends==4 && seams.size()==2);
    assert((seams[0].p-seams[1].p).size()<1.e-8);
    assert((seams[0].side-seams[1].side).size()<1.e-8);
}

int main(int argc,char** argv)
{
    controls();
    assert(argc==2);
    static_assert(sizeof(Header)==24 && sizeof(Road)==20);
    std::ifstream f(argv[1],std::ios::binary);
    Header h{};
    f.read(reinterpret_cast<char*>(&h),sizeof(h));
    assert(f && !std::memcmp(h.tag,"WFT2",4) && h.roads==5553 && h.w==1169 && h.h==573);
    const std::vector<unsigned char> compressed{std::istreambuf_iterator<char>(f),{}};
    unsigned long size=h.w*h.h*7UL+h.houses*24UL+h.roads*20UL;
    std::vector<unsigned char> decoded(size);
    const auto status=uncompress(decoded.data(),&size,compressed.data(),compressed.size());
    assert(status==Z_OK && size==decoded.size());
    std::vector<Road> roads(h.roads);
    std::memcpy(roads.data(),decoded.data()+size-h.roads*20UL,h.roads*20UL);
    Network n;
    n.Build(roads.data(),int(h.roads));
    int ends=0,lanes=0,sections=0,faces=0,curves=0;
    for(int i=0;i<int(h.roads);++i)
    {
        if(roads[i].Width>=4.) continue;
        ++lanes;
        bool fades=false;
        n.Draw(i,[&](CrossSection a,CrossSection b)
        {
            ++sections;
            if((a.side-b.side).size()>.01) ++curves;
            for(auto t:{a,b})
            {
                assert(std::abs(t.side.size()-1.) < 1.e-8 && t.worn>=0. && t.worn<=1.);
                if(t.worn==0.) { ++ends; fades=true; }
            }
            auto edge=[](CrossSection t,double side)
            {
                const double r=(.13+.87*t.worn)*1.5;
                return Vertex{t.p+t.side*(side*r),side,t.worn};
            };
            double area=0.;
            Drape(edge(a,-1),edge(b,-1),edge(b,1),edge(a,1),1600.,14.,
                [&](const Vertex* v,int count,int x,int y)
            {
                assert(count>=3 && count<=7);
                double high=-1.e9,low=1.e9;
                for(int j=0;j<count;++j)
                {
                    const auto p=v[j].p-Point{1600.+14.*x,14.*y};
                    assert(p.x>=-1.e-7 && p.y>=-1.e-7 && p.x<=14.0000001 && p.y<=14.0000001);
                    high=std::max(high,p.x-p.y); low=std::min(low,p.x-p.y);
                    if(j<2) continue;
                    double tri=(v[j-1].p-v[0].p).normal().dot(v[j].p-v[0].p);
                    assert(tri>=-1.e-7);
                    area+=.5*tri;
                    if(tri>.0002) ++faces;
                }
                assert(high<1.e-7 || low> -1.e-7);
            });
            assert(area>0.);
        });
        if(i==3356 || i==3276 || i==3519 || i==3501 || i==3807 || i==3654 || i==3742)
            assert(fades);
    }
    std::cout<<lanes<<" farm tracks, "<<ends<<" ends, "<<curves<<" curve sections, "
             <<sections<<" sections, "<<faces<<" road triangles\n";
    assert(lanes==1940 && ends>100 && curves>100 && faces<160000);
}

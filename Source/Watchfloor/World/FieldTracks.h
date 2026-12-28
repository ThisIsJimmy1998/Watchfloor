#pragma once

#include <algorithm>
#include <cmath>
#include <vector>

// A centreline junction is shared by both directions. Retain the mapped
// topology, including true ends in cropland. All distances are local metres.
namespace FieldTracks
{
struct Point
{
    double x=0., y=0.;
    Point operator+(Point v) const { return {x+v.x,y+v.y}; }
    Point operator-(Point v) const { return {x-v.x,y-v.y}; }
    Point operator*(double k) const { return {x*k,y*k}; }
    double dot(Point v) const { return x*v.x+y*v.y; }
    double size() const { return std::sqrt(dot(*this)); }
    Point normal() const { return {-y,x}; }
};

struct End
{
    Point p, tangent;
    int partner=-1;
    double trim=0., distance=30.;
    bool joined=false;
};
struct CrossSection { Point p,side; double worn; };

class Network
{
    std::vector<End> ends;
public:
    template<class Road> void Build(const Road* roads,int count)
    {
        // Samples are for spatial lookup only. Resolve perpendicular joins
        // against the complete segment, including T-junctions between nodes.
        struct Hit { double x; int road; };
        std::vector<Hit> samples;
        ends.assign(count*2,End{});
        for(int i=0;i<count;++i)
        {
            const auto& r=roads[i];
            const Point a{r.X1,r.Y1},b{r.X2,r.Y2};
            const double length=(b-a).size();
            if(!(length>=.5 && length<=900.)) continue;
            ends[2*i].p=a; ends[2*i+1].p=b;
            const int pieces=1+int(length/10.);
            for(int k=0;k<=pieces;++k) samples.push_back({a.x+(b.x-a.x)*k/pieces,i});
        }
        std::sort(samples.begin(),samples.end(),[](Hit a,Hit b){return a.x<b.x;});
        for(int k=0;k<count*2;++k)
        {
            if(roads[k/2].Width>=4.) continue;
            auto& e=ends[k];
            auto it=std::lower_bound(samples.begin(),samples.end(),e.p.x-14.,
                [](Hit a,double x){return a.x<x;});
            for(;it!=samples.end() && it->x<=e.p.x+14.;++it)
            {
                const int j=it->road;
                if(j==k/2 || (e.partner>=0 && e.partner/2==j)) continue;
                const Point a=ends[2*j].p,b=ends[2*j+1].p,d=b-a;
                const double u=std::clamp((e.p-a).dot(d)/d.dot(d),0.,1.);
                if((a+d*u-e.p).size()>std::min(8.,roads[j].Width*.5)+.35) continue;
                const int other=2*j+(u>.5);
                if(e.joined || roads[j].Width>=4. || (e.p-ends[other].p).size()>.78)
                {
                    e.joined=true; e.partner=-1;
                    break;
                }
                e.joined=true; e.partner=other;
            }
        }
        for(int k=0;k<count*2;++k)
        {
            auto& e=ends[k];
            if(roads[k/2].Width>=4.) continue;
            // Propagate a terminal fade across short survey segments but
            // never through a fork or into the middle of another road.
            int next=k;
            double distance=0.;
            while(distance<30.)
            {
                const int other=ends[next].partner;
                if(other<0 || ends[other].partner!=next) break;
                next=other^1;
                distance+=(ends[other].p-ends[next].p).size();
            }
            if(!ends[next].joined) e.distance=distance;
            if(e.partner<0 || ends[e.partner].partner!=k) continue;
            const Point a=ends[k^1].p-e.p,b=ends[e.partner^1].p-ends[e.partner].p;
            const double la=a.size(), lb=b.size();
            if(la<.5 || lb<.5) continue;
            const Point u=a*(1./la), v=b*(1./lb);
            const double radius=std::min({4.,.28*la,.28*lb});
            const double turn=.5*(1.+u.dot(v));
            // A swept shoulder needs room on the inside of the arc.
            if(turn>.002 && radius*(1.-turn)>2.45*std::sqrt(turn))
            {
                e.trim=radius; e.tangent=v;
            }
        }
    }

    template<class Output> void Draw(int i,Output output) const
    {
        const auto& a=ends[i*2]; const auto& b=ends[i*2+1];
        const double length=(b.p-a.p).size();
        if(!(length>=.5 && length<=900.)) return;
        const Point u=(b.p-a.p)*(1./length);
        // Quadratic corner halves meet at the same midpoint, with a shared
        // cross-section. Snapping is limited to survey seams under 78 cm.
        auto section=[&](const End& e,Point dir,double t,double sign)
        {
            const Point node=(e.p+ends[e.partner].p)*.5;
            const Point p=e.p+dir*e.trim,q=ends[e.partner].p+e.tangent*e.trim;
            const Point tangent=(p-node)*t+(node-q)*(1.-t);
            const double f=std::clamp((e.distance+e.trim*(2.*t-1.))/19.,0.,1.);
            return CrossSection{p*(t*t)+node*(2.*t*(1.-t))+q*((1.-t)*(1.-t)),
                tangent.normal()*(sign/tangent.size()),f*f*(3.-2.*f)};
        };
        auto station=[&](double s)
        {
            const double d=std::min(a.distance+s,b.distance+length-s);
            const double f=std::clamp(d/19.,0.,1.);
            return CrossSection{a.p+u*s,u.normal(),f*f*(3.-2.*f)};
        };
        auto first=station(a.trim), last=station(length-b.trim);
        if(a.trim>0.)
        {
            auto mid=section(a,u,.75,1.);
            output(section(a,u,.5,1.),mid); output(mid,first);
        }
        if(b.trim>0.)
        {
            auto mid=section(b,u*(-1.),.75,-1.);
            output(last,mid); output(mid,section(b,u*(-1.),.5,-1.));
        }
        const double start=a.trim-(a.joined && a.trim==0.?.57:0.);
        const double stop=length-b.trim+(b.joined && b.trim==0.?.57:0.);
        double s=start;
        while(s<stop-1.e-7)
        {
            const double step=(a.distance+s<19. || b.distance+length-s<23.)?3.8:16.;
            double next=std::min(s+step,std::max(s+3.8,length+b.distance-19.));
            if(next>stop-.1) next=stop;
            output(station(s),station(next));
            s=next;
        }
    }
};

struct Vertex { Point p; double side, worn; };

// Clip against each original triangle rather than sampling a height
// only at the corners of a long ribbon across a change of grade.
template<class Output> void Drape(Vertex a,Vertex b,Vertex c,Vertex d,
                                  double centre,double pitch,Output output)
{
    auto column=[&](double x){return int(std::floor((x-centre)/pitch));};
    auto row=[&](double y){return int(std::floor(y/pitch));};
    const int x0=column(std::min({a.p.x,b.p.x,c.p.x,d.p.x}));
    const int x1=column(std::max({a.p.x,b.p.x,c.p.x,d.p.x}));
    const int y0=row(std::min({a.p.y,b.p.y,c.p.y,d.p.y}));
    const int y1=row(std::max({a.p.y,b.p.y,c.p.y,d.p.y}));
    for(int j=y0;j<=y1;++j) for(int i=x0;i<=x1;++i) for(int side=0;side<2;++side)
    {
        const Point origin{centre+i*pitch,j*pitch};
        Vertex temp[2][8]={{a,b,c,d},{}};
        int n=4;
        for(int plane=0;plane<3 && n>=3;++plane)
        {
            const auto* in=temp[plane&1];
            auto* out=temp[1-(plane&1)];
            auto inside=[&](Point p){
                const auto q=p-origin;
                if(plane==0) return side?q.x:q.y;
                if(plane==1) return pitch-(side?q.y:q.x);
                return side?q.y-q.x:q.x-q.y;
            };
            int count=0;
            auto prev=in[n-1];
            double h=inside(prev.p);
            for(int k=0;k<n;++k)
            {
                auto v=in[k];
                const double g=inside(v.p);
                if((g>0. && h<0.) || (g<0. && h>0.))
                {
                    const double t=h/(h-g);
                    out[count++]={prev.p+(v.p-prev.p)*t,prev.side+(v.side-prev.side)*t,
                        prev.worn+(v.worn-prev.worn)*t};
                }
                if(g>=0.) out[count++]=v;
                h=g; prev=v;
            }
            n=count;
        }
        if(n>=3) output(temp[1],n,i,j);
    }
}
}

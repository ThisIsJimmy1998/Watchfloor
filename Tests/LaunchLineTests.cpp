// Run from Watchfloor Native with the game's Content/Art/Models present.
// No engine or renderer. Read the actual taxiway control stations and deployed
// gear castings, independently of the curve that drives the launch camera.
#include "../Source/Watchfloor/Simulation/LaunchLine.h"
#include <array>
#include <cassert>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <iterator>
#include <sstream>
#include <string>
#include <vector>

namespace {
using P=WatchLaunch::Point;
P operator+(P a,P b){return {a.x+b.x,a.y+b.y};}
P operator-(P a,P b){return {a.x-b.x,a.y-b.y};}
P operator*(P p,double k){return {p.x*k,p.y*k};}
double length(P p){return std::hypot(p.x,p.y);}
P unit(P p){return length(p)>0?p*(1./length(p)):P{};}
P right(P p){return {-p.y,p.x};}
double dot(P a,P b){return a.x*b.x+a.y*b.y;}
constexpr double rad=3.141592653589793/180.;
using Quad=std::array<P,4>;

struct Deck {
    double laneWidth=0,runwayWidth=0;
    std::vector<Quad> strips;
    bool paved(P p) const {
        // No shoulder, blast pad, apron, overrun or adjacent service road.
        if(p.x>=0 && p.x<=400 && std::abs(p.y)<=runwayWidth/2) return true;
        for(const auto& q:strips) {
            bool inside=true;
            for(int i=0;i<4;++i)
                if(dot(right(q[(i+1)%4]-q[i]),p-q[i])< -1e-8){inside=false; break;}
            if(inside) return true;
        }
        return false;
    }
};

Deck readDeck(const std::string& world,int field) {
    const char* starts[]={"Lane({{38,0}","Lane({{20,0}","Lane({{4,276},{10,239}"};
    const auto begin=world.find(starts[field]),end=world.find("}},",begin);
    assert(begin!=std::string::npos && end!=std::string::npos);
    Deck deck;
    deck.laneWidth=std::stod(world.substr(end+3));
    assert(world.find("Runway(0,0,Data->Length,Scene == 2 ? 61. : 45.")!=std::string::npos);
    deck.runwayWidth=field==2?61.:45.;
    auto points=world.substr(begin+5,end-begin-5);
    for(char& c:points) if(c=='{' || c=='}' || c==',') c=' ';
    std::istringstream input(points);
    std::vector<P> path;
    for(P v;input>>v.x>>v.y;) path.push_back(v);
    assert(path.size()>=6);
    // The concrete edges share mitres at the Lane stations. Reconstruct
    // the same cross sections as FlightWorld.cpp without any taxi samples.
    std::vector<P> edge;
    for(size_t i=0;i<path.size();++i) {
        const P a=i?unit(path[i]-path[i-1]):P{};
        const P b=i+1<path.size()?unit(path[i+1]-path[i]):P{};
        const P m=unit(a+b);
        edge.push_back(right(m)*(.5*deck.laneWidth/std::max(.68,dot(m,i?a:b))));
        if(i) deck.strips.push_back({path[i-1]-edge[i-1],path[i]-edge[i],
                                     path[i]+edge[i],path[i-1]+edge[i-1]});
    }
    return deck;
}

std::vector<P> tread(const std::string& kind) {
    std::ifstream file("Content/Art/Models/blue_"+kind+"_gear.wfr",std::ios::binary);
    std::uint32_t header[3]{};
    file.read(reinterpret_cast<char*>(header),sizeof(header));
    assert(file && header[0]==0x31524657 && header[1]>0 && header[1]<1000000);
    std::vector<std::array<float,6>> vertices(header[1]);
    file.read(reinterpret_cast<char*>(vertices.data()),vertices.size()*sizeof(vertices[0]));
    assert(file);
    float low=vertices[0][1];
    for(const auto& v:vertices) low=std::min(low,v[1]);
    // WFR axes forward/up/right. Retain the lowest 3 mm of all three tyres,
    // matching the contact-band test in pad-grade.py.
    std::vector<P> wheels;
    bool nose=false,left=false,rightMain=false;
    for(const auto& v:vertices) if(v[1]<low+.003) {
        wheels.push_back({v[0],v[2]});
        nose|=v[0]>1; left|=v[2]<-1; rightMain|=v[2]>1;
    }
    assert(nose && left && rightMain);
    return wheels;
}
}

int main() {
    std::ifstream source("Source/Watchfloor/World/FlightWorld.cpp");
    const std::string world((std::istreambuf_iterator<char>(source)),{});
    const std::vector<std::string> fleet[]={{"mq9","rq170"},{"mq9"},{"rq180","mq4","rq4"}};
    const P start[]={{36.42,-100},{-17.81,-109},{112,130.31}};
    const double hold[]={-78,-81,94},roll[]={56.84,35,218};
    constexpr int steps=2048;
    for(int f=0;f<3;++f) {
        const Deck ground=readDeck(world,f);
        std::vector<P> tyres;
        for(const auto& model:fleet[f]) {
            auto contacts=tread(model);
            tyres.insert(tyres.end(),contacts.begin(),contacts.end());
        }
        const auto at=WatchLaunch::Taxi(f,-1);
        const P along={std::cos(at.yaw*rad),std::sin(at.yaw*rad)};
        assert(length(P{at.x,at.y}-start[f])<1e-8);
        const double stop=(hold[f]-at.y)/along.y;
        assert(stop>20 && stop<51);
        // Both mandatory signs fit inside the opening 67 degree lens.
        const double caseWidth=.54+.39*(f==2?7:2);
        assert(ground.laneWidth*.5+2.9+caseWidth<stop*std::tan(33.5*rad));
        for(double side:{-1.,1.}) {
            const P edge=right(along)*(side*ground.laneWidth*.5);
            assert(ground.paved(start[f]+edge*.98));
            assert(!ground.paved(start[f]+edge*1.02));
        }
        auto previous=at;
        double stride=0;
        bool crossed=false;
        for(int i=0;i<=steps;++i) {
            const auto pose=WatchLaunch::Taxi(f,double(i)/steps);
            const P p{pose.x,pose.y},forward{std::cos(pose.yaw*rad),std::sin(pose.yaw*rad)};
            assert(ground.paved(p));
            for(P t:tyres) assert(ground.paved(p+forward*t.x+right(forward)*t.y));
            if(i) {
                const P delta=p-P{previous.x,previous.y};
                if(i==1) stride=length(delta);
                assert(stride>.04 && stride<.1 && std::abs(length(delta)/stride-1)<.02);
                assert(std::abs(pose.yaw-previous.yaw)<.5 && dot(unit(delta),forward)>.9999);
            }
            if(!crossed && (pose.y-hold[f])*along.y>=0) {
                assert(length(p-(start[f]+along*stop))<=stride+1e-8);
                crossed=true;
            }
            previous=pose;
        }
        assert(crossed && std::abs(previous.x-roll[f])<1e-8);
        assert(std::abs(previous.y)<1e-8 && std::abs(previous.yaw)<1e-8);
        assert(std::abs(WatchLaunch::Taxi(f,2.).x-roll[f])<1e-8);
        std::cout<<"Field "<<f<<": "<<(steps+1)*tyres.size()<<" tyre positions on pavement, "
                 <<stop<<" m to hold, lined up at "<<previous.x<<" m\n";
    }
}

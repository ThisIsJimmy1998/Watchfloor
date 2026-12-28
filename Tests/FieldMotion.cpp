// Offline harness for the actual airfield camera and sampling methods.
// field-motion.mjs extracts their bodies from WatchSim.cpp before compilation.
#include <algorithm>
#include <cassert>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <map>
#include <memory>
#include <string>
#include <vector>
#include "../Source/Watchfloor/Simulation/LaunchLine.h"
#define TEXT(x) x
constexpr double UE_PI=3.141592653589793,Day=86400.;
namespace FMath {
double SmoothStep(double a,double b,double t) {
    double k=std::clamp((t-a)/(b-a),0.,1.);
    return k*k*(3.-2.*k);
}
}
struct Object;
struct J {
    std::shared_ptr<Object> value;
    std::string text;
    double number=0;
    J()=default;
    bool object()const{return bool(value);}
    J(const char* s):text(s) {}
    J(double x):number(x) {}
    std::string s() const {return text;}
    double n(double fallback=0.) const {return value?fallback:number;}
    void set(const std::string& key,const J& x);
    J operator[](const std::string& key) const;
};
struct Object {
    std::map<std::string,J> Values;
    Object* AsObject(){return this;}
};
void J::set(const std::string& key,const J& x){value->Values[key]=x;}
J J::operator[](const std::string& key) const {
    return value && value->Values.count(key)?value->Values.at(key):J();
}
J obj(){J j;j.value=std::make_shared<Object>();return j;}
template<class T> bool valid(const T& x,int i){return i>=0&&i<int(x.size());}
struct Asset {
    double roll=-1,lift=-1;int field=0;
    J data=obj();std::string label;
    enum Phase{Queued} phase=Queued;
    int mode()const{return 0;}
};
using Phase=Asset::Phase;
struct Camera {
    J data;
    bool live=false,night=false,canCapture=false;
    std::string status;
    double along=0,lateral=0,yaw=0,pitch=0,height=0,fov=60;
    int mode=0,field=-1;
};
struct Field {std::string name;struct {double lat=0,lon=0;} loc;double heading=0;};
struct Sim {
    std::vector<Asset> assets{Asset()};
    std::vector<int> pirs{1};
    std::vector<Field> fields{3};
    int viewing=0,selected=0;
    bool observing=true;
    J activeLook=obj();
    double now=0,motionAt=0;
    struct {
        int queries=0;
        J next=obj();
        J call(const J& request){
            assert(request["op"].s()=="lens" && request["fieldMotion"].n()==1.); ++queries;
            J reply=obj();reply.set("camera",next);return reply;
        }
    } rules;
    J viewRequest(const char* op)const{J q=obj();q.set("op",op);return q;}
    int band(std::string)const{return 0;}
    void sampleFieldMotion(bool settle=false);
    Camera camera(int asset)const;
    Camera camera(int asset,const J& look)const;
};
#include "FieldProduction.inl"
int main() {
    Sim s;
    s.activeLook.set("state","airfield");
    s.activeLook.set("mode","IR");
    s.activeLook.set("t",0.);
    s.activeLook.set("trafficFollow",41.);
    for(const char* key:{"fieldWeather","solar","moon","sun","sensors"}) {
        s.activeLook.set(key,16.);s.rules.next.set(key,6.);
    }
    s.rules.next.set("state","airfield");
    s.rules.next.set("mode","EO");
    s.rules.next.set("trafficFollow",91.);
    const J original=s.activeLook;
    for(int i=0;i<=120;++i) {
        s.now=i/60.;
        for(const char* key:{"visitors","blue","redAir"}) s.rules.next.set(key,s.now);
        s.sampleFieldMotion();s.sampleFieldMotion();
        assert(s.rules.queries==i/2);
        for(const char* key:{"visitors","blue","redAir"}) {
            assert(s.activeLook[key].n()==(i/2)/30.);
            assert(!original.value->Values.count(key));
        }
        assert(s.activeLook["t"].n()==0 && s.activeLook["mode"].s()=="IR");
        assert(s.activeLook["trafficFollow"].n()==41.);
        for(const char* key:{"fieldWeather","solar","moon","sun","sensors"})
            assert(s.activeLook[key].n()==16. && original[key].n()==16.);
    }
    s.now=2.+1./60.;
    s.rules.next.set("blue",s.now);
    s.sampleFieldMotion();
    assert(s.rules.queries==60);
    s.sampleFieldMotion(true);s.sampleFieldMotion(true);
    assert(s.rules.queries==61&&s.activeLook["blue"].n()==s.now);
    s.observing=false;s.now=3.;s.sampleFieldMotion();
    s.observing=true;s.activeLook.set("state","transit");s.sampleFieldMotion();
    assert(s.rules.queries==61);
    s.activeLook.set("state","airfield");s.rules.next.set("state","transit");s.sampleFieldMotion();
    assert(s.rules.queries==62 && s.activeLook["blue"].n()==2.+1./60.);
    // The apron pose from a motion-only reply can update an existing
    // taxi-in. It must never carry over into airborne or preflight views.
    s.rules.next.set("state","airfield");
    J taxi=obj();taxi.set("x",123.);taxi.set("y",-311.);taxi.set("yaw",180.);
    s.rules.next.set("taxiView",taxi);
    s.sampleFieldMotion(true);
    assert(!s.activeLook["taxiView"].object());
    s.activeLook.set("taxiView",obj());
    J returning=obj();returning.set("phase","taxi-in");
    s.assets[0].data.set("flight",returning);
    s.now=4.;s.sampleFieldMotion(true);
    const Camera pad=s.camera(0);
    assert(pad.live && pad.along==123. && pad.lateral==-311. && pad.yaw==180. && pad.height==1.35);
    // A cancelled takeoff never gets a lift time. Use the moving pose
    // throughout acceleration and braking instead of freezing at lineup.
    for(const char* stage:{"roll","rollout"}) {
        returning.set("phase",stage);
        taxi.set("x",425.);taxi.set("y",0.);taxi.set("yaw",0.);
        const auto abort=s.camera(0);
        assert(abort.live && !abort.canCapture && abort.along==425. && abort.lateral==0. &&
               abort.height==1.35 && abort.yaw==0.);
    }
    s.activeLook.set("taxiView",J());
    std::string phase;
    Asset& a=s.assets[0];
    std::cout<<std::setprecision(16);
    while(std::cin>>a.field>>a.roll>>a.lift>>s.now>>phase) {
        J pose=obj();pose.set("phase",phase.c_str());a.data.set("flight",pose);
        const Camera c=s.camera(0);
        std::cout<<c.live<<' '<<c.canCapture<<' '<<c.field<<' '<<c.fov<<' '
                 <<c.along<<' '<<c.lateral<<' '<<c.height<<' '<<c.yaw<<' '<<c.pitch<<'\n';
    }
}

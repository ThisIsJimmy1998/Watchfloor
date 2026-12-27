// Compile the production frame sampler with a counting, read-only lens.
#include <cassert>
#include <cmath>
#include <map>
#include <optional>
#include <string>
#include <vector>
#define TEXT(x) x
namespace FMath {long RoundToInt(double n) {return std::lround(n);}}
struct J {
    std::map<std::string,J> values;
    std::string str;
    double number=0.;
    J operator[](const std::string& key)const {
        return values.count(key)?values.at(key):J{};
    }
    void set(const std::string& key,double x){ values[key].number=x; }
    std::string s()const{return str;}
    double n()const{return number;}
    bool b()const{return number!=0.;}
    bool object()const{return !values.empty();}
};
template<class T> bool valid(const T& x,int i) {return i>=0&&i<int(x.size());}
struct Camera {
    bool canCapture=true;
    int pir=2,mode=0,site=0,count=6;
    std::string key="FIGHTERS",variant="true",status="On target";
    J data;
};
struct Sim {
    struct Aircraft {int field=1;std::string uid="MQ9-3";};
    std::vector<Aircraft> assets{Aircraft{}};
    std::vector<int> pirs{0};
    int viewing=0,selected=0;
    bool observing=true;
    double motionAt=0.,now=0.;
    J activeLook;
    std::optional<Camera> siteFrame;
    Camera candidate;
    Camera camera(int,const J& look) const {
        Camera c=candidate;c.data=look;return c;
    }
    struct {
        int queries=0;
        J image;
        J call(const std::string& op){
            assert(op=="lens");++queries;
            J v;v.values["camera"]=image;return v;
        }
    } rules;
    std::string viewRequest(const char* op)const{return op;}
    void sampleSiteMotion(int,Camera&,bool settle=false);
};
#include "SiteProduction.inl"

int main() {
    Sim s;
    s.activeLook.values["state"].str="range";
    s.activeLook.values["asset"].str="MQ9-3";
    s.activeLook.set("ok",1.);s.activeLook.set("live",1.);
    s.rules.image=s.activeLook;
    auto read=[&](){
        Camera shown;shown.data=s.activeLook;
        s.sampleSiteMotion(0,shown);
        return shown.data["t"].n();
    };
    for(int i=0;i<=120;++i) {
        s.now=i/60.;
        assert(read()==double(i/2)/30.);
        assert(read()==double(i/2)/30.);
        assert(s.rules.queries==i/2);
        assert(!s.activeLook.values.count("t"));
    }
    // Pausing between updates snaps to the precise stored time, once.
    s.now=2.+1./60.;
    assert(read()==2.);
    Camera paused;
    s.sampleSiteMotion(0,paused,true);
    s.sampleSiteMotion(0,paused,true);
    assert(paused.data["t"].n()==s.now&&s.rules.queries==61);
    // Rewind, pause and a complete watch read discard all stored preview frames.
    s.now=s.motionAt=1.;s.siteFrame.reset();
    assert(read()==0.&&s.rules.queries==61);
    s.now=2.;s.assets[0].field=-1;
    assert(read()==0.&&s.rules.queries==61);
    s.assets[0].field=1;s.observing=false;
    assert(read()==0.&&s.rules.queries==61);s.observing=true;
    auto refuse=[&](auto change){
        s.rules.image=s.activeLook;s.candidate=Camera{};
        s.now+=1.;assert(read()==s.now);
        change();
        s.now+=1.;assert(read()==0.&&!s.siteFrame);
    };
    refuse([&]{s.rules.image.set("live",0.);});
    refuse([&]{s.rules.image.set("ok",0.);});
    refuse([&]{s.rules.image.set("orbital",1.);});
    refuse([&]{s.rules.image.set("ccd",1.);});
    refuse([&]{s.rules.image.values["state"].str="lost";});
    refuse([&]{s.rules.image.values["asset"].str="MQ9-1";});
    refuse([&]{s.rules.image.values["free"].set("yaw",20.);});
    refuse([&]{s.candidate.key="SORTIE";});
    refuse([&]{s.candidate.pir=3;});
    refuse([&]{s.candidate.site=4;});
    refuse([&]{s.candidate.variant="benign";});
    refuse([&]{s.candidate.mode=1;});
    refuse([&]{s.candidate.count=7;});
    refuse([&]{s.candidate.canCapture=false;});
    refuse([&]{s.candidate.status="Dazzle";});
    s.candidate=Camera{};s.candidate.key="BARRIER";
    Camera shown=s.candidate;
    s.rules.image=s.activeLook;s.rules.image.set("dx",1.);
    s.now+=1.;s.sampleSiteMotion(0,shown);
    assert(!s.siteFrame&&!shown.data.object());
}

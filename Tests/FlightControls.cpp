// flight-controls.mjs supplies the production Sim methods and replays their
// gaze requests through both the source and packaged rules.
#include <cassert>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct J {
    std::map<std::string,J> fields;
    double number=0;
    bool flag=false;
    J()=default;
    J(int x):number(x){}
    J(double x):number(x){}
    J(bool x):flag(x){}
    bool b()const {return flag;}
    bool object()const {return !fields.empty();}
    std::string s(const char* fallback)const {return fallback;}
    J operator[](const std::string& key)const {return fields.count(key)?fields.at(key):J{};}
    J operator[](int i)const {return (*this)[std::to_string(i)];}
};
J obj(std::initializer_list<std::pair<const char*,J>> entries){
    J value;
    for(const auto& pair:entries)value.fields.insert(pair);
    return value;
}
template<class T> bool valid(const T& xs,int i){return i>=0 && i<int(xs.size());}
struct Camera {bool live=true,canLookAhead=true,freeLook=false,headingLocked=false;double fov=26;};
struct Aircraft {
    std::vector<int> modes{0,1,2};
    int sensor=0;
    int mode()const {return modes.at(sensor);}
};
const char* name(int index){return index==0?"EO":index==1?"IR":"SAR";}
struct Sim {
    int viewing=0,manualSensor=-1,cueSensor=-1,reads=0,lenses=0;
    bool observing=true;
    std::string message;
    std::vector<Aircraft> assets{Aircraft{}};
    J gaze,activeLook;
    Camera display;
    Camera camera(int i)const {assert(i==viewing);return display;}
    void refresh(){++reads;assets[0].sensor=manualSensor<0?0:manualSensor;}
    void refreshView(){
        ++lenses;
        display.freeLook=gaze.object();
        display.headingLocked=gaze["locked"].b();
        display.fov=gaze["fov"].number;
        assets[0].sensor=manualSensor<0?0:manualSensor;
    }
    #include "FlightDeclarations.inl"
};
#include "FlightProduction.inl"

int main(){
    double heading,turned;
    assert(std::cin>>heading>>turned);
    Sim s;
    auto emit=[&](){
        for(auto key:{"yaw","pitch","fov"})std::cout<<std::setprecision(17)<<s.gaze[key].number<<' ';
        std::cout<<s.gaze["locked"].b()<<'\n';
    };
    s.activeLook=obj({{"sensors",obj({{"0",obj({{"ok",true},{"usual",true}})},
                                       {"1",obj({{"ok",true}})},{"2",obj({{"ok",false}})}})}});
    assert(!s.selectMode(0,0) && !s.selectMode(1,0) && !s.selectMode(0,-1) && !s.selectMode(0,3));
    assert(!s.selectMode(0,2) && s.reads==0 && s.lenses==0);
    assert(s.selectMode(0,1) && s.manualSensor==1 && s.reads==1);
    assert(!s.selectMode(0,1) && s.reads==1);
    assert(s.cycleMode(0) && s.manualSensor==-1 && s.reads==2);
    assert(!s.steerView(0,0,0,26,true) && s.lenses==0);
    assert(s.lookAhead(0,true) && s.display.headingLocked);
    assert(s.steerView(0,heading,0,18,true) && s.display.headingLocked);
    emit();
    assert(s.selectMode(0,1) && s.display.headingLocked && s.lenses==3 && s.reads==2);
    assert(s.cycleMode(0) && s.manualSensor==-1 && s.display.headingLocked && s.lenses==4);
    assert(!s.steerView(0,turned,0,0,true) && !s.steerView(0,NAN,0,18,true) && s.lenses==4);
    // The four-argument form explicitly releases at the current heading.
    assert(s.steerView(0,turned,0,18) && !s.display.headingLocked);
    emit();
    assert(s.steerView(0,turned,-6,12,true) && !s.display.headingLocked);
    emit();
    s.returnToCue();
    assert(!s.display.freeLook && s.reads==2 && s.lenses==7);
}

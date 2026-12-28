// The test extracts the production selectors from Sites.cpp. Substitute
// only the JSON field access and metre vector operators used by that code.
#include <cassert>
#include <cmath>
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct FVector {
    double X,Y,Z;
    FVector(double x,double y,double z):X(x),Y(y),Z(z) {}
    FVector operator+(FVector b) const {return {X+b.X,Y+b.Y,Z+b.Z};}
};
namespace wf {
struct J {
    std::string text;
    double number=0;
    std::map<std::string,J> fields;
    std::vector<J> rows;
    const J& operator[](const char* key)const{return fields.at(key);}
    J& operator[](const char* key){return fields[key];}
    const std::string& s()const{return text;}
    double n()const{return number;}
    const std::vector<J>& items()const{return rows;}
    bool has()const{return !fields.empty();}
};
struct Camera {int site;std::string key;J data;};
}
#include "FixedScene.inl"

static void check(const std::string& from,const std::string& to,double east,double south) {
    const bool shoal=from=="MILITIA";
    wf::Camera c{shoal?2:1,from,{}};
    c.data["scene"].text=from;
    c.data["dx"].number=c.data["dz"].number=0.;
    auto& rows=c.data["neighbors"].rows;
    wf::J group;
    group["scene"].text=to;
    group["part"].text="fixed";
    group["dx"].number=east;
    group["dz"].number=south;
    auto convoy=group;
    convoy["scene"].text="SORTIE";
    convoy["part"].text="moving";
    rows={convoy,group};
    int changes=0;
    std::string last;
    for(double f:{-3.,0.,.495,.499999,.5,.500001,.505,1.,3.}) {
        c.data["panX"].number=east*f;
        c.data["panZ"].number=south*f;
        const auto chosen=FixedScene(c);
        const std::string key=chosen["scene"].s();
        const bool remote=shoal || f>.5 || (f==.5 && to=="SUBS");
        assert(key==(remote?to:from));
        if(!last.empty() && key!=last)++changes;
        last=key;
        if(shoal)continue;
        const auto origin=BasinOrigin(chosen);
        const double x=key=="AMPHIB"?50.:key=="SORTIE"?90.:0.;
        const double y=key=="AMPHIB"?289.:key=="SORTIE"?-971.:0.;
        assert(std::abs(origin.X-x-(remote?east:0.))<1e-8);
        assert(std::abs(origin.Y-y-(remote?south:0.))<1e-8);
    }
    assert(changes==(shoal?0:1));
    rows.pop_back();
    assert(FixedScene(c)["scene"].s()==from); // a departing column cannot move the shore
}

int main(){
    std::string a,b;
    double x,y;
    int count=0;
    while(std::cin>>a>>b>>x>>y){check(a,b,x,y);++count;}
    assert(count==4);
}

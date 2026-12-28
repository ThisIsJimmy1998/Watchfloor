// Run independently of Unreal. The signed player's controller test also
// exercises this projection against a full live watch (feed-orders).
#include "../Source/Watchfloor/FeedAssignments.h"
#include <cassert>
#include <cstdio>
#include <string>

namespace
{
struct Value {
    std::string Text;
    double Number=0;
    bool b() const { return Number!=0; }
    bool has() const { return !Text.empty(); }
    double n() const { return Number; }
    std::string s() const { return Text; }
};
struct Record {
    std::string Pir,Stage;
    int AvailableAt=0;
    bool Bumped=false;
    struct Order {
        Value Pir,Stage,AvailableAt,Bumped;
        Value operator[](std::string k) const { return k=="pir"?Pir:Stage; }
        double n() const { return AvailableAt.n(); }
        bool b() const { return Bumped.b(); }
    };
    Order operator[](const char*) const { return {{Pir},{Stage},{"",double(AvailableAt)},{"",double(Bumped)}}; }
};
struct Pir { std::string id,parent; int issued,priority,deadline; };
struct Asset { int field; Record data; };
struct Shot { int pir,asset,time; bool available; Record data; };
struct Watch {
    std::vector<Pir> pirs;
    std::vector<Asset> assets;
    std::vector<Shot> shots;
    int now=100;
    bool open(int i) const { return pirs[i].issued<=now && now<pirs[i].deadline; }
    int target(const std::string& id) const {
        for(unsigned int i=0;i<pirs.size();++i) if(pirs[i].id==id) return i;
        return -1;
    }
};
}
int main()
{
    using namespace WatchAssignments;
    for(int Count=0;Count<=10;++Count) for(auto [W,H]:std::vector<std::pair<float,float>>{
        {1440,900},{1600,900},{1440,1080},{2560,900},{1440,1440}}) {
        const FLayout L(W,H,Count);
        assert(L.X>W/2 && L.X+L.Width<=W-16 && L.Y>=20 && L.Y+L.Height<=H-20);
        assert(L.Stride>=42 && L.Rows>=L.Y+130 && L.Details==L.Rows+Count*L.Stride);
        assert(L.Routes+144+36<=L.Y+L.Height-12);
        const float InnerColumn=(L.Width-36-10)/2-26;
        assert(InnerColumn*.4f>110 && InnerColumn*.6f-8>165);
    }
    Watch G{
        {{"1","",0,1,300},{"2","",0,1,200},{"2b","2",0,1,200},{"3","",0,2,150},
         {"4","",0,2,340},{"5","",20,1,500},{"6","",35,2,510},{"6b","6",35,2,510},
         {"7","",75,2,520},{"8","",101,1,600}},
        {{0,{"1","transit"}},{0,{"2b","pending"}},{0,{"2","recall"}},{0,{"1","queued"}},
         {-1,{"3","orbit"}},{-1,{"1","orbit"}}},
        {{2,4,15,false,{"","",190}},{2,5,20,false,{"","",140}},{2,4,70,false,{"","",120,true}},
         {0,5,90,true,{}},{0,4,95,true,{}},{0,0,97,true,{}},{0,4,130,false,{"","",290}}}};
    const FBoard Before(G);
    assert(Before.Rows.size()==9 && Before.Requirements==7 && Before.OpenTargets==9 && Before.Find(9)<0);
    assert(Before.Find(1)==0 && Before.Find(2)==1 && Before.Find(0)==2 && Before.Find(3)==4);
    assert(Before.Rows[0].Aircraft.empty() && Before.Rows[0].Pending==0);
    assert(Before.Rows[1].Aircraft==std::vector<int>{1});
    assert(Before.Rows[1].Pending==2 && Before.Rows[1].Next==1);
    assert(Before.Rows[2].Aircraft==std::vector<int>({0,3}));
    assert(Before.Rows[2].Held==2 && Before.Rows[2].Last==4 && Before.Rows[2].Pending==0);
    assert(Before.Rows[4].Aircraft.empty());
    G.now=101;
    const FBoard Heavy(G);
    assert(Heavy.Rows.size()==10 && Heavy.OpenTargets==10 && Heavy.OpenRequirements==8);
    G.now=200;
    const FBoard Late(G);
    assert(Late.OpenRequirements==6 && Late.OpenTargets==7 && Late.Find(1)==7 && Late.Find(2)==8);
    std::puts("Verified 55 tasking layouts, 8 PIRs with 10 aim points, pending and recalled aircraft, orbital passes, satellite orders, delivery and expiry.");
}

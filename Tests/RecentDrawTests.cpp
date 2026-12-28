#include "../Source/Watchfloor/RecentDraw.h"
#include <cassert>
#include <iostream>
#include <set>

int main()
{
    using namespace WatchDraw;
    const std::vector<std::string> Pool={"AMPHIB","SORTIE","RADARS","COMBATANTS","MILITIA",
                                         "BARRIER","FIGHTERS","SAG","SUBS","DREDGE"};
    std::set<std::uint64_t> Seen;
    unsigned int Count=0;
    for(int N:{6,8}) {
        for(int Mask=0;Mask<1024;++Mask) {
            if((Mask&3)==3) continue;
            std::vector<std::string> Keys;
            for(int I=0;I<10;++I) if(Mask&(1<<I)) Keys.push_back(Pool[I]);
            auto ID=Signature(Keys,N);
            if(int(Keys.size())!=N) { assert(!ID);continue; }
            assert(ID && Seen.insert(ID).second);
            ++Count;
            std::reverse(Keys.begin(),Keys.end());
            assert(Signature(Keys,N)==ID);
            Keys[0]=Keys[1];
            assert(!Signature(Keys,N));
        }
        assert(Count==(N==6?140u:157u));
    }
    FRecent Recent;
    assert(!Recent.Retry(101,1));
    Recent.Remember(101);
    assert(Recent.Retry(101,1) && !Recent.Retry(202,1));
    Recent.Remember(202);
    Recent.Remember(202);
    assert(Recent.Retry(101,2) && Recent.Retry(202,2) && !Recent.Retry(202,3));
    Recent.Remember(303);
    assert(!Recent.Retry(101,1) && Recent.Retry(202,2) && Recent.Retry(303,1));
    std::cout<<"Verified all 157 legal draw signatures, order independence and the two-retry bound.\n";
}

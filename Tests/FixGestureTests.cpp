#include <initializer_list>
#include "FixGesture.h"
#include <cassert>
#include <cstdio>

int main()
{
    FWatchFixGesture Fix;
    assert(!Fix.Release(0,100.,100.,true));
    // Only a release less than five logical pixels from its press is
    // a mark. Exactly five is a pan, regardless of viewport scale.
    for(double Scale:{1.,1.5,2.,2.4})
    {
        for(int X=-6;X<=6;++X)
        for(int Y=-6;Y<=6;++Y)
        {
            Fix.Press(0,100.,100.);
            const bool Hit=Fix.Release(0,(100+X)*Scale/Scale,(100+Y)*Scale/Scale,true);
            assert(Hit==(X*X+Y*Y<25));
            assert(!Fix.Release(0,100.,100.,true));
        }
    }
    Fix.Press(1,400.,200.);
    assert(!Fix.Release(1,460.,200.,true));
    Fix.Press(2,400.,200.);
    assert(!Fix.Release(1,400.,200.,true));
    Fix.Press(2,400.,200.);
    assert(!Fix.Release(2,400.,200.,false));
    Fix.Press(2,400.,200.);
    Fix.Cancel();
    assert(!Fix.Release(2,400.,200.,true));
    std::puts("Verified image fix click, pan, cancellation, source and release boundaries.");
}

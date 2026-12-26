#pragma once
#include <cerrno>
#include <cstddef>
#include <fcntl.h>
#include <unistd.h>

namespace WatchExport
{
// On the Mac player the generic archive writer does not forward the
// no-replace flag to OpenWrite. Reserve a fresh filename atomically.
inline bool WriteOnce(const char* Path,const char* Bytes,std::size_t Length)
{
    if(!Length) return false;
    const int Handle=::open(Path,O_CREAT|O_EXCL|O_WRONLY|O_CLOEXEC,0600);
    if(Handle<0) return false;
    std::size_t Done=0;
    while(Done<Length)
    {
        const auto Written=::write(Handle,Bytes+Done,Length-Done);
        if(Written<0 && errno==EINTR) continue;
        if(Written<=0) break;
        Done+=std::size_t(Written);
    }
    return ::close(Handle)==0 && Done==Length;
}
}

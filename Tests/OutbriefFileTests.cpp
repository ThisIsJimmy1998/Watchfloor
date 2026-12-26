// Compile with clang++ -std=c++20 Tests/OutbriefFileTests.cpp and run
// with the path of a new temporary test directory as the only argument.
#include "../Source/Watchfloor/OutbriefFile.h"
#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>
#include <iostream>

int main(int argc,char** argv)
{
    namespace fs=std::filesystem;
    if(argc!=2 || !fs::create_directory(argv[1])) return 1;
    const fs::path root=argv[1];
    const std::string data="D1 · 205°\nAnalyst’s record\n";
    for(const char* name:{"Debrief.txt","Assessment.json","Watchfloor-outbrief-seed42.html"})
    {
        const auto file=root/name;
        if(!WatchExport::WriteOnce(file.c_str(),data.data(),data.size())) return 2;
        if(WatchExport::WriteOnce(file.c_str(),"changed",7)) return 3;
        const auto alternate=root/(std::string("alias-")+name);
        fs::create_symlink(fs::absolute(file),alternate);
        if(WatchExport::WriteOnce(alternate.c_str(),"changed",7)) return 4;
        std::ifstream input(file,std::ios::binary);
        const std::string loaded(std::istreambuf_iterator<char>(input),{});
        if(loaded!=data) return 5;
        fs::remove(alternate);
        fs::remove(file);
    }
    fs::remove(root);
    std::cout<<"Verified fresh UTF-8 exports and refusal to overwrite existing files or aliases.\n";
}

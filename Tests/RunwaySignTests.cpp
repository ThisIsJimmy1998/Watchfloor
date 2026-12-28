// Exercise the actual sign generator with a small mesh recorder.
// clang++ -std=c++20 -Wall -Wextra -Werror Tests/RunwaySignTests.cpp -o /tmp/check-signs
#include <cassert>
#include <cmath>
#include <cstdio>
#include <set>
#include <string>
#include <vector>

using int32=int;
using FLinearColor=unsigned;
constexpr int Paint=0;
constexpr FLinearColor Color(unsigned C) { return C; }

struct FString : std::string
{
    using std::string::string;
    int Len() const { return int(size()); }
    static FString FromInt(int N) { return FString(std::to_string(N).c_str()); }
};
struct FVector
{
    double X,Y,Z;
    static const FVector UpVector,ForwardVector,RightVector;
    FVector operator+(FVector B) const { return {X+B.X,Y+B.Y,Z+B.Z}; }
    FVector operator-(FVector B) const { return {X-B.X,Y-B.Y,Z-B.Z}; }
    FVector operator*(double S) const { return {X*S,Y*S,Z*S}; }
    friend FVector operator*(double S,FVector A) { return A*S; }
    double Dot(FVector B) const { return X*B.X+Y*B.Y+Z*B.Z; }
    FVector GetSafeNormal() const
    {
        double D=std::sqrt(Dot(*this));
        assert(std::isfinite(D) && D>1.e-7);
        return *this*(1./D);
    }
    static FVector CrossProduct(FVector A,FVector B)
    {
        return {A.Y*B.Z-A.Z*B.Y,A.Z*B.X-A.X*B.Z,A.X*B.Y-A.Y*B.X};
    }
};
const FVector FVector::UpVector{0,0,1},FVector::ForwardVector{1,0,0},FVector::RightVector{0,1,0};

struct FFieldGeometry
{
    struct FFace { FVector P[4],Normal; FLinearColor Color; };
    std::vector<FFace> Faces;
    struct FOrders
    {
        void Append(std::initializer_list<int> Seq)
        {
            const int K=*Seq.begin();
            assert(std::vector<int>(Seq)==std::vector<int>({K,K+2,K+1,K,K+3,K+2}));
        }
    } Indices;
    int Corner=0;
    int Vertex(FVector Point,FVector Normal,FLinearColor Ink,int,float)
    {
        if(Corner==0) Faces.push_back({{},Normal,Ink});
        auto& F=Faces.back();
        assert(std::abs(F.Normal.Dot(Normal)-1.)<1.e-10 && F.Color==Ink);
        const int Index=4*int(Faces.size()-1)+Corner;
        F.P[Corner]=Point;
        Corner=(Corner+1)%4;
        if(Corner==0)
        {
            const auto* P=F.P;
            for(int J:{1,2})
                assert(FVector::CrossProduct(P[J]-P[0],P[J+1]-P[0]).Dot(Normal)>1.e-12);
        }
        return Index;
    }
    void Quad(FVector A,FVector B,FVector C,FVector D,FLinearColor Ink,int,float)
    {
        Faces.push_back({{A,B,C,D},FVector::CrossProduct(B-A,D-A).GetSafeNormal(),Ink});
    }
    void Block(FVector,FVector,FLinearColor,double) {}
    void Drum(FVector,double,double,FLinearColor,int) {}
};
#include "../Source/Watchfloor/World/RunwaySigns.inl"

using WatchLandscape::FRunwaySigns;
static int CheckPanel(const FFieldGeometry& Mesh,FVector Front,FLinearColor Background,FLinearColor Text)
{
    double Low=1e6,High=-1e6,Left=1e6,Right=-1e6,Depth=0;
    FVector Axis=FVector::CrossProduct(Front,FVector::UpVector);
    int Strokes=0;
    for(const auto& F:Mesh.Faces)
    {
        if(F.Normal.Dot(Front)<0.) continue;
        assert(F.Normal.Dot(Front)>.99999);
        for(const auto& P:F.P)
        {
            const double X=P.Dot(Axis);
            if(F.Color==Background)
            {
                assert(Strokes==0);
                Low=std::min(Low,P.Z); High=std::max(High,P.Z);
                Left=std::min(Left,X); Right=std::max(Right,X);
                Depth=P.Dot(Front);
            }
            else
            {
                assert(F.Color==Text && P.Dot(Front)>Depth && Depth>.1175);
                assert(P.Z>Low && P.Z<High && X>Left && X<Right);
            }
        }
        if(F.Color==Text) ++Strokes;
    }
    assert(Strokes>0);
    return Strokes;
}
int main()
{
    FFieldGeometry Mesh;
    FRunwaySigns S{Mesh};
    int Count=0;
    std::set<std::vector<int>> Shapes;
    for(char C:std::string("0123456789LR-"))
    {
        Mesh.Faces.clear();
        FRunwaySigns::FPanel{Mesh,{0.,0.,0.},{0.,1.,0.}}.Label(FString(1,C),1.,S.Ivory);
        std::vector<int> Key;
        for(const auto& Q:Mesh.Faces)
            for(const auto& V:Q.P)
            {
                assert(Q.Normal.X<-.99999);
                Key.push_back(int(std::round(V.Y*1000.)));
                Key.push_back(int(std::round(V.Z*1000.)));
            }
        assert(!Key.empty() && Shapes.insert(Key).second);
    }
    for(int N:{8,10,11}) for(int I=1;I<N;++I)
    {
        Mesh.Faces.clear();
        S.Distance(0,0,I,N-I);
        for(double Side:{-1.,1.})
        {
            int Strokes=CheckPanel(Mesh,{Side,0.,0.},S.Ink,S.Ivory);
            FFieldGeometry Reference;
            FRunwaySigns::FPanel{Reference,{0.,0.,0.},{0.,-Side,0.}}.Label(
                FString::FromInt(Side>0.?I:N-I),.86,S.Ivory);
            assert(Strokes==int(Reference.Faces.size()));
            ++Count;
        }
    }
    for(double Side:{-1.,1.})
        for(auto Marking:{"21","03","09","27","06L","06R","24L","24R",
                          "03-21","27-09","06R-24L","24R-06L"})
        {
            Mesh.Faces.clear();
            S.Hold(0,0,Side,Marking);
            CheckPanel(Mesh,{0.,Side,0.},0xb32320,S.Ivory);
            assert(CheckPanel(Mesh,{0.,-Side,0.},0xeac047,S.Ink)==12);
            Count+=2;
        }
    std::printf("Checked %zu sign glyphs and %d readable faces including both runway directions.\n",Shapes.size(),Count);
}

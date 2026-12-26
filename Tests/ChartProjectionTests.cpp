#include "ChartLens.h"
#include <cassert>
#include <cstdio>
int main(){
  int n=0;
  for(int view=0;view<4;view++){
    FChartLens l;
    double a[]={13,18,15,-18},b[]={125,115,114,179},t[]={.64,0,.32,.78},r[]={65,382,95,9},h[]={0,0,-.12,.3};
    l.Set(a[view],900,r[view],t[view],h[view],view==1,view==3?.25:0.);
    double x,y,f;
    if(!view){for(auto p:{std::pair{14.99,120.49},std::pair{9.74,118.75},std::pair{13.55,144.9},std::pair{9.563,112.893}}){
      assert(l.Plot(p.first,p.second-125,0,x,y,f));printf("%.2f,%.2f\n",800+x,450+y);}}
    for(int i=-800;i<=800;i+=3)for(int j=-450;j<=450;j+=3){
      double u,v,z;
      if(!l.Inverse(i,j,b[view],u,v,z))continue;
      assert(l.Plot(90-v*180,u*360-180-b[view],0,x,y,f));
      assert(std::hypot(x-i,y-j)<1.e-6 && std::abs(f-z)<1.e-8);n++;
    }
  }
  printf("%d matched projected points\n",n);
}

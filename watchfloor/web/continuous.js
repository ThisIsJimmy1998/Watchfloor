(()=>{var xm=0,Mf=1,vm=2;var Jo=1,Js=2,Na=3,Ss=0,Pn=1,tn=2,Qi=0,Es=1,es=2,Sf=3,Ef=4,Dc=5,Ws=100,bm=101,ym=102,wm=103,_m=104,Mm=200,Sm=201,Em=202,Tm=203,sc=204,rc=205,Am=206,Rm=207,Cm=208,Im=209,Pm=210,km=211,Lm=212,Nc=213,Fc=214,Oc=0,Uc=1,Bc=2,Rr=3,zc=4,Hc=5,Vc=6,Gc=7,Tf=0,Dm=1,Nm=2,Fi=0,Af=1,Rf=2,Cf=3,Oi=4,If=5,Pf=6,kf=7;var Lf=300,Ks=301,Nr=302,$c=303,Wc=304,Ko=306,vi=1e3,xi=1001,ac=1002,Sn=1003,Fm=1004;var Qo=1005;var Qt=1006,qc=1007;var ts=1008;var jn=1009,Df=1010,Nf=1011,Fa=1012,Xc=1013,Ui=1014,Mi=1015,ns=1016,Yc=1017,jc=1018,Oa=1020,Ff=35902,Of=35899,Uf=1021,Bf=1022,Si=1023,Yi=1026,Qs=1027,er=1028,Zc=1029,Fr=1030,Jc=1031;var Kc=1033,el=33776,tl=33777,nl=33778,il=33779,Qc=35840,ed=35841,td=35842,nd=35843,id=36196,sd=37492,rd=37496,ad=37488,od=37489,ld=37490,cd=37491,dd=37808,hd=37809,fd=37810,pd=37811,ud=37812,md=37813,gd=37814,xd=37815,vd=37816,bd=37817,yd=37818,wd=37819,_d=37820,Md=37821,Sd=36492,Ed=36494,Td=36495,Ad=36283,Rd=36284,Cd=36285,Id=36286;var wo=2300,oc=2301,nc=2302,df=2400,hf=2401,ff=2402;var Om=3200;var zf=0,Um=1,Rs="",zt="srgb",Cr="srgb-linear",_o="linear",Lt="srgb";var Tr=7680;var pf=519,Bm=512,zm=513,Hm=514,Pd=515,Vm=516,Gm=517,kd=518,$m=519,uf=35044,sl=35048;var Hf="300 es",Di=2e3,Mo=2001;function Vf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function H1(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function wa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Wm(){let n=wa("canvas");return n.style.display="block",n}var Bu={},_a=null;function Gf(...n){let e="THREE."+n.shift();_a?_a("log",e,...n):console.log(e,...n)}function ct(...n){let e="THREE."+n.shift();_a?_a("warn",e,...n):console.warn(e,...n)}function dt(...n){let e="THREE."+n.shift();_a?_a("error",e,...n):console.error(e,...n)}function Ma(...n){let e=n.join(" ");e in Bu||(Bu[e]=!0,ct(...n))}function qm(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Ts=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},kn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zu=1234567,xo=Math.PI/180,Sa=180/Math.PI;function Or(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(kn[n&255]+kn[n>>8&255]+kn[n>>16&255]+kn[n>>24&255]+"-"+kn[e&255]+kn[e>>8&255]+"-"+kn[e>>16&15|64]+kn[e>>24&255]+"-"+kn[t&63|128]+kn[t>>8&255]+"-"+kn[t>>16&255]+kn[t>>24&255]+kn[i&255]+kn[i>>8&255]+kn[i>>16&255]+kn[i>>24&255]).toLowerCase()}function yt(n,e,t){return Math.max(e,Math.min(t,n))}function $f(n,e){return(n%e+e)%e}function V1(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function G1(n,e,t){return n!==e?(t-n)/(e-n):0}function vo(n,e,t){return(1-t)*n+t*e}function $1(n,e,t,i){return vo(n,e,1-Math.exp(-t*i))}function W1(n,e=1){return e-Math.abs($f(n,e*2)-e)}function q1(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function X1(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Y1(n,e){return n+Math.floor(Math.random()*(e-n+1))}function j1(n,e){return n+Math.random()*(e-n)}function Z1(n){return n*(.5-Math.random())}function J1(n){n!==void 0&&(zu=n);let e=zu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function K1(n){return n*xo}function Q1(n){return n*Sa}function ex(n){return(n&n-1)===0&&n!==0}function tx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function nx(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function ix(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),d=a((e+i)/2),h=r((e-i)/2),f=a((e-i)/2),p=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*d,l*h,l*f,o*c);break;case"YZY":n.set(l*f,o*d,l*h,o*c);break;case"ZXZ":n.set(l*h,l*f,o*d,o*c);break;case"XZX":n.set(o*d,l*m,l*p,o*c);break;case"YXY":n.set(l*p,o*d,l*m,o*c);break;case"ZYZ":n.set(l*m,l*p,o*d,o*c);break;default:ct("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ba(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Un(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var An={DEG2RAD:xo,RAD2DEG:Sa,generateUUID:Or,clamp:yt,euclideanModulo:$f,mapLinear:V1,inverseLerp:G1,lerp:vo,damp:$1,pingpong:W1,smoothstep:q1,smootherstep:X1,randInt:Y1,randFloat:j1,randFloatSpread:Z1,seededRandom:J1,degToRad:K1,radToDeg:Q1,isPowerOfTwo:ex,ceilPowerOfTwo:tx,floorPowerOfTwo:nx,setQuaternionFromProperEuler:ix,normalize:Un,denormalize:ba},Oe=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(yt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},bi=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3],f=r[a+0],p=r[a+1],m=r[a+2],v=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(o>=1){e[t+0]=f,e[t+1]=p,e[t+2]=m,e[t+3]=v;return}if(h!==v||l!==f||c!==p||d!==m){let g=l*f+c*p+d*m+h*v;g<0&&(f=-f,p=-p,m=-m,v=-v,g=-g);let u=1-o;if(g<.9995){let x=Math.acos(g),b=Math.sin(x);u=Math.sin(u*x)/b,o=Math.sin(o*x)/b,l=l*u+f*o,c=c*u+p*o,d=d*u+m*o,h=h*u+v*o}else{l=l*u+f*o,c=c*u+p*o,d=d*u+m*o,h=h*u+v*o;let x=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=x,c*=x,d*=x,h*=x}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[a],f=r[a+1],p=r[a+2],m=r[a+3];return e[t]=o*m+d*h+l*p-c*f,e[t+1]=l*m+d*f+c*h-o*p,e[t+2]=c*m+d*p+o*f-l*h,e[t+3]=d*m-o*h-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(s/2),h=o(r/2),f=l(i/2),p=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=f*d*h+c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h-f*p*m;break;case"YXZ":this._x=f*d*h+c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h+f*p*m;break;case"ZXY":this._x=f*d*h-c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h-f*p*m;break;case"ZYX":this._x=f*d*h-c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h+f*p*m;break;case"YZX":this._x=f*d*h+c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h-f*p*m;break;case"XZY":this._x=f*d*h-c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h+f*p*m;break;default:ct("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],f=i+o+h;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>h){let p=2*Math.sqrt(1+i-o-h);this._w=(d-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>h){let p=2*Math.sqrt(1+o-i-h);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+d)/p}else{let p=2*Math.sqrt(1+h-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(yt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-i*c,this._z=r*d+a*c+i*l-s*o,this._w=a*d-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},$=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Hu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Hu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),d=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+l*c+a*h-o*d,this.y=i+l*d+o*c-r*h,this.z=s+l*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Oh.copy(this).projectOnVector(e),this.sub(Oh)}reflect(e){return this.sub(Oh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(yt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Oh=new $,Hu=new bi,xt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],f=i[2],p=i[5],m=i[8],v=s[0],g=s[3],u=s[6],x=s[1],b=s[4],w=s[7],_=s[2],M=s[5],I=s[8];return r[0]=a*v+o*x+l*_,r[3]=a*g+o*b+l*M,r[6]=a*u+o*w+l*I,r[1]=c*v+d*x+h*_,r[4]=c*g+d*b+h*M,r[7]=c*u+d*w+h*I,r[2]=f*v+p*x+m*_,r[5]=f*g+p*b+m*M,r[8]=f*u+p*w+m*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*r*d+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*a-o*c,f=o*l-d*r,p=c*r-a*l,m=t*h+i*f+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return e[0]=h*v,e[1]=(s*c-d*i)*v,e[2]=(o*i-s*a)*v,e[3]=f*v,e[4]=(d*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=p*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Uh.makeScale(e,t)),this}rotate(e){return this.premultiply(Uh.makeRotation(-e)),this}translate(e,t){return this.premultiply(Uh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Uh=new xt,Vu=new xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Gu=new xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sx(){let n={enabled:!0,workingColorSpace:Cr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Lt&&(s.r=Ms(s.r),s.g=Ms(s.g),s.b=Ms(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Lt&&(s.r=ya(s.r),s.g=ya(s.g),s.b=ya(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Rs?_o:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ma("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ma("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Cr]:{primaries:e,whitePoint:i,transfer:_o,toXYZ:Vu,fromXYZ:Gu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:zt},outputColorSpaceConfig:{drawingBufferColorSpace:zt}},[zt]:{primaries:e,whitePoint:i,transfer:Lt,toXYZ:Vu,fromXYZ:Gu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:zt}}}),n}var Tt=sx();function Ms(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ya(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ra,lc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ra===void 0&&(ra=wa("canvas")),ra.width=e.width,ra.height=e.height;let s=ra.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ra}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wa("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ms(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Ms(t[i]/255)*255):t[i]=Ms(t[i]);return{data:t,width:e.width,height:e.height}}else return ct("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},rx=0,Ea=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:rx++}),this.uuid=Or(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Bh(s[a].image)):r.push(Bh(s[a]))}else r=Bh(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Bh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?lc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ct("Texture: Unable to serialize Texture."),{})}var ax=0,zh=new $,Dn=class n extends Ts{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=xi,s=xi,r=Qt,a=ts,o=Si,l=jn,c=n.DEFAULT_ANISOTROPY,d=Rs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ax++}),this.uuid=Or(),this.name="",this.source=new Ea(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(zh).x}get height(){return this.source.getSize(zh).y}get depth(){return this.source.getSize(zh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){ct(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ct(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Lf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case vi:e.x=e.x-Math.floor(e.x);break;case xi:e.x=e.x<0?0:1;break;case ac:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case vi:e.y=e.y-Math.floor(e.y);break;case xi:e.y=e.y<0?0:1;break;case ac:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Dn.DEFAULT_IMAGE=null;Dn.DEFAULT_MAPPING=Lf;Dn.DEFAULT_ANISOTROPY=1;var Kt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],d=l[4],h=l[8],f=l[1],p=l[5],m=l[9],v=l[2],g=l[6],u=l[10];if(Math.abs(d-f)<.01&&Math.abs(h-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(d+f)<.1&&Math.abs(h+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,w=(p+1)/2,_=(u+1)/2,M=(d+f)/4,I=(h+v)/4,P=(m+g)/4;return b>w&&b>_?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=M/i,r=I/i):w>_?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=M/s,r=P/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=I/r,s=P/r),this.set(i,s,r,t),this}let x=Math.sqrt((g-m)*(g-m)+(h-v)*(h-v)+(f-d)*(f-d));return Math.abs(x)<.001&&(x=1),this.x=(g-m)/x,this.y=(h-v)/x,this.z=(f-d)/x,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this.w=yt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this.w=yt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},cc=class extends Ts{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Qt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Kt(0,0,e,t),this.scissorTest=!1,this.viewport=new Kt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Dn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Qt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ea(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ti=class extends cc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},So=class extends Dn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Sn,this.minFilter=Sn,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var dc=class extends Dn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Sn,this.minFilter=Sn,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var bn=class{constructor(e=new $(1/0,1/0,1/0),t=new $(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Pi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Pi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Pi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Pi):Pi.fromBufferAttribute(r,a),Pi.applyMatrix4(e.matrixWorld),this.expandByPoint(Pi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Il.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Il.copy(i.boundingBox)),Il.applyMatrix4(e.matrixWorld),this.union(Il)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Pi),Pi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(lo),Pl.subVectors(this.max,lo),aa.subVectors(e.a,lo),oa.subVectors(e.b,lo),la.subVectors(e.c,lo),Us.subVectors(oa,aa),Bs.subVectors(la,oa),_r.subVectors(aa,la);let t=[0,-Us.z,Us.y,0,-Bs.z,Bs.y,0,-_r.z,_r.y,Us.z,0,-Us.x,Bs.z,0,-Bs.x,_r.z,0,-_r.x,-Us.y,Us.x,0,-Bs.y,Bs.x,0,-_r.y,_r.x,0];return!Hh(t,aa,oa,la,Pl)||(t=[1,0,0,0,1,0,0,0,1],!Hh(t,aa,oa,la,Pl))?!1:(kl.crossVectors(Us,Bs),t=[kl.x,kl.y,kl.z],Hh(t,aa,oa,la,Pl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Pi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Pi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(vs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),vs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),vs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),vs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),vs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),vs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),vs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),vs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(vs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},vs=[new $,new $,new $,new $,new $,new $,new $,new $],Pi=new $,Il=new bn,aa=new $,oa=new $,la=new $,Us=new $,Bs=new $,_r=new $,lo=new $,Pl=new $,kl=new $,Mr=new $;function Hh(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Mr.fromArray(n,r);let o=s.x*Math.abs(Mr.x)+s.y*Math.abs(Mr.y)+s.z*Math.abs(Mr.z),l=e.dot(Mr),c=t.dot(Mr),d=i.dot(Mr);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}var ox=new bn,co=new $,Vh=new $,yi=class{constructor(e=new $,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):ox.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;co.subVectors(e,this.center);let t=co.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(co,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Vh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(co.copy(e.center).add(Vh)),this.expandByPoint(co.copy(e.center).sub(Vh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},bs=new $,Gh=new $,Ll=new $,zs=new $,$h=new $,Dl=new $,Wh=new $,Ta=class{constructor(e=new $,t=new $(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,bs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=bs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(bs.copy(this.origin).addScaledVector(this.direction,t),bs.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Gh.copy(e).add(t).multiplyScalar(.5),Ll.copy(t).sub(e).normalize(),zs.copy(this.origin).sub(Gh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Ll),o=zs.dot(this.direction),l=-zs.dot(Ll),c=zs.lengthSq(),d=Math.abs(1-a*a),h,f,p,m;if(d>0)if(h=a*l-o,f=a*o-l,m=r*d,h>=0)if(f>=-m)if(f<=m){let v=1/d;h*=v,f*=v,p=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f<=-m?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c):f<=m?(h=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Gh).addScaledVector(Ll,f),p}intersectSphere(e,t){bs.subVectors(e.center,this.origin);let i=bs.dot(this.direction),s=bs.dot(bs)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(r=(e.min.y-f.y)*d,a=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,a=(e.min.y-f.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,bs)!==null}intersectTriangle(e,t,i,s,r){$h.subVectors(t,e),Dl.subVectors(i,e),Wh.crossVectors($h,Dl);let a=this.direction.dot(Wh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;zs.subVectors(this.origin,e);let l=o*this.direction.dot(Dl.crossVectors(zs,Dl));if(l<0)return null;let c=o*this.direction.dot($h.cross(zs));if(c<0||l+c>a)return null;let d=-o*zs.dot(Wh);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Et=class n{constructor(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,g)}set(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,g){let u=this.elements;return u[0]=e,u[4]=t,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=d,u[10]=h,u[14]=f,u[3]=p,u[7]=m,u[11]=v,u[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/ca.setFromMatrixColumn(e,0).length(),r=1/ca.setFromMatrixColumn(e,1).length(),a=1/ca.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*d,p=a*h,m=o*d,v=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=p+m*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=m+p*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*d,p=l*h,m=c*d,v=c*h;t[0]=f+v*o,t[4]=m*o-p,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=p*o-m,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*d,p=l*h,m=c*d,v=c*h;t[0]=f-v*o,t[4]=-a*h,t[8]=m+p*o,t[1]=p+m*o,t[5]=a*d,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*d,p=a*h,m=o*d,v=o*h;t[0]=l*d,t[4]=m*c-p,t[8]=f*c+v,t[1]=l*h,t[5]=v*c+f,t[9]=p*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,p=a*c,m=o*l,v=o*c;t[0]=l*d,t[4]=v-f*h,t[8]=m*h+p,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*h+m,t[10]=f-v*h}else if(e.order==="XZY"){let f=a*l,p=a*c,m=o*l,v=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=f*h+v,t[5]=a*d,t[9]=p*h-m,t[2]=m*h-p,t[6]=o*d,t[10]=v*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(lx,e,cx)}lookAt(e,t,i){let s=this.elements;return Qn.subVectors(e,t),Qn.lengthSq()===0&&(Qn.z=1),Qn.normalize(),Hs.crossVectors(i,Qn),Hs.lengthSq()===0&&(Math.abs(i.z)===1?Qn.x+=1e-4:Qn.z+=1e-4,Qn.normalize(),Hs.crossVectors(i,Qn)),Hs.normalize(),Nl.crossVectors(Qn,Hs),s[0]=Hs.x,s[4]=Nl.x,s[8]=Qn.x,s[1]=Hs.y,s[5]=Nl.y,s[9]=Qn.y,s[2]=Hs.z,s[6]=Nl.z,s[10]=Qn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],f=i[9],p=i[13],m=i[2],v=i[6],g=i[10],u=i[14],x=i[3],b=i[7],w=i[11],_=i[15],M=s[0],I=s[4],P=s[8],y=s[12],E=s[1],A=s[5],L=s[9],S=s[13],C=s[2],k=s[6],N=s[10],O=s[14],U=s[3],z=s[7],H=s[11],V=s[15];return r[0]=a*M+o*E+l*C+c*U,r[4]=a*I+o*A+l*k+c*z,r[8]=a*P+o*L+l*N+c*H,r[12]=a*y+o*S+l*O+c*V,r[1]=d*M+h*E+f*C+p*U,r[5]=d*I+h*A+f*k+p*z,r[9]=d*P+h*L+f*N+p*H,r[13]=d*y+h*S+f*O+p*V,r[2]=m*M+v*E+g*C+u*U,r[6]=m*I+v*A+g*k+u*z,r[10]=m*P+v*L+g*N+u*H,r[14]=m*y+v*S+g*O+u*V,r[3]=x*M+b*E+w*C+_*U,r[7]=x*I+b*A+w*k+_*z,r[11]=x*P+b*L+w*N+_*H,r[15]=x*y+b*S+w*O+_*V,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],f=e[10],p=e[14],m=e[3],v=e[7],g=e[11],u=e[15],x=l*p-c*f,b=o*p-c*h,w=o*f-l*h,_=a*p-c*d,M=a*f-l*d,I=a*h-o*d;return t*(v*x-g*b+u*w)-i*(m*x-g*_+u*M)+s*(m*b-v*_+u*I)-r*(m*w-v*M+g*I)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],f=e[10],p=e[11],m=e[12],v=e[13],g=e[14],u=e[15],x=h*g*c-v*f*c+v*l*p-o*g*p-h*l*u+o*f*u,b=m*f*c-d*g*c-m*l*p+a*g*p+d*l*u-a*f*u,w=d*v*c-m*h*c+m*o*p-a*v*p-d*o*u+a*h*u,_=m*h*l-d*v*l-m*o*f+a*v*f+d*o*g-a*h*g,M=t*x+i*b+s*w+r*_;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let I=1/M;return e[0]=x*I,e[1]=(v*f*r-h*g*r-v*s*p+i*g*p+h*s*u-i*f*u)*I,e[2]=(o*g*r-v*l*r+v*s*c-i*g*c-o*s*u+i*l*u)*I,e[3]=(h*l*r-o*f*r-h*s*c+i*f*c+o*s*p-i*l*p)*I,e[4]=b*I,e[5]=(d*g*r-m*f*r+m*s*p-t*g*p-d*s*u+t*f*u)*I,e[6]=(m*l*r-a*g*r-m*s*c+t*g*c+a*s*u-t*l*u)*I,e[7]=(a*f*r-d*l*r+d*s*c-t*f*c-a*s*p+t*l*p)*I,e[8]=w*I,e[9]=(m*h*r-d*v*r-m*i*p+t*v*p+d*i*u-t*h*u)*I,e[10]=(a*v*r-m*o*r+m*i*c-t*v*c-a*i*u+t*o*u)*I,e[11]=(d*o*r-a*h*r-d*i*c+t*h*c+a*i*p-t*o*p)*I,e[12]=_*I,e[13]=(d*v*s-m*h*s+m*i*f-t*v*f-d*i*g+t*h*g)*I,e[14]=(m*o*s-a*v*s-m*i*l+t*v*l+a*i*g-t*o*g)*I,e[15]=(a*h*s-d*o*s+d*i*l-t*h*l-a*i*f+t*o*f)*I,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+i,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,h=o+o,f=r*c,p=r*d,m=r*h,v=a*d,g=a*h,u=o*h,x=l*c,b=l*d,w=l*h,_=i.x,M=i.y,I=i.z;return s[0]=(1-(v+u))*_,s[1]=(p+w)*_,s[2]=(m-b)*_,s[3]=0,s[4]=(p-w)*M,s[5]=(1-(f+u))*M,s[6]=(g+x)*M,s[7]=0,s[8]=(m+b)*I,s[9]=(g-x)*I,s[10]=(1-(f+v))*I,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=ca.set(s[0],s[1],s[2]).length(),a=ca.set(s[4],s[5],s[6]).length(),o=ca.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),ki.copy(this);let c=1/r,d=1/a,h=1/o;return ki.elements[0]*=c,ki.elements[1]*=c,ki.elements[2]*=c,ki.elements[4]*=d,ki.elements[5]*=d,ki.elements[6]*=d,ki.elements[8]*=h,ki.elements[9]*=h,ki.elements[10]*=h,t.setFromRotationMatrix(ki),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=Di,l=!1){let c=this.elements,d=2*r/(t-e),h=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),m,v;if(l)m=r/(a-r),v=a*r/(a-r);else if(o===Di)m=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Mo)m=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Di,l=!1){let c=this.elements,d=2/(t-e),h=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),m,v;if(l)m=1/(a-r),v=a/(a-r);else if(o===Di)m=-2/(a-r),v=-(a+r)/(a-r);else if(o===Mo)m=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ca=new $,ki=new Et,lx=new $(0,0,0),cx=new $(1,1,1),Hs=new $,Nl=new $,Qn=new $,$u=new Et,Wu=new bi,ni=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-yt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(yt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-yt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(yt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:ct("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return $u.makeRotationFromQuaternion(e),this.setFromRotationMatrix($u,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Wu.setFromEuler(this),this.setFromQuaternion(Wu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ni.DEFAULT_ORDER="XYZ";var Eo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},dx=0,qu=new $,da=new bi,ys=new Et,Fl=new $,ho=new $,hx=new $,fx=new bi,Xu=new $(1,0,0),Yu=new $(0,1,0),ju=new $(0,0,1),Zu={type:"added"},px={type:"removed"},ha={type:"childadded",child:null},qh={type:"childremoved",child:null},En=class n extends Ts{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dx++}),this.uuid=Or(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new $,t=new ni,i=new bi,s=new $(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Et},normalMatrix:{value:new xt}}),this.matrix=new Et,this.matrixWorld=new Et,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Eo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return da.setFromAxisAngle(e,t),this.quaternion.multiply(da),this}rotateOnWorldAxis(e,t){return da.setFromAxisAngle(e,t),this.quaternion.premultiply(da),this}rotateX(e){return this.rotateOnAxis(Xu,e)}rotateY(e){return this.rotateOnAxis(Yu,e)}rotateZ(e){return this.rotateOnAxis(ju,e)}translateOnAxis(e,t){return qu.copy(e).applyQuaternion(this.quaternion),this.position.add(qu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Xu,e)}translateY(e){return this.translateOnAxis(Yu,e)}translateZ(e){return this.translateOnAxis(ju,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ys.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Fl.copy(e):Fl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ho.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ys.lookAt(ho,Fl,this.up):ys.lookAt(Fl,ho,this.up),this.quaternion.setFromRotationMatrix(ys),s&&(ys.extractRotation(s.matrixWorld),da.setFromRotationMatrix(ys),this.quaternion.premultiply(da.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(dt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Zu),ha.child=e,this.dispatchEvent(ha),ha.child=null):dt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(px),qh.child=e,this.dispatchEvent(qh),qh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ys.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ys.multiply(e.parent.matrixWorld)),e.applyMatrix4(ys),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Zu),ha.child=e,this.dispatchEvent(ha),ha.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ho,e,hx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ho,fx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let l=[];for(let c in o){let d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};En.DEFAULT_UP=new $(0,1,0);En.DEFAULT_MATRIX_AUTO_UPDATE=!0;En.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Li=new $,ws=new $,Xh=new $,_s=new $,fa=new $,pa=new $,Ju=new $,Yh=new $,jh=new $,Zh=new $,Jh=new Kt,Kh=new Kt,Qh=new Kt,$s=class n{constructor(e=new $,t=new $,i=new $){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Li.subVectors(e,t),s.cross(Li);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Li.subVectors(s,t),ws.subVectors(i,t),Xh.subVectors(e,t);let a=Li.dot(Li),o=Li.dot(ws),l=Li.dot(Xh),c=ws.dot(ws),d=ws.dot(Xh),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,p=(c*l-o*d)*f,m=(a*d-o*l)*f;return r.set(1-p-m,m,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,_s)===null?!1:_s.x>=0&&_s.y>=0&&_s.x+_s.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,_s)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,_s.x),l.addScaledVector(a,_s.y),l.addScaledVector(o,_s.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Jh.setScalar(0),Kh.setScalar(0),Qh.setScalar(0),Jh.fromBufferAttribute(e,t),Kh.fromBufferAttribute(e,i),Qh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Jh,r.x),a.addScaledVector(Kh,r.y),a.addScaledVector(Qh,r.z),a}static isFrontFacing(e,t,i,s){return Li.subVectors(i,t),ws.subVectors(e,t),Li.cross(ws).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Li.subVectors(this.c,this.b),ws.subVectors(this.a,this.b),Li.cross(ws).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;fa.subVectors(s,i),pa.subVectors(r,i),Yh.subVectors(e,i);let l=fa.dot(Yh),c=pa.dot(Yh);if(l<=0&&c<=0)return t.copy(i);jh.subVectors(e,s);let d=fa.dot(jh),h=pa.dot(jh);if(d>=0&&h<=d)return t.copy(s);let f=l*h-d*c;if(f<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(i).addScaledVector(fa,a);Zh.subVectors(e,r);let p=fa.dot(Zh),m=pa.dot(Zh);if(m>=0&&p<=m)return t.copy(r);let v=p*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector(pa,o);let g=d*m-p*h;if(g<=0&&h-d>=0&&p-m>=0)return Ju.subVectors(r,s),o=(h-d)/(h-d+(p-m)),t.copy(s).addScaledVector(Ju,o);let u=1/(g+v+f);return a=v*u,o=f*u,t.copy(i).addScaledVector(fa,a).addScaledVector(pa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Vs={h:0,s:0,l:0},Ol={h:0,s:0,l:0};function ef(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var tt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=zt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Tt.workingColorSpace){if(e=$f(e,1),t=yt(t,0,1),i=yt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=ef(a,r,e+1/3),this.g=ef(a,r,e),this.b=ef(a,r,e-1/3)}return Tt.colorSpaceToWorking(this,s),this}setStyle(e,t=zt){function i(r){r!==void 0&&parseFloat(r)<1&&ct("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ct("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ct("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=zt){let i=Xm[e.toLowerCase()];return i!==void 0?this.setHex(i,t):ct("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ms(e.r),this.g=Ms(e.g),this.b=Ms(e.b),this}copyLinearToSRGB(e){return this.r=ya(e.r),this.g=ya(e.g),this.b=ya(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zt){return Tt.workingToColorSpace(Ln.copy(this),e),Math.round(yt(Ln.r*255,0,255))*65536+Math.round(yt(Ln.g*255,0,255))*256+Math.round(yt(Ln.b*255,0,255))}getHexString(e=zt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Tt.workingColorSpace){Tt.workingToColorSpace(Ln.copy(this),t);let i=Ln.r,s=Ln.g,r=Ln.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,d=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=d<=.5?h/(a+o):h/(2-a-o),a){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Tt.workingColorSpace){return Tt.workingToColorSpace(Ln.copy(this),t),e.r=Ln.r,e.g=Ln.g,e.b=Ln.b,e}getStyle(e=zt){Tt.workingToColorSpace(Ln.copy(this),e);let t=Ln.r,i=Ln.g,s=Ln.b;return e!==zt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Vs),this.setHSL(Vs.h+e,Vs.s+t,Vs.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Vs),e.getHSL(Ol);let i=vo(Vs.h,Ol.h,t),s=vo(Vs.s,Ol.s,t),r=vo(Vs.l,Ol.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ln=new tt;tt.NAMES=Xm;var ux=0,ji=class extends Ts{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ux++}),this.uuid=Or(),this.name="",this.type="Material",this.blending=Es,this.side=Ss,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=sc,this.blendDst=rc,this.blendEquation=Ws,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new tt(0,0,0),this.blendAlpha=0,this.depthFunc=Rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=pf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Tr,this.stencilZFail=Tr,this.stencilZPass=Tr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){ct(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ct(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Es&&(i.blending=this.blending),this.side!==Ss&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==sc&&(i.blendSrc=this.blendSrc),this.blendDst!==rc&&(i.blendDst=this.blendDst),this.blendEquation!==Ws&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Rr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==pf&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Tr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Tr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Tr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Bn=class extends ji{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ni,this.combine=Tf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var un=new $,Ul=new Oe,mx=0,vn=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=uf,this.updateRanges=[],this.gpuType=Mi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ul.fromBufferAttribute(this,t),Ul.applyMatrix3(e),this.setXY(t,Ul.x,Ul.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)un.fromBufferAttribute(this,t),un.applyMatrix3(e),this.setXYZ(t,un.x,un.y,un.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)un.fromBufferAttribute(this,t),un.applyMatrix4(e),this.setXYZ(t,un.x,un.y,un.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)un.fromBufferAttribute(this,t),un.applyNormalMatrix(e),this.setXYZ(t,un.x,un.y,un.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)un.fromBufferAttribute(this,t),un.transformDirection(e),this.setXYZ(t,un.x,un.y,un.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=ba(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Un(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ba(t,this.array)),t}setX(e,t){return this.normalized&&(t=Un(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ba(t,this.array)),t}setY(e,t){return this.normalized&&(t=Un(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ba(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Un(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ba(t,this.array)),t}setW(e,t){return this.normalized&&(t=Un(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Un(t,this.array),i=Un(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Un(t,this.array),i=Un(i,this.array),s=Un(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Un(t,this.array),i=Un(i,this.array),s=Un(s,this.array),r=Un(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==uf&&(e.usage=this.usage),e}};var To=class extends vn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ao=class extends vn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var ot=class extends vn{constructor(e,t,i){super(new Float32Array(e),t,i)}},gx=0,gi=new Et,tf=new En,ua=new $,ei=new bn,fo=new bn,Mn=new $,_t=class n extends Ts{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gx++}),this.uuid=Or(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Vf(e)?Ao:To)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new xt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return gi.makeRotationFromQuaternion(e),this.applyMatrix4(gi),this}rotateX(e){return gi.makeRotationX(e),this.applyMatrix4(gi),this}rotateY(e){return gi.makeRotationY(e),this.applyMatrix4(gi),this}rotateZ(e){return gi.makeRotationZ(e),this.applyMatrix4(gi),this}translate(e,t,i){return gi.makeTranslation(e,t,i),this.applyMatrix4(gi),this}scale(e,t,i){return gi.makeScale(e,t,i),this.applyMatrix4(gi),this}lookAt(e){return tf.lookAt(e),tf.updateMatrix(),this.applyMatrix4(tf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ua).negate(),this.translate(ua.x,ua.y,ua.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ot(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ct("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new $(-1/0,-1/0,-1/0),new $(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];ei.setFromBufferAttribute(r),this.morphTargetsRelative?(Mn.addVectors(this.boundingBox.min,ei.min),this.boundingBox.expandByPoint(Mn),Mn.addVectors(this.boundingBox.max,ei.max),this.boundingBox.expandByPoint(Mn)):(this.boundingBox.expandByPoint(ei.min),this.boundingBox.expandByPoint(ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&dt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new yi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new $,1/0);return}if(e){let i=this.boundingSphere.center;if(ei.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];fo.setFromBufferAttribute(o),this.morphTargetsRelative?(Mn.addVectors(ei.min,fo.min),ei.expandByPoint(Mn),Mn.addVectors(ei.max,fo.max),ei.expandByPoint(Mn)):(ei.expandByPoint(fo.min),ei.expandByPoint(fo.max))}ei.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Mn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Mn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Mn.fromBufferAttribute(o,c),l&&(ua.fromBufferAttribute(e,c),Mn.add(ua)),s=Math.max(s,i.distanceToSquared(Mn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&dt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new vn(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<i.count;P++)o[P]=new $,l[P]=new $;let c=new $,d=new $,h=new $,f=new Oe,p=new Oe,m=new Oe,v=new $,g=new $;function u(P,y,E){c.fromBufferAttribute(i,P),d.fromBufferAttribute(i,y),h.fromBufferAttribute(i,E),f.fromBufferAttribute(r,P),p.fromBufferAttribute(r,y),m.fromBufferAttribute(r,E),d.sub(c),h.sub(c),p.sub(f),m.sub(f);let A=1/(p.x*m.y-m.x*p.y);isFinite(A)&&(v.copy(d).multiplyScalar(m.y).addScaledVector(h,-p.y).multiplyScalar(A),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-m.x).multiplyScalar(A),o[P].add(v),o[y].add(v),o[E].add(v),l[P].add(g),l[y].add(g),l[E].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let P=0,y=x.length;P<y;++P){let E=x[P],A=E.start,L=E.count;for(let S=A,C=A+L;S<C;S+=3)u(e.getX(S+0),e.getX(S+1),e.getX(S+2))}let b=new $,w=new $,_=new $,M=new $;function I(P){_.fromBufferAttribute(s,P),M.copy(_);let y=o[P];b.copy(y),b.sub(_.multiplyScalar(_.dot(y))).normalize(),w.crossVectors(M,y);let A=w.dot(l[P])<0?-1:1;a.setXYZW(P,b.x,b.y,b.z,A)}for(let P=0,y=x.length;P<y;++P){let E=x[P],A=E.start,L=E.count;for(let S=A,C=A+L;S<C;S+=3)I(e.getX(S+0)),I(e.getX(S+1)),I(e.getX(S+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new vn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new $,r=new $,a=new $,o=new $,l=new $,c=new $,d=new $,h=new $;if(e)for(let f=0,p=e.count;f<p;f+=3){let m=e.getX(f+0),v=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),o.add(d),l.add(d),c.add(d),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),i.setXYZ(f+0,d.x,d.y,d.z),i.setXYZ(f+1,d.x,d.y,d.z),i.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Mn.fromBufferAttribute(e,t),Mn.normalize(),e.setXYZ(t,Mn.x,Mn.y,Mn.z)}toNonIndexed(){function e(o,l){let c=o.array,d=o.itemSize,h=o.normalized,f=new c.constructor(l.length*d),p=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*d;for(let u=0;u<d;u++)f[m++]=c[p++]}return new vn(f,d,h)}if(this.index===null)return ct("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let d=0,h=c.length;d<h;d++){let f=c[d],p=e(f,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,f=c.length;h<f;h++){let p=c[h];d.push(p.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],h=r[c];for(let f=0,p=h.length;f<p;f++)d.push(h[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,d=a.length;c<d;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ku=new Et,Sr=new Ta,Bl=new yi,Qu=new $,zl=new $,Hl=new $,Vl=new $,nf=new $,Gl=new $,em=new $,$l=new $,ft=class extends En{constructor(e=new _t,t=new Bn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Gl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=o[l],h=r[l];d!==0&&(nf.fromBufferAttribute(h,e),a?Gl.addScaledVector(nf,d):Gl.addScaledVector(nf.sub(t),d))}t.add(Gl)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Bl.copy(i.boundingSphere),Bl.applyMatrix4(r),Sr.copy(e.ray).recast(e.near),!(Bl.containsPoint(Sr.origin)===!1&&(Sr.intersectSphere(Bl,Qu)===null||Sr.origin.distanceToSquared(Qu)>(e.far-e.near)**2))&&(Ku.copy(r).invert(),Sr.copy(e.ray).applyMatrix4(Ku),!(i.boundingBox!==null&&Sr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Sr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let g=f[m],u=a[g.materialIndex],x=Math.max(g.start,p.start),b=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let w=x,_=b;w<_;w+=3){let M=o.getX(w),I=o.getX(w+1),P=o.getX(w+2);s=Wl(this,u,e,i,c,d,h,M,I,P),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let g=m,u=v;g<u;g+=3){let x=o.getX(g),b=o.getX(g+1),w=o.getX(g+2);s=Wl(this,a,e,i,c,d,h,x,b,w),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let g=f[m],u=a[g.materialIndex],x=Math.max(g.start,p.start),b=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let w=x,_=b;w<_;w+=3){let M=w,I=w+1,P=w+2;s=Wl(this,u,e,i,c,d,h,M,I,P),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let g=m,u=v;g<u;g+=3){let x=g,b=g+1,w=g+2;s=Wl(this,a,e,i,c,d,h,x,b,w),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function xx(n,e,t,i,s,r,a,o){let l;if(e.side===Pn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Ss,o),l===null)return null;$l.copy(o),$l.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo($l);return c<t.near||c>t.far?null:{distance:c,point:$l.clone(),object:n}}function Wl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,zl),n.getVertexPosition(l,Hl),n.getVertexPosition(c,Vl);let d=xx(n,e,t,i,zl,Hl,Vl,em);if(d){let h=new $;$s.getBarycoord(em,zl,Hl,Vl,h),s&&(d.uv=$s.getInterpolatedAttribute(s,o,l,c,h,new Oe)),r&&(d.uv1=$s.getInterpolatedAttribute(r,o,l,c,h,new Oe)),a&&(d.normal=$s.getInterpolatedAttribute(a,o,l,c,h,new $),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new $,materialIndex:0};$s.getNormal(zl,Hl,Vl,f.normal),d.face=f,d.barycoord=h}return d}var Zi=class n extends _t{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],d=[],h=[],f=0,p=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new ot(c,3)),this.setAttribute("normal",new ot(d,3)),this.setAttribute("uv",new ot(h,2));function m(v,g,u,x,b,w,_,M,I,P,y){let E=w/I,A=_/P,L=w/2,S=_/2,C=M/2,k=I+1,N=P+1,O=0,U=0,z=new $;for(let H=0;H<N;H++){let V=H*A-S;for(let pe=0;pe<k;pe++){let Y=pe*E-L;z[v]=Y*x,z[g]=V*b,z[u]=C,c.push(z.x,z.y,z.z),z[v]=0,z[g]=0,z[u]=M>0?1:-1,d.push(z.x,z.y,z.z),h.push(pe/I),h.push(1-H/P),O+=1}}for(let H=0;H<P;H++)for(let V=0;V<I;V++){let pe=f+V+k*H,Y=f+V+k*(H+1),ne=f+(V+1)+k*(H+1),Te=f+(V+1)+k*H;l.push(pe,Y,Te),l.push(Y,ne,Te),U+=6}o.addGroup(p,U,y),p+=U,f+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Ur(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(ct("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Nn(n){let e={};for(let t=0;t<n.length;t++){let i=Ur(n[t]);for(let s in i)e[s]=i[s]}return e}function vx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Wf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Tt.workingColorSpace}var Ym={clone:Ur,merge:Nn},bx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,en=class extends ji{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bx,this.fragmentShader=yx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ur(e.uniforms),this.uniformsGroups=vx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Ro=class extends En{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Et,this.projectionMatrix=new Et,this.projectionMatrixInverse=new Et,this.coordinateSystem=Di,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Gs=new $,tm=new Oe,nm=new Oe,Yt=class extends Ro{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Sa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sa*2*Math.atan(Math.tan(xo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Gs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Gs.x,Gs.y).multiplyScalar(-e/Gs.z),Gs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gs.x,Gs.y).multiplyScalar(-e/Gs.z)}getViewSize(e,t){return this.getViewBounds(e,tm,nm),t.subVectors(nm,tm)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xo*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ma=-90,ga=1,hc=class extends En{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Yt(ma,ga,e,t);s.layers=this.layers,this.add(s);let r=new Yt(ma,ga,e,t);r.layers=this.layers,this.add(r);let a=new Yt(ma,ga,e,t);a.layers=this.layers,this.add(a);let o=new Yt(ma,ga,e,t);o.layers=this.layers,this.add(o);let l=new Yt(ma,ga,e,t);l.layers=this.layers,this.add(l);let c=new Yt(ma,ga,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Di)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Mo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,d]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,f,p),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Co=class extends Dn{constructor(e=[],t=Ks,i,s,r,a,o,l,c,d){super(e,t,i,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Io=class extends ti{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Co(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Zi(5,5,5),r=new en({name:"CubemapFromEquirect",uniforms:Ur(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Pn,blending:Qi});r.uniforms.tEquirect.value=t;let a=new ft(s,r),o=t.minFilter;return t.minFilter===ts&&(t.minFilter=Qt),new hc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},wt=class extends En{constructor(){super(),this.isGroup=!0,this.type="Group"}},wx={type:"move"},Aa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new wt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new wt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new $,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new $),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new wt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new $,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new $),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,i),u=this._getHandJoint(c,v);g!==null&&(u.matrix.fromArray(g.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=g.radius),u.visible=g!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=d.position.distanceTo(h.position),p=.02,m=.005;c.inputState.pinching&&f>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(wx)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new wt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Po=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new tt(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},wi=class extends En{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ni,this.environmentIntensity=1,this.environmentRotation=new ni,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Ji=class extends Dn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Sn,d=Sn,h,f){super(null,a,o,l,c,d,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ko=class extends vn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},xa=new Et,im=new Et,ql=[],sm=new bn,_x=new Et,po=new ft,uo=new yi,Lo=class extends ft{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ko(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,_x)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new bn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,xa),sm.copy(e.boundingBox).applyMatrix4(xa),this.boundingBox.union(sm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new yi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,xa),uo.copy(e.boundingSphere).applyMatrix4(xa),this.boundingSphere.union(uo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(po.geometry=this.geometry,po.material=this.material,po.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),uo.copy(this.boundingSphere),uo.applyMatrix4(i),e.ray.intersectsSphere(uo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,xa),im.multiplyMatrices(i,xa),po.matrixWorld=im,po.raycast(e,ql);for(let a=0,o=ql.length;a<o;a++){let l=ql[a];l.instanceId=r,l.object=this,t.push(l)}ql.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ko(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ji(new Float32Array(s*this.count),s,this.count,er,Mi));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},sf=new $,Mx=new $,Sx=new xt,Xi=class{constructor(e=new $(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=sf.subVectors(i,t).cross(Mx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(sf),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Sx.getNormalMatrix(e),s=this.coplanarPoint(sf).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Er=new yi,Ex=new Oe(.5,.5),Xl=new $,Ra=class{constructor(e=new Xi,t=new Xi,i=new Xi,s=new Xi,r=new Xi,a=new Xi){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Di,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],h=r[5],f=r[6],p=r[7],m=r[8],v=r[9],g=r[10],u=r[11],x=r[12],b=r[13],w=r[14],_=r[15];if(s[0].setComponents(c-a,p-d,u-m,_-x).normalize(),s[1].setComponents(c+a,p+d,u+m,_+x).normalize(),s[2].setComponents(c+o,p+h,u+v,_+b).normalize(),s[3].setComponents(c-o,p-h,u-v,_-b).normalize(),i)s[4].setComponents(l,f,g,w).normalize(),s[5].setComponents(c-l,p-f,u-g,_-w).normalize();else if(s[4].setComponents(c-l,p-f,u-g,_-w).normalize(),t===Di)s[5].setComponents(c+l,p+f,u+g,_+w).normalize();else if(t===Mo)s[5].setComponents(l,f,g,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Er.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Er.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Er)}intersectsSprite(e){Er.center.set(0,0,0);let t=Ex.distanceTo(e.center);return Er.radius=.7071067811865476+t,Er.applyMatrix4(e.matrixWorld),this.intersectsSphere(Er)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Xl.x=s.normal.x>0?e.max.x:e.min.x,Xl.y=s.normal.y>0?e.max.y:e.min.y,Xl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Xl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ii=class extends ji{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new tt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},fc=new $,pc=new $,rm=new Et,mo=new Ta,Yl=new yi,rf=new $,am=new $,Ki=class extends En{constructor(e=new _t,t=new ii){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)fc.fromBufferAttribute(t,s-1),pc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=fc.distanceTo(pc);e.setAttribute("lineDistance",new ot(i,1))}else ct("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Yl.copy(i.boundingSphere),Yl.applyMatrix4(s),Yl.radius+=r,e.ray.intersectsSphere(Yl)===!1)return;rm.copy(s).invert(),mo.copy(e.ray).applyMatrix4(rm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=i.index,f=i.attributes.position;if(d!==null){let p=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let v=p,g=m-1;v<g;v+=c){let u=d.getX(v),x=d.getX(v+1),b=jl(this,e,mo,l,u,x,v);b&&t.push(b)}if(this.isLineLoop){let v=d.getX(m-1),g=d.getX(p),u=jl(this,e,mo,l,v,g,m-1);u&&t.push(u)}}else{let p=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let v=p,g=m-1;v<g;v+=c){let u=jl(this,e,mo,l,v,v+1,v);u&&t.push(u)}if(this.isLineLoop){let v=jl(this,e,mo,l,m-1,p,m-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function jl(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(fc.fromBufferAttribute(o,s),pc.fromBufferAttribute(o,r),t.distanceSqToSegment(fc,pc,rf,am)>i)return;rf.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(rf);if(!(c<e.near||c>e.far))return{distance:c,point:am.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var om=new $,lm=new $,Do=class extends Ki{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)om.fromBufferAttribute(t,s),lm.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+om.distanceTo(lm);e.setAttribute("lineDistance",new ot(i,1))}else ct("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ca=class extends ji{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new tt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},cm=new Et,mf=new Ta,Zl=new yi,Jl=new $,No=class extends En{constructor(e=new _t,t=new Ca){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Zl.copy(i.boundingSphere),Zl.applyMatrix4(s),Zl.radius+=r,e.ray.intersectsSphere(Zl)===!1)return;cm.copy(s).invert(),mf.copy(e.ray).applyMatrix4(cm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,h=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let m=f,v=p;m<v;m++){let g=c.getX(m);Jl.fromBufferAttribute(h,g),dm(Jl,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let m=f,v=p;m<v;m++)Jl.fromBufferAttribute(h,m),dm(Jl,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function dm(n,e,t,i,s,r,a){let o=mf.distanceSqToPoint(n);if(o<t){let l=new $;mf.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var zn=class extends Dn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},qs=class extends Dn{constructor(e,t,i=Ui,s,r,a,o=Sn,l=Sn,c,d=Yi,h=1){if(d!==Yi&&d!==Qs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ea(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},uc=class extends qs{constructor(e,t=Ui,i=Ks,s,r,a=Sn,o=Sn,l,c=Yi){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,s,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Fo=class extends Dn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Oo=class n extends _t{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],d=t/2,h=Math.PI/2*e,f=t,p=2*h+f,m=i*2+r,v=s+1,g=new $,u=new $;for(let x=0;x<=m;x++){let b=0,w=0,_=0,M=0;if(x<=i){let y=x/i,E=y*Math.PI/2;w=-d-e*Math.cos(E),_=e*Math.sin(E),M=-e*Math.cos(E),b=y*h}else if(x<=i+r){let y=(x-i)/r;w=-d+y*t,_=e,M=0,b=h+y*f}else{let y=(x-i-r)/i,E=y*Math.PI/2;w=d+e*Math.sin(E),_=e*Math.cos(E),M=e*Math.sin(E),b=h+f+y*h}let I=Math.max(0,Math.min(1,b/p)),P=0;x===0?P=.5/s:x===m&&(P=-.5/s);for(let y=0;y<=s;y++){let E=y/s,A=E*Math.PI*2,L=Math.sin(A),S=Math.cos(A);u.x=-_*S,u.y=w,u.z=_*L,o.push(u.x,u.y,u.z),g.set(-_*S,M,_*L),g.normalize(),l.push(g.x,g.y,g.z),c.push(E+P,I)}if(x>0){let y=(x-1)*v;for(let E=0;E<s;E++){let A=y+E,L=y+E+1,S=x*v+E,C=x*v+E+1;a.push(A,L,S),a.push(L,C,S)}}}this.setIndex(a),this.setAttribute("position",new ot(o,3)),this.setAttribute("normal",new ot(l,3)),this.setAttribute("uv",new ot(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Uo=class n extends _t{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new $,d=new Oe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,f=3;h<=t;h++,f+=3){let p=i+h/t*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[f]/e+1)/2,d.y=(a[f+1]/e+1)/2,l.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new ot(a,3)),this.setAttribute("normal",new ot(o,3)),this.setAttribute("uv",new ot(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Xs=class n extends _t{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],f=[],p=[],m=0,v=[],g=i/2,u=0;x(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(d),this.setAttribute("position",new ot(h,3)),this.setAttribute("normal",new ot(f,3)),this.setAttribute("uv",new ot(p,2));function x(){let w=new $,_=new $,M=0,I=(t-e)/i;for(let P=0;P<=r;P++){let y=[],E=P/r,A=E*(t-e)+e;for(let L=0;L<=s;L++){let S=L/s,C=S*l+o,k=Math.sin(C),N=Math.cos(C);_.x=A*k,_.y=-E*i+g,_.z=A*N,h.push(_.x,_.y,_.z),w.set(k,I,N).normalize(),f.push(w.x,w.y,w.z),p.push(S,1-E),y.push(m++)}v.push(y)}for(let P=0;P<s;P++)for(let y=0;y<r;y++){let E=v[y][P],A=v[y+1][P],L=v[y+1][P+1],S=v[y][P+1];(e>0||y!==0)&&(d.push(E,A,S),M+=3),(t>0||y!==r-1)&&(d.push(A,L,S),M+=3)}c.addGroup(u,M,0),u+=M}function b(w){let _=m,M=new Oe,I=new $,P=0,y=w===!0?e:t,E=w===!0?1:-1;for(let L=1;L<=s;L++)h.push(0,g*E,0),f.push(0,E,0),p.push(.5,.5),m++;let A=m;for(let L=0;L<=s;L++){let C=L/s*l+o,k=Math.cos(C),N=Math.sin(C);I.x=y*N,I.y=g*E,I.z=y*k,h.push(I.x,I.y,I.z),f.push(0,E,0),M.x=k*.5+.5,M.y=N*.5*E+.5,p.push(M.x,M.y),m++}for(let L=0;L<s;L++){let S=_+L,C=A+L;w===!0?d.push(C,C+1,S):d.push(C+1,C,S),P+=3}c.addGroup(u,P,w===!0?1:2),u+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Bo=class n extends Xs{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var si=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ct("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let d=i[s],f=i[s+1]-d,p=(a-d)/f;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Oe:new $);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new $,s=[],r=[],a=[],o=new $,l=new Et;for(let p=0;p<=e;p++){let m=p/e;s[p]=this.getTangentAt(m,new $)}r[0]=new $,a[0]=new $;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(yt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(yt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],p*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ia=class extends si{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Oe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*d-p*h+this.aX,c=f*h+p*d+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},mc=class extends Ia{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function qf(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,h){let f=(a-r)/c-(o-r)/(c+d)+(o-a)/d,p=(o-a)/d-(l-a)/(d+h)+(l-o)/h;f*=d,p*=d,s(a,o,f,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var Kl=new $,af=new qf,of=new qf,lf=new qf,gc=class extends si{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new $){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(Kl.subVectors(s[0],s[1]).add(s[0]),c=Kl);let h=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(Kl.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Kl),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(h),p),v=Math.pow(h.distanceToSquared(f),p),g=Math.pow(f.distanceToSquared(d),p);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),af.initNonuniformCatmullRom(c.x,h.x,f.x,d.x,m,v,g),of.initNonuniformCatmullRom(c.y,h.y,f.y,d.y,m,v,g),lf.initNonuniformCatmullRom(c.z,h.z,f.z,d.z,m,v,g)}else this.curveType==="catmullrom"&&(af.initCatmullRom(c.x,h.x,f.x,d.x,this.tension),of.initCatmullRom(c.y,h.y,f.y,d.y,this.tension),lf.initCatmullRom(c.z,h.z,f.z,d.z,this.tension));return i.set(af.calc(l),of.calc(l),lf.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new $().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function hm(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function Tx(n,e){let t=1-n;return t*t*e}function Ax(n,e){return 2*(1-n)*n*e}function Rx(n,e){return n*n*e}function bo(n,e,t,i){return Tx(n,e)+Ax(n,t)+Rx(n,i)}function Cx(n,e){let t=1-n;return t*t*t*e}function Ix(n,e){let t=1-n;return 3*t*t*n*e}function Px(n,e){return 3*(1-n)*n*n*e}function kx(n,e){return n*n*n*e}function yo(n,e,t,i,s){return Cx(n,e)+Ix(n,t)+Px(n,i)+kx(n,s)}var zo=class extends si{constructor(e=new Oe,t=new Oe,i=new Oe,s=new Oe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Oe){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yo(e,s.x,r.x,a.x,o.x),yo(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xc=class extends si{constructor(e=new $,t=new $,i=new $,s=new $){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new $){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yo(e,s.x,r.x,a.x,o.x),yo(e,s.y,r.y,a.y,o.y),yo(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ho=class extends si{constructor(e=new Oe,t=new Oe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Oe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Oe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},vc=class extends si{constructor(e=new $,t=new $){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new $){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new $){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vo=class extends si{constructor(e=new Oe,t=new Oe,i=new Oe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Oe){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(bo(e,s.x,r.x,a.x),bo(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bc=class extends si{constructor(e=new $,t=new $,i=new $){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new $){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(bo(e,s.x,r.x,a.x),bo(e,s.y,r.y,a.y),bo(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Go=class extends si{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Oe){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return i.set(hm(o,l.x,c.x,d.x,h.x),hm(o,l.y,c.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Oe().fromArray(s))}return this}},gf=Object.freeze({__proto__:null,ArcCurve:mc,CatmullRomCurve3:gc,CubicBezierCurve:zo,CubicBezierCurve3:xc,EllipseCurve:Ia,LineCurve:Ho,LineCurve3:vc,QuadraticBezierCurve:Vo,QuadraticBezierCurve3:bc,SplineCurve:Go}),yc=class extends si{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new gf[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let d=l[c];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new gf[s.type]().fromJSON(s))}return this}},$o=class extends yc{constructor(e){super(),this.type="Path",this.currentPoint=new Oe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Ho(this.currentPoint.clone(),new Oe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Vo(this.currentPoint.clone(),new Oe(e,t),new Oe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new zo(this.currentPoint.clone(),new Oe(e,t),new Oe(i,s),new Oe(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Go(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new Ia(e,t,i,s,r,a,o,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ys=class extends $o{constructor(e){super(e),this.uuid=Or(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new $o().fromJSON(s))}return this}};function Lx(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=jm(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Ux(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let d=o,h=l;for(let f=t;f<s;f+=t){let p=n[f],m=n[f+1];p<o&&(o=p),m<l&&(l=m),p>d&&(d=p),m>h&&(h=m)}c=Math.max(d-o,h-l),c=c!==0?32767/c:0}return Wo(r,a,t,o,l,c,0),a}function jm(n,e,t,i,s){let r;if(s===jx(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=fm(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=fm(a/i|0,n[a],n[a+1],r);return r&&Pa(r,r.next)&&(Xo(r),r=r.next),r}function Ir(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Pa(t,t.next)||Jt(t.prev,t,t.next)===0)){if(Xo(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Wo(n,e,t,i,s,r,a){if(!n)return;!a&&r&&Gx(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?Nx(n,i,s,r):Dx(n)){e.push(l.i,n.i,c.i),Xo(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=Fx(Ir(n),e),Wo(n,e,t,i,s,r,2)):a===2&&Ox(n,e,t,i,s,r):Wo(Ir(n),e,t,i,s,r,1);break}}}function Dx(n){let e=n.prev,t=n,i=n.next;if(Jt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,d=Math.min(s,r,a),h=Math.min(o,l,c),f=Math.max(s,r,a),p=Math.max(o,l,c),m=i.next;for(;m!==e;){if(m.x>=d&&m.x<=f&&m.y>=h&&m.y<=p&&go(s,o,r,l,a,c,m.x,m.y)&&Jt(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Nx(n,e,t,i){let s=n.prev,r=n,a=n.next;if(Jt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,d=s.y,h=r.y,f=a.y,p=Math.min(o,l,c),m=Math.min(d,h,f),v=Math.max(o,l,c),g=Math.max(d,h,f),u=xf(p,m,e,t,i),x=xf(v,g,e,t,i),b=n.prevZ,w=n.nextZ;for(;b&&b.z>=u&&w&&w.z<=x;){if(b.x>=p&&b.x<=v&&b.y>=m&&b.y<=g&&b!==s&&b!==a&&go(o,d,l,h,c,f,b.x,b.y)&&Jt(b.prev,b,b.next)>=0||(b=b.prevZ,w.x>=p&&w.x<=v&&w.y>=m&&w.y<=g&&w!==s&&w!==a&&go(o,d,l,h,c,f,w.x,w.y)&&Jt(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;b&&b.z>=u;){if(b.x>=p&&b.x<=v&&b.y>=m&&b.y<=g&&b!==s&&b!==a&&go(o,d,l,h,c,f,b.x,b.y)&&Jt(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;w&&w.z<=x;){if(w.x>=p&&w.x<=v&&w.y>=m&&w.y<=g&&w!==s&&w!==a&&go(o,d,l,h,c,f,w.x,w.y)&&Jt(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function Fx(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Pa(i,s)&&Jm(i,t,t.next,s)&&qo(i,s)&&qo(s,i)&&(e.push(i.i,t.i,s.i),Xo(t),Xo(t.next),t=n=s),t=t.next}while(t!==n);return Ir(t)}function Ox(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&qx(a,o)){let l=Km(a,o);a=Ir(a,a.next),l=Ir(l,l.next),Wo(a,e,t,i,s,r,0),Wo(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function Ux(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=jm(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Wx(c))}s.sort(Bx);for(let r=0;r<s.length;r++)t=zx(s[r],t);return t}function Bx(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function zx(n,e){let t=Hx(n,e);if(!t)return e;let i=Km(t,n);return Ir(i,i.next),Ir(t,t.next)}function Hx(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(Pa(n,t))return t;do{if(Pa(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let h=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Zm(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let h=Math.abs(s-t.y)/(i-t.x);qo(t,n)&&(h<d||h===d&&(t.x>a.x||t.x===a.x&&Vx(a,t)))&&(a=t,d=h)}t=t.next}while(t!==o);return a}function Vx(n,e){return Jt(n.prev,n,e.prev)<0&&Jt(e.next,n,n.next)<0}function Gx(n,e,t,i){let s=n;do s.z===0&&(s.z=xf(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,$x(s)}function $x(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function xf(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Wx(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Zm(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function go(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&Zm(n,e,t,i,s,r,a,o)}function qx(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Xx(n,e)&&(qo(n,e)&&qo(e,n)&&Yx(n,e)&&(Jt(n.prev,n,e.prev)||Jt(n,e.prev,e))||Pa(n,e)&&Jt(n.prev,n,n.next)>0&&Jt(e.prev,e,e.next)>0)}function Jt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Pa(n,e){return n.x===e.x&&n.y===e.y}function Jm(n,e,t,i){let s=ec(Jt(n,e,t)),r=ec(Jt(n,e,i)),a=ec(Jt(t,i,n)),o=ec(Jt(t,i,e));return!!(s!==r&&a!==o||s===0&&Ql(n,t,e)||r===0&&Ql(n,i,e)||a===0&&Ql(t,n,i)||o===0&&Ql(t,e,i))}function Ql(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function ec(n){return n>0?1:n<0?-1:0}function Xx(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Jm(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function qo(n,e){return Jt(n.prev,n,n.next)<0?Jt(n,e,n.next)>=0&&Jt(n,n.prev,e)>=0:Jt(n,e,n.prev)<0||Jt(n,n.next,e)<0}function Yx(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Km(n,e){let t=vf(n.i,n.x,n.y),i=vf(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function fm(n,e,t,i){let s=vf(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Xo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function vf(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function jx(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var bf=class{static triangulate(e,t,i=2){return Lx(e,t,i)}},Ar=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];pm(e),um(i,e);let a=e.length;t.forEach(pm);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,um(i,t[l]);let o=bf.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function pm(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function um(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var Pr=class n extends _t{constructor(e=new Ys([new Oe(.5,.5),new Oe(-.5,.5),new Oe(-.5,-.5),new Oe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new ot(s,3)),this.setAttribute("uv",new ot(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:p-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,u=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:Zx,b,w=!1,_,M,I,P;if(u){b=u.getSpacedPoints(d),w=!0,f=!1;let ee=u.isCatmullRomCurve3?u.closed:!1;_=u.computeFrenetFrames(d,ee),M=new $,I=new $,P=new $}f||(g=0,p=0,m=0,v=0);let y=o.extractPoints(c),E=y.shape,A=y.holes;if(!Ar.isClockWise(E)){E=E.reverse();for(let ee=0,ve=A.length;ee<ve;ee++){let ge=A[ee];Ar.isClockWise(ge)&&(A[ee]=ge.reverse())}}function S(ee){let ge=10000000000000001e-36,Le=ee[0];for(let B=1;B<=ee.length;B++){let We=B%ee.length,Fe=ee[We],Q=Fe.x-Le.x,re=Fe.y-Le.y,D=Q*Q+re*re,R=Math.max(Math.abs(Fe.x),Math.abs(Fe.y),Math.abs(Le.x),Math.abs(Le.y)),q=ge*R*R;if(D<=q){ee.splice(We,1),B--;continue}Le=Fe}}S(E),A.forEach(S);let C=A.length,k=E;for(let ee=0;ee<C;ee++){let ve=A[ee];E=E.concat(ve)}function N(ee,ve,ge){return ve||dt("ExtrudeGeometry: vec does not exist"),ee.clone().addScaledVector(ve,ge)}let O=E.length;function U(ee,ve,ge){let Le,B,We,Fe=ee.x-ve.x,Q=ee.y-ve.y,re=ge.x-ee.x,D=ge.y-ee.y,R=Fe*Fe+Q*Q,q=Fe*D-Q*re;if(Math.abs(q)>Number.EPSILON){let oe=Math.sqrt(R),we=Math.sqrt(re*re+D*D),ce=ve.x-Q/oe,Ve=ve.y+Fe/oe,Ne=ge.x-D/we,Xe=ge.y+re/we,lt=((Ne-ce)*D-(Xe-Ve)*re)/(Fe*D-Q*re);Le=ce+Fe*lt-ee.x,B=Ve+Q*lt-ee.y;let Ce=Le*Le+B*B;if(Ce<=2)return new Oe(Le,B);We=Math.sqrt(Ce/2)}else{let oe=!1;Fe>Number.EPSILON?re>Number.EPSILON&&(oe=!0):Fe<-Number.EPSILON?re<-Number.EPSILON&&(oe=!0):Math.sign(Q)===Math.sign(D)&&(oe=!0),oe?(Le=-Q,B=Fe,We=Math.sqrt(R)):(Le=Fe,B=Q,We=Math.sqrt(R/2))}return new Oe(Le/We,B/We)}let z=[];for(let ee=0,ve=k.length,ge=ve-1,Le=ee+1;ee<ve;ee++,ge++,Le++)ge===ve&&(ge=0),Le===ve&&(Le=0),z[ee]=U(k[ee],k[ge],k[Le]);let H=[],V,pe=z.concat();for(let ee=0,ve=C;ee<ve;ee++){let ge=A[ee];V=[];for(let Le=0,B=ge.length,We=B-1,Fe=Le+1;Le<B;Le++,We++,Fe++)We===B&&(We=0),Fe===B&&(Fe=0),V[Le]=U(ge[Le],ge[We],ge[Fe]);H.push(V),pe=pe.concat(V)}let Y;if(g===0)Y=Ar.triangulateShape(k,A);else{let ee=[],ve=[];for(let ge=0;ge<g;ge++){let Le=ge/g,B=p*Math.cos(Le*Math.PI/2),We=m*Math.sin(Le*Math.PI/2)+v;for(let Fe=0,Q=k.length;Fe<Q;Fe++){let re=N(k[Fe],z[Fe],We);ue(re.x,re.y,-B),Le===0&&ee.push(re)}for(let Fe=0,Q=C;Fe<Q;Fe++){let re=A[Fe];V=H[Fe];let D=[];for(let R=0,q=re.length;R<q;R++){let oe=N(re[R],V[R],We);ue(oe.x,oe.y,-B),Le===0&&D.push(oe)}Le===0&&ve.push(D)}}Y=Ar.triangulateShape(ee,ve)}let ne=Y.length,Te=m+v;for(let ee=0;ee<O;ee++){let ve=f?N(E[ee],pe[ee],Te):E[ee];w?(I.copy(_.normals[0]).multiplyScalar(ve.x),M.copy(_.binormals[0]).multiplyScalar(ve.y),P.copy(b[0]).add(I).add(M),ue(P.x,P.y,P.z)):ue(ve.x,ve.y,0)}for(let ee=1;ee<=d;ee++)for(let ve=0;ve<O;ve++){let ge=f?N(E[ve],pe[ve],Te):E[ve];w?(I.copy(_.normals[ee]).multiplyScalar(ge.x),M.copy(_.binormals[ee]).multiplyScalar(ge.y),P.copy(b[ee]).add(I).add(M),ue(P.x,P.y,P.z)):ue(ge.x,ge.y,h/d*ee)}for(let ee=g-1;ee>=0;ee--){let ve=ee/g,ge=p*Math.cos(ve*Math.PI/2),Le=m*Math.sin(ve*Math.PI/2)+v;for(let B=0,We=k.length;B<We;B++){let Fe=N(k[B],z[B],Le);ue(Fe.x,Fe.y,h+ge)}for(let B=0,We=A.length;B<We;B++){let Fe=A[B];V=H[B];for(let Q=0,re=Fe.length;Q<re;Q++){let D=N(Fe[Q],V[Q],Le);w?ue(D.x,D.y+b[d-1].y,b[d-1].x+ge):ue(D.x,D.y,h+ge)}}}X(),me();function X(){let ee=s.length/3;if(f){let ve=0,ge=O*ve;for(let Le=0;Le<ne;Le++){let B=Y[Le];Me(B[2]+ge,B[1]+ge,B[0]+ge)}ve=d+g*2,ge=O*ve;for(let Le=0;Le<ne;Le++){let B=Y[Le];Me(B[0]+ge,B[1]+ge,B[2]+ge)}}else{for(let ve=0;ve<ne;ve++){let ge=Y[ve];Me(ge[2],ge[1],ge[0])}for(let ve=0;ve<ne;ve++){let ge=Y[ve];Me(ge[0]+O*d,ge[1]+O*d,ge[2]+O*d)}}i.addGroup(ee,s.length/3-ee,0)}function me(){let ee=s.length/3,ve=0;Z(k,ve),ve+=k.length;for(let ge=0,Le=A.length;ge<Le;ge++){let B=A[ge];Z(B,ve),ve+=B.length}i.addGroup(ee,s.length/3-ee,1)}function Z(ee,ve){let ge=ee.length;for(;--ge>=0;){let Le=ge,B=ge-1;B<0&&(B=ee.length-1);for(let We=0,Fe=d+g*2;We<Fe;We++){let Q=O*We,re=O*(We+1),D=ve+Le+Q,R=ve+B+Q,q=ve+B+re,oe=ve+Le+re;Re(D,R,q,oe)}}}function ue(ee,ve,ge){l.push(ee),l.push(ve),l.push(ge)}function Me(ee,ve,ge){be(ee),be(ve),be(ge);let Le=s.length/3,B=x.generateTopUV(i,s,Le-3,Le-2,Le-1);Ae(B[0]),Ae(B[1]),Ae(B[2])}function Re(ee,ve,ge,Le){be(ee),be(ve),be(Le),be(ve),be(ge),be(Le);let B=s.length/3,We=x.generateSideWallUV(i,s,B-6,B-3,B-2,B-1);Ae(We[0]),Ae(We[1]),Ae(We[3]),Ae(We[1]),Ae(We[2]),Ae(We[3])}function be(ee){s.push(l[ee*3+0]),s.push(l[ee*3+1]),s.push(l[ee*3+2])}function Ae(ee){r.push(ee.x),r.push(ee.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return Jx(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new gf[s.type]().fromJSON(s)),new n(i,e.options)}},Zx={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],d=e[s*3+1];return[new Oe(r,a),new Oe(o,l),new Oe(c,d)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],d=e[i*3+1],h=e[i*3+2],f=e[s*3],p=e[s*3+1],m=e[s*3+2],v=e[r*3],g=e[r*3+1],u=e[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new Oe(a,1-l),new Oe(c,1-h),new Oe(f,1-m),new Oe(v,1-u)]:[new Oe(o,1-l),new Oe(d,1-h),new Oe(p,1-m),new Oe(g,1-u)]}};function Jx(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var ri=class n extends _t{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,d=l+1,h=e/o,f=t/l,p=[],m=[],v=[],g=[];for(let u=0;u<d;u++){let x=u*f-a;for(let b=0;b<c;b++){let w=b*h-r;m.push(w,-x,0),v.push(0,0,1),g.push(b/o),g.push(1-u/l)}}for(let u=0;u<l;u++)for(let x=0;x<o;x++){let b=x+c*u,w=x+c*(u+1),_=x+1+c*(u+1),M=x+1+c*u;p.push(b,w,M),p.push(w,_,M)}this.setIndex(p),this.setAttribute("position",new ot(m,3)),this.setAttribute("normal",new ot(v,3)),this.setAttribute("uv",new ot(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ni=class n extends _t{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],d=[],h=e,f=(t-e)/s,p=new $,m=new Oe;for(let v=0;v<=s;v++){for(let g=0;g<=i;g++){let u=r+g/i*a;p.x=h*Math.cos(u),p.y=h*Math.sin(u),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,d.push(m.x,m.y)}h+=f}for(let v=0;v<s;v++){let g=v*(i+1);for(let u=0;u<i;u++){let x=u+g,b=x,w=x+i+1,_=x+i+2,M=x+1;o.push(b,w,M),o.push(w,_,M)}}this.setIndex(o),this.setAttribute("position",new ot(l,3)),this.setAttribute("normal",new ot(c,3)),this.setAttribute("uv",new ot(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var ai=class n extends _t{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,d=[],h=new $,f=new $,p=[],m=[],v=[],g=[];for(let u=0;u<=i;u++){let x=[],b=u/i,w=0;u===0&&a===0?w=.5/t:u===i&&l===Math.PI&&(w=-.5/t);for(let _=0;_<=t;_++){let M=_/t;h.x=-e*Math.cos(s+M*r)*Math.sin(a+b*o),h.y=e*Math.cos(a+b*o),h.z=e*Math.sin(s+M*r)*Math.sin(a+b*o),m.push(h.x,h.y,h.z),f.copy(h).normalize(),v.push(f.x,f.y,f.z),g.push(M+w,1-b),x.push(c++)}d.push(x)}for(let u=0;u<i;u++)for(let x=0;x<t;x++){let b=d[u][x+1],w=d[u][x],_=d[u+1][x],M=d[u+1][x+1];(u!==0||a>0)&&p.push(b,w,M),(u!==i-1||l<Math.PI)&&p.push(w,_,M)}this.setIndex(p),this.setAttribute("position",new ot(m,3)),this.setAttribute("normal",new ot(v,3)),this.setAttribute("uv",new ot(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var kr=class n extends _t{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],d=new $,h=new $,f=new $;for(let p=0;p<=i;p++)for(let m=0;m<=s;m++){let v=m/s*r,g=p/i*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(v),h.y=(e+t*Math.cos(g))*Math.sin(v),h.z=t*Math.sin(g),o.push(h.x,h.y,h.z),d.x=e*Math.cos(v),d.y=e*Math.sin(v),f.subVectors(h,d).normalize(),l.push(f.x,f.y,f.z),c.push(m/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=s;m++){let v=(s+1)*p+m-1,g=(s+1)*(p-1)+m-1,u=(s+1)*(p-1)+m,x=(s+1)*p+m;a.push(v,g,x),a.push(g,u,x)}this.setIndex(a),this.setAttribute("position",new ot(o,3)),this.setAttribute("normal",new ot(l,3)),this.setAttribute("uv",new ot(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var wc=class extends en{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Tn=class extends ji{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zf,this.normalScale=new Oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ni,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var _c=class extends ji{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Om,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Mc=class extends ji{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var Lr=class extends ii{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function tc(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var Dr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Sc=class extends Dr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:df,endingEnd:df}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case hf:r=e,o=2*t-i;break;case ff:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case hf:a=e,l=2*i-t;break;case ff:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,m=(i-t)/(s-t),v=m*m,g=v*m,u=-f*g+2*f*v-f*m,x=(1+f)*g+(-1.5-2*f)*v+(-.5+f)*m+1,b=(-1-p)*g+(1.5+p)*v+.5*m,w=p*g-p*v;for(let _=0;_!==o;++_)r[_]=u*a[d+_]+x*a[c+_]+b*a[l+_]+w*a[h+_];return r}},Ec=class extends Dr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(i-t)/(s-t),h=1-d;for(let f=0;f!==o;++f)r[f]=a[c+f]*h+a[l+f]*d;return r}},Tc=class extends Dr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},oi=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=tc(t,this.TimeBufferType),this.values=tc(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:tc(e.times,Array),values:tc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Tc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ec(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Sc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case wo:t=this.InterpolantFactoryMethodDiscrete;break;case oc:t=this.InterpolantFactoryMethodLinear;break;case nc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return ct("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return wo;case this.InterpolantFactoryMethodLinear:return oc;case this.InterpolantFactoryMethodSmooth:return nc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(dt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(dt("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){dt("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){dt("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&H1(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){dt("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===nc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{let h=o*i,f=h-i,p=h+i;for(let m=0;m!==i;++m){let v=t[h+m];if(v!==t[f+m]||v!==t[p+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};oi.prototype.ValueTypeName="";oi.prototype.TimeBufferType=Float32Array;oi.prototype.ValueBufferType=Float32Array;oi.prototype.DefaultInterpolation=oc;var js=class extends oi{constructor(e,t,i){super(e,t,i)}};js.prototype.ValueTypeName="bool";js.prototype.ValueBufferType=Array;js.prototype.DefaultInterpolation=wo;js.prototype.InterpolantFactoryMethodLinear=void 0;js.prototype.InterpolantFactoryMethodSmooth=void 0;var Ac=class extends oi{constructor(e,t,i,s){super(e,t,i,s)}};Ac.prototype.ValueTypeName="color";var Rc=class extends oi{constructor(e,t,i,s){super(e,t,i,s)}};Rc.prototype.ValueTypeName="number";var Cc=class extends Dr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let d=c+o;c!==d;c+=4)bi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Yo=class extends oi{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Cc(this.times,this.values,this.getValueSize(),e)}};Yo.prototype.ValueTypeName="quaternion";Yo.prototype.InterpolantFactoryMethodSmooth=void 0;var Zs=class extends oi{constructor(e,t,i){super(e,t,i)}};Zs.prototype.ValueTypeName="string";Zs.prototype.ValueBufferType=Array;Zs.prototype.DefaultInterpolation=wo;Zs.prototype.InterpolantFactoryMethodLinear=void 0;Zs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ic=class extends oi{constructor(e,t,i,s){super(e,t,i,s)}};Ic.prototype.ValueTypeName="vector";var ic={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Pc=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,f=c.length;h<f;h+=2){let p=c[h],m=c[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Qm=new Pc,ka=class{constructor(e){this.manager=e!==void 0?e:Qm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ka.DEFAULT_MATERIAL_NAME="__DEFAULT";var va=new WeakMap,kc=class extends ka{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ic.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=va.get(a);h===void 0&&(h=[],va.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=wa("img");function l(){d(),t&&t(this);let h=va.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onLoad&&p.onLoad(this)}va.delete(this),r.manager.itemEnd(e)}function c(h){d(),s&&s(h),ic.remove(`image:${e}`);let f=va.get(this)||[];for(let p=0;p<f.length;p++){let m=f[p];m.onError&&m.onError(h)}va.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ic.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var jo=class extends ka{constructor(e){super(e)}load(e,t,i,s){let r=new Dn,a=new kc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},La=class extends En{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new tt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},As=class extends La{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(En.DEFAULT_UP),this.updateMatrix(),this.groundColor=new tt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},cf=new Et,mm=new $,gm=new $,yf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Oe(512,512),this.mapType=jn,this.map=null,this.mapPass=null,this.matrix=new Et,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ra,this._frameExtents=new Oe(1,1),this._viewportCount=1,this._viewports=[new Kt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;mm.setFromMatrixPosition(e.matrixWorld),t.position.copy(mm),gm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(gm),t.updateMatrixWorld(),cf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cf,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(cf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Da=class extends Ro{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},wf=class extends yf{constructor(){super(new Da(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_i=class extends La{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(En.DEFAULT_UP),this.updateMatrix(),this.target=new En,this.shadow=new wf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Zo=class extends La{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Lc=class extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Xf="\\[\\]\\.:\\/",Kx=new RegExp("["+Xf+"]","g"),Yf="[^"+Xf+"]",Qx="[^"+Xf.replace("\\.","")+"]",ev=/((?:WC+[\/:])*)/.source.replace("WC",Yf),tv=/(WCOD+)?/.source.replace("WCOD",Qx),nv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Yf),iv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Yf),sv=new RegExp("^"+ev+tv+nv+iv+"$"),rv=["material","materials","bones","map"],_f=class{constructor(e,t,i){let s=i||Gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Gt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Kx,"")}static parseTrackName(e){let t=sv.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);rv.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ct("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){dt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;dt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Gt.Composite=_f;Gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Gt.prototype.GetterByBindingType=[Gt.prototype._getValue_direct,Gt.prototype._getValue_array,Gt.prototype._getValue_arrayElement,Gt.prototype._getValue_toArray];Gt.prototype.SetterByBindingTypeAndVersioning=[[Gt.prototype._setValue_direct,Gt.prototype._setValue_direct_setNeedsUpdate,Gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_array,Gt.prototype._setValue_array_setNeedsUpdate,Gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_arrayElement,Gt.prototype._setValue_arrayElement_setNeedsUpdate,Gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_fromArray,Gt.prototype._setValue_fromArray_setNeedsUpdate,Gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var bM=new Float32Array(1);function jf(n,e,t,i){let s=av(i);switch(t){case Uf:return n*e;case er:return n*e/s.components*s.byteLength;case Zc:return n*e/s.components*s.byteLength;case Fr:return n*e*2/s.components*s.byteLength;case Jc:return n*e*2/s.components*s.byteLength;case Bf:return n*e*3/s.components*s.byteLength;case Si:return n*e*4/s.components*s.byteLength;case Kc:return n*e*4/s.components*s.byteLength;case el:case tl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case nl:case il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ed:case nd:return Math.max(n,16)*Math.max(e,8)/4;case Qc:case td:return Math.max(n,8)*Math.max(e,8)/2;case id:case sd:case ad:case od:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case rd:case ld:case cd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case dd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case hd:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case fd:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case pd:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case ud:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case md:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case gd:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case xd:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case vd:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case bd:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case yd:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case wd:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case _d:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Md:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Sd:case Ed:case Td:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ad:case Rd:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Cd:case Id:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function av(n){switch(n){case jn:case Df:return{byteLength:1,components:1};case Fa:case Nf:case ns:return{byteLength:2,components:1};case Yc:case jc:return{byteLength:2,components:4};case Ui:case Xc:case Mi:return{byteLength:4,components:1};case Ff:case Of:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?ct("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function _0(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function lv(n){let e=new WeakMap;function t(o,l){let c=o.array,d=o.usage,h=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){let d=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,m)=>p.start-m.start);let f=0;for(let p=1;p<h.length;p++){let m=h[f],v=h[p];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++f,h[f]=v)}h.length=f+1;for(let p=0,m=h.length;p<m;p++){let v=h[p];n.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var cv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,hv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,fv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,uv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,mv=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,gv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,vv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,yv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,_v=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Mv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Sv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ev=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Tv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Av=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Cv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Iv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Pv=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,kv=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Lv=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Dv=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Nv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ov=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Uv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Bv="gl_FragColor = linearToOutputTexel( gl_FragColor );",zv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Vv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Gv=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,$v=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wv=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,qv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,jv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zv=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Jv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Kv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qv=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,eb=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,tb=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,nb=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ib=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,sb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,rb=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ab=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,ob=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return v;
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( vec3( 1.0 ) - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lb=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,cb=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,db=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,fb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,pb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ub=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,mb=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xb=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,vb=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,bb=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,yb=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,wb=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_b=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Mb=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Sb=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Eb=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tb=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ab=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Rb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Cb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ib=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Pb=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,kb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Db=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Fb=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ob=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Ub=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Hb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Vb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,$b=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 0, 5, phi ).x + bitangent * vogelDiskSample( 0, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 1, 5, phi ).x + bitangent * vogelDiskSample( 1, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 2, 5, phi ).x + bitangent * vogelDiskSample( 2, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 3, 5, phi ).x + bitangent * vogelDiskSample( 3, 5, phi ).y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * vogelDiskSample( 4, 5, phi ).x + bitangent * vogelDiskSample( 4, 5, phi ).y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadow = step( depth, dp );
			#else
				shadow = step( dp, depth );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Wb=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,qb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Xb=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Yb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,jb=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Zb=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jb=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Kb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Qb=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ey=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ty=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,ny=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,iy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,sy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ry=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ay=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,oy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ly=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cy=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hy=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,py=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,uy=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,my=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,gy=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,vy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,by=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yy=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_y=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,My=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sy=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ey=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ty=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Ay=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ry=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Cy=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Iy=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Py=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ky=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ly=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dy=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ny=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Oy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Uy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,By=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,zy=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Hy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,bt={alphahash_fragment:cv,alphahash_pars_fragment:dv,alphamap_fragment:hv,alphamap_pars_fragment:fv,alphatest_fragment:pv,alphatest_pars_fragment:uv,aomap_fragment:mv,aomap_pars_fragment:gv,batching_pars_vertex:xv,batching_vertex:vv,begin_vertex:bv,beginnormal_vertex:yv,bsdfs:wv,iridescence_fragment:_v,bumpmap_pars_fragment:Mv,clipping_planes_fragment:Sv,clipping_planes_pars_fragment:Ev,clipping_planes_pars_vertex:Tv,clipping_planes_vertex:Av,color_fragment:Rv,color_pars_fragment:Cv,color_pars_vertex:Iv,color_vertex:Pv,common:kv,cube_uv_reflection_fragment:Lv,defaultnormal_vertex:Dv,displacementmap_pars_vertex:Nv,displacementmap_vertex:Fv,emissivemap_fragment:Ov,emissivemap_pars_fragment:Uv,colorspace_fragment:Bv,colorspace_pars_fragment:zv,envmap_fragment:Hv,envmap_common_pars_fragment:Vv,envmap_pars_fragment:Gv,envmap_pars_vertex:$v,envmap_physical_pars_fragment:tb,envmap_vertex:Wv,fog_vertex:qv,fog_pars_vertex:Xv,fog_fragment:Yv,fog_pars_fragment:jv,gradientmap_pars_fragment:Zv,lightmap_pars_fragment:Jv,lights_lambert_fragment:Kv,lights_lambert_pars_fragment:Qv,lights_pars_begin:eb,lights_toon_fragment:nb,lights_toon_pars_fragment:ib,lights_phong_fragment:sb,lights_phong_pars_fragment:rb,lights_physical_fragment:ab,lights_physical_pars_fragment:ob,lights_fragment_begin:lb,lights_fragment_maps:cb,lights_fragment_end:db,logdepthbuf_fragment:hb,logdepthbuf_pars_fragment:fb,logdepthbuf_pars_vertex:pb,logdepthbuf_vertex:ub,map_fragment:mb,map_pars_fragment:gb,map_particle_fragment:xb,map_particle_pars_fragment:vb,metalnessmap_fragment:bb,metalnessmap_pars_fragment:yb,morphinstance_vertex:wb,morphcolor_vertex:_b,morphnormal_vertex:Mb,morphtarget_pars_vertex:Sb,morphtarget_vertex:Eb,normal_fragment_begin:Tb,normal_fragment_maps:Ab,normal_pars_fragment:Rb,normal_pars_vertex:Cb,normal_vertex:Ib,normalmap_pars_fragment:Pb,clearcoat_normal_fragment_begin:kb,clearcoat_normal_fragment_maps:Lb,clearcoat_pars_fragment:Db,iridescence_pars_fragment:Nb,opaque_fragment:Fb,packing:Ob,premultiplied_alpha_fragment:Ub,project_vertex:Bb,dithering_fragment:zb,dithering_pars_fragment:Hb,roughnessmap_fragment:Vb,roughnessmap_pars_fragment:Gb,shadowmap_pars_fragment:$b,shadowmap_pars_vertex:Wb,shadowmap_vertex:qb,shadowmask_pars_fragment:Xb,skinbase_vertex:Yb,skinning_pars_vertex:jb,skinning_vertex:Zb,skinnormal_vertex:Jb,specularmap_fragment:Kb,specularmap_pars_fragment:Qb,tonemapping_fragment:ey,tonemapping_pars_fragment:ty,transmission_fragment:ny,transmission_pars_fragment:iy,uv_pars_fragment:sy,uv_pars_vertex:ry,uv_vertex:ay,worldpos_vertex:oy,background_vert:ly,background_frag:cy,backgroundCube_vert:dy,backgroundCube_frag:hy,cube_vert:fy,cube_frag:py,depth_vert:uy,depth_frag:my,distance_vert:gy,distance_frag:xy,equirect_vert:vy,equirect_frag:by,linedashed_vert:yy,linedashed_frag:wy,meshbasic_vert:_y,meshbasic_frag:My,meshlambert_vert:Sy,meshlambert_frag:Ey,meshmatcap_vert:Ty,meshmatcap_frag:Ay,meshnormal_vert:Ry,meshnormal_frag:Cy,meshphong_vert:Iy,meshphong_frag:Py,meshphysical_vert:ky,meshphysical_frag:Ly,meshtoon_vert:Dy,meshtoon_frag:Ny,points_vert:Fy,points_frag:Oy,shadow_vert:Uy,shadow_frag:By,sprite_vert:zy,sprite_frag:Hy},$e={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new xt},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xt}},envmap:{envMap:{value:null},envMapRotation:{value:new xt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xt},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0},uvTransform:{value:new xt}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xt},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0}}},ss={basic:{uniforms:Nn([$e.common,$e.specularmap,$e.envmap,$e.aomap,$e.lightmap,$e.fog]),vertexShader:bt.meshbasic_vert,fragmentShader:bt.meshbasic_frag},lambert:{uniforms:Nn([$e.common,$e.specularmap,$e.envmap,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.fog,$e.lights,{emissive:{value:new tt(0)}}]),vertexShader:bt.meshlambert_vert,fragmentShader:bt.meshlambert_frag},phong:{uniforms:Nn([$e.common,$e.specularmap,$e.envmap,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.fog,$e.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:bt.meshphong_vert,fragmentShader:bt.meshphong_frag},standard:{uniforms:Nn([$e.common,$e.envmap,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.roughnessmap,$e.metalnessmap,$e.fog,$e.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:bt.meshphysical_vert,fragmentShader:bt.meshphysical_frag},toon:{uniforms:Nn([$e.common,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.gradientmap,$e.fog,$e.lights,{emissive:{value:new tt(0)}}]),vertexShader:bt.meshtoon_vert,fragmentShader:bt.meshtoon_frag},matcap:{uniforms:Nn([$e.common,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.fog,{matcap:{value:null}}]),vertexShader:bt.meshmatcap_vert,fragmentShader:bt.meshmatcap_frag},points:{uniforms:Nn([$e.points,$e.fog]),vertexShader:bt.points_vert,fragmentShader:bt.points_frag},dashed:{uniforms:Nn([$e.common,$e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:bt.linedashed_vert,fragmentShader:bt.linedashed_frag},depth:{uniforms:Nn([$e.common,$e.displacementmap]),vertexShader:bt.depth_vert,fragmentShader:bt.depth_frag},normal:{uniforms:Nn([$e.common,$e.bumpmap,$e.normalmap,$e.displacementmap,{opacity:{value:1}}]),vertexShader:bt.meshnormal_vert,fragmentShader:bt.meshnormal_frag},sprite:{uniforms:Nn([$e.sprite,$e.fog]),vertexShader:bt.sprite_vert,fragmentShader:bt.sprite_frag},background:{uniforms:{uvTransform:{value:new xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:bt.background_vert,fragmentShader:bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xt}},vertexShader:bt.backgroundCube_vert,fragmentShader:bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:bt.cube_vert,fragmentShader:bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:bt.equirect_vert,fragmentShader:bt.equirect_frag},distance:{uniforms:Nn([$e.common,$e.displacementmap,{referencePosition:{value:new $},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:bt.distance_vert,fragmentShader:bt.distance_frag},shadow:{uniforms:Nn([$e.lights,$e.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:bt.shadow_vert,fragmentShader:bt.shadow_frag}};ss.physical={uniforms:Nn([ss.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xt},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xt},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xt},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xt},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xt},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xt}}]),vertexShader:bt.meshphysical_vert,fragmentShader:bt.meshphysical_frag};var Ld={r:0,b:0,g:0},Br=new ni,Vy=new Et;function Gy(n,e,t,i,s,r,a){let o=new tt(0),l=r===!0?0:1,c,d,h=null,f=0,p=null;function m(b){let w=b.isScene===!0?b.background:null;return w&&w.isTexture&&(w=(b.backgroundBlurriness>0?t:e).get(w)),w}function v(b){let w=!1,_=m(b);_===null?u(o,l):_&&_.isColor&&(u(_,1),w=!0);let M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,a):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||w)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(b,w){let _=m(w);_&&(_.isCubeTexture||_.mapping===Ko)?(d===void 0&&(d=new ft(new Zi(1,1,1),new en({name:"BackgroundCubeMaterial",uniforms:Ur(ss.backgroundCube.uniforms),vertexShader:ss.backgroundCube.vertexShader,fragmentShader:ss.backgroundCube.fragmentShader,side:Pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(M,I,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Br.copy(w.backgroundRotation),Br.x*=-1,Br.y*=-1,Br.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Br.y*=-1,Br.z*=-1),d.material.uniforms.envMap.value=_,d.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Vy.makeRotationFromEuler(Br)),d.material.toneMapped=Tt.getTransfer(_.colorSpace)!==Lt,(h!==_||f!==_.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),d.layers.enableAll(),b.unshift(d,d.geometry,d.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ft(new ri(2,2),new en({name:"BackgroundMaterial",uniforms:Ur(ss.background.uniforms),vertexShader:ss.background.vertexShader,fragmentShader:ss.background.fragmentShader,side:Ss,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=Tt.getTransfer(_.colorSpace)!==Lt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function u(b,w){b.getRGB(Ld,Wf(n)),i.buffers.color.setClear(Ld.r,Ld.g,Ld.b,w,a)}function x(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,w=1){o.set(b),l=w,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,u(o,l)},render:v,addToRenderList:g,dispose:x}}function $y(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(E,A,L,S,C){let k=!1,N=h(S,L,A);r!==N&&(r=N,c(r.object)),k=p(E,S,L,C),k&&m(E,S,L,C),C!==null&&e.update(C,n.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,w(E,A,L,S),C!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(C).buffer))}function l(){return n.createVertexArray()}function c(E){return n.bindVertexArray(E)}function d(E){return n.deleteVertexArray(E)}function h(E,A,L){let S=L.wireframe===!0,C=i[E.id];C===void 0&&(C={},i[E.id]=C);let k=C[A.id];k===void 0&&(k={},C[A.id]=k);let N=k[S];return N===void 0&&(N=f(l()),k[S]=N),N}function f(E){let A=[],L=[],S=[];for(let C=0;C<t;C++)A[C]=0,L[C]=0,S[C]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:L,attributeDivisors:S,object:E,attributes:{},index:null}}function p(E,A,L,S){let C=r.attributes,k=A.attributes,N=0,O=L.getAttributes();for(let U in O)if(O[U].location>=0){let H=C[U],V=k[U];if(V===void 0&&(U==="instanceMatrix"&&E.instanceMatrix&&(V=E.instanceMatrix),U==="instanceColor"&&E.instanceColor&&(V=E.instanceColor)),H===void 0||H.attribute!==V||V&&H.data!==V.data)return!0;N++}return r.attributesNum!==N||r.index!==S}function m(E,A,L,S){let C={},k=A.attributes,N=0,O=L.getAttributes();for(let U in O)if(O[U].location>=0){let H=k[U];H===void 0&&(U==="instanceMatrix"&&E.instanceMatrix&&(H=E.instanceMatrix),U==="instanceColor"&&E.instanceColor&&(H=E.instanceColor));let V={};V.attribute=H,H&&H.data&&(V.data=H.data),C[U]=V,N++}r.attributes=C,r.attributesNum=N,r.index=S}function v(){let E=r.newAttributes;for(let A=0,L=E.length;A<L;A++)E[A]=0}function g(E){u(E,0)}function u(E,A){let L=r.newAttributes,S=r.enabledAttributes,C=r.attributeDivisors;L[E]=1,S[E]===0&&(n.enableVertexAttribArray(E),S[E]=1),C[E]!==A&&(n.vertexAttribDivisor(E,A),C[E]=A)}function x(){let E=r.newAttributes,A=r.enabledAttributes;for(let L=0,S=A.length;L<S;L++)A[L]!==E[L]&&(n.disableVertexAttribArray(L),A[L]=0)}function b(E,A,L,S,C,k,N){N===!0?n.vertexAttribIPointer(E,A,L,C,k):n.vertexAttribPointer(E,A,L,S,C,k)}function w(E,A,L,S){v();let C=S.attributes,k=L.getAttributes(),N=A.defaultAttributeValues;for(let O in k){let U=k[O];if(U.location>=0){let z=C[O];if(z===void 0&&(O==="instanceMatrix"&&E.instanceMatrix&&(z=E.instanceMatrix),O==="instanceColor"&&E.instanceColor&&(z=E.instanceColor)),z!==void 0){let H=z.normalized,V=z.itemSize,pe=e.get(z);if(pe===void 0)continue;let Y=pe.buffer,ne=pe.type,Te=pe.bytesPerElement,X=ne===n.INT||ne===n.UNSIGNED_INT||z.gpuType===Xc;if(z.isInterleavedBufferAttribute){let me=z.data,Z=me.stride,ue=z.offset;if(me.isInstancedInterleavedBuffer){for(let Me=0;Me<U.locationSize;Me++)u(U.location+Me,me.meshPerAttribute);E.isInstancedMesh!==!0&&S._maxInstanceCount===void 0&&(S._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let Me=0;Me<U.locationSize;Me++)g(U.location+Me);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let Me=0;Me<U.locationSize;Me++)b(U.location+Me,V/U.locationSize,ne,H,Z*Te,(ue+V/U.locationSize*Me)*Te,X)}else{if(z.isInstancedBufferAttribute){for(let me=0;me<U.locationSize;me++)u(U.location+me,z.meshPerAttribute);E.isInstancedMesh!==!0&&S._maxInstanceCount===void 0&&(S._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let me=0;me<U.locationSize;me++)g(U.location+me);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let me=0;me<U.locationSize;me++)b(U.location+me,V/U.locationSize,ne,H,V*Te,V/U.locationSize*me*Te,X)}}else if(N!==void 0){let H=N[O];if(H!==void 0)switch(H.length){case 2:n.vertexAttrib2fv(U.location,H);break;case 3:n.vertexAttrib3fv(U.location,H);break;case 4:n.vertexAttrib4fv(U.location,H);break;default:n.vertexAttrib1fv(U.location,H)}}}}x()}function _(){P();for(let E in i){let A=i[E];for(let L in A){let S=A[L];for(let C in S)d(S[C].object),delete S[C];delete A[L]}delete i[E]}}function M(E){if(i[E.id]===void 0)return;let A=i[E.id];for(let L in A){let S=A[L];for(let C in S)d(S[C].object),delete S[C];delete A[L]}delete i[E.id]}function I(E){for(let A in i){let L=i[A];if(L[E.id]===void 0)continue;let S=L[E.id];for(let C in S)d(S[C].object),delete S[C];delete L[E.id]}}function P(){y(),a=!0,r!==s&&(r=s,c(r.object))}function y(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:y,dispose:_,releaseStatesOfGeometry:M,releaseStatesOfProgram:I,initAttributes:v,enableAttribute:g,disableUnusedAttributes:x}}function Wy(n,e,t){let i;function s(c){i=c}function r(c,d){n.drawArrays(i,c,d),t.update(d,i,1)}function a(c,d,h){h!==0&&(n.drawArraysInstanced(i,c,d,h),t.update(d,i,h))}function o(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,d,0,h);let p=0;for(let m=0;m<h;m++)p+=d[m];t.update(p,i,1)}function l(c,d,h,f){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)a(c[m],d[m],f[m]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,d,0,f,0,h);let m=0;for(let v=0;v<h;v++)m+=d[v]*f[v];t.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function qy(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let I=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(I){return!(I!==Si&&i.convert(I)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(I){let P=I===ns&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(I!==jn&&i.convert(I)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&I!==Mi&&!P)}function l(I){if(I==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(ct("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=n.getParameter(n.MAX_SAMPLES),M=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:u,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:w,maxSamples:_,samples:M}}function Xy(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Xi,o=new xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let p=h.length!==0||f||i!==0||s;return s=f,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=d(h,f,0)},this.setState=function(h,f,p){let m=h.clippingPlanes,v=h.clipIntersection,g=h.clipShadows,u=n.get(h);if(!s||m===null||m.length===0||r&&!g)r?d(null):c();else{let x=r?0:i,b=x*4,w=u.clippingState||null;l.value=w,w=d(m,f,b,p);for(let _=0;_!==b;++_)w[_]=t[_];u.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,f,p,m){let v=h!==null?h.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let u=p+v*4,x=f.matrixWorldInverse;o.getNormalMatrix(x),(g===null||g.length<u)&&(g=new Float32Array(u));for(let b=0,w=p;b!==v;++b,w+=4)a.copy(h[b]).applyMatrix4(x,o),a.normal.toArray(g,w),g[w+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}function Yy(n){let e=new WeakMap;function t(a,o){return o===$c?a.mapping=Ks:o===Wc&&(a.mapping=Nr),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===$c||o===Wc)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Io(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var tr=4,e0=[.125,.215,.35,.446,.526,.582],Hr=20,jy=256,rl=new Da,t0=new tt,Zf=null,Jf=0,Kf=0,Qf=!1,Zy=new $,Nd=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=Zy}=r;Zf=this._renderer.getRenderTarget(),Jf=this._renderer.getActiveCubeFace(),Kf=this._renderer.getActiveMipmapLevel(),Qf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=s0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=i0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Zf,Jf,Kf),this._renderer.xr.enabled=Qf,e.scissorTest=!1,Ua(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ks||e.mapping===Nr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Zf=this._renderer.getRenderTarget(),Jf=this._renderer.getActiveCubeFace(),Kf=this._renderer.getActiveMipmapLevel(),Qf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Qt,minFilter:Qt,generateMipmaps:!1,type:ns,format:Si,colorSpace:Cr,depthBuffer:!1},s=n0(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=n0(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Jy(r)),this._blurMaterial=Qy(r,e,t),this._ggxMaterial=Ky(r,e,t)}return s}_compileMaterial(e){let t=new ft(new _t,e);this._renderer.compile(t,rl)}_sceneToCubeUV(e,t,i,s,r){let l=new Yt(90,1,t,i),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,p=h.toneMapping;h.getClearColor(t0),h.toneMapping=Fi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ft(new Zi,new Bn({name:"PMREM.Background",side:Pn,depthWrite:!1,depthTest:!1})));let v=this._backgroundBox,g=v.material,u=!1,x=e.background;x?x.isColor&&(g.color.copy(x),e.background=null,u=!0):(g.color.copy(t0),u=!0);for(let b=0;b<6;b++){let w=b%3;w===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+d[b],r.y,r.z)):w===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+d[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+d[b]));let _=this._cubeSize;Ua(s,w*_,b>2?_:0,_,_),h.setRenderTarget(s),u&&h.render(v,l),h.render(e,l)}h.toneMapping=p,h.autoClear=f,e.background=x}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Ks||e.mapping===Nr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=s0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=i0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Ua(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,rl)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(c*c-d*d),f=0+c*1.25,p=h*f,{_lodMax:m}=this,v=this._sizeLods[i],g=3*v*(i>m-tr?i-m+tr:0),u=4*(this._cubeSize-v);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=m-t,Ua(r,g,u,3*v,2*v),s.setRenderTarget(r),s.render(o,rl),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,Ua(e,g,u,3*v,2*v),s.setRenderTarget(e),s.render(o,rl)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&dt("blur direction must be either latitudinal or longitudinal!");let d=3,h=this._lodMeshes[s];h.material=c;let f=c.uniforms,p=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Hr-1),v=r/m,g=isFinite(r)?1+Math.floor(d*v):Hr;g>Hr&&ct(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Hr}`);let u=[],x=0;for(let I=0;I<Hr;++I){let P=I/v,y=Math.exp(-P*P/2);u.push(y),I===0?x+=y:I<g&&(x+=2*y)}for(let I=0;I<u.length;I++)u[I]=u[I]/x;f.envMap.value=e.texture,f.samples.value=g,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:b}=this;f.dTheta.value=m,f.mipInt.value=b-i;let w=this._sizeLods[s],_=3*w*(s>b-tr?s-b+tr:0),M=4*(this._cubeSize-w);Ua(t,_,M,3*w,2*w),l.setRenderTarget(t),l.render(h,rl)}};function Jy(n){let e=[],t=[],i=[],s=n,r=n-tr+1+e0.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-tr?l=e0[a-n+tr-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),d=-c,h=1+c,f=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,m=6,v=3,g=2,u=1,x=new Float32Array(v*m*p),b=new Float32Array(g*m*p),w=new Float32Array(u*m*p);for(let M=0;M<p;M++){let I=M%3*2/3-1,P=M>2?0:-1,y=[I,P,0,I+2/3,P,0,I+2/3,P+1,0,I,P,0,I+2/3,P+1,0,I,P+1,0];x.set(y,v*m*M),b.set(f,g*m*M);let E=[M,M,M,M,M,M];w.set(E,u*m*M)}let _=new _t;_.setAttribute("position",new vn(x,v)),_.setAttribute("uv",new vn(b,g)),_.setAttribute("faceIndex",new vn(w,u)),i.push(new ft(_,null)),s>tr&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function n0(n,e,t){let i=new ti(n,e,t);return i.texture.mapping=Ko,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ua(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Ky(n,e,t){return new en({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:jy,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Fd(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 3.2: Transform view direction to hemisphere configuration
				vec3 Vh = normalize(vec3(alpha * V.x, alpha * V.y, V.z));

				// Section 4.1: Orthonormal basis
				float lensq = Vh.x * Vh.x + Vh.y * Vh.y;
				vec3 T1 = lensq > 0.0 ? vec3(-Vh.y, Vh.x, 0.0) / sqrt(lensq) : vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(Vh, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + Vh.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * Vh;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function Qy(n,e,t){let i=new Float32Array(Hr),s=new $(0,1,0);return new en({name:"SphericalGaussianBlur",defines:{n:Hr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Fd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function i0(){return new en({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Fd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function s0(){return new en({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Fd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function Fd(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ew(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===$c||l===Wc,d=l===Ks||l===Nr;if(c||d){let h=e.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Nd(n)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return c&&p&&p.height>0||d&&p&&s(p)?(t===null&&(t=new Nd(n)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0,c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function tw(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ma("WebGLRenderer: "+i+" extension not supported."),s}}}function nw(n,e,t,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let m in f.attributes)e.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(h){let f=h.attributes;for(let p in f)e.update(f[p],n.ARRAY_BUFFER)}function c(h){let f=[],p=h.index,m=h.attributes.position,v=0;if(p!==null){let x=p.array;v=p.version;for(let b=0,w=x.length;b<w;b+=3){let _=x[b+0],M=x[b+1],I=x[b+2];f.push(_,M,M,I,I,_)}}else if(m!==void 0){let x=m.array;v=m.version;for(let b=0,w=x.length/3-1;b<w;b+=3){let _=b+0,M=b+1,I=b+2;f.push(_,M,M,I,I,_)}}else return;let g=new(Vf(f)?Ao:To)(f,1);g.version=v;let u=r.get(h);u&&e.remove(u),r.set(h,g)}function d(h){let f=r.get(h);if(f){let p=h.index;p!==null&&f.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function iw(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,p){n.drawElements(i,p,r,f*a),t.update(p,i,1)}function c(f,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,f*a,m),t.update(p,i,m))}function d(f,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,m);let g=0;for(let u=0;u<m;u++)g+=p[u];t.update(g,i,1)}function h(f,p,m,v){if(m===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let u=0;u<f.length;u++)c(f[u]/a,p[u],v[u]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,v,0,m);let u=0;for(let x=0;x<m;x++)u+=p[x]*v[x];t.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function sw(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:dt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function rw(n,e,t){let i=new WeakMap,s=new Kt;function r(a,o,l){let c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,f=i.get(o);if(f===void 0||f.count!==h){let y=function(){I.dispose(),i.delete(o),o.removeEventListener("dispose",y)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],b=0;p===!0&&(b=1),m===!0&&(b=2),v===!0&&(b=3);let w=o.attributes.position.count*b,_=1;w>e.maxTextureSize&&(_=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let M=new Float32Array(w*_*4*h),I=new So(M,w,_,h);I.type=Mi,I.needsUpdate=!0;let P=b*4;for(let E=0;E<h;E++){let A=g[E],L=u[E],S=x[E],C=w*_*4*E;for(let k=0;k<A.count;k++){let N=k*P;p===!0&&(s.fromBufferAttribute(A,k),M[C+N+0]=s.x,M[C+N+1]=s.y,M[C+N+2]=s.z,M[C+N+3]=0),m===!0&&(s.fromBufferAttribute(L,k),M[C+N+4]=s.x,M[C+N+5]=s.y,M[C+N+6]=s.z,M[C+N+7]=0),v===!0&&(s.fromBufferAttribute(S,k),M[C+N+8]=s.x,M[C+N+9]=s.y,M[C+N+10]=s.z,M[C+N+11]=S.itemSize===4?s.w:1)}}f={count:h,texture:I,size:new Oe(w,_)},i.set(o,f),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function aw(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var ow={[Af]:"LINEAR_TONE_MAPPING",[Rf]:"REINHARD_TONE_MAPPING",[Cf]:"CINEON_TONE_MAPPING",[Oi]:"ACES_FILMIC_TONE_MAPPING",[Pf]:"AGX_TONE_MAPPING",[kf]:"NEUTRAL_TONE_MAPPING",[If]:"CUSTOM_TONE_MAPPING"};function lw(n,e,t,i,s){let r=new ti(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new ti(e,t,{type:ns,depthBuffer:!1,stencilBuffer:!1}),o=new _t;o.setAttribute("position",new ot([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new ot([0,2,0,0,2,0],2));let l=new wc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new ft(o,l),d=new Da(-1,1,1,-1,0,1),h=null,f=null,p=!1,m,v=null,g=[],u=!1;this.setSize=function(x,b){r.setSize(x,b),a.setSize(x,b);for(let w=0;w<g.length;w++){let _=g[w];_.setSize&&_.setSize(x,b)}},this.setEffects=function(x){g=x,u=g.length>0&&g[0].isRenderPass===!0;let b=r.width,w=r.height;for(let _=0;_<g.length;_++){let M=g[_];M.setSize&&M.setSize(b,w)}},this.begin=function(x,b){if(p||x.toneMapping===Fi&&g.length===0)return!1;if(v=b,b!==null){let w=b.width,_=b.height;(r.width!==w||r.height!==_)&&this.setSize(w,_)}return u===!1&&x.setRenderTarget(r),m=x.toneMapping,x.toneMapping=Fi,!0},this.hasRenderPass=function(){return u},this.end=function(x,b){x.toneMapping=m,p=!0;let w=r,_=a;for(let M=0;M<g.length;M++){let I=g[M];if(I.enabled!==!1&&(I.render(x,_,w,b),I.needsSwap!==!1)){let P=w;w=_,_=P}}if(h!==x.outputColorSpace||f!==x.toneMapping){h=x.outputColorSpace,f=x.toneMapping,l.defines={},Tt.getTransfer(h)===Lt&&(l.defines.SRGB_TRANSFER="");let M=ow[f];M&&(l.defines[M]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=w.texture,x.setRenderTarget(v),x.render(c,d),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var M0=new Dn,np=new qs(1,1),S0=new So,E0=new dc,T0=new Co,r0=[],a0=[],o0=new Float32Array(16),l0=new Float32Array(9),c0=new Float32Array(4);function za(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=r0[s];if(r===void 0&&(r=new Float32Array(s),r0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function yn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function wn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Od(n,e){let t=a0[e];t===void 0&&(t=new Int32Array(e),a0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function cw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function dw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yn(t,e))return;n.uniform2fv(this.addr,e),wn(t,e)}}function hw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(yn(t,e))return;n.uniform3fv(this.addr,e),wn(t,e)}}function fw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yn(t,e))return;n.uniform4fv(this.addr,e),wn(t,e)}}function pw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(yn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),wn(t,e)}else{if(yn(t,i))return;c0.set(i),n.uniformMatrix2fv(this.addr,!1,c0),wn(t,i)}}function uw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(yn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),wn(t,e)}else{if(yn(t,i))return;l0.set(i),n.uniformMatrix3fv(this.addr,!1,l0),wn(t,i)}}function mw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(yn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),wn(t,e)}else{if(yn(t,i))return;o0.set(i),n.uniformMatrix4fv(this.addr,!1,o0),wn(t,i)}}function gw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function xw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yn(t,e))return;n.uniform2iv(this.addr,e),wn(t,e)}}function vw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yn(t,e))return;n.uniform3iv(this.addr,e),wn(t,e)}}function bw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yn(t,e))return;n.uniform4iv(this.addr,e),wn(t,e)}}function yw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function ww(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(yn(t,e))return;n.uniform2uiv(this.addr,e),wn(t,e)}}function _w(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(yn(t,e))return;n.uniform3uiv(this.addr,e),wn(t,e)}}function Mw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(yn(t,e))return;n.uniform4uiv(this.addr,e),wn(t,e)}}function Sw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(np.compareFunction=t.isReversedDepthBuffer()?kd:Pd,r=np):r=M0,t.setTexture2D(e||r,s)}function Ew(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||E0,s)}function Tw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||T0,s)}function Aw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||S0,s)}function Rw(n){switch(n){case 5126:return cw;case 35664:return dw;case 35665:return hw;case 35666:return fw;case 35674:return pw;case 35675:return uw;case 35676:return mw;case 5124:case 35670:return gw;case 35667:case 35671:return xw;case 35668:case 35672:return vw;case 35669:case 35673:return bw;case 5125:return yw;case 36294:return ww;case 36295:return _w;case 36296:return Mw;case 35678:case 36198:case 36298:case 36306:case 35682:return Sw;case 35679:case 36299:case 36307:return Ew;case 35680:case 36300:case 36308:case 36293:return Tw;case 36289:case 36303:case 36311:case 36292:return Aw}}function Cw(n,e){n.uniform1fv(this.addr,e)}function Iw(n,e){let t=za(e,this.size,2);n.uniform2fv(this.addr,t)}function Pw(n,e){let t=za(e,this.size,3);n.uniform3fv(this.addr,t)}function kw(n,e){let t=za(e,this.size,4);n.uniform4fv(this.addr,t)}function Lw(n,e){let t=za(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Dw(n,e){let t=za(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Nw(n,e){let t=za(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Fw(n,e){n.uniform1iv(this.addr,e)}function Ow(n,e){n.uniform2iv(this.addr,e)}function Uw(n,e){n.uniform3iv(this.addr,e)}function Bw(n,e){n.uniform4iv(this.addr,e)}function zw(n,e){n.uniform1uiv(this.addr,e)}function Hw(n,e){n.uniform2uiv(this.addr,e)}function Vw(n,e){n.uniform3uiv(this.addr,e)}function Gw(n,e){n.uniform4uiv(this.addr,e)}function $w(n,e,t){let i=this.cache,s=e.length,r=Od(t,s);yn(i,r)||(n.uniform1iv(this.addr,r),wn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=np:a=M0;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Ww(n,e,t){let i=this.cache,s=e.length,r=Od(t,s);yn(i,r)||(n.uniform1iv(this.addr,r),wn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||E0,r[a])}function qw(n,e,t){let i=this.cache,s=e.length,r=Od(t,s);yn(i,r)||(n.uniform1iv(this.addr,r),wn(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||T0,r[a])}function Xw(n,e,t){let i=this.cache,s=e.length,r=Od(t,s);yn(i,r)||(n.uniform1iv(this.addr,r),wn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||S0,r[a])}function Yw(n){switch(n){case 5126:return Cw;case 35664:return Iw;case 35665:return Pw;case 35666:return kw;case 35674:return Lw;case 35675:return Dw;case 35676:return Nw;case 5124:case 35670:return Fw;case 35667:case 35671:return Ow;case 35668:case 35672:return Uw;case 35669:case 35673:return Bw;case 5125:return zw;case 36294:return Hw;case 36295:return Vw;case 36296:return Gw;case 35678:case 36198:case 36298:case 36306:case 35682:return $w;case 35679:case 36299:case 36307:return Ww;case 35680:case 36300:case 36308:case 36293:return qw;case 36289:case 36303:case 36311:case 36292:return Xw}}var ip=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Rw(t.type)}},sp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Yw(t.type)}},rp=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},ep=/(\w+)(\])?(\[|\.)?/g;function d0(n,e){n.seq.push(e),n.map[e.id]=e}function jw(n,e,t){let i=n.name,s=i.length;for(ep.lastIndex=0;;){let r=ep.exec(i),a=ep.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){d0(t,c===void 0?new ip(o,n,e):new sp(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new rp(o),d0(t,h)),t=h}}}var Ba=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);jw(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function h0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Zw=37297,Jw=0;function Kw(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var f0=new xt;function Qw(n){Tt._getMatrix(f0,Tt.workingColorSpace,n);let e=`mat3( ${f0.elements.map(t=>t.toFixed(4))} )`;switch(Tt.getTransfer(n)){case _o:return[e,"LinearTransferOETF"];case Lt:return[e,"sRGBTransferOETF"];default:return ct("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function p0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Kw(n.getShaderSource(e),o)}else return r}function e2(n,e){let t=Qw(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var t2={[Af]:"Linear",[Rf]:"Reinhard",[Cf]:"Cineon",[Oi]:"ACESFilmic",[Pf]:"AgX",[kf]:"Neutral",[If]:"Custom"};function n2(n,e){let t=t2[e];return t===void 0?(ct("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Dd=new $;function i2(){Tt.getLuminanceCoefficients(Dd);let n=Dd.x.toFixed(4),e=Dd.y.toFixed(4),t=Dd.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function s2(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ol).join(`
`)}function r2(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function a2(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ol(n){return n!==""}function u0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function m0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var o2=/^[ \t]*#include +<([\w\d./]+)>/gm;function ap(n){return n.replace(o2,c2)}var l2=new Map;function c2(n,e){let t=bt[e];if(t===void 0){let i=l2.get(e);if(i!==void 0)t=bt[i],ct('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return ap(t)}var d2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function g0(n){return n.replace(d2,h2)}function h2(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function x0(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var f2={[Jo]:"SHADOWMAP_TYPE_PCF",[Na]:"SHADOWMAP_TYPE_VSM"};function p2(n){return f2[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var u2={[Ks]:"ENVMAP_TYPE_CUBE",[Nr]:"ENVMAP_TYPE_CUBE",[Ko]:"ENVMAP_TYPE_CUBE_UV"};function m2(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":u2[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var g2={[Nr]:"ENVMAP_MODE_REFRACTION"};function x2(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":g2[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var v2={[Tf]:"ENVMAP_BLENDING_MULTIPLY",[Dm]:"ENVMAP_BLENDING_MIX",[Nm]:"ENVMAP_BLENDING_ADD"};function b2(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":v2[n.combine]||"ENVMAP_BLENDING_NONE"}function y2(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function w2(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=p2(t),c=m2(t),d=x2(t),h=b2(t),f=y2(t),p=s2(t),m=r2(r),v=s.createProgram(),g,u,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(ol).join(`
`),g.length>0&&(g+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(ol).join(`
`),u.length>0&&(u+=`
`)):(g=[x0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ol).join(`
`),u=[x0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Fi?"#define TONE_MAPPING":"",t.toneMapping!==Fi?bt.tonemapping_pars_fragment:"",t.toneMapping!==Fi?n2("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",bt.colorspace_pars_fragment,e2("linearToOutputTexel",t.outputColorSpace),i2(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ol).join(`
`)),a=ap(a),a=u0(a,t),a=m0(a,t),o=ap(o),o=u0(o,t),o=m0(o,t),a=g0(a),o=g0(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,u=["#define varying in",t.glslVersion===Hf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Hf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let b=x+g+a,w=x+u+o,_=h0(s,s.VERTEX_SHADER,b),M=h0(s,s.FRAGMENT_SHADER,w);s.attachShader(v,_),s.attachShader(v,M),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function I(A){if(n.debug.checkShaderErrors){let L=s.getProgramInfoLog(v)||"",S=s.getShaderInfoLog(_)||"",C=s.getShaderInfoLog(M)||"",k=L.trim(),N=S.trim(),O=C.trim(),U=!0,z=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,v,_,M);else{let H=p0(s,_,"vertex"),V=p0(s,M,"fragment");dt("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+k+`
`+H+`
`+V)}else k!==""?ct("WebGLProgram: Program Info Log:",k):(N===""||O==="")&&(z=!1);z&&(A.diagnostics={runnable:U,programLog:k,vertexShader:{log:N,prefix:g},fragmentShader:{log:O,prefix:u}})}s.deleteShader(_),s.deleteShader(M),P=new Ba(s,v),y=a2(s,v)}let P;this.getUniforms=function(){return P===void 0&&I(this),P};let y;this.getAttributes=function(){return y===void 0&&I(this),y};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(v,Zw)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Jw++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=_,this.fragmentShader=M,this}var _2=0,op=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new lp(e),t.set(e,i)),i}},lp=class{constructor(e){this.id=_2++,this.code=e,this.usedTimes=0}};function M2(n,e,t,i,s,r,a){let o=new Eo,l=new op,c=new Set,d=[],h=new Map,f=s.logarithmicDepthBuffer,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(y){return c.add(y),y===0?"uv":`uv${y}`}function g(y,E,A,L,S){let C=L.fog,k=S.geometry,N=y.isMeshStandardMaterial?L.environment:null,O=(y.isMeshStandardMaterial?t:e).get(y.envMap||N),U=O&&O.mapping===Ko?O.image.height:null,z=m[y.type];y.precision!==null&&(p=s.getMaxPrecision(y.precision),p!==y.precision&&ct("WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));let H=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,V=H!==void 0?H.length:0,pe=0;k.morphAttributes.position!==void 0&&(pe=1),k.morphAttributes.normal!==void 0&&(pe=2),k.morphAttributes.color!==void 0&&(pe=3);let Y,ne,Te,X;if(z){let pt=ss[z];Y=pt.vertexShader,ne=pt.fragmentShader}else Y=y.vertexShader,ne=y.fragmentShader,l.update(y),Te=l.getVertexShaderID(y),X=l.getFragmentShaderID(y);let me=n.getRenderTarget(),Z=n.state.buffers.depth.getReversed(),ue=S.isInstancedMesh===!0,Me=S.isBatchedMesh===!0,Re=!!y.map,be=!!y.matcap,Ae=!!O,ee=!!y.aoMap,ve=!!y.lightMap,ge=!!y.bumpMap,Le=!!y.normalMap,B=!!y.displacementMap,We=!!y.emissiveMap,Fe=!!y.metalnessMap,Q=!!y.roughnessMap,re=y.anisotropy>0,D=y.clearcoat>0,R=y.dispersion>0,q=y.iridescence>0,oe=y.sheen>0,we=y.transmission>0,ce=re&&!!y.anisotropyMap,Ve=D&&!!y.clearcoatMap,Ne=D&&!!y.clearcoatNormalMap,Xe=D&&!!y.clearcoatRoughnessMap,lt=q&&!!y.iridescenceMap,Ce=q&&!!y.iridescenceThicknessMap,Be=oe&&!!y.sheenColorMap,Ze=oe&&!!y.sheenRoughnessMap,Ye=!!y.specularMap,Ue=!!y.specularColorMap,rt=!!y.specularIntensityMap,j=we&&!!y.transmissionMap,Ge=we&&!!y.thicknessMap,Ie=!!y.gradientMap,qe=!!y.alphaMap,xe=y.alphaTest>0,le=!!y.alphaHash,Pe=!!y.extensions,it=Fi;y.toneMapped&&(me===null||me.isXRRenderTarget===!0)&&(it=n.toneMapping);let vt={shaderID:z,shaderType:y.type,shaderName:y.name,vertexShader:Y,fragmentShader:ne,defines:y.defines,customVertexShaderID:Te,customFragmentShaderID:X,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:Me,batchingColor:Me&&S._colorsTexture!==null,instancing:ue,instancingColor:ue&&S.instanceColor!==null,instancingMorph:ue&&S.morphTexture!==null,outputColorSpace:me===null?n.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:Cr,alphaToCoverage:!!y.alphaToCoverage,map:Re,matcap:be,envMap:Ae,envMapMode:Ae&&O.mapping,envMapCubeUVHeight:U,aoMap:ee,lightMap:ve,bumpMap:ge,normalMap:Le,displacementMap:B,emissiveMap:We,normalMapObjectSpace:Le&&y.normalMapType===Um,normalMapTangentSpace:Le&&y.normalMapType===zf,metalnessMap:Fe,roughnessMap:Q,anisotropy:re,anisotropyMap:ce,clearcoat:D,clearcoatMap:Ve,clearcoatNormalMap:Ne,clearcoatRoughnessMap:Xe,dispersion:R,iridescence:q,iridescenceMap:lt,iridescenceThicknessMap:Ce,sheen:oe,sheenColorMap:Be,sheenRoughnessMap:Ze,specularMap:Ye,specularColorMap:Ue,specularIntensityMap:rt,transmission:we,transmissionMap:j,thicknessMap:Ge,gradientMap:Ie,opaque:y.transparent===!1&&y.blending===Es&&y.alphaToCoverage===!1,alphaMap:qe,alphaTest:xe,alphaHash:le,combine:y.combine,mapUv:Re&&v(y.map.channel),aoMapUv:ee&&v(y.aoMap.channel),lightMapUv:ve&&v(y.lightMap.channel),bumpMapUv:ge&&v(y.bumpMap.channel),normalMapUv:Le&&v(y.normalMap.channel),displacementMapUv:B&&v(y.displacementMap.channel),emissiveMapUv:We&&v(y.emissiveMap.channel),metalnessMapUv:Fe&&v(y.metalnessMap.channel),roughnessMapUv:Q&&v(y.roughnessMap.channel),anisotropyMapUv:ce&&v(y.anisotropyMap.channel),clearcoatMapUv:Ve&&v(y.clearcoatMap.channel),clearcoatNormalMapUv:Ne&&v(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Xe&&v(y.clearcoatRoughnessMap.channel),iridescenceMapUv:lt&&v(y.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&v(y.iridescenceThicknessMap.channel),sheenColorMapUv:Be&&v(y.sheenColorMap.channel),sheenRoughnessMapUv:Ze&&v(y.sheenRoughnessMap.channel),specularMapUv:Ye&&v(y.specularMap.channel),specularColorMapUv:Ue&&v(y.specularColorMap.channel),specularIntensityMapUv:rt&&v(y.specularIntensityMap.channel),transmissionMapUv:j&&v(y.transmissionMap.channel),thicknessMapUv:Ge&&v(y.thicknessMap.channel),alphaMapUv:qe&&v(y.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Le||re),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!k.attributes.uv&&(Re||qe),fog:!!C,useFog:y.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:y.flatShading===!0&&y.wireframe===!1,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Z,skinning:S.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:V,morphTextureStride:pe,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:it,decodeVideoTexture:Re&&y.map.isVideoTexture===!0&&Tt.getTransfer(y.map.colorSpace)===Lt,decodeVideoTextureEmissive:We&&y.emissiveMap.isVideoTexture===!0&&Tt.getTransfer(y.emissiveMap.colorSpace)===Lt,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===tn,flipSided:y.side===Pn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Pe&&y.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pe&&y.extensions.multiDraw===!0||Me)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return vt.vertexUv1s=c.has(1),vt.vertexUv2s=c.has(2),vt.vertexUv3s=c.has(3),c.clear(),vt}function u(y){let E=[];if(y.shaderID?E.push(y.shaderID):(E.push(y.customVertexShaderID),E.push(y.customFragmentShaderID)),y.defines!==void 0)for(let A in y.defines)E.push(A),E.push(y.defines[A]);return y.isRawShaderMaterial===!1&&(x(E,y),b(E,y),E.push(n.outputColorSpace)),E.push(y.customProgramCacheKey),E.join()}function x(y,E){y.push(E.precision),y.push(E.outputColorSpace),y.push(E.envMapMode),y.push(E.envMapCubeUVHeight),y.push(E.mapUv),y.push(E.alphaMapUv),y.push(E.lightMapUv),y.push(E.aoMapUv),y.push(E.bumpMapUv),y.push(E.normalMapUv),y.push(E.displacementMapUv),y.push(E.emissiveMapUv),y.push(E.metalnessMapUv),y.push(E.roughnessMapUv),y.push(E.anisotropyMapUv),y.push(E.clearcoatMapUv),y.push(E.clearcoatNormalMapUv),y.push(E.clearcoatRoughnessMapUv),y.push(E.iridescenceMapUv),y.push(E.iridescenceThicknessMapUv),y.push(E.sheenColorMapUv),y.push(E.sheenRoughnessMapUv),y.push(E.specularMapUv),y.push(E.specularColorMapUv),y.push(E.specularIntensityMapUv),y.push(E.transmissionMapUv),y.push(E.thicknessMapUv),y.push(E.combine),y.push(E.fogExp2),y.push(E.sizeAttenuation),y.push(E.morphTargetsCount),y.push(E.morphAttributeCount),y.push(E.numDirLights),y.push(E.numPointLights),y.push(E.numSpotLights),y.push(E.numSpotLightMaps),y.push(E.numHemiLights),y.push(E.numRectAreaLights),y.push(E.numDirLightShadows),y.push(E.numPointLightShadows),y.push(E.numSpotLightShadows),y.push(E.numSpotLightShadowsWithMaps),y.push(E.numLightProbes),y.push(E.shadowMapType),y.push(E.toneMapping),y.push(E.numClippingPlanes),y.push(E.numClipIntersection),y.push(E.depthPacking)}function b(y,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),y.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),y.push(o.mask)}function w(y){let E=m[y.type],A;if(E){let L=ss[E];A=Ym.clone(L.uniforms)}else A=y.uniforms;return A}function _(y,E){let A=h.get(E);return A!==void 0?++A.usedTimes:(A=new w2(n,E,y,r),d.push(A),h.set(E,A)),A}function M(y){if(--y.usedTimes===0){let E=d.indexOf(y);d[E]=d[d.length-1],d.pop(),h.delete(y.cacheKey),y.destroy()}}function I(y){l.remove(y)}function P(){l.dispose()}return{getParameters:g,getProgramCacheKey:u,getUniforms:w,acquireProgram:_,releaseProgram:M,releaseShaderCache:I,programs:d,dispose:P}}function S2(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function E2(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function v0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function b0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,f,p,m,v,g){let u=n[e];return u===void 0?(u={id:h.id,object:h,geometry:f,material:p,groupOrder:m,renderOrder:h.renderOrder,z:v,group:g},n[e]=u):(u.id=h.id,u.object=h,u.geometry=f,u.material=p,u.groupOrder=m,u.renderOrder=h.renderOrder,u.z=v,u.group=g),e++,u}function o(h,f,p,m,v,g){let u=a(h,f,p,m,v,g);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(h,f,p,m,v,g){let u=a(h,f,p,m,v,g);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(h,f){t.length>1&&t.sort(h||E2),i.length>1&&i.sort(f||v0),s.length>1&&s.sort(f||v0)}function d(){for(let h=e,f=n.length;h<f;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:d,sort:c}}function T2(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new b0,n.set(i,[a])):s>=r.length?(a=new b0,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function A2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new $,color:new tt};break;case"SpotLight":t={position:new $,direction:new $,color:new tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new $,color:new tt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new $,skyColor:new tt,groundColor:new tt};break;case"RectAreaLight":t={color:new tt,position:new $,halfWidth:new $,halfHeight:new $};break}return n[e.id]=t,t}}}function R2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var C2=0;function I2(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function P2(n){let e=new A2,t=R2(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new $);let s=new $,r=new Et,a=new Et;function o(c){let d=0,h=0,f=0;for(let y=0;y<9;y++)i.probe[y].set(0,0,0);let p=0,m=0,v=0,g=0,u=0,x=0,b=0,w=0,_=0,M=0,I=0;c.sort(I2);for(let y=0,E=c.length;y<E;y++){let A=c[y],L=A.color,S=A.intensity,C=A.distance,k=null;if(A.shadow&&A.shadow.map&&(A.shadow.map.texture.format===Fr?k=A.shadow.map.texture:k=A.shadow.map.depthTexture||A.shadow.map.texture),A.isAmbientLight)d+=L.r*S,h+=L.g*S,f+=L.b*S;else if(A.isLightProbe){for(let N=0;N<9;N++)i.probe[N].addScaledVector(A.sh.coefficients[N],S);I++}else if(A.isDirectionalLight){let N=e.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let O=A.shadow,U=t.get(A);U.shadowIntensity=O.intensity,U.shadowBias=O.bias,U.shadowNormalBias=O.normalBias,U.shadowRadius=O.radius,U.shadowMapSize=O.mapSize,i.directionalShadow[p]=U,i.directionalShadowMap[p]=k,i.directionalShadowMatrix[p]=A.shadow.matrix,x++}i.directional[p]=N,p++}else if(A.isSpotLight){let N=e.get(A);N.position.setFromMatrixPosition(A.matrixWorld),N.color.copy(L).multiplyScalar(S),N.distance=C,N.coneCos=Math.cos(A.angle),N.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),N.decay=A.decay,i.spot[v]=N;let O=A.shadow;if(A.map&&(i.spotLightMap[_]=A.map,_++,O.updateMatrices(A),A.castShadow&&M++),i.spotLightMatrix[v]=O.matrix,A.castShadow){let U=t.get(A);U.shadowIntensity=O.intensity,U.shadowBias=O.bias,U.shadowNormalBias=O.normalBias,U.shadowRadius=O.radius,U.shadowMapSize=O.mapSize,i.spotShadow[v]=U,i.spotShadowMap[v]=k,w++}v++}else if(A.isRectAreaLight){let N=e.get(A);N.color.copy(L).multiplyScalar(S),N.halfWidth.set(A.width*.5,0,0),N.halfHeight.set(0,A.height*.5,0),i.rectArea[g]=N,g++}else if(A.isPointLight){let N=e.get(A);if(N.color.copy(A.color).multiplyScalar(A.intensity),N.distance=A.distance,N.decay=A.decay,A.castShadow){let O=A.shadow,U=t.get(A);U.shadowIntensity=O.intensity,U.shadowBias=O.bias,U.shadowNormalBias=O.normalBias,U.shadowRadius=O.radius,U.shadowMapSize=O.mapSize,U.shadowCameraNear=O.camera.near,U.shadowCameraFar=O.camera.far,i.pointShadow[m]=U,i.pointShadowMap[m]=k,i.pointShadowMatrix[m]=A.shadow.matrix,b++}i.point[m]=N,m++}else if(A.isHemisphereLight){let N=e.get(A);N.skyColor.copy(A.color).multiplyScalar(S),N.groundColor.copy(A.groundColor).multiplyScalar(S),i.hemi[u]=N,u++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=$e.LTC_FLOAT_1,i.rectAreaLTC2=$e.LTC_FLOAT_2):(i.rectAreaLTC1=$e.LTC_HALF_1,i.rectAreaLTC2=$e.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=f;let P=i.hash;(P.directionalLength!==p||P.pointLength!==m||P.spotLength!==v||P.rectAreaLength!==g||P.hemiLength!==u||P.numDirectionalShadows!==x||P.numPointShadows!==b||P.numSpotShadows!==w||P.numSpotMaps!==_||P.numLightProbes!==I)&&(i.directional.length=p,i.spot.length=v,i.rectArea.length=g,i.point.length=m,i.hemi.length=u,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=w,i.spotShadowMap.length=w,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=w+_-M,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=I,P.directionalLength=p,P.pointLength=m,P.spotLength=v,P.rectAreaLength=g,P.hemiLength=u,P.numDirectionalShadows=x,P.numPointShadows=b,P.numSpotShadows=w,P.numSpotMaps=_,P.numLightProbes=I,i.version=C2++)}function l(c,d){let h=0,f=0,p=0,m=0,v=0,g=d.matrixWorldInverse;for(let u=0,x=c.length;u<x;u++){let b=c[u];if(b.isDirectionalLight){let w=i.directional[h];w.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),h++}else if(b.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),p++}else if(b.isRectAreaLight){let w=i.rectArea[m];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),w.halfWidth.set(b.width*.5,0,0),w.halfHeight.set(0,b.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),m++}else if(b.isPointLight){let w=i.point[f];w.position.setFromMatrixPosition(b.matrixWorld),w.position.applyMatrix4(g),f++}else if(b.isHemisphereLight){let w=i.hemi[v];w.direction.setFromMatrixPosition(b.matrixWorld),w.direction.transformDirection(g),v++}}}return{setup:o,setupView:l,state:i}}function y0(n){let e=new P2(n),t=[],i=[];function s(d){c.camera=d,t.length=0,i.length=0}function r(d){t.push(d)}function a(d){i.push(d)}function o(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function k2(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new y0(n),e.set(s,[o])):r>=a.length?(o=new y0(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var L2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,D2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,N2=[new $(1,0,0),new $(-1,0,0),new $(0,1,0),new $(0,-1,0),new $(0,0,1),new $(0,0,-1)],F2=[new $(0,-1,0),new $(0,-1,0),new $(0,0,1),new $(0,0,-1),new $(0,-1,0),new $(0,-1,0)],w0=new Et,al=new $,tp=new $;function O2(n,e,t){let i=new Ra,s=new Oe,r=new Oe,a=new Kt,o=new _c,l=new Mc,c={},d=t.maxTextureSize,h={[Ss]:Pn,[Pn]:Ss,[tn]:tn},f=new en({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Oe},radius:{value:4}},vertexShader:L2,fragmentShader:D2}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new _t;m.setAttribute("position",new vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new ft(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Jo;let u=this.type;this.render=function(M,I,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;M.type===Js&&(ct("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),M.type=Jo);let y=n.getRenderTarget(),E=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),L=n.state;L.setBlending(Qi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let S=u!==this.type;S&&I.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(k=>k.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,k=M.length;C<k;C++){let N=M[C],O=N.shadow;if(O===void 0){ct("WebGLShadowMap:",N,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let U=O.getFrameExtents();if(s.multiply(U),r.copy(O.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/U.x),s.x=r.x*U.x,O.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/U.y),s.y=r.y*U.y,O.mapSize.y=r.y)),O.map===null||S===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Na){if(N.isPointLight){ct("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new ti(s.x,s.y,{format:Fr,type:ns,minFilter:Qt,magFilter:Qt,generateMipmaps:!1}),O.map.texture.name=N.name+".shadowMap",O.map.depthTexture=new qs(s.x,s.y,Mi),O.map.depthTexture.name=N.name+".shadowMapDepth",O.map.depthTexture.format=Yi,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Sn,O.map.depthTexture.magFilter=Sn}else{N.isPointLight?(O.map=new Io(s.x),O.map.depthTexture=new uc(s.x,Ui)):(O.map=new ti(s.x,s.y),O.map.depthTexture=new qs(s.x,s.y,Ui)),O.map.depthTexture.name=N.name+".shadowMap",O.map.depthTexture.format=Yi;let H=n.state.buffers.depth.getReversed();this.type===Jo?(O.map.depthTexture.compareFunction=H?kd:Pd,O.map.depthTexture.minFilter=Qt,O.map.depthTexture.magFilter=Qt):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Sn,O.map.depthTexture.magFilter=Sn)}O.camera.updateProjectionMatrix()}let z=O.map.isWebGLCubeRenderTarget?6:1;for(let H=0;H<z;H++){if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,H),n.clear();else{H===0&&(n.setRenderTarget(O.map),n.clear());let V=O.getViewport(H);a.set(r.x*V.x,r.y*V.y,r.x*V.z,r.y*V.w),L.viewport(a)}if(N.isPointLight){let V=O.camera,pe=O.matrix,Y=N.distance||V.far;Y!==V.far&&(V.far=Y,V.updateProjectionMatrix()),al.setFromMatrixPosition(N.matrixWorld),V.position.copy(al),tp.copy(V.position),tp.add(N2[H]),V.up.copy(F2[H]),V.lookAt(tp),V.updateMatrixWorld(),pe.makeTranslation(-al.x,-al.y,-al.z),w0.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),O._frustum.setFromProjectionMatrix(w0,V.coordinateSystem,V.reversedDepth)}else O.updateMatrices(N);i=O.getFrustum(),w(I,P,O.camera,N,this.type)}O.isPointLightShadow!==!0&&this.type===Na&&x(O,P),O.needsUpdate=!1}u=this.type,g.needsUpdate=!1,n.setRenderTarget(y,E,A)};function x(M,I){let P=e.update(v);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,p.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new ti(s.x,s.y,{format:Fr,type:ns})),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(I,null,P,f,v,null),p.uniforms.shadow_pass.value=M.mapPass.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(I,null,P,p,v,null)}function b(M,I,P,y){let E=null,A=P.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(A!==void 0)E=A;else if(E=P.isPointLight===!0?l:o,n.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0||I.alphaToCoverage===!0){let L=E.uuid,S=I.uuid,C=c[L];C===void 0&&(C={},c[L]=C);let k=C[S];k===void 0&&(k=E.clone(),C[S]=k,I.addEventListener("dispose",_)),E=k}if(E.visible=I.visible,E.wireframe=I.wireframe,y===Na?E.side=I.shadowSide!==null?I.shadowSide:I.side:E.side=I.shadowSide!==null?I.shadowSide:h[I.side],E.alphaMap=I.alphaMap,E.alphaTest=I.alphaToCoverage===!0?.5:I.alphaTest,E.map=I.map,E.clipShadows=I.clipShadows,E.clippingPlanes=I.clippingPlanes,E.clipIntersection=I.clipIntersection,E.displacementMap=I.displacementMap,E.displacementScale=I.displacementScale,E.displacementBias=I.displacementBias,E.wireframeLinewidth=I.wireframeLinewidth,E.linewidth=I.linewidth,P.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let L=n.properties.get(E);L.light=P}return E}function w(M,I,P,y,E){if(M.visible===!1)return;if(M.layers.test(I.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&E===Na)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,M.matrixWorld);let S=e.update(M),C=M.material;if(Array.isArray(C)){let k=S.groups;for(let N=0,O=k.length;N<O;N++){let U=k[N],z=C[U.materialIndex];if(z&&z.visible){let H=b(M,z,y,E);M.onBeforeShadow(n,M,I,P,S,H,U),n.renderBufferDirect(P,null,S,H,M,U),M.onAfterShadow(n,M,I,P,S,H,U)}}}else if(C.visible){let k=b(M,C,y,E);M.onBeforeShadow(n,M,I,P,S,k,null),n.renderBufferDirect(P,null,S,k,M,null),M.onAfterShadow(n,M,I,P,S,k,null)}}let L=M.children;for(let S=0,C=L.length;S<C;S++)w(L[S],I,P,y,E)}function _(M){M.target.removeEventListener("dispose",_);for(let P in c){let y=c[P],E=M.target.uuid;E in y&&(y[E].dispose(),delete y[E])}}}var U2={[Oc]:Uc,[Bc]:Vc,[zc]:Gc,[Rr]:Hc,[Uc]:Oc,[Vc]:Bc,[Gc]:zc,[Hc]:Rr};function B2(n,e){function t(){let j=!1,Ge=new Kt,Ie=null,qe=new Kt(0,0,0,0);return{setMask:function(xe){Ie!==xe&&!j&&(n.colorMask(xe,xe,xe,xe),Ie=xe)},setLocked:function(xe){j=xe},setClear:function(xe,le,Pe,it,vt){vt===!0&&(xe*=it,le*=it,Pe*=it),Ge.set(xe,le,Pe,it),qe.equals(Ge)===!1&&(n.clearColor(xe,le,Pe,it),qe.copy(Ge))},reset:function(){j=!1,Ie=null,qe.set(-1,0,0,0)}}}function i(){let j=!1,Ge=!1,Ie=null,qe=null,xe=null;return{setReversed:function(le){if(Ge!==le){let Pe=e.get("EXT_clip_control");le?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),Ge=le;let it=xe;xe=null,this.setClear(it)}},getReversed:function(){return Ge},setTest:function(le){le?me(n.DEPTH_TEST):Z(n.DEPTH_TEST)},setMask:function(le){Ie!==le&&!j&&(n.depthMask(le),Ie=le)},setFunc:function(le){if(Ge&&(le=U2[le]),qe!==le){switch(le){case Oc:n.depthFunc(n.NEVER);break;case Uc:n.depthFunc(n.ALWAYS);break;case Bc:n.depthFunc(n.LESS);break;case Rr:n.depthFunc(n.LEQUAL);break;case zc:n.depthFunc(n.EQUAL);break;case Hc:n.depthFunc(n.GEQUAL);break;case Vc:n.depthFunc(n.GREATER);break;case Gc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}qe=le}},setLocked:function(le){j=le},setClear:function(le){xe!==le&&(Ge&&(le=1-le),n.clearDepth(le),xe=le)},reset:function(){j=!1,Ie=null,qe=null,xe=null,Ge=!1}}}function s(){let j=!1,Ge=null,Ie=null,qe=null,xe=null,le=null,Pe=null,it=null,vt=null;return{setTest:function(pt){j||(pt?me(n.STENCIL_TEST):Z(n.STENCIL_TEST))},setMask:function(pt){Ge!==pt&&!j&&(n.stencilMask(pt),Ge=pt)},setFunc:function(pt,In,qn){(Ie!==pt||qe!==In||xe!==qn)&&(n.stencilFunc(pt,In,qn),Ie=pt,qe=In,xe=qn)},setOp:function(pt,In,qn){(le!==pt||Pe!==In||it!==qn)&&(n.stencilOp(pt,In,qn),le=pt,Pe=In,it=qn)},setLocked:function(pt){j=pt},setClear:function(pt){vt!==pt&&(n.clearStencil(pt),vt=pt)},reset:function(){j=!1,Ge=null,Ie=null,qe=null,xe=null,le=null,Pe=null,it=null,vt=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,d={},h={},f=new WeakMap,p=[],m=null,v=!1,g=null,u=null,x=null,b=null,w=null,_=null,M=null,I=new tt(0,0,0),P=0,y=!1,E=null,A=null,L=null,S=null,C=null,k=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,O=0,U=n.getParameter(n.VERSION);U.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(U)[1]),N=O>=1):U.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(U)[1]),N=O>=2);let z=null,H={},V=n.getParameter(n.SCISSOR_BOX),pe=n.getParameter(n.VIEWPORT),Y=new Kt().fromArray(V),ne=new Kt().fromArray(pe);function Te(j,Ge,Ie,qe){let xe=new Uint8Array(4),le=n.createTexture();n.bindTexture(j,le),n.texParameteri(j,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(j,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Pe=0;Pe<Ie;Pe++)j===n.TEXTURE_3D||j===n.TEXTURE_2D_ARRAY?n.texImage3D(Ge,0,n.RGBA,1,1,qe,0,n.RGBA,n.UNSIGNED_BYTE,xe):n.texImage2D(Ge+Pe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,xe);return le}let X={};X[n.TEXTURE_2D]=Te(n.TEXTURE_2D,n.TEXTURE_2D,1),X[n.TEXTURE_CUBE_MAP]=Te(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[n.TEXTURE_2D_ARRAY]=Te(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),X[n.TEXTURE_3D]=Te(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),me(n.DEPTH_TEST),a.setFunc(Rr),ge(!1),Le(Mf),me(n.CULL_FACE),ee(Qi);function me(j){d[j]!==!0&&(n.enable(j),d[j]=!0)}function Z(j){d[j]!==!1&&(n.disable(j),d[j]=!1)}function ue(j,Ge){return h[j]!==Ge?(n.bindFramebuffer(j,Ge),h[j]=Ge,j===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Ge),j===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Ge),!0):!1}function Me(j,Ge){let Ie=p,qe=!1;if(j){Ie=f.get(Ge),Ie===void 0&&(Ie=[],f.set(Ge,Ie));let xe=j.textures;if(Ie.length!==xe.length||Ie[0]!==n.COLOR_ATTACHMENT0){for(let le=0,Pe=xe.length;le<Pe;le++)Ie[le]=n.COLOR_ATTACHMENT0+le;Ie.length=xe.length,qe=!0}}else Ie[0]!==n.BACK&&(Ie[0]=n.BACK,qe=!0);qe&&n.drawBuffers(Ie)}function Re(j){return m!==j?(n.useProgram(j),m=j,!0):!1}let be={[Ws]:n.FUNC_ADD,[bm]:n.FUNC_SUBTRACT,[ym]:n.FUNC_REVERSE_SUBTRACT};be[wm]=n.MIN,be[_m]=n.MAX;let Ae={[Mm]:n.ZERO,[Sm]:n.ONE,[Em]:n.SRC_COLOR,[sc]:n.SRC_ALPHA,[Pm]:n.SRC_ALPHA_SATURATE,[Cm]:n.DST_COLOR,[Am]:n.DST_ALPHA,[Tm]:n.ONE_MINUS_SRC_COLOR,[rc]:n.ONE_MINUS_SRC_ALPHA,[Im]:n.ONE_MINUS_DST_COLOR,[Rm]:n.ONE_MINUS_DST_ALPHA,[km]:n.CONSTANT_COLOR,[Lm]:n.ONE_MINUS_CONSTANT_COLOR,[Nc]:n.CONSTANT_ALPHA,[Fc]:n.ONE_MINUS_CONSTANT_ALPHA};function ee(j,Ge,Ie,qe,xe,le,Pe,it,vt,pt){if(j===Qi){v===!0&&(Z(n.BLEND),v=!1);return}if(v===!1&&(me(n.BLEND),v=!0),j!==Dc){if(j!==g||pt!==y){if((u!==Ws||w!==Ws)&&(n.blendEquation(n.FUNC_ADD),u=Ws,w=Ws),pt)switch(j){case Es:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case es:n.blendFunc(n.ONE,n.ONE);break;case Sf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ef:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:dt("WebGLState: Invalid blending: ",j);break}else switch(j){case Es:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case es:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Sf:dt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ef:dt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:dt("WebGLState: Invalid blending: ",j);break}x=null,b=null,_=null,M=null,I.set(0,0,0),P=0,g=j,y=pt}return}xe=xe||Ge,le=le||Ie,Pe=Pe||qe,(Ge!==u||xe!==w)&&(n.blendEquationSeparate(be[Ge],be[xe]),u=Ge,w=xe),(Ie!==x||qe!==b||le!==_||Pe!==M)&&(n.blendFuncSeparate(Ae[Ie],Ae[qe],Ae[le],Ae[Pe]),x=Ie,b=qe,_=le,M=Pe),(it.equals(I)===!1||vt!==P)&&(n.blendColor(it.r,it.g,it.b,vt),I.copy(it),P=vt),g=j,y=!1}function ve(j,Ge){j.side===tn?Z(n.CULL_FACE):me(n.CULL_FACE);let Ie=j.side===Pn;Ge&&(Ie=!Ie),ge(Ie),j.blending===Es&&j.transparent===!1?ee(Qi):ee(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),a.setFunc(j.depthFunc),a.setTest(j.depthTest),a.setMask(j.depthWrite),r.setMask(j.colorWrite);let qe=j.stencilWrite;o.setTest(qe),qe&&(o.setMask(j.stencilWriteMask),o.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),o.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),We(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?me(n.SAMPLE_ALPHA_TO_COVERAGE):Z(n.SAMPLE_ALPHA_TO_COVERAGE)}function ge(j){E!==j&&(j?n.frontFace(n.CW):n.frontFace(n.CCW),E=j)}function Le(j){j!==xm?(me(n.CULL_FACE),j!==A&&(j===Mf?n.cullFace(n.BACK):j===vm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Z(n.CULL_FACE),A=j}function B(j){j!==L&&(N&&n.lineWidth(j),L=j)}function We(j,Ge,Ie){j?(me(n.POLYGON_OFFSET_FILL),(S!==Ge||C!==Ie)&&(n.polygonOffset(Ge,Ie),S=Ge,C=Ie)):Z(n.POLYGON_OFFSET_FILL)}function Fe(j){j?me(n.SCISSOR_TEST):Z(n.SCISSOR_TEST)}function Q(j){j===void 0&&(j=n.TEXTURE0+k-1),z!==j&&(n.activeTexture(j),z=j)}function re(j,Ge,Ie){Ie===void 0&&(z===null?Ie=n.TEXTURE0+k-1:Ie=z);let qe=H[Ie];qe===void 0&&(qe={type:void 0,texture:void 0},H[Ie]=qe),(qe.type!==j||qe.texture!==Ge)&&(z!==Ie&&(n.activeTexture(Ie),z=Ie),n.bindTexture(j,Ge||X[j]),qe.type=j,qe.texture=Ge)}function D(){let j=H[z];j!==void 0&&j.type!==void 0&&(n.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function R(){try{n.compressedTexImage2D(...arguments)}catch(j){dt("WebGLState:",j)}}function q(){try{n.compressedTexImage3D(...arguments)}catch(j){dt("WebGLState:",j)}}function oe(){try{n.texSubImage2D(...arguments)}catch(j){dt("WebGLState:",j)}}function we(){try{n.texSubImage3D(...arguments)}catch(j){dt("WebGLState:",j)}}function ce(){try{n.compressedTexSubImage2D(...arguments)}catch(j){dt("WebGLState:",j)}}function Ve(){try{n.compressedTexSubImage3D(...arguments)}catch(j){dt("WebGLState:",j)}}function Ne(){try{n.texStorage2D(...arguments)}catch(j){dt("WebGLState:",j)}}function Xe(){try{n.texStorage3D(...arguments)}catch(j){dt("WebGLState:",j)}}function lt(){try{n.texImage2D(...arguments)}catch(j){dt("WebGLState:",j)}}function Ce(){try{n.texImage3D(...arguments)}catch(j){dt("WebGLState:",j)}}function Be(j){Y.equals(j)===!1&&(n.scissor(j.x,j.y,j.z,j.w),Y.copy(j))}function Ze(j){ne.equals(j)===!1&&(n.viewport(j.x,j.y,j.z,j.w),ne.copy(j))}function Ye(j,Ge){let Ie=c.get(Ge);Ie===void 0&&(Ie=new WeakMap,c.set(Ge,Ie));let qe=Ie.get(j);qe===void 0&&(qe=n.getUniformBlockIndex(Ge,j.name),Ie.set(j,qe))}function Ue(j,Ge){let qe=c.get(Ge).get(j);l.get(Ge)!==qe&&(n.uniformBlockBinding(Ge,qe,j.__bindingPointIndex),l.set(Ge,qe))}function rt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},z=null,H={},h={},f=new WeakMap,p=[],m=null,v=!1,g=null,u=null,x=null,b=null,w=null,_=null,M=null,I=new tt(0,0,0),P=0,y=!1,E=null,A=null,L=null,S=null,C=null,Y.set(0,0,n.canvas.width,n.canvas.height),ne.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:me,disable:Z,bindFramebuffer:ue,drawBuffers:Me,useProgram:Re,setBlending:ee,setMaterial:ve,setFlipSided:ge,setCullFace:Le,setLineWidth:B,setPolygonOffset:We,setScissorTest:Fe,activeTexture:Q,bindTexture:re,unbindTexture:D,compressedTexImage2D:R,compressedTexImage3D:q,texImage2D:lt,texImage3D:Ce,updateUBOMapping:Ye,uniformBlockBinding:Ue,texStorage2D:Ne,texStorage3D:Xe,texSubImage2D:oe,texSubImage3D:we,compressedTexSubImage2D:ce,compressedTexSubImage3D:Ve,scissor:Be,viewport:Ze,reset:rt}}function z2(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Oe,d=new WeakMap,h,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(D,R){return p?new OffscreenCanvas(D,R):wa("canvas")}function v(D,R,q){let oe=1,we=re(D);if((we.width>q||we.height>q)&&(oe=q/Math.max(we.width,we.height)),oe<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){let ce=Math.floor(oe*we.width),Ve=Math.floor(oe*we.height);h===void 0&&(h=m(ce,Ve));let Ne=R?m(ce,Ve):h;return Ne.width=ce,Ne.height=Ve,Ne.getContext("2d").drawImage(D,0,0,ce,Ve),ct("WebGLRenderer: Texture has been resized from ("+we.width+"x"+we.height+") to ("+ce+"x"+Ve+")."),Ne}else return"data"in D&&ct("WebGLRenderer: Image in DataTexture is too big ("+we.width+"x"+we.height+")."),D;return D}function g(D){return D.generateMipmaps}function u(D){n.generateMipmap(D)}function x(D){return D.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?n.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(D,R,q,oe,we=!1){if(D!==null){if(n[D]!==void 0)return n[D];ct("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let ce=R;if(R===n.RED&&(q===n.FLOAT&&(ce=n.R32F),q===n.HALF_FLOAT&&(ce=n.R16F),q===n.UNSIGNED_BYTE&&(ce=n.R8)),R===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(ce=n.R8UI),q===n.UNSIGNED_SHORT&&(ce=n.R16UI),q===n.UNSIGNED_INT&&(ce=n.R32UI),q===n.BYTE&&(ce=n.R8I),q===n.SHORT&&(ce=n.R16I),q===n.INT&&(ce=n.R32I)),R===n.RG&&(q===n.FLOAT&&(ce=n.RG32F),q===n.HALF_FLOAT&&(ce=n.RG16F),q===n.UNSIGNED_BYTE&&(ce=n.RG8)),R===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(ce=n.RG8UI),q===n.UNSIGNED_SHORT&&(ce=n.RG16UI),q===n.UNSIGNED_INT&&(ce=n.RG32UI),q===n.BYTE&&(ce=n.RG8I),q===n.SHORT&&(ce=n.RG16I),q===n.INT&&(ce=n.RG32I)),R===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(ce=n.RGB8UI),q===n.UNSIGNED_SHORT&&(ce=n.RGB16UI),q===n.UNSIGNED_INT&&(ce=n.RGB32UI),q===n.BYTE&&(ce=n.RGB8I),q===n.SHORT&&(ce=n.RGB16I),q===n.INT&&(ce=n.RGB32I)),R===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(ce=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(ce=n.RGBA16UI),q===n.UNSIGNED_INT&&(ce=n.RGBA32UI),q===n.BYTE&&(ce=n.RGBA8I),q===n.SHORT&&(ce=n.RGBA16I),q===n.INT&&(ce=n.RGBA32I)),R===n.RGB&&(q===n.UNSIGNED_INT_5_9_9_9_REV&&(ce=n.RGB9_E5),q===n.UNSIGNED_INT_10F_11F_11F_REV&&(ce=n.R11F_G11F_B10F)),R===n.RGBA){let Ve=we?_o:Tt.getTransfer(oe);q===n.FLOAT&&(ce=n.RGBA32F),q===n.HALF_FLOAT&&(ce=n.RGBA16F),q===n.UNSIGNED_BYTE&&(ce=Ve===Lt?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT_4_4_4_4&&(ce=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(ce=n.RGB5_A1)}return(ce===n.R16F||ce===n.R32F||ce===n.RG16F||ce===n.RG32F||ce===n.RGBA16F||ce===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ce}function w(D,R){let q;return D?R===null||R===Ui||R===Oa?q=n.DEPTH24_STENCIL8:R===Mi?q=n.DEPTH32F_STENCIL8:R===Fa&&(q=n.DEPTH24_STENCIL8,ct("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):R===null||R===Ui||R===Oa?q=n.DEPTH_COMPONENT24:R===Mi?q=n.DEPTH_COMPONENT32F:R===Fa&&(q=n.DEPTH_COMPONENT16),q}function _(D,R){return g(D)===!0||D.isFramebufferTexture&&D.minFilter!==Sn&&D.minFilter!==Qt?Math.log2(Math.max(R.width,R.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?R.mipmaps.length:1}function M(D){let R=D.target;R.removeEventListener("dispose",M),P(R),R.isVideoTexture&&d.delete(R)}function I(D){let R=D.target;R.removeEventListener("dispose",I),E(R)}function P(D){let R=i.get(D);if(R.__webglInit===void 0)return;let q=D.source,oe=f.get(q);if(oe){let we=oe[R.__cacheKey];we.usedTimes--,we.usedTimes===0&&y(D),Object.keys(oe).length===0&&f.delete(q)}i.remove(D)}function y(D){let R=i.get(D);n.deleteTexture(R.__webglTexture);let q=D.source,oe=f.get(q);delete oe[R.__cacheKey],a.memory.textures--}function E(D){let R=i.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),i.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let oe=0;oe<6;oe++){if(Array.isArray(R.__webglFramebuffer[oe]))for(let we=0;we<R.__webglFramebuffer[oe].length;we++)n.deleteFramebuffer(R.__webglFramebuffer[oe][we]);else n.deleteFramebuffer(R.__webglFramebuffer[oe]);R.__webglDepthbuffer&&n.deleteRenderbuffer(R.__webglDepthbuffer[oe])}else{if(Array.isArray(R.__webglFramebuffer))for(let oe=0;oe<R.__webglFramebuffer.length;oe++)n.deleteFramebuffer(R.__webglFramebuffer[oe]);else n.deleteFramebuffer(R.__webglFramebuffer);if(R.__webglDepthbuffer&&n.deleteRenderbuffer(R.__webglDepthbuffer),R.__webglMultisampledFramebuffer&&n.deleteFramebuffer(R.__webglMultisampledFramebuffer),R.__webglColorRenderbuffer)for(let oe=0;oe<R.__webglColorRenderbuffer.length;oe++)R.__webglColorRenderbuffer[oe]&&n.deleteRenderbuffer(R.__webglColorRenderbuffer[oe]);R.__webglDepthRenderbuffer&&n.deleteRenderbuffer(R.__webglDepthRenderbuffer)}let q=D.textures;for(let oe=0,we=q.length;oe<we;oe++){let ce=i.get(q[oe]);ce.__webglTexture&&(n.deleteTexture(ce.__webglTexture),a.memory.textures--),i.remove(q[oe])}i.remove(D)}let A=0;function L(){A=0}function S(){let D=A;return D>=s.maxTextures&&ct("WebGLTextures: Trying to use "+D+" texture units while this GPU supports only "+s.maxTextures),A+=1,D}function C(D){let R=[];return R.push(D.wrapS),R.push(D.wrapT),R.push(D.wrapR||0),R.push(D.magFilter),R.push(D.minFilter),R.push(D.anisotropy),R.push(D.internalFormat),R.push(D.format),R.push(D.type),R.push(D.generateMipmaps),R.push(D.premultiplyAlpha),R.push(D.flipY),R.push(D.unpackAlignment),R.push(D.colorSpace),R.join()}function k(D,R){let q=i.get(D);if(D.isVideoTexture&&Fe(D),D.isRenderTargetTexture===!1&&D.isExternalTexture!==!0&&D.version>0&&q.__version!==D.version){let oe=D.image;if(oe===null)ct("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)ct("WebGLRenderer: Texture marked for update but image is incomplete");else{X(q,D,R);return}}else D.isExternalTexture&&(q.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+R)}function N(D,R){let q=i.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&q.__version!==D.version){X(q,D,R);return}else D.isExternalTexture&&(q.__webglTexture=D.sourceTexture?D.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+R)}function O(D,R){let q=i.get(D);if(D.isRenderTargetTexture===!1&&D.version>0&&q.__version!==D.version){X(q,D,R);return}t.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+R)}function U(D,R){let q=i.get(D);if(D.isCubeDepthTexture!==!0&&D.version>0&&q.__version!==D.version){me(q,D,R);return}t.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+R)}let z={[vi]:n.REPEAT,[xi]:n.CLAMP_TO_EDGE,[ac]:n.MIRRORED_REPEAT},H={[Sn]:n.NEAREST,[Fm]:n.NEAREST_MIPMAP_NEAREST,[Qo]:n.NEAREST_MIPMAP_LINEAR,[Qt]:n.LINEAR,[qc]:n.LINEAR_MIPMAP_NEAREST,[ts]:n.LINEAR_MIPMAP_LINEAR},V={[Bm]:n.NEVER,[$m]:n.ALWAYS,[zm]:n.LESS,[Pd]:n.LEQUAL,[Hm]:n.EQUAL,[kd]:n.GEQUAL,[Vm]:n.GREATER,[Gm]:n.NOTEQUAL};function pe(D,R){if(R.type===Mi&&e.has("OES_texture_float_linear")===!1&&(R.magFilter===Qt||R.magFilter===qc||R.magFilter===Qo||R.magFilter===ts||R.minFilter===Qt||R.minFilter===qc||R.minFilter===Qo||R.minFilter===ts)&&ct("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(D,n.TEXTURE_WRAP_S,z[R.wrapS]),n.texParameteri(D,n.TEXTURE_WRAP_T,z[R.wrapT]),(D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY)&&n.texParameteri(D,n.TEXTURE_WRAP_R,z[R.wrapR]),n.texParameteri(D,n.TEXTURE_MAG_FILTER,H[R.magFilter]),n.texParameteri(D,n.TEXTURE_MIN_FILTER,H[R.minFilter]),R.compareFunction&&(n.texParameteri(D,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(D,n.TEXTURE_COMPARE_FUNC,V[R.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(R.magFilter===Sn||R.minFilter!==Qo&&R.minFilter!==ts||R.type===Mi&&e.has("OES_texture_float_linear")===!1)return;if(R.anisotropy>1||i.get(R).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");n.texParameterf(D,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,s.getMaxAnisotropy())),i.get(R).__currentAnisotropy=R.anisotropy}}}function Y(D,R){let q=!1;D.__webglInit===void 0&&(D.__webglInit=!0,R.addEventListener("dispose",M));let oe=R.source,we=f.get(oe);we===void 0&&(we={},f.set(oe,we));let ce=C(R);if(ce!==D.__cacheKey){we[ce]===void 0&&(we[ce]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,q=!0),we[ce].usedTimes++;let Ve=we[D.__cacheKey];Ve!==void 0&&(we[D.__cacheKey].usedTimes--,Ve.usedTimes===0&&y(R)),D.__cacheKey=ce,D.__webglTexture=we[ce].texture}return q}function ne(D,R,q){return Math.floor(Math.floor(D/q)/R)}function Te(D,R,q,oe){let ce=D.updateRanges;if(ce.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,R.width,R.height,q,oe,R.data);else{ce.sort((Ce,Be)=>Ce.start-Be.start);let Ve=0;for(let Ce=1;Ce<ce.length;Ce++){let Be=ce[Ve],Ze=ce[Ce],Ye=Be.start+Be.count,Ue=ne(Ze.start,R.width,4),rt=ne(Be.start,R.width,4);Ze.start<=Ye+1&&Ue===rt&&ne(Ze.start+Ze.count-1,R.width,4)===Ue?Be.count=Math.max(Be.count,Ze.start+Ze.count-Be.start):(++Ve,ce[Ve]=Ze)}ce.length=Ve+1;let Ne=n.getParameter(n.UNPACK_ROW_LENGTH),Xe=n.getParameter(n.UNPACK_SKIP_PIXELS),lt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,R.width);for(let Ce=0,Be=ce.length;Ce<Be;Ce++){let Ze=ce[Ce],Ye=Math.floor(Ze.start/4),Ue=Math.ceil(Ze.count/4),rt=Ye%R.width,j=Math.floor(Ye/R.width),Ge=Ue,Ie=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,rt),n.pixelStorei(n.UNPACK_SKIP_ROWS,j),t.texSubImage2D(n.TEXTURE_2D,0,rt,j,Ge,Ie,q,oe,R.data)}D.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,Ne),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Xe),n.pixelStorei(n.UNPACK_SKIP_ROWS,lt)}}function X(D,R,q){let oe=n.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(oe=n.TEXTURE_2D_ARRAY),R.isData3DTexture&&(oe=n.TEXTURE_3D);let we=Y(D,R),ce=R.source;t.bindTexture(oe,D.__webglTexture,n.TEXTURE0+q);let Ve=i.get(ce);if(ce.version!==Ve.__version||we===!0){t.activeTexture(n.TEXTURE0+q);let Ne=Tt.getPrimaries(Tt.workingColorSpace),Xe=R.colorSpace===Rs?null:Tt.getPrimaries(R.colorSpace),lt=R.colorSpace===Rs||Ne===Xe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,R.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,R.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,lt);let Ce=v(R.image,!1,s.maxTextureSize);Ce=Q(R,Ce);let Be=r.convert(R.format,R.colorSpace),Ze=r.convert(R.type),Ye=b(R.internalFormat,Be,Ze,R.colorSpace,R.isVideoTexture);pe(oe,R);let Ue,rt=R.mipmaps,j=R.isVideoTexture!==!0,Ge=Ve.__version===void 0||we===!0,Ie=ce.dataReady,qe=_(R,Ce);if(R.isDepthTexture)Ye=w(R.format===Qs,R.type),Ge&&(j?t.texStorage2D(n.TEXTURE_2D,1,Ye,Ce.width,Ce.height):t.texImage2D(n.TEXTURE_2D,0,Ye,Ce.width,Ce.height,0,Be,Ze,null));else if(R.isDataTexture)if(rt.length>0){j&&Ge&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,rt[0].width,rt[0].height);for(let xe=0,le=rt.length;xe<le;xe++)Ue=rt[xe],j?Ie&&t.texSubImage2D(n.TEXTURE_2D,xe,0,0,Ue.width,Ue.height,Be,Ze,Ue.data):t.texImage2D(n.TEXTURE_2D,xe,Ye,Ue.width,Ue.height,0,Be,Ze,Ue.data);R.generateMipmaps=!1}else j?(Ge&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,Ce.width,Ce.height),Ie&&Te(R,Ce,Be,Ze)):t.texImage2D(n.TEXTURE_2D,0,Ye,Ce.width,Ce.height,0,Be,Ze,Ce.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){j&&Ge&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ye,rt[0].width,rt[0].height,Ce.depth);for(let xe=0,le=rt.length;xe<le;xe++)if(Ue=rt[xe],R.format!==Si)if(Be!==null)if(j){if(Ie)if(R.layerUpdates.size>0){let Pe=jf(Ue.width,Ue.height,R.format,R.type);for(let it of R.layerUpdates){let vt=Ue.data.subarray(it*Pe/Ue.data.BYTES_PER_ELEMENT,(it+1)*Pe/Ue.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,xe,0,0,it,Ue.width,Ue.height,1,Be,vt)}R.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,xe,0,0,0,Ue.width,Ue.height,Ce.depth,Be,Ue.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,xe,Ye,Ue.width,Ue.height,Ce.depth,0,Ue.data,0,0);else ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else j?Ie&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,xe,0,0,0,Ue.width,Ue.height,Ce.depth,Be,Ze,Ue.data):t.texImage3D(n.TEXTURE_2D_ARRAY,xe,Ye,Ue.width,Ue.height,Ce.depth,0,Be,Ze,Ue.data)}else{j&&Ge&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,rt[0].width,rt[0].height);for(let xe=0,le=rt.length;xe<le;xe++)Ue=rt[xe],R.format!==Si?Be!==null?j?Ie&&t.compressedTexSubImage2D(n.TEXTURE_2D,xe,0,0,Ue.width,Ue.height,Be,Ue.data):t.compressedTexImage2D(n.TEXTURE_2D,xe,Ye,Ue.width,Ue.height,0,Ue.data):ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):j?Ie&&t.texSubImage2D(n.TEXTURE_2D,xe,0,0,Ue.width,Ue.height,Be,Ze,Ue.data):t.texImage2D(n.TEXTURE_2D,xe,Ye,Ue.width,Ue.height,0,Be,Ze,Ue.data)}else if(R.isDataArrayTexture)if(j){if(Ge&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ye,Ce.width,Ce.height,Ce.depth),Ie)if(R.layerUpdates.size>0){let xe=jf(Ce.width,Ce.height,R.format,R.type);for(let le of R.layerUpdates){let Pe=Ce.data.subarray(le*xe/Ce.data.BYTES_PER_ELEMENT,(le+1)*xe/Ce.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,le,Ce.width,Ce.height,1,Be,Ze,Pe)}R.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Ce.width,Ce.height,Ce.depth,Be,Ze,Ce.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ye,Ce.width,Ce.height,Ce.depth,0,Be,Ze,Ce.data);else if(R.isData3DTexture)j?(Ge&&t.texStorage3D(n.TEXTURE_3D,qe,Ye,Ce.width,Ce.height,Ce.depth),Ie&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Ce.width,Ce.height,Ce.depth,Be,Ze,Ce.data)):t.texImage3D(n.TEXTURE_3D,0,Ye,Ce.width,Ce.height,Ce.depth,0,Be,Ze,Ce.data);else if(R.isFramebufferTexture){if(Ge)if(j)t.texStorage2D(n.TEXTURE_2D,qe,Ye,Ce.width,Ce.height);else{let xe=Ce.width,le=Ce.height;for(let Pe=0;Pe<qe;Pe++)t.texImage2D(n.TEXTURE_2D,Pe,Ye,xe,le,0,Be,Ze,null),xe>>=1,le>>=1}}else if(rt.length>0){if(j&&Ge){let xe=re(rt[0]);t.texStorage2D(n.TEXTURE_2D,qe,Ye,xe.width,xe.height)}for(let xe=0,le=rt.length;xe<le;xe++)Ue=rt[xe],j?Ie&&t.texSubImage2D(n.TEXTURE_2D,xe,0,0,Be,Ze,Ue):t.texImage2D(n.TEXTURE_2D,xe,Ye,Be,Ze,Ue);R.generateMipmaps=!1}else if(j){if(Ge){let xe=re(Ce);t.texStorage2D(n.TEXTURE_2D,qe,Ye,xe.width,xe.height)}Ie&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Be,Ze,Ce)}else t.texImage2D(n.TEXTURE_2D,0,Ye,Be,Ze,Ce);g(R)&&u(oe),Ve.__version=ce.version,R.onUpdate&&R.onUpdate(R)}D.__version=R.version}function me(D,R,q){if(R.image.length!==6)return;let oe=Y(D,R),we=R.source;t.bindTexture(n.TEXTURE_CUBE_MAP,D.__webglTexture,n.TEXTURE0+q);let ce=i.get(we);if(we.version!==ce.__version||oe===!0){t.activeTexture(n.TEXTURE0+q);let Ve=Tt.getPrimaries(Tt.workingColorSpace),Ne=R.colorSpace===Rs?null:Tt.getPrimaries(R.colorSpace),Xe=R.colorSpace===Rs||Ve===Ne?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,R.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,R.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe);let lt=R.isCompressedTexture||R.image[0].isCompressedTexture,Ce=R.image[0]&&R.image[0].isDataTexture,Be=[];for(let le=0;le<6;le++)!lt&&!Ce?Be[le]=v(R.image[le],!0,s.maxCubemapSize):Be[le]=Ce?R.image[le].image:R.image[le],Be[le]=Q(R,Be[le]);let Ze=Be[0],Ye=r.convert(R.format,R.colorSpace),Ue=r.convert(R.type),rt=b(R.internalFormat,Ye,Ue,R.colorSpace),j=R.isVideoTexture!==!0,Ge=ce.__version===void 0||oe===!0,Ie=we.dataReady,qe=_(R,Ze);pe(n.TEXTURE_CUBE_MAP,R);let xe;if(lt){j&&Ge&&t.texStorage2D(n.TEXTURE_CUBE_MAP,qe,rt,Ze.width,Ze.height);for(let le=0;le<6;le++){xe=Be[le].mipmaps;for(let Pe=0;Pe<xe.length;Pe++){let it=xe[Pe];R.format!==Si?Ye!==null?j?Ie&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,0,0,it.width,it.height,Ye,it.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,rt,it.width,it.height,0,it.data):ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):j?Ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,0,0,it.width,it.height,Ye,Ue,it.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,rt,it.width,it.height,0,Ye,Ue,it.data)}}}else{if(xe=R.mipmaps,j&&Ge){xe.length>0&&qe++;let le=re(Be[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,qe,rt,le.width,le.height)}for(let le=0;le<6;le++)if(Ce){j?Ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,Be[le].width,Be[le].height,Ye,Ue,Be[le].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,rt,Be[le].width,Be[le].height,0,Ye,Ue,Be[le].data);for(let Pe=0;Pe<xe.length;Pe++){let vt=xe[Pe].image[le].image;j?Ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,0,0,vt.width,vt.height,Ye,Ue,vt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,rt,vt.width,vt.height,0,Ye,Ue,vt.data)}}else{j?Ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,Ye,Ue,Be[le]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,rt,Ye,Ue,Be[le]);for(let Pe=0;Pe<xe.length;Pe++){let it=xe[Pe];j?Ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,0,0,Ye,Ue,it.image[le]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,rt,Ye,Ue,it.image[le])}}}g(R)&&u(n.TEXTURE_CUBE_MAP),ce.__version=we.version,R.onUpdate&&R.onUpdate(R)}D.__version=R.version}function Z(D,R,q,oe,we,ce){let Ve=r.convert(q.format,q.colorSpace),Ne=r.convert(q.type),Xe=b(q.internalFormat,Ve,Ne,q.colorSpace),lt=i.get(R),Ce=i.get(q);if(Ce.__renderTarget=R,!lt.__hasExternalTextures){let Be=Math.max(1,R.width>>ce),Ze=Math.max(1,R.height>>ce);we===n.TEXTURE_3D||we===n.TEXTURE_2D_ARRAY?t.texImage3D(we,ce,Xe,Be,Ze,R.depth,0,Ve,Ne,null):t.texImage2D(we,ce,Xe,Be,Ze,0,Ve,Ne,null)}t.bindFramebuffer(n.FRAMEBUFFER,D),We(R)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,oe,we,Ce.__webglTexture,0,B(R)):(we===n.TEXTURE_2D||we>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&we<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,oe,we,Ce.__webglTexture,ce),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ue(D,R,q){if(n.bindRenderbuffer(n.RENDERBUFFER,D),R.depthBuffer){let oe=R.depthTexture,we=oe&&oe.isDepthTexture?oe.type:null,ce=w(R.stencilBuffer,we),Ve=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;We(R)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,B(R),ce,R.width,R.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,B(R),ce,R.width,R.height):n.renderbufferStorage(n.RENDERBUFFER,ce,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ve,n.RENDERBUFFER,D)}else{let oe=R.textures;for(let we=0;we<oe.length;we++){let ce=oe[we],Ve=r.convert(ce.format,ce.colorSpace),Ne=r.convert(ce.type),Xe=b(ce.internalFormat,Ve,Ne,ce.colorSpace);We(R)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,B(R),Xe,R.width,R.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,B(R),Xe,R.width,R.height):n.renderbufferStorage(n.RENDERBUFFER,Xe,R.width,R.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Me(D,R,q){let oe=R.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,D),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let we=i.get(R.depthTexture);if(we.__renderTarget=R,(!we.__webglTexture||R.depthTexture.image.width!==R.width||R.depthTexture.image.height!==R.height)&&(R.depthTexture.image.width=R.width,R.depthTexture.image.height=R.height,R.depthTexture.needsUpdate=!0),oe){if(we.__webglInit===void 0&&(we.__webglInit=!0,R.depthTexture.addEventListener("dispose",M)),we.__webglTexture===void 0){we.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,we.__webglTexture),pe(n.TEXTURE_CUBE_MAP,R.depthTexture);let lt=r.convert(R.depthTexture.format),Ce=r.convert(R.depthTexture.type),Be;R.depthTexture.format===Yi?Be=n.DEPTH_COMPONENT24:R.depthTexture.format===Qs&&(Be=n.DEPTH24_STENCIL8);for(let Ze=0;Ze<6;Ze++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ze,0,Be,R.width,R.height,0,lt,Ce,null)}}else k(R.depthTexture,0);let ce=we.__webglTexture,Ve=B(R),Ne=oe?n.TEXTURE_CUBE_MAP_POSITIVE_X+q:n.TEXTURE_2D,Xe=R.depthTexture.format===Qs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(R.depthTexture.format===Yi)We(R)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Xe,Ne,ce,0,Ve):n.framebufferTexture2D(n.FRAMEBUFFER,Xe,Ne,ce,0);else if(R.depthTexture.format===Qs)We(R)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Xe,Ne,ce,0,Ve):n.framebufferTexture2D(n.FRAMEBUFFER,Xe,Ne,ce,0);else throw new Error("Unknown depthTexture format")}function Re(D){let R=i.get(D),q=D.isWebGLCubeRenderTarget===!0;if(R.__boundDepthTexture!==D.depthTexture){let oe=D.depthTexture;if(R.__depthDisposeCallback&&R.__depthDisposeCallback(),oe){let we=()=>{delete R.__boundDepthTexture,delete R.__depthDisposeCallback,oe.removeEventListener("dispose",we)};oe.addEventListener("dispose",we),R.__depthDisposeCallback=we}R.__boundDepthTexture=oe}if(D.depthTexture&&!R.__autoAllocateDepthBuffer)if(q)for(let oe=0;oe<6;oe++)Me(R.__webglFramebuffer[oe],D,oe);else{let oe=D.texture.mipmaps;oe&&oe.length>0?Me(R.__webglFramebuffer[0],D,0):Me(R.__webglFramebuffer,D,0)}else if(q){R.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer[oe]),R.__webglDepthbuffer[oe]===void 0)R.__webglDepthbuffer[oe]=n.createRenderbuffer(),ue(R.__webglDepthbuffer[oe],D,!1);else{let we=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ce=R.__webglDepthbuffer[oe];n.bindRenderbuffer(n.RENDERBUFFER,ce),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,ce)}}else{let oe=D.texture.mipmaps;if(oe&&oe.length>0?t.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer===void 0)R.__webglDepthbuffer=n.createRenderbuffer(),ue(R.__webglDepthbuffer,D,!1);else{let we=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ce=R.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ce),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,ce)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function be(D,R,q){let oe=i.get(D);R!==void 0&&Z(oe.__webglFramebuffer,D,D.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&Re(D)}function Ae(D){let R=D.texture,q=i.get(D),oe=i.get(R);D.addEventListener("dispose",I);let we=D.textures,ce=D.isWebGLCubeRenderTarget===!0,Ve=we.length>1;if(Ve||(oe.__webglTexture===void 0&&(oe.__webglTexture=n.createTexture()),oe.__version=R.version,a.memory.textures++),ce){q.__webglFramebuffer=[];for(let Ne=0;Ne<6;Ne++)if(R.mipmaps&&R.mipmaps.length>0){q.__webglFramebuffer[Ne]=[];for(let Xe=0;Xe<R.mipmaps.length;Xe++)q.__webglFramebuffer[Ne][Xe]=n.createFramebuffer()}else q.__webglFramebuffer[Ne]=n.createFramebuffer()}else{if(R.mipmaps&&R.mipmaps.length>0){q.__webglFramebuffer=[];for(let Ne=0;Ne<R.mipmaps.length;Ne++)q.__webglFramebuffer[Ne]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(Ve)for(let Ne=0,Xe=we.length;Ne<Xe;Ne++){let lt=i.get(we[Ne]);lt.__webglTexture===void 0&&(lt.__webglTexture=n.createTexture(),a.memory.textures++)}if(D.samples>0&&We(D)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let Ne=0;Ne<we.length;Ne++){let Xe=we[Ne];q.__webglColorRenderbuffer[Ne]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[Ne]);let lt=r.convert(Xe.format,Xe.colorSpace),Ce=r.convert(Xe.type),Be=b(Xe.internalFormat,lt,Ce,Xe.colorSpace,D.isXRRenderTarget===!0),Ze=B(D);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ze,Be,D.width,D.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ne,n.RENDERBUFFER,q.__webglColorRenderbuffer[Ne])}n.bindRenderbuffer(n.RENDERBUFFER,null),D.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),ue(q.__webglDepthRenderbuffer,D,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ce){t.bindTexture(n.TEXTURE_CUBE_MAP,oe.__webglTexture),pe(n.TEXTURE_CUBE_MAP,R);for(let Ne=0;Ne<6;Ne++)if(R.mipmaps&&R.mipmaps.length>0)for(let Xe=0;Xe<R.mipmaps.length;Xe++)Z(q.__webglFramebuffer[Ne][Xe],D,R,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,Xe);else Z(q.__webglFramebuffer[Ne],D,R,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0);g(R)&&u(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ve){for(let Ne=0,Xe=we.length;Ne<Xe;Ne++){let lt=we[Ne],Ce=i.get(lt),Be=n.TEXTURE_2D;(D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(Be=D.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Be,Ce.__webglTexture),pe(Be,lt),Z(q.__webglFramebuffer,D,lt,n.COLOR_ATTACHMENT0+Ne,Be,0),g(lt)&&u(Be)}t.unbindTexture()}else{let Ne=n.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(Ne=D.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Ne,oe.__webglTexture),pe(Ne,R),R.mipmaps&&R.mipmaps.length>0)for(let Xe=0;Xe<R.mipmaps.length;Xe++)Z(q.__webglFramebuffer[Xe],D,R,n.COLOR_ATTACHMENT0,Ne,Xe);else Z(q.__webglFramebuffer,D,R,n.COLOR_ATTACHMENT0,Ne,0);g(R)&&u(Ne),t.unbindTexture()}D.depthBuffer&&Re(D)}function ee(D){let R=D.textures;for(let q=0,oe=R.length;q<oe;q++){let we=R[q];if(g(we)){let ce=x(D),Ve=i.get(we).__webglTexture;t.bindTexture(ce,Ve),u(ce),t.unbindTexture()}}}let ve=[],ge=[];function Le(D){if(D.samples>0){if(We(D)===!1){let R=D.textures,q=D.width,oe=D.height,we=n.COLOR_BUFFER_BIT,ce=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ve=i.get(D),Ne=R.length>1;if(Ne)for(let lt=0;lt<R.length;lt++)t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ve.__webglMultisampledFramebuffer);let Xe=D.texture.mipmaps;Xe&&Xe.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer);for(let lt=0;lt<R.length;lt++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(we|=n.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(we|=n.STENCIL_BUFFER_BIT)),Ne){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ve.__webglColorRenderbuffer[lt]);let Ce=i.get(R[lt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ce,0)}n.blitFramebuffer(0,0,q,oe,0,0,q,oe,we,n.NEAREST),l===!0&&(ve.length=0,ge.length=0,ve.push(n.COLOR_ATTACHMENT0+lt),D.depthBuffer&&D.resolveDepthBuffer===!1&&(ve.push(ce),ge.push(ce),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ge)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ve))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Ne)for(let lt=0;lt<R.length;lt++){t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,Ve.__webglColorRenderbuffer[lt]);let Ce=i.get(R[lt]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,Ce,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ve.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.resolveDepthBuffer===!1&&l){let R=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[R])}}}function B(D){return Math.min(s.maxSamples,D.samples)}function We(D){let R=i.get(D);return D.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function Fe(D){let R=a.render.frame;d.get(D)!==R&&(d.set(D,R),D.update())}function Q(D,R){let q=D.colorSpace,oe=D.format,we=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||q!==Cr&&q!==Rs&&(Tt.getTransfer(q)===Lt?(oe!==Si||we!==jn)&&ct("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):dt("WebGLTextures: Unsupported texture color space:",q)),R}function re(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(c.width=D.naturalWidth||D.width,c.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(c.width=D.displayWidth,c.height=D.displayHeight):(c.width=D.width,c.height=D.height),c}this.allocateTextureUnit=S,this.resetTextureUnits=L,this.setTexture2D=k,this.setTexture2DArray=N,this.setTexture3D=O,this.setTextureCube=U,this.rebindTextures=be,this.setupRenderTarget=Ae,this.updateRenderTargetMipmap=ee,this.updateMultisampleRenderTarget=Le,this.setupDepthRenderbuffer=Re,this.setupFrameBufferTexture=Z,this.useMultisampledRTT=We,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function H2(n,e){function t(i,s=Rs){let r,a=Tt.getTransfer(s);if(i===jn)return n.UNSIGNED_BYTE;if(i===Yc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===jc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ff)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Of)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Df)return n.BYTE;if(i===Nf)return n.SHORT;if(i===Fa)return n.UNSIGNED_SHORT;if(i===Xc)return n.INT;if(i===Ui)return n.UNSIGNED_INT;if(i===Mi)return n.FLOAT;if(i===ns)return n.HALF_FLOAT;if(i===Uf)return n.ALPHA;if(i===Bf)return n.RGB;if(i===Si)return n.RGBA;if(i===Yi)return n.DEPTH_COMPONENT;if(i===Qs)return n.DEPTH_STENCIL;if(i===er)return n.RED;if(i===Zc)return n.RED_INTEGER;if(i===Fr)return n.RG;if(i===Jc)return n.RG_INTEGER;if(i===Kc)return n.RGBA_INTEGER;if(i===el||i===tl||i===nl||i===il)if(a===Lt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===el)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===tl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===nl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===il)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===el)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===tl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===nl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===il)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Qc||i===ed||i===td||i===nd)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Qc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ed)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===td)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===nd)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===id||i===sd||i===rd||i===ad||i===od||i===ld||i===cd)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===id||i===sd)return a===Lt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===rd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ad)return r.COMPRESSED_R11_EAC;if(i===od)return r.COMPRESSED_SIGNED_R11_EAC;if(i===ld)return r.COMPRESSED_RG11_EAC;if(i===cd)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===dd||i===hd||i===fd||i===pd||i===ud||i===md||i===gd||i===xd||i===vd||i===bd||i===yd||i===wd||i===_d||i===Md)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===dd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===hd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===fd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===pd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ud)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===md)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===gd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===xd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===vd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===bd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===yd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===wd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===_d)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Md)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Sd||i===Ed||i===Td)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Sd)return a===Lt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ed)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Td)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ad||i===Rd||i===Cd||i===Id)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ad)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Rd)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Cd)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Id)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Oa?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var V2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,G2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,cp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Fo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new en({vertexShader:V2,fragmentShader:G2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ft(new ri(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},dp=class extends Ts{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,h=null,f=null,p=null,m=null,v=typeof XRWebGLBinding<"u",g=new cp,u={},x=t.getContextAttributes(),b=null,w=null,_=[],M=[],I=new Oe,P=null,y=new Yt;y.viewport=new Kt;let E=new Yt;E.viewport=new Kt;let A=[y,E],L=new Lc,S=null,C=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let me=_[X];return me===void 0&&(me=new Aa,_[X]=me),me.getTargetRaySpace()},this.getControllerGrip=function(X){let me=_[X];return me===void 0&&(me=new Aa,_[X]=me),me.getGripSpace()},this.getHand=function(X){let me=_[X];return me===void 0&&(me=new Aa,_[X]=me),me.getHandSpace()};function k(X){let me=M.indexOf(X.inputSource);if(me===-1)return;let Z=_[me];Z!==void 0&&(Z.update(X.inputSource,X.frame,c||a),Z.dispatchEvent({type:X.type,data:X.inputSource}))}function N(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",N),s.removeEventListener("inputsourceschange",O);for(let X=0;X<_.length;X++){let me=M[X];me!==null&&(M[X]=null,_[X].disconnect(me))}S=null,C=null,g.reset();for(let X in u)delete u[X];e.setRenderTarget(b),p=null,f=null,h=null,s=null,w=null,Te.stop(),i.isPresenting=!1,e.setPixelRatio(P),e.setSize(I.width,I.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,i.isPresenting===!0&&ct("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,i.isPresenting===!0&&ct("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",N),s.addEventListener("inputsourceschange",O),x.xrCompatible!==!0&&await t.makeXRCompatible(),P=e.getPixelRatio(),e.getSize(I),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Z=null,ue=null,Me=null;x.depth&&(Me=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=x.stencil?Qs:Yi,ue=x.stencil?Oa:Ui);let Re={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Re),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),w=new ti(f.textureWidth,f.textureHeight,{format:Si,type:jn,depthTexture:new qs(f.textureWidth,f.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Z={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Z),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new ti(p.framebufferWidth,p.framebufferHeight,{format:Si,type:jn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Te.setContext(s),Te.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function O(X){for(let me=0;me<X.removed.length;me++){let Z=X.removed[me],ue=M.indexOf(Z);ue>=0&&(M[ue]=null,_[ue].disconnect(Z))}for(let me=0;me<X.added.length;me++){let Z=X.added[me],ue=M.indexOf(Z);if(ue===-1){for(let Re=0;Re<_.length;Re++)if(Re>=M.length){M.push(Z),ue=Re;break}else if(M[Re]===null){M[Re]=Z,ue=Re;break}if(ue===-1)break}let Me=_[ue];Me&&Me.connect(Z)}}let U=new $,z=new $;function H(X,me,Z){U.setFromMatrixPosition(me.matrixWorld),z.setFromMatrixPosition(Z.matrixWorld);let ue=U.distanceTo(z),Me=me.projectionMatrix.elements,Re=Z.projectionMatrix.elements,be=Me[14]/(Me[10]-1),Ae=Me[14]/(Me[10]+1),ee=(Me[9]+1)/Me[5],ve=(Me[9]-1)/Me[5],ge=(Me[8]-1)/Me[0],Le=(Re[8]+1)/Re[0],B=be*ge,We=be*Le,Fe=ue/(-ge+Le),Q=Fe*-ge;if(me.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Q),X.translateZ(Fe),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Me[10]===-1)X.projectionMatrix.copy(me.projectionMatrix),X.projectionMatrixInverse.copy(me.projectionMatrixInverse);else{let re=be+Fe,D=Ae+Fe,R=B-Q,q=We+(ue-Q),oe=ee*Ae/D*re,we=ve*Ae/D*re;X.projectionMatrix.makePerspective(R,q,oe,we,re,D),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function V(X,me){me===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(me.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;let me=X.near,Z=X.far;g.texture!==null&&(g.depthNear>0&&(me=g.depthNear),g.depthFar>0&&(Z=g.depthFar)),L.near=E.near=y.near=me,L.far=E.far=y.far=Z,(S!==L.near||C!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),S=L.near,C=L.far),L.layers.mask=X.layers.mask|6,y.layers.mask=L.layers.mask&3,E.layers.mask=L.layers.mask&5;let ue=X.parent,Me=L.cameras;V(L,ue);for(let Re=0;Re<Me.length;Re++)V(Me[Re],ue);Me.length===2?H(L,y,E):L.projectionMatrix.copy(y.projectionMatrix),pe(X,L,ue)};function pe(X,me,Z){Z===null?X.matrix.copy(me.matrixWorld):(X.matrix.copy(Z.matrixWorld),X.matrix.invert(),X.matrix.multiply(me.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(me.projectionMatrix),X.projectionMatrixInverse.copy(me.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Sa*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(X){l=X,f!==null&&(f.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(L)},this.getCameraTexture=function(X){return u[X]};let Y=null;function ne(X,me){if(d=me.getViewerPose(c||a),m=me,d!==null){let Z=d.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let ue=!1;Z.length!==L.cameras.length&&(L.cameras.length=0,ue=!0);for(let Ae=0;Ae<Z.length;Ae++){let ee=Z[Ae],ve=null;if(p!==null)ve=p.getViewport(ee);else{let Le=h.getViewSubImage(f,ee);ve=Le.viewport,Ae===0&&(e.setRenderTargetTextures(w,Le.colorTexture,Le.depthStencilTexture),e.setRenderTarget(w))}let ge=A[Ae];ge===void 0&&(ge=new Yt,ge.layers.enable(Ae),ge.viewport=new Kt,A[Ae]=ge),ge.matrix.fromArray(ee.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(ee.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(ve.x,ve.y,ve.width,ve.height),Ae===0&&(L.matrix.copy(ge.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),ue===!0&&L.cameras.push(ge)}let Me=s.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){h=i.getBinding();let Ae=h.getDepthInformation(Z[0]);Ae&&Ae.isValid&&Ae.texture&&g.init(Ae,s.renderState)}if(Me&&Me.includes("camera-access")&&v){e.state.unbindTexture(),h=i.getBinding();for(let Ae=0;Ae<Z.length;Ae++){let ee=Z[Ae].camera;if(ee){let ve=u[ee];ve||(ve=new Fo,u[ee]=ve);let ge=h.getCameraImage(ee);ve.sourceTexture=ge}}}}for(let Z=0;Z<_.length;Z++){let ue=M[Z],Me=_[Z];ue!==null&&Me!==void 0&&Me.update(ue,me,c||a)}Y&&Y(X,me),me.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:me}),m=null}let Te=new _0;Te.setAnimationLoop(ne),this.setAnimationLoop=function(X){Y=X},this.dispose=function(){}}},zr=new ni,$2=new Et;function W2(n,e){function t(g,u){g.matrixAutoUpdate===!0&&g.updateMatrix(),u.value.copy(g.matrix)}function i(g,u){u.color.getRGB(g.fogColor.value,Wf(n)),u.isFog?(g.fogNear.value=u.near,g.fogFar.value=u.far):u.isFogExp2&&(g.fogDensity.value=u.density)}function s(g,u,x,b,w){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(g,u):u.isMeshToonMaterial?(r(g,u),h(g,u)):u.isMeshPhongMaterial?(r(g,u),d(g,u)):u.isMeshStandardMaterial?(r(g,u),f(g,u),u.isMeshPhysicalMaterial&&p(g,u,w)):u.isMeshMatcapMaterial?(r(g,u),m(g,u)):u.isMeshDepthMaterial?r(g,u):u.isMeshDistanceMaterial?(r(g,u),v(g,u)):u.isMeshNormalMaterial?r(g,u):u.isLineBasicMaterial?(a(g,u),u.isLineDashedMaterial&&o(g,u)):u.isPointsMaterial?l(g,u,x,b):u.isSpriteMaterial?c(g,u):u.isShadowMaterial?(g.color.value.copy(u.color),g.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(g,u){g.opacity.value=u.opacity,u.color&&g.diffuse.value.copy(u.color),u.emissive&&g.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.bumpMap&&(g.bumpMap.value=u.bumpMap,t(u.bumpMap,g.bumpMapTransform),g.bumpScale.value=u.bumpScale,u.side===Pn&&(g.bumpScale.value*=-1)),u.normalMap&&(g.normalMap.value=u.normalMap,t(u.normalMap,g.normalMapTransform),g.normalScale.value.copy(u.normalScale),u.side===Pn&&g.normalScale.value.negate()),u.displacementMap&&(g.displacementMap.value=u.displacementMap,t(u.displacementMap,g.displacementMapTransform),g.displacementScale.value=u.displacementScale,g.displacementBias.value=u.displacementBias),u.emissiveMap&&(g.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,g.emissiveMapTransform)),u.specularMap&&(g.specularMap.value=u.specularMap,t(u.specularMap,g.specularMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest);let x=e.get(u),b=x.envMap,w=x.envMapRotation;b&&(g.envMap.value=b,zr.copy(w),zr.x*=-1,zr.y*=-1,zr.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(zr.y*=-1,zr.z*=-1),g.envMapRotation.value.setFromMatrix4($2.makeRotationFromEuler(zr)),g.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=u.reflectivity,g.ior.value=u.ior,g.refractionRatio.value=u.refractionRatio),u.lightMap&&(g.lightMap.value=u.lightMap,g.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,g.lightMapTransform)),u.aoMap&&(g.aoMap.value=u.aoMap,g.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,g.aoMapTransform))}function a(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform))}function o(g,u){g.dashSize.value=u.dashSize,g.totalSize.value=u.dashSize+u.gapSize,g.scale.value=u.scale}function l(g,u,x,b){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.size.value=u.size*x,g.scale.value=b*.5,u.map&&(g.map.value=u.map,t(u.map,g.uvTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function c(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.rotation.value=u.rotation,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function d(g,u){g.specular.value.copy(u.specular),g.shininess.value=Math.max(u.shininess,1e-4)}function h(g,u){u.gradientMap&&(g.gradientMap.value=u.gradientMap)}function f(g,u){g.metalness.value=u.metalness,u.metalnessMap&&(g.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,g.metalnessMapTransform)),g.roughness.value=u.roughness,u.roughnessMap&&(g.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,g.roughnessMapTransform)),u.envMap&&(g.envMapIntensity.value=u.envMapIntensity)}function p(g,u,x){g.ior.value=u.ior,u.sheen>0&&(g.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),g.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(g.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,g.sheenColorMapTransform)),u.sheenRoughnessMap&&(g.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,g.sheenRoughnessMapTransform))),u.clearcoat>0&&(g.clearcoat.value=u.clearcoat,g.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(g.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,g.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(g.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Pn&&g.clearcoatNormalScale.value.negate())),u.dispersion>0&&(g.dispersion.value=u.dispersion),u.iridescence>0&&(g.iridescence.value=u.iridescence,g.iridescenceIOR.value=u.iridescenceIOR,g.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(g.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,g.iridescenceMapTransform)),u.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),u.transmission>0&&(g.transmission.value=u.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),u.transmissionMap&&(g.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,g.transmissionMapTransform)),g.thickness.value=u.thickness,u.thicknessMap&&(g.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=u.attenuationDistance,g.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(g.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(g.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=u.specularIntensity,g.specularColor.value.copy(u.specularColor),u.specularColorMap&&(g.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,g.specularColorMapTransform)),u.specularIntensityMap&&(g.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,u){u.matcap&&(g.matcap.value=u.matcap)}function v(g,u){let x=e.get(u).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function q2(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,b){let w=b.program;i.uniformBlockBinding(x,w)}function c(x,b){let w=s[x.id];w===void 0&&(m(x),w=d(x),s[x.id]=w,x.addEventListener("dispose",g));let _=b.program;i.updateUBOMapping(x,_);let M=e.render.frame;r[x.id]!==M&&(f(x),r[x.id]=M)}function d(x){let b=h();x.__bindingPointIndex=b;let w=n.createBuffer(),_=x.__size,M=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,w),n.bufferData(n.UNIFORM_BUFFER,_,M),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,w),w}function h(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return dt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(x){let b=s[x.id],w=x.uniforms,_=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let M=0,I=w.length;M<I;M++){let P=Array.isArray(w[M])?w[M]:[w[M]];for(let y=0,E=P.length;y<E;y++){let A=P[y];if(p(A,M,y,_)===!0){let L=A.__offset,S=Array.isArray(A.value)?A.value:[A.value],C=0;for(let k=0;k<S.length;k++){let N=S[k],O=v(N);typeof N=="number"||typeof N=="boolean"?(A.__data[0]=N,n.bufferSubData(n.UNIFORM_BUFFER,L+C,A.__data)):N.isMatrix3?(A.__data[0]=N.elements[0],A.__data[1]=N.elements[1],A.__data[2]=N.elements[2],A.__data[3]=0,A.__data[4]=N.elements[3],A.__data[5]=N.elements[4],A.__data[6]=N.elements[5],A.__data[7]=0,A.__data[8]=N.elements[6],A.__data[9]=N.elements[7],A.__data[10]=N.elements[8],A.__data[11]=0):(N.toArray(A.__data,C),C+=O.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,L,A.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(x,b,w,_){let M=x.value,I=b+"_"+w;if(_[I]===void 0)return typeof M=="number"||typeof M=="boolean"?_[I]=M:_[I]=M.clone(),!0;{let P=_[I];if(typeof M=="number"||typeof M=="boolean"){if(P!==M)return _[I]=M,!0}else if(P.equals(M)===!1)return P.copy(M),!0}return!1}function m(x){let b=x.uniforms,w=0,_=16;for(let I=0,P=b.length;I<P;I++){let y=Array.isArray(b[I])?b[I]:[b[I]];for(let E=0,A=y.length;E<A;E++){let L=y[E],S=Array.isArray(L.value)?L.value:[L.value];for(let C=0,k=S.length;C<k;C++){let N=S[C],O=v(N),U=w%_,z=U%O.boundary,H=U+z;w+=z,H!==0&&_-H<O.storage&&(w+=_-H),L.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=w,w+=O.storage}}}let M=w%_;return M>0&&(w+=_-M),x.__size=w,x.__cache={},this}function v(x){let b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=48,b.storage=48):x.isMatrix4?(b.boundary=64,b.storage=64):x.isTexture?ct("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ct("WebGLRenderer: Unsupported uniform value type.",x),b}function g(x){let b=x.target;b.removeEventListener("dispose",g);let w=a.indexOf(b.__bindingPointIndex);a.splice(w,1),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function u(){for(let x in s)n.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var X2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),is=null;function Y2(){return is===null&&(is=new Ji(X2,16,16,Fr,ns),is.name="DFG_LUT",is.minFilter=Qt,is.magFilter=Qt,is.wrapS=xi,is.wrapT=xi,is.generateMipmaps=!1,is.needsUpdate=!0),is}var rs=class{constructor(e={}){let{canvas:t=Wm(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:p=jn}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let v=p,g=new Set([Kc,Jc,Zc]),u=new Set([jn,Ui,Fa,Oa,Yc,jc]),x=new Uint32Array(4),b=new Int32Array(4),w=null,_=null,M=[],I=[],P=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Fi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,E=!1;this._outputColorSpace=zt;let A=0,L=0,S=null,C=-1,k=null,N=new Kt,O=new Kt,U=null,z=new tt(0),H=0,V=t.width,pe=t.height,Y=1,ne=null,Te=null,X=new Kt(0,0,V,pe),me=new Kt(0,0,V,pe),Z=!1,ue=new Ra,Me=!1,Re=!1,be=new Et,Ae=new $,ee=new Kt,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ge=!1;function Le(){return S===null?Y:1}let B=i;function We(F,J){return t.getContext(F,J)}try{let F={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",it,!1),t.addEventListener("webglcontextrestored",vt,!1),t.addEventListener("webglcontextcreationerror",pt,!1),B===null){let J="webgl2";if(B=We(J,F),B===null)throw We(J)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(F){throw dt("WebGLRenderer: "+F.message),F}let Fe,Q,re,D,R,q,oe,we,ce,Ve,Ne,Xe,lt,Ce,Be,Ze,Ye,Ue,rt,j,Ge,Ie,qe,xe;function le(){Fe=new tw(B),Fe.init(),Ie=new H2(B,Fe),Q=new qy(B,Fe,e,Ie),re=new B2(B,Fe),Q.reversedDepthBuffer&&f&&re.buffers.depth.setReversed(!0),D=new sw(B),R=new S2,q=new z2(B,Fe,re,R,Q,Ie,D),oe=new Yy(y),we=new ew(y),ce=new lv(B),qe=new $y(B,ce),Ve=new nw(B,ce,D,qe),Ne=new aw(B,Ve,ce,D),rt=new rw(B,Q,q),Ze=new Xy(R),Xe=new M2(y,oe,we,Fe,Q,qe,Ze),lt=new W2(y,R),Ce=new T2,Be=new k2(Fe),Ue=new Gy(y,oe,we,re,Ne,m,l),Ye=new O2(y,Ne,Q),xe=new q2(B,D,Q,re),j=new Wy(B,Fe,D),Ge=new iw(B,Fe,D),D.programs=Xe.programs,y.capabilities=Q,y.extensions=Fe,y.properties=R,y.renderLists=Ce,y.shadowMap=Ye,y.state=re,y.info=D}le(),v!==jn&&(P=new lw(v,t.width,t.height,s,r));let Pe=new dp(y,B);this.xr=Pe,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let F=Fe.get("WEBGL_lose_context");F&&F.loseContext()},this.forceContextRestore=function(){let F=Fe.get("WEBGL_lose_context");F&&F.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(F){F!==void 0&&(Y=F,this.setSize(V,pe,!1))},this.getSize=function(F){return F.set(V,pe)},this.setSize=function(F,J,fe=!0){if(Pe.isPresenting){ct("WebGLRenderer: Can't change size while VR device is presenting.");return}V=F,pe=J,t.width=Math.floor(F*Y),t.height=Math.floor(J*Y),fe===!0&&(t.style.width=F+"px",t.style.height=J+"px"),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,F,J)},this.getDrawingBufferSize=function(F){return F.set(V*Y,pe*Y).floor()},this.setDrawingBufferSize=function(F,J,fe){V=F,pe=J,Y=fe,t.width=Math.floor(F*fe),t.height=Math.floor(J*fe),this.setViewport(0,0,F,J)},this.setEffects=function(F){if(v===jn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(F){for(let J=0;J<F.length;J++)if(F[J].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(F||[])},this.getCurrentViewport=function(F){return F.copy(N)},this.getViewport=function(F){return F.copy(X)},this.setViewport=function(F,J,fe,de){F.isVector4?X.set(F.x,F.y,F.z,F.w):X.set(F,J,fe,de),re.viewport(N.copy(X).multiplyScalar(Y).round())},this.getScissor=function(F){return F.copy(me)},this.setScissor=function(F,J,fe,de){F.isVector4?me.set(F.x,F.y,F.z,F.w):me.set(F,J,fe,de),re.scissor(O.copy(me).multiplyScalar(Y).round())},this.getScissorTest=function(){return Z},this.setScissorTest=function(F){re.setScissorTest(Z=F)},this.setOpaqueSort=function(F){ne=F},this.setTransparentSort=function(F){Te=F},this.getClearColor=function(F){return F.copy(Ue.getClearColor())},this.setClearColor=function(){Ue.setClearColor(...arguments)},this.getClearAlpha=function(){return Ue.getClearAlpha()},this.setClearAlpha=function(){Ue.setClearAlpha(...arguments)},this.clear=function(F=!0,J=!0,fe=!0){let de=0;if(F){let se=!1;if(S!==null){let He=S.texture.format;se=g.has(He)}if(se){let He=S.texture.type,G=u.has(He),W=Ue.getClearColor(),te=Ue.getClearAlpha(),ae=W.r,ye=W.g,ke=W.b;G?(x[0]=ae,x[1]=ye,x[2]=ke,x[3]=te,B.clearBufferuiv(B.COLOR,0,x)):(b[0]=ae,b[1]=ye,b[2]=ke,b[3]=te,B.clearBufferiv(B.COLOR,0,b))}else de|=B.COLOR_BUFFER_BIT}J&&(de|=B.DEPTH_BUFFER_BIT),fe&&(de|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(de)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",it,!1),t.removeEventListener("webglcontextrestored",vt,!1),t.removeEventListener("webglcontextcreationerror",pt,!1),Ue.dispose(),Ce.dispose(),Be.dispose(),R.dispose(),oe.dispose(),we.dispose(),Ne.dispose(),qe.dispose(),xe.dispose(),Xe.dispose(),Pe.dispose(),Pe.removeEventListener("sessionstart",Ci),Pe.removeEventListener("sessionend",gr),pi.stop()};function it(F){F.preventDefault(),Gf("WebGLRenderer: Context Lost."),E=!0}function vt(){Gf("WebGLRenderer: Context Restored."),E=!1;let F=D.autoReset,J=Ye.enabled,fe=Ye.autoUpdate,de=Ye.needsUpdate,se=Ye.type;le(),D.autoReset=F,Ye.enabled=J,Ye.autoUpdate=fe,Ye.needsUpdate=de,Ye.type=se}function pt(F){dt("WebGLRenderer: A WebGL context could not be created. Reason: ",F.statusMessage)}function In(F){let J=F.target;J.removeEventListener("dispose",In),qn(J)}function qn(F){Rl(F),R.remove(F)}function Rl(F){let J=R.get(F).programs;J!==void 0&&(J.forEach(function(fe){Xe.releaseProgram(fe)}),F.isShaderMaterial&&Xe.releaseShaderCache(F))}this.renderBufferDirect=function(F,J,fe,de,se,He){J===null&&(J=ve);let G=se.isMesh&&se.matrixWorld.determinant()<0,W=ro(F,J,fe,de,se);re.setMaterial(de,G);let te=fe.index,ae=1;if(de.wireframe===!0){if(te=Ve.getWireframeAttribute(fe),te===void 0)return;ae=2}let ye=fe.drawRange,ke=fe.attributes.position,ze=ye.start*ae,st=(ye.start+ye.count)*ae;He!==null&&(ze=Math.max(ze,He.start*ae),st=Math.min(st,(He.start+He.count)*ae)),te!==null?(ze=Math.max(ze,0),st=Math.min(st,te.count)):ke!=null&&(ze=Math.max(ze,0),st=Math.min(st,ke.count));let et=st-ze;if(et<0||et===1/0)return;qe.setup(se,de,W,fe,te);let je,Ke=j;if(te!==null&&(je=ce.get(te),Ke=Ge,Ke.setIndex(je)),se.isMesh)de.wireframe===!0?(re.setLineWidth(de.wireframeLinewidth*Le()),Ke.setMode(B.LINES)):Ke.setMode(B.TRIANGLES);else if(se.isLine){let De=de.linewidth;De===void 0&&(De=1),re.setLineWidth(De*Le()),se.isLineSegments?Ke.setMode(B.LINES):se.isLineLoop?Ke.setMode(B.LINE_LOOP):Ke.setMode(B.LINE_STRIP)}else se.isPoints?Ke.setMode(B.POINTS):se.isSprite&&Ke.setMode(B.TRIANGLES);if(se.isBatchedMesh)if(se._multiDrawInstances!==null)Ma("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ke.renderMultiDrawInstances(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount,se._multiDrawInstances);else if(Fe.get("WEBGL_multi_draw"))Ke.renderMultiDraw(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount);else{let De=se._multiDrawStarts,ut=se._multiDrawCounts,mt=se._multiDrawCount,on=te?ce.get(te).bytesPerElement:1,Xn=R.get(de).currentProgram.getUniforms();for(let ln=0;ln<mt;ln++)Xn.setValue(B,"_gl_DrawID",ln),Ke.render(De[ln]/on,ut[ln])}else if(se.isInstancedMesh)Ke.renderInstances(ze,et,se.count);else if(fe.isInstancedBufferGeometry){let De=fe._maxInstanceCount!==void 0?fe._maxInstanceCount:1/0,ut=Math.min(fe.instanceCount,De);Ke.renderInstances(ze,et,ut)}else Ke.render(ze,et)};function mr(F,J,fe){F.transparent===!0&&F.side===tn&&F.forceSinglePass===!1?(F.side=Pn,F.needsUpdate=!0,vr(F,J,fe),F.side=Ss,F.needsUpdate=!0,vr(F,J,fe),F.side=tn):vr(F,J,fe)}this.compile=function(F,J,fe=null){fe===null&&(fe=F),_=Be.get(fe),_.init(J),I.push(_),fe.traverseVisible(function(se){se.isLight&&se.layers.test(J.layers)&&(_.pushLight(se),se.castShadow&&_.pushShadow(se))}),F!==fe&&F.traverseVisible(function(se){se.isLight&&se.layers.test(J.layers)&&(_.pushLight(se),se.castShadow&&_.pushShadow(se))}),_.setupLights();let de=new Set;return F.traverse(function(se){if(!(se.isMesh||se.isPoints||se.isLine||se.isSprite))return;let He=se.material;if(He)if(Array.isArray(He))for(let G=0;G<He.length;G++){let W=He[G];mr(W,fe,se),de.add(W)}else mr(He,fe,se),de.add(He)}),_=I.pop(),de},this.compileAsync=function(F,J,fe=null){let de=this.compile(F,J,fe);return new Promise(se=>{function He(){if(de.forEach(function(G){R.get(G).currentProgram.isReady()&&de.delete(G)}),de.size===0){se(F);return}setTimeout(He,10)}Fe.get("KHR_parallel_shader_compile")!==null?He():setTimeout(He,10)})};let na=null;function an(F){na&&na(F)}function Ci(){pi.stop()}function gr(){pi.start()}let pi=new _0;pi.setAnimationLoop(an),typeof self<"u"&&pi.setContext(self),this.setAnimationLoop=function(F){na=F,Pe.setAnimationLoop(F),F===null?pi.stop():pi.start()},Pe.addEventListener("sessionstart",Ci),Pe.addEventListener("sessionend",gr),this.render=function(F,J){if(J!==void 0&&J.isCamera!==!0){dt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;let fe=Pe.enabled===!0&&Pe.isPresenting===!0,de=P!==null&&(S===null||fe)&&P.begin(y,S);if(F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),Pe.enabled===!0&&Pe.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(Pe.cameraAutoUpdate===!0&&Pe.updateCamera(J),J=Pe.getCamera()),F.isScene===!0&&F.onBeforeRender(y,F,J,S),_=Be.get(F,I.length),_.init(J),I.push(_),be.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),ue.setFromProjectionMatrix(be,Di,J.reversedDepth),Re=this.localClippingEnabled,Me=Ze.init(this.clippingPlanes,Re),w=Ce.get(F,M.length),w.init(),M.push(w),Pe.enabled===!0&&Pe.isPresenting===!0){let G=y.xr.getDepthSensingMesh();G!==null&&ia(G,J,-1/0,y.sortObjects)}ia(F,J,0,y.sortObjects),w.finish(),y.sortObjects===!0&&w.sort(ne,Te),ge=Pe.enabled===!1||Pe.isPresenting===!1||Pe.hasDepthSensing()===!1,ge&&Ue.addToRenderList(w,F),this.info.render.frame++,Me===!0&&Ze.beginShadows();let se=_.state.shadowsArray;if(Ye.render(se,F,J),Me===!0&&Ze.endShadows(),this.info.autoReset===!0&&this.info.reset(),(de&&P.hasRenderPass())===!1){let G=w.opaque,W=w.transmissive;if(_.setupLights(),J.isArrayCamera){let te=J.cameras;if(W.length>0)for(let ae=0,ye=te.length;ae<ye;ae++){let ke=te[ae];ms(G,W,F,ke)}ge&&Ue.render(F);for(let ae=0,ye=te.length;ae<ye;ae++){let ke=te[ae];to(w,F,ke,ke.viewport)}}else W.length>0&&ms(G,W,F,J),ge&&Ue.render(F),to(w,F,J)}S!==null&&L===0&&(q.updateMultisampleRenderTarget(S),q.updateRenderTargetMipmap(S)),de&&P.end(y),F.isScene===!0&&F.onAfterRender(y,F,J),qe.resetDefaultState(),C=-1,k=null,I.pop(),I.length>0?(_=I[I.length-1],Me===!0&&Ze.setGlobalState(y.clippingPlanes,_.state.camera)):_=null,M.pop(),M.length>0?w=M[M.length-1]:w=null};function ia(F,J,fe,de){if(F.visible===!1)return;if(F.layers.test(J.layers)){if(F.isGroup)fe=F.renderOrder;else if(F.isLOD)F.autoUpdate===!0&&F.update(J);else if(F.isLight)_.pushLight(F),F.castShadow&&_.pushShadow(F);else if(F.isSprite){if(!F.frustumCulled||ue.intersectsSprite(F)){de&&ee.setFromMatrixPosition(F.matrixWorld).applyMatrix4(be);let G=Ne.update(F),W=F.material;W.visible&&w.push(F,G,W,fe,ee.z,null)}}else if((F.isMesh||F.isLine||F.isPoints)&&(!F.frustumCulled||ue.intersectsObject(F))){let G=Ne.update(F),W=F.material;if(de&&(F.boundingSphere!==void 0?(F.boundingSphere===null&&F.computeBoundingSphere(),ee.copy(F.boundingSphere.center)):(G.boundingSphere===null&&G.computeBoundingSphere(),ee.copy(G.boundingSphere.center)),ee.applyMatrix4(F.matrixWorld).applyMatrix4(be)),Array.isArray(W)){let te=G.groups;for(let ae=0,ye=te.length;ae<ye;ae++){let ke=te[ae],ze=W[ke.materialIndex];ze&&ze.visible&&w.push(F,G,ze,fe,ee.z,ke)}}else W.visible&&w.push(F,G,W,fe,ee.z,null)}}let He=F.children;for(let G=0,W=He.length;G<W;G++)ia(He[G],J,fe,de)}function to(F,J,fe,de){let{opaque:se,transmissive:He,transparent:G}=F;_.setupLightsView(fe),Me===!0&&Ze.setGlobalState(y.clippingPlanes,fe),de&&re.viewport(N.copy(de)),se.length>0&&xr(se,J,fe),He.length>0&&xr(He,J,fe),G.length>0&&xr(G,J,fe),re.buffers.depth.setTest(!0),re.buffers.depth.setMask(!0),re.buffers.color.setMask(!0),re.setPolygonOffset(!1)}function ms(F,J,fe,de){if((fe.isScene===!0?fe.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[de.id]===void 0){let ze=Fe.has("EXT_color_buffer_half_float")||Fe.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[de.id]=new ti(1,1,{generateMipmaps:!0,type:ze?ns:jn,minFilter:ts,samples:Q.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Tt.workingColorSpace})}let He=_.state.transmissionRenderTarget[de.id],G=de.viewport||N;He.setSize(G.z*y.transmissionResolutionScale,G.w*y.transmissionResolutionScale);let W=y.getRenderTarget(),te=y.getActiveCubeFace(),ae=y.getActiveMipmapLevel();y.setRenderTarget(He),y.getClearColor(z),H=y.getClearAlpha(),H<1&&y.setClearColor(16777215,.5),y.clear(),ge&&Ue.render(fe);let ye=y.toneMapping;y.toneMapping=Fi;let ke=de.viewport;if(de.viewport!==void 0&&(de.viewport=void 0),_.setupLightsView(de),Me===!0&&Ze.setGlobalState(y.clippingPlanes,de),xr(F,fe,de),q.updateMultisampleRenderTarget(He),q.updateRenderTargetMipmap(He),Fe.has("WEBGL_multisampled_render_to_texture")===!1){let ze=!1;for(let st=0,et=J.length;st<et;st++){let je=J[st],{object:Ke,geometry:De,material:ut,group:mt}=je;if(ut.side===tn&&Ke.layers.test(de.layers)){let on=ut.side;ut.side=Pn,ut.needsUpdate=!0,no(Ke,fe,de,De,ut,mt),ut.side=on,ut.needsUpdate=!0,ze=!0}}ze===!0&&(q.updateMultisampleRenderTarget(He),q.updateRenderTargetMipmap(He))}y.setRenderTarget(W,te,ae),y.setClearColor(z,H),ke!==void 0&&(de.viewport=ke),y.toneMapping=ye}function xr(F,J,fe){let de=J.isScene===!0?J.overrideMaterial:null;for(let se=0,He=F.length;se<He;se++){let G=F[se],{object:W,geometry:te,group:ae}=G,ye=G.material;ye.allowOverride===!0&&de!==null&&(ye=de),W.layers.test(fe.layers)&&no(W,J,fe,te,ye,ae)}}function no(F,J,fe,de,se,He){F.onBeforeRender(y,J,fe,de,se,He),F.modelViewMatrix.multiplyMatrices(fe.matrixWorldInverse,F.matrixWorld),F.normalMatrix.getNormalMatrix(F.modelViewMatrix),se.onBeforeRender(y,J,fe,de,F,He),se.transparent===!0&&se.side===tn&&se.forceSinglePass===!1?(se.side=Pn,se.needsUpdate=!0,y.renderBufferDirect(fe,J,de,se,F,He),se.side=Ss,se.needsUpdate=!0,y.renderBufferDirect(fe,J,de,se,F,He),se.side=tn):y.renderBufferDirect(fe,J,de,se,F,He),F.onAfterRender(y,J,fe,de,se,He)}function vr(F,J,fe){J.isScene!==!0&&(J=ve);let de=R.get(F),se=_.state.lights,He=_.state.shadowsArray,G=se.state.version,W=Xe.getParameters(F,se.state,He,J,fe),te=Xe.getProgramCacheKey(W),ae=de.programs;de.environment=F.isMeshStandardMaterial?J.environment:null,de.fog=J.fog,de.envMap=(F.isMeshStandardMaterial?we:oe).get(F.envMap||de.environment),de.envMapRotation=de.environment!==null&&F.envMap===null?J.environmentRotation:F.envMapRotation,ae===void 0&&(F.addEventListener("dispose",In),ae=new Map,de.programs=ae);let ye=ae.get(te);if(ye!==void 0){if(de.currentProgram===ye&&de.lightsStateVersion===G)return so(F,W),ye}else W.uniforms=Xe.getUniforms(F),F.onBeforeCompile(W,y),ye=Xe.acquireProgram(W,te),ae.set(te,ye),de.uniforms=W.uniforms;let ke=de.uniforms;return(!F.isShaderMaterial&&!F.isRawShaderMaterial||F.clipping===!0)&&(ke.clippingPlanes=Ze.uniform),so(F,W),de.needsLights=Cl(F),de.lightsStateVersion=G,de.needsLights&&(ke.ambientLightColor.value=se.state.ambient,ke.lightProbe.value=se.state.probe,ke.directionalLights.value=se.state.directional,ke.directionalLightShadows.value=se.state.directionalShadow,ke.spotLights.value=se.state.spot,ke.spotLightShadows.value=se.state.spotShadow,ke.rectAreaLights.value=se.state.rectArea,ke.ltc_1.value=se.state.rectAreaLTC1,ke.ltc_2.value=se.state.rectAreaLTC2,ke.pointLights.value=se.state.point,ke.pointLightShadows.value=se.state.pointShadow,ke.hemisphereLights.value=se.state.hemi,ke.directionalShadowMap.value=se.state.directionalShadowMap,ke.directionalShadowMatrix.value=se.state.directionalShadowMatrix,ke.spotShadowMap.value=se.state.spotShadowMap,ke.spotLightMatrix.value=se.state.spotLightMatrix,ke.spotLightMap.value=se.state.spotLightMap,ke.pointShadowMap.value=se.state.pointShadowMap,ke.pointShadowMatrix.value=se.state.pointShadowMatrix),de.currentProgram=ye,de.uniformsList=null,ye}function io(F){if(F.uniformsList===null){let J=F.currentProgram.getUniforms();F.uniformsList=Ba.seqWithValue(J.seq,F.uniforms)}return F.uniformsList}function so(F,J){let fe=R.get(F);fe.outputColorSpace=J.outputColorSpace,fe.batching=J.batching,fe.batchingColor=J.batchingColor,fe.instancing=J.instancing,fe.instancingColor=J.instancingColor,fe.instancingMorph=J.instancingMorph,fe.skinning=J.skinning,fe.morphTargets=J.morphTargets,fe.morphNormals=J.morphNormals,fe.morphColors=J.morphColors,fe.morphTargetsCount=J.morphTargetsCount,fe.numClippingPlanes=J.numClippingPlanes,fe.numIntersection=J.numClipIntersection,fe.vertexAlphas=J.vertexAlphas,fe.vertexTangents=J.vertexTangents,fe.toneMapping=J.toneMapping}function ro(F,J,fe,de,se){J.isScene!==!0&&(J=ve),q.resetTextureUnits();let He=J.fog,G=de.isMeshStandardMaterial?J.environment:null,W=S===null?y.outputColorSpace:S.isXRRenderTarget===!0?S.texture.colorSpace:Cr,te=(de.isMeshStandardMaterial?we:oe).get(de.envMap||G),ae=de.vertexColors===!0&&!!fe.attributes.color&&fe.attributes.color.itemSize===4,ye=!!fe.attributes.tangent&&(!!de.normalMap||de.anisotropy>0),ke=!!fe.morphAttributes.position,ze=!!fe.morphAttributes.normal,st=!!fe.morphAttributes.color,et=Fi;de.toneMapped&&(S===null||S.isXRRenderTarget===!0)&&(et=y.toneMapping);let je=fe.morphAttributes.position||fe.morphAttributes.normal||fe.morphAttributes.color,Ke=je!==void 0?je.length:0,De=R.get(de),ut=_.state.lights;if(Me===!0&&(Re===!0||F!==k)){let _e=F===k&&de.id===C;Ze.setState(de,F,_e)}let mt=!1;de.version===De.__version?(De.needsLights&&De.lightsStateVersion!==ut.state.version||De.outputColorSpace!==W||se.isBatchedMesh&&De.batching===!1||!se.isBatchedMesh&&De.batching===!0||se.isBatchedMesh&&De.batchingColor===!0&&se.colorTexture===null||se.isBatchedMesh&&De.batchingColor===!1&&se.colorTexture!==null||se.isInstancedMesh&&De.instancing===!1||!se.isInstancedMesh&&De.instancing===!0||se.isSkinnedMesh&&De.skinning===!1||!se.isSkinnedMesh&&De.skinning===!0||se.isInstancedMesh&&De.instancingColor===!0&&se.instanceColor===null||se.isInstancedMesh&&De.instancingColor===!1&&se.instanceColor!==null||se.isInstancedMesh&&De.instancingMorph===!0&&se.morphTexture===null||se.isInstancedMesh&&De.instancingMorph===!1&&se.morphTexture!==null||De.envMap!==te||de.fog===!0&&De.fog!==He||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==Ze.numPlanes||De.numIntersection!==Ze.numIntersection)||De.vertexAlphas!==ae||De.vertexTangents!==ye||De.morphTargets!==ke||De.morphNormals!==ze||De.morphColors!==st||De.toneMapping!==et||De.morphTargetsCount!==Ke)&&(mt=!0):(mt=!0,De.__version=de.version);let on=De.currentProgram;mt===!0&&(on=vr(de,J,se));let Xn=!1,ln=!1,qi=!1,Rt=on.getUniforms(),Dt=De.uniforms;if(re.useProgram(on.program)&&(Xn=!0,ln=!0,qi=!0),de.id!==C&&(C=de.id,ln=!0),Xn||k!==F){re.buffers.depth.getReversed()&&F.reversedDepth!==!0&&(F._reversedDepth=!0,F.updateProjectionMatrix()),Rt.setValue(B,"projectionMatrix",F.projectionMatrix),Rt.setValue(B,"viewMatrix",F.matrixWorldInverse);let nt=Rt.map.cameraPosition;nt!==void 0&&nt.setValue(B,Ae.setFromMatrixPosition(F.matrixWorld)),Q.logarithmicDepthBuffer&&Rt.setValue(B,"logDepthBufFC",2/(Math.log(F.far+1)/Math.LN2)),(de.isMeshPhongMaterial||de.isMeshToonMaterial||de.isMeshLambertMaterial||de.isMeshBasicMaterial||de.isMeshStandardMaterial||de.isShaderMaterial)&&Rt.setValue(B,"isOrthographic",F.isOrthographicCamera===!0),k!==F&&(k=F,ln=!0,qi=!0)}if(De.needsLights&&(ut.state.directionalShadowMap.length>0&&Rt.setValue(B,"directionalShadowMap",ut.state.directionalShadowMap,q),ut.state.spotShadowMap.length>0&&Rt.setValue(B,"spotShadowMap",ut.state.spotShadowMap,q),ut.state.pointShadowMap.length>0&&Rt.setValue(B,"pointShadowMap",ut.state.pointShadowMap,q)),se.isSkinnedMesh){Rt.setOptional(B,se,"bindMatrix"),Rt.setOptional(B,se,"bindMatrixInverse");let _e=se.skeleton;_e&&(_e.boneTexture===null&&_e.computeBoneTexture(),Rt.setValue(B,"boneTexture",_e.boneTexture,q))}se.isBatchedMesh&&(Rt.setOptional(B,se,"batchingTexture"),Rt.setValue(B,"batchingTexture",se._matricesTexture,q),Rt.setOptional(B,se,"batchingIdTexture"),Rt.setValue(B,"batchingIdTexture",se._indirectTexture,q),Rt.setOptional(B,se,"batchingColorTexture"),se._colorsTexture!==null&&Rt.setValue(B,"batchingColorTexture",se._colorsTexture,q));let Ct=fe.morphAttributes;if((Ct.position!==void 0||Ct.normal!==void 0||Ct.color!==void 0)&&rt.update(se,fe,on),(ln||De.receiveShadow!==se.receiveShadow)&&(De.receiveShadow=se.receiveShadow,Rt.setValue(B,"receiveShadow",se.receiveShadow)),de.isMeshGouraudMaterial&&de.envMap!==null&&(Dt.envMap.value=te,Dt.flipEnvMap.value=te.isCubeTexture&&te.isRenderTargetTexture===!1?-1:1),de.isMeshStandardMaterial&&de.envMap===null&&J.environment!==null&&(Dt.envMapIntensity.value=J.environmentIntensity),Dt.dfgLUT!==void 0&&(Dt.dfgLUT.value=Y2()),ln&&(Rt.setValue(B,"toneMappingExposure",y.toneMappingExposure),De.needsLights&&sa(Dt,qi),He&&de.fog===!0&&lt.refreshFogUniforms(Dt,He),lt.refreshMaterialUniforms(Dt,de,Y,pe,_.state.transmissionRenderTarget[F.id]),Ba.upload(B,io(De),Dt,q)),de.isShaderMaterial&&de.uniformsNeedUpdate===!0&&(Ba.upload(B,io(De),Dt,q),de.uniformsNeedUpdate=!1),de.isSpriteMaterial&&Rt.setValue(B,"center",se.center),Rt.setValue(B,"modelViewMatrix",se.modelViewMatrix),Rt.setValue(B,"normalMatrix",se.normalMatrix),Rt.setValue(B,"modelMatrix",se.matrixWorld),de.isShaderMaterial||de.isRawShaderMaterial){let _e=de.uniformsGroups;for(let nt=0,Ot=_e.length;nt<Ot;nt++){let At=_e[nt];xe.update(At,on),xe.bind(At,on)}}return on}function sa(F,J){F.ambientLightColor.needsUpdate=J,F.lightProbe.needsUpdate=J,F.directionalLights.needsUpdate=J,F.directionalLightShadows.needsUpdate=J,F.pointLights.needsUpdate=J,F.pointLightShadows.needsUpdate=J,F.spotLights.needsUpdate=J,F.spotLightShadows.needsUpdate=J,F.rectAreaLights.needsUpdate=J,F.hemisphereLights.needsUpdate=J}function Cl(F){return F.isMeshLambertMaterial||F.isMeshToonMaterial||F.isMeshPhongMaterial||F.isMeshStandardMaterial||F.isShadowMaterial||F.isShaderMaterial&&F.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return S},this.setRenderTargetTextures=function(F,J,fe){let de=R.get(F);de.__autoAllocateDepthBuffer=F.resolveDepthBuffer===!1,de.__autoAllocateDepthBuffer===!1&&(de.__useRenderToTexture=!1),R.get(F.texture).__webglTexture=J,R.get(F.depthTexture).__webglTexture=de.__autoAllocateDepthBuffer?void 0:fe,de.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(F,J){let fe=R.get(F);fe.__webglFramebuffer=J,fe.__useDefaultFramebuffer=J===void 0};let Fh=B.createFramebuffer();this.setRenderTarget=function(F,J=0,fe=0){S=F,A=J,L=fe;let de=null,se=!1,He=!1;if(F){let W=R.get(F);if(W.__useDefaultFramebuffer!==void 0){re.bindFramebuffer(B.FRAMEBUFFER,W.__webglFramebuffer),N.copy(F.viewport),O.copy(F.scissor),U=F.scissorTest,re.viewport(N),re.scissor(O),re.setScissorTest(U),C=-1;return}else if(W.__webglFramebuffer===void 0)q.setupRenderTarget(F);else if(W.__hasExternalTextures)q.rebindTextures(F,R.get(F.texture).__webglTexture,R.get(F.depthTexture).__webglTexture);else if(F.depthBuffer){let ye=F.depthTexture;if(W.__boundDepthTexture!==ye){if(ye!==null&&R.has(ye)&&(F.width!==ye.image.width||F.height!==ye.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");q.setupDepthRenderbuffer(F)}}let te=F.texture;(te.isData3DTexture||te.isDataArrayTexture||te.isCompressedArrayTexture)&&(He=!0);let ae=R.get(F).__webglFramebuffer;F.isWebGLCubeRenderTarget?(Array.isArray(ae[J])?de=ae[J][fe]:de=ae[J],se=!0):F.samples>0&&q.useMultisampledRTT(F)===!1?de=R.get(F).__webglMultisampledFramebuffer:Array.isArray(ae)?de=ae[fe]:de=ae,N.copy(F.viewport),O.copy(F.scissor),U=F.scissorTest}else N.copy(X).multiplyScalar(Y).floor(),O.copy(me).multiplyScalar(Y).floor(),U=Z;if(fe!==0&&(de=Fh),re.bindFramebuffer(B.FRAMEBUFFER,de)&&re.drawBuffers(F,de),re.viewport(N),re.scissor(O),re.setScissorTest(U),se){let W=R.get(F.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+J,W.__webglTexture,fe)}else if(He){let W=J;for(let te=0;te<F.textures.length;te++){let ae=R.get(F.textures[te]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+te,ae.__webglTexture,fe,W)}}else if(F!==null&&fe!==0){let W=R.get(F.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,W.__webglTexture,fe)}C=-1},this.readRenderTargetPixels=function(F,J,fe,de,se,He,G,W=0){if(!(F&&F.isWebGLRenderTarget)){dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let te=R.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&G!==void 0&&(te=te[G]),te){re.bindFramebuffer(B.FRAMEBUFFER,te);try{let ae=F.textures[W],ye=ae.format,ke=ae.type;if(!Q.textureFormatReadable(ye)){dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Q.textureTypeReadable(ke)){dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=F.width-de&&fe>=0&&fe<=F.height-se&&(F.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+W),B.readPixels(J,fe,de,se,Ie.convert(ye),Ie.convert(ke),He))}finally{let ae=S!==null?R.get(S).__webglFramebuffer:null;re.bindFramebuffer(B.FRAMEBUFFER,ae)}}},this.readRenderTargetPixelsAsync=async function(F,J,fe,de,se,He,G,W=0){if(!(F&&F.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let te=R.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&G!==void 0&&(te=te[G]),te)if(J>=0&&J<=F.width-de&&fe>=0&&fe<=F.height-se){re.bindFramebuffer(B.FRAMEBUFFER,te);let ae=F.textures[W],ye=ae.format,ke=ae.type;if(!Q.textureFormatReadable(ye))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Q.textureTypeReadable(ke))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ze=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,ze),B.bufferData(B.PIXEL_PACK_BUFFER,He.byteLength,B.STREAM_READ),F.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+W),B.readPixels(J,fe,de,se,Ie.convert(ye),Ie.convert(ke),0);let st=S!==null?R.get(S).__webglFramebuffer:null;re.bindFramebuffer(B.FRAMEBUFFER,st);let et=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await qm(B,et,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,ze),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,He),B.deleteBuffer(ze),B.deleteSync(et),He}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(F,J=null,fe=0){let de=Math.pow(2,-fe),se=Math.floor(F.image.width*de),He=Math.floor(F.image.height*de),G=J!==null?J.x:0,W=J!==null?J.y:0;q.setTexture2D(F,0),B.copyTexSubImage2D(B.TEXTURE_2D,fe,0,0,G,W,se,He),re.unbindTexture()};let Os=B.createFramebuffer(),gs=B.createFramebuffer();this.copyTextureToTexture=function(F,J,fe=null,de=null,se=0,He=null){He===null&&(se!==0?(Ma("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),He=se,se=0):He=0);let G,W,te,ae,ye,ke,ze,st,et,je=F.isCompressedTexture?F.mipmaps[He]:F.image;if(fe!==null)G=fe.max.x-fe.min.x,W=fe.max.y-fe.min.y,te=fe.isBox3?fe.max.z-fe.min.z:1,ae=fe.min.x,ye=fe.min.y,ke=fe.isBox3?fe.min.z:0;else{let Ct=Math.pow(2,-se);G=Math.floor(je.width*Ct),W=Math.floor(je.height*Ct),F.isDataArrayTexture?te=je.depth:F.isData3DTexture?te=Math.floor(je.depth*Ct):te=1,ae=0,ye=0,ke=0}de!==null?(ze=de.x,st=de.y,et=de.z):(ze=0,st=0,et=0);let Ke=Ie.convert(J.format),De=Ie.convert(J.type),ut;J.isData3DTexture?(q.setTexture3D(J,0),ut=B.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(q.setTexture2DArray(J,0),ut=B.TEXTURE_2D_ARRAY):(q.setTexture2D(J,0),ut=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,J.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,J.unpackAlignment);let mt=B.getParameter(B.UNPACK_ROW_LENGTH),on=B.getParameter(B.UNPACK_IMAGE_HEIGHT),Xn=B.getParameter(B.UNPACK_SKIP_PIXELS),ln=B.getParameter(B.UNPACK_SKIP_ROWS),qi=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,je.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,je.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,ae),B.pixelStorei(B.UNPACK_SKIP_ROWS,ye),B.pixelStorei(B.UNPACK_SKIP_IMAGES,ke);let Rt=F.isDataArrayTexture||F.isData3DTexture,Dt=J.isDataArrayTexture||J.isData3DTexture;if(F.isDepthTexture){let Ct=R.get(F),_e=R.get(J),nt=R.get(Ct.__renderTarget),Ot=R.get(_e.__renderTarget);re.bindFramebuffer(B.READ_FRAMEBUFFER,nt.__webglFramebuffer),re.bindFramebuffer(B.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let At=0;At<te;At++)Rt&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,R.get(F).__webglTexture,se,ke+At),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,R.get(J).__webglTexture,He,et+At)),B.blitFramebuffer(ae,ye,G,W,ze,st,G,W,B.DEPTH_BUFFER_BIT,B.NEAREST);re.bindFramebuffer(B.READ_FRAMEBUFFER,null),re.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(se!==0||F.isRenderTargetTexture||R.has(F)){let Ct=R.get(F),_e=R.get(J);re.bindFramebuffer(B.READ_FRAMEBUFFER,Os),re.bindFramebuffer(B.DRAW_FRAMEBUFFER,gs);for(let nt=0;nt<te;nt++)Rt?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Ct.__webglTexture,se,ke+nt):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Ct.__webglTexture,se),Dt?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,_e.__webglTexture,He,et+nt):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,_e.__webglTexture,He),se!==0?B.blitFramebuffer(ae,ye,G,W,ze,st,G,W,B.COLOR_BUFFER_BIT,B.NEAREST):Dt?B.copyTexSubImage3D(ut,He,ze,st,et+nt,ae,ye,G,W):B.copyTexSubImage2D(ut,He,ze,st,ae,ye,G,W);re.bindFramebuffer(B.READ_FRAMEBUFFER,null),re.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Dt?F.isDataTexture||F.isData3DTexture?B.texSubImage3D(ut,He,ze,st,et,G,W,te,Ke,De,je.data):J.isCompressedArrayTexture?B.compressedTexSubImage3D(ut,He,ze,st,et,G,W,te,Ke,je.data):B.texSubImage3D(ut,He,ze,st,et,G,W,te,Ke,De,je):F.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,He,ze,st,G,W,Ke,De,je.data):F.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,He,ze,st,je.width,je.height,Ke,je.data):B.texSubImage2D(B.TEXTURE_2D,He,ze,st,G,W,Ke,De,je);B.pixelStorei(B.UNPACK_ROW_LENGTH,mt),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,on),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Xn),B.pixelStorei(B.UNPACK_SKIP_ROWS,ln),B.pixelStorei(B.UNPACK_SKIP_IMAGES,qi),He===0&&J.generateMipmaps&&B.generateMipmap(ut),re.unbindTexture()},this.initRenderTarget=function(F){R.get(F).__webglFramebuffer===void 0&&q.setupRenderTarget(F)},this.initTexture=function(F){F.isCubeTexture?q.setTextureCube(F,0):F.isData3DTexture?q.setTexture3D(F,0):F.isDataArrayTexture||F.isCompressedArrayTexture?q.setTexture2DArray(F,0):q.setTexture2D(F,0),re.unbindTexture()},this.resetState=function(){A=0,L=0,S=null,re.reset(),qe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Di}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Tt._getUnpackColorSpace()}};async function A0(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Oe),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let l=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),c=r.getParameter(r.MAX_VIEWPORT_DIMS),d=(g,u)=>{let x=Math.min(g/a.x,u/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*x)),Math.max(1,Math.floor(a.y*x))]},[h,f]=d(Math.min(l,c?.[0]??l),Math.min(l,c?.[1]??l)),p=document.createElement("canvas"),m=p.getContext("2d",{alpha:!1});if(!m)throw new Error("Could not create the image canvas.");let v=s.filter(g=>g?.visible);try{for(let g of v)g.visible=!1;if(n.setDrawingBufferSize(h,f,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<h||r.drawingBufferHeight<f)&&([h,f]=d(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(h,f,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==h||r.drawingBufferHeight!==f)throw new Error("Could not render the full image.");p.width=h,p.height=f,m.drawImage(n.domElement,0,0)}finally{for(let g of v)g.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await j2(p,i),{width:h,height:f}}async function j2(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function R0(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var C0=`varying vec3 lacquerPosition;
`,Z2=`
  float lacquerHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z) - .5;
  }

  float lacquerNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 t = smoothstep(vec2(0.), vec2(1.), fract(p));
    return mix(mix(lacquerHash(cell), lacquerHash(cell + vec2(1,0)), t.x),
               mix(lacquerHash(cell + vec2(0,1)), lacquerHash(cell + 1.), t.x), t.y);
  }
`,J2=`
  {
    vec3 p = lacquerPosition;
    vec3 dx = dFdx(p), dy = dFdy(p);
    vec3 footprint = max(abs(dx) + abs(dy), vec3(.00001));
    float pixel = max(footprint.x, max(footprint.y, footprint.z));

    // Two oblique projections keep the spray pattern continuous over curves.
    float mist = lacquerNoise((p.xz + p.y * vec2(.83, -.54)) * vec2(4.8, 7.));
    float fleck = lacquerNoise((p.xy + p.z * vec2(.46, .91)) * 53.)
                  * (1. - smoothstep(.006, .026, pixel));
    float grain = lacquerHash(floor((p.xz + p.y * vec2(-.7, .6)) * 390.))
                  * (1. - smoothstep(.0009, .0035, pixel));

    // Project each face on its broadest plane. Take derivatives before
    // choosing axes so a change of plane never inflates the filter width.
    vec3 n = abs(cross(dx, dy));
    bool side = n.x > max(n.y, n.z);
    vec2 uv = side ? p.yz : (n.y > n.z ? p.xz : p.xy);
    vec2 width = side ? footprint.yz : (n.y > n.z ? footprint.xz : footprint.xy);
    vec2 pitch = side ? vec2(.153, .29) : vec2(.32, .19);
    vec2 tile = uv / pitch + vec2(.5, .37);
    vec2 dist = (fract(tile + .5) - .5) * pitch;
    float panel = lacquerHash(floor(tile)) * (1. - smoothstep(.02, .075, pixel));

    vec2 aa = .5 * width;
    vec2 fade = 1. - smoothstep(vec2(.002), vec2(.016), width);
    vec2 cut = fade * (1. - smoothstep(.001 - aa, .002 + aa, abs(dist)));
    vec2 lip = fade * (1. - smoothstep(.0006 - aa, .0016 + aa, abs(dist - .0034)));
    float seam = max(cut.x, cut.y);
    float rim = max(lip.x, lip.y);

    // Rows of pinpoints with a worn crescent on the edge of each impression.
    float along = (fract(tile.y * 8.) - .5) * pitch.y * .125;
    vec2 offset = vec2(dist.x - .009, along);
    float resolve = 1. - smoothstep(.0018, .008, pixel);
    float core = resolve * (1. - smoothstep(.0014 - .5 * pixel, .0025 + .5 * pixel, length(offset)));
    float crescent = resolve * (1. - smoothstep(.002 - .5 * pixel, .003 + .5 * pixel,
                                                length(offset - vec2(.001,.0012)))) * (1. - core);

    float chalk = smoothstep(.04, .46, mist + .46 * fleck) * (.064 + .12 * rim);
    vec3 paint = diffuseColor.rgb;
    float luma = dot(paint, vec3(.2126, .7152, .0722));
    paint = mix(paint, vec3(luma + .085), chalk);
    paint *= 1. + .105 * mist + .082 * fleck + .16 * grain + .075 * panel;
    diffuseColor.rgb = paint * (1. - .26 * seam + .13 * rim - .36 * core + .19 * crescent);
    roughnessFactor = clamp(roughnessFactor + .095 * mist + .09 * fleck + .11 * grain
                            + .075 * panel + chalk + .1 * (seam + core) - .06 * rim, .04, 1.);
  }
`;function I0(n){return n.onBeforeCompile=e=>{e.vertexShader=C0+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),e.fragmentShader=C0+Z2+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+J2)},n.customProgramCacheKey=()=>"lacquer-v1",n.needsUpdate=!0,n}var fp=2*Math.PI,P0=[-1,1],D0=An.lerp,K2=14804197,Q2=13224650,k0=10265771,ll=6449778,L0=3160131,e_=4412774,hp=12502730,cl=1647662,t_=2369063;function dl(){let n=[],e=[],t=[],i=[],s=new tt;function r(h,f,p=1){return n.push(...h),s.set(f).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(h,f,p,m=!1){let v=n.length/3;h.forEach((g,u)=>{for(let x=0;x<f;x++){let[b,w,_]=p(g,fp*x/f,u,x);if(r(b,w,_),!u)continue;let M=v+f*(u-1)+x,I=v+f*(u-1)+(x+1)%f;m?t.push(M,M+f,I,I,M+f,I+f):t.push(M,I,M+f,I,I+f,M+f)}})}function o(h,f,p,m,v){let g=n.length/3;v&&h.scale(...v),m&&h.applyQuaternion(m),h.translate(...p);let{position:u,normal:x}=h.attributes;i.push([g,x.array]);for(let b=0;b<u.count;b++)r([u.getX(b),u.getY(b),u.getZ(b)],f);for(let b of h.index.array)t.push(g+b);h.dispose()}function l(h,f,p){o(new ai(1,24,13),h,f,null,p)}function c(h,f,p,m,v=m){let g=new $(...f),u=new $(...p),x=u.clone().sub(g),b=new bi().setFromUnitVectors(new $(0,1,0),x.clone().normalize());o(new Xs(v,m,x.length(),m>.014?32:14),h,g.lerp(u,.5).toArray(),b)}function d(h,f,p=16777215){let m=new _t;m.setAttribute("position",new ot(n,3)),m.setAttribute("color",new ot(e,3)),m.setIndex(t),m.computeVertexNormals();for(let[x,b]of i)m.attributes.normal.array.set(b,x*3);let v=f==="trim-inlays",g=new Tn({color:p,metalness:v?.18:.045,roughness:v?.48:.62,vertexColors:!0,side:tn});I0(g);let u=new ft(m,g);return u.name=f,u.castShadow=u.receiveShadow=!0,h.add(u),u}return{lathe:a,ball:l,rod:c,render:d,add:o}}function Ud(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let l=n[i+1][o],c=a-(n[i-1]?.[o]??a),d=l-a,h=(n[i+2]?.[o]??l)-l,f=(p,m)=>p*m<=0?0:2*p*m/(p+m);return D0(a,l,r*r*(3-2*r))+r*(1-r)*((1-r)*f(c,d)-r*f(d,h))}))}return t.push(n.at(-1)),t}function pp(n,e){let t=n==="dusk",i=n==="mist"||t,s=new wt;s.name="blue-miniature";let r=dl(),a=dl(),o=dl(),l=t?12042696:i?K2:Q2,c=t?7701390:i?e_:9344667;function d(p,m,v){let g=Ud(p,5);r.lathe(g,64,([u,x,b,w,_],M)=>{let I=Math.sin(M),P=[x*Math.cos(M),b+I*(I<0?_:w),u],y=I<-.01?v:m;return[P,y,1-.045*Math.exp(-Math.abs(I)*7)]})}if(i)if(d(t?[[-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],[-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],[.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],[.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],[1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]]:[[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],[-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],[.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],[1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],l,c),d(t?[[-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],[-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]]:[[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],[-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],t?10201781:13883352,k0),o.ball(cl,[0,.153,-.184],[.095,.085,.014]),o.ball(L0,[0,.155,-.172],[.078,.066,.009]),t){for(let[p,m,v]of[[-.18,.153,.097],[-1.055,.155,.069]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([g,u],x,b)=>[[v*u*Math.cos(x),m+.88*v*u*Math.sin(x),p+g*Math.sign(p+.6)],b===0?ll:b===3?cl:hp]);o.ball(cl,[0,.155,-1.056],[.063,.054,.007])}else o.ball(4674399,[0,.153,-1.012],[.067,.061,.018]),o.ball(cl,[0,.15,-1.022],[.052,.05,.011]);else d([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],l,c),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(cl,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016);let h=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function f(p,m,v,g){let u=Math.cos(v),x=Math.sin(v);a.lathe(p,h.length,([b,w,_,M,I],P,y,E)=>{let[A,L]=h[E],S=(E===5||E===21)&&y>2,C=(y<2?.9:1)*(S?.73:E<5?.94:1);return[[m*(b*u-I*L*x),w+b*x+I*L*u,D0(_,M,A)],g,C]},m<0)}for(let p of P0){f(Ud(t?[[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],[1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],[2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:i?[[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],[1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:[[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],[1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]],5),p,0,l),f(Ud(t?[[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],[.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:i?[[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],[.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:[[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],[.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]],4),p,t?.829:i?.91:.82,l),o.ball(i?3754324:5988964,[.121*p,i?-.043:.013,-.092],i?[.077,.058,.323]:[.053,.041,.255]);let g=p>0?5400932:7821141;if(t||o.ball(g,[p*(i?2.225:2.082),i?.06:.093,i?-.269:.015],[.014,.009,.022]),t)o.ball(g,[p*2.246,.034,-.199],[.009,.007,.015]);else if(i)for(let u of[-.96,-.83])o.rod(ll,[p*.047,.235,u],[p*.065,.253,u-.042],.007,.005)}if(!i){f(Ud([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,ll);let p=dl();for(let v=0;v<3;v++){let g=fp*v/3,u=(x,b,w)=>[Math.cos(g)*x-Math.sin(g)*b,Math.sin(g)*x+Math.cos(g)*b,w];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([x,b,w],_)=>[u(x,w+b*Math.cos(_),.38*b*Math.sin(_)),x>.26?ll:2567734])}let m=p.render(s,"spinning-art");if(m.position.set(0,.027,-1.137),m.material.transparent=!0,m.material.opacity=e==="studio"?.92:.62,m.material.depthWrite=!1,m.castShadow=!1,e==="studio"){let v=dl(),g=new bi().setFromAxisAngle(new $(0,1,0),Math.PI/2);for(let u of[0,-1,1]){let x=u*.296,b=u?-.129:.612,w=u?-.351:-.345,_=u?.051:.042,M=[.066*u,-.054,u?-.095:.534],I=[x*.83,w+.118,b-.025];v.rod(ll,M,I,.016,.013),v.rod(hp,I,[x,w+.031,b],.013,.009),v.rod(L0,[x,w+.031,b],[x,w,b],.012,.011),v.rod(6712172,[x,w+.122,b-.025],[u*.052,-.063,u?.039:.577],.005),v.add(new kr(_,.015,16,48),t_,[x,w,b],g),v.rod(8750468,[x-.014,w,b],[x+.014,w,b],_-.012),v.rod(3948610,[x-.015,w,b],[x+.015,w,b],_*.52),v.rod(k0,[x-.016,w,b],[x+.016,w,b],_*.28);for(let P of P0)for(let y=0;y<6;y++){let E=fp*y/6;v.ball(hp,[x+P*.015,w+_*.4*Math.sin(E),b+_*.4*Math.cos(E)],[.0015,.002,.002])}}v.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var n_=4343892,i_=14211027,up={graphite:{paint:n_,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:i_,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function Bd(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function s_(n,e){let{sweep:t,depth:i}=up[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function N0(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return pp(n,e);if(!Object.hasOwn(up,n))return pp("cloud",e);let t=up[n],i=new wt;i.name="blue-miniature";let s=new Tn({color:t.paint,metalness:.27,roughness:.51,side:tn}),r=new Tn({color:t.edge,metalness:.43,roughness:.55}),a=new Tn({color:t.crest,metalness:.27,roughness:.63}),o=[],l=[],c=[],d=(x,b,w=1)=>{let _=Math.abs(x),M=s_(n,_),I=Math.pow(Math.max(0,Math.sin(b*Math.PI)),.72),P=Math.exp(-Math.pow(x*9,2))*(1-.52*b);return[x*(2.1-.055*b),M.rise+w*M.thick*I+.085*P*I,M.front+(M.back-M.front)*b]};for(let x of[1,-1]){let b=o.length/3;for(let w=0;w<=20;w++)for(let _=0;_<=80;_++)if(o.push(...d(_/40-1,w/20,x)),_&&w){let M=b+w*81+_;x>0?l.push(M-82,M-81,M,M-82,M,M-1):l.push(M-82,M,M-81,M-82,M-1,M)}}let h=new _t;h.setAttribute("position",new ot(o,3)),h.setIndex(l),h.computeVertexNormals();let f=new ft(h,s);f.name="sculpted-wing",i.add(f);function p(x,b,w,_){let I=P=>{let y=d(x+(w-x)*P/24,b+(_-b)*P/24);return y[1]+=.006,y};for(let P=0;P<24;P++)c.push(...I(P),...I(P+1))}function m(x,b,w,_,M=[0,0,0]){let I=new ft(x,b);I.position.set(...w),I.scale.set(..._),I.rotation.set(...M),i.add(I)}let v=new ai(1,32,18),g=new Zi;m(v,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),m(v,r,[0,.245,.2],[.068,.007,.14]);for(let x of[-1,1]){for(let w of[.135,.36,.75,.92])p(w*x,.07,w*x,.93);p(.14*x,.78,.99*x,.78),p(.14*x,.92,.99*x,.92),p(.39*x,.09,.95*x,.09);let b=d(x*.956,.55);m(g,r,b,[.11,.009,.11],[0,.49*x,.11*x])}let u=new _t;return u.setAttribute("position",new ot(c,3)),i.add(new Do(u,new ii({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(x=>{x.userData.assetId=e,x.isMesh&&(x.castShadow=x.receiveShadow=!0)}),i}var r_={cloud:{outline:"M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z",trim:"M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z"},dusk:{outline:"M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z",trim:"M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function nr(n,e=24){let t=Bd(n),{outline:i,enamel:s,trim:r,prop:a=""}=r_[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function mp(n){return Math.round(An.clamp(32*(42/n)**.32,22,38))}function F0(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function a_(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(l=>e(r,l[0])||e(r,l[l.length-1]));if(a<0){let l=s[0];if(t.some(c=>e(l,c[0])||e(l,c[c.length-1]))){s.reverse();continue}Math.abs(r[0]-l[0])===360&&l[1]<-60&&s.push([r[0],-90],[l[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function O0(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of a_(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new zn(n)}var U0=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
uniform sampler2D atlas;
uniform vec3 sunDir;
uniform float spacing;
float graticule(vec2 d) {
  vec2 px = max(fwidth(d), vec2(.000001));
  vec2 dist = abs(fract(d+.5)-.5)/px;
  vec2 ink = (1.-smoothstep(vec2(.0),vec2(1.1),dist)) * (1.-smoothstep(.025,.09,px));
  return max(ink.x,ink.y);
}
void main() {
  vec3 n = normalize(vNormal);
  float sun = dot(n,sunDir);
  float light = smoothstep(-.23,.28,sun);
  float edge = 1.-clamp(dot(n,normalize(cameraPosition-vWorld)),0.,1.);
  vec3 atlasColor = texture2D(atlas,vUv).rgb;
  float mask = atlasColor.r;
  float shelf = (atlasColor.b + atlasColor.g) * .5 - mask;
  float land = smoothstep(.32,.68,mask);
  float rim = 1.-smoothstep(.04,.46,abs(mask-.5));
  vec3 sea = mix(vec3(.026,.073,.122), vec3(.044,.163,.234), light);
  vec3 shore = mix(vec3(.087,.166,.205), vec3(.12,.28,.305),light);
  vec3 ink = vec3(.50,.77,.82);
  vec3 color = mix(sea,shore,land) + rim*ink*.24 + shelf*vec3(.01,.061,.068);
  color += vec3(.09,.04,.005)*(1.-smoothstep(.0,.14,abs(sun)));
  vec2 degrees = (vUv-.5)*vec2(360.,180.);
  vec2 cell = degrees / pow(5.,floor(spacing));
  // Fade both line weights across each power of five.
  float sharedGrid = graticule(cell*.2);
  float grid = mix(graticule(cell),sharedGrid,fract(spacing));
  float major = mix(sharedGrid,graticule(cell*.04),fract(spacing));
  color += ink*(.113*grid + .056*major)*(1.-edge*edge);
  color += ink*(.068*edge*edge + .35*pow(edge,16.));
  gl_FragColor = vec4(color,1.);
}`;var Vr=6371.0088,$t=Math.PI/180,o_=n=>Math.max(0,Math.min(1,n));function li(n,e){let t=Math.sin((e.lat-n.lat)*$t/2)**2+Math.cos(n.lat*$t)*Math.cos(e.lat*$t)*Math.sin((e.lon-n.lon)*$t/2)**2;return 2*Vr*Math.asin(Math.sqrt(o_(t)))}function zd(n,e){let t=(e.lon-n.lon)*$t,i=n.lat*$t,s=e.lat*$t,r=Math.sin(t)*Math.cos(s),a=Math.cos(i)*Math.sin(s)-Math.sin(i)*Math.cos(s)*Math.cos(t);return(Math.atan2(r,a)/$t+360)%360}function Ha(n,e,t){let i=t/Vr,s=e*$t,r=n.lat*$t,a=Math.asin(Math.sin(r)*Math.cos(i)+Math.cos(r)*Math.sin(i)*Math.cos(s)),o=n.lon*$t+Math.atan2(Math.sin(s)*Math.sin(i)*Math.cos(r),Math.cos(i)-Math.sin(r)*Math.sin(a));return{lat:a/$t,lon:(o/$t+540)%360-180}}function Va(n,e,t){let i=li(n,e);return i<1e-6?{lat:n.lat,lon:n.lon}:Ha(n,zd(n,e),Math.min(t,i))}function as(n,e){let t=li(n,e),i=t/Vr,s=Vr+(e.alt||0),r=Math.sqrt(Vr**2+s**2-2*Vr*s*Math.cos(i)),a=r<1e-9?1:(s*Math.cos(i)-Vr)/r;return{elevation:Math.asin(Math.max(-1,Math.min(1,a)))/$t,azimuth:zd(n,e),slantKm:r,groundKm:t}}function gp(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*$t,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*$t,o=(23.439-4e-7*i)*$t,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*$t-c,f=n*$t;return Math.asin(Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h))/$t}function Hd(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*$t,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*$t,o=(23.439-4e-7*i)*$t,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*$t-c,f=n*$t,p=Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h),m=-Math.cos(l)*Math.sin(h),v=Math.cos(f)*Math.sin(l)-Math.sin(f)*Math.cos(l)*Math.cos(h);return{x:m,y:p,z:-v}}function os(n,e){let t=(n|0)^2654435769;for(let i=0;i<e.length;i++)t=Math.imul(t^e.charCodeAt(i),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function Se(n){let e=Math.max(0,Math.floor(n)),t=1+Math.floor(e/86400),i=e%86400;return"D"+t+" "+String(Math.floor(i/3600)).padStart(2,"0")+String(Math.floor(i/60)%60).padStart(2,"0")+"Z"}var Wt=n=>Math.round(n*100)+"%";var Vd=[1,30,120,600,3600],jt=(n,e,t)=>Math.max(e,Math.min(t,n));function ir(n){let e=Math.floor(jt(Number(n)||0,0,86400));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function B0(n){let e=Math.ceil(n),t=ir(e);return e>=3600?t:t.slice(3)}function xp(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function Gd(n,e){if(e==="toggle")return xp(n);let t=Math.abs(n.rate),i=e==="faster"?Vd.find(s=>s>t):e==="slower"?Vd.filter(s=>s<t).at(-1):void 0;i!=null&&n.setRate(Math.sign(n.rate)*i)}function vp(n,e){return n<e-.01}function z0(n,e,t=86400){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":vp(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function $d(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function H0(n=86400){let e=0,t=1,i=!1,s=null,r,a,o=()=>t>0?e>=n:e<=0;return{get t(){return e},get rate(){return t},get playing(){return i},seek(l){let c=Number(l);if(!Number.isFinite(c))return e;let d=jt(c,0,n);return e!==d&&(e=d,s=null),e},setRate(l){if(!Number.isFinite(l)||!l)return;let c=jt(l,-3600,3600);t!==c&&(t=c,s=null)},play(){i||o()||(i=!0,s=null)},pause(){i=!1,s=null},tick(l){if(!i||!Number.isFinite(l)||s!=null&&l<=s)return e;if(s==null)r=l,a=e;else{let c=a+(l-r)*t/1e3,d=Math.round(c);e=jt(Math.abs(c-d)<1e-9?d:c,0,n)}return s=l,o()&&(i=!1),e}}}function sr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let m=t+i>>1;n[m].t<=e?t=m:i=m}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,l=m=>[Math.cos(m.lat*o)*Math.cos(m.lon*o),Math.cos(m.lat*o)*Math.sin(m.lon*o),Math.sin(m.lat*o)],c=l(s),d=l(r),h=Math.acos(jt(c.reduce((m,v,g)=>m+v*d[g],0),-1,1)),f=Math.sin(h),p=h<1e-7||Math.abs(f)<1e-7?c.map((m,v)=>m+(d[v]-m)*a):c.map((m,v)=>(m*Math.sin((1-a)*h)+d[v]*Math.sin(a*h))/f);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}var l_=["low","medium","high","very_high"],G0=["none","detect","identify","classify","target"],Rn={low:"low",medium:"medium",high:"high",very_high:"very high"},Zn=n=>l_.indexOf(n),It=n=>G0.indexOf(n);function Jn(n){return n<.4?"very_high":n<=1?"high":n<=2.5?"medium":"low"}function Wd(n){return Math.max(1,Math.min(8.5,5-3.32*Math.log10(n/.63)))}var Cs={EO:"Electro-optical",IR:"Infrared",SAR:"Synthetic aperture radar",ISAR:"Inverse synthetic aperture radar"},Bt=n=>n==="SAR"||n==="ISAR";function Vn(n){return n?.kind==="satellite"&&n.side==="blue"&&!!n.route?.length}function Ht(n){return n?.kind==="aircraft"&&n.side==="blue"&&!!n.profiles}function bp(n){return[...n.assets.filter(Ht),...n.satellites.filter(Vn)]}function ls(n,e){return bp(n).find(t=>t.id===e)}var yp=n=>n.meta.rules||{},$0=(n,e)=>yp(n).satellite_min_elevation?.[e.sensor]??25,W0=n=>Date.parse(n.epoch);function qd(n,e,t,i){let s=as(t,sr(e.route,i));if(s.elevation<$0(n,e))return{ok:!1,reason:"below"};let r=gp(t.lat,t.lon,W0(n)+i*1e3),a=e.sensor,o=Math.sin(s.elevation*Math.PI/180),l=a==="EO"?e.gsd/o**1.3:e.gsd,c=a==="EO"&&r<(yp(n).eo_min_sun_degrees??10);return{ok:!0,mode:a,gsd:l,tier:Jn(l),...s,sun:r,dark:c}}var V0=new WeakMap;function Is(n,e,t){let i=V0.get(e.route);i||V0.set(e.route,i=new Map);let s=t.lat+","+t.lon;if(i.has(s))return i.get(s);let r=$0(n,e),a=h=>as(t,sr(e.route,h)).elevation,o=(h,f,p)=>{for(let m=0;m<8;m++){let v=(h+f)/2;a(v)>=r===p?f=v:h=v}return Math.round(f)},l=[],c=null,d=null;for(let h of e.route){let f=as(t,h).elevation;if(f>=r)c||(c={start:h.t>0?o(h.t-60,h.t,!0):0},d={t:h.t,e:f}),f>d.e&&(d={t:h.t,e:f});else if(c){let p=o(h.t,h.t-60,!1);l.push({sat:e.id,start:c.start,end:p,tca:d.t,maxElevation:d.e}),c=null}}return c&&l.push({sat:e.id,start:c.start,end:n.duration,tca:d.t,maxElevation:d.e}),i.set(s,l),l}function Xd(n,e,t=0,i=n.duration){let s=[];for(let r of n.satellites.filter(Vn))for(let a of Is(n,r,e)){if(a.end<=t||a.start>=i)continue;let o=qd(n,r,e,a.tca);s.push({...a,mode:r.sensor,national:!!r.national,dark:!!o.dark,gsd:o.gsd,tier:o.tier})}return s.sort((r,a)=>r.start-a.start)}function wp(n,e,t,i,s,r){let a=e.profiles[i];if(!a||!(t.alt>.05))return{ok:!1,reason:"ground"};let o=as(s,t);if(o.elevation<1)return{ok:!1,reason:"horizon"};let l=gp(s.lat,s.lon,W0(n)+r*1e3);if(a.mode==="EO"){if(o.slantKm>a.ref_km*1.7)return{ok:!1,reason:"range",...o};let d=l<(yp(n).eo_min_sun_degrees??10),h=(d?a.night_gsd:a.gsd)*Math.max(.6,o.slantKm/a.ref_km);return{ok:!0,mode:d?a.night_mode:"EO",gsd:h,tier:Jn(h),...o,sun:l,dark:!1}}if(o.slantKm>a.range_km)return{ok:!1,reason:"range",...o};let c=a.mode==="ISAR"&&!s.isar_target?a.land_gsd:a.gsd;return{ok:!0,mode:a.mode,gsd:c,tier:Jn(c),...o,sun:l,dark:!1}}var c_={identify:"medium",classify:"high",target:"very_high"};function rr(n,e){let t={level:"none",meets:!1,readings:[],deceived:!1,why:""};if(!e||e.bumped)return{...t,why:"not collected"};let i=e.fx||{};if(e.dark)return{...t,why:"no daylight at the target"};if((i.dazzle||0)>=.5)return{...t,why:"sensor dazzled"};if((i.jam||0)>=.5)return{...t,why:"radar jammed"};let s=e.visible??0;if(s<.25)return{...t,why:"target obscured or out of frame"};let r=Jn(e.gsd),a=Bt(e.mode),o;if(a){let d=e.mode==="ISAR"?n.isar_identifies:n.sar_identifies;o=Zn(r)>=Zn("medium")&&(d||n.level==="identify"&&e.mode==="SAR")?"identify":Zn(r)>=Zn(n.detect_res==="medium"?"medium":"low")?"detect":"none"}else{o="none",Zn(r)>=Zn(n.detect_res)&&(o="detect");for(let[d,h]of Object.entries(c_))Zn(r)>=Zn(h)&&(o=d);e.mode==="IR"&&It(o)>It("identify")&&(o=G0[It(o)-1])}s<.6&&It(o)>It("detect")&&(o="detect");let l=!!i.ccd&&!a;if(l&&(o=It(o)>=It("detect")?"detect":"none"),o==="none")return{...t,why:"too coarse to show the activity"};let c=It(o)>=It("identify");return{level:o,deceived:l,meets:!l&&It(o)>=It(n.level),readings:c?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:c?a||e.mode==="IR"||It(o)<It(n.level)?"PROBABLE":"CONFIRMED":"POSSIBLE",why:l?"camouflage, concealment and deception over the target":""}}var d_=n=>n.name,h_=n=>n.roster?.class||"";function f_(n){let e=new Map;for(let t of n.assets){if(!Ht(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:Bd(t),level:h_(t),ids:[],names:[]};r.ids.push(s),r.names.push(d_(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function q0(n,e){let t=f_(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),l;try{l=new rs({antialias:!0,alpha:!0})}catch{}let c=new Yt(25,1,.01,70),d=new wi,h=new Map,f=new As(14084607,9076869,1.55),p=new _i(16770763,3.8);p.position.set(-3,3,-2);let m=new _i(10081791,2.6);m.position.set(3,.6,1),d.add(f,p,m);let v=i.querySelector(".hangar-caption"),g=i.querySelector(".hangar-controls"),u=new bn,x=new $,b=new Et,w,_,M,I,P,y,E,A,L,S,C=matchMedia("(prefers-reduced-motion: reduce)"),k=!1,N=-1/0;function O(){return["cloud","mist","dusk"].includes(S?.style)}function U(be){!L||!l||C.matches||(!document.hidden&&be-N>=1e3/30&&(N=be,L.rotation.z=be*.018,l.render(d,c)),A=requestAnimationFrame(U))}function z(){cancelAnimationFrame(A),L&&!C.matches&&(A=requestAnimationFrame(U))}C.addEventListener("change",z);function H(){if(!w||!l)return;let be=O()?8.7:5;c.position.set(0,Math.sin(I)*be,Math.cos(I)*be),c.lookAt(0,0,0),O()&&!k&&c.rotateZ(S.style==="mist"?-.18:-.092),w.rotation.y=M,c.zoom=1,c.clearViewOffset(),c.updateMatrixWorld(),w.updateMatrixWorld(),u.makeEmpty(),w.traverse(re=>{let D=re.geometry?.attributes.position;if(!(!D||re===L||!re.visible)){b.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(re.matrixWorld);for(let R=0;R<D.count;R++)u.expandByPoint(x.fromBufferAttribute(D,R).applyMatrix4(b))}});let{min:Ae,max:ee}=u,ve=y<660||c.aspect<1.6,ge=ve?v.offsetTop+v.offsetHeight+8:E*.1,Le=ve?g.offsetTop-8:E*.9,B=ve?.9:An.clamp(1.05-.155*c.aspect,.66,.8),We=Math.min(2*B/(ee.x-Ae.x),2*Math.max(.25,(Le-ge)/E)/(ee.y-Ae.y));c.zoom=We*_*(O()?1.055:1);let Fe=(Ae.x+ee.x)*c.zoom/4-(ve?0:.055),Q=-(Ae.y+ee.y)*c.zoom/4;c.setViewOffset(y,E,y*Fe,E*Q+(E-ge-Le)/2,y,E),l.render(d,c)}function V(){k=!1;let be=w?.userData.style==="pearl";M=be?.19:.52,I=be?1.47:.76,O()&&(M=S.style==="cloud"?.74:S.style==="dusk"?.54:.63,I=S.style==="cloud"?.57:.48),_=1,H()}function pe(be){w&&d.remove(w),S=be,ne.textContent="Drag to rotate \xB7 Scroll to zoom",l&&(l.shadowMap.enabled=O(),l.shadowMap.type=Js,p.castShadow=O(),O()?(p.position.set(2.8,4,-.8),f.intensity=1.7,p.intensity=3.45,m.intensity=1.28,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),f.intensity=1.55,p.intensity=3.8,m.intensity=2.6)),h.has(be.style)||h.set(be.style,N0(be.style)),w=h.get(be.style),w.userData.style=be.style,L=w.getObjectByName("spinning-art"),z(),d.add(w);let Ae=w.getObjectByName("display-wheels");Z.hidden=!Ae,Ae&&(Z.setAttribute("aria-pressed",String(Ae.visible)),Z.onclick=()=>{Ae.visible=!Ae.visible,Z.setAttribute("aria-pressed",String(Ae.visible)),H()}),i.dataset.finish=be.style,r.textContent=be.ids.length?be.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=be.title,o.textContent=be.ids.length?be.names.join("   \xB7   "):"Unavailable for photo assignments";for(let ee of s.children)ee.setAttribute("aria-pressed",String(ee.dataset.style===be.style));V()}for(let be of t){let Ae=document.createElement("button");Ae.type="button",Ae.dataset.style=be.style;let ee=document.createElement("span");ee.textContent=be.title.replace(" (Block 40)","");let ve=document.createElement("small");if(ve.textContent=be.ids.length?be.level+" \xD7 "+be.ids.length:"Art only",be.ids.length||Ae.classList.add("hangar-concept"),be.ids.length){let ge=document.createElement("i");ge.innerHTML=nr({roster:{id:be.ids[0],type:be.title}},32),Ae.append(ge)}Ae.append(ee,ve),Ae.onclick=()=>pe(be),s.append(Ae)}let Y=i.querySelector(".hangar-controls"),ne=Y.querySelector("span");ne.setAttribute("role","status");let Te=Y.querySelector("button");Te.onclick=V;let X=document.createElement("button");X.type="button",X.textContent="Side view",X.onclick=()=>{k=!0,M=1.51,I=.032,_=1,H()};let me=document.createElement("button");me.type="button",me.textContent="Save still \u2193",me.setAttribute("aria-label","Save aircraft still");let Z=document.createElement("button");Z.type="button",Z.textContent="Wheels",Z.hidden=!0,Y.insertBefore(Z,Te),Y.insertBefore(X,Te),Y.insertBefore(me,Te);let ue=new Image;ue.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,me.onclick=async()=>{if(!l||me.disabled)return;me.disabled=!0;let be=document.createElement("canvas"),Ae=l.domElement,ee=l.getPixelRatio(),ve=S.style,ge=S.title.replace(/[^a-z0-9]+/gi,"-");try{l.setPixelRatio(Math.min(3,Math.max(ee,2080/y))),H(),be.width=Ae.width,be.height=Ae.height;let Le=be.getContext("2d");Le.drawImage(Ae,0,0),l.setPixelRatio(ee),H(),await ue.decode();let B=be.width,We=be.height,Fe=Math.max(B/ue.width,We/ue.height),Q=ue.width*Fe,re=ue.height*Fe;Le.globalCompositeOperation="destination-over",ve==="pearl"&&(Le.filter="sepia(.44) brightness(.83)"),Le.drawImage(ue,(B-Q)/2,(We-re)/2,Q,re);let D=await new Promise(oe=>be.toBlob(oe,"image/png"));if(!D)throw new Error("PNG unavailable");if(!i.isConnected)return;let R=document.createElement("a"),q=URL.createObjectURL(D);R.href=q,R.download="Coral-Horizon-"+ge+".png",R.click(),setTimeout(()=>URL.revokeObjectURL(q),3e4),ne.textContent="PNG download started"}catch{i.isConnected&&(l.setPixelRatio(ee),H(),ne.textContent="Could not save still")}finally{me.disabled=!1}};function Me(){l&&(y=Math.max(1,i.clientWidth),E=Math.max(1,i.clientHeight),l.setSize(y,E,!1),c.aspect=y/E,H())}if(l){l.setPixelRatio(Math.min(devicePixelRatio,2)),l.toneMapping=Oi,l.toneMappingExposure=1.02;let be=l.domElement;be.tabIndex=0,be.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(be);let Ae=An.clamp;be.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),be.onpointerdown=ee=>{be.setPointerCapture(ee.pointerId),P=[ee.clientX,ee.clientY]},be.onpointermove=ee=>{if(ee.pointerType==="mouse"&&!C.matches){let ve=Ae(.5-ee.offsetX/y,-.5,.5),ge=Ae(.5-ee.offsetY/E,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${ve*24}px,${ge*14}px)`)}P&&(M+=(ee.clientX-P[0])*.009,I=Ae(I+(ee.clientY-P[1])*.009,-1.54,1.54),P=[ee.clientX,ee.clientY],H())},be.onpointerup=be.onpointercancel=be.onlostpointercapture=()=>{P=null},be.onwheel=ee=>{ee.preventDefault(),_=Ae(_*Math.exp(-ee.deltaY*.0017),.58,2.8),H()},be.onkeydown=ee=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(ee.key)&&(ee.preventDefault(),ee.stopPropagation(),ee.key.startsWith("Arrow")?(M+=ee.key==="ArrowLeft"?-.15:ee.key==="ArrowRight"?.15:0,I=Ae(I+(ee.key==="ArrowDown"?-.15:ee.key==="ArrowUp"?.15:0),-1.54,1.54)):_=Ae(_*(ee.key==="-"?.9:1.1),.58,2.8),H())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let Re=new ResizeObserver(Me);return Re.observe(i),Me(),pe(t[0]),()=>{Re.disconnect(),cancelAnimationFrame(A),C.removeEventListener("change",z),p.shadow.dispose();let be=new Set,Ae=new Set;for(let ee of h.values())ee.traverse(ve=>{ve.geometry&&Ae.add(ve.geometry),ve.material&&be.add(ve.material)});for(let ee of Ae)ee.dispose();for(let ee of be)ee.dispose();l?.dispose(),l?.forceContextLoss()}}var Ps=[-1,1],p_=.24,Bi=2106664,cn=3160896,mn=6648694,ar=11449774,Gr=15656655,X0=9974085,Yd=15637286,u_=13732644,_p=2179922,Mp=3235188,Sp=11026474;function Ga(n,e,t,i){let s=Math.cos(i),r=Math.sin(i),a=([p,m,v])=>[e+s*p+r*v,p_+m,t+s*v-r*p],o=p=>(m,v,g,u,x,b,w,_=0)=>p.box(m,...a([v,g,u]),x,b,w,_,i),l=o(n),c=o(n.lamps),d=(p,...m)=>n.face(p,...m.map(a)),h=(p,m,v,g,u=g,x=8)=>n.rod(p,a(m),a(v),g,u,x);function f(p,m,v,g,u){let[x,,b]=a([p,0,m]);n.shade(x,b,Math.hypot(v*s,g*r),Math.hypot(g*s,v*r),u)}return{box:l,light:c,face:d,rod:h,shade:f}}function or({rod:n,shade:e},t,i,s,r){for(let a of Ps){let o=l=>[a*(i-l),s,t];n(Bi,o(r),o(.007),s,s,12),n(3620157,o(.007),o(0),s,s*.86,12),n(ar,o(0),o(-.003),s*.55,s*.49,10),n(mn,o(-.003),o(-.007),s*.26,s*.23,6),e(a*(i-r/2),t,r,s*1.4,.82)}}function hl({box:n,face:e,light:t},i,s,r,a,o,l,c){let d=i-.035,h=a-.036,f=s-.012,p=(u,x,b)=>[[-x+.025,u,b],[x-.025,u,b],[x,u,b-.03],[x,u,o],[-x,u,o],[-x,u,b-.03]],m=p(r,f,d),v=p(h,f-.012,d-l);for(let u=0;u<6;u++){let x=(u+1)%6;e([_p,c,3626341,_p,3494756,c][u],m[u],m[x],v[x],v[u])}n(c,0,r-.046,(d+o)/2,s*2,.093,d-o+.01),n(cn,0,h+.003,(o+d-l)/2,s*2,.012,d-l-o+.02),n(c,0,a-.014,(o+d-l)/2,s*2+.004,.028,d-l-o+.024);let g=-Math.atan2(l,h-r);n(cn,0,(r+h)/2,d-l/2+.002,.009,Math.hypot(h-r,l),.007,g),n(Bi,0,r-.048,d+.007,s*1.03,.069,.011);for(let u=-1;u<=1;u++)n(mn,0,r-.047+u*.018,d+.014,s*.98,.006,.004);n(cn,0,r-.112,i-.023,s*2,.043,.046),n(Gr,0,r-.109,i+.001,.077,.019,.005);for(let u of Ps)n(c,u*(f-.009),(r+h)/2,o+.008,.024,h-r,.022),n(Bi,u*s,r-.03,o+.047,.007,.012,.042),n(cn,u*s,r+.039,d-.071,.066,.009,.014),n(mn,u*(s+.025),r+.052,d-.071,.021,.056,.023),t(16768160,u*s*.733,r-.051,d+.011,s*.305,.03,.016),n(Yd,u*s*.942,r-.051,d+.01,.014,.031,.017)}function m_(n){let{box:e,shade:t}=n;t(0,0,.292,.657,.85),or(n,-.274,.18,.076,.051),or(n,.255,.18,.076,.051),e(Bi,0,.11,0,.246,.065,.762),e(Gr,0,.281,-.158,.354,.27,.507),e(X0,0,.307,-.158,.358,.104,.515),e(X0,0,.422,-.159,.351,.016,.51),e(Gr,-.065,.433,-.159,.043,.007,.51),e(Gr,0,.209,.093,.35,.118,.048),hl(n,.417,.176,.257,.416,.092,.092,Gr),e(cn,0,.265,-.417,.006,.284,.007),e(cn,0,.119,-.392,.36,.048,.055);for(let i of Ps)e(Bi,i*.087,.314,-.417,.124,.099,.006),e(_p,i*.087,.314,-.422,.111,.085,.005),e(Sp,i*.157,.212,-.417,.025,.088,.013),e(Gr,i*.156,.226,-.425,.023,.021,.004),e(mn,i*.18,.214,-.118,.006,.009,.345),e(cn,i*.175,.279,.066,.011,.249,.006),e(mn,i*.177,.251,.028,.01,.011,.037),e(cn,i*.16,.122,-.009,.02,.028,.31)}function g_(n,e,t){let{box:i,shade:s,rod:r}=n,a=e?.82:.695,o=-a;s(0,0,.344,a*1.44,.81);for(let c of[.165,.381])or(n,o+c,.218,.092,.075);or(n,a-.19,.217,.092,.066),i(cn,0,.14,0,.262,.079,a*1.93),i(mn,0,.197,0,.431,.027,a*1.91),hl(n,a,.207,.338,.522,a-.379,.039,t),i(t,0,.219,a-.211,.404,.062,.346),i(Gr,0,.537,a-.257,.228,.028,.15);for(let c=-2;c<=2;c++)i(mn,0,.553,a-.254+c*.023,.137,.006,.011);i(mn,0,.113,o+.027,.439,.039,.044);for(let c of Ps)i(mn,c*.169,.127,.108,.054,.079,.266),i(ar,c*.198,.111,.108,.016,.013,.285),i(Bi,c*.168,.1,o+.061,.095,.137,.011),i(Sp,c*.161,.119,o+.004,.073,.028,.011),i(Yd,c*.2,.119,o+.002,.015,.028,.012),i(cn,c*.197,.263,a-.313,.036,.01,.115),i(ar,c*.205,.21,a-.313,.03,.013,.115);if(!e){i(13882052,0,.389,-.2,.44,.358,.95);for(let c=-6;c<=6;c++){let d=-.2+c*.069;i(ar,0,.57,d,.439,.006,.011);for(let h of Ps)i(11252908,h*.22,.396,d,.009,.314,.011)}for(let c of Ps){i(t,c*.226,.284,-.2,.007,.049,.94),i(mn,c*.223,.219,-.2,.01,.017,.953),i(mn,c*.098,.383,-.683,.012,.326,.012),i(cn,c*.098,.301,-.69,.085,.009,.007);for(let d of[.251,.513])i(ar,c*.194,d,-.68,.06,.028,.01)}i(cn,0,.389,-.678,.007,.356,.01);return}let l=c=>[0,.353,c];r(14080972,l(-.727),l(.318),.177,.177,20);for(let[c,d]of[[-.727,-1],[.318,1]])r(ar,l(c),l(c+d*.043),.177,.144,20),r(13028288,l(c+d*.043),l(c+d*.057),.144,.089,20);for(let c of[-.621,-.277,.079,.249])r(mn,l(c),l(c+.019),.181,.181,20);for(let c of Ps)i(Mp,c*.178,.355,-.201,.013,.042,1.044),i(mn,c*.191,.215,-.211,.018,.044,1.093),i(mn,c*.062,.354,-.795,.011,.392,.014);for(let c=0;c<6;c++)i(ar,0,.191+.061*c,-.801,.136,.011,.011);r(Mp,[0,.504,-.448],[0,.552,-.448],.075,.075,12),i(mn,0,.542,-.659,.14,.019,.281)}function x_(n,e,t){let{box:i,rod:s,shade:r,light:a}=n,o=e?.274:.169,l=e?-.567:-.393,c=e?.44:.167,d=e?.633:.462,h=e?.224:.16;r(0,(l+c)/2,o*1.66,(c-l)*.78,.89),or(n,l+o*.72,o,e?.113:.066,o*.4),or(n,c-o*.71,o,e?.128:.083,o*.4),i(cn,0,h*.64,(l+c)/2,1.12*o,h*.82,c-l),i(t,0,h+.026,(l+c)/2,o*1.86,.063,c-l),i(t,0,h+.082,l+o*.55,o*1.82,.087,o*1.09),i(Bi,0,h+.081,l,o*1.18,.064,.009);for(let p=-1;p<=1;p++)i(mn,0,h+.081+p*.016,l-.005,o*1.06,.006,.006);if(e){hl(n,.166,.196,.377,.572,-.19,.043,t),i(cn,0,.275,-.016,.402,.056,.341);for(let p=0;p<6;p++)i(mn,0,.354,l+.046+p*.033,.311,.012,.016)}else{for(let p of Ps){for(let m of[-.204,.079])i(cn,p*.117,.315,m,.017,.227,.017);i(cn,p*.117,.422,-.063,.019,.023,.314)}for(let p=0;p<6;p++)i(mn,0,.432,-.193+.052*p,.246,.014,.026);i(Bi,0,.241,-.099,.147,.041,.127),i(Bi,0,.289,-.161,.153,.117,.032,-.17),s(cn,[0,.213,.051],[0,.298,.018],.014),s(Bi,[0,.298,.018],[0,.309,.014],.038)}let f=e?.57:.289;for(let p of Ps)i(cn,p*o*.573,(d+.038)/2,c,.026,d-.038,.04),i(ar,p*o*.573,d/2,c+.02,.011,d-.117,.009),i(Bi,p*o*.282,d*.536,c-.013,.013,d*.806,.018),a(16764808,p*o*.513,d-.023,c+.026,.028,.025,.013),e?(i(cn,p*.245,.419,.494,.034,.133,.087),i(Yd,p*.245,.479,.532,.052,.033,.074)):(i(mn,p*.087,.108,.21,.036,.146,.025),i(mn,p*.087,.047,.302,.036,.019,.196));i(cn,0,d-.011,c,o*1.385,.023,.043),i(t,0,e?.485:.13,c+.051,f,.069,.054),i(cn,0,e?.459:.103,c+.081,f,.015,.009),a(Yd,0,e?.592:.454,e?-.125:-.157,.031,.04,.031)}function ci(n,e,t,i,s=0){let r=Ga(n,t,i,s),a=Math.abs(Math.round(29*t+19*i))%3;if(e==="van")return m_(r);if(e==="truck"||e==="tanker")return g_(r,e==="tanker",[Mp,Sp,4290164][a]);if(e==="forklift"||e==="handler")return x_(r,e==="handler",[u_,12999973,15249721][a]);throw new RangeError("Unknown yard vehicle "+e)}var v_=[-1,1];function Y0(n,e,t){let i=(u,x,b)=>[e+u,x,t+b],s=(u,x,b,w,..._)=>n.box(u,e+x,b,t+w,..._),r=(u,x,b,w,_=w,M=6)=>n.rod(u,i(...x),i(...b),w,_,M),{face:a,smoothFace:o,bridge:l}=n,c=[[0,1],[-.7,.96],[-.93,.77],[-1,.08],[-1,-.11],[-.86,-.64],[-.5,-.92],[0,-1]];c.push(...c.slice(1,-1).reverse().map(([u,x])=>[-u,x]));let d;for(let[u,x,b,w,_,M]of[[-1.103,.473,.017,.022,16157476],[-.945,.468,.043,.056,16157476],[-.84,.461,.055,.069,1335925],[-.789,.456,.06,.071,15984845],[-.365,.431,.128,.153,15984845],[-.19,.427,.151,.171,15984845,!0],[-.167,.426,.154,.173,15984845],[.018,.418,.161,.18,15984845,!0],[.045,.418,.161,.18,15984845],[.295,.416,.161,.18,15984845,!0],[.316,.415,.161,.181,15984845],[.493,.385,.15,.091,15984845,"front"],[.525,.38,.143,.091,15984845],[.557,.38,.139,.091,1335925],[.801,.381,.116,.086,16157476],[.84,.381,.092,.065,16760387]]){let I=c.map(([P,y])=>i(b*P,x+w*y,u));d&&I.forEach((P,y)=>{let E=(y+1)%I.length,A=Math.min(y,I.length-1-y),L=M&&(A===2||M==="front"&&A<2);(L?a:o)(L?A===0?3561578:2113360:A===3?1335925:A===4?16157476:_,d[y],d[E],I[E],P)}),d=I}r(15984845,[0,.596,.316],[0,.476,.493],.009),r(2700347,[0,.381,.837],[0,.381,.89],.095,.043,12),r(16157476,[0,.381,.882],[0,.381,.958],.061,.012,12);function h(u,x){let b;for(let[w,_,M,I,P,y]of x){let E=[[.5,0],[.445,.62],[.236,1],[-.294,.51],[-.5,.09],[-.5,-.08],[-.3,-.2],[.29,-.39],[.46,-.36]].map(([A,L])=>i(u*w,_+L*P,M+A*I));b&&l(y,b,E),b=E}}for(let u of v_){h(u,[[0,.589,.117,.469,.051],[.19,.589,.117,.469,.051,15984845],[.95,.622,.114,.437,.044,15984845],[1.215,.633,.094,.388,.042,15984845],[1.283,.636,.088,.376,.04,1335925],[1.316,.637,.084,.369,.039,15984845],[1.463,.652,.073,.319,.032,16157476],[1.512,.659,.069,.249,.027,16760387],[1.544,.669,.064,.115,.016,16157476],[1.548,.676,.064,.018,.003,16157476]]),h(u,[[0,.493,-.894,.299,.024],[.322,.503,-.954,.212,.018,15984845],[.372,.505,-.97,.19,.014,1335925],[.479,.509,-1.005,.147,.012,16157476],[.516,.511,-1.014,.073,.009,16157476],[.52,.511,-1.013,.013,.002,16760387]]),r(10133140,[u*.21,.617,-.02],[u*1.21,.655,-.026],.004),r(11253943,[u*.135,.316,.211],[u*.923,.611,.224],.013,.009),r(15984845,[u*.135,.316,.211],[u*.825,.614,-.036],.012,.009),r(15984845,[u*.158,.417,.317],[u*.14,.47,.487],.011),s(11253943,u*.16,.378,.088,.013,.012,.046),s(16157476,u*.56,.649,.17,.074,.01,.08);for(let w=0;w<3;w++)s(2700347,u*(.137-w*.004),.388,.586+w*.039,.009,.053,.017);let x=u*.315,b;for(let[w,_,M,I]of[[-.765,.045,.028,.043],[-.56,.027,.064,.063],[-.01,.031,.083,.076],[.004,.016,.083,.093],[.53,.029,.081,.081],[.692,.058,.064,.066],[.795,.101,.027,.04],[.839,.13,.007,.013]]){let P=[[.75,1],[-.75,1],[-1,.66],[-1,.23],[-.86,-.47],[0,-1],[.86,-.47],[1,.23],[1,.66]].map(([y,E])=>i(x+M*y,_+I*E,w));b&&P.forEach((y,E)=>{let A=(E+1)%P.length;a(E===0?11253943:E===2||E===7?1335925:E===4||E===5?2700347:15984845,b[E],b[A],P[A],y)}),b=P}s(2700347,x,.113,.072,.095,.009,.729);for(let w=0;w<4;w++)s(11253943,x,.119,-.229+w*.18,.064,.004,.012);for(let w of[-.23,.369])r(15984845,[x,.11,w],[u*.106,.301,w*.79],.016),r(11253943,[x,.11,w],[-u*.098,.303,w*.79],.005),s(1335925,x,.122,w,.103,.025,.055);r(11253943,[x,.127,-.203],[x,.142,.303],.007),s(2700347,x,.042,-.781,.019,.142,.092,.17)}for(let u of[-.23,.369])r(11253943,[-.315,.123,u],[.315,.123,u],.013);let f;for(let[u,x,b,w]of[[.475,-1.137,-.62],[.593,-1.149,-.82,15984845],[.643,-1.152,-.852,1335925],[.665,-1.157,-.87,15984845],[.773,-1.146,-.94,16157476],[.796,-1.101,-.974,16760387]]){let _=[i(-.013,u,x),i(-.013,u,b),i(.013,u,b),i(.013,u,x)];f&&l(w,f,_),f=_}a(16760387,...f);for(let u=0;u<3;u++){let x=.22+u*2*Math.PI/3,b=Math.sin(x),w=Math.cos(x),_;for(let[M,I,P,y]of[[.042,0,.01],[.137,.011,.026,2700347],[.209,.014,.021,2700347],[.231,.011,.018,15984845],[.245,.005,.009,16157476]]){let E=(L,S)=>i(b*M+w*S,.381+w*M-b*S,L),A=[E(.87,I-P),E(.87,I+P),E(.879,I+P),E(.879,I-P)];_&&l(y,_,A),_=A}a(16157476,..._)}let p=1.68,m=1.51,v=-3.34,g=[9988164,11699809,10055248,12028513,8874069];s(2700347,p,.061,(v+m)/2,.335,.149,m-v);for(let u=0;u<49;u++)s(g[u%5],p,.139,v+(u+.5)*(m-v)/49,.388,.042,.094);s(11253943,p,.193,v+.349,.395,.043,.823,.12);for(let u=0;u<9;u++)s(2700347,p,.259-u*.011,v+.002+u*.09,.361,.009,.021,.12);for(let u of[v+.12,-1.76,-.81,.916,m-.13])r(2700347,[p+.157,-.12,u],[p+.157,.294,u],.036),r(15984845,[p+.157,.29,u],[p+.157,.314,u],.038);s(2700347,.991,.062,.988,1.01,.127,.327);for(let u=0;u<10;u++)s(g[(u+2)%5],.54+u*.1,.139,.988,.095,.042,.362);s(2700347,.594,.062,.086,.242,.127,1.452);for(let u=0;u<15;u++)s(g[u%5],.594,.139,-.591+u*.096,.281,.042,.092);for(let u of[-.512,.606]){r(11253943,[.559,.16,u],[.559,.199,u],.014),r(11253943,[.559,.2,u-.052],[.559,.2,u+.052],.011);let x=u*.814;r(11253943,[.315,.081,x],[.315,.125,x],.011),r(14072445,[.315,.111,x],[.448,.105,u*.93],.006),r(14072445,[.448,.105,u*.93],[.559,.198,u],.006)}}var Pt=[-1,1];function fl({box:n,face:e,rod:t,shade:i,lamps:s,glow:r},a,o,l,c,d,h,f,p=!1){let m=.24+d,v=m+.21*c,g=o+c/2;i(a,o,l*.84,c*.93,.79),n(h,a,.24+d/2,o,l,d,c),n(3753290,a,.24+.05,o,l+.03,.1,c+.03);let u=Math.atan(.42);for(let x of Pt){let b=a+x*l/2;e(h,[b,m,o-c/2],[b,v,o],[b,m,o+c/2]);for(let M=0;M<12;M++)n(10003618,b,m-d*.48,o-c/2+c*M/12,.023,d*.93,.012);n(f,a,m+c*.105,o+x*c/4,l+.13,.041,c*.55+.05,x*u),p&&(n(9974085,a+l*.225,m+c*.105+.025,o+x*c/4,l*.25,.008,c*.55+.05,x*u),n(15854038,a+l*.175,m+c*.105+.031,o+x*c/4,l*.05,.006,c*.55+.05,x*u));for(let M=0;M<=20;M++){let I=a-l/2+l*M/20,P=p&&M>=12&&M<=17?9974085:f;n(P,I,m+c*.105+.024,o+x*c/4,.017,.018,c*.55+.05,x*u)}t(10003618,[a-l/2-.08,m-.02,o+x*(c/2+.04)],[a+l/2+.08,m-.02,o+x*(c/2+.04)],.024),t(10003618,[b,.24,g],[b,m,g],.024);let w=Math.min(.194,d*.209),_=m-w*.64;n(3753290,a,_,o+x*(c/2+.005),l*.94,w,.022);for(let M=0;M<10;M++){let I=a+l*(M-4.5)*.092,P=o+x*(c/2+.018);p&&(M===2||M===3||M===7)?s.box(12687459,I,_,P,l*.083,w*.72,.01):n(M%3===0?5403003:2377045,I,_,P,l*.083,w*.72,.01)}for(let M of Pt)n(10003618,b+x*.061,m+c*.105,o+M*c/4,.028,.062,c*.55+.06,M*u);n(3753290,b+x*.015,m+c*.052,o,.034,c*.116,c*.249);for(let M=0;M<4;M++)n(10003618,b+x*.036,m+M*c*.029,o,.04,c*.013,c*.232,0,0,-x*.34)}n(10003618,a,v+.034,o,l+.16,.032,.09),n(3753290,a-l*.11,.24+d*.35,g+.015,l*.53,d*.7,.03);for(let x=0;x<10;x++)n(6386809,a-l*.11,.24+d*(.035+x*.067),g+.034,l*.49,d*.058,.02);n(p?9974085:3753290,a+l*.316,.24+d*.316,g+.02,l*.155,d*.63,.04),n(2377045,a+l*.316,.24+d*.45,g+.046,l*.117,d*.19,.012),s.box(16764290,a+l*.316,.24+d*.68,g+.061,.135,.035,.047),n(3753290,a+l*.316,.24+d*.713,g+.052,.164,.026,.088),r(a+l*.316,g+.115,l*.224,.403,.23),t(3753290,[a-l*.34,m,o-c*.24],[a-l*.34,v+.18,o-c*.24],.052),t(10003618,[a-l*.34,v+.16,o-c*.24],[a-l*.34,v+.2,o-c*.24],.078)}function Ep({box:n,rod:e,shade:t,lamps:i,face:s,glow:r,strip:a},o,l,c,d,h){let f=.24+d,p=l+.91,m=c/h,v=7768201,g=4743015,u=9543838;t(o,l,c*.76,1.46,.91),n(v,o,.24+d/2,l-.88,c,d,.06),n(4541257,o,.24+.009,l,c,.018,1.82),n(v,o,f-.165,p-.036,c,.33,.072);for(let x=0;x<=h;x++){let b=x===0?1:x===h?-1:0,w=o-c/2+(x+b*.054)*m,_=m*(b?.108:.216);n(v,w,.24+d*.5,p-.059,_,d,.114);for(let M of Pt)n(u,w+M*_*.25,.24+d*.5,p+.013,.018,d,.028);n(6841953,w,.24+.091,p-.067,_+.012,.182,.189)}for(let x=0;x<=h*12;x++){let b=o-c/2+c*x/(h*12);n(x%4?6649723:g,b,.24+d*.5,l-.914,.024,d,.013)}for(let x of Pt){let b=o+x*c/2;n(v,b-x*.035,.24+d*.5,l,.07,d,1.82),n(6841953,b,.24+.091,l,.05,.182,1.86),s(v,[b,f,l-.91],[b,f+.186,l],[b,f,l+.91]);for(let M=-10;M<=10;M++){let I=.185*(1-Math.abs(M)/11);n(M%4?u:g,b,.24+(d+I)/2,l+M*.085,.024,d+I,.019)}let w=x*Math.atan(.205),_=l+x*.48;n(g,o,f+.088,_,c+.112,.041,.984,w);for(let M=0;M<=h*14;M++){let I=o-c/2+c*M/(h*14);n(M%7?6584705:10003618,I,f+.114,_,.014,.022,.982,w)}for(let M=0;M<h;M++){let I=o-c/2+m*(M+.5);n(3753290,I,f+.129,_,m*.69,.042,.427,w);for(let P=-2;P<=2;P++)n(P===1?7837597:10270393,I+P*m*.131,f+.155,_,m*.115,.018,.391,w)}n(3753290,o,f-.02,l+x*.963,c+.122,.075,.063),e(10003618,[b,.24,p+.04],[b,f,p+.04],.028)}n(10003618,o,f+.208,l,c+.143,.046,.105);for(let x=0;x<h;x++){let b=o-c/2+m*(x+.5),w=d-.358,_=x===1?w*.64:.01;if(n(1846320,b,.24+(w+_)/2,p+.014,m*.79,w-_,.042),x===1){for(let I of Pt){let P=b+I*m*.316;n(3753290,P,.24+.477,l,.05,.954,1.74),a(14194738,P,.24+.02,l,.034,1.655),n(3753290,b+I*.277,.24+.161,p-.349,.044,.322,.275)}n(10845010,b,.24+.321,p-.346,.71,.048,.297),n(12877368,b+.171,.24+.417,p-.326,.224,.148,.186),n(8934707,b+.171,.24+.473,p-.326,.236,.027,.197),i.box(16766623,b,.24+.605,p-.613,.526,.022,.035),r(b,p-.137,.55,.544,.3,.24+.023)}for(let I=0;I<12;I++)n(I%3?6845561:8358539,b,.24+_+(w-_)*(I+.5)/12,p+.044,m*.734,(w-_)/13,.016);n(3753290,b,.24+_+.019,p+.056,m*.739,.04,.021),a(9867910,b,.24+.02,p+.108,m*.77,.212);for(let I of Pt)a(14194738,b+I*m*.357,.24+.022,p+.108,.028,.212);for(let I of Pt){let P=b+I*m*.4;n(g,P,.24+w/2,p+.053,.056,w,.079),n(14194738,P,.24+.125,p+.104,.079,.25,.055)}n(9980214,b,f-.342,p+.042,m*.88,.104,.15),n(3753290,b,f-.157,p+.014,m*.949,.194,.036);for(let I=0;I<6;I++)n(I%3?2377045:6520967,b+m*(I-2.5)*.155,f-.155,p+.036,m*.142,.149,.016);i.box(16765322,b,f-.359,p+.125,.242,.033,.02),r(b,p+.175,m*.545,.435,.292,.24+.024),n(3753290,b,f-.324,p+.135,.28,.032,.083);let M=b-.363*m;e(3753290,[M,f,l-.72],[M,f+.246,l-.72],.067),e(10003618,[M,f+.217,l-.72],[M,f+.301,l-.72],.108,.078,12),n(3753290,b,f+.285,l,m*.548,.136,.161);for(let I of Pt)for(let P=0;P<3;P++)n(u,b,f+.244+P*.04,l+I*.095,m*.54,.015,.057,I*.34);n(g,b,f+.363,l,m*.59,.035,.266),n(u,b,f+.389,l,m*.603,.018,.267)}}function j0({shade:n,box:e,lamps:t,strip:i,glow:s,face:r},a,o,l,c,d){let h=o+c/2,f=d+.23;n(a,o,l*.787,c*.932,.8,.243),e(7371129,a,.23+d/2,o,l,d,c);let p=Math.max(1,Math.round(l/1.51)),m=l/p;for(let v=0;v<p;v++){let g=a-l/2+(v+.5)*m;for(let u of Pt){let x=o+u*c/2;r(9016213,[g-m/2,f,x],[g,f+.158,x],[g+m/2,f,x]),e(v%3?5464426:6516076,g+u*m*.25,f+.078,o,m*.525,.062,c+.147,0,0,-u*.204),e(8426904,g+u*.229,f+.157,o,.133,.037,c*.79,0,0,-u*.204);for(let b=-2;b<=2;b++)e(3753290,g+u*.229,f+.177,o+b*c*.158,.139,.018,.017,0,0,-u*.204)}e(10003618,g,f+.175,o,.057,.029,c+.172),e(3753290,g-m*.5,.829,h+.044,.044,1.192,.064),e(3753290,g,.68,h+.021,m*.744,.912,.048),e(v%4?5463649:2699829,g,.668,h+.055,m*.69,.876,.026),e(4409419,g,1.166,h+.163,m*.989,.082,.371),t.box(15119997,g,1.124,h+.278,.286,.021,.046),i(9801080,g,.236,h+.272,m*.829,.53),s(g,h+.339,m*.55,.514,.241,.24)}}function Tp({box:n,rod:e,shade:t,lamps:i},s,r){t(s,r,1.33,.92,.8,.241);for(let c of Pt)for(let d of Pt)n(3753290,s+c*.56,.367,r+d*.394,.266,.257,.279),e(10376247,[s+c*.56,.475,r+d*.394],[s+c*.273,1.79,r+d*.248],.112,.081,5);n(10376247,s,1.794,r,1.239,.226,.934),e(3753290,[s,1.904,r],[s,2.094,r],.414,.391,16),n(8159351,s,2.281,r-.276,.866,.482,1.128),n(3753290,s,2.233,r-.782,.956,.612,.391);let l=s+.456;n(12236201,l,2.502,r+.235,.373,.495,.517),n(2377045,l,2.56,r+.245,.389,.246,.535),n(10266017,l,2.756,r+.296,.437,.058,.694),n(3753290,l,2.421,r+.251,.411,.044,.581);for(let c of Pt)for(let d of[-.015,.236,.506])n(13026745,l+c*.188,2.562,r+d,.026,.246,.022);n(13026745,l,2.562,r+.514,.018,.246,.019),n(3753290,s,2.068,r-.368,1.318,.071,1.419);for(let c of Pt){let d=s+c*.631,h=c===1?-.096:.29;for(let f=0;f<5;f++)n(12745030,d,2.215,r-1.037+f*(h+1.037)/4,.018,.244,.018);for(let f of[2.23,2.335])n(12745030,d,f,r+(h-1.037)/2,.018,.018,h+1.037);for(let f=0;f<6;f++)n(3753290,s+c*.445,2.291,r-.498+f*.067,.027,.243,.031)}for(let c=-4;c<=4;c++)n(6254956,s+c*.079,2.552,r-.783,.044,.031,.277);for(let c of Pt){let d=s+c*.186;e(12745030,[d,2.37,r-.48],[d,3.632,r-.242],.046),e(10376247,[d,3.632,r-.242],[d,2.21,r+.311],.044),e(2304814,[d,3.632,r-.242],[d,3.917,r+2.81],.012),e(2304814,[d,3.632,r-.242],[d,2.479,r-.912],.016);let h=(f,p)=>[d,2.284+f*.18+p*.123,r+.318+f*.277-p*.077];for(let f of Pt)e(12745030,h(0,f),h(9,f),.033);for(let f=0;f<9;f++){let p=f%2?1:-1;e(10376247,h(f,p),h(f+1,-p),.024,.024,5),c===1&&e(10376247,h(f,p),[s-.186,...h(f,p).slice(1)],.025)}e(2304814,[d,3.903,r+2.812],[s+c*.057,1.56,r+2.812],.01)}n(10376247,s,3.933,r+2.811,.446,.226,.209);for(let c of Pt){let d=s+c*.227,h=s+c*.268;e(3753290,[d,3.921,r+2.811],[h,3.921,r+2.811],.116,.116,16),e(14194738,[h,3.921,r+2.811],[h+c*.017,3.921,r+2.811],.053,.053,12)}i.box(16749637,s,4.083,r+2.811,.073,.085,.079),n(3753290,s,1.558,r+2.812,.194,.207,.146),e(14194738,[s,1.448,r+2.812],[s,1.299,r+2.812],.049,.033)}function b_({box:n,rod:e},t,i,s){for(let a of Pt){for(let o of Pt)e(2699830,[t+.105*a,2.985,i+.147*o],[t+.045*a,s,i+.072*o],.007,.007,5);e(3753290,[t-.052,s,i+a*.063],[t+.052,s,i+a*.063],.058,.058,12),n(14194738,t+a*.063,s-.012,i,.027,.147,.253);for(let o of Pt)e(2304814,[t+a*.074,s,i+o*.065],[t+a*.086,s,i+o*.065],.022)}n(3753290,t,s-.102,i,.142,.048,.166),e(10003618,[t,s-.122,i],[t,s-.179,i],.029);let r=[t,s-.169,i];for(let a=0;a<=12;a++){let o=Math.PI*(.38+a*.146),l=[t,s-.254+.069*Math.sin(o),i+.069*Math.cos(o)];e(3753290,r,l,.023,a>10?.009:.024),r=l}}function Z0(n,e){let{box:t,rod:i,shade:s,face:r,lamps:a}=n,o=13855279,l=15967048,c=9977123;for(let h of Pt){let f=h*1.465;s(e,f,.87,.276,.89),t(3753290,e,.415,f,1.198,.133,.194),t(o,e,.496,f,1.127,.088,.21);for(let m of Pt){let v=e+m*.439,g=e+m*.148,u=m*Math.atan(.291/2.313);for(let b of Pt){let w=v+b*.087;i(2304814,[w,.378,f-.113],[w,.378,f+.113],.076,.076,12),i(10003618,[w,.378,f+h*.112],[w,.378,f+h*.124],.038)}let x=(v+g)/2;t(o,x,1.685,f,.125,2.334,.139,0,0,u);for(let b of Pt)t(b===h?l:c,x,1.685,f+b*.079,.166,2.334,.026,0,0,u);t(c,v,.567,f,.222,.095,.219),i(o,[v,.657,f],[e-m*.26,1.876,f],.026,.026,5),i(l,[e+m*.26,1.876,f],[e-m*.148,2.823,f],.023,.023,5),i(o,[e+m*.202,2.344,f],[g,2.84,f-h*.421],.047,.047,6)}t(c,e,1.883,f,.69,.105,.163),t(3753290,e,2.813,f,.646,.089,.307),t(o,e,2.892,f,.501,.119,.336);let p=e+h*.185;t(c,p,2.902,0,.124,.066,3.633),t(o,p,3.176,0,.115,.079,3.633),t(l,p,3.222,0,.138,.025,3.664);for(let m=0;m<16;m++){let v=-1.792+m*.224,g=m%2?3.157:2.921,u=m%2?2.921:3.157;i(o,[p,g,v],[p,u,v+.224],.029,.029,5),m%4===0&&t(c,p,3.04,v,.083,.253,.04)}t(3753290,e+h*.281,2.871,0,.193,.037,3.635);for(let m=-5;m<=5;m++)t(l,e+h*.374,2.983,m*.353,.016,.219,.016);for(let m of[2.987,3.088])t(l,e+h*.374,m,0,.016,.018,3.552);t(o,e,3.035,h*1.794,.511,.339,.054),t(c,e,3.035,h*1.827,.397,.224,.016);for(let m=-1;m<=1;m++){let v=h*1.839,g=e+m*.114;r(16368981,[g-.078,2.947,v],[g-.016,2.947,v],[g+.081,3.122,v],[g+.019,3.122,v])}a.box(16768409,e,2.845,h*1.753,.124,.044,.079)}let d=e+.352;t(o,d,2.557,-1.09,.343,.146,.421),t(2377045,d,2.721,-1.09,.319,.196,.402);for(let h of Pt)for(let f of Pt)t(l,d+h*.156,2.72,-1.09+f*.197,.028,.21,.028);t(15523782,d,2.831,-1.09,.397,.052,.469);for(let h of Pt)t(10003618,e+h*.076,1.715,-1.595,.024,2.61,.024);for(let h=0;h<20;h++)t(10003618,e,.51+h*.13,-1.595,.166,.012,.018);for(let[h,f]of[[.79,1.686],[-.33,2.185]]){t(3753290,e,3.266,h,.562,.092,.481),t(o,e,3.376,h-.098,.419,.149,.205),i(3753290,[e-.182,3.381,h+.118],[e+.182,3.381,h+.118],.084,.084,12);for(let p=-5;p<=5;p++){let m=e+p*.031;i(10003618,[m-.011,3.381,h+.118],[m+.011,3.381,h+.118],.088,.088,12)}for(let p=-2;p<=2;p++)t(c,e+p*.067,3.455,h-.098,.038,.014,.126);for(let p of Pt)t(c,e+p*.203,3.379,h+.118,.046,.19,.183);b_(n,e,h,f)}}function pl({box:n,rod:e,shade:t,lamps:i,strip:s},r,a,o){let l=.48*o+.114;t(r,a,l*.78,.615,.9),n(10395024,r,.285,a,l,.09,.748),n(3753290,r,.355,a,l-.048,.052,.595);for(let c=0;c<o;c++){let d=r+(c-(o-1)/2)*.48;n(5795954,d,.68,a,.465,.61,.55),n(11647668,d,.995,a,.484,.046,.582);for(let h of Pt)n(10990507,d+h*.11,.674,a+.283,.207,.558,.022),n(3753290,d+h*.027,.655,a+.305,.014,.111,.02),n(8688526,d+h*.207,.625,a-.295,.031,.475,.054);for(let h=0;h<7;h++)n(3754829,d-.11,.46+h*.034,a+.295,.158,.017,.009),n(9411993,d-.11,.47+h*.034,a+.305,.172,.016,.04,.27);n(3753290,d+.098,.812,a+.3,.162,.086,.019),i.box(9295267,d+.062,.814,a+.314,.024,.025,.012),n(14194738,d+.124,.814,a+.314,.046,.024,.012),e(6649715,[d,1.017,a],[d,1.041,a],.203,.198,20),e(1846063,[d,1.04,a],[d,1.043,a],.179,.179,20);for(let h=0;h<6;h++){let f=h*Math.PI/3;n(5860203,d+.103*Math.sin(f),1.05,a+.103*Math.cos(f),.062,.011,.131,0,f+.23)}e(10003618,[d,1.041,a],[d,1.069,a],.052,.037,10);for(let h=-4;h<=4;h++){let f=h*.039;n(9083030,d+f,1.076,a,.008,.009,2*Math.sqrt(.184**2-f*f))}for(let h of Pt)n(3753290,d,1.073,a+h*.061,.358,.011,.013);s(12822358,d,.331,a+.333,.431,.025)}for(let c of Pt){let d=r+c*(l/2-.048);e(14194738,[d,.327,a+.328],[d,.601,a+.328],.036,.033),e(3753290,[d,.491,a+.328],[d,.548,a+.328],.037)}}function J0({box:n,rod:e,shade:t,lamps:i},s,r){let c=(d,h,f)=>[s+Math.cos(d*Math.PI/8)*h,f,r+Math.sin(d*Math.PI/8)*h];t(s,r,1.367,1.24,.86,.24),e(9210494,[s,.23,r],[s,.31,r],.895,.875,28),e(5861489,[s,.31,r],[s,1.559,r],.095,.095,12);for(let d=0;d<16;d++){let h=c(d,.781,1.848);if(e(5861489,h,c(d+1,.781,1.848),.053,.053,5),e(10003618,h,c(d,.781,2.044),.014,.014,5),e(14194738,c(d,.781,2.044),c(d+1,.781,2.044),.015,.015,5),d%2)continue;let f=c(d,.619,.307),p=c(d,.518,1.849);e(5861489,f,p,.058,.045,6),e(3753290,f,c(d,.619,.396),.097,.097,6),e(10003618,f,c(d+2,.518,1.849),.019,.019,5),e(5861489,p,c(d+2,.619,.307),.017,.017,5),e(5861489,p,h,.043,.043,6)}for(let[d,h,f,p,m]of[[1.405,.466,.119,.661,12174784],[1.871,.836,.661,.661,12174784],[2.707,.036,.704,.704,4356219],[2.743,.206,.704,.094,7704716],[2.949,.069,.094,.094,5861489],[3.018,.029,.142,.123,10003618],[2.293,.161,.664,.664,4356219],[2.48,.036,.664,.664,4356219]])e(m,[s,d,r],[s,d+h,r],f,p,32);for(let d=0;d<16;d++)e(10003618,c(d,.683,2.75),c(d,.111,2.951),.014,.014,5);for(let d of Pt)n(5861489,s+d*.083,1.175,r+.839,.018,1.757,.024);for(let d=0;d<14;d++)n(10003618,s,.367+d*.123,r+.843,.183,.016,.017);i.box(16741170,s,3.084,r,.051,.077,.051)}function ks({box:n,rod:e,shade:t,lamps:i,glow:s},r,a,o=1){let l=a+o*.38;t(r,a,.181,.177,.74),e(8947320,[r,.235,a],[r,.393,a],.087,.073),e(6781307,[r,.39,a],[r,1.892,a],.031,.02),e(10003618,[r,1.845,a],[r,1.994,l],.018),n(3753290,r,1.994,l,.226,.059,.285,-o*.168),i.box(16768920,r,1.961,l,.189,.023,.244,-o*.168),s(r,l+o*.243,.818,.742,.26,.247)}function K0({face:n,box:e,rod:t,lamps:i,shade:s}){let p=[-1,1],m=[[-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],[-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],[.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],[1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],[2.035,.014,-.285,.218]],v=[[.48,.48,1,6959145],[.54,.72,.85,8467498],[.66,.89,.63,9911857],[.805,.967,.42,11553846],[.884,.989,.31,2503479],[.934,1,.25,5399145],[1.095,1,.12,6386041],[1.242,1,0,2503479],[1.286,1.015,0,10069410]],g=m.map(([A,L,S,C])=>v.map(([k,N,O])=>[A+S*O,k+C*(1-O),L*N])),u=([A,L,S])=>[A,L,-S],x=(A,L,S)=>A.map((C,k)=>C+(L[k]-C)*S);for(let A of p){let L=A===1?g:g.map(k=>k.map(u)),S=(k,N,O,U,z)=>A===1?n(k,N,O,U,z):n(k,O,N,z,U);for(let k=1;k<L.length;k++){let N=L[k-1],O=L[k];for(let H=1;H<v.length;H++){let pe=function(Y,ne,Te,X,me,Z=.002){function ue(Me,Re){let be=x(x(N[H-1],O[H-1],Me),x(N[H],O[H],Me),Re);return be[2]+=A*Z,be}S(Y,ue(ne,Te),ue(ne+X,Te),ue(ne+X,Te+me),ue(ne,Te+me))},V=v[H-1][3];if(S(V+k%3*131586,N[H-1],O[H-1],O[H],N[H]),!(H<3||H===5||H===8)&&(pe(4341048,0,0,.018,1),pe(H<5?7484201:4412508,0,0,1,.045),(k+3*H+A)%7===0&&k<11&&(pe(4538172,.13,.1,.72,.78,.005),pe(H<5?12279876:9016466,.15,.14,.68,.7,.008),pe(10858412,.15,.81,.68,.035,.01)),H===7&&k<12)){let Y=.13+k*7%11*.058;pe(8671549,Y,.35,.04,.65,.005),pe(9921611,Y+.05,.71,.028,.29,.005),pe(2503479,.29,.67,.31,.18,.009)}}let U=N.at(-1),z=O.at(-1);t(2503479,U,z,.022,.022,6),(k%2||k>8)&&t(10858412,U,[U[0],U[1]+.139,U[2]],.009,.009,5);for(let H of[.075,.14])t(H>.1?14211530:10858412,[U[0],U[1]+H,U[2]],[z[0],z[1]+H,z[2]],.007,.007,5);A===1&&(n(6911607,u(U),U,z,u(z)),n(2503479,N[0],u(N[0]),u(O[0]),O[0]))}let C=A===1?L.at(-1):L[0];for(let k=1;k<C.length;k++)n(v[k-1][3],C[k-1],u(C[k-1]),u(C[k]),C[k])}e(14211530,.32,1.475,0,1.22,.38,.802),e(5399145,.32,1.325,0,1.24,.078,.817),e(2503479,.39,1.665,0,1.24,.048,.974),e(14211530,.39,1.7,0,1.25,.041,.982);function b(A,L,S,C){return[[L,A,-S+.119],[L,A,S-.119],[L-.119,A,S],[C+.071,A,S],[C,A,S-.071],[C,A,-S+.071],[C+.071,A,-S],[L-.119,A,-S]]}let w=b(1.718,.884,.361,-.026),_=b(1.803,.884,.361,-.026),M=b(1.974,.956,.397,-.048),I=b(1.974,1.017,.449,-.094),P=b(2.014,1.017,.449,-.094),y=b(2.029,1.008,.44,-.085),E=[4,1,5,1,4,1,5,1];for(let A=0;A<8;A++){let L=(A+1)%8;for(let[C,k,N]of[[w,_,14211530],[M,I,2503479],[I,P,14211530],[P,y,10858412]])n(N,C[A],k[A],k[L],C[L]);n(7832705,[.45,2.029,0],y[L],y[A]),t(14211530,y[A],y[L],.011,.011,5);let S=(C,k)=>x(x(_[A],_[L],C),x(M[A],M[L],C),k);for(let C=0;C<E[A];C++){let k=(N,O)=>S((C+N)/E[A],O);if(n([2638672,3166300,2178377][(A+C)%3],k(0,0),k(0,1),k(1,1),k(1,0)),t(14211530,k(0,0),k(0,1),.011,.011,5),t(2503479,k(.083,0),k(.083,1),.005,.005,4),A===0){let N=(O,U)=>{let z=k(O,U);return z[0]+=.006,z};t(2503479,N(.3,.98),N(.62,.42),.005,.005,4),t(2503479,N(.43,.12),N(.78,.7),.006,.006,4)}}t(5399145,_[A],_[L],.012,.012,5),t(2503479,M[A],M[L],.014,.014,5)}e(5266521,.171,2.033,0,.425,.006,.176);for(let A=0;A<6;A++)e(9145726,.012+A*.048,2.038,0,.012,.005,.16);e(2503479,.654,2.046,0,.308,.036,.256),e(11646377,.654,2.07,0,.294,.021,.239);for(let A of p){e(5399145,.654+A*.112,2.087,.114,.047,.016,.033),e(10858412,.654+A*.038,2.095,-.065,.013,.032,.016);let L=A>0?.106:.236,S=A*.35;t(5399145,[L,2.029,S],[L,2.066,S],.034,.027),t(14211530,[L,2.066,S],[L-.025,2.323+A*.058,S],.009,.003,5),t(2503479,[L,2.04,S],[.364,2.04,A*.154],.007,.007,5),t(10858412,[.364,2.04,A*.154],[.364,2.235,0],.01,.01,5);let C=A>0?.58:.73;t(2503479,[C,2.027,A*.266],[C,2.09,A*.266],.052,.049,10),t(14211530,[C,2.086,A*.266],[C,2.11,A*.266],.073,.048,10);for(let k of[.1,.53,.886])t(10858412,[k,1.72,A*.479],[k,1.854,A*.479],.008,.008,5);t(10858412,[.1,1.854,A*.479],[.886,1.854,A*.479],.009,.009,5),e(5399145,.326,2.05,A*.302,.131,.04,.112);for(let k=-2;k<=2;k++)e(10858412,.326+k*.023,2.077,A*.302,.013,.016,.105);e(5399145,-.094,1.478,A*.407,.186,.292,.019),e(10858412,-.094,1.477,A*.42,.152,.26,.014),e(2111301,-.094,1.532,A*.43,.101,.089,.01),e(15181109,-.04,1.444,A*.438,.044,.012,.019),i.box(16763526,-.092,1.613,A*.438,.083,.025,.038);for(let k of[.21,.43,.65])t(10858412,[k,1.51,A*.4],[k,1.51,A*.42],.07,.07,10),t(2111301,[k,1.51,A*.418],[k,1.51,A*.43],.052,.052,10);e(15181109,-.414,1.599,A*.257,.21,.62,.205);for(let k=0;k<5;k++)e(5399145,-.414,1.695+k*.035,A*.363,.168,.017,.012);t(2503479,[-.414,1.903,A*.257],[-.443,2.042,A*.257],.079,.072,10);for(let k of[-1.64,-.83,.74,1.38]){let N=k>1?1.366:1.29,O=A*(k>1?.324:.462);e(5399145,k,N,O,.198,.032,.125);for(let U of[-.054,.054])t(2503479,[k+U,N,O],[k+U,N+.088,O],.031),t(5399145,[k+U,N+.083,O],[k+U,N+.101,O],.044)}}t(10858412,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);for(let A of p)t(10858412,[-.137,1.721,A*.081],[-.092,2.06,A*.081],.01,.01,5);for(let A=0;A<5;A++){let L=-.129+A*.009,S=1.78+A*.064;t(5399145,[L,S,-.081],[L,S,.081],.008,.008,5)}e(2503479,1.34,1.367,0,.38,.082,.367,0,0,.133);for(let A of p){let L=A*.103;t(5399145,[1.336,1.38,L],[1.336,1.444,L],.088,.088,10);for(let S=0;S<4;S++){let C=1.444+S*.018;t(9929829,[1.336,C,L],[1.336,C+.015,L],.071,.071,10)}t(15181109,[1.336,1.513,L],[1.336,1.531,L],.087,.087,12),t(5399145,[1.336,1.531,L],[1.336,1.549,L],.033)}e(2503479,-1.467,1.307,0,.625,.06,.686),e(10858412,-1.467,1.349,0,.596,.04,.647);for(let A=-3;A<=3;A++)e(5399145,-1.467+A*.073,1.375,0,.027,.022,.598);for(let A of p)e(5399145,-.891,1.373,A*.211,.27,.167,.048),t(15181109,[-.891,1.462,A*.144],[-.891,1.462,A*.185],.161,.161,16);t(2503479,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);for(let A=-4;A<=4;A++)t(7695189,[-.891,1.462,A*.03-.01],[-.891,1.462,A*.03+.01],.121,.121,12);t(10858412,[.364,2.029,0],[.364,2.318,0],.024,.016),t(5399145,[.364,2.029,0],[.364,2.087,0],.05,.039),t(14211530,[.364,2.318,-.178],[.364,2.318,.178],.023),i.box(16755781,.364,2.367,0,.044,.061,.044);for(let A of p){let L=A>0?-1.54:-1.18,S=A*.93,C=.65;s(L+.975,S,1.36,.272,.48),e(5399145,L+.975,.752,S,2.03,.048,.289),e(15181109,L+.975,.794,S+A*.144,2.03,.062,.017);for(let k=0;k<4;k++){let N=L+C*k;for(let U of p){let z=S+U*.132;e(2503479,N,.264,z,.099,.048,.093),t(10858412,[N,.265,z],[N,U===A?1.131:.804,z],.015,.015,6)}let O=S+A*.132;if(k<3)for(let U of[.298,.727])t(10858412,[N,U,O],[N+C,1.025-U,O],.01,.01,5)}for(let k of[.96,1.113])t(15181109,[L,k,S+A*.132],[L+1.95,k,S+A*.132],.013,.013,6);for(let k of[-.078,.078])t(10858412,[L-.24,.25,S+k],[L,.82,S+k],.013);for(let k=1;k<=5;k++)t(10858412,[L-.24+k*.04,.25+k*.095,S-.078],[L-.24+k*.04,.25+k*.095,S+.078],.011);e(12210478,L+.35,.862,S,.23,.17,.162),e(2503479,L+.35,.914,S,.234,.018,.168)}}var Jd=2*Math.PI,cs=[-1,1],lr=6648140,Ei=4871737,y_=5793087,w_=3884333,__=11774600,M_=11050096,Gn=3160896,$a=6648694,ml=10003618,ul=3753290,Q0=12104609,jd=9407357,S_=15198434,E_=14080726,T_=1054492,Kd=n=>new $(...n),Qd=n=>(n=Math.min(1,Math.max(0,n)),n*n*(3-2*n));function Ap(n,e,t,[i,s,r]){let a=Math.cos(t),o=Math.sin(t);return[n+a*i+o*r,.24+s,e+a*r-o*i]}function Zd(n,e,t,i=[e-.32,e-.6,-e+.58,-e+.3]){let{box:s,shade:r}=n,a=-e;r(0,0,.39,e*1.5,.84);for(let o of i)or(n,o,.232,.1,.072);s(Gn,0,.15,0,.27,.085,e*1.95),s(t,0,.218,-.12,.462,.03,e*1.62),hl(n,e,.224,.35,.535,e-.34,.05,t),s(t,0,.226,e-.2,.44,.07,.36),s(Ei,0,.36,e-.5,.43,.25,.2);for(let o=-2;o<=2;o++)s(Gn,0,.488,e-.5+o*.032,.3,.008,.012);for(let o of cs)for(let l of[e-.46,a+.44])s(Ei,o*.212,.238,l,.058,.014,.52);return a}function Rp({box:n,rod:e},t){for(let i of t)for(let s of cs)e($a,[s*.252,.02,i],[s*.252,.215,i],.016),n(Gn,s*.252,.012,i,.078,.02,.078)}function A_(n,e){let t=n(),i=.069,s=1.08,r=.262,a=[-(.035+i),-(.043+3*i)];for(let o of a)for(let l of cs){let c=l*(i+.004);t.rod(y_,[c,.02-r,o],[c,s-r,o],i,i,12);for(let d of[.13,.52,.92])t.rod(w_,[c,d-r,o],[c,d-r+.03,o],i+.007,i+.007,12);t.rod(__,[c,s-r,o],[c,s-r+.008,o],i*.86,i*.86,12)}return t.box(Ei,0,s*.42-r+.08,-.02,.29,s*.8,.026),t.box(Gn,0,.012-r,(a[0]+a[1])/2,.31,.022,.31),t.mesh("Launch canisters",e)}function R_(n,e){let t=n(),i=.46,s=.51,r=.38,a=Math.sin(r),o=Math.cos(r),l=[.31,.17],c=(d,h,f)=>[d,l[0]+h*o+f*a,l[1]-h*a+f*o];t.box(lr,0,.15,0,.44,.3,.42),t.box(Ei,0,.306,0,.38,.012,.36),t.box(Ei,...c(0,s/2,0),i,s,.05,-r);for(let d=0;d<5;d++)for(let h=0;h<5;h++)t.box((d+h)%2?9477244:8161386,...c((d-2)*.086,.045+h*.105,.028),.08,.098,.008,-r);t.box(9477244,...c(0,s+.03,.005),i*.82,.04,.03,-r);for(let d of cs)t.rod(Gn,[d*.15,.3,-.17],c(d*.15,s*.78,-.03),.011);return t.rod(Gn,[0,.32,.2],[0,.36,.37],.009),t.box(Ei,0,.365,.385,.07,.05,.05),t.mesh("Engagement radar",e)}function C_(n,e){let t=n();t.rod($a,[0,0,0],[0,.3,0],.03,.024),t.box(Gn,0,.31,0,.12,.05,.1),t.box(Ei,0,.5,.03,.92,.34,.022,-.17);for(let i=0;i<7;i++)t.box(9148280,0,.37+i*.043,.052-i*.0074,.9,.012,.012,-.17);for(let i of cs)t.box(Gn,i*.455,.5,.03,.014,.36,.04,-.17);return t.rod(Gn,[0,.33,-.02],[0,.6,-.06],.012),t.mesh("Acquisition radar",e)}function I_({box:n,shade:e,rand:t},i,s,r,a){let o=Math.hypot(r-i,a-s),l=Math.max(1,Math.round(o/.19));e((i+r)/2,(s+a)/2,Math.abs(r-i)/2+.2,Math.abs(a-s)/2+.2,.6);for(let c=0;c<l;c++){let d=(c+.5)/l,h=i+(r-i)*d,f=s+(a-s)*d,p=.19+.03*t();n(new tt(M_).multiplyScalar(.9+.18*t()),h,.24+p/2,f,.175,p,.175),n(ml,h,.24+p-.004,f,.182,.008,.182)}}function tg(n){let{box:e,rod:t,shade:i,strip:s,group:r,batch:a,finish:o,surface:l}=n,c=Math.PI,d=[[-1.6,.95],[1.6,.95],[-2.3,-1.25],[2.3,-1.25]],h=A_(a,o),f=[];for(let[C,k]of d){let N=Ga(n,C,k,c),O=Zd(N,.845,lr);for(let H of cs)N.box(Ei,H*.1,.262,-.05,.04,.06,1.02),N.box(Ei,H*.2,.165,-.02,.06,.09,.42),N.box(Gn,H*.17,.262,O+.13,.05,.085,.07);Rp(N,[O+.1,.12]);let U=h.clone();U.position.set(...Ap(C,k,c,[0,.262,O+.13])),U.rotation.order="YXZ",U.rotation.y=c,f.push(U),r.add(U);let z=Math.sign(C)*.5;I_(n,C+z,k-.8,C+z,k+.95)}let p=Math.PI/2,m=0,v=-.75,g=Ga(n,m,v,p),u=Zd(g,.845,lr);g.box(lr,0,.362,.02,.44,.258,.62),g.box(Ei,0,.497,.02,.36,.012,.5);for(let C of cs)g.box(Gn,C*.222,.36,.02,.006,.19,.2);g.rod(Gn,[0,.232,u+.33],[0,.262,u+.33],.205,.205,16),Rp(g,[u+.08,.36]);let x=R_(a,o);x.position.set(...Ap(m,v,p,[0,.262,u+.33])),r.add(x);let b=-Math.PI/2,w=.1,_=1.1,M=Ga(n,w,_,b),I=Zd(M,.72,lr,[.4,-.2,-.42]);M.box(lr,0,.33,-.02,.44,.2,.5),M.rod(Gn,[0,.232,I+.24],[0,.3,I+.24],.12,.1,12),Rp(M,[I+.08,.2]);let P=C_(a,o);P.position.set(...Ap(w,_,b,[0,.3,I+.24])),r.add(P);let y=Ga(n,.45,-2.3,p),E=Zd(y,.72,lr,[.4,-.2,-.42]);y.box(lr,0,.4,-.2,.45,.34,.86),y.box(Ei,0,.576,-.2,.4,.012,.78),y.box(Gn,.228,.37,-.38,.006,.24,.14);for(let C of[-.16,.16])y.rod(ml,[C,.57,E+.12],[C,1.02,E+.12],.006,.003,5);i(-1.35,-2.3,.42,.3,.8),e(Ei,-1.35,.24+.2,-2.3,.62,.26,.36),e(Gn,-1.35,.24+.34,-2.3,.5,.02,.28),t($a,[-1.6,.24+.33,-2.3],[-1.6,.24+.47,-2.3],.022);for(let C of cs)t(2106664,[-1.35,.24+.07,-2.3+C*.2],[-1.35,.24+.07,-2.3+C*.16],.07,.07,10);let A=1909542;s(A,-.45,.24+.006,-2.3,1.5,.02,l.marking),s(A,.2,.24+.006,-1.5,.02,1.2,l.marking),s(A,0,.24+.006,-.2,4.4,.02,l.marking);for(let[C,k]of d)s(A,C,.24+.006,(k-.2)/2,.02,Math.abs(k+.2)+.02,l.marking);ks(n,-3.05,-2.9,1),ks(n,3.05,-2.9,1),n.pennant(2.78,1.93,1.12,.5);let L=150,S=C=>{let k=(C%L+L)%L/L;return(k<.55?0:k<.65?Qd((k-.55)/.1):k<.85?1:k<.95?1-Qd((k-.85)/.1):0)*Math.PI/2};return r.userData.animate=C=>{f[0].rotation.x=S(C),f[3].rotation.x=S(C+L/2),x.rotation.y=p+.2+.8*Math.sin(C*.21),P.rotation.y=b+C*.63},new bn(Kd([-2.86,.24,-2.62]),Kd([2.86,1.42,2.12]))}function P_(n,e,t,i,s,r){let a=[];for(let l=0;l<=t;l++){let c=Math.PI/2*l/t,d=[];for(let h=0;h<i;h++){let f=Jd*h/i;d.push([e*Math.cos(c)*Math.sin(f),e*Math.sin(c),e*Math.cos(c)*Math.cos(f)])}a.push(d)}let o=[0,e,0];for(let l=0;l<t;l++)for(let c=0;c<i;c++){let d=(c+1)%i,h=Jd*(c+.5)/i,f=Math.min(h,Jd-h);if(Math.PI/2*(l+.5)/t>r&&(f<s/2||l===t-1&&f>Math.PI-s))continue;let m=c%2?S_:E_;l===t-1?n.smoothFace(m,a[l][c],a[l][d],o):n.smoothFace(m,a[l][c],a[l][d],a[l+1][d],a[l+1][c])}}function eg({batch:n,finish:e,group:t,rod:i},[s,r,a],o,l){let d=Jd*3/28;i(T_,[s,r-.01,a],[s,r+o*.8,a],o*.9,o*.42,16);let h=new wt;h.position.set(s,r,a);let f=n();P_(f,o,6,28,d,.2);for(let g of cs){f.box($a,g*o*.34,o*.3,0,o*.07,o*.6,o*.3);let u=d/2;f.box(ml,g*o*Math.sin(u),o*.62,o*.7,o*.035,o*.75,o*.035,-.72)}h.add(f.mesh("Dome",e));let p=n();p.rod(13883090,[0,0,-o*.3],[0,0,o*1.04],o*.21,o*.21,14),p.rod(9344658,[0,0,o*1.04],[0,0,o*1.07],o*.23,o*.23,14),p.rod(1451052,[0,0,o*1.07],[0,0,o*1.075],o*.18,o*.18,14),p.box($a,0,0,0,o*.62,o*.2,o*.2);let m=p.mesh("Beam director",e);h.add(m);let v=null;if(l){let g=n();g.rod(16767392,[0,0,o*1.08],[0,0,13],.007,.005,6),g.rod(11883036,[0,0,o*1.08],[0,0,13],.024,.016,8),v=g.mesh("Laser beam",new Bn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:es,toneMapped:!1})),v.frustumCulled=!1,m.add(v)}return t.add(h),{mount:h,scope:m,light:v}}function ng(n){let{box:e,rod:t,shade:i,strip:s,lamps:r,glow:a,surface:o}=n,l=-.6,c=-.9,d=2.6,h=1.3,f=.62,p=.24+f,m=c+h/2;i(l,c,d*.6,h*.82,.82),e(Q0,l,.24+f/2,c,d,f,h),e(jd,l,p+.022,c,d+.05,.044,h+.05),e(7172458,l,p+.047,c,d-.12,.008,h-.12),e(ul,l,.24+.04,c,d+.02,.08,h+.02),e(9974085,l-d*.36,.24+.22,m+.012,.2,.4,.024),r.box(16764290,l-d*.36,.24+.47,m+.03,.16,.03,.04),a(l-d*.36,m+.14,.3,.36,.22);for(let w=0;w<5;w++){let _=l-d*.2+w*.31;e(ul,_,.24+.36,m+.008,.2,.17,.016),w%2?r.box(12687459,_,.24+.36,m+.018,.17,.14,.008):e(2377045,_,.24+.36,m+.018,.17,.14,.008)}for(let w=0;w<2;w++){let _=l-.95+w*.42;e(8227464,_,p+.11,c-.25,.3,.13,.26),t(1846063,[_,p+.175,c-.25],[_,p+.18,c-.25],.09,.09,12)}for(let w=0;w<7;w++)e(ml,l-d/2-.012,.24+.07+w*.085,c+.3,.02,.012,.13);for(let w of cs)e(ul,l-d/2-.014,.24+f/2,c+.3+w*.07,.012,f,.012);let v=[l+.72,p+.24,c],g=.46;t(jd,[v[0],p+.04,c],[v[0],v[1],c],g+.025,g+.025,28),t(7828843,[v[0],v[1]-.02,c],[v[0],v[1],c],g+.04,g+.04,28);let u=eg(n,v,g,!0),x=[1.95,.24+.52,.55];i(x[0],x[2],.5,.5,.8),e(Q0,x[0],.24+.24,x[2],.5,.48,.5),e(jd,x[0],.24+.5,x[2],.56,.04,.56);for(let w=0;w<5;w++)e(ml,x[0]+.26,.24+.06+w*.085,x[2],.012,.012,.12);t(jd,[x[0],.24+.5,x[2]],[x[0],x[1],x[2]],.245,.245,20);let b=eg(n,x,.23,!1);pl(n,-.95,-2.5,3);for(let w of[-1.4,-.5])t(8227464,[w,.24+.06,-2.2],[w,.24+.06,c-h/2],.03,.03,8),t(8227464,[w,.24+.06,c-h/2+.01],[w,.24+.3,c-h/2+.01],.03,.03,8);i(1.75,-2.4,.8,.36,.84),e(6122322,1.75,.24+.2,-2.4,1.1,.4,.42);for(let w=-6;w<=6;w++)e(5069381,1.75+w*.08,.24+.2,-2.188,.012,.36,.008);e(ul,1.75,.24+.41,-2.4,1.02,.02,.36),t($a,[2.1,.24+.4,-2.4],[2.1,.24+.6,-2.4],.03,.026),i(1.75,-1.6,.62,.24,.8),t(13225410,[1.3,.24+.2,-1.6],[2.2,.24+.2,-1.6],.13,.13,16);for(let w of[1.45,2.05])e(ul,w,.24+.06,-1.6,.06,.12,.24);s(1909542,1.75,.24+.006,-2,.02,.5,o.marking),s(1909542,.95,.24+.006,-1.75,1.6,.02,o.marking);for(let w=0;w<9;w++)s(14004810,l-.96+w*.24,.24+.006,.15,.1,.5,o.marking);for(let w of[-.12,.42])s(14004810,l,.24+.006,w,2.06,.03,o.marking);return ci(n,"van",-2.5,.75),ks(n,2.75,-2.9,1),ks(n,-2.9,-2.9,1),n.pennant(2.62,1.9,1.1,.5),n.group.userData.animate=(w,_)=>{let M=.35+1.05*Math.sin(w*.045)+.25*Math.sin(w*.017),I=1+.3*Math.sin(w*.071+.6);for(let{mount:E,scope:A}of[u,b])E.rotation.y=M,A.rotation.x=-I;let P=(w%200+200)%200,y=Qd((P-20)/5)*(1-Qd((P-110)/5));u.light.material.opacity=y*(.32+.68*_),u.light.visible=y>.01},new bn(Kd([-2.72,.24,-2.86]),Kd([2.72,1.58,1.2]))}var Ls=2*Math.PI,Vt=3753290,eh=2304814,ds=10003618,k_=14867390,rg=9858374,qa=14194738,ag=10044978,Cp=9974085,og=15854038,Xt=[-1,1],Ti=n=>new $(...n),qt={slab:1,grass:2,road:3,lane:4,marking:5,concrete:6};function ig(){let n=new Tn({vertexColors:!0,side:tn,roughness:.74});return n.onBeforeCompile=e=>{let t=`varying vec3 shoreUV;
varying vec2 shoreFinish;
`;e.vertexShader=`attribute float shoreKind;
`+t+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      shoreUV = vec3(abs(normal.x) > .75 ? position.z : position.x,
                     abs(normal.y) > .65 ? position.z : position.y, position.y);
      shoreFinish = vec2(abs(normal.y),shoreKind);`),e.fragmentShader=t+`
      float fleck(vec2 q) {
        vec3 r=fract(q.xyx*vec3(.1131,.1217,.1061));
        r+=dot(r,r.zxy+17.73);
        return fract((r.x+r.y)*r.z);
      }
      float mottling(vec2 p) {
        vec2 i=floor(p), f=smoothstep(0.,1.,fract(p));
        return mix(mix(fleck(i),fleck(i+vec2(1,0)),f.x),
                   mix(fleck(i+vec2(0,1)),fleck(i+1.),f.x),f.y)-.5;
      }
    `+e.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      vec2 uvShore = shoreUV.xy;
      float patches=mottling(uvShore*3.7);
      float pixelSpan=length(fwidth(uvShore));
      float detail=1.-smoothstep(.004,.015,pixelSpan);
      float grit=mottling(uvShore*185.)*detail;
      float wet=1.-smoothstep(.055,.21,shoreUV.z+.065*patches+.018*grit);
      float wear;
      int kind=int(shoreFinish.y+.5);
      if(kind!=0) {
        // World-aligned layers cross the old slab edges. Fade fine aggregate
        // with pixel footprint, keeping broad patches visible at a distance.
        float broad=mottling(uvShore*1.13);
        float mid=mottling(uvShore*11.7);
        float stone=mottling(uvShore*43.)*(1.-smoothstep(.012,.044,pixelSpan));
        float field=.55*broad+.27*patches+.18*mid;
        float stain=smoothstep(.105,.31,field+.16*stone+.08*grit);
        wear=.19*mid+.22*stone-.25*stain;
        wet=.37*stain;
        if(kind==${qt.grass}) {
          // Mixed green and sun-dried grass, with bare earth alongside
          // the maintenance paths. Never draw paving seams across turf.
          vec2 path=abs(uvShore-vec2(0.,-1.139));
          float verge=min(path.x,max(path.y,path.x-1.88))-.226;
          float dirt=1.-smoothstep(-.022,.122,verge+.077*mid+.049*stone);
          float dry=smoothstep(-.23,.34,field+.15*mid+.11*stone);
          diffuseColor.rgb=mix(vec3(.078,.111,.061),vec3(.196,.184,.101),dry);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.153,.091),.68*dirt);
          wear=.24*mid+.29*stone+.09*grit;
          wet=.14*stain;
        } else if(kind==${qt.road} || kind==${qt.lane}) {
          // Paired wheel paths follow the two coastal lanes or the single
          // drive to the quay. Abrasion fades along each stretch of road.
          bool mainRoad=kind==${qt.road};
          float across=mainRoad ? abs(uvShore.y+4.85)-.293 : abs(uvShore.x)-2.945;
          float gap=abs(abs(across+.032*broad+.013*mid)-.133);
          float tracks=1.-smoothstep(.011,.082,gap+.015*stone);
          float shoulder=smoothstep(.231,.317,abs(across)+.018*stone);
          wear+=.11*broad+.19*shoulder-(.21+.32*field)*tracks;
          wet+=.08*tracks;
        } else if(kind==${qt.marking}) {
          float bare=smoothstep(.08,.38,.38*mid+.59*stone+.36*grit+.21*patches);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.093,.087),.13+.77*bare);
        } else if(kind==${qt.slab}) {
          // Chips along the joints catch moisture on the concrete apron.
          vec2 size=vec2(.85,.8125);
          vec2 cell=fract((uvShore-vec2(0.,2.5))/size);
          vec2 edge=min(cell,1.-cell)*size;
          float joint=1.-smoothstep(.001,.016,min(edge.x,edge.y)+.012*stone+.007*grit);
          wet+=.19*joint;
          wear+=.15*broad-.23*joint;
        }
        grit*=.52;
      } else {
        // Sheet weathering. Separate roof bleaching and long rust runs on
        // vertical steel. Broader oxidation survives zooming out.
        float fine=1.-smoothstep(.012,.04,pixelSpan);
        float runs=mottling(uvShore*vec2(54.,5.8)) * fine;
        float salt=4.*wet*(1.-wet)*smoothstep(-.18,.33,runs+.3*grit);
        float ox=mottling(uvShore*vec2(22.,3.1))+.38*runs+.16*grit;
        float roof=smoothstep(.67,.94,shoreFinish.x);
        float bleach=mottling(uvShore*vec2(15.,9.));
        float rust=smoothstep(.24,.59,ox+.42*patches);
        rust*=mix(.65,.23,roof)*smoothstep(.029,.219,dot(diffuseColor.rgb,vec3(.24,.59,.17)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.173,.074,.035),rust);
        diffuseColor.rgb+=vec3(.056,.054,.05)*salt;
        wear=mix(.29*runs-.12*rust,.36*bleach-.16*rust,roof);
        roughnessFactor-=roof*.13;
      }
      vec3 worn=diffuseColor.rgb*max(.15,1.+.28*patches+wear+.35*grit-.5*wet);
      diffuseColor.rgb=mix(worn,vec3(dot(worn,vec3(.24,.60,.16))),.14);
      roughnessFactor=clamp(roughnessFactor+.26*patches+.12*grit+.19*wear-.38*wet,.2,1.);
    `)},n}function Wa(){let n=[],e=[],t=[],i=[],s=new tt,r=new Map;function a(p,m,v,g,u){let x=n.length/3;s.set(p);for(let b of u?[m,v,g,u]:[m,v,g])n.push(...b),e.push(s.r,s.g,s.b);t.push(x,x+1,x+2),u&&t.push(x,x+2,x+3)}function o(p,...m){let v=n.length/3;a(p,...m),m.forEach((g,u)=>{r.has(g)||r.set(g,[]),r.get(g).push(v+u)})}function l(p,m,v){m.forEach((g,u)=>{let x=(u+1)%m.length;a(p,g,m[x],v[x],v[u])})}function c(p,m,v,g,u,x,b,w=0,_=0,M=0){let I=w||_||M?new ni(w,_,M,"YXZ"):null;function P(A,L,S){let C=new $(A*u/2,L*x/2,S*b/2);return I&&C.applyEuler(I),[m+C.x,v+C.y,g+C.z]}let[y,E]=Xt.map(A=>[P(-1,A,-1),P(-1,A,1),P(1,A,1),P(1,A,-1)]);l(p,y,E),a(p,...y.reverse()),a(p,...E)}function d(p,m,v,g,u=g,x=8){let b=Ti(v).sub(Ti(m)).normalize(),w=Ti(Math.abs(b.y)>.9?[1,0,0]:[0,1,0]).cross(b).normalize(),_=b.clone().cross(w),M=[],I=[];for(let P=0;P<x;P++){let y=P*Ls/x,E=w.clone().multiplyScalar(Math.cos(y)).addScaledVector(_,Math.sin(y));M.push(Ti(m).addScaledVector(E,g).toArray()),I.push(Ti(v).addScaledVector(E,u).toArray())}l(p,M,I);for(let P=2;P<x;P++)a(p,M[0],M[P],M[P-1]),a(p,I[0],I[P-1],I[P])}function h(p,m){let v=new _t;if(v.setAttribute("position",new ot(n,3)),v.setAttribute("color",new ot(e,3)),i.length){let w=new Uint8Array(n.length/3);for(let[_,M]of i)w.fill(M,_,_+4);v.setAttribute("shoreKind",new vn(w,1))}v.setIndex(t),v.computeVertexNormals();let g=v.attributes.normal,u=new $,x=new $;for(let w of r.values()){u.set(0,0,0);for(let _ of w)u.add(x.fromBufferAttribute(g,_));u.normalize();for(let _ of w)g.setXYZ(_,u.x,u.y,u.z)}let b=new ft(v,m);return b.name=p,b.castShadow=b.receiveShadow=!m.isMeshBasicMaterial,b}function f(p,m,v,g,u,x,b=0){b&&i.push([n.length/3,b]),a(p,[m-u/2,v,g-x/2],[m-u/2,v,g+x/2],[m+u/2,v,g+x/2],[m+u/2,v,g-x/2])}return{face:a,smoothFace:o,bridge:l,box:c,rod:d,mesh:h,strip:f}}function sg(n=!1){let e=[],t=[],i=[],s=n?[1,.61,.28]:[.008,.015,.021];function r(o,l,c,d,h=.5,f=.24+.004){let p=e.length/3;e.push(o,f,l),t.push(...s,h);for(let m=0;m<20;m++)e.push(o+c*Math.cos(Ls*m/20),f,l+d*Math.sin(Ls*m/20)),t.push(...s,0),i.push(p,p+1+(m+1)%20,p+1+m)}function a(){let o=new _t;o.setAttribute("position",new ot(e,3)),o.setAttribute("color",new ot(t,4)),o.setIndex(i);let l=new ft(o,new Bn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:n?es:Es}));return l.name=n?"Apron light":"Contact shadows",n&&(l.renderOrder=1),l}return{shade:r,mesh:a}}function nh({group:n,rod:e,shade:t},i,s,r,a){let o=.24+r;t(i,s,.143,.143),e(Vt,[i,.24,s],[i,.24+.085,s],.075,.042),e(ds,[i,.24+.07,s],[i,o,s],.019,.011),e(qa,[i,o,s],[i,o+.033,s],.022,.017);let l=Wa();for(let h=0;h<14;h++){let f=h/14,p=(h+1)/14;l.face(h===3||h===4?og:Cp,[f,0,0],[p,0,0],[p,1,0],[f,1,0])}let c=l.mesh("Relief pennant",new Tn({side:tn,vertexColors:!0,roughness:1}));c.position.set(i,o-.024,s),c.scale.setScalar(a);let d=c.geometry;d.setAttribute("pattern",d.attributes.position.clone()),d.attributes.position.setUsage(sl),d.boundingSphere=new yi(Ti([.5,-.25,.15]),.73),n.add(c)}function L_(n,e){let{position:t,pattern:i}=n.attributes;for(let s=0;s<t.count;s++){let r=i.getX(s),a=i.getY(s),o=r*9-e*4+.55*a;t.setXYZ(s,.91*r,-a*(.52-.21*r)-.08*r+.045*r*Math.cos(o),r*(.27+.12*Math.sin(o)+.06*Math.sin(o*1.8)))}t.needsUpdate=!0,n.computeVertexNormals()}function th({box:n,shade:e},t,i){e(t,i,.42,.35,.69);for(let s of Xt)n(rg,t+s*.136,.24+.029,i,.056,.055,.37);for(let s=0;s<5;s++)n(12292457,t,.24+.064,i+(s-2)*.077,.461,.021,.067);for(let s of Xt)for(let r of Xt)for(let a=0;a<2;a++)n(a?og:13089171,t+s*.109,.24+.132+a*.119,i+r*.087,.211,.115,.169);for(let s of Xt)n(Cp,t+s*.123,.24+.192,i,.035,.249,.352);n(qa,t,.24+.317,i,.105,.005,.062)}function D_(n){let{box:e,rod:t,face:i,shade:s,rand:r,strip:a}=n,o=[7880242,5465701,4413796,9327419,7764338,2969933,10525058];function l(d,h,f){s(d,h,1.12,.451,.8,.241);for(let p=0;p<f;p++){let m=.443+p*.409,v=o[Math.floor(r()*o.length)],g=new tt(v).multiplyScalar(.61);e(v,d,m,h,1.777,.397,.37);for(let u=-7;u<=7;u++){let x=d+u*.111;p===f-1&&a(g,x,m+.202,h,.023,.325);for(let b of Xt){let w=h+b*.188;i(g,[x,m-.177,w],[x+.025,m-.177,w],[x+.025,m+.177,w],[x,m+.177,w])}}for(let u of Xt){let x=d+u*.889;e(g,x,m,h,.013,.41,.391);for(let b of Xt)e(ds,x+u*.013,m,h+b*.054,.012,.343,.012);e(g,d,m+.194,h+u*.191,1.788,.021,.014)}e(12629659,d+.642,m+.082,h+.193,.157,.083,.007)}}function c(d,h,f,p){for(let m=0;m<f;m++)for(let v=0;v<p;v++)l(d+m*1.882,h-v*.457,1+Math.floor(r()*3))}for(let[d,h,f]of[[-13.8,-4.89,1.67],[6.18,17.64,3.46]]){let p=h-d,m=(d+h)/2;e(5593429,m,-.131,(f-4)/2,p,.714,f+4),a(8421238,m,.234,(f-4)/2,p,f+4,qt.concrete);for(let v of Xt){let g=m+v*(p/2-.109);e(10065803,g,.238,(f-4)/2,.218,.109,f+4);for(let u=f-.4;u>-4;u-=.868)e(eh,g+v*.126,.111,u,.099,.372,.171),e(Vt,g,.302,u,.172,.078,.159);a(11971205,g-v*.513,.239,(f-4)/2,.032,f+3.88,qt.marking)}for(let v=0;v<p-.2;v+=.68){let g=d+v+.305;e(10525580,g,.216,f,.671,.096,.225),e(eh,g,.097,f+.129,.17,.314,.096),v%2<.68&&t(Vt,[g,.26,f],[g,.398,f],.052,.091)}for(let v=0;v<4;v++){let g=d+1.04+v*1.881;a(10786162,g,.238,-1.46,.024,4.41,qt.marking),s(g,-3.64,.294,.28,.68,.241)}}c(-11.83,-.074,3,3),c(-11.83,-2.023,3,3),c(8.25,1.598,4,4),c(8.25,-1.931,4,3);for(let[d,h,f,p,m]of[[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],[11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]])j0(n,d,h,f,p,m);a(5264467,0,.233,-11.04,37,1.381,qt.concrete);for(let d=-17;d<=17;d++)a(13023634,d,.236,-11.04,.472,.024,qt.marking);for(let d=0;d<3;d++)for(let h=0;h<2;h++){let f=2.774+d*1.353,p=-7.115-h*1.499,m=h?3.276:2.799;s(f,p,1.12,.941,.79,.239),t(6974308,[f,.23,p],[f,.414,p],.658,.655,20),t(h?9672592:11710371,[f,.411,p],[f,m,p],.586,.586,24);for(let v=0;v<6;v++){let g=.468+(m-.517)*v/5;t(7436147,[f,g,p],[f,g+.034,p],.601,.601,24)}t(8554113,[f,m,p],[f,m+.231,p],.613,.126,24),t(Vt,[f,m+.227,p],[f,m+.349,p],.119,.106,12);for(let v of Xt)e(Vt,f+v*.085,m/2+.218,p+.593,.019,m-.145,.026);for(let v=.401;v<m;v+=.162)e(ds,f,v,p+.599,.195,.023,.028);if(d===1){e(Vt,f,m+.389,p,3.53,.082,.259);for(let v of Xt)e(11571287,f,m+.581,p+v*.124,3.54,.026,.022);for(let v=-4;v<=4;v++)for(let g of Xt)e(Vt,f+v*.411,m+.489,p+g*.124,.016,.209,.019)}}Tp(n,-5.921,.467),Tp(n,15.855,2.379),ci(n,"handler",-6.592,-1.32,-.29),ci(n,"truck",8.74,-.914,-Math.PI/2),ci(n,"tanker",3.948,-5.143,Math.PI/2),ks(n,-5.65,-3.698,-1),ks(n,6.688,-3.735,-1)}function N_(n,e){let{box:t,rod:i,shade:s,face:r,strip:a,bridge:o,rand:l}=n;t(7566698,0,-.15,-12.5,40,.76,17),t(7368034,0,-.15,-.75,6.8,.77,6.5);let c=e==="wind";for(let p=0;p<8;p++)for(let m=0;m<8;m++){let v=.963+l()*.074,g=c?6845522:new tt(9473412).multiplyScalar(v);a(g,(p-3.5)*.85,.24,2.5-(m+.5)*.8125,.85,.8125,c?qt.grass:qt.slab)}for(let p of Xt){for(let m=0;m<12;m++){let v=2.23-m*.54;e==="yard"&&p===1&&Math.abs(v)<.83||(t(11643543,p*3.35,.24,v,.14,.075,.532),t(Vt,p*3.403,.069,v,.044,.29,.125))}a(5856862,p*2.945,.24+.003,-1.045,.61,5.9,qt.lane);for(let m=0;m<13;m++)a(13154184,p*2.95,.24+.007,1.48-m*.42,.021,.184,qt.marking)}for(let p=0;p<16;p++){let m=(p-7.5)*.425;if(t(12037526,m,.233,2.47,.418,.091,.142),t(p%2?Vt:qa,m,.282,2.506,.421,.012,.067),p%3!==0)continue;t(Vt,m,.12,2.557,.156,.31,.071),i(Vt,[m,.248,2.245],[m,.344,2.245],.049),i(qa,[m,.335,2.245],[m,.374,2.245],.077),s(m,2.245,.18,.16);for(let u of Xt)i(ds,[m+u*.068,.199,2.608],[m+u*.103,.265,2.537],.011,.011,5);let v=(u,x)=>Array.from({length:16},(b,w)=>[m+u*Math.cos(Ls*w/16),.123+u*Math.sin(Ls*w/16),x]),g=[v(.068,2.564),v(.117,2.564),v(.135,2.582),v(.135,2.636),v(.117,2.654),v(.068,2.654)];g.forEach((u,x)=>o(x===2?1580833:eh,u,g[(x+1)%g.length]))}a(8881529,0,.232,-4.85,35,1.51,qt.concrete),a(5593431,0,.235,-4.85,35,1.21,qt.road);for(let p of Xt)a(12433571,p*10.45,.238,-4.31,14.1,.025,qt.marking),a(5856862,p*2.945,.239,-4.12,.61,.26,qt.lane);for(let p=-17;p<=17;p++)a(k_,p,.238,-4.85,.39,.027,qt.marking);for(let p of Xt)ks(n,p*2.827,-3.939,-1);if(e==="yard"){D_(n);return}ci(n,"truck",e==="solar"?-2.65:3.38,-4.567,-Math.PI/2);for(let p=-3;p<=3;p++){let m=p*3.99,v=-7-l(),g=2.3+l(),u=v+.8,x=.65+l()*.45;if(c&&p===-1){J0(n,m,v),ci(n,"tanker",m,-5.987,Math.PI/2);continue}a(9013117,m-g*.11,.234,(u-5.45)/2,g*.76,-5.45-u,qt.concrete);for(let b of Xt)a(12433571,m+b*1.46,.238,-5.39,.92,.025,qt.marking);fl(n,m,v,g,1.6,x,p%2?8877930:10657415,p%3?5596009:9326916)}let d=7231,h=()=>(d=Math.imul(d,1664525)+1013904223>>>0)/4294967296,f=[3164477,4216127,3558978,5267527,4414800];for(let p=0;p<150;p++){let m=l()*32-16,v=-9-l()*6,g=.45+l()*1.67,u=g*(h()*.15-.044),x=.22+h()*.12;i(5522994,[m,.19,v],[m,.45+g*.26,v],.023+g*.012,.02,4),s(m,v,g*x*1.4,g*x,.65,.233);let b=new tt(f[p%f.length]);for(let w=0;w<3;w++){let _=w*.239,M=g*x*(1-w*.216),I=[m+u*(_+.52),.39+g*(_+.52),v],P=[m+u*_,.39+g*(_+.065),v],y=Array.from({length:8},(A,L)=>{let S=Ls*(L/8+w*.19+p*.37),C=M*(L%2?.57:.87+h()*.31);return[P[0]+C*Math.cos(S),P[1]-g*h()*.15,v+C*Math.sin(S)]}),E=b.clone().multiplyScalar(.54);for(let A=0;A<8;A++){let L=y[A],S=y[(A+1)%8];r(b,S,L,I),r(E,L,S,P)}b.multiplyScalar(1.18)}}for(let p of Xt)for(let m=0;m<130;m++){let v=p*(3.44+l()*9),g=-4.01+l()*.43,u=.08+l()*.29,x=l()*Ls,b=l()-.5,w=u*(.53+l()*.37),_=[],M=[];for(let P=0;P<5;P++){let y=x+Ls*P/5,E=u*Math.cos(y),A=u*Math.sin(y);_.push([v+E*.7,-.08,g+A*.77]),M.push([v+E*.45+u*b*.3,w*.76+E*b*.36,g+A*.54])}let I=m%2?7959912:5988445;o(I,M,_);for(let P=0;P<5;P++)r(I,M[(P+1)%5],M[P],[v,w,g])}}function lg({box:n,rod:e,shade:t},i,s){t(i,s,.65,.46,.65);for(let r=0;r<6;r++)n(rg,i-.173,.305,s+(r-2.5)*.071,.422,.13,.062);n(12094291,i-.173,.462,s,.394,.205,.357);for(let r of Xt)n(Vt,i-.173+r*.13,.465,s,.021,.213,.37);for(let r=0;r<3;r++){let a=i+.142+r%2*.18,o=s+(r>1?.089:-.09);e(r===0?qa:ag,[a,.24,o],[a,.492,o],.083);for(let l of[.293,.43,.491])e(Vt,[a,l,o],[a,l+.01,o],.087);e(ds,[a+.048,.493,o],[a+.048,.505,o],.015)}}function F_({box:n,rod:e,shade:t,face:i}){n(5659996,.4,.251,0,5.96,.018,1.49),t(0,0,2.54,.74,.93,.265);for(let s of Xt){let r=s*1.465;n(6909545,.072,.251,r,5.46,.021,.327),n(Vt,.072,.27,r,5.46,.025,.112),n(11121070,.072,.292,r,5.46,.024,.051);for(let a=0;a<29;a++){let o=-2.51+a*.184;n(4672329,o,.268,r,.068,.019,.247),n(ds,o,.282,r+s*.084,.033,.019,.03)}for(let a of[-2.615,2.715])n(ag,a,.344,r,.092,.152,.158);for(let a=0;a<15;a++){let o=-2.355+a*.376;n(a%3?9211009:9803401,o,.336,s*1.212,.37,.19,.174),n(11645095,o,.445,s*1.212,.372,.038,.183),n(Vt,o,.332,s*1.118,.067,.087,.016);for(let l=0;l<2;l++){let c=o+l*.178-.136;i(15053892,[c,.466,s*1.13],[c+.071,.466,s*1.13],[c+.143,.466,s*1.29],[c+.072,.466,s*1.29])}}n(Vt,.425,.289,s*.457,5.816,.058,.111),n(ds,.425,.328,s*.457,5.816,.022,.055),n(7829876,3.936,.098,s*.405,1.32,.058,.796,0,0,-.207),n(Vt,3.965,.176,s*.457,1.316,.088,.099,0,0,-.207),n(ds,3.973,.225,s*.457,1.316,.022,.064,0,0,-.207);for(let a=0;a<7;a++)n(6710626,3.43+a*.178,.213-a*.037,s*.401,.053,.063,.798,0,0,-.207)}for(let s of[-1.46,-.889,-.318,.253,.824,1.395]){n(Vt,s,.381,0,.144,.082,1.405),n(11359279,s,.429,0,.167,.025,1.411),n(eh,s,.461,0,.195,.043,.479);for(let r of Xt)e(5727079,[s,.433,r*.633],[s,.69,r*(s>1?.392:.528)],.052,.036),n(qa,s,.673,r*(s>1?.39:.518),.168,.121,.053,r*.42)}}function O_(n){let{box:e,rod:t,shade:i}=n;Ep(n,-.581,-2.91,3.997,1.467,3),Ep(n,2.09,-2.91,1.103,1.046,1),ci(n,"van",-2.949,-2.23),ci(n,"forklift",2.935,-2.264,-.042),nh(n,2.48,1.955,1.154,.493),F_(n),Z0(n,-2.04),K0(n);for(let[s,r]of[[-1.57,1.93],[1.942,-1.812]]){i(s,r,.803,.257,.66);for(let a of Xt)e(Vt,s+a*.412,.292,r,.09,.093,.291);for(let a=0;a<5;a++){let o=s+.028*(a%3);e([4675163,10179393,7831940][a%3],o,.359+a*.039,r,1.206,.033,.257)}}for(let s=0;s<3;s++)for(let r=0;r<4-s;r++){let a=.306+s*.094,o=1.743+s*.056+r*.112;t(r%2?6976887:8671297,[-.576,a,o],[.774,a,o],.054,.054,12);for(let l of[-.577,.775])t(1844261,[l-.001,a,o],[l+.001,a,o],.041,.041,12)}for(let s of[-.432,.633])for(let r of Xt)e(Vt,s,.318,1.911+r*.239,.044,.156,.028);return lg(n,1.557,1.934),new bn(Ti([-2.04,.24,-1.22]),Ti([2.11,2.62,1.22]))}function U_(n){let{box:e,rod:t,shade:i,rand:s}=n;Y0(n,-5.53,-.66),fl(n,1.3,-2.991,1.884,1.116,.657,13090461,6714741,!0),fl(n,-1.17,-3.116,1.67,1.25,.54,12831162,4808805),ci(n,"van",2.81,-.238),ci(n,"forklift",-2.945,-2.015,0),pl(n,-.008,-3.024,1),nh(n,-2.508,1.927,1.176,.542),th(n,-1.196,-2.155),th(n,-.696,-2.155),lg(n,-2.024,-2.17);let r=Wa(),a=.41,o=Math.sin(a),l=Math.cos(a);for(let d=-1;d<=1;d++)for(let h of Xt){let f=h*1.23,p=d*1.31;i(f,p,1.669,.904,.68);for(let m of Xt){let v=f+m*.84;e(11512219,v,.302,p,.253,.124,.287),t(ds,[v,.35,p],[v,.712,p],.034),t(Vt,[v,.376,p],[v,.84,p-.337],.016),e(Vt,v,.702,p,.05,.056,1.03,a),e(Vt,f,.74-m*.315*o,p+m*.315*l,2.24,.061,.058,a)}for(let m=0;m<5;m++){let v=f+(m-2)*.449;e(10924721,v,.791,p,.44,.044,.985,a);let g=new tt(2115717).multiplyScalar(.81+s()*.41);r.box(g,v,.791+.027*l,p+.027*o,.419,.012,.964,a)}}let c=new Tn({vertexColors:!0,metalness:.26,roughness:.24});return c.onBeforeCompile=d=>{d.vertexShader=`varying vec2 cell;
`+d.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      cell=vec2((abs(position.x)-.1075)/.449*6.,(position.z-.014)/1.31*18.);
    `),d.fragmentShader=`varying vec2 cell;
`+d.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 pixel=max(fwidth(cell),vec2(.001));
      vec2 lines=1.-smoothstep(.016-.5*pixel,.016+.5*pixel,abs(fract(cell+.5)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.55,.63),.47*max(lines.x,lines.y));
      diffuseColor.rgb+=vec3(.007,.014,.024)*fract(sin(dot(floor(cell),vec2(18.3,24.6)))*412.3);
    `)},n.group.add(r.mesh("Photovoltaic glass",c)),new bn(Ti([-2.36,.24,-1.79]),Ti([2.36,1.033,1.79]))}function B_(n){let{box:e,rod:t,shade:i,group:s,strip:r}=n;fl(n,1.2,-3.29,1.35,.969,.506,10395276,4412247,!0),ci(n,"van",0,-.274),pl(n,-1.505,-3.024,3),nh(n,-1.452,1.639,1.014,.462),th(n,.719,-2.427),th(n,1.212,-2.427),r(9670269,0,.2435,-.747,.472,6.18,qt.concrete),r(9670269,0,.2445,-1.139,4.239,.457,qt.concrete);let a=14934222,o=Wa();for(let d=0;d<3;d++){let h=d*Ls/3,f;for(let[p,m,v,g]of[[.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],[.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]]){let u=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([x,b])=>{let w=v+m*x;return[w*Math.cos(h)-p*Math.sin(h),w*Math.sin(h)+p*Math.cos(h),g*(b-x*.69)+p*.026]});f&&o.bridge(p>1.14?12538944:a,f,u),f=u}}o.rod(a,[0,0,-.07],[0,0,.078],.117,.105,16),o.rod(a,[0,0,.078],[0,0,.17],.105,.032,16);let l=o.mesh("Rotor",new Tn({vertexColors:!0,side:tn,roughness:.42})),c=s.userData.rotors=[];for(let[d,h]of[[-1.93,-1.139],[1.93,-1.139],[0,1.06]]){i(d,h,.65,.62,.76),t(11644313,[d,.238,h],[d,.304,h],.373,.325,18),t(Vt,[d,.303,h],[d,.356,h],.15,.14,16),t(a,[d,.35,h],[d,2.522,h],.123,.063,20),t(Cp,[d,.35,h],[d,.52,h],.127,.122,20),e(Vt,d,.44,h+.122,.083,.18,.018);for(let m=0;m<3;m++)e(ds,d,.319+m*.019,h+.225-m*.028,.139,.019,.055);e(a,d,2.522,h-.043,.213,.187,.462),e(5406076,d,2.522+.03,h-.276,.183,.048,.008);for(let m=0;m<5;m++)e(Vt,d,2.522+.095,h-.211+m*.024,.137,.006,.012);let p=l.clone();p.position.set(d,2.522,h+.236),c.push(p),s.add(p)}return new bn(Ti([-3.19,.24,-1.43]),Ti([3.19,3.79,1.48]))}function cg(n){let e=new wt;e.name="Shore \xB7 "+n;let t=5649,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=Wa(),r=Wa(),a=sg(),o=sg(!0),l={...s,shade:a.shade,glow:o.shade,lamps:r,group:e,rand:i,batch:Wa,finish:ig(),surface:qt};l.pennant=(h,f,p,m)=>nh(l,h,f,p,m),N_(l,n);let c={wind:B_,solar:U_,sam:tg,laser:ng}[n]??O_;e.userData.photoBounds=c(l);let d=r.mesh("Workshop lights",new Bn({vertexColors:!0,toneMapped:!1}));return e.add(s.mesh("Waterfront",ig()),a.mesh(),d,o.mesh()),Ip(e,0,0),e}function Ip(n,e,t=0){L_(n.getObjectByName("Relief pennant").geometry,e),n.userData.rotors?.forEach((s,r)=>{s.rotation.z=.54+r*1.12-e*(.43+r*.019)}),n.userData.animate?.(e,t),n.getObjectByName("Workshop lights").material.color.setScalar(.29+t*.93);let i=n.getObjectByName("Apron light");i.visible=t>0,i.material.opacity=t}var z_={sam:{kind:"HQ-9B surface-to-air missile battery",look:[["Launchers","Four 8x8 transporter-erector-launchers, each raising four canisters at the rear. Erected canisters mean the battery is ready to fire."],["Engagement radar","One HT-233 phased-array radar on its own truck, at the centre of the site: a flat face leaning back, slewing toward its sector."],["Acquisition radar","A wide antenna turning continuously on a mast. It is what detects an aircraft before the battery engages."],["Layout","Launchers spread round the radar behind blast walls, tied to a command post and generator by cable."]]},laser:{kind:"Laser dazzling site",look:[["Beam director","A slit dome on the operations building. The slit opens toward the satellite it is tracking."],["Tracking dome","A second, smaller dome: the optical tracker that holds the beam on a passing satellite."],["Cooling plant","Chillers and tanks beside the building. A laser of this power needs them; a ground station does not."],["The beam","It fires for part of each tracking cycle: faint by day, bright after dark. Between firings the site could pass for an observatory."]]}};function gl(n){return n.kind==="asat_laser"?"laser":n.kind==="sam"&&/HQ-9/.test(n.name||"")?"sam":null}function Pp(n){return[...n.threats,...n.asat].filter(gl).map(e=>({site:e,scene:gl(e)}))}function dg(n,{world:e,clock:t,initial:i}){let s=Pp(e),r=Y=>String(Y??"").replace(/[&<>"']/g,ne=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ne]);n.classList.add("wf-sites");let a=document.createElement("div");a.className="sites-scene",a.innerHTML='<div class="sites-caption"><small></small><h3></h3><p></p></div><div class="sites-controls"><span>Drag to turn \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let o=document.createElement("div");o.className="sites-notes";let l=document.createElement("nav");l.setAttribute("aria-label","OPFOR sites"),n.append(a,o,l);let c;try{c=new rs({antialias:!0})}catch{}c||(a.querySelector(".sites-controls span").textContent="The 3D view needs WebGL.");let d=new wi,h=new Yt(30,1,.05,200),f=new As(13624565,7170652,1),p=new _i(16772304,3);p.castShadow=!0,p.shadow.mapSize.set(2048,2048),p.shadow.bias=-15e-5,p.shadow.normalBias=.004,Object.assign(p.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:40}),p.shadow.camera.updateProjectionMatrix();let m=new ft(new ri(400,400),new Tn({color:2908026,roughness:.55,metalness:.1}));m.rotation.x=-Math.PI/2,m.position.y=-.02,m.receiveShadow=!0,d.add(f,p,p.target,m),d.fog=new Po(10470360,30,120),c&&(c.shadowMap.enabled=!0,c.shadowMap.type=Js,c.toneMapping=Oi,c.outputColorSpace=zt,c.domElement.setAttribute("aria-label","Three-dimensional view of the site. Drag to turn, scroll to zoom."),c.domElement.tabIndex=0,a.prepend(c.domElement));let v=new Map,g=new $,u=new tt(10470360),x=new tt(462102),b=new tt,w=new tt(10470360);d.background=w;let _=performance.now(),M=matchMedia("(prefers-reduced-motion: reduce)"),I=null,P=null,y=.7,E=.42,A=1,L=9,S=0,C=-1/0,k=null,N=!1;function O(Y){if(N||(S=requestAnimationFrame(O),!c||!P||document.hidden||Y-C<1e3/30))return;C=Y;let ne=Hd(I.site.lat,I.site.lon,Date.parse(e.epoch)+t.t*1e3),Te=ne.y,X=An.smoothstep(Te,-.09,.12),me=1-An.smoothstep(Te,.02,.4),Z=M.matches?0:(Y-_)/1e3;Ip(P,t.t+Z,1-X),p.position.set(ne.x,Math.max(.12,ne.y),ne.z).normalize().multiplyScalar(18).add(g),p.target.position.copy(g),p.color.setHex(16772304).lerp(b.setHex(16750421),.8*me),p.intensity=.12+3.1*X,f.intensity=.22+1.25*X,w.copy(x).lerp(u,X),d.fog.color.copy(w),m.material.color.setHex(728106).lerp(b.setHex(2908026),X),c.toneMappingExposure=1+.35*(1-X);let ue=L/A;h.position.set(g.x+Math.sin(y)*Math.cos(E)*ue,g.y+Math.sin(E)*ue,g.z+Math.cos(y)*Math.cos(E)*ue),h.lookAt(g),c.render(d,h);let Me=a.querySelector(".sites-caption p"),Re=`${Se(t.t)} \xB7 ${X>.6?"daylight":X>.05?"twilight":"night"}`;Me.textContent!==Re&&(Me.textContent=Re)}function U(){let Y=a.clientWidth,ne=a.clientHeight;!c||!Y||!ne||(c.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),c.setSize(Y,ne,!1),h.aspect=Y/ne,h.updateProjectionMatrix())}function z(){y=.7,E=.42,A=1}function H(Y){I=Y,P&&(P.visible=!1),P=v.get(Y.scene),P||(P=cg(Y.scene),P.traverse(X=>{X.isMesh&&(X.castShadow=!X.material.transparent,X.receiveShadow=!0)}),v.set(Y.scene,P),d.add(P)),P.visible=!0;let ne=P.userData.photoBounds;ne.getCenter(g),g.y=(ne.min.y+ne.max.y)*.35,L=ne.getSize(new $).length()*1.55,z();let Te=z_[Y.scene];a.querySelector("small").textContent=Te.kind.toUpperCase(),a.querySelector("h3").textContent=Y.site.name,o.innerHTML=`<p>${r(Y.site.text||(Y.site.range_km?`Engagement reach ${Y.site.range_km} km. An aircraft inside it is at risk; the risk is shown before you task.`:""))}</p>
      <dl>${Te.look.map(([X,me])=>`<div><dt>${r(X)}</dt><dd>${r(me)}</dd></div>`).join("")}</dl>
      <p class="sites-rule">Recognition aid. The models follow published dimensions; their placement at this site is notional.</p>`;for(let X of l.children)X.setAttribute("aria-pressed",String(X.dataset.id===Y.site.id))}for(let Y of s){let ne=document.createElement("button");ne.type="button",ne.dataset.id=Y.site.id,ne.innerHTML=`<span>${r(Y.site.short||Y.site.name.split(",")[0])}</span><small>${r((Y.site.name.split(",")[1]||Y.site.name).split("(")[0].trim())}</small>`,ne.onclick=()=>H(Y),l.append(ne)}a.querySelector("button").onclick=z;let V=c?.domElement;if(V){V.addEventListener("pointerdown",Y=>{k={x:Y.clientX,y:Y.clientY,yaw:y,tilt:E},V.setPointerCapture(Y.pointerId)}),V.addEventListener("pointermove",Y=>{k&&(y=k.yaw-(Y.clientX-k.x)*.008,E=An.clamp(k.tilt+(Y.clientY-k.y)*.006,.08,1.45))});for(let Y of["pointerup","pointercancel","lostpointercapture"])V.addEventListener(Y,()=>{k=null});V.addEventListener("wheel",Y=>{Y.preventDefault(),A=An.clamp(A*Math.exp(-Y.deltaY*.0015),.6,4.5)},{passive:!1}),V.addEventListener("keydown",Y=>{let ne={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[Y.key];ne&&(Y.preventDefault(),Y.stopPropagation(),y+=ne[0],E=An.clamp(E+ne[1],.08,1.45)),(Y.key==="+"||Y.key==="=")&&(A=Math.min(4.5,A*1.2)),Y.key==="-"&&(A=Math.max(.6,A/1.2))})}let pe=new ResizeObserver(U);return pe.observe(a),s.length&&H(s.find(Y=>Y.site.id===i)||s[0]),U(),S=requestAnimationFrame(O),function(){if(N)return;N=!0,cancelAnimationFrame(S),pe.disconnect();let ne=new Set,Te=new Set;d.traverse(X=>{X.geometry&&ne.add(X.geometry);for(let me of[].concat(X.material||[]))Te.add(me)});for(let X of ne)X.dispose();for(let X of Te)X.map?.dispose(),X.dispose();p.shadow.map?.dispose(),c?.dispose(),c?.forceContextLoss(),c?.domElement.remove()}}var H_=0,V_=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),xl=()=>globalThis.crypto?.randomUUID?.()??V_+"-"+ ++H_;var hg=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],ih=n=>Math.max(0,Math.min(n,1));function gn(n){let e=ih(n);return e*e*(3-2*e)}function G_(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,gn(a/.079)*(1-gn((a-.104)/.129)))}let s=(r,a)=>gn((t-r)/.082)-gn((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function fg(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,l=a.data;function c(h,f,p,m=1,v=1){let g=Math.max(0,Math.min(i-1.001,f-e)),u=Math.max(0,Math.min(s-1.001,p-t)),x=Math.floor(g),b=Math.floor(u),w=(b*i+x)*4,_=g-x,M=u-b;for(let I=0;I<3;I++){let P=w+I,y=P+i*4;l[h+I]=o[h+I]*(1-v)+v*m*((1-M)*(o[P]*(1-_)+o[P+4]*_)+M*(o[y]*(1-_)+o[y+4]*_))}}let d=!1;return h=>{if(!h){d&&n.putImageData(r,e,t),d=!1;return}l.set(o),h(e,t,i,s,l,c),n.putImageData(a,e,t),d=!0}}function $_(n,[e,t,i,s,r]){let a=fg(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:l})=>a((o||l)&&((c,d,h,f,p,m)=>{for(let v=e-i;v<=e+i;v++){let g=(v-e)/i,u=1-g*g,x=t+g*r+Math.abs(g)*s*.42,b=x-u*s,w=x+u*s,_=b+u*s*(Math.sin((o-.5)*Math.PI)+1);for(let M=Math.floor(b-s*.63);M<=w;M++){let I=((M-d)*h+v-c)*4;if(o&&M<=_){let P=_-M,y=Math.exp(-((P/(s*.17))**2)),E=Math.sin(Math.PI*ih(P/(2.36*s))),A=gn((M-b+s*.63)/(s*.63))*gn(u*4)*gn(o*4),L=t+1.62*s+P*.44;m(I,v,L,(.56+.32*E-.38*y)*(1-.24*g*g),A)}else if(l&&M>b){let P=gn((1.28-Math.hypot(v-e,M-t)/s)*2.7);m(I,v-l*s*.115*P,M+.36*P*Math.abs(l))}}}}))}function W_(n,[e,t,i]){let s=i[5],r=fg(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((l,c,d,h,f,p)=>{let m=a*.116,v=2.27*t;for(let g=l;g<l+d;g++){let u=(g-e)/t,x=Math.abs(u),b=ih((1+u)/2)*(i.length-1),w=Math.floor(b),_=i[w]+(b-w)*((i[w+1]??i[w])-i[w]),M=ih(1-(u/(.84+o*.14))**2),I=v*Math.sin(m)*M,P=_-I*.22,y=_+I*.78;for(let E=c;E<c+h;E++){let A=((E-c)*d+g-l)*4;if(E>P&&E<y){let U=(E-P)/t,z=Math.abs(Math.sin(u*14.5)),H=gn((.048+.027*o+.021*z-(E-s)/t)*58)*gn(U*42)*gn((.69-x)*4)*gn(I/(t*.13)),V=M*(.76+.22*z)*(1-.23*u),pe=gn((E-P)/I-.47)*M;f[A]=26+V*H*113+27*pe,f[A+1]=10+V*H*105+11*pe,f[A+2]=12+V*H*89+9*pe;continue}let L=(E-_)/t,S=gn(1-Math.abs(L)*1.7)*gn((1.25-x)*2.6),C=(g-e)*a*(.047-o*.096)*S,k=gn(L/.68)*gn((2-L)/.94)*gn((1.9-x)/1.25),N=v*Math.sin(m*.59)+t*L*(Math.cos(m)-1),O=E<=P?-.22*I*gn((L+.65)*2):I*.78*(1-gn(L/.68))+N*k;(C||O)&&p(A,g+C,E-O)}}}))}function pg(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,l,c,d,h=0,f=0,p;function m(g){r=requestAnimationFrame(m);let u=g-d;if(u<23)return;d=g;let x=p?.(g),b=x?.open>h?32:24;h=x?h+(x.open-h)*(1-Math.exp(-b*u/1e3)):0,f+=((x?.spread||0)-f)*(1-Math.exp(-17*u/1e3)),e.style.setProperty("--level",(x?.level||0).toFixed(2)),l?.(G_((g-c)/1e3,a),{open:h,spread:f})}function v(){if(cancelAnimationFrame(r),i.hidden=!0,l=null,h=f=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let g=a===2,u=i.width=g?1024:512,x=i.height=g?1536:1024;s.drawImage(o,g?0:a*u,0,u,x,0,0,u,x);try{let b=hg[a].eyes.map(_=>$_(s,_)),w=W_(s,hg[a].mouth);l=(_,M)=>{for(let I of b)I(_);w(M)}}catch{return}i.hidden=!1,c=d=performance.now(),r=requestAnimationFrame(m)}return t.addEventListener("change",v),{show(g){a=g,o&&(o.onload=null),o=new Image,v();let u=g===2?"forecaster.png":"cast.png";o.onload=v,o.src=window.CA_EMBEDDED?.[u]||new URL("./assets/"+u,document.baseURI).href},listen(g){p=g},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",v),o&&(o.onload=null),i.remove(),l=o=p=null}}}function q_(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var cr=[],sh=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,ug=sh("M3 12h18m-7-7 7 7-7 7"),X_=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function mg(n,{onLaunch:e,onSkip:t=e,world:i}){cr=i.briefing.speakers;let s=z=>String(z??"").replace(/[&<>"']/g,H=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[H]),r=document.activeElement,a=document.createElement("section");a.className="wf-cast",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Operation Coral Sentry mission briefing"),a.setAttribute("aria-describedby","wf-fiction-notice"),a.innerHTML=`
    <div class="cast-console">
      <div class="cast-top">
        <div class="cast-mark">
          <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.6">
            <circle cx="18" cy="18" r="12"/><ellipse cx="18" cy="18" rx="19" ry="6" transform="rotate(-38 18 18)"/>
            <circle cx="29" cy="6" r="2.5" fill="currentColor"/>
          </svg>WATCHFLOOR
        </div>
        <span class="cast-mission">${s(i.briefing.title)} <b>/</b> MISSION BRIEFING</span>
        <button type="button" data-voice></button>
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${sh("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${sh("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${X_}</div>
        </div>
        <div class="cast-copy">
          <div aria-live="polite" aria-atomic="true">
            <div class="cast-role"><span></span><b></b></div>
            <h2></h2>
            <p></p>
          </div>
          <div class="cast-still">
            <div aria-hidden="true" class="cast-landscape"></div>
            <div class="cast-label"></div>
            <strong></strong>
            <span></span>
          </div>
        </div>
      </div>
      <div class="cast-bottom">
        <div class="cast-crew" role="group" aria-label="Briefing speakers">
          ${cr.map((z,H)=>`<button type="button" data-chapter="${H}" title="${s(z.name)} \xB7 ${s(z.role)}" style="--pos:${50*H}%">
            <i></i><span>${s(z.name)}<small>${s(z.role)}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${ug}</button>
        <button type="button" data-next><span></span>${ug}</button>
      </div>
    </div>`,n.append(a);let o=z=>a.querySelector(z),l=[...a.querySelectorAll("[data-chapter]")],c=o("[data-voice]"),d=pg(o(".cast-face"),o(".cast-wave")),h=window.speechSynthesis,f=0,p=!1,m=!1,v=!1,g;function u(){d.listen(null),g&&(g=null,h.cancel())}function x(z=!1){let H=z?"Voice unavailable":m?"Stop briefing":v?"Replay briefing":"Play briefing";c.disabled=z,c.title=H,c.setAttribute("aria-label",H),c.innerHTML=sh(m?"M6 6h12v12H6z":v?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+H,a.dataset.playing=String(m)}function b(z=!1){m=!1,u(),x(z)}function w(){m&&!p&&b()}function _(){document.hidden&&w()}function M(){p||!m||(f<cr.length-1?y(f+1):(v=!0,b()))}function I(){if(u(),!h||!window.SpeechSynthesisUtterance){b(!0);return}let z=f===0?o(".cast-disclosure span").textContent+" ":"",H=g=new window.SpeechSynthesisUtterance(z+cr[f].line);H.lang="en-US",H.rate=.97,H.pitch=[1,.86,1.08][f];let V;H.onstart=()=>{g===H&&(V=performance.now(),d.listen(pe=>q_((pe-V)/1e3)))},H.onboundary=()=>{V=performance.now()},H.onend=()=>{g===H&&(g=null,M())},H.onerror=()=>{g===H&&(g=null,b(!0))};try{h.speak(H)}catch{b(!0)}}function P(){u(),x(),m&&I()}function y(z){f=z,v=!1,d.show(z);let H=cr[z];a.style.setProperty("--pos",z*50+"%"),a.dataset.channel=z,o(".cast-live b").textContent="CH 0"+(z+1),o(".cast-role span").textContent=H.role,o(".cast-role b").textContent="0"+(z+1)+" / 0"+cr.length,o("h2").textContent=H.name,o("p").textContent="\u201C"+H.line+"\u201D",o(".cast-label").textContent=H.label,o(".cast-still strong").textContent=H.still,o(".cast-still span").textContent=H.note,o("[data-back]").disabled=!z,o("[data-next] span").textContent=z===cr.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",l.forEach((V,pe)=>V.setAttribute("aria-pressed",String(z===pe))),P()}function E(){p||(p=!0,window.removeEventListener("keydown",C,!0),document.removeEventListener("visibilitychange",_),u(),d.dispose(),a.remove(),r?.focus?.({preventScroll:!0}))}function A(z){p||(E(),z())}function L(){f<cr.length-1?y(f+1):A(e)}function S(){f&&y(f-1)}function C(z){if(z.altKey||z.ctrlKey||z.metaKey)return;if(z.key==="Tab"){let V=[...a.querySelectorAll("button:enabled")],pe=V.indexOf(document.activeElement);if(pe>=0&&pe!==(z.shiftKey?0:V.length-1))return;z.preventDefault(),V[z.shiftKey?V.length-1:0].focus();return}let H=z.key==="Escape"?()=>A(t):z.key==="ArrowLeft"?S:z.key==="ArrowRight"||["Enter"," "].includes(z.key)&&!a.contains(z.target)?L:null;H&&(z.preventDefault(),z.stopPropagation(),z.repeat||H())}l.forEach((z,H)=>z.onclick=()=>y(H)),o("[data-next]").onclick=L,o("[data-back]").onclick=S,o("[data-skip]").onclick=()=>A(t),c.onclick=()=>{if(m){b();return}m=!0,v?y(0):P()},y(0),window.addEventListener("keydown",C,!0),document.addEventListener("visibilitychange",_);let k=a.getBoundingClientRect(),N=z=>{if(z.disabled||z.hidden||window.getComputedStyle(z).visibility!=="visible")return!1;let H=z.getBoundingClientRect();return H.width>0&&H.height>0&&H.top>=Math.max(0,k.top)&&H.bottom<=Math.min(window.innerHeight,k.bottom)&&H.left>=Math.max(0,k.left)&&H.right<=Math.min(window.innerWidth,k.right)},O=o("[data-next]"),U=[O,c,o("[data-skip]")].find(N);return U?U.focus({preventScroll:!0}):O.focus(),E}function gg(){let n,e,t,i,s,r,a,o,l=-10,c=!1,d=!1;function h(x,b=0){let w=n.createGain();return w.gain.value=b,w.connect(x),w}function f(x,b,w,_=1){let M=n.createBufferSource(),I=n.createBiquadFilter();return M.buffer=t,M.playbackRate.value=_,I.type=x,I.frequency.value=b,I.Q.value=.65,M.connect(I).connect(w),{source:M,filter:I}}function p(x,b,w,_){let M=h(e),I=M;n.createStereoPanner&&(I=n.createStereoPanner(),I.pan.value=_,I.connect(M));let{source:P,filter:y}=f(x,b,I,w);return P.loop=!0,P.start(0,Math.random()*t.duration),(E,A,L)=>{y.frequency.setTargetAtTime(A,E,.45),M.gain.setTargetAtTime(L,E,.55)}}function m(){let x=globalThis.AudioContext||globalThis.webkitAudioContext;if(!x)throw new Error("Web Audio unavailable");n=new x,e=h(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let b=t.getChannelData(0);for(let w=0;w<b.length;w++)b[w]=Math.random()*2-1;i=p("lowpass",240,.831,-.22),s=p("bandpass",1200,1.013,.32),r=p("bandpass",470,.967,-.37),a=h(e);for(let[w,_]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let M=n.createOscillator();M.frequency.value=w,M.connect(h(a,_)),M.start()}}function v(x,b,w,_){let M=h(e);return M.gain.setValueAtTime(0,x),M.gain.linearRampToValueAtTime(b,x+w),M.gain.exponentialRampToValueAtTime(1e-4,x+_),M}function g(x){let b=n.currentTime;for(let[w,_,M]of[[1,.15,1.4],[2.002,.035,.68]]){let I=n.createOscillator();I.frequency.value=x*w,I.connect(v(b,_,.018,M)),I.start(b),I.stop(b+M)}}function u(){c=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=null}return{async enable(x){if(!(d||c===x)){if(!x){c=!1,await n.suspend();return}try{if(n||m(),await n.resume(),d)return;c=!0,o=void 0,g(330)}catch(b){throw u(),b}}},update(x,b,w,_){if(!c||n.state!=="running")return;let M=n.currentTime,I=M*.73+.43*Math.sin(M*.21),P=.5+.5*Math.sin(I),y=(.5+.5*Math.sin(I-.65))**3,E=.5+.28*Math.sin(M*.39)+.22*Math.sin(M*.93);if(i(M,w?260+270*P:200,w?.31+.25*P:.085),s(M,980+650*y,w?.023+.105*y:0),r(M,380+360*E,w?.075+.115*E:.018),a.gain.setTargetAtTime((w?.46:.88)+.09*Math.sin(M*.17),M,1.2),_&&o!=null&&x>o&&x-o<900&&M-l>1.2){let A=b.find(L=>L.t>o&&L.t<=x&&["collection_result","white_inject"].includes(L.kind));A&&(g(A.kind==="white_inject"?247:494),l=M)}o=x},airCue(x){if(!c||n.state!=="running")return;let b=n.currentTime,w=x==="cut",_=v(b,w?.57:.72,w?.013:.16,w?.71:.92),{source:M,filter:I}=f(w?"lowpass":"bandpass",w?210:230,_);if(I.frequency.exponentialRampToValueAtTime(w?38:1420,b+(w?.5:.19)),w||I.frequency.exponentialRampToValueAtTime(115,b+.78),M.start(b),M.stop(b+1),w){let P=n.createOscillator();P.frequency.setValueAtTime(100,b),P.frequency.exponentialRampToValueAtTime(33,b+.8),P.connect(v(b,.81,.008,1.4)),P.start(b),P.stop(b+1.5)}},shutter(){if(!c||n.state!=="running")return;let x=n.currentTime;for(let[b,w,_]of[[0,2800,.74],[.064,1250,.58]]){let M=x+b,{source:I}=f("bandpass",w,v(M,_,.002,.055));I.start(M,Math.random()*(t.duration-.1)),I.stop(M+.055)}},destroy(){d=!0,u()}}}function xg(n,e){if(n.kind==="satellite"){let i=(e?.meta?.rules?.satellite_min_elevation?.[n.sensor]??25)*Math.PI/180,s=n.route?.[0]?.alt||550;return 6371.0088*(Math.acos(6371.0088/(6371.0088+s)*Math.cos(i))-i)}if(!n.profiles)return 0;let t=n.profiles[n.profileAt?.(0)||Object.keys(n.profiles)[0]];return t.range_km||t.ref_km*1.7}var Y_=(n,e)=>!!n.groundAt?.(e),j_=()=>!1,Z_=(n,e)=>new Set((n.assets||[]).filter(t=>t.lostAt!=null&&e>=t.lostAt).map(t=>t.id)),J_=`
varying vec2 point;
varying float facing;
void main() {
  point = position.xy;
  vec3 centre = instanceMatrix[3].xyz;
  vec3 offset = mat3(instanceMatrix) * position;
  // Bend the annulus onto the globe, keeping the rim at the specified arc.
  vec3 world = centre * sqrt(1.0 - dot(offset, offset) / dot(centre, centre)) + offset;
  facing = dot(normalize(world), normalize(cameraPosition - world));
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`,K_=`
varying vec2 point;
varying float facing;
void main() {
  float r = length(point);
  float pixel = max(fwidth(r), .0001);
  float edge = abs(r - 1.0);
  float rim = 1.0 - smoothstep(.25 * pixel, 1.25 * pixel, edge);
  float haze = 1.0 - smoothstep(0.0, .1, edge);
  vec2 p = abs(point);
  float axis = min(min(p.x, p.y), abs(p.x - p.y) * .707107);
  float ticks = (1.0 - smoothstep(.2 * pixel, 1.1 * pixel, axis))
              * (1.0 - smoothstep(.018, .045, abs(r - .981)))
              * (1.0 - smoothstep(.018, .055, pixel));
  float opacity = (.36 * rim + .075 * haze + .42 * ticks)
                * smoothstep(.02, .23, facing) * (1.0 - smoothstep(.07, .16, pixel));
  gl_FragColor = vec4(.38, .84, 1.0, opacity);
}`;function vg(n,e,t){let i=e.filter(c=>c.side==="blue"&&c.route?.length&&xg(c)>0);if(!i.length)return()=>{};let s=new Lo(new Ni(.82,1.18,96,3),new en({vertexShader:J_,fragmentShader:K_,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage(sl),n.add(s);let r=new $,a=new $,o=new $,l=new Et;return function(d,h,f,p){if(s.visible=h,!h)return;let m=p?Z_(p,d):new Set;for(let v=0;v<i.length;v++){let g=f?.get(i[v].id)?.asset??i[v];if(Y_(g,d)||j_(g,d)||m.has(g.id)){s.setMatrixAt(v,l.makeScale(0,0,0));continue}let{lat:u,lon:x}=sr(g.route,d);t(u,x,2,r);let b=g.profiles?g.profiles[g.profileAt?.(d)]||Object.values(g.profiles)[0]:null,w=r.length()*Math.sin((b?b.range_km||b.ref_km*1.7:xg(g,p))/6371.0088);t(0,x+90,0,a).setLength(w),o.crossVectors(r,a).setLength(w),l.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(v,l)}s.instanceMatrix.needsUpdate=!0}}var bg={target:15848096,sam:16739157,patrol:16751189,laser:10354554,jammer:13081599,base:7724287,comms:9418697},Q_={target:"\u25CE",sam:"\u25B2",patrol:"\u2708",laser:"\u2726",jammer:"\u224B",base:"\u2302",comms:"\u21C4"};function yg(n,e,t,i){let s=new wt;s.name="Sites",n.add(s);let r=new Map;function a(c){let d=document.createElement(c.kind==="target"?"button":"div");d.className="wf-site "+c.kind,c.kind==="target"&&(d.type="button",d.onclick=()=>i?.(c.id)),d.style.cssText="position:absolute;left:0;top:0;display:none;pointer-events:"+(c.kind==="target"?"auto":"none"),d.innerHTML="<i></i><span><b></b><small></small></span>",d.firstChild.textContent=Q_[c.kind]||"\u2022",e.appendChild(d);let h=null;if(c.ringKm>0){let f=Array.from({length:97},(p,m)=>{let v=Ha(c,m*3.75,c.ringKm);return t(v.lat,v.lon,3)});h=new Ki(new _t().setFromPoints(f),c.dashed?new Lr({color:bg[c.kind],transparent:!0,opacity:.55,dashSize:.35,gapSize:.28,depthWrite:!1}):new ii({color:bg[c.kind],transparent:!0,opacity:.6,depthWrite:!1})),c.dashed&&h.computeLineDistances(),h.frustumCulled=!1,s.add(h)}return{el:d,ring:h,anchor:t(c.lat,c.lon,2),key:o(c)}}let o=c=>[c.kind,c.lat,c.lon,c.ringKm||0,!!c.dashed].join();function l(c){c.el.remove(),c.ring&&(s.remove(c.ring),c.ring.geometry.dispose(),c.ring.material.dispose())}return function(d=[],{project:h,visibleFromCamera:f,width:p,height:m,hidden:v,occupied:g=[],labels:u=!0}){let x=new Map(d.map(_=>[_.id,_]));for(let[_,M]of r)(!x.has(_)||M.key!==o(x.get(_)))&&(l(M),r.delete(_));s.visible=!v;let b=[],w=(_,M,I)=>b.some(P=>_<P.x+P.w&&_+I>P.x&&Math.abs(M-P.y)<26);for(let _ of[...d].sort((M,I)=>(I.kind==="target")-(M.kind==="target")||!!I.alert-!!M.alert)){let M=r.get(_.id);M||r.set(_.id,M=a(_)),M.ring&&(M.ring.visible=_.rings!==!1,M.ring.material.opacity=_.faint?.22:_.dashed?.5:.62);let I=h(M.anchor),P=!v&&I.z>-1&&I.z<1&&I.x>0&&I.x<p&&I.y>0&&I.y<m&&f(M.anchor);if(M.el.style.display=P?"flex":"none",!P)continue;let[y,E]=[M.el.querySelector("b"),M.el.querySelector("small")];y.textContent!==_.label&&(y.textContent=_.label),E.textContent!==(_.sub||"")&&(E.textContent=_.sub||""),M.el.classList.toggle("alert",!!_.alert);let A=34+6.6*Math.max(_.label.length,(_.sub||"").length*.9),L=_.kind!=="target"&&(!u||w(I.x-12,I.y,A));M.el.classList.toggle("bare",L),b.push({x:I.x-12,y:I.y,w:L?24:A}),M.el.style.transform=`translate(${Math.round(I.x)}px,${Math.round(I.y)}px)`,_.kind==="target"&&g.push({left:I.x-8,right:I.x+150,cy:I.y})}}}var oh=n=>Math.max(0,Math.min(1,n));function rh(n,e,t){let i=Math.imul(n,374761393)+Math.imul(e,668265263)+Math.imul(t,2147483647)>>>0;return i=Math.imul(i^i>>>13,1274126177)>>>0,i=(i^i>>>16)>>>0,(i&16777215)/16777216}function kp(n,e,t){let i=Math.floor(n),s=Math.floor(e),r=n-i,a=e-s;r=r*r*(3-2*r),a=a*a*(3-2*a);let o=rh(i,s,t),l=rh(i+1,s,t),c=rh(i,s+1,t),d=rh(i+1,s+1,t);return(o+(l-o)*r)*(1-a)+(c+(d-c)*r)*a}function ah(n,e,t,i=4){let s=0,r=1,a=0;for(let o=0;o<i;o++)s+=r*kp(n*2**o,e*2**o,t+101*o),a+=r,r*=.5;return s/a}function e3(n,e){if(n.kind==="typhoon")return 1;let t=(e-n.t0)/(n.t1-n.t0);return t<=0||t>=1?0:Math.min(1,t/.3,(1-t)/.3)}function lh(n,e,t,i){let s=n.noise_seed,r=n.flow,a=i,o=(t-r.u*a)/3.2,l=(e-r.v*a)/3.2,c=(t-1.1*r.u*a)/1.3+40,d=(e-1.1*r.v*a)/1.3+40,h=kp(o*.7+9,l*.7+9,s+7)-.5,f=.62*ah(o+h,l-h,s,4)+.38*ah(c,d,s+31,3),p=.05*Math.exp(-(((e-8)/6)**2))-.05*Math.exp(-(((e-22)/5)**2)),m=ah((t-r.u*a)/9+5,(e-r.v*a)/9+5,s+77,2),v=oh((f+p+.55*(m-.5)-(n.base??.37))*(n.gain??2.3))*.84,g=.55+.45*ah((t-r.u*a)/.9+3,(e-r.v*a)/.9,s+55,3),u=Math.cos(e*Math.PI/180);for(let x of n.systems||[]){let b=e3(x,a);if(b<=0)continue;let w=(t-(x.lon0+x.dlon*a))*111.2*u,_=(e-(x.lat0+x.dlat*a))*111.2,M;if(x.kind==="typhoon"){let I=Math.hypot(w,_)+1e-6,P=Math.atan2(_,w),y=x.r_km,E=Math.exp(-((I/(.42*y))**2)),A=1-Math.exp(-((I/26)**2)),L=.5+.5*Math.cos(2*(P+2.3*Math.log(I/45+1)-x.spin*a-x.phase));M=oh(1.05*E*A+.9*Math.exp(-((I/(1.7*y))**2))*L**1.3*(.5+.5*g))}else if(x.kind==="front"){let I=Math.cos(x.rot),P=Math.sin(x.rot),y=w*I+_*P,E=-w*P+_*I+(x.bend||0)*y*y/x.len_km,A=x.wid_km*(.7+.6*kp(y/180+3,x.len_km,s+5));M=Math.exp(-((E/A)**2))*Math.exp(-((y/x.len_km)**4))*(.4+.6*g)}else M=Math.exp(-((Math.hypot(w,_)/x.r_km)**2))*(.35+.65*g);v=Math.max(v,oh(M*b*x.peak))}return v}var wg=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function $r(n,e,t,i,s=.25){let r=0;for(let[a,o]of wg){let l=oh((lh(n,e+o*s,t+a*s,i)-.12)/.68);r+=l*l*(3-2*l)}return r/wg.length}function Wr(n,e=90,t=.5){let i=Math.max(10,Math.min(90,e));return(1-Math.min(Math.max(n,0),.995))**(1+t*Math.tan((90-i)*Math.PI/180))}function ch(n,e,t,i){return lh(n,e,t,i)>=(n.severe??.86)}function vl(n,e){let t=[0,3,5.5].map(r=>e*6+r),i=n.weather,s=Object.values(n.sectors).sort((r,a)=>r.id<a.id?-1:1).map(r=>({sector:r.id,name:r.name,clear:t.map(a=>Wr($r(i,r.lat,r.lon,a),90,i.cloud_aspect)),severe:t.some(a=>ch(i,r.lat,r.lon,a))}));return{hours:t,rows:s,pattern:i.pattern_text,wind:String(i.flow.from_deg).padStart(3,"0")+"\xB0 at "+i.flow.knots+" kt ("+Math.round(i.flow.speed_kmh)+" km/h)"}}var Xa=[106,4,42,24],Dp=[-161,18,7,5],_g=Xa[2],Lp=Xa[3]+Dp[3],qr=72;function Mg(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=_g*qr,e.height=Lp*qr;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],l){t.save(),t.setTransform(qr,0,0,-qr,-s*qr,(Lp+r-l)*qr),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let c of n){t.moveTo(...c[0]);for(let d=1;d<c.length;d++)t.lineTo(...c[d]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(Xa,0),i(Dp,Xa[3]),new zn(e)}var Sg=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${Dp.join(",")}) : vec4(${Xa.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${Xa[3]}.;
  vec2 st = xy / vec2(${_g}., ${Lp}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${qr}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function Eg(){let n=new _t;return n.setAttribute("position",new ot([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var Tg=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,Np=`
#ifdef CAMERA_EARTH
uniform mat4 projectionMatrix;
uniform float centerU;
varying vec3 photoRay;
vec2 vUv;
vec3 vWorld, vNormal;
void surfacePoint(float radius) {
  float invLength = inversesqrt(dot(photoRay,photoRay));
  vec3 ray = photoRay * invLength;
  float along = -dot(cameraPosition,ray);
  float delta = dot(cameraPosition,cameraPosition) - radius*radius;
  float chord = along*along - delta;
  if (chord < 0. || along <= 0.) discard;
  // Use the conjugate root to retain precision just above the surface.
  float distanceToShell = delta / (along + sqrt(chord));
  vWorld = cameraPosition + distanceToShell * ray;
  vNormal = normalize(vWorld);
  float horizontal = length(vNormal.xz);
  float latitude = atan(vNormal.y,max(horizontal,1e-8));
  float longitude = horizontal > 1e-8 ? atan(-vNormal.z,vNormal.x) : (centerU-.5)*6.28318530718;
  vUv = vec2(longitude/6.28318530718, latitude/3.14159265359) + .5;
  // Keep neighbouring samples together across the date line for mip selection.
  vUv.x += floor(centerU - vUv.x + .5);
  float depth = distanceToShell * invLength;
  gl_FragDepth = .5 * (1. - projectionMatrix[2][2] + projectionMatrix[3][2]/depth);
}
#else
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void surfacePoint(float radius) {}
#endif
`;var Ya=n=>n.name,Fp=(n,e)=>!!n.groundAt?.(e),t3=()=>!1,n3=(n,e,t)=>{let i=(n.assets||[]).find(s=>s.id===e);return i?.lostAt!=null&&t>=i.lostAt},Ag=()=>new Map,i3=(n,e)=>e,s3=()=>null,r3=()=>"",a3=()=>0,o3=()=>()=>{},l3=()=>()=>{},c3=()=>()=>null,d3=()=>null,di=100,Pg=7,Bp=di/6371.0088,Xr=Math.PI/180,h3=new $(0,1,0),Rg={blue:7724287,red:16742749,neutral:15321480},Ds=new $,dn=An.clamp;function f3(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function nn(n,e,t=0,i=new $){let s=n*Xr,r=e*Xr,a=di+t*Bp;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function dr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let h=t+i>>>1;n[h].t<=e?t=h:i=h}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=nn(s.lat,s.lon).normalize(),l=nn(r.lat,r.lon).normalize(),c=Math.acos(dn(o.dot(l),-1,1)),d=Math.sin(c);return Math.abs(d)>1e-6?o.multiplyScalar(Math.sin((1-a)*c)/d).addScaledVector(l,Math.sin(a*c)/d):o.lerp(l,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/Xr,lon:Math.atan2(-o.z,o.x)/Xr,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function dh(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),l=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),c=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return nn(l/Xr,180-a*15-c/4).normalize()}var Op=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function p3(){let t=kg(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(l,c,d){let h=Math.floor(l),f=Math.floor(c),p=d-1,m=h&p,v=h+1&p,g=(f&p)*256,u=(f+1&p)*256;return l-=h,c-=f,l*=l*(3-2*l),c*=c*(3-2*c),(i[m+g]*(1-l)+i[v+g]*l)*(1-c)+(i[m+u]*(1-l)+i[v+u]*l)*c}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c,h=10*a(c/32,l/32,8)+3*a(c/8,l/8,32),f=10*a(l/32+3,c/32,8)+3*a(l/8+5,c/8,32),p=0;for(let m=8;m<=128;m*=2){let v=m/256,g=1-Math.abs(a((c+h)*v,(l+f)*v,m));p+=g*g*(4/m)}s[d]=p,r[d*4+2]=128+10*h,r[d*4+3]=255*p}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c;r[d*4]=128+560*(s[l*256+(c-1&255)]-s[l*256+(c+1&255)]),r[d*4+1]=128+560*(s[(l-1&255)*256+c]-s[(l+1&255)*256+c])}let o=new Ji(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=vi,o.magFilter=Qt,o.minFilter=ts,o.generateMipmaps=o.needsUpdate=!0,o}var u3=`
${Sg}
uniform sampler2D dayMap;
uniform sampler2D pacificMap;
uniform float pacificReady;
uniform sampler2D reliefMap;
uniform sampler2D nightMap;
uniform sampler2D cloudMap;
uniform vec3 sunDir;
uniform float time;
uniform bool transit;
uniform float cloudShadow;
uniform bool tracking;
${Np}
void main() {
 surfacePoint(100.);
 vec3 n = normalize(vNormal);
 vec3 viewDir = normalize(cameraPosition - vWorld);
 float ndl = dot(n, sunDir);
 float sun = max(ndl, 0.);
 float daylight = smoothstep(-.095, .15, ndl);
 float mu = clamp(dot(n, viewDir), 0., 1.);
 vec3 east = normalize(vec3(n.z, 0., -n.x) + vec3(1e-6,0.,0.));
 vec2 light = vec2(dot(east, sunDir), dot(cross(n, east), sunDir));

 // Match both December mosaics in geographic coordinates. Ease from the
 // global mip chain into the finer Pacific tile before zoom reveals texels.
 vec2 p = vUv * vec2(1., .5);
 float pixel = length(fwidth(p));
 float detail = 1. - smoothstep(.5, 2.2, pixel * 5400.);
 vec2 geoUv = vec2(fract(vUv.x), vUv.y);
 vec2 ll = geoUv * vec2(360.,180.) - vec2(180.,90.);
 vec2 point = ll - vec2(100.,1.);
 vec2 inside = min(point, vec2(42.,33.)-point);
 vec2 region = point / vec2(42.,33.);
 float inset = smoothstep(0.,2.,min(inside.x,inside.y)) * detail * pacificReady;
 vec3 photo = mix(texture2D(dayMap,vUv).rgb, texture2D(pacificMap,region).rgb, inset);
 vec3 local = mix(textureLod(dayMap,vUv,1.3).rgb, textureLod(pacificMap,region,1.55).rgb, inset);
 // The open ocean in this composite is almost black. Preserve the visible
 // sediments, turquoise shallows and small islands in the original data.
 float blue = photo.b - max(photo.g, photo.r);
 float water = max(smoothstep(.001,.006,blue), 1.-smoothstep(.001,.007,max(photo.r,photo.g)));
 water *= 1.-smoothstep(.044,.14,photo.r);
 vec3 coast = regionalCoast(geoUv, pixel * 360.);
 float ocean = mix(water, 1. - coast.r, coast.g * detail * (1.-.85*inset));
 float luma = dot(photo, vec3(.213,.715,.072));
 vec3 land = mix(photo,vec3(luma),.18) + (photo-local) * .19 * detail;
 land = max(land * vec3(1.23,1.20,1.19), vec3(.005,.01,.007));
 vec4 swell = texture2D(reliefMap, p * 9.) - .5;
 vec4 ripples = texture2D(reliefMap, mat2(101.,-42.,42.,101.) * p + .1*swell.ba) - .5;
 float flow = swell.b + .45*ripples.b;
 vec3 sea = vec3(.0045,.017,.034) * (1. + .26*flow)
          + min(photo,vec3(.034,.091,.102)) * vec3(.64,.94,.84);
 // The land, shelf and sandbars stay fixed in map space. Integer tile
 // counts keep each layer continuous across the longitude seam.
 float sparkle = 0.;
 vec3 waterNormal = n;
 if (transit) {
   vec4 shoal = texture2D(reliefMap, p*147. + .36*swell.ba) - .5;
   vec4 ridge = texture2D(reliefMap, mat2(437.,-213.,213.,437.)*p + .19*shoal.ba) - .5;
   vec4 grain = texture2D(reliefMap, mat2(2507.,1081.,-1081.,2507.)*p + .14*ridge.ba) - .5;
   // Rotate the sampled slopes back to east/north before lighting them.
   // Smaller ridges soften into the lowlands near the water.
   vec2 hills = .68*shoal.rg + mat2(.9,.44,-.44,.9)*ridge.rg
              + mat2(.49,-.21,.21,.49)*grain.rg;
   float relief = 1. - .58*coast.g;
   float shade = clamp(dot(light,hills),-.73,.73) * smoothstep(-.04,.24,ndl);
   land *= 1. + relief*(.55*shade + .25*ridge.a) + .17*grain.a;
   land *= 1. + vec3(.27,.11,.06) * (ridge.b + .46*grain.b);

   // Green shallows can be brighter than the blue channel. Recover
   // their water texture only on the seaward side of the mapped shore.
   float clearWater = smoothstep(.006,.042,photo.b-photo.r);
   ocean = max(ocean,coast.g*(1.-coast.r)*clearWater);
   float banks = .55*shoal.b + .29*ridge.a + .16*grain.b;
   float shelf = coast.g * smoothstep(-.25,.55,coast.b+.36*banks);
   float jade = smoothstep(-.46,.54,flow + banks);
   sea += mix(vec3(.001,.008,.024),vec3(.004,.048,.065),jade)
        + vec3(.012,.138,.094)*shelf*(1.+.57*banks);
   vec2 drift = vec2(.0021,-.0013) * time;
   vec4 wave = texture2D(reliefMap, mat2(461.,-208.,221.,860.)*p
                  + .22*shoal.ba + drift) - .5;
   vec4 chop = texture2D(reliefMap, mat2(887.,651.,-774.,1504.)*p
                  + .13*wave.ba - drift*1.6) - .5;
   vec2 slope = wave.rg + .68*chop.gr;
   float crest = dot(slope,vec2(.48,.88));
   waterNormal = normalize(n + .14*(east*slope.x + cross(n,east)*slope.y));
   float surf = coast.g * (1.-smoothstep(.012,.092,abs(coast.b-.44+.065*banks)));
   sparkle = ocean * (.32*smoothstep(.31,.72,crest)
           + surf*smoothstep(-.24,.33,crest+.36*wave.a));
   sea *= 1. + .29*shoal.a + .19*ridge.a + .28*crest + .16*chop.a;
   sea += vec3(.092,.13,.12)*surf;
 }
 #ifdef CAMERA_EARTH
 // Beyond the finest mosaic level, soften the rectangular colour blocks
 // with smaller, map-anchored ridges. Mip filtering removes the finest
 // slopes before a high frequency can shimmer during a pan.
 float closeView = 1. - smoothstep(.000004, .000035, pixel);
 if (closeView > 0.) {
   vec4 folds = texture2D(reliefMap, mat2(857.,397.,-397.,857.) * p + .23*ripples.ba) - .5;
   vec4 scrub = texture2D(reliefMap, mat2(3403.,-2186.,2186.,3403.) * p + .14*folds.ba) - .5;
   vec4 tuft = texture2D(reliefMap, mat2(14234.,8311.,-8311.,14234.) * p + .19*scrub.ba) - .5;
   vec2 slope = mat2(.91,-.42,.42,.91)*folds.rg
              + mat2(.84,.54,-.54,.84)*scrub.rg + .76*tuft.rg;
   float exposure = clamp(dot(slope,light),-.63,.63);
   float cover = .49*scrub.b + .36*tuft.b + .25*folds.b;
   land *= 1. + closeView*(.53*exposure + .32*scrub.a + .26*tuft.a
              + vec3(.56,.28,.14)*cover);

   // Break up broad swells with short wind ripples. Restrict foam to
   // broken crests, and keep the underlying water dark out of the sun.
   vec2 breeze = vec2(.006,-.012)*time;
   vec4 wavelets = texture2D(reliefMap,mat2(2987.,1415.,-3565.,6384.)*p
                    + .18*folds.ba + breeze) - .5;
   vec4 spray = texture2D(reliefMap,mat2(17159.,-8529.,9461.,33243.)*p
                    + .1*wavelets.ba + breeze*2.3) - .5;
   float chop = wavelets.g + .74*spray.r + .36*scrub.g;
   float comb = smoothstep(.3,.72,chop+.34*folds.a);
   waterNormal = normalize(waterNormal + closeView * .083 *
                 (east*wavelets.r + cross(n,east)*chop));
   sparkle *= mix(1.,smoothstep(-.21,.5,chop+.52*spray.b),closeView);
   sea *= 1. + closeView*(.24*chop + .18*wavelets.a + .1*folds.b);
   sea += closeView*vec3(.034,.067,.084)*comb;
 }
 #endif
 vec3 day = mix(land, sea, ocean);

 // Intersect the ray toward the sun with the cloud shell (radius 1.0012
 // in Earth radii). Rotate the tangent displacement into map coordinates.
 float path = .00240144 / (sqrt(sun*sun + .00240144) + sun);
 vec2 cloudUv = vUv + vec2(time * .00000015, 0.)
              + light * path / vec2(6.283185 * max(.12, length(n.xz)), 3.141593);
 vec4 cloud = texture2D(cloudMap, cloudUv);
 float shadow = transit ? 0. : cloudShadow * smoothstep(.016, .84, pow(cloud.r * cloud.a,.69));
 vec3 lit = day * (.15 + .85 * sqrt(sun));
 vec3 halfDir = normalize(sunDir + viewDir);
 float glint = pow(max(dot(waterNormal, halfDir), 0.), 188.) * ocean * smoothstep(0., .2, sun);
 lit += vec3(.44, .42, .38) * glint * (1. + .77*flow + .39*ripples.a);
 lit *= 1. - .49 * shadow;
 // NASA Black Marble grayscale, equirectangular like the day mosaics.
 // Sample the observed footprint before wrapping longitude so that the
 // antimeridian doesn't make the sampler average an entire hemisphere.
 float intensity = texture2D(nightMap, vUv).r;
 float width = float(textureSize(nightMap, 0).x);
 float footprint = max(pixel * .7071, 1. / width);
 // Let adjacent bright districts contribute a soft halo. Match its extent
 // in degrees on both resolutions, and in screen pixels farther from Earth.
 float lod = log2(width * max(.20/360., footprint * 1.65));
 float district = textureLod(nightMap, vUv, lod).r;
 float distanceFade = smoothstep(.04, .52, footprint * 360.);
 float core = max(0., (intensity-.024)/.976);
 float density = smoothstep(.015, .44, district);
 // Suppress isolated offshore lights and stop the coarse light grid from
 // filling bays. From orbit, retain small islands inside a mixed pixel.
 float landCover = mix(1.-ocean, coast.r, coast.g);
 float shore = mix(landCover, 1., distanceFade);
 float power = mix(1.67, .85, distanceFade);
 float glow = pow(core,power) * (.26 + .74*density) * shore;
 // At close range the brightest cells saturate in the source mosaic.
 // Modulate their brightness with local daylight contrast and fixed grain
 // inside the observed footprint. This adds texture, never new sources.
 float closeLights = 1.-smoothstep(.003,.025,pixel*360.);
 float contrast = dot(photo-local,vec3(.36,.53,.11));
 float grain = texture2D(reliefMap, mat2(271.,-54.,54.,271.)*p).r - .5;
 float blocks = clamp(.61 + 3.*contrast + 1.25*grain + .78*ripples.g, .08, 1.2);
 glow *= mix(1., blocks, closeLights);
 float haze = district * density * (.14 + .86*shore);
 vec3 dark = day * vec3(.024, .052, .093) + vec3(.001,.002,.005);
 // Warm suburbs and paler, brighter cores. The camera-facing cloud shell
 // provides the occlusion. The sun-projected shadow is displaced at dusk.
 dark += glow * mix(vec3(.48,.16,.033),vec3(.87,.56,.29),core*core)
       + haze * vec3(.12,.046,.012);

 if (transit) {
   lit += vec3(.38,.46,.49) * sparkle * (.13 + .58*sun + glint);
   dark += day * vec3(.064,.12,.21) + vec3(.016,.028,.046)*sparkle;
 }
 if (tracking) {
   // Retain the coast in blue moonlight. Let the low sun warm the last
   // sliver of terrain and cast a copper reflection over the water.
   dark += day * vec3(.048,.082,.11) + vec3(.001,.003,.007);
   float low = exp(-abs(ndl-.035)*12.);
   lit *= mix(vec3(1.),vec3(1.54,.86,.56),low);
   lit += low * vec3(.08,.029,.007) * (.38 + glint);
 }
 vec3 color = mix(dark, lit, daylight);

 // A short sightline sees less air. Near the limb the longer optical
 // path attenuates the surface and replaces it with scattered skylight.
 float air = (1. - exp(-length(cameraPosition - vWorld) * 4.)) / sqrt(mu*mu + .006);
 float dusk = exp(-abs(ndl) * 13.);
 vec3 scatter = mix(vec3(.19, .36, .69), vec3(.44, .19, .09), dusk);
 scatter *= smoothstep(-.15, .08, ndl) * (.43 + .57 * sqrt(sun));
 if (tracking) {
   scatter += dusk * vec3(.23,.058,.009) * smoothstep(-.16,0.,ndl);
   air *= mix(1.25,.62,mu);
 }
 color = mix(color, scatter, 1. - exp((transit ? -.025 : -.088) * air));
 gl_FragColor = vec4(color, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,m3=`
uniform vec3 sunDir;
uniform float strength;
uniform float atmosphereFade;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vec3 n = normalize(vNormal);
 vec3 v = normalize(cameraPosition - vWorld);
 float ndl = dot(n, sunDir);
 // Fade out with altitude above the geometric horizon, across both shells.
 float altitude = max(0., length(cross(vWorld, v)) - 100.);
 float rim = exp(-4.5 * altitude);
 // Feather both shells to their silhouette, including the photo view.
 float edge = max(.001, length(vWorld) - 100.);
 rim *= atmosphereFade * (1. - smoothstep(.7 * edge, edge, altitude));
 float day = smoothstep(-.17, .29, ndl);
 float dawn = exp(-abs(ndl) * 12.);
 vec3 col = mix(vec3(.115, .31, .68), vec3(.67, .26, .095), dawn);
 gl_FragColor = vec4(col, rim * strength * (.065 + .935 * day));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,g3=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${Np}
void main() {
 surfacePoint(100.12);
 vec2 uv = vUv + vec2(time * .00000015, 0.);
 vec4 sampleCloud = texture2D(cloudMap, uv);
 float density = sampleCloud.r * sampleCloud.a;
 vec3 n = normalize(vNormal);
 float ndl = dot(n, sunDir);
 float dist = length(cameraPosition - vWorld);
 vec3 east = normalize(vec3(n.z,0.,-n.x) + vec3(1e-6,0.,0.));
 vec2 light = vec2(dot(sunDir,east), dot(sunDir,cross(n,east)));
 // Read the sunward and shaded sides of the same cloud bank. The
 // difference lights exposed edges and leaves the lee side in skylight.
 vec2 texel = vec2(1./4096., 1./2048.);
 vec2 stepUv = light * texel * vec2(1./max(.18, length(n.xz)), 1.);
 float toward = texture2D(cloudMap, uv + stepUv).a;
 float away = texture2D(cloudMap, uv - stepUv).a;
 float relief = away - toward;
 float closeUp = 1. - smoothstep(.3, 1.4, length(fwidth(uv / texel)));
 if (closeUp > 0.) {
   vec2 p = uv * vec2(1.,.5);
   vec4 coarse = texture2D(reliefMap, p * 186.) - .5;
   vec4 fine = texture2D(reliefMap, mat2(887.,-326.,326.,887.)*p + .06*coarse.ba) - .5;
   float local = textureLod(cloudMap, uv, 1.35).a;
   density += closeUp * (.24*(density - local)
             + density * (1. - density) * (.92*coarse.b + .58*fine.b));
   relief += closeUp * dot(.32*coarse.rg + .17*fine.rg, light);
   #ifdef CAMERA_EARTH
   vec4 wisp = texture2D(reliefMap, mat2(3767.,1362.,-1362.,3767.)*p + .21*fine.ba) - .5;
   density += closeUp * density * (1.-density) * (.54*wisp.b+.25*wisp.a);
   relief += closeUp * (.13*dot(wisp.rg,light) + .12*wisp.a);
   #endif
 }
 float day = smoothstep(-.11,.32,ndl);
 float dusk = exp(-abs(ndl)*12.);
 float shade = clamp(.42 + .44*density + .48*relief, .07, 1.);
 if (!gl_FrontFacing) shade *= .38;
 vec3 direct = mix(vec3(1.32, 1.31, 1.28), vec3(1., .36, .095), dusk);
 vec3 col = mix(vec3(.015,.026,.047), vec3(.115,.17,.25)
          + direct * shade * (.36 + .64*sqrt(max(ndl, 0.))), day);
 // Fade the shell around the camera to avoid an opaque sheet on descent.
 float coverage = smoothstep(.006, .76, pow(max(0.,density),.69)) * smoothstep(.035,1.35,dist);
 gl_FragColor = vec4(col, coverage * min(1., 1.23*opacity));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function kg(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function Cg(n,e,t){let i=new Ji(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function Ig(n,e,t=.35,i=!1){let s=new _t().setFromPoints(n),r=i?new Lr({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new ii({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new Ki(s,r);return i&&a.computeLineDistances(),a}function Up(n){return{lat:13,lon:125,range:dn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var zp=n=>382/Math.min(1,n);function x3(n,e,t){return dn(n*e,Pg,Math.max(520,zp(t)-di,n))}function hh(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function v3(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],l=new Map,c=new Map;for(let{x:d,y:h,stand:f}of n)for(let[p,m]of f.entries()){let v=h+(p-(f.length-1)*.5)*r;for(let g of[0,1,-1,2,-2,3,-3,4,-4]){let u=dn(v+g*r,a,t-a);if(!hh(o,d-a,d+a,u,2)){o.push({left:d-a,right:d+a,cy:u}),l.set(m,u);break}}}if(s)for(let{x:d,stand:h,tag:f}of n){if(!f)continue;let p=h.map(x=>l.get(x)).filter(Number.isFinite),m=Math.min(...p)-r/2-13,v=Math.max(...p)+r/2+13,g=Math.min(e-8,32+Math.ceil(f.textContent.length*6.7)),u=[d,d-g,d-g/2].map(x=>dn(x,4,e-g-4));for(let x of[m,v,m-26,v+26,m-52,v+52]){if(x<11||x>t-11)continue;let b=u.find(w=>!hh(o,w,w+g,x));if(b!==void 0){o.push({left:b,right:b+g,cy:x}),c.set(f,{left:b,top:x-10});break}}}return{occupied:o,slots:l,tags:c}}function b3(n,e=!0){return e?1-An.smoothstep(n,12,25):1}function y3(n,e,t,i=!1){let s=nn(e.lat,e.lon).normalize();n.zoom=dn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(di+r);let a=nn(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function w3(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Oe),{width:l,height:c}=e.canvas,d=n.getPixelRatio(),h=Math.min(1,Math.floor(a*d)/l,Math.floor(o*d)/c),f=h>=.6,p=Math.floor(l*h),m=Math.floor(c*h);try{return f?n.setViewport(0,0,p/d,m/d):n.setDrawingBufferSize(l,c,1),n.render(t,i),f?e.drawImage(n.domElement,0,n.domElement.height-m,p,m,0,0,l,c):e.drawImage(n.domElement,0,0),e.canvas}finally{f?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,d),n.getContext().isContextLost()||n.render(s,r)}}function _3(n,e,t,i){let s=new Map;return function(a,o,l,c=l){let d=Array.isArray(a);if(!d&&!s.size)return!1;for(let[f,p]of s)(!d||!a.some(m=>m.id===f))&&(p.remove(),s.delete(f));if(!d)return!1;let h=[];for(let{id:f,name:p,lat:m,lon:v,suggested:g}of a){let u=s.get(f);u||(u=n.ownerDocument.createElement("button"),u.type="button",u.className="wf-map-stop"+(g?" suggested":""),u.style.position="absolute",u.style.pointerEvents="auto",u.onclick=()=>{!u.disabled&&s.get(f)===u&&i?.(f)},s.set(f,u),n.appendChild(u)),u.textContent!==p&&(u.textContent=p);let x=nn(m,v,1),{x:b,y:w,z:_}=e(x),M=_>-1&&_<1&&b>=0&&b<=o&&w>=0&&w<=l&&t(x);if(u.disabled=!M,u.style.visibility=M?"visible":"hidden",M){let I=o<140?b:dn(b,66,o-66),P=Math.min(l,c)-21,y=dn(w,21,P),E=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(L=>Math.round(y+L)).find(L=>L>=21&&L<=P&&!h.some(S=>Math.abs(I-S.x)<129&&Math.abs(L-S.y)<41));if(E==null){u.disabled=!0,u.style.visibility="hidden";continue}h.push({x:I,y:E}),u.style.left=Math.round(I)+"px",u.style.top=E+"px";let A=E-w;u.style.setProperty?.("--stop-distance",Math.hypot(b-I,A)+"px"),u.style.setProperty?.("--stop-angle",Math.atan2(-A,b-I)+"rad")}}return!0}}function M3(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function Lg(n,e,t={}){let i=M3(),s;try{s=new rs({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(G){let W=document.createElement("div");return W.className="world-fallback",W.setAttribute("role","status"),W.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",W.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild(W),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(G)}),destroy(){W.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=zt,s.toneMapping=Oi,s.toneMappingExposure=1.22;let a=new wi,o=new wi,l=new Yt(43,16/9,.1,500),c=o3(o),d=l3(o),h,f=new wt;a.add(f);let p=c3(f),m=new Yt(43,1,.002,1800),v=document.createElement("div");v.className="world-labels",v.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(v);let g=!1,u=!1,x=0,b=null,w=null,_=performance.now(),M=60,I=Date.parse(e.epoch),P=Number.isFinite(I)?I:Date.UTC(2026,0,1),y={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},E=new Set,A=Cg(8,28,47),L=Cg(0,0,0);E.add(A),E.add(L);let S={dayMap:{value:A},nightMap:{value:L},cloudMap:{value:L},sunDir:{value:dh(P,0)},time:{value:0},transit:{value:!1}};S.pacificMap={value:A},S.pacificReady={value:0},S.reliefMap={value:p3()},E.add(S.reliefMap.value),S.coastMap={value:Mg()||L},E.add(S.coastMap.value);let C=new jo,k=new URL("./assets/",document.baseURI);function N(G,W,te,ae=!1){C.load(window.CA_EMBEDDED?.[G]||new URL(G,k).href,ye=>{if(g){ye.dispose();return}ae&&(ye.colorSpace=zt),W==="night"&&(ye.format=er),ye.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),ye.wrapS=W==="pacific"?xi:vi,W==="pacific"&&(S.pacificReady.value=1),E.add(ye),te.value=ye,y[W]="ready",i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.(y.day==="ready"?"Select an aircraft to task it \xB7 Select a satellite or an airborne aircraft to open its sensor":"Loading Earth imagery")},void 0,()=>{if(!g){if(G==="earth-lights.jpg"){N("earth-lights-small.jpg",W,te);return}y[W]="unavailable",t.onStatus?.(W==="night"?"Night lights unavailable":`${W==="day"?"Earth":W} imagery unavailable \u2014 procedural fallback`)}})}N("earth-day.jpg","day",S.dayMap,!0),N("earth-pacific.jpg","pacific",S.pacificMap,!0);let O=f3(s.capabilities.maxTextureSize,navigator.deviceMemory);N(O,"night",S.nightMap),N("earth-clouds.png","clouds",S.cloudMap);let U=Eg(),z=new ai(di,192,128),H=new ai(di+.12,144,96),V=[[100.3,.4],[101.3,.13]].map(([G,W])=>({geometry:new ai(G,128,80),strength:W}));function pe(G,W,te){W.tracking={value:te},W.cloudShadow={value:1};let ae=new wt;ae.name=te?"Blue Marble globe":"Earth photography",ae.renderOrder=-3;let ye=te?{vertexShader:Op}:{vertexShader:Tg,defines:{CAMERA_EARTH:1}};W.centerU={value:.5};let ke=new ft(te?z:U,new en({...ye,uniforms:W,fragmentShader:u3}));ke.frustumCulled=te,ae.add(ke);let ze=new wt,st={value:1};ze.renderOrder=-3;for(let{geometry:Ke,strength:De}of V)ze.add(new ft(Ke,new en({uniforms:{sunDir:W.sunDir,strength:{value:te?De*1.34:De},atmosphereFade:st},vertexShader:Op,fragmentShader:m3,transparent:!0,side:Pn,depthWrite:!1,blending:es})));let et={centerU:W.centerU,cloudMap:W.cloudMap,reliefMap:W.reliefMap,sunDir:W.sunDir,time:W.time,opacity:{value:.76}},je=new ft(te?H:U,new en({...ye,uniforms:et,fragmentShader:g3,transparent:!0,depthWrite:!1}));return je.frustumCulled=te,te||(je.renderOrder=1),ae.add(ze,je),G.add(ae),{group:ae,clouds:je,atmosphere:ze,atmosphereFade:st,opacity:et.opacity}}let{clouds:Y,atmosphere:ne}=pe(o,S,!1),Te={...S,time:{value:0},sunDir:{value:dh(P,0)},transit:{value:!1}},X=pe(a,Te,!0);function me(G,W=x,te=1,ae=!1,ye=null){if(g||u||!G||!Number.isFinite(W))return null;let ke=G.route?.length?dr(G.route,W):G;if(!Number.isFinite(ke.lat)||!Number.isFinite(ke.lon))return null;h||(h=document.createElement("canvas"),h.width=1440,h.height=810);let ze=h.getContext("2d",{alpha:!1});return ze?(y3(l,ke,te,ae),S.transit.value=ae,S.centerU.value=ke.lon/360+.5,Y.visible=ne.visible=!ae,S.time.value=W,S.sunDir.value.copy(dh(P,W)),ae&&d(l,S.sunDir.value),c(l,ae?ye:null,1.4),i.invalidate(),w3(s,ze,o,l,a,m)):null}let Z=O0();E.add(Z);let ue={atlas:{value:Z},sunDir:Te.sunDir,spacing:{value:1}},Me=new ft(z,new en({uniforms:ue,vertexShader:Op,fragmentShader:U0,transparent:!0,blending:Dc,blendSrc:Nc,blendDst:Fc}));Me.renderOrder=-2,a.add(Me);let Re=new _i(16773335,2.8);a.add(Re,new Zo(7575484,.7));let be=kg(e.seed||42),Ae=[],ee=[];for(let G=0;G<3400;G++){let W=be()*2-1,te=be()*Math.PI*2,ae=650+be()*300;Ae.push(Math.sqrt(1-W*W)*Math.cos(te)*ae,W*ae,Math.sqrt(1-W*W)*Math.sin(te)*ae);let ye=.2+be()*.65;ee.push(ye*.75,ye*.84,ye)}let ve=new _t;ve.setAttribute("position",new ot(Ae,3)),ve.setAttribute("color",new ot(ee,3));let ge=new No(ve,new Ca({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(ge);let Le=[],B=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[G,W,te,ae]of B){let ye=document.createElement("div");ye.textContent=G,ye.style.cssText=`position:absolute;left:0;top:0;color:${ae?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${ae?12:10}px system-ui;letter-spacing:${ae?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,v.appendChild(ye),Le.push({el:ye,pos:nn(W,te,4),large:ae})}let We=!1,Fe=_3(v,gs,Os,t.onPickStop),Q=[...e.assets||[],...e.satellites||[]].filter((G,W,te)=>G.route?.length&&te.findIndex(ae=>ae.id===G.id)===W),re=new wt;a.add(re);let D=vg(re,Q,nn),R=new Map,q=new Map,oe=new wt;a.add(oe);for(let G of Q){let W=Rg[G.side]||Rg.neutral,te=document.createElement("div");te.textContent=G.side==="red"?i3(e,G.id):Ya(G),G.side==="blue"&&(te.className="wf-source-tag",te.setAttribute("aria-label",Ya(G)),te.title=(G.roster?.type||Ya(G))+" \xB7 Open live camera"),te.role="button",te.tabIndex=0;let ae=()=>{!We&&Ie(G)&&t.onSelect?.(G.id)};te.onclick=ae,te.onkeydown=De=>{(De.key==="Enter"||De.key===" ")&&(De.preventDefault(),De.stopPropagation(),ae())},te.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new tt(W).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,v.appendChild(te);let ye=document.createElement("span"),ke=G.side==="blue"&&["aircraft","drone"].includes(G.kind),ze=!!s3(G);if(ke||ze){if(ke&&G.home&&!q.has(G.home.id)){let De=document.createElement("span");De.className="wf-airfield",De.textContent=G.home.name.split(" (")[0],De.hidden=!0,v.appendChild(De),q.set(G.home.id,De)}ye.className=ze?"wf-aircraft-pin red":"wf-aircraft-pin blue",ye.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",ye.innerHTML=ze?r3("100%"):nr(G,"100%"),ye.firstElementChild.style.display="block"}else ye.className="wf-position "+G.side;ye.setAttribute("aria-hidden","true"),ye.style.display="none",v.appendChild(ye);let st=new _t;st.setAttribute("position",new vn(new Float32Array(291),3));let et=new Ki(st,new ii({color:W,opacity:.5,transparent:!0,depthWrite:!1}));et.frustumCulled=!1,oe.add(et);let je=new _t;je.setAttribute("position",new vn(new Float32Array(543),3));let Ke=new Ki(je,new ii({color:W,opacity:.16,transparent:!0,depthWrite:!1}));Ke.frustumCulled=!1,Ke.visible=!1,oe.add(Ke),R.set(G.id,{asset:G,label:te,pin:ye,aircraft:ke,fighter:ze,trail:et,orbit:Ke,p:new $,lastTrailTime:-1/0,screen:null})}let we,ce=document.createElement("span");ce.className="wf-pair-tag",ce.textContent="OPFOR  \xD7 2",ce.hidden=!0,v.appendChild(ce);let Ve=new wt;a.add(Ve);let Ne=e.weather?.box?e.weather:null,Xe=()=>{};if(Ne){let[G,W]=Ne.box.lon,[te,ae]=Ne.box.lat,ye=138,ke=126,ze=document.createElement("canvas");ze.width=ye,ze.height=ke;let st=ze.getContext("2d"),et=st.createImageData(ye,ke),je=new zn(ze);je.colorSpace=zt,je.minFilter=je.magFilter=Qt,E.add(je);let Ke=46,De=42,ut=[],mt=[],on=[];for(let Dt=0;Dt<=De;Dt++)for(let Ct=0;Ct<=Ke;Ct++){let _e=nn(ae+(te-ae)*Dt/De,G+(W-G)*Ct/Ke,9);ut.push(_e.x,_e.y,_e.z),mt.push(Ct/Ke,1-Dt/De)}for(let Dt=0;Dt<De;Dt++)for(let Ct=0;Ct<Ke;Ct++){let _e=Dt*(Ke+1)+Ct,nt=_e+Ke+1;on.push(_e,nt,_e+1,_e+1,nt,nt+1)}let Xn=new _t;Xn.setAttribute("position",new ot(ut,3)),Xn.setAttribute("uv",new ot(mt,2)),Xn.setIndex(on);let ln=new ft(Xn,new Bn({map:je,transparent:!0,depthWrite:!1,opacity:.9}));ln.renderOrder=-1,Ve.add(ln);let qi=[[te,G],[te,W],[ae,W],[ae,G],[te,G]].flatMap(([Dt,Ct],_e,nt)=>{if(!_e)return[];let[Ot,At]=nt[_e-1];return Array.from({length:24},(ui,Yn)=>nn(Ot+(Dt-Ot)*Yn/23,At+(Ct-At)*Yn/23,9))});Ve.add(Ig(qi,12575978,.22,!0));let Rt=-1;Xe=Dt=>{let Ct=Math.floor(Dt/600);if(Ct===Rt)return;Rt=Ct;let _e=Ct/6;for(let nt=0;nt<ke;nt++)for(let Ot=0;Ot<ye;Ot++){let At=lh(Ne,ae+(te-ae)*(nt+.5)/ke,G+(W-G)*(Ot+.5)/ye,_e),ui=4*(nt*ye+Ot),Yn=236,Ii=241,Kn=243,br=255*dn((At-.12)/.5,0,1)*.8;if(At>.62){let mi=dn((At-.62)/.2,0,1);Yn=120+115*mi,Ii=205+20*mi,Kn=110-50*mi,br=215}if(At>.86){let mi=dn((At-.86)/.1,0,1);Yn=235,Ii=70-30*mi,Kn=60+130*mi,br=235}br*=dn(Math.min(Ot,ye-1-Ot,nt,ke-1-nt)/7,0,1),et.data[ui]=Yn,et.data[ui+1]=Ii,et.data[ui+2]=Kn,et.data[ui+3]=br}st.putImageData(et,0,0),je.needsUpdate=!0,i.invalidate()}}let lt=[],Ce=yg(a,v,nn,t.onSite),Be=new wt;a.add(Be);let Ze=(e.pirs||[]).map(G=>{let W=new wt;W.position.copy(nn(G.lat,G.lon,4)),W.quaternion.setFromUnitVectors(new $(0,0,1),W.position.clone().normalize());let te=.65,ae=new ft(new Ni(te,te+.018,80),new Bn({color:15848096,transparent:!0,opacity:.5,side:tn,depthWrite:!1}));W.add(ae);let ye=new ft(new Ni(.06,.09,32),ae.material.clone());return W.add(ye),Be.add(W),{pir:G,group:W,ring:ae}}),Ye=new ft(new Ni(.85,.9,80),new Bn({color:16777215,transparent:!0,opacity:.7,side:tn,depthWrite:!1}));Ye.visible=!1,a.add(Ye);let Ue=new wt;a.add(Ue);let rt=[];function j(){let G=e.collections||[];if(!(rt.length<=G.length&&rt.every((te,ae)=>te.collection.id===G[ae]?.id))){for(let te of rt)for(let ae of[te.mesh,te.line])Ue.remove(ae),ae.geometry.dispose(),ae.material.dispose();rt.length=0}for(let te=0;te<rt.length;te++)rt[te].collection=G[te];if(rt.length!==G.length)for(;rt.length<G.length;){let te=G[rt.length],ae=new Bn({color:9431279,transparent:!0,opacity:.075,side:tn,depthWrite:!1,blending:es}),ye=new ft(new Bo(1,1,48,1,!0),ae);ye.visible=!1,Ue.add(ye);let ke=Ig([new $,new $],10809343,.5);ke.visible=!1,Ue.add(ke),rt.push({collection:te,mesh:ye,line:ke})}}j();let Ge=Ag(e,x),Ie=G=>G&&(G.side==="red"?Ge.has(G.id):!n3(e,G.id,x));function qe(){let G=Q.filter(W=>W.side==="red"&&Ie(W));return G.length?G:Q.filter(Ie)}let xe=Up(m.aspect),le={...xe},Pe="theatre",it=1,vt=1,pt=null,In=performance.now();m.position.copy(nn(23,118,3900)),m.lookAt(nn(13,115));function qn(G){Pe=["theatre","orbital","surface","globe","director"].includes(G)?G:"theatre",In=performance.now(),pt=Pe==="surface"?Ie(R.get(b)?.asset)?b:qe()[0]?.id:null,Pe==="globe"&&Object.assign(le,{lat:18,lon:115,range:zp(m.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),Pe==="orbital"&&Object.assign(le,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),Pe==="theatre"&&Object.assign(le,Up(m.aspect)),Pe==="surface"&&Object.assign(le,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function Rl(G,W=!0){if(G==null){b=null,pt=null;return}if(!Ie(R.get(G)?.asset))return;if(b=G,!W){pt!==G&&(pt=null);return}pt=G;let te=R.get(G),ae=dr(te.asset.route,x);Object.assign(le,{lat:ae.lat,lon:ae.lon,targetAlt:ae.alt||0,origin:0,range:9,tilt:.43}),Pe="focus",In=performance.now()}qn("theatre");function mr(){i.invalidate(),it=Math.max(1,n.clientWidth),vt=Math.max(1,n.clientHeight),s.setSize(it,vt,!1),m.aspect=it/vt,m.updateProjectionMatrix(),Pe==="theatre"&&le.lon===125&&(le.range=Up(m.aspect).range),Pe==="globe"&&le.origin===1&&(le.range=zp(m.aspect))}let na=new ResizeObserver(mr);na.observe(n),mr(),Object.assign(xe,le);let an=null,Ci=null,gr=!1;function pi(G){Pe==="director"&&(Pe="focus"),In=performance.now();let W=Math.max(Pg,le.range-le.origin*di);if(le.origin=0,le.range=x3(W,G,m.aspect),pt&&le.range>W){let te=Math.max(0,1.4-.25*Math.log(Math.max(1,le.range)));le.tilt=Math.min(le.tilt,te)}}function ia(G){if(G.button!==0||Ci||an?.id===G.pointerId)return;let W={x:G.clientX,y:G.clientY,startX:G.clientX,startY:G.clientY,id:G.pointerId};gr=!!an,an?Ci=W:an=W,r.setPointerCapture(G.pointerId)}function to(G){if(!an)return;if(Ci){let ae=G.pointerId===an.id?an:Ci;if(ae.id!==G.pointerId)return;let ye=ae===an?Ci:an,ke=Math.max(12,Math.hypot(ae.x-ye.x,ae.y-ye.y));ae.x=G.clientX,ae.y=G.clientY;let ze=Math.max(12,Math.hypot(ae.x-ye.x,ae.y-ye.y));ke!==ze&&pi(ke/ze);return}if(an.id!==G.pointerId)return;let W=G.clientX-an.x,te=G.clientY-an.y;if(Math.hypot(G.clientX-an.startX,G.clientY-an.startY)>4&&(gr=!0),gr)if(In=performance.now(),Pe==="director"&&(Pe="focus"),G.shiftKey||pt&&le.range<12)le.heading-=W*.006,le.tilt=dn(le.tilt+te*.006,0,1.4);else{pt=null;let ae=dn(le.range/320,.001,.25);le.lon-=W*ae,le.lat=dn(le.lat+te*ae,-85,85)}an.x=G.clientX,an.y=G.clientY}function ms(G){if(an?.id===G.pointerId)an=Ci;else if(Ci?.id!==G.pointerId)return;if(Ci=null,r.hasPointerCapture(G.pointerId)&&r.releasePointerCapture(G.pointerId),!We&&!gr&&G.type==="pointerup"){let W=r.getBoundingClientRect(),te=G.clientX-W.left,ae=G.clientY-W.top,ye=null,ke=24;for(let ze of R.values())if(ze.screen&&Ie(ze.asset)){let st=Math.hypot(ze.screen.x-te,ze.screen.y-ae);st<ke&&(ye=ze,ke=st)}ye&&(b=ye.asset.id,t.onSelect?.(b))}}function xr(G){G.preventDefault();let W=G.deltaMode===1?16:G.deltaMode===2?vt:1;G.deltaY&&pi(Math.exp(dn(G.deltaY*W*(G.ctrlKey?.01:.0025),-.28,.28)))}function no(){!We&&b&&Rl(b)}function vr(G){if(G.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(G.key)&&(G.preventDefault(),In=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(G.key)&&G.stopPropagation();let W=dn(le.range/50,.02,4);G.key==="ArrowLeft"&&(le.lon-=W),G.key==="ArrowRight"&&(le.lon+=W),G.key==="ArrowUp"&&(le.lat=dn(le.lat+W,-85,85)),G.key==="ArrowDown"&&(le.lat=dn(le.lat-W,-85,85)),G.key==="+"&&pi(.8),G.key==="-"&&pi(1.25),G.key==="Escape"&&qn("theatre")}function io(G){G.preventDefault(),u=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function so(){u=!1,i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",ia),r.addEventListener("pointermove",to),r.addEventListener("pointerup",ms),r.addEventListener("pointercancel",ms),r.addEventListener("lostpointercapture",ms),r.addEventListener("wheel",xr,{passive:!1}),r.addEventListener("dblclick",no),r.addEventListener("keydown",vr),r.addEventListener("webglcontextlost",io),r.addEventListener("webglcontextrestored",so);let ro=new $,sa=new $,Cl=new $;function Fh(G,W){let te=Pe==="director"?qe():[],ae=te.length>0;if(ae){let De=x/1800,ut=De%1;pt=te[Math.floor(De)%te.length].id,Object.assign(le,{origin:0,range:13+4*Math.cos(ut*Math.PI),heading:.52+1.9*ut+Math.floor(De)*2.4,tilt:.74-.27*Math.sin(ut*Math.PI)})}if(pt&&R.has(pt)){let De=dr(R.get(pt).asset.route,x);le.lat=De.lat,le.lon=De.lon,le.targetAlt=Math.max(.25,De.alt||0),(ae||xe.range<12)&&(xe.lat=De.lat,xe.lon=De.lon,xe.targetAlt=le.targetAlt)}!ae&&W.cinematic&&!an&&performance.now()-In>5e3&&(le.heading+=G*.025);let ye=ae?1:1-Math.exp(-G*5.4);for(let De of["lat","range","tilt","targetAlt","origin"])xe[De]+=(le[De]-xe[De])*ye;let ke=le.heading-xe.heading;xe.heading+=Math.atan2(Math.sin(ke),Math.cos(ke))*ye;let ze=((le.lon-xe.lon+180)%360+360)%360-180;xe.lon+=ze*ye;let st=nn(xe.lat,xe.lon).normalize(),et=new $(-Math.sin(xe.lon*Xr),0,-Math.cos(xe.lon*Xr)),Ke=new $().crossVectors(st,et).normalize().clone().multiplyScalar(Math.cos(xe.heading)).addScaledVector(et,Math.sin(xe.heading));ro.copy(st).multiplyScalar((di+xe.targetAlt*Bp)*(1-xe.origin)),sa.copy(ro).addScaledVector(st,xe.range*Math.cos(xe.tilt)).addScaledVector(Ke,-xe.range*Math.sin(xe.tilt)),sa.length()<di+.025&&sa.setLength(di+.025),m.position.copy(sa),Cl.copy(st).multiplyScalar(Math.sin(xe.tilt)).addScaledVector(Ke,Math.cos(xe.tilt)).normalize(),m.up.copy(Cl),m.lookAt(ro),m.updateMatrixWorld(),m.near=.1,m.updateProjectionMatrix()}function Os(G){let W=G.clone().sub(m.position),te=W.length();W.divideScalar(te||1);let ae=m.position.dot(W),ye=m.position.lengthSq()-di*di,ke=ae*ae-ye;if(ke<0)return!0;let ze=-ae-Math.sqrt(ke);return ze<0||ze>te-.06}function gs(G){let W=G.clone().project(m);return{x:(W.x+1)*it/2,y:(-W.y+1)*vt/2,z:W.z}}function F(G,W,te,ae){let ye=G.asset.kind==="satellite",ke=ye&&ae&&!G.orbit.visible;if(G.trail.visible=te,G.orbit.visible=ye&&ae,!(te||G.orbit.visible))return;if(!ke&&Math.abs(W-G.lastTrailTime)<(ye?3:15)){if(ye&&te){let et=G.trail.geometry.attributes.position,je=et.count-1,{x:Ke,y:De,z:ut}=G.p;(et.getX(je)!==Math.fround(Ke)||et.getY(je)!==Math.fround(De)||et.getZ(je)!==Math.fround(ut))&&(et.setXYZ(je,Ke,De,ut),et.needsUpdate=!0)}return}G.lastTrailTime=W;let ze=ye?1800:G.asset.kind==="aircraft"?3600:18e3,st=G.trail.geometry.attributes.position;for(let et=0;et<=96;et++){let je=dr(G.asset.route,Math.max(0,W-ze*(1-et/96)));nn(je.lat,je.lon,Math.max(1.5,je.alt||0),Ds),st.setXYZ(et,Ds.x,Ds.y,Ds.z)}if(st.needsUpdate=!0,G.orbit.visible){let et=G.orbit.geometry.attributes.position;for(let je=0;je<=180;je++){let Ke=dr(G.asset.route,dn(W-2800+je/180*5600,0,e.duration||86400));nn(Ke.lat,Ke.lon,Ke.alt||0,Ds),et.setXYZ(je,Ds.x,Ds.y,Ds.z)}et.needsUpdate=!0}}function J(G){j();for(let W of rt){let te=W.collection,ae=te.start??te.t??te.requested??0,ye=R.get(te.asset||te.asset_id)?.asset.sensor,ke=te.scan_end??Math.min(te.completed_at??te.end??ae+40,ae+(ye==="EO"?20:ye==="SAR"?25:40)),ze=R.get(te.asset||te.asset_id),st=(e.pirs||[]).find(on=>on.id===(te.pir||te.pir_id)),et=!!ze&&!!st&&Ie(ze.asset)&&!Fp(ze.asset,G)&&!t3(ze.asset,G)&&G>=ae&&G<=ke;if(W.mesh.visible=W.line.visible=et,!et)continue;let je=ze.p,Ke=nn(st.lat,st.lon,1),De=je.clone().sub(Ke),ut=De.length();W.mesh.position.copy(je).add(Ke).multiplyScalar(.5),W.mesh.quaternion.setFromUnitVectors(h3,De.normalize()),W.mesh.scale.set(.6,ut,.6);let mt=W.line.geometry.attributes.position;mt.setXYZ(0,je.x,je.y,je.z),mt.setXYZ(1,Ke.x,Ke.y,Ke.z),mt.needsUpdate=!0,W.line.geometry.computeBoundingSphere(),W.mesh.material.opacity=.045+.035*Math.sin((G-ae)*.1)**2}}function fe(G,W={}){if(g||u)return;x=dn(Number.isFinite(G)?G:0,0,e.duration||86400);let te=performance.now(),ae=Math.min(.1,Math.max(.001,(te-_)/1e3));_=te,M+=(1/ae-M)*.035;let ye=W.quality||"high";if(w!==ye&&(w=ye,s.setPixelRatio(Math.min(window.devicePixelRatio||1,w==="low"?1:w==="medium"||w==="balanced"?1.4:1.8)),mr()),ue.sunDir.value.copy(dh(P,x)),Re.position.copy(ue.sunDir.value).multiplyScalar(400),Te.time.value=x,Ge=W.contacts||Ag(e,x),b&&!Ie(R.get(b)?.asset)&&(b=null),pt&&!Ie(R.get(pt)?.asset)&&(pt=null,Pe!=="director"&&qn("theatre")),Fh(ae,W),!i.changed(x,xe,b,W))return;let ke=b3(xe.range,y.day==="ready");Me.visible=ke>0,Me.material.blendAlpha=ke,X.group.visible=ke<1,X.atmosphereFade.value=1-ke,X.clouds.visible=W.weather!==!1&&!Ne,X.opacity.value=.54+.24*An.smoothstep(xe.range,54,195),Te.cloudShadow.value=X.clouds.visible?X.opacity.value/.78:0,Ve.visible=W.weather!==!1&&!W.cinematic,Ve.visible&&Xe(x),We=Fe(W.stops,it,vt,W.stopPanel?.offsetTop),ue.spacing.value=Math.log(xe.range*.078)/Math.log(5),oe.visible=Ue.visible=!W.cinematic;let ze=!We&&W.encounters!==!1?d3(e,null,x):null,st=ze?.event.asset,et=0,je=R.get(st),Ke=je?dr(je.asset.route,x):null,De=Ke&&nn(Ke.lat,Ke.lon,Math.max(.25,Ke.alt||0)),ut=p(De,ze,xe.range),mt;if(ut&&W.labels!==!1&&!W.cinematic&&Os(ut)){let _e=gs(ut);_e.z>-1&&_e.z<1&&_e.x>0&&_e.x<it&&_e.y>0&&_e.y<vt&&(mt=_e,ce.style.left=Math.round(_e.x)+"px",ce.style.top=Math.round(_e.y)+"px")}ce.hidden=!mt;let on=({asset:_e})=>_e.id===st?0:_e.side==="blue"?_e.kind==="satellite"?2:1:_e.id===b?3:_e.side==="red"?4:5,Xn=Array.from(R.values()).sort((_e,nt)=>on(_e)-on(nt)||_e.asset.id.localeCompare(nt.asset.id)),ln=new Map;for(let _e of q.values())_e.hidden=!0;for(let _e of Xn)if(Fp(_e.asset,x)){let nt=_e.asset.home.id;ln.has(nt)||ln.set(nt,[]),ln.get(nt).push(_e)}let qi=[];for(let[_e,nt]of ln){let{lat:Ot,lon:At}=nt[0].asset.home,ui=nn(Ot,At,.25),{x:Yn,y:Ii,z:Kn}=gs(ui);Kn>-1&&Kn<1&&Yn>0&&Yn<it&&Ii>0&&Ii<vt&&Os(ui)&&qi.push({x:Yn,y:Ii,stand:nt,tag:q.get(_e)})}let{slots:Rt,tags:Dt,occupied:Ct}=v3(qi,it,vt,mp(xe.range),!We&&W.labels!==!1&&!W.cinematic);for(let[_e,{left:nt,top:Ot}]of Dt)_e.hidden=!1,_e.style.left=Math.round(nt)+"px",_e.style.top=Math.round(Ot)+"px";for(let _e of Xn){if(!Ie(_e.asset)){_e.trail.visible=_e.orbit.visible=!1,_e.pin.style.display=_e.label.style.display="none",_e.screen=null;continue}let nt=Fp(_e.asset,x);_e.aircraft&&nt!==_e.parked&&(_e.parked=nt,_e.label.classList.toggle("wf-parked",nt),_e.label.title=(_e.asset.roster?.type||Ya(_e.asset))+" \xB7 "+(nt?"Parked at "+_e.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Ot=dr(_e.asset.route,x);nn(Ot.lat,Ot.lon,Math.max(.25,Ot.alt||0),_e.p),F(_e,x,!nt&&_e.asset.side!=="red"&&W.trails!==!1,W.orbits!==!1);let At=gs(_e.p),ui=At.z>-1&&At.z<1&&At.x>0&&At.x<it&&At.y>0&&At.y<vt&&Os(_e.p);if(nt&&Rt.has(_e)&&(At.y=Rt.get(_e)),_e.screen=ui?At:null,_e.pin.style.display=ui?"block":"none",_e.label.style.display="none",!ui)continue;let Yn=Math.round(At.x),Ii=Math.round(At.y),Kn=12;if(_e.aircraft||_e.fighter){let yr=(_e.fighter?a3:mp)(xe.range),oo=wr=>{let Uu=dr(_e.asset.route,wr);return gs(nn(Uu.lat,Uu.lon,Math.max(.25,Ot.alt||0),Ds))},xs=nt?-35:F0(oo(x-.5),oo(x+.5));_e.pin.style.width=_e.pin.style.height=yr+"px",_e.pin.style.transform=`translate(${Yn-yr/2}px,${Ii-yr/2}px) rotate(${xs}deg)`,Kn=yr/2+4}else _e.pin.style.transform=`translate(${Yn-4}px,${Ii-4}px) rotate(45deg)`;if(We||W.cinematic||W.labels===!1||et>=20)continue;let br=_e.asset.side==="blue",mi=(nt&&it>550?71:20)+Math.ceil(_e.label.textContent.length*7.5),U1=br?[0,-26,26,-52,52,-78,78]:[0,26,-26],ao;for(let yr of U1){for(let oo of[1,-1]){let xs=Yn+(oo===1?Kn:-Kn-mi),wr=Ii+yr;if(!(xs<0||xs+mi>it||wr<12||wr>vt-12)&&!(mt&&!br&&Math.abs(xs+mi/2-mt.x)<94&&Math.abs(wr-(mt.y-14))<75)&&!hh(Ct,xs,xs+mi,wr,2)){ao={left:xs,cy:wr,right:xs+mi,side:oo,dy:yr};break}}if(ao)break}if(!ao)continue;let{left:B1,cy:z1,dy:Fu,side:Ou}=ao;_e.label.style.display="block",_e.label.style.transform="translate("+B1+"px,"+(z1-10)+"px)",_e.label.style.setProperty("--pin-side",Ou===1?"0%":"100%"),_e.label.style.setProperty("--pin-line",Math.hypot(Kn,Fu)-(_e.aircraft||_e.fighter?Kn-4:4)+"px"),_e.label.style.setProperty("--pin-angle",Math.atan2(-Fu,-Ou*Kn)+"rad"),Ct.push(ao),et++,_e.label.style.opacity=_e.asset.side==="red"||b===_e.asset.id?"1":".91"}we&&we!==je&&(we.label.classList.remove("wf-airborne"),we.label.textContent=Ya(we.asset)),we=je?.asset.side==="blue"?je:null,st&&je?.asset.side==="blue"&&!je.label.classList.contains("wf-airborne")&&(je.label.classList.add("wf-airborne"),je.label.textContent=Ya(je.asset)),D(x,W.coverage!==!1&&!W.cinematic,R,e),Ce(W.sites,{project:gs,visibleFromCamera:Os,width:it,height:vt,hidden:!!W.cinematic||We,occupied:Ct,labels:W.labels!==!1});for(let _e of Le){let nt=gs(_e.pos),Ot=!W.cinematic&&W.labels!==!1&&xe.range>9&&xe.range<178&&nt.z<1&&Os(_e.pos),At=_e.el.textContent.length*(_e.large?6:4.5);_e.el.style.display=Ot&&!hh(Ct,nt.x-At,nt.x+At,nt.y)?"block":"none",Ot&&(_e.el.style.left=`${nt.x}px`,_e.el.style.top=`${nt.y}px`)}for(let{pir:_e,group:nt,ring:Ot}of Ze)nt.visible=!W.cinematic&&x>=(_e.issued||0)&&x<=(_e.deadline||e.duration||86400),Ot.material.opacity=.23+.1*Math.sin(x*.04);if(Ye.visible=!W.cinematic&&!!R.get(b)?.screen,Ye.visible){let _e=R.get(b);Ye.position.copy(_e.p),Ye.quaternion.copy(m.quaternion),Ye.scale.setScalar(_e.p.distanceTo(m.position)*12/vt),Ye.material.opacity=.55+.2*Math.sin(x*.4)}J(x),s.render(a,m)}function de(G){if(g||!G||G.id!==e.id)return!1;e=G,i.invalidate();let W=new Map([...e.assets||[],...e.satellites||[]].map(te=>[te.id,te]));for(let[te,ae]of R)W.has(te)&&(ae.asset=W.get(te));for(let te of Ze)te.pir=(e.pirs||[]).find(ae=>ae.id===te.pir.id)||te.pir;return j(),!0}function se(){if(g)return;g=!0,na.disconnect(),r.removeEventListener("lostpointercapture",ms);for(let[te,ae]of[["pointerdown",ia],["pointermove",to],["pointerup",ms],["pointercancel",ms],["wheel",xr],["dblclick",no],["keydown",vr],["webglcontextlost",io],["webglcontextrestored",so]])r.removeEventListener(te,ae);let G=new Set,W=new Set;for(let te of[a,o])te.traverse(ae=>{ae.geometry&&G.add(ae.geometry);for(let ye of Array.isArray(ae.material)?ae.material:[ae.material])ye&&W.add(ye)});for(let te of G)te.dispose();for(let te of W)te.dispose();for(let te of E)te.dispose();s.dispose(),s.forceContextLoss(),r.remove(),v.remove()}function He(){let G=[re,oe,Ue,Be,Ye,Ve,f],W="Coral-Sentry-"+Pe+"-"+Math.floor(x)+"s.png";return A0(s,a,m,W,G)}return{update:fe,resize:mr,setView:qn,focus:Rl,setPayload:de,destroy:se,saveStill:He,renderCameraEarth:me,diagnostics:()=>({webgl:!0,contextLost:u,textures:{...y},assets:R.size,collections:rt.length,activeBeams:rt.filter(G=>G.mesh.visible).length,view:Pe,selected:b,fps:Math.round(M),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((m.position.length()-di)/Bp),chartWeight:Me.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var Dg=35,S3=.6,E3=.08,T3=.95,A3=25,Ng=15,R3=35,Hp=n=>Math.max(0,Math.min(1,n)),$n=(n,e=4)=>Math.round(n*10**e)/10**e;function Vp(n){let e=1;for(let t of n)e*=1-Hp(t);return 1-e}function fh(n,e,t,i=1,s=0){let r=[];for(let a of n){let o=li(e,a),l=a.range_km,c=Hp((l-o+Dg)/(2*Dg));if(c<=0)continue;let d=Math.min(T3,(a.readiness??.7)+E3*s*(a.event?0:1)),h=1-S3*Math.min(1,o/l)**2,f=a.pk??.7,p=d*t*c*f*h*i;r.push({id:a.id,name:a.name,kind:a.kind||"sam",p:$n(p),readiness:$n(d,2),willingness:$n(t,2),geometry:$n(c,2),pk:f,rangeFactor:$n(h,2),susceptibility:i,distanceKm:Math.round(o),rangeKm:Math.round(l),event:!!a.event})}return r.sort((a,o)=>o.p-a.p),{p:$n(Math.min(.97,Vp(r.map(a=>a.p)))),parts:r}}function Fg(n){return n.parts.length?n.parts.map(t=>`${t.name} ${Wt(t.p)} (ready ${t.readiness.toFixed(2)} \xD7 fire ${t.willingness.toFixed(2)} \xD7 in-envelope ${t.geometry.toFixed(2)} \xD7 pk ${t.pk.toFixed(2)} \xD7 range ${t.rangeFactor.toFixed(2)}`+(t.susceptibility!==1?` \xD7 aircraft ${t.susceptibility.toFixed(2)}`:"")+")").join("; ")+(n.parts.length>1?`; combined 1 \u2212 \u03A0(1 \u2212 p) = ${Wt(n.p)}`:""):"outside every air-defence envelope"}var Og=n=>1-(1-n)**.5,Ug=n=>1-(1-n)**(1/12);function Bg(n,e,t){let i=[];for(let s of n){if(s.kind!=="asat_laser")continue;let r=as(s,t).elevation,a=as(e,t),o=as(s,t),l=li(e,s),c=(a.slantKm**2+o.slantKm**2-(2*6371.0088*Math.sin(l/6371.0088/2))**2)/(2*a.slantKm*o.slantKm),d=Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI,h=Hp((r-Ng)/(R3-Ng)),f=Math.exp(-((d/A3)**2)),p=(s.risk??.3)*h*f;p>=.005&&i.push({id:s.id,name:s.name,p:$n(p),siteP:s.risk??.3,elevation:$n(r,1),mask:$n(h,2),offAxis:$n(d,1),falloff:$n(f,3),distanceKm:Math.round(l)})}return i.sort((s,r)=>r.p-s.p),{p:$n(Vp(i.map(s=>s.p))),parts:i}}function zg(n,e){let t=[];for(let i of n){if(i.kind!=="asat_jammer")continue;let s=li(i,e),r=i.reach_km||400,a=Math.exp(-((s/r)**2)),o=(i.risk??.2)*a;o>=.01&&t.push({id:i.id,name:i.name,p:$n(o),siteP:i.risk??.2,distanceKm:Math.round(s),reachKm:Math.round(r),falloff:$n(a,3)})}return t.sort((i,s)=>s.p-i.p),{p:$n(Vp(t.map(i=>i.p))),parts:t}}function Hg(n,e){let t=Math.round(n*100),i=Math.round(e*100);if(t===i)return`unchanged at ${i}%`;if(t<=0)return`from 0% to ${i}%`;let s=Math.round((e-n)/n*100);return`from ${t}% to ${i}% (${s>0?"increased":"reduced"} by ${Math.abs(s)}%)`}var ph={};function Vg(n,e,t=4){let i=n.stages;return e<=1?i[0]:e<=Math.max(2,Math.floor((t+1)/2))?i[1]:i[2]}function Gp(n,e){let t=e.observations,i=Vg(n,e.turn,e.max_turn),s=v=>t.filter(g=>g.kind===v),r=s("own_activity"),a=v=>[...v].sort(),o=a(new Set(r.filter(v=>v.sensitivity==="high").map(v=>v.sector)));o.length||(o=a(new Set(r.map(v=>v.sector))));let l=a(new Set(r.map(v=>v.sector).filter(v=>!o.includes(v)))),c={};for(let v of s("aircraft_detection"))c[v.sector]=(c[v.sector]||0)+1;let d=s("base_recon"),h=a(new Set(d.flatMap(v=>v.reach||[]))),f=[];o.length&&f.push(`Main effort to protect: sector(s) ${o.join(", ")}.`+(l.length?` Lesser activity in ${l.join(", ")}.`:"")),Object.keys(c).length&&f.push("Adversary ISR aircraft were detected over "+Object.entries(c).sort().map(([v,g])=>`${v} (${g} time${g>1?"s":""})`).join(", ")+".");for(let v of d)f.push(`Reconnaissance of ${v.name}: ${(v.ready||[]).join(", ")||"nothing"} ready to fly; within reach of sector(s) ${(v.reach||[]).join(", ")||"none"}.`);let p=a(new Set(s("comms_observed").map(v=>v.channel)));p.length&&f.push(`His reports have been observed moving on: ${p.join(", ")}.`);let m=s("public_pass").length;return m&&f.push(`${m} satellite pass(es) over the area this period are predictable from public orbits.`),{stage:i.key,stageName:i.name,intent:i.intent,mainEffort:o,otherActivity:l,detections:c,threatened:h,lines:f}}function C3(n,e){let{observations:t,turn:i}=e,s=Gp(n,e),r=Vg(n,i,e.max_turn),a=new Set(s.mainEffort),o=new Set(s.otherActivity),l=s.detections,c=(u,x=1,b=.7,w=.45)=>a.has(u)?x:o.has(u)?b:w,d=Object.fromEntries(t.filter(u=>u.kind==="own_sector").map(u=>[u.sector,u])),h=Object.fromEntries(t.filter(u=>u.kind==="own_activity").map(u=>[u.sector,u])),f=t.filter(u=>u.kind==="own_history"),p=(u,x)=>Math.max(-9,...f.filter(b=>b.action===u&&b.target===x).map(b=>b.turn_used)),m=i>=(e.max_turn??4),v=[];function g(u,x,b,w,_){let M=n.moves[u];if(!M||w<=0)return;let I=M.family==="posture"?r.posture:r[M.family];if(n.delayed.includes(u)&&m)return;let P=p(u,x)===i-1?.55:1;v.push({type:u,target:x,provenance:b,score:Math.round(w*I*P*1e3)/1e3,principle:M.principle,rationale:n.principles[M.principle].title.split(":")[0]+": "+_})}for(let u of t)if(u.kind==="public_pass"){let x=u.sector,b=(u.sensor||"EO")==="EO",w=c(x),_=u.national?1.15:1;b&&d[x]&&g("DECEPTION",x,(h[x]||d[x]).obs_id,.95*w,`an optical satellite (${u.asset}) passes over sector ${x} at ${u.time||"a known time"}; cover the activity there`),b||g("DOWNLINK_DEGRADATION",u.asset,u.obs_id,.8*w*_,`radar sees through camouflage, so delay what ${u.asset} collects over sector ${x}`),g("SAT_INTERRUPTION",u.asset,u.obs_id,.7*w*_,`${u.asset} is a key sensor node over sector ${x}; take it out of the system`)}else if(u.kind==="aircraft_detection"){let x=u.sector,b=c(x,1,.8,.6)*(1+.2*((l[x]||1)-1));g("AIRBORNE_DENIAL",x,u.obs_id,.9*b,`ISR aircraft have worked sector ${x}; close the airspace over it`),g("FIGHTER_CAP",x,u.obs_id,.75*b,`his aircraft return to sector ${x}; have a patrol waiting next period`),d[x]&&(l[x]||0)>=2&&g("SAM_REDEPLOY",x,u.obs_id,.95*b,`repeated ISR flights over sector ${x}; bring a second battery forward`)}else if(u.kind==="own_activity"){let x=u.sector;d[x]||(g("SURFACE_PICKET",x,u.obs_id,.8,`the activity in sector ${x} has no air defence of its own; station a destroyer there`),g("FIGHTER_CAP",x,u.obs_id,.55,`cover the undefended activity in sector ${x} with a patrol`))}else if(u.kind==="base_recon")for(let x of u.reach||[])(u.ready||[]).length&&g("FIGHTER_CAP",x,u.obs_id,.85*(a.has(x)?1:.5),`reconnaissance shows ${u.ready.length} aircraft ready at ${u.name}, within reach of sector ${x}`);else u.kind==="known_airfield"?g("UAS_RECON",u.base,u.obs_id,p("UAS_RECON",u.base)<0?.9:.5,`watch the flight line at ${u.name} to learn what will fly next`):u.kind==="comms_observed"?g("COMMS_DISRUPTION",u.channel,u.obs_id,1,`his reports move on ${u.channel}; cut the link and the report does not arrive`):u.kind==="known_infrastructure"&&g("COMMS_DISRUPTION",u.channel,u.obs_id,.5,`${u.channel} is fixed infrastructure and his first choice for reporting`);for(let u of s.threatened.filter(x=>d[x]).sort())g("AIRBORNE_DENIAL",u,d[u].obs_id,.5*(a.has(u)?1:.6),`aircraft seen readying within reach of sector ${u}`);return v}function Gg(n,e){if(!Object.keys(ph).length)for(let[l,c]of Object.entries(n.lines))for(let d of c.moves)ph[d]=l;let t=(l,c)=>c.score-l.score||(l.type<c.type?-1:l.type>c.type?1:0)||(String(l.target)<String(c.target)?-1:String(l.target)>String(c.target)?1:0),i=C3(n,e).sort(t),s=[],r={},a=l=>s.some(c=>c.target===l.target)||(r[l.type]||0)>=2?!1:(r[l.type]=(r[l.type]||0)+1,s.push({type:l.type,target:l.target,provenance:l.provenance,rationale:l.rationale,principle:l.principle,line:ph[l.type],score:l.score}),!0),o=Object.keys(n.lines).map(l=>i.find(c=>ph[c.type]===l)).filter(Boolean);for(let l of o.sort(t))s.length<e.budget&&a(l);for(let l of i){if(s.length>=e.budget)break;a(l)}return s}var $p=60,Xg=18,hr=(n,e)=>(n||[]).find(e),$g=(n,e)=>n.replace(/\{(\w+)\}/g,(t,i)=>e[i]??"");function Ai(n,e){return Math.min(n.meta.periods-1,Math.max(0,Math.floor(e/n.meta.period_seconds)))}function Xp(n,e,t,i,s){let r=e.profiles[s];if(s==="close")return{centre:{lat:i.lat,lon:i.lon},radius:r.orbit_km,profile:s};let a=n.sectors[i.sector],o=e.holding||e.home,l=a.ring_km?Math.min(a.ring_km+40,Math.max(0,li(a,o)-20)):70,c=Va(a,o,l);return li(c,i)>r.range_km*.9&&(c=Va(i,o,r.range_km*.88)),{centre:c,radius:Xg,profile:s}}function Yp(n,e){return[...n.threats,...e?.systems||[]]}function Yg(n,e,t){let i=n.meta.posture;return Math.min(.95,n.sectors[e.sector].willingness*i[Math.min(t,i.length-1)])}function jg(n,e,t,i,s,r,a=s.profile){let o=e.periods[r],l=new Set(e.detections.filter(d=>d.sector===i.sector&&d.period<r).map(d=>d.period)).size+(o?.recon.has(t.home.id)?1:0),c=fh(Yp(n,o),s.centre,Yg(n,i,r),t.susceptibility,l);return{...c,alerts:l,warned:!!o?.recon.has(t.home.id),why:Fg(c),ingress:Og(c.p),hourly:Ug(c.p),killShare:a==="close"?t.close_kill_share??t.kill_share:t.kill_share}}function I3(n,e,t){return{index:n,start:e,end:t,ccd:new Set,denied:new Set,closeDenied:new Set,satDown:new Map,downlink:new Set,comms:new Map,systems:[],baseClosed:new Set,nmc:new Set,ped:!1,surge:new Set,recon:new Set,red:null,white:[]}}function P3(n,e={}){let t=n.seed,i=n.duration,s=n.meta.period_seconds,r=n.meta.periods,a=[...e.orders||[]].sort((S,C)=>S.t-C.t),o=[...e.reports||[]].sort((S,C)=>S.t-C.t),l=[...e.escalations||[]].sort((S,C)=>S.t-C.t),c=n.pirs.map(S=>({...S,baseDeadline:S.deadline,changes:[]})),d=new Map(c.map(S=>[S.id,S])),h={periods:[],events:[],red:[],detections:[],satOutages:[],aircraft:new Map,pirs:c,tips:[],rejected:[]},f=(S,C,k,N,O={})=>h.events.push({id:C+"-"+h.events.length,t:S,side:"white",kind:C,title:k,detail:N,severity:"info",...O}),p=new Map;for(let S of n.assets.filter(Ht)){let C=S.route[0],k=C.alt>0;p.set(S.id,{asset:S,phase:k?"holding":"parked",lat:C.lat,lon:C.lon,alt:C.alt,centre:k?{lat:C.lat,lon:C.lon}:null,radius:Xg,angle:0,profile:k?"standoff":"close",readyAt:0,order:null,pir:null,route:[],timeline:[],checks:0,nextCheck:1/0,sorties:0,detected:new Set})}let m=[],v=[],g=0,u=0,x=null,b=(S,C)=>{let k=S.timeline.at(-1),N={t:C,phase:S.phase,pir:S.pir?.id||null,profile:S.profile,order:S.order?.id||null,readyAt:S.readyAt,eta:S.eta??null,damaged:!!S.damaged};(!k||["phase","pir","profile","order","readyAt","damaged"].some(O=>k[O]!==N[O]))&&S.timeline.push(N)},w=(S,C)=>{let k=S.route.at(-1);k&&k.t===C?Object.assign(k,{lat:S.lat,lon:S.lon,alt:S.alt}):S.route.push({t:C,lat:S.lat,lon:S.lon,alt:S.alt})},_=(S,C)=>{let k=n.pirs.find(ne=>ne.sector===S)||{sector:S,...n.sectors[S]},N=n.assets.find(ne=>ne.profiles.close&&!ne.profiles.standoff),O=n.assets.find(ne=>ne.profiles.standoff),U=x.index,z=Yg(n,k,U),H=(ne,Te)=>Xp(n,ne,ne.holding||ne.home,{...k,lat:n.sectors[S].lat,lon:n.sectors[S].lon},Te).centre,V=Yp(n,{systems:x.systems.filter(ne=>ne!==C)}),pe=Yp(n,x),Y=(ne,Te)=>ne?Hg(fh(V,H(ne,Te),z,ne.susceptibility).p,fh(pe,H(ne,Te),z,ne.susceptibility).p):"not applicable";return{risk_change:Y(N,"close"),standoff_change:Y(O,"standoff")}};function M(S,C){let k=[],N=(V,pe)=>k.push({obs_id:`OBS-${S+1}-${String(k.length+1).padStart(2,"0")}`,kind:V,...pe}),O=Object.values(n.sectors).sort((V,pe)=>V.id<pe.id?-1:1);for(let V of O)V.defended&&N("own_sector",{sector:V.id,name:V.name});let U={};for(let V of n.pirs)U[V.sector]=Math.min(U[V.sector]??9,V.priority);for(let V of Object.keys(U).sort())N("own_activity",{sector:V,name:n.sectors[V].name,sensitivity:U[V]===1?"high":"routine",note:"own force activity that higher command wants concealed"});let z=[...new Set(n.assets.filter(Ht).map(V=>V.home.id))].sort();for(let V of z)N("known_airfield",{base:V,name:n.bases[V].name});for(let V of[...x.recon].sort()){let pe=[...p.values()].filter(ne=>ne.asset.home.id===V&&ne.phase==="parked"&&ne.readyAt<=C),Y=O.filter(ne=>pe.some(Te=>li(Te.asset.home,ne)<=Te.asset.speed_kmh*5)).map(ne=>ne.id);N("base_recon",{base:V,name:n.bases[V].name,ready:pe.map(ne=>ne.asset.roster.type.split(" (")[0]).sort(),reach:Y})}let H=[];for(let V of n.satellites.filter(Vn))for(let pe of O){let Y=Is(n,V,pe).find(ne=>ne.start>=C&&ne.start<C+s&&!(V.sensor==="EO"&&qd(n,V,pe,ne.tca).dark));Y&&H.push({asset:V.id,asset_type:V.type,sector:pe.id,time:Se(Y.start),sensor:V.sensor,national:!!V.national,start:Y.start,end:Y.end,note:"public orbital geometry; tasking unknown"})}for(let V of H.sort((pe,Y)=>pe.start-Y.start||(pe.asset<Y.asset?-1:1)))N("public_pass",V);for(let V of h.detections)V.period<S&&n.sectors[V.sector].defended&&N("aircraft_detection",{asset_type:V.type,sector:V.sector,turn_detected:V.period+1});N("known_infrastructure",{channel:"PRIMARY"});for(let V of[...new Set(o.filter(pe=>pe.t<C&&pe.channel&&pe.action!=="WITHHOLD").map(pe=>pe.channel))].sort())N("comms_observed",{channel:V});for(let V of v)N("own_history",V);return{turn:S+1,max_turn:r,budget:n.meta.red_budget,observations:k}}function I(S,C,k,N){let O={period:S,t:C,estimate:Gp(n.doctrine,k),moves:[],observations:k.observations.length};for(let U of N){let z=k.observations.find(V=>V.obs_id===U.provenance),H={...U,label:n.doctrine.moves[U.type].label,effect:""};if(U.type==="DECEPTION")x.ccd.add(U.target),H.effect=`Camouflage, concealment and deception over ${n.sectors[U.target].name} until ${Se(C+s)}.`;else if(U.type==="DOWNLINK_DEGRADATION")x.downlink.add(U.target),H.effect=`${U.target} downlink jammed until ${Se(C+s)}.`;else if(U.type==="SAT_INTERRUPTION"){let V=n.satellites.find(ne=>ne.id===U.target),pe=Math.min(i,z.start+n.meta.sat_disable_hours*3600);h.satOutages.push({sat:U.target,kind:V.sensor==="EO"?"dazzle":"jam",from:z.start,passEnd:z.end,until:pe,sector:z.sector}),H.effect=`${U.target} ${V.sensor==="EO"?"dazzled":"jammed"} on its ${Se(z.start)} pass; payload offline until ${Se(pe)}.`;let Y=hr(n.narratives.SAT_INTERRUPTION?.[V.sensor],ne=>ne.fx===(V.sensor==="EO"?"dazzle":"jam"));f(z.end,"sat_interrupted",`${V.name}: payload offline`,`${Y?.text||""} ${V.name} is unavailable until ${Se(pe)}.`.trim(),{severity:"major",asset:V.id,end:pe})}else if(U.type==="COMMS_DISRUPTION"){let V=n.comms.channels[U.target],pe=V.disruptions||[],Y=pe[Math.floor(os(t,`comms:${S}:${U.target}`)*pe.length)]||{title:"Channel disrupted",how:"",effect:"",restore:""};x.comms.set(U.target,{...Y,source:"red"}),H.effect=`${V.name} down until ${Se(C+s)}: ${Y.title}.`,f(C+600,"comms_down",`J6: ${V.name} down`,`${Y.title}. ${Y.how} ${Y.effect} The ${V.name.toLowerCase()} is down until ${Se(C+s)}.`,{severity:"major",channel:U.target,end:C+s})}else if(U.type==="AIRBORNE_DENIAL"){x.denied.add(U.target);let V=n.narratives.AIRBORNE_DENIAL||[],pe=V[Math.floor(os(t,`deny:${S}:${U.target}`)*V.length)];H.effect=`Airspace over ${n.sectors[U.target].name} closed to ISR aircraft until ${Se(C+s)}.`,f(C+300,"airspace_closed",`J2: air-defence closure over ${n.sectors[U.target].name}`,`${pe?.text||""} Any aircraft holding an orbit for ${n.sectors[U.target].name} will be turned away until ${Se(C+s)}. Satellites are unaffected.`.trim(),{severity:"major",sector:U.target,end:C+s})}else m.push({type:U.type,target:U.target,period:S+1}),H.effect="Ordered now; in force next period.";v.push({action:U.type,target:U.target,turn_used:S+1}),O.moves.push(H)}x.red=O,h.red.push(O)}function P(S,C){x=I3(S,C,C+s),h.periods.push(x);for(let O of m.filter(U=>U.period===S)){if(O.type==="UAS_RECON"){x.recon.add(O.target),f(C+120,"counter_recon","J2: OPFOR reconnaissance UAS off your airfield",`A PLA WZ-7 high-altitude, long-endurance (HALE) reconnaissance UAS held an orbit off ${n.bases[O.target].name} last period with line of sight to the flight line. Assess that OPFOR has observed aircraft readiness at that base: air defences facing sorties from there are at a raised alert state this period.`,{severity:"moderate",base:O.target,end:C+s});continue}let U={FIGHTER_CAP:"CAP",SAM_REDEPLOY:"SAM_MOVE",SURFACE_PICKET:"PICKET"}[O.type],z=n.event_systems[U];if(!z)continue;let H=n.sectors[O.target],V={id:`${U}-${O.target}-${S+1}`,name:z.name,kind:z.kind,range_km:z.range_km,pk:z.pk,readiness:z.readiness,lat:H.lat+(z.dlat||0),lon:H.lon+(z.dlon||0),event:!0,sector:O.target,until:C+s};x.systems.push(V),f(C+120,"threat",z.title,`${Se(C)}. `+Wg($g(z.text,{sector:H.name,..._(O.target,V)})),{severity:"major",sector:O.target,end:C+s})}for(let O of n.white_events.filter(U=>U.period===S)){let U=O.effect,z=O.candidates,H={},V=!0;if(U.comms_down){let Y=n.comms.channels[U.comms_down];x.comms.set(U.comms_down,{title:O.title,how:"",effect:"",restore:"",source:"white",cause:U.cause}),H.channel=Y.name.toLowerCase()}else if(U.asset_down?.kind==="sat"){let Y=hr(z.assets,Te=>!x.satDown.has(Te)&&!h.satOutages.some(X=>X.sat===Te&&X.until>C)),ne=n.satellites.find(Te=>Te.id===Y);ne&&(x.satDown.set(Y,{why:U.asset_down.why,until:C+s}),Object.assign(H,{asset:ne.name,asset_type:ne.type})),V=!!ne}else if(U.asset_down?.kind==="air"){let Y=hr(z.assets,ne=>p.get(ne)?.phase==="parked"&&p.get(ne).readyAt<=C);if(Y){let ne=p.get(Y);x.nmc.add(Y),ne.readyAt=C+s,Object.assign(H,{asset:ne.asset.name,asset_type:ne.asset.roster.type})}V=!!Y}else if(U.base_closed){let Y=hr(z.bases,ne=>[...p.values()].some(Te=>Te.asset.home.id===ne&&Te.phase!=="lost"));Y&&(x.baseClosed.add(Y),H.base=n.bases[Y].name),V=!!Y}else if(U.latency?.vendor_pick){let Y=n.satellites.find(ne=>ne.id===hr(z.assets,Te=>n.satellites.some(X=>X.id===Te)));Y&&(x.surge.add(Y.id),Object.assign(H,{asset:Y.name,asset_type:Y.type,latency:"two hours"})),V=!!Y}else if(U.latency)x.ped=!0;else if("deadline_shift"in U){let Y=d.get(hr(z.pirs,ne=>{let Te=d.get(ne);return Te.issued<=C&&Te.deadline-s>C&&!o.some(X=>X.pir===ne&&X.t<C&&X.action!=="ESCALATE")}));Y&&(Y.deadline-=s,Y.changes.push({t:C,deadline:Y.deadline,why:"brief"}),Object.assign(H,{pir:Y.id,deadline:Se(Y.deadline)})),V=!!Y}else if(U.close_denied){let Y=hr(z.sectors,ne=>n.sectors[ne]);x.closeDenied.add(Y),H.sector=n.sectors[Y].name}else if(U.partner_report){let Y=d.get(hr(z.pirs,ne=>d.get(ne).issued<=C&&d.get(ne).deadline>C));Y&&(h.tips.push({t:C+180,pir:Y.id,text:U.partner_report}),Object.assign(H,{pir:Y.id,sector:n.sectors[Y.sector].name})),V=!!Y}if(!V)continue;let pe=$g(O.text.replace("turn {deadline}","{deadline}").replace("{latency} period after collection instead of two","{latency} after collection instead of six hours").replace(/this period/g,`until ${Se(C+s)}`).replace(/one period late/g,"six hours late"),H);x.white.push({...O,values:H}),f(C+180,"white_event",O.title,`${Se(C)}. `+Wg(pe),{severity:O.kind==="support"?"info":"moderate",key:O.key,end:C+s,tag:O.tag})}let k=M(S,C);I(S,C,k,Gg(n.doctrine,k));let N=vl(n,S);f(C,"metoc",`METOC: period ${S+1}`,`${N.pattern}. Winds aloft ${N.wind}.`,{brief:N,period:S}),S===0&&f(0,"inject","J2: Operation CORAL SENTRY",`${Se(0)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues ${c.filter(O=>O.issued===0).map(O=>O.id).join(", ")}. Report by each requirement's latest time information is of value (LTIOV).`,{severity:"major"}),S===r-1&&f(C,"inject","J2: final reporting period",`${Se(C)}. Final reporting period. At ${Se(i)} the Commander decides whether to move U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report.`,{severity:"major"})}function y(S,C,k){let N=d.get(C.pir),O=S.asset;if(!N||!O.profiles[C.profile]||N.issued>C.t)return"unknown requirement";if(x.closeDenied.has(N.sector)&&C.profile==="close")return"stand-off restriction";if(S.phase==="parked"){if(k<S.readyAt)return"not ready";if(x.baseClosed.has(O.home.id))return"airfield closed";S.sorties++,f(k,"launch",`${O.name} airborne`,`${O.roster.type} launched from ${O.home.name} for ${N.id}, ${N.title}.`,{side:"blue",asset:O.id,pir:N.id})}else if(!["transit","station","hold","holding","rtb"].includes(S.phase)||S.damaged)return"unavailable";let U=Xp(n,O,S,N,C.profile);return Object.assign(S,{phase:"transit",order:C,pir:N,profile:C.profile,centre:U.centre,radius:U.radius,entry:Va(U.centre,S,U.radius),checks:0,nextCheck:1/0}),S.eta=k+li(S,S.entry)/O.speed_kmh*3600,null}function E(S,C,k,N){let O=S.asset,U=os(t,`kill:${S.order.id}:${N}`)<k.killShare,z=n.sectors[S.pir.sector].name,H=k.parts[0];if(U){let V=n.narratives.ENGAGED?.[0]?.text||"";Object.assign(S,{phase:"lost",lostAt:C,alt:0,nextCheck:1/0}),f(C,"aircraft_lost",`${O.name} shot down`,`${O.roster.type} shot down by OPFOR air defences over ${z} (${H.name}; period risk ${Wt(k.p)}). Airframe lost for the rest of the exercise. ${V}`,{severity:"critical",side:"blue",asset:O.id,pir:S.pir.id,risk:k})}else{let V=n.narratives.DAMAGED?.[0]?.text||"";Object.assign(S,{phase:"rtb",damaged:!0,nextCheck:1/0}),f(C,"aircraft_damaged",`${O.name} mission-killed`,`${O.roster.type} damaged by OPFOR air defences over ${z} (${H.name}; period risk ${Wt(k.p)}). ${V} It will be in repair for ${n.meta.repair_hours} hours after it lands.`,{severity:"critical",side:"blue",asset:O.id,pir:S.pir.id,risk:k})}}function A(S,C){let k=S.asset,N=k.speed_kmh*$p/3600;if(S.phase==="lost"||((S.phase==="turnaround"||S.phase==="repair")&&C>=S.readyAt&&(S.phase="parked",S.damaged=!1),!["transit","station","hold","holding","rtb"].includes(S.phase)))return;let U=S.pir&&n.sectors[S.pir.sector],z=S.pir&&(x.denied.has(S.pir.sector)||x.closeDenied.has(S.pir.sector)&&S.profile==="close");if(S.phase==="station"&&z?(S.phase="hold",S.nextCheck=1/0,S.holdAt=Va(U,k.holding||k.home,U.ring_km+90),f(C,"turned_away",`${k.name} turned away`,x.denied.has(S.pir.sector)?`${k.roster.type} orbit for ${S.pir.id} denied by the OPFOR air-defence closure over ${U.name}; holding outside the ring until ${Se(x.end)}.`:`${k.roster.type} withdrew from its close orbit over ${U.name} under the J3 stand-off restriction; holding until ${Se(x.end)}.`,{severity:"major",side:"blue",asset:k.id,pir:S.pir.id}),U.defended&&L(S,x.index)):S.phase==="hold"&&!z&&(S.phase="transit"),S.alt=Math.min(k.cruise_alt_km,S.alt+k.cruise_alt_km*$p/600),S.phase==="transit"||S.phase==="hold"||S.phase==="rtb"){let H=S.phase==="rtb"?k.home:S.phase==="hold"?S.holdAt:S.entry;if(li(S,H)>N)Object.assign(S,Va(S,H,N));else if(Object.assign(S,{lat:H.lat,lon:H.lon}),S.phase==="rtb"){let pe=S.damaged;Object.assign(S,{phase:pe?"repair":"turnaround",alt:0,pir:null,order:null,readyAt:C+(pe?n.meta.repair_hours:k.turnaround_hours)*3600}),f(C,"landed",`${k.name} recovered`,`${k.roster.type} landed at ${k.home.name}; ${pe?"in repair":"turning round"} until ${Se(S.readyAt)}.`,{side:"blue",asset:k.id})}else if(S.phase==="transit"){if(z)return S.phase="station",A(S,C);S.phase="station",S.arrivedAt=C,S.angle=zd(S.centre,S),S.eta=null,S.ingress=!0,S.nextCheck=C+120+Math.floor(600*os(t,`delay:${S.order.id}:${S.checks}`)),f(C,"on_station",`${k.name} on station`,`${k.roster.type} established its ${S.profile==="close"?"close":"stand-off"} orbit for ${S.pir.id}, ${S.pir.title}.`,{side:"blue",asset:k.id,pir:S.pir.id})}}else S.angle=(S.angle+N/S.radius*180/Math.PI)%360,Object.assign(S,Ha(S.centre,S.angle,S.radius));if(S.phase==="station"&&(U.defended&&L(S,x.index),C>=S.nextCheck)){let H={centre:S.centre,profile:S.profile},V=jg(n,h,k,S.pir,H,x.index),pe=S.checks++,Y=S.ingress?V.ingress:V.hourly;S.nextCheck=(S.ingress?S.arrivedAt:S.nextCheck)+3600,S.ingress=!1,V.p>0&&os(t,`engage:${S.order.id}:${pe}`)<Y&&E(S,C,V,pe)}}function L(S,C){let k=S.pir.sector+":"+C;S.detected.has(k)||(S.detected.add(k),h.detections.push({sector:S.pir.sector,period:C,asset:S.asset.id,type:S.asset.roster.type}))}for(let S=0;S<=i;S+=$p){for(S%s===0&&S<i&&P(S/s,S);u<l.length&&l[u].t<=S;){let C=l[u++],k=d.get(C.pir);k&&k.deadline+s<=i&&(k.deadline+=s,k.escalated=C.t,k.changes.push({t:C.t,deadline:k.deadline,why:"escalated"}))}for(;g<a.length&&a[g].t<=S;){let C=a[g++],k=p.get(C.asset);if(!k||k.phase==="lost")continue;if(C.rtb){["transit","station","hold","holding"].includes(k.phase)&&(k.phase="rtb",k.nextCheck=1/0,f(S,"rtb",`${k.asset.name} returning to base`,`${k.asset.roster.type} is recovering to ${k.asset.home.name}.`,{side:"blue",asset:k.asset.id}));continue}let N=y(k,C,S);N&&h.rejected.push({order:C.id,why:N})}for(let C of p.values())A(C,S),b(C,S),w(C,S)}for(let S of c)f(S.issued,"pir_issued",`New requirement \xB7 ${S.id}`,S.inject_text||`${S.id}: ${S.question} LTIOV: ${Se(S.baseDeadline)}.`,{pir:S.id,severity:S.priority===1?"major":"info"}),f(S.deadline,"pir_deadline",`LTIOV \xB7 ${S.id}`,`The latest time information is of value for ${S.id} has passed.`,{pir:S.id,severity:"moderate"});for(let S of h.tips)f(S.t,"tip",`Tipper \xB7 ${S.pir}`,`${S.text}. Low confidence, single source: a tipper, not imagery.`,{pir:S.pir});h.events.sort((S,C)=>S.t-C.t);for(let S of p.values())h.aircraft.set(S.asset.id,{asset:S.asset,route:S.route,timeline:S.timeline,lostAt:S.lostAt??null,sorties:S.sorties});return h}var Wg=n=>n.charAt(0).toUpperCase()+n.slice(1);function sn(n,e,t){let i=n.aircraft.get(e);if(!i)return null;let s=i.timeline[0];for(let a of i.timeline){if(a.t>t)break;s=a}let r=i.lostAt!=null&&t>=i.lostAt;return{...s,...sr(i.route,t),lost:r,airborne:!r&&["transit","station","hold","holding","rtb"].includes(s.phase)}}function Fn(n,e,t){let i=n.pirs.find(r=>r.id===e);if(!i)return null;let s=i.baseDeadline;for(let r of i.changes)r.t<=t&&(s=r.deadline);return{...i,deadline:s,escalated:i.escalated!=null&&i.escalated<=t}}function hs(n,e){return n.pirs.filter(t=>t.issued<=e).map(t=>Fn(n,t.id,e))}function zi(n,e,t,i){let s=e.periods[Ai(n,i)],r=e.satOutages.find(o=>o.sat===t.id&&i>o.passEnd&&i<o.until);if(r)return{down:!0,why:r.kind==="dazzle"?"Focal plane safed after laser dazzle":"Radar payload offline after jamming",until:r.until,code:"offline"};let a=s.satDown.get(t.id);return a?{down:!0,why:a.why==="manoeuvre"?"Collision-avoidance manoeuvre":"Re-tasked to a national requirement outside the theater",until:a.until,code:a.why}:s.downlink.has(t.id)?{down:!0,why:"Downlink jammed: no connection to the satellite",until:s.end,code:"downlink"}:{down:!1}}function jp(n,e,t,i,s){let r=e.satOutages.find(l=>l.sat===t.id&&s.end>=l.from&&s.start<=l.passEnd);if(r)return{[r.kind]:1,source:"OPFOR counter-space action"};let a=`asat:${t.id}:${i.key}:${s.start}`;if(t.sensor==="EO"){let l=Bg(n.asat,i,sr(t.route,s.tca));return l.p>0&&os(n.seed,a)<l.p?{dazzle:.55+.45*Math.max(...l.parts.map(c=>c.falloff)),source:l.parts[0].name,risk:l}:{risk:l}}let o=zg(n.asat,i);return o.p>0&&os(n.seed,a)<o.p?{jam:.6+.4*Math.max(...o.parts.map(l=>l.falloff)),source:o.parts[0].name,risk:o}:{risk:o}}function Zp(n,e,t,i,s){let r=e.periods[Ai(n,s)],a=s/3600,o,l={};if(Vn(t)){let h=zi(n,e,t,s);if(h.down)return{ok:!1,reason:h.code,detail:h.why,until:h.until};if(o=qd(n,t,i,s),!o.ok)return o;let f=Is(n,t,i).find(m=>s>=m.start&&s<=m.end),p=f?jp(n,e,t,i,f):{};l={pass:f,dazzle:p.dazzle||0,jam:p.jam||0,source:p.source,commercial:!t.national,latency:t.national?r.ped&&t.sensor==="SAR"?n.meta.period_seconds:0:(r.surge.has(t.id)?2:n.meta.commercial_latency_hours)*3600}}else{let h=sn(e,t.id,s);if(!h||h.lost)return{ok:!1,reason:"lost"};if(!h.airborne)return{ok:!1,reason:"ground"};if(h.damaged)return{ok:!1,reason:"damaged",detail:"Sensor turret lost to battle damage"};if(ch(n.weather,h.lat,h.lon,a))return{ok:!1,reason:"weather",detail:"Severe convection: the aircraft cannot hold a stable orbit here"};if(o=wp(n,t,h,h.profile,{...i,isar_target:i.isar_identifies},s),!o.ok)return o;l={dazzle:0,jam:0,latency:0,phase:h.phase}}let c=$r(n.weather,i.lat,i.lon,a),d=Bt(o.mode);return{...o,...l,niirs:Wd(o.gsd),cloud:d?0:c,cloudField:c,cflos:d?1:Wr(c,o.elevation,n.weather.cloud_aspect),ccd:!d&&r.ccd.has(i.sector)&&i.deceivable}}function ja(n,e,t,i){let s=[];for(let r of hs(e,i)){let a=Zp(n,e,t,r,i);a.ok&&s.push({pir:r,look:a})}return s}var qg=["PRIMARY","ALTERNATE","COURIER"];function Yr(n,e,t){let i=e.periods[Ai(n,t)],s=r=>{let a=qg.indexOf(r);return a<0?qg.length:a};return Object.entries(n.comms.channels).sort(([r],[a])=>s(r)-s(a)||(r<a?-1:1)).map(([r,a])=>{let o=i.comms.get(r);return{id:r,name:a.name,bearer:a.bearer,desc:a.desc,delay:(a.delay||0)*n.meta.period_seconds,up:!o,until:o?i.end:null,cause:o?.title||""}})}function uh(n,e,t,i,s){let r=sn(e,t.id,s),a=Ai(n,s),o=e.periods[a];return Object.entries(t.profiles).sort(([l],[c])=>l<c?1:-1).map(([l,c])=>{let d=Xp(n,t,r,i,l),h=Math.max(0,li(r,d.centre)-d.radius),f=s+h/t.speed_kmh*3600,p=Ai(n,Math.min(f,n.duration-1)),m=jg(n,e,t,i,d,a,l),v=l==="close"?Ha(d.centre,0,d.radius):d.centre,g=wp(n,t,{...v,alt:t.cruise_alt_km},l,{...i,isar_target:i.isar_identifies},Math.min(f,n.duration)),u=null;r.lost?u="Aircraft lost":r.damaged?u="Mission-killed: recovering for repair":r.phase==="turnaround"||r.phase==="repair"||r.phase==="parked"&&r.readyAt>s?u=`Not ready until ${Se(r.readyAt)}`:r.phase==="parked"&&o.baseClosed.has(t.home.id)?u=`${t.home.name} is closed until ${Se(o.end)}`:o.closeDenied.has(i.sector)&&l==="close"?u=`J3 stand-off restriction over ${n.sectors[i.sector].name} until ${Se(o.end)}`:g.ok||(u=g.reason==="horizon"?"Target below the horizon from this orbit":"Target out of sensor range from this orbit");let x=null;if(g.ok&&!Bt(g.mode)){let b=1;for(let w=0;w<4;w++)b*=1-Wr($r(n.weather,i.lat,i.lon,Math.min(24,f/3600+w)),g.elevation,n.weather.cloud_aspect);x={first:Wr($r(n.weather,i.lat,i.lon,f/3600),g.elevation,n.weather.cloud_aspect),fourHours:1-b}}return{profile:l,label:c.label,station:d,distanceKm:h,eta:f,late:f>=i.deadline,risk:m,look:g,blocked:u,denied:e.periods[p]?.denied.has(i.sector)&&p===a,cloud:x,severe:ch(n.weather,v.lat,v.lon,f/3600)}})}var Wp=()=>({v:1,orders:[],shots:[],reports:[],escalations:[],seq:0}),k3=n=>"watchfloor.sentry.v1."+JSON.stringify([n.id,n.seed,n.epoch]),qp=new Map;function Jp(n,e=globalThis.localStorage){let t=k3(n);if(qp.has(t)){let r=qp.get(t);return r.world=n,r}let i=Wp();try{let r=JSON.parse(e?.getItem(t));r?.v===1&&Array.isArray(r.orders)&&(i={...Wp(),...r})}catch{}let s={world:n,log:i,revision:0,persistent:!0,_sim:null,_simRevision:-1,get sim(){return this._simRevision!==this.revision&&(this._sim=P3(this.world,this.log),this._simRevision=this.revision),this._sim},save(r=!0){r&&this.revision++;try{e?.setItem(t,JSON.stringify(this.log)),this.persistent=!!e}catch{this.persistent=!1}},nextId(r){return r+"-"+String(++this.log.seq).padStart(3,"0")},order(r,a,o,l){let c={id:this.nextId("ORD"),t:l,asset:r,pir:a,profile:o};this.log.orders.push(c),this.save();let d=this.sim.rejected.find(h=>h.order===c.id);return d?(this.log.orders.pop(),this.save(),{ok:!1,why:d.why}):{ok:!0,order:c}},recall(r,a){this.log.orders.push({id:this.nextId("ORD"),t:a,asset:r,rtb:!0}),this.save()},escalate(r,a){let o=bl(this.world,this,r,a);return o.ok?(this.log.escalations.push({pir:r,t:a}),this.save(),{ok:!0}):o},addShot(r){return this.log.shots.push(r),this.save(!1),r},updateShot(r,a){let o=this.log.shots.find(l=>l.id===r);return o&&(Object.assign(o,a),this.save(!1)),o},fileReport(r){return this.log.reports.push(r),this.save(),r},reset(){this.log=Wp(),this.save()}};return qp.set(t,s),s}function Hi(n,e,t){return n.log.shots.filter(i=>i.t<=e&&(!t||i.pir===t))}var hi=(n,e)=>!n.bumped&&n.availableAt<=e;function fs(n,e,t){return n.log.reports.map((i,s)=>[i,s]).filter(([i])=>i.t<=e&&(!t||i.pir===t)).sort((i,s)=>s[0].t-i[0].t||s[1]-i[1]).map(([i])=>i)}function bl(n,e,t,i){let s=Fn(e.sim,t,i),r=n.meta.period_seconds,a=e.log.escalations.filter(o=>o.t<=i).length;return s?a>=n.meta.escalations?{ok:!1,why:"No escalations left this exercise"}:e.log.escalations.some(o=>o.pir===t)?{ok:!1,why:`${t} has already been escalated once`}:i>=s.deadline?{ok:!1,why:"The latest time of value has passed"}:i<s.deadline-r?{ok:!1,why:"Escalation answers a deadline you cannot meet: it opens in the requirement's final reporting period"}:s.deadline+r>n.duration?{ok:!1,why:"No reporting period remains, so an extension cannot be granted"}:{ok:!0,left:n.meta.escalations-a}:{ok:!1,why:"Unknown requirement"}}function Vi(n,e,t,i){let s=Fn(e.sim,t,i),r=Hi(e,i,t),a=fs(e,i,t).filter(c=>c.action!=="ESCALATE"),o=a[0],l=o?o.action==="WITHHOLD"?"withheld":o.delivery.status==="delivered"&&o.delivery.at<=i?"reported":o.delivery.status==="delivered"?"in transit":"not delivered":i>=s.deadline?"expired":"open";return{pir:s,shots:r,held:r.filter(c=>hi(c,i)),pending:r.filter(c=>!c.bumped&&c.availableAt>i),reports:a,latest:o,status:l}}var L3={task:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},ps=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${L3[n]}"/></svg>`,Wn=(n,e,t=ps(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function Zg(n,{source:e,sourceType:t,mode:i,onExit:s,onShutter:r,onCycle:a,onTime:o,onSource:l,onEarth:c,onTask:d}){let h=document.activeElement,f=document.createElement("section");f.className="wf-camera",f.tabIndex=-1,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","Sensor console"),f.innerHTML=`
    <canvas aria-label="Sensor picture. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-bar">
      ${Wn("exit","Back to the map (Esc)",ps("exit")+"<span>Map</span>")}
      ${Wn("source","Choose another collector","<b></b><span></span>"+ps("source"))}
      ${c?Wn("earth","Wide view from the collector",ps("earth")+"<span>Wide</span>"):""}
      ${d?Wn("task","Task this aircraft",ps("task")+"<span>Task</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-data" aria-live="off"></div>
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${Wn("slower","Slower playback")}${Wn("toggle","Play (P)",ps("play"))}${Wn("faster","Faster playback")}<span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${Wn("plus","Zoom in (+)")}
      <div class="cam-scale-track cam-scale"><input type="range" min="1" max="8" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${Wn("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${Wn("prev","Previous target (\u2190)")}${Wn("next","Next target (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${Wn("grid","Grid (G)")}${Wn("shutter","Take the exposure (Space)","<i></i>")}${Wn("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${ps("film")}<span></span></div>
    <div class="cam-empty" hidden>${ps("iris")}<h2></h2><p></p>${Wn("switch","Choose another collector","Choose another collector"+ps("source"))}</div>
    <div class="cam-flash"></div>`;let p=Z=>f.querySelector(Z),m=Object.fromEntries([...f.querySelectorAll("button")].map(Z=>[Z.dataset.action,Z])),v=p("canvas"),g=v.getContext("2d",{alpha:!1}),u=p("input"),x=p(".cam-grid"),b=p(".cam-empty"),w=p(".cam-hint"),_=(Z,ue)=>{Z.textContent!==ue&&(Z.textContent=ue)};_(p("[data-action=source] b"),i),_(p("[data-action=source] span"),e),m.source.title=`${e} \xB7 ${t} \xB7 Choose another collector`,m.grid.setAttribute("aria-pressed","false"),n.append(f);let M=new Map,I=window.matchMedia("(pointer:coarse)").matches,P=window.matchMedia("(prefers-reduced-motion: reduce)"),y={frame:null,t:0,playing:!1,rate:1,shots:0,targets:0},E=1,A=0,L=0,S=!1,C=null,k=()=>y.wide?16:8,N=()=>y.wide?y.wideZoom||1:E;function O(){if(C!==null&&(cancelAnimationFrame(C),C=null),S||!y.frame)return;let Z={zoom:E,x:A,y:L,width:v.width,height:v.height},ue=typeof y.frame=="function"?y.frame(Z):y.frame;if(!ue)return;if(typeof y.frame=="function")g.drawImage(ue,0,0,v.width,v.height);else{let be=Math.max(v.width/ue.width,v.height/ue.height);g.drawImage(ue,(v.width-ue.width*be)/2,(v.height-ue.height*be)/2,ue.width*be,ue.height*be)}let Me=p(".cam-ruler"),Re=y.metres?.(Z);if(Me.hidden=!Re,Re){let be=Re*v.width*.18,Ae=[5,10,20,50,100,200,500,1e3,2e3].findLast(ee=>ee<=be)||5;Me.firstChild.style.width=Ae/Re/v.width*100+"%",_(Me.lastChild,Ae>=1e3?Ae/1e3+" km":Ae+" m")}}function U(){let Z=f.clientWidth,ue=f.clientHeight;if(!Z||!ue)return;let Me=Math.min(window.devicePixelRatio||1,Math.sqrt(1920*1200/(Z*ue))),Re=Math.max(1,Math.round(Z*Me)),be=Math.max(1,Math.round(ue*Me));v.width!==Re&&(v.width=Re),v.height!==be&&(v.height=be),O()}function z(){let Z=N();m.minus.disabled=Z<=1,m.plus.disabled=Z>=k(),_(p(".cam-zoom span"),Z.toFixed(1)+"\xD7"),u.max=String(k()),u.value=Z.toFixed(1),p(".cam-scale-track").style.setProperty("--level",(Z-1)/(k()-1)*100+"%"),v.classList.toggle("can-pan",!y.wide&&E>1),m.shutter.disabled=!y.frame||!!y.wide||!y.canShoot}function H(Z){if(S)return;let ue=y.wide,Me=y.playing,Re=!!y.frame;y={...y,...Z};let{t:be,rate:Ae,playing:ee,frame:ve,wide:ge}=y;f.classList.toggle("is-wide",!!ge),f.classList.toggle("is-waiting",!ve),f.classList.toggle("is-playing",!!ee),f.dataset.mode=y.mode||i,_(p("[data-action=source] b"),y.mode||i),_(p(".cam-condition"),ve&&y.condition||"");let Le=p(".cam-data");Le.dataset.text!==(y.data||"")&&(Le.dataset.text=y.data||"",Le.innerHTML=y.data||""),Le.hidden=!ve||!y.data;let B=p(".cam-north");B.hidden=!ve||ge||y.north==null,B.hidden||B.style.setProperty("--turn",y.north+"deg");let We=p(".cam-assignment");if(We.hidden=!y.status,!We.hidden){_(p(".cam-flight"),y.status);let Fe=p(".cam-requirement");Fe.hidden=!y.notice,y.notice&&(_(Fe,y.notice),Fe.dataset.mismatch=String(!!y.warn))}if(m.earth&&(m.earth.hidden=!y.canWide,_(p("[data-action=earth] span"),ge?"Target":"Wide"),m.earth.disabled=ge&&!y.targets),b.hidden=!!ve,ve||(_(p(".cam-empty h2"),y.emptyTitle||"No picture"),_(p(".cam-empty p"),y.emptyDetail||"")),m.switch.hidden=!!ve,_(p(".cam-clock small"),ee?Ae<0?"Replay":"Live":"Paused"),_(p(".cam-clock time"),ir(be)+" UTC"),_(p(".cam-time span"),Ae+"\xD7"),Me!==ee){let Fe=ee?"Pause (P)":"Play (P)";m.toggle.title=Fe,m.toggle.setAttribute("aria-label",Fe),m.toggle.innerHTML=ps(ee?"pause":"play")}_(p(".cam-subject small"),ge?"Wide view":y.targets===1?"1 target in reach":y.targets+" targets in reach"),_(p(".cam-subject strong"),y.target||(y.targets?"Select a target":"No target in reach")),_(p(".cam-count span"),y.shots===1?"1 exposure":y.shots+" exposures"),m.prev.disabled=m.next.disabled=y.targets<(ge?1:2),_(w,ve?ge?y.targets?"Select Target to look at a requirement":"No requirement in reach":y.canShoot?I?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Scroll to zoom \xB7 Space takes the exposure":y.why||"":""),(ge!==ue||Re!==!!ve)&&M.clear(),z(),O()}function V(Z,ue,Me){if(y.wide){c?.(Z);return}let Re=E,be=A,Ae=L;E=Number.isFinite(Z)?jt(Z,1,8):1;let ee=Math.min(.44,(E-1)/2);A=Number.isFinite(ue)?jt(ue,-ee,ee):0,L=Number.isFinite(Me)?jt(Me,-ee,ee):0,z(),!(E===Re&&A===be&&L===Ae)&&C===null&&(C=requestAnimationFrame(()=>{C=null,O()}))}function pe(Z,ue=0,Me=0){if(y.wide){c?.(jt(Z,1,16));return}let Re=jt(Z,1,8)/E;Re!==1&&V(Z,ue+(A-ue)*Re,Me+(L-Me)*Re)}function Y(){m.shutter.disabled||(P.matches||p(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),r({zoom:E,x:A,y:L,width:v.width,height:v.height}))}let ne={exit:s,task:d,source:l,switch:l,earth:()=>c?.(),shutter:Y,prev:()=>a(-1),next:()=>a(1),toggle:()=>o("toggle"),slower:()=>o("slower"),faster:()=>o("faster"),reset:()=>V(1,0,0),plus:()=>pe(Math.round((N()+(y.wide?1:.5))*10)/10),minus:()=>pe(Math.round((N()-(y.wide?1:.5))*10)/10),grid:()=>{x.hidden=!x.hidden,m.grid.setAttribute("aria-pressed",String(!x.hidden))}};f.addEventListener("click",Z=>{let ue=Z.target.closest("button");!ue||ue.hidden||ue.disabled||(Z.detail&&f.focus({preventScroll:!0}),ne[ue.dataset.action]?.())}),u.addEventListener("input",()=>pe(u.valueAsNumber)),v.addEventListener("wheel",Z=>{Z.preventDefault();let ue=v.getBoundingClientRect(),Me=Z.deltaY*(Z.deltaMode===1?16:Z.deltaMode===2?ue.height:1);pe(N()*Math.exp(-Me*.003),(Z.clientX-ue.left)/ue.width-.5,(Z.clientY-ue.top)/ue.height-.5)},{passive:!1}),v.addEventListener("pointerdown",Z=>{Z.button!==0||M.size>=2||(f.focus({preventScroll:!0}),v.setPointerCapture(Z.pointerId),M.set(Z.pointerId,Z))});let Te=()=>{let[Z,ue=Z]=M.values();return{cx:(Z.clientX+ue.clientX)/2,cy:(Z.clientY+ue.clientY)/2,d:Math.hypot(Z.clientX-ue.clientX,Z.clientY-ue.clientY)}};v.addEventListener("pointermove",Z=>{if(!M.has(Z.pointerId))return;let ue=Te();M.set(Z.pointerId,Z);let Me=Te(),Re=v.getBoundingClientRect();if(y.wide){ue.d>1&&pe((y.wideZoom||1)*Me.d/ue.d);return}let be=ue.d>1?jt(E*Me.d/ue.d,1,8):E,Ae=(ue.cx-Re.left)/Re.width-.5,ee=(ue.cy-Re.top)/Re.height-.5;V(be,Ae+(A-Ae)*be/E+(Me.cx-ue.cx)/Re.width,ee+(L-ee)*be/E+(Me.cy-ue.cy)/Re.height)});for(let Z of["pointerup","pointercancel","lostpointercapture"])v.addEventListener(Z,ue=>M.delete(ue.pointerId));function X(Z){if(Z.target!==window&&Z.target!==document.body&&Z.target!==document&&!f.contains(Z.target)||(Z.stopPropagation(),Z.metaKey||Z.altKey||Z.ctrlKey))return;if(Z.key==="Tab"){let Re=[...f.querySelectorAll("button:enabled,input")].filter(Ae=>Ae.getClientRects().length),be=Re.indexOf(document.activeElement);Z.preventDefault(),Re[be<0?Z.shiftKey?Re.length-1:0:(be+(Z.shiftKey?-1:1)+Re.length)%Re.length]?.focus();return}if(Z.key===" "&&Z.target.tagName==="BUTTON"||Z.target===u&&Z.key.startsWith("Arrow"))return;if(Z.shiftKey&&!y.wide&&y.frame&&Z.key.startsWith("Arrow")){Z.preventDefault(),V(E,A+(+(Z.key==="ArrowLeft")-+(Z.key==="ArrowRight"))*.03,L+(+(Z.key==="ArrowUp")-+(Z.key==="ArrowDown"))*.03);return}let ue={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[Z.key.toLowerCase()];if(!ue)return;Z.preventDefault();let Me=m[ue];!Me||Me.disabled||!Me.getClientRects().length||Z.repeat&&!["plus","minus"].includes(ue)||ne[ue]()}let me=new ResizeObserver(U);return me.observe(f),U(),H({}),f.focus({preventScroll:!0}),window.addEventListener("keydown",X,!0),{update:H,framing:()=>({zoom:E,x:A,y:L,width:v.width,height:v.height}),reframe:()=>V(1,0,0),dispose(){if(S)return;S=!0,C!==null&&cancelAnimationFrame(C),me.disconnect(),window.removeEventListener("keydown",X,!0),M.clear();let Z=f.contains(document.activeElement);f.remove(),Z&&h?.isConnected&&h.focus({preventScroll:!0})}}}var gh=new Map;function K(n,e=.6,t=.5,i={}){let s=[n,e,t,JSON.stringify(i)].join();if(!gh.has(s)){let{hide:r,...a}=i,o=new Tn({color:n,roughness:.82,metalness:0,...a});o.userData.tone={EO:n,SAR:e,IR:t,hide:r||{},opacity:a.opacity??1},gh.set(s,o)}return gh.get(s)}function Jg(n){for(let e of gh.values()){let t=e.userData.tone;n==="EO"?e.color.setHex(t.EO):e.color.setScalar(n==="SAR"?t.SAR**1.6:.08+.8*t.IR),e.visible=!t.hide[n]}}var ie={grey:8752533,deck:6975864,light:11120822,dark:3883078,white:15330538,black:1513756,red:11680304,rust:9063226,hatch:10722450,yellow:14264615,blue:3104138,green:4156239,orange:14248479,wood:8018490,camo:6124423,navy:2572894,concrete:10132375,tarmac:5593436,sand:14207395,olive:5988680,tarp:7304536,canvas:13617848},D3=new Zi(1,1,1),N3=new Xs(1,1,1,20),F3=new Uo(1,28),O3=new Ni(.78,1,28),vh=new ai(1,20,14);function jr(n,e,t,i,s,r,a,o,l,c=!0){let d=new ft(e,t);return d.position.set(i,s,r),d.scale.set(a,o,l),d.castShadow=c,d.receiveShadow=!0,n.add(d),d}var he=(n,e,t,i,s,r,a,o=0)=>jr(n,D3,a,e,o+r/2,t,i,r,s),rn=(n,e,t,i,s,r,a=0)=>jr(n,N3,r,e,a+s/2,t,i,s,i);function Kg(n,e,t,i,s,r,a,o){let l=jr(n,e,a,t,o,i,s,r,1,!1);return l.rotation.x=-Math.PI/2,l}var xh=(n,e,t,i,s,r)=>Kg(n,F3,e,t,i,i,s,r),Qg=(n,e,t,i,s,r)=>Kg(n,O3,e,t,i,i,s,r),Kp=new Map;function tu(n,e,t,i,s){let r=[n,e,t,i,s].join();if(!Kp.has(r)){let a=new Ys,o=e/2,l=-n/2,c=n/2;a.moveTo(l,-o*(1-s*2.5)),a.lineTo(l+n*s,-o),a.lineTo(c-n*i,-o),a.quadraticCurveTo(c-n*i*.35,-o*.72,c,0),a.quadraticCurveTo(c-n*i*.35,o*.72,c-n*i,o),a.lineTo(l+n*s,o),a.lineTo(l,o*(1-s*2.5)),a.closePath();let d=new Pr(a,{depth:t,bevelEnabled:!1,curveSegments:8}).rotateX(-Math.PI/2);d.userData.shared=!0,Kp.set(r,d)}return Kp.get(r)}function hn(n,e,t,i,s,{bow:r=.2,stern:a=.05,deck:o=ie.deck,sar:l=.85,ir:c=.55}={}){let d=new ft(tu(e,t,i,r,a),K(s,l,c));d.castShadow=d.receiveShadow=!0,n.add(d);let h=new ft(tu(e-3,t-1.6,.25,r,a),K(o,l,c));return h.position.y=i,h.receiveShadow=!0,n.add(h),i+.25}function Za(n,e,t,i,s,r,a,o=ie.yellow){rn(n,e,t,.9,s,K(o,.9,.5),i);let l=he(n,0,0,r,1.2,1.2,K(o,.9,.5),0),c=a*Math.PI/180;l.position.set(e+Math.cos(c)*r/2,i+s,t+Math.sin(c)*r/2),l.rotation.y=-c}function Qp(n,e,t,i,s){Qg(n,e,t,i,K(ie.white,.5,.5),s+.05),he(n,e,t,i*.9,.5,.05,K(ie.white,.5,.5),s)}function U3(n,e,t,i){he(n,e,t,11,2.6,2.6,K(5397074,.8,.7),i),he(n,e-7,t,6,.8,1,K(5397074,.8,.7),i+1);let s=he(n,e+1,t,15,.5,.15,K(ie.dark,.5,.5),i+3);s.rotation.y=.6}var yl={lhd(n){let e=hn(n,237,36,14,ie.grey,{bow:.16,stern:.01,deck:6581106});he(n,18,12.5,62,9,16,K(ie.light,.9,.6),e),he(n,22,12.5,8,6,12,K(ie.grey,.9,.6),e+16),rn(n,4,12.5,2.2,6,K(ie.dark,.9,.95),e+16);for(let t=0;t<6;t++)Qg(n,-92+t*34,-7,8,K(ie.white,.5,.5),e+.06);return he(n,0,-7,200,.7,.05,K(ie.white,.5,.5),e),he(n,-117,0,4,24,9,K(ie.dark,.7,.4),3),he(n,60,-1,14,14,.1,K(ie.dark,.6,.5),e),he(n,-70,14,14,9,.1,K(ie.dark,.6,.5),e),{L:237,B:36}},roro(n){let e=hn(n,185,27,9,ie.white,{bow:.2,stern:.02,deck:ie.light});he(n,-6,0,150,25,15,K(ie.white,.9,.55),e),he(n,58,0,18,22,6,K(ie.white,.9,.55),e+15),he(n,-60,0,9,7,9,K(ie.navy,.9,.95),e+15);let t=he(n,-99,6,16,9,.8,K(ie.light,.8,.5),4);t.rotation.z=-.22;for(let i=0;i<6;i++)he(n,-40+i*18,i%2?11.4:-11.4,8,2.4,2.4,K(ie.orange,.7,.5),e+15);return{L:185,B:27}},hospital(n){let e=hn(n,178,25,9,ie.white,{deck:ie.white});he(n,0,0,118,21,12,K(ie.white,.9,.55),e),he(n,30,0,26,18,5,K(ie.white,.9,.55),e+12),rn(n,-20,0,3.2,9,K(ie.light,.9,.95),e+12);for(let t of[-45,5,62])he(n,t,0,14,4.2,.12,K(ie.red,.6,.5),e+(t===62?0:12)),he(n,t,0,4.2,14,.12,K(ie.red,.6,.5),e+(t===62?0:12));return he(n,0,12.6,150,.4,2.2,K(ie.green,.8,.5),4),he(n,0,-12.6,150,.4,2.2,K(ie.green,.8,.5),4),{L:178,B:25}},minelayer(n){let e=hn(n,115,15,7,ie.grey);he(n,22,0,30,12,9,K(ie.light,.9,.6),e),rn(n,6,0,1.6,7,K(ie.dark,.9,.95),e+4),he(n,44,0,5,4,2.5,K(ie.grey,.9,.5),e),Za(n,-8,0,e,9,14,180);for(let t of[-4,4]){he(n,-34,t,44,1,.3,K(ie.dark,.8,.5),e);for(let i=0;i<12;i++)rn(n,-54+i*3.6,t,1,1.4,K(ie.black,.9,.5),e+.3)}return{L:115,B:15}},auxiliary(n){let e=hn(n,125,17,8,ie.grey);he(n,-42,0,22,15,12,K(ie.light,.9,.6),e),rn(n,-50,0,1.8,6,K(ie.dark,.9,.95),e+12);for(let t of[-12,22])Za(n,t,0,e,14,16,0,ie.light),he(n,t+14,0,16,11,1.2,K(ie.hatch,.8,.5),e);return{L:125,B:17}},destroyer(n,{L:e=157,B:t=17,big:i=!1,helicopter:s=!1}={}){let r=hn(n,e,t,8,8357775,{bow:.26,stern:.03,deck:6449778}),a=e/157;return he(n,60*a,0,6,5,3,K(ie.light,.9,.6),r),he(n,66*a,0,9,.7,.7,K(ie.dark,.9,.5),r+1.5),he(n,44*a,0,i?22:14,t*.55,.5,K(ie.dark,.95,.5),r),he(n,22*a,0,26*a,t*.82,11,K(9410462,.95,.6),r),he(n,16*a,0,8,7,14,K(ie.grey,.95,.6),r+11),he(n,-10*a,0,12*a,t*.5,8,K(ie.grey,.95,.95),r),he(n,-27*a,0,i?24:12,t*.55,.5,K(ie.dark,.95,.5),r),he(n,-46*a,0,20*a,t*.8,7.5,K(9410462,.95,.6),r),Qp(n,-66*a,0,t*.33,r),s&&U3(n,-66*a,0,r),{L:e,B:t}},frigate:(n,e)=>yl.destroyer(n,{L:134,B:16,...e}),cruiser:(n,e)=>yl.destroyer(n,{L:180,B:20,big:!0,...e}),cable(n){let e=hn(n,140,21,9,ie.white,{deck:ie.navy});he(n,38,0,24,19,13,K(ie.white,.9,.6),e),Qp(n,58,0,7,e+.3);for(let i of[-2,-24,-46])rn(n,i,0,7.5,3,K(ie.light,.9,.5),e);let t=rn(n,-70,0,6,2.4,K(ie.yellow,.95,.5),e);return t.rotation.x=Math.PI/2,t.position.y=e+4,he(n,-64,0,8,5,6,K(ie.yellow,.9,.5),e),rn(n,20,0,2,6,K(ie.navy,.9,.95),e+13),{L:140,B:21}},tug(n){let e=hn(n,38,11,4,ie.black,{bow:.3,deck:ie.rust});return he(n,4,0,13,8,6,K(ie.white,.9,.6),e),rn(n,-1,0,1.2,4,K(ie.orange,.9,.95),e+6),{L:38,B:11}},tender(n){let e=hn(n,150,20,9,ie.grey);return he(n,48,0,26,17,12,K(ie.light,.9,.6),e),he(n,-52,0,22,16,8,K(ie.light,.9,.6),e),rn(n,-52,0,2,6,K(ie.dark,.9,.95),e+8),Za(n,14,0,e,16,26,200),Za(n,-18,0,e,16,26,20),{L:150,B:20}},submarine(n,{L:e=76,B:t=8,boomer:i=!1}={}){let s=new ft(new Oo(t/2,e-t,6,14).rotateZ(Math.PI/2),K(1777186,.7,.35,{roughness:.5}));if(s.scale.y=.62,s.position.y=.2,s.castShadow=!0,n.add(s),he(n,e*.14,0,e*.1,t*.34,5.5,K(2369581,.75,.35),1.6),he(n,-e*.02,0,e*.7,t*.16,.2,K(3817285,.7,.35),3.9),i){he(n,-e*.1,0,e*.3,t*.78,1.9,K(2106150,.75,.35),1.8);for(let r=0;r<6;r++)for(let a of[-1.9,1.9])xh(n,-e*.1-e*.12+r*e*.048,a,1.25,K(4869973,.7,.4),3.75)}return{L:e,B:t}},ssbn:n=>yl.submarine(n,{L:135,B:12.5,boomer:!0}),ssn:n=>yl.submarine(n,{L:110,B:11}),trawler(n,{cargo:e=!1,tint:t=0}={}){let i=hn(n,50,9,3.6,[ie.blue,2905462,3498636][t%3],{bow:.26,deck:8096399});return he(n,-8,0,12,7,6,K(ie.white,.9,.6),i),rn(n,-10,0,.8,3,K(ie.dark,.9,.95),i+6),he(n,6,0,.8,.8,9,K(ie.light,.9,.5),i),he(n,-19,0,3,7,5,K(ie.light,.9,.5),i),e&&he(n,14,0,14,6.4,2.6,K(ie.tarp,.8,.5),i),{L:50,B:9}},fishing(n,{tint:e=0,size:t=0}={}){let i=[24,30,38][t%3],s=[6,7,8][t%3],r=hn(n,i,s,2.6,[ie.wood,ie.green,10107698,3041923,9075285][e%5],{bow:.3,deck:9272158,sar:.4});he(n,-i*.22,0,i*.22,s*.7,3.6,K([ie.white,14209720,10469577][e%3],.5,.55),r),he(n,i*.16,0,i*.3,s*.66,1,K(4020810,.3,.5),r);for(let a=0;a<5;a++)jr(n,vh,K(a%2?ie.orange:ie.yellow,.2,.5),i*.06+a*i*.05,r+1.3,(a%3-1)*s*.2,.9,.9,.9);return{L:i,B:s}},missileboat(n){for(let e of[-4.4,4.4]){let t=new ft(tu(43,3.4,2.6,.3,.02),K(ie.camo,.9,.55));t.position.z=e,t.castShadow=!0,n.add(t)}he(n,0,0,34,11.6,1.6,K(ie.camo,.9,.55),2.2),he(n,6,0,10,7,3.4,K(7176854,.9,.6),3.8),he(n,3,0,1,1,6,K(ie.dark,.9,.5),7.2);for(let e of[-3,3]){let t=he(n,-11,e,9,2.6,2.4,K(5070962,.95,.5),3.9);t.rotation.z=.2}return{L:43,B:12}},fac(n){let e=hn(n,43,8,3,7897740,{bow:.34});return he(n,2,0,12,6,3.6,K(ie.light,.9,.6),e),he(n,14,0,3,2.4,1.8,K(ie.grey,.9,.5),e),he(n,-12,0,8,5.4,1.8,K(ie.dark,.9,.5),e),{L:43,B:8}},bulk(n,{L:e=210}={}){let i=hn(n,e,32,12,ie.black,{bow:.12,stern:.03,deck:ie.rust}),s=Math.round((e-60)/27);he(n,-e/2+17,0,18,27,20,K(ie.white,.9,.6),i),rn(n,-e/2+14,0,2.6,7,K(ie.navy,.9,.95),i+20);for(let r=0;r<s;r++){let a=-e/2+44+r*27;he(n,a,0,19,24,1.6,K(ie.hatch,.85,.5),i),r<s-1&&r%2===0&&Za(n,a+13.5,0,i,14,20,r%4?40:-140)}return{L:e,B:32}},tanker(n){let e=hn(n,180,30,11,ie.black,{bow:.12,stern:.03,deck:8205097});he(n,-70,0,18,26,18,K(ie.white,.9,.6),e),rn(n,-76,0,2.6,6,K(ie.dark,.9,.95),e+18),he(n,12,0,120,2.4,1.6,K(ie.light,.9,.5),e);for(let t of[-5,5])he(n,12,t,120,.8,1,K(ie.light,.9,.5),e);he(n,14,0,6,26,2.2,K(ie.light,.9,.5),e);for(let t=0;t<5;t++)he(n,-34+t*24,0,1,24,.8,K(ie.light,.9,.5),e);return{L:180,B:30}},replenishment(n){let e=hn(n,178,25,10,ie.grey);he(n,62,0,20,20,12,K(ie.light,.9,.6),e),he(n,-52,0,26,21,10,K(ie.light,.9,.6),e),rn(n,-52,0,2.4,6,K(ie.dark,.9,.95),e+10);for(let t of[30,8,-14]){he(n,t,0,3,23,1.2,K(ie.grey,.9,.5),e+12);for(let i of[-11,11])he(n,t,i,1.4,1.4,14,K(ie.grey,.9,.5),e)}return Qp(n,-78,0,8,e),{L:178,B:25}},dredger(n){let e=hn(n,120,22,6,2764081,{bow:.02,stern:.02,deck:9190190});he(n,-10,0,30,18,9,K(ie.white,.9,.6),e),he(n,16,0,16,16,5,K(12172472,.9,.75),e);let t=he(n,82,0,56,6,3,K(ie.yellow,.95,.5),e-1);t.rotation.z=-.14,he(n,48,0,8,20,14,K(ie.yellow,.9,.5),e),he(n,48,0,30,1.6,1.6,K(ie.yellow,.9,.5),e+14);for(let i of[-6,6])he(n,-52,i,3,3,30,K(ie.dark,.95,.5),e-4);return he(n,-52,0,10,18,4,K(ie.grey,.9,.5),e),{L:120,B:22}},cranebarge(n){let e=hn(n,80,28,4,3817285,{bow:.02,stern:.02,deck:8159623});he(n,-22,0,14,12,8,K(ie.yellow,.9,.6),e);let t=he(n,12,0,62,3,3,K(ie.yellow,.95,.5),e+8);return t.rotation.z=-.42,t.position.y=e+22,he(n,26,8,12,8,4,K(ie.white,.9,.6),e),{L:80,B:28}},survey(n){let e=hn(n,70,14,5,ie.white,{deck:5013358});he(n,10,0,22,11,8,K(ie.white,.9,.6),e),rn(n,4,0,1.4,5,K(ie.orange,.9,.95),e+8);for(let t of[-5,5]){let i=he(n,-30,t,1.2,1.2,10,K(ie.yellow,.9,.5),e);i.rotation.z=-.3}return he(n,-33,0,1.2,11,1.2,K(ie.yellow,.9,.5),e+9),{L:70,B:14}},heavylift(n,{cargo:e=!1}={}){let t=hn(n,170,40,8,3027768,{bow:.1,stern:.01,deck:6383469});he(n,66,0,16,30,16,K(ie.white,.9,.6),t);for(let i of[-17,17])he(n,-74,i,8,5,12,K(ie.orange,.9,.6),t);return e&&he(n,-10,0,60,30,6,K(ie.yellow,.9,.5),t),{L:170,B:40}},barge(n){let e=hn(n,60,20,3,3356733,{bow:.02,stern:.02,deck:7304571});return he(n,0,0,30,12,3,K(ie.rust,.85,.5),e),{L:60,B:20}},workboat(n,{spheres:e=!1}={}){let t=hn(n,30,8,2.6,3163740,{bow:.3,deck:8424080});if(he(n,5,0,8,6,4,K(ie.white,.9,.6),t),e)for(let i=0;i<6;i++)jr(n,vh,K(ie.black,.9,.4),-6-(i>>1)*2.8,t+1.3,i%2?1.6:-1.6,1.1,1.1,1.1);return{L:30,B:8}}};function gt(n,e,t,i,s={}){let r=new wt,a=yl[n](r,s);return s.speed&&z3(r,a,s.speed),s.awning&&he(r,-a.L*.2,0,a.L*.3,a.B*.8,.3,K(ie.canvas,.3,.5),s.awning),r.position.set(e,0,t),r.rotation.y=(90-i)*Math.PI/180,r.userData={kind:n,...a,x:e,z:t,heading:i},r}var eu;function B3(){if(!eu){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d"),t=e.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.45,"#aaa"),t.addColorStop(1,"#000"),e.fillStyle=t,e.fillRect(0,0,128,128),eu=new zn(n)}return eu}var mh;function z3(n,{L:e,B:t},i){if(!mh){let o=document.createElement("canvas");o.width=256,o.height=64;let l=o.getContext("2d"),c=l.createImageData(256,64);for(let d=0;d<64;d++)for(let h=0;h<256;h++){let f=h/255,p=Math.abs(d/31.5-1),m=.12+.88*f,v=Math.max(0,1-p/(m*.45))*(1-f)**1.4,g=Math.exp(-(((p-m)/.05)**2))*(1-f)**.7*.8,u=.75+.25*Math.sin(h*1.7+d*2.3)*Math.sin(h*.31),x=Math.min(1,(v+g)*u);c.data.set([235,243,244,255*x],4*(d*256+h))}l.putImageData(c,0,0),mh=new zn(o),mh.colorSpace=zt}let s=Math.max(4,i)*e*.22,r=t*(2.4+i*.2),a=new ft(new ri(s,r).rotateX(-Math.PI/2),K(16777215,.38,.42,{map:mh,transparent:!0,depthWrite:!1,roughness:1}));a.scale.x=-1,a.position.set(-e/2-s/2+e*.12,.35,0),a.renderOrder=2,n.add(a)}var Qe={vehicle(n,e,t,i){let s=he(n,e,t,7,2.8,2.6,K(ie.olive,.9,.6));return s.rotation.y=i,s},bus(n,e,t,i){let s=he(n,e,t,12,2.6,3,K([ie.white,ie.yellow,10469577][Math.abs(Math.round(e+t))%3],.9,.6));return s.rotation.y=i,s},crowd(n,e,t,i,s){for(let r=0;r<i;r++){let a=r*2.4,o=s*Math.sqrt((r+.5)/i);he(n,e+Math.cos(a)*o,t+Math.sin(a)*o,.6,.6,1.7,K([13222578,9072478,5205898,11684410][r%4],.1,.8))}},mines(n,e,t,i,s){for(let r=0;r<i;r++){he(n,e,t+r*5,s*2.6,1.6,.5,K(ie.dark,.8,.5));for(let a=0;a<s;a++){let o=rn(n,e-s*1.3+1.3+a*2.6,t+r*5,.55,2,K(ie.black,.9,.45),.5);o.rotation.x=Math.PI/2,o.position.y=1.1}}},mobileCrane(n,e,t,i,s=0){he(n,e,t,12,3.2,3,K(ie.yellow,.9,.6),s),Za(n,e,t,s+3,6,26,i)},building(n,e,t,i,s,r,a=11907752,o=0){let l=he(n,e,t,i,s,r,K(a,.7,.55));return l.rotation.y=o,l},pad(n,e,t,i,s){if(he(n,e,t,i,i,.5,K(12170923,.35,.55)),s){let r=i/2+4,a=K(9207651,.5,.5);he(n,e,t-r,i+16,8,4,a),he(n,e-r,t,8,i+8,4,a),he(n,e+r,t,8,i+8,4,a)}},radar(n,e,t,i=0){he(n,e,t,12,6,4,K(ie.olive,.95,.65),.5);let s=he(n,e,t,10,.9,5,K(13620176,1,.6),4.5);s.rotation.y=i,s.rotation.x=.2,s.userData.spin=.6,he(n,e+22,t+14,7,4,3,K(9409930,.9,.8),.5);let r=he(n,e+11,t+7,26,1.2,.2,K(5918010,.2,.45),.5);r.rotation.y=-.57},dome(n,e,t){he(n,e,t,8,8,9,K(12434096,.7,.55),.5),jr(n,vh,K(ie.white,.35,.5),e,12.5,t,3.4,3.4,3.4)},plant(n,e,t){he(n,e,t-10,34,12,6,K(11122104,.8,.6),.5);for(let i=0;i<4;i++)rn(n,e-15+i*10,t+10,4,7,K(ie.white,.9,.5),.5);he(n,e,t+1,30,.8,.8,K(ie.light,.8,.5),.5)},tel(n,e,t,i){let s=new wt;he(s,0,0,12,3,2.2,K(ie.olive,.95,.6)),he(s,4.4,0,3,3,1.4,K(ie.olive,.95,.6),2.2);let r=he(s,-2.4,0,8,2.8,2.2,K(5001792,1,.55),2.4);r.rotation.z=-.5,r.position.y=5,s.position.set(e,.5,t),s.rotation.y=i,n.add(s)},truck(n,e,t,i,s=ie.olive){let r=new wt;he(r,0,0,9,2.6,2.4,K(s,.9,.6)),he(r,3.6,0,2.4,2.6,1,K(s,.9,.6),2.4),r.position.set(e,.5,t),r.rotation.y=i,n.add(r)},tarp(n,e,t,i,s){he(n,e,t,i,s,3,K(ie.tarp,.15,.5,{hide:{SAR:!0}}),.5)},fighter(n,e,t,i,s=!1,r=!1){let a=new wt,o=s?K(9278619,.04,.5):K(8226189,.95,.62),l=s?.15:2.2,d=he(a,0,0,21.5,2.4,s?.5:1.6,o,l);r&&(d.scale.x=15,d.rotation.y=.4);for(let h of[-1,1]){let f=he(a,-2.5,h*4.4,8.5,7.4,s?.3:.45,o,l+.3);f.rotation.y=h*.62,r&&(f.scale.z=4.2);let p=he(a,-9.4,h*2.6,3.4,3.2,.35,o,l+.3);if(p.rotation.y=h*.5,!s){let m=he(a,-8.6,h*1.7,3.6,.35,3.6,o,l+1);m.rotation.x=h*.18}}if(!s)for(let[h,f]of[[6.5,0],[-2.5,2.2],[-2.5,-2.2]])he(a,h,f,.7,.5,2.2,K(ie.black,.6,.5),0);a.position.set(e,.3,t),a.rotation.y=i,n.add(a)},uav(n,e,t,i){let s=new wt,r=K(12041408,.8,.55);he(s,0,0,11,1.3,1.3,r,1.5),he(s,-.5,0,1.7,20,.25,r,2.2);for(let a of[-1,1]){let o=he(s,-5,a*1.4,1.4,3,.2,r,2.2);o.rotation.x=a*.6}he(s,3,0,.4,.4,1.5,K(ie.black,.5,.5),0),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},van(n,e,t,i){let s=new wt;he(s,0,0,8,2.6,3,K(10133647,.9,.7)),he(s,5.2,0,2.4,2.6,2.2,K(10133647,.9,.7));let r=jr(s,vh,K(ie.white,.9,.5),-1,4.6,0,1.8,.5,1.8);r.rotation.z=.5,s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},bowser(n,e,t,i){let s=new wt;rn(s,0,0,1.3,7,K(10988188,.9,.6)).rotation.z=Math.PI/2,s.children[0].position.y=1.9,he(s,4.6,0,2.2,2.5,2.2,K(ie.olive,.9,.7)),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},trolley(n,e,t){he(n,e,t,3,1.4,.9,K(ie.yellow,.8,.5),.3)},pontoon(n,e,t,i){let s=he(n,e,t,12,4,1.4,K(ie.orange,.75,.5),0);s.rotation.y=i},pen(n,e,t){let i=new ft(new kr(14,.7,6,28).rotateX(Math.PI/2),K(ie.black,.45,.5));i.position.set(e,.5,t),n.add(i),xh(n,e,t,13.4,K(2050642,.05,.3,{transparent:!0,opacity:.55}),.25)},pipeline(n,e){for(let t=1;t<e.length;t++){let[i,s]=e[t-1],[r,a]=e[t],o=Math.hypot(r-i,a-s),l=Math.max(1,Math.round(o/12));for(let c=0;c<l;c++){let d=(c+.5)/l,h=he(n,i+(r-i)*d,s+(a-s)*d,10,1.6,1.2,K(c%2?ie.orange:ie.black,.7,.5),0);h.rotation.y=-Math.atan2(a-s,r-i)}}},patch(n,e,t,i,s,r,a,o=.12,l=.05){let c=xh(n,e,t,1,K(r,l,.3,{transparent:!0,opacity:a,depthWrite:!1}),o);return c.scale.set(i,s,1),c},net(n,e,t,i,s,r=0){let a=he(n,e,t,i,s,.6,K(5595466,0,.5,{hide:{SAR:!0}}),36);a.rotation.y=r;for(let o=0;o<7;o++){let l=he(n,e+(o-3)*i*.13,t+(o*37%9-4)*s*.07,i*.12,s*.3,.4,K([4147767,7301708,5069381][o%3],0,.5,{hide:{SAR:!0}}),36.5);l.rotation.y=r+o}},smoke(n,e,t,i,s=9){for(let r=0;r<s*3;r++){let a=r*2.39,o=i*.85*Math.sqrt(r/(s*3)),l=i*(.26+.16*(r*7%5)/4),c=xh(n,e+Math.cos(a)*o+r*i*.012,t+Math.sin(a)*o*.7,l,K(14277849,0,.45,{transparent:!0,opacity:.5,depthWrite:!1,roughness:1,alphaMap:B3(),hide:{SAR:!0}}),22+r%6*9);c.renderOrder=5}},cover(n,e,t,i,s,r=0){let a=he(n,e,t,i,s,5,K(10331034,.1,.5,{hide:{SAR:!0}}),0);a.rotation.y=r},staging(n,e,t,i,s){for(let r of[-s/2,s/2])he(n,e+r,t,1.2,i,12,K(12165466,.8,.5),0);for(let r=0;r<6;r++)he(n,e,t-i/2+r*i/5,s,1,1,K(12165466,.8,.5),12)},platform(n,e,t){for(let[s,r]of[[-18,-18],[18,-18],[-18,18],[18,18]])rn(n,e+s,t+r,1.6,16,K(ie.yellow,.95,.5),-4);he(n,e,t,44,44,2.4,K(9081240,.95,.55),12),he(n,e-8,t-6,16,12,6,K(ie.white,.9,.6),14.4),he(n,e+12,t+10,1.6,1.6,26,K(ie.light,.95,.5),14.4);let i=he(n,e+12,t+10,8,.8,3,K(ie.white,1,.6),40);i.userData.spin=.5}};function au(n){let e=0;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619)>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var nu;function H3(){if(nu)return nu;let n=256,e=au("sea"),t=new Float32Array(n*n);for(let o=0;o<5;o++){let l=4<<o,c=Float32Array.from({length:l*l},e),d=.5**o;for(let h=0;h<n;h++)for(let f=0;f<n;f++){let p=f/n*l,m=h/n*l,v=Math.floor(p),g=Math.floor(m),u=p-v,x=m-g,b=(w,_)=>c[_%l*l+w%l];t[h*n+f]+=d*((1-x)*((1-u)*b(v,g)+u*b(v+1,g))+x*((1-u)*b(v,g+1)+u*b(v+1,g+1)))}}let i=o=>{let l=document.createElement("canvas");l.width=l.height=n;let c=l.getContext("2d"),d=c.createImageData(n,n);for(let f=0;f<n*n;f++)d.data.set(o(f),f*4);c.putImageData(d,0,0);let h=new zn(l);return h.wrapS=h.wrapT=vi,h},s=(o,l)=>t[(l+n)%n*n+(o+n)%n],r=i(o=>{let l=200+55*(t[o]-.95);return[l,l,l,255]});r.colorSpace=zt;let a=i(o=>{let l=o%n,c=(o-l)/n,d=(s(l+1,c)-s(l-1,c))*2.2,h=(s(l,c+1)-s(l,c-1))*2.2;return[128+127*Math.max(-1,Math.min(1,-d)),128+127*Math.max(-1,Math.min(1,-h)),255,255]});return nu={map:r,normal:a}}var iu=new Map;function V3(n){if(iu.has(n))return iu.get(n);let e=256,t=document.createElement("canvas");t.width=t.height=e;let i=t.getContext("2d"),s=au("ground/"+n),r=i.createImageData(e,e),a=16,o=Float32Array.from({length:a*a},s),l=Float32Array.from({length:e*e},s);for(let h=0;h<e;h++)for(let f=0;f<e;f++){let p=f/e*a,m=h/e*a,v=Math.floor(p),g=Math.floor(m),u=p-v,x=m-g,b=(I,P)=>o[P%a*a+I%a],w=(1-x)*((1-u)*b(v,g)+u*b(v+1,g))+x*((1-u)*b(v,g+1)+u*b(v+1,g+1)),_=l[h*e+f],M=n==="scrub"?150+80*(w-.5)+60*(_-.5)-(_>.93?70:0):n==="concrete"?222+26*(w-.5)+14*(_-.5)-(f%64<1||h%64<1?26:0):n==="sand"?226+30*(w-.5)+10*(_-.5)+8*Math.sin((f+h*.4+w*30)*.5):205+36*(w-.5)+26*(_-.5);M=Math.max(0,Math.min(255,M)),r.data.set([M,M,M,255],4*(h*e+f))}i.putImageData(r,0,0);let c=new zn(t);c.wrapS=c.wrapT=vi,c.colorSpace=zt;let d={scrub:260,concrete:190,sand:220,tarmac:150}[n];return c.repeat.set(1/d,1/d),iu.set(n,c),c}function us(n,e,t=1325653){let{map:i,normal:s}=H3(),r=e*4,a=r/420,o=K(t,.035,.12,{map:i,normalMap:s,roughness:.42,metalness:.05});o.normalScale=new Oe(.55,.55);let l=new ft(new ri(r,r).rotateX(-Math.PI/2),o);l.receiveShadow=!0,l.userData.sea=a,l.name="sea",n.add(l)}function Ut(n,e,{h:t=3,color:i=ie.sand,sar:s=.28,ir:r=.56,y:a=0,kind:o}={}){let l=new Ys(e.map(([d,h])=>new Oe(d,-h)));o??(o=i===ie.concrete?"concrete":i===ie.tarmac?"tarmac":[ie.sand,13483413,14866100,13617318,15722182].includes(i)?"sand":"scrub");let c=new ft(new Pr(l,{depth:t,bevelEnabled:!1}).rotateX(-Math.PI/2),K(i,s,r,{roughness:.95,map:V3(o)}));c.position.y=a,c.receiveShadow=!0,c.castShadow=t>1.5,n.add(c)}var On=(n,e,t,i)=>[[n,e],[t,e],[t,i],[n,i]];function Zr(n,e,t,i,s,r,{trees:a=60,huts:o=8,y:l=3,keep:c=()=>!0}={}){let d=[K(3361071,.42,.42),K(4019509,.42,.42),K(2834218,.42,.42)];for(let h=0;h<a;h++){let f=t+e()*(s-t),p=i+e()*(r-i),m=6+e()*12;if(!c(f,p))continue;let v=rn(n,f,p,m,5+e()*7,d[h%3],l);v.scale.z=m*(.7+e()*.5)}for(let h=0;h<o;h++){let f=t+e()*(s-t),p=i+e()*(r-i);c(f,p)&&(Qe.building(n,f,p,18+e()*30,12+e()*14,5+e()*6,[12170664,11117978,10133667,12035471][h%4],e()*.3).position.y+=l)}}var su=(n,e)=>{let t=new wt;return t.position.y=e,n.add(t),t},ru=(n,e,t,i,s)=>Qe.patch(n,(e+i)/2,(t+s)/2,Math.abs(i-e)/2,Math.abs(s-t)/2,2847872,.38,.06,.05);function Jr(n,e,t,i,s,r=18,a=.18){return Array.from({length:r},(o,l)=>{let c=l/r*Math.PI*2,d=1+a*(s()-.5)*2;return[n+Math.cos(c)*t*d,e+Math.sin(c)*i*d]})}var Ri=(n,e,t,i,s,r=3116950,a=.62)=>Qe.patch(n,e,t,i,s,r,a,.08,.05);function wl(n,e,t,i,s,r,a){for(let o=0;o<n;o++)a(t+o%e*s,i+Math.floor(o/e)*r,o)}var e1={AMPHIB(n,e,t,i){us(n,2400),Ut(n,On(-1400,-1300,1400,-210),{color:7042393}),ru(n,-1400,-260,1400,-90),Zr(n,i,-1380,-1250,1380,-230,{trees:150,huts:26,keep:(l,c)=>!(l>-700&&l<700&&c>-720)&&Math.abs(c+555)>26}),Ut(n,On(-640,-520,640,-196),{h:4.2,color:ie.concrete,sar:.22}),he(n,0,-198,1280,3,.4,K(5593436,.3,.5),4.2);for(let l=0;l<17;l++)he(n,-620+l*77.5,-200,1.6,1.6,1.2,K(ie.yellow,.8,.5),4.2);for(let l of[-560,560])Qe.mobileCrane(n,l,-226,90,4.2);wl(36,12,420,-300,13,7,(l,c,d)=>he(n,l,c,12,2.5,2.6*(1+(d%3===0?1:0)),K([10107698,3041923,9075285,4156239][d%4],.9,.55),4.2)),Ut(n,On(700,-205,760,420),{h:3.5,color:7829103,sar:.5});for(let[l,c,d,h]of[[-430,-640,150,50],[-230,-640,150,50],[-20,-650,180,60],[240,-640,150,50],[470,-640,110,70]])Qe.building(n,l,c,d,h,13,12170664).position.y+=3;Ut(n,On(-1400,-565,1400,-545),{h:3.2,color:ie.tarmac,sar:.12});let s=[-405,-135,135,405],r=[];({true:["lhd","lhd","lhd","lhd"],benign:["roro","roro","hospital","roro"],different:["minelayer","auxiliary","minelayer","auxiliary"]})[e].forEach((l,c)=>{let d=gt(l,s[c],-187+{lhd:18,roro:13.5,hospital:12.5,minelayer:7.5,auxiliary:8.5}[l],90);n.add(d),r.push(d)});let o=su(n,4.2);if(e==="true"&&(wl(108,27,-520,-470,9.5,14,(l,c)=>Qe.vehicle(o,l,c,0)),wl(24,12,230,-470,12,16,(l,c)=>Qe.truck(o,l,c,Math.PI/2))),e==="benign"){wl(12,6,-360,-440,22,20,(l,c)=>Qe.bus(o,l,c,.12));for(let[l,c]of[[-60,-300],[120,-330],[-250,-290],[330,-300]])Qe.crowd(o,l,c,70,34)}if(e==="different"&&(Qe.mines(o,-300,-440,6,34),Qe.mines(o,130,-440,6,34),Qe.mobileCrane(o,-400,-240,80),Qe.mobileCrane(o,140,-240,100),Qe.mines(o,-390,-262,1,8)),t){for(let l of r)Qe.net(n,l.userData.x,l.userData.z,262,60);Qe.net(n,-200,-420,520,150),Qe.smoke(n,60,-60,300,14),Qe.smoke(n,-420,-160,220,9)}return[...s.map(l=>[l,-178,120]),[-100,-420,260]]},SORTIE(n,e,t,i){us(n,4200),Ut(n,On(-2600,-2600,2600,-1210),{color:7042393}),ru(n,-2600,-1260,2600,-1060),Zr(n,i,-2500,-2500,2500,-1240,{trees:220,huts:40,keep:(o,l)=>!(o>-720&&o<720&&l>-1640)}),Ut(n,On(-640,-1420,640,-1196),{h:4.2,color:ie.concrete,sar:.22});for(let o of[-430,-150,130,400])Qe.building(n,o,-1520,170,55,13).position.y+=3;Ut(n,[[-2600,120],[-320,60],[-260,130],[-2600,230]],{h:5,color:7236451,sar:.55}),Ut(n,[[2600,60],[320,20],[260,90],[2600,180]],{h:5,color:7236451,sar:.55});let s=[-405,-135,135,405],r=()=>s.map(o=>n.add(gt("lhd",o,-1168,90))),a=[];if(t){for(let o of s)he(n,o,-1168,230,34,12,K(9080714,.06,.5)),Qe.net(n,o,-1168,262,60);return Qe.smoke(n,0,-600,520,16),Qe.smoke(n,0,80,420,12),[...s.map(o=>[o,-1168,130]),[0,300,500]]}if(e==="true"&&([420,780,1140,1500].forEach((o,l)=>n.add(gt("lhd",30+l*14,o,180,{speed:15}))),a.push([40,900,700],[0,-1168,500])),e==="benign"&&([[-520,-520,70],[-170,-360,95],[230,-480,80],[560,-300,110]].forEach(([o,l,c])=>n.add(gt("lhd",o,l,c,{awning:14.4}))),a.push([0,-420,650],[0,-1168,500])),e==="different"){r();for(let o=0;o<8;o++)n.add(gt("fac",-30+o%2*22,-150+o*175,180,{speed:30}));a.push([0,480,700],[0,-1168,500])}return a},SUBS(n,e,t,i){us(n,2e3),Ut(n,On(-1300,-1300,1300,-160),{color:6845274}),ru(n,-1300,-200,1300,-70),Zr(n,i,-1250,-1250,1250,-440,{trees:130,huts:22}),Ut(n,On(-700,-420,700,-150),{h:4,color:ie.concrete,sar:.22}),Ri(n,-120,-40,760,150,3112845,.5),Ri(n,-470,420,260,130,3112845,.5),Ut(n,On(-1300,240,-520,900),{color:6845274}),Zr(n,i,-1280,300,-720,880,{trees:50,huts:6});let s=[-450,-250,-50,150],r=[];for(let l of s)Ut(n,On(l-9,-150,l+9,20),{h:3.6,color:9277066,sar:.5});Ut(n,On(430,-150,440,110),{h:3.6,color:9277066,sar:.5});for(let l=0;l<5;l++)Ut(n,On(412,-100+l*44,458,-92+l*44),{h:3.6,color:9277066,sar:.5});let a=e==="different"?[0,1,2,3]:[0,2];s.forEach((l,c)=>{a.includes(c)?n.add(gt("ssbn",l+17,-62,0)):t&&Qe.cover(n,l+17,-62,138,14,Math.PI/2),r.push([l+17,-62,80])});for(let[l,c]of[[0,-330],[1,-130]]){let d=e==="benign";if(he(n,c,-300,40,190,.4,K(d?8355970:1786456,d?.3:.04,d?.5:.15),4.2).receiveShadow=!0,he(n,c,-204,40,5,d?7:.6,K(ie.dark,.8,.5),4.2),d){let h=gt("ssbn",c,-300,0);h.position.y=4.6,n.add(h),Qe.staging(n,c,-300,150,20)}r.push([c,-300,110])}for(let l of[-560,330])Qe.building(n,l,-330,130,60,16,11776164).position.y+=4;let o=[[-560,330],[-560,400],[-560,470]];for(let[l,c]of o)Ut(n,On(l,c-7,l+150,c+7),{h:3.4,color:9277066,sar:.5});if(e!=="different")for(let[l,c]of o)n.add(gt("ssn",l+90,c+16,90));return n.add(gt("tender",e==="different"?-180:-330,e==="different"?610:545,e==="different"?118:90,e==="different"?{speed:3}:{})),e==="different"&&n.add(gt("tug",-60,560,140,{speed:3})),t&&Qe.smoke(n,-430,420,190,8),r.push([-470,400,170]),r},RADARS(n,e,t,i){us(n,1400,1525854),Ri(n,0,80,900,620,2985362,.5),Ri(n,-40,60,640,420,5223341,.55),Ut(n,Jr(-20,60,520,300,i,26,.1),{h:2.6}),Ut(n,[[-700,250],[700,110],[700,170],[-700,310]],{h:2.9,color:ie.tarmac,sar:.1});for(let[a,o]of[[-300,150],[-200,135],[140,250],[260,240]])Qe.building(n,a,o,60,26,8).position.y+=2.6;Zr(n,i,-420,-40,420,100,{trees:26,huts:10,y:2.6}),Ut(n,Jr(10,-110,360,120,i,16,.12),{h:2.8,color:13483413});let s=[[-150,-120],[130,-110]],r=su(n,2.8);for(let[a,o]of s)Qe.pad(r,a,o,62,e!=="benign");if(t){for(let[a,o]of s)Qe.tarp(r,a,o,50,44),Qe.tarp(r,a+60,o+46,30,16);return s.map(([a,o])=>[a,o,55])}if(e==="true"&&s.forEach(([a,o],l)=>Qe.radar(r,a,o,l*1.3)),e==="benign"&&(Qe.dome(r,s[0][0],s[0][1]),Qe.plant(r,s[1][0],s[1][1])),e==="different"){for(let[a,o]of s)Qe.tel(r,a-14,o-6,.5),Qe.tel(r,a+14,o+8,.5);Qe.truck(r,0,-86,.2),Qe.mobileCrane(r,14,-70,30)}return s.map(([a,o])=>[a,o,55])},FIGHTERS(n,e,t,i){us(n,1200,1525854),Ri(n,0,0,1100,640,3841180,.5),Ut(n,Jr(0,0,760,400,i,24,.07),{h:2.6}),Ut(n,On(-800,120,800,180),{h:2.9,color:ie.tarmac,sar:.1});for(let a=-7;a<=7;a++)he(n,a*100,150,30,1.2,.05,K(ie.white,.1,.5),2.92);Ut(n,On(-300,-150,300,60),{h:2.9,color:ie.concrete,sar:.16}),Ut(n,On(-40,60,40,120),{h:2.9,color:ie.concrete,sar:.16});for(let a of[-250,-150,150,250])Qe.building(n,a,-200,60,44,11,10264467).position.y+=2.6;Qe.building(n,0,-215,90,30,14,12170664).position.y+=2.6,Zr(n,i,-640,-330,640,-250,{trees:30,huts:8,y:2.6});for(let a=-5;a<=5;a++)he(n,a*56,-45,1,190,.05,K(ie.yellow,.1,.5),2.92);let s=[],r=su(n,2.9);wl(8,4,-150,-80,100,80,(a,o,l)=>s.push([a,o,l]));for(let[a,o,l]of s)e==="true"&&(Qe.fighter(r,a,o,Math.PI/2+.04*(l%3-1)),Qe.bowser(r,a+22,o+12,.3),Qe.trolley(r,a-14,o+9),Qe.trolley(r,a-14,o-9)),e==="benign"&&Qe.fighter(r,a,o,Math.PI/2+.3*(i()-.5),!0,l===2||l===5),e==="different"&&Qe.uav(r,a,o,Math.PI/2);if(e==="different")for(let a of[-210,0,210])Qe.van(r,a,-128,0);return[[0,-40,230]]},COMBATANTS(n,e){return us(n,3600,1061967),e==="true"?(n.add(gt("destroyer",-40,-420,184,{speed:16})),n.add(gt("destroyer",30,470,184,{speed:16,helicopter:!0})),[[0,20,700]]):e==="benign"?(n.add(gt("cable",0,-60,186,{speed:6})),n.add(gt("tug",150,120,186,{speed:6})),[[60,20,420]]):(n.add(gt("tender",-20,-260,184,{speed:9})),n.add(gt("submarine",40,240,184,{speed:9})),[[10,0,520]])},BARRIER(n,e,t,i){if(us(n,3200,1128271),Ut(n,Jr(-1750,-700,520,900,i,20,.2),{h:14,color:6254421}),Ut(n,Jr(1500,900,200,140,i,14,.25),{h:9,color:6254421}),Ri(n,-1750,-700,640,1040,2847872,.4),Ri(n,1500,900,290,220,2847872,.4),Zr(n,i,-2100,-1400,-1380,0,{trees:90,huts:0,y:14}),e==="true"){for(let s=0;s<74;s++)Qe.pontoon(n,-1250+s*16.4,-260+s*1.6,-.097);n.add(gt("workboat",-20,-150,96)),n.add(gt("workboat",40,-40,80));for(let s=0;s<5;s++)Qe.pontoon(n,30+s*3,-24+s*5,1.2);return[[-640,-200,700]]}if(e==="benign"){for(let s=0;s<10;s++)Qe.pen(n,-620+s*96,330-s*78),Qe.patch(n,-660+s*96,362-s*78,26,9,15134703,.35,.1,.2).rotation.z=.68;return n.add(gt("workboat",400,-470,52,{speed:4})),n.add(gt("workboat",470,-400,52,{speed:4})),[[-180,-20,640]]}n.add(gt("workboat",-420,-210,92,{speed:5,spheres:!0})),n.add(gt("workboat",330,40,272,{speed:5,spheres:!0}));for(let s=0;s<4;s++)Qe.patch(n,-900+s*330,-150+s%2*130,150,5,14017252,.22,.1,.12);return[[-40,-90,560]]},MILITIA(n,e,t,i){us(n,2200,1326936),Ri(n,-300,-900,1500,560,2919056,.55),Ri(n,-300,-980,1250,420,5617582,.6),Ut(n,Jr(-380,-820,210,46,i,16,.2),{h:1.4,color:14866100});let s=[],r=[[-520,-190],[60,-40],[560,-260]];if(e==="benign"||t){for(let a=0;a<40;a++){let o=-900+i()*1800,l=-520+i()*820,c=60+i()*40;if(n.add(t?gt("trawler",o,l,c,{tint:a,speed:a%3?0:3}):gt("fishing",o,l,c,{tint:a,size:a})),t){let d=(270-c)*Math.PI/180;for(let h=1;h<6;h++)Qe.patch(n,o+Math.cos(d)*(34+h*13),l+Math.sin(d)*(34+h*13),1.6,1.6,ie.orange,.9,.5,.15)}}if(!t)for(let a=0;a<5;a++)n.add(gt("fishing",-470+a*44,-790+a%2*8,20+a*30,{tint:a+2,size:0}));return[[0,-160,900]]}return r.forEach(([a,o],l)=>{let c=[14,13,13][l];e==="different"&&n.add(gt("missileboat",a,o,70));for(let d=0;d<c;d++){let h=d%2?1:-1,f=Math.floor(d/2)-Math.floor(c/4),p=e==="different"&&Math.abs(f)<1?14*h:0;n.add(gt("trawler",a+h*29+d%3*2,o+f*10.6+p,70+h*2,{tint:d+l,cargo:e==="true"&&l===1&&(d===4||d===7)}))}s.push([a,o,130])}),s},SAG(n,e,t,i){if(us(n,5200,996176),e==="true"){n.add(gt("cruiser",0,0,120,{speed:12,helicopter:!0}));for(let[s,r,a]of[[-760,-560,!0],[-620,640,!1],[820,250,!0]])n.add(gt("frigate",s,r,120,{speed:12,helicopter:a}));return[[0,0,1100]]}if(e==="benign")return[[-700,-480,40,210],[420,-620,135,225],[-300,560,250,190],[900,380,10,200]].forEach(([s,r,a,o])=>n.add(gt("bulk",s,r,a,{L:o}))),[[60,-40,1100]];for(let[s,r,a]of[[-520,-220,80],[560,260,100]]){n.add(gt("replenishment",s,r,a)),n.add(gt("tanker",s+40,r+190,a));for(let o=0;o<3;o++)n.add(gt("trawler",s-60+o*62,r+30+(o%2,0),a,{tint:o})),he(n,s-60+o*62,r+18,1,8,.5,K(ie.black,.5,.5),9);for(let o=0;o<2;o++)n.add(gt("trawler",s-30+o*70,r+222,a,{tint:o+1}))}return[[20,60,1e3]]},DREDGE(n,e,t,i){us(n,2400,1261656),Ri(n,-500,-300,1700,1300,2787987,.55),Ri(n,-700,-420,1300,950,5223853,.6),Ri(n,-900,-520,900,640,8376512,.5),Ut(n,[[-200,420],[520,300],[960,-120],[1020,-700],[930,-700],[870,-160],[470,210],[-200,330]],{h:1.1,color:13617318,sar:.2}),Ut(n,[[-420,440],[-1500,380],[-1500,300],[-420,350]],{h:1.1,color:13617318,sar:.2});let s=[];if(t){for(let r=0;r<11;r++)n.add(gt("trawler",-410+r*21,395+r%2*5,4+r%3,{tint:r}));Qe.smoke(n,-330,20,560,24),Qe.smoke(n,520,190,380,14),Qe.smoke(n,60,240,420,14)}if(e==="true"&&([[-560,120,60],[-330,-20,75],[-80,-150,55]].forEach(([r,a,o],l)=>{n.add(gt("dredger",r,a,o)),Qe.pipeline(n,[[r-40,a+40],[r+120+l*60,a+190-l*20],[520+l*40,250-l*60]])}),Ut(n,Jr(640,150,170,110,i,14,.25),{h:1.6,color:15722182,sar:.4}),Qe.patch(n,760,330,300,130,12175792,.55,.1,.08).rotation.z=-.5,s.push([-320,-20,330],[620,190,220])),e==="benign"){let r=gt("fishing",380,250,30,{size:2,tint:2});r.rotation.z=.16,r.position.y=1.4,n.add(r),n.add(gt("cranebarge",300,150,40)),n.add(gt("survey",170,20,110)),n.add(gt("survey",470,60,300,{speed:2})),Qe.patch(n,420,110,90,40,12175792,.4,.1,.08),s.push([330,130,260])}return e==="different"&&(n.add(gt("heavylift",-250,130,70)),n.add(gt("barge",-60,250,80)),n.add(gt("barge",-330,300,70)),Qe.platform(n,-110,360),s.push([-180,240,300])),s}};function t1(n,e=!1){let t=new wt,i=au(n.key+"/"+n.variant);t.name=n.key;let s=e1[n.key](t,n.variant,e&&n.deceivable,i)||[[0,0,n.extent_m/4]],r=[];return t.traverse(a=>{a.userData.spin&&r.push(a)}),{group:t,extent:n.extent_m,evidence:s.map(([a,o,l])=>({x:a,z:o,r:l})),animate(a){for(let o of r)o.rotation.y=a*o.userData.spin},dispose(){t.traverse(a=>{a.geometry&&!a.geometry.userData.shared&&a.geometry.type!=="BoxGeometry"&&a.geometry.type!=="CylinderGeometry"&&a.geometry.type!=="CircleGeometry"&&a.geometry.type!=="RingGeometry"&&a.geometry.type!=="SphereGeometry"&&a.geometry.dispose()})}}}var W5=Object.keys(e1);var bh=1700,Cn=512,_l=1/5200,Gi=Math.PI/180,yh=n=>Math.max(0,Math.min(1,n)),ou;function G3(){if(ou)return ou;let n=20261215,e=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),t=new Float32Array(Cn*Cn);for(let c=0;c<6;c++){let d=4<<c,h=Float32Array.from({length:d*d},e),f=.55**c;for(let p=0;p<Cn;p++)for(let m=0;m<Cn;m++){let v=m/Cn*d,g=p/Cn*d,u=Math.floor(v),x=Math.floor(g),b=v-u,w=g-x;b=b*b*(3-2*b),w=w*w*(3-2*w);let _=(M,I)=>h[I%d*d+M%d];t[p*Cn+m]+=f*((1-w)*((1-b)*_(u,x)+b*_(u+1,x))+w*((1-b)*_(u,x+1)+b*_(u+1,x+1)))}}let i=1/0,s=-1/0;for(let c of t)i=Math.min(i,c),s=Math.max(s,c);let r=new Uint8Array(Cn*Cn);for(let c=0;c<t.length;c++)t[c]=(t[c]-i)/(s-i),r[c]=Math.round(t[c]*255);let a=Float32Array.from(t).sort(),o=new Ji(r,Cn,Cn,er);return o.wrapS=o.wrapT=vi,o.magFilter=o.minFilter=Qt,o.needsUpdate=!0,ou={texture:o,sample:(c,d)=>{let h=(c%1+1)%1*Cn,f=(d%1+1)%1*Cn,p=Math.floor(h)%Cn,m=Math.floor(f)%Cn,v=h-Math.floor(h),g=f-Math.floor(f),u=(x,b)=>t[b%Cn*Cn+x%Cn];return(1-g)*((1-v)*u(p,m)+v*u(p+1,m))+g*((1-v)*u(p,m+1)+v*u(p+1,m+1))},threshold:c=>a[Math.min(a.length-1,Math.floor((1-yh(c))*a.length))]??2}}var $3="varying vec3 world; void main(){ vec4 w = modelMatrix * vec4(position,1.); world = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",W3=`
uniform sampler2D tile; uniform vec2 drift; uniform vec2 shift; uniform float threshold; uniform float scale; uniform vec3 tint; uniform float strength; uniform vec2 sun;
varying vec3 world;
void main(){
  vec2 uv = (world.xz + shift) * scale + drift;
  float n = texture2D(tile, uv).r;
  float a = smoothstep(threshold - .035, threshold + .05, n);
  if (a < .01) discard;
  float lit = texture2D(tile, uv + sun * .012).r;
  float shade = clamp(.78 + 1.7 * (n - lit) + .5 * (n - threshold), .55, 1.08);
  gl_FragColor = vec4(tint * shade, a * strength);
}`;function q3(n){return Bt(n.mode)?{azimuth:0,elevation:90,plan:!0,lean:0,bearing:0}:n.orbital?{azimuth:0,elevation:90,plan:!0,lean:1/Math.tan(Math.max(20,n.elevation)*Gi),bearing:n.azimuth}:{azimuth:n.azimuth,elevation:Math.max(4,n.elevation),plan:!1,lean:0,bearing:n.azimuth}}var X3=30,n1=new Et,i1=new Et;function cu(n,e,t){let i=q3(t),s=i.azimuth*Gi,r=i.elevation*Gi,a=e*X3;n.fov=2*Math.atan(e/2/(4/3)/a)/Gi,n.aspect=4/3,n.near=a-e*6,n.far=a+e*9,n.position.set(Math.sin(s)*Math.cos(r)*a,Math.sin(r)*a,-Math.cos(s)*Math.cos(r)*a),n.up.set(0,i.plan?0:1,i.plan?-1:0),n.lookAt(0,0,0),n.userData.pose=i,n.updateMatrixWorld(),s1(n)}function s1(n){n.updateProjectionMatrix();let e=n.userData.pose;if(!e?.lean)return;let t=e.bearing*Gi;n1.set(1,-e.lean*Math.sin(t),0,0,0,1,0,0,0,e.lean*Math.cos(t),1,0,0,0,0,1),i1.copy(n.matrixWorld).invert(),n.projectionMatrix.multiply(i1).multiply(n1).multiply(n.matrixWorld),n.projectionMatrixInverse.copy(n.projectionMatrix).invert()}function Ml(n,e){if(!e)n.clearViewOffset();else{let{zoom:t,x:i,y:s,width:r,height:a}=e,o=Math.min(4,3*r/a),l=Math.min(3,4*a/r);n.setViewOffset(4*t,3*t,2*t-o*(.5+i),1.5*t-l*(.5+s),o,l)}s1(n)}function du(n,e){let t=Math.min(4,3*e.width/e.height);return n*t/(4*e.zoom)/e.width}function hu(n,e,t){let i=new Yt;cu(i,n.extent,n),Ml(i,n.crop);let s=new $(e*2-1,1-t*2,-1).unproject(i),r=new $(e*2-1,1-t*2,1).unproject(i),a=s.y/(s.y-r.y);return{x:s.x+(r.x-s.x)*a,z:s.z+(r.z-s.z)*a}}var lu;function Y3(){if(lu)return lu;let n=document.createElement("canvas");n.width=n.height=256;let e=n.getContext("2d"),t=e.createImageData(256,256),i=77;for(let s=0;s<t.data.length;s+=4){i=Math.imul(i,1664525)+1013904223>>>0;let r=i>>>24;t.data.set([r,r,r,255],s)}return e.putImageData(t,0,0),lu=n}function r1(n){let e=new rs({antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});e.shadowMap.enabled=!0,e.shadowMap.type=Js,e.toneMapping=Oi,e.outputColorSpace=zt;let t=new wi,i=new Yt,s=new _i(16773852,3),r=new As(13624575,3756636,1);s.castShadow=!0,s.shadow.mapSize.setScalar(2048),s.shadow.bias=-4e-4,s.shadow.normalBias=.6,t.add(s,s.target,r);let a=G3(),o=(P,y)=>{let E=new ft(new ri(1,1).rotateX(-Math.PI/2),new en({uniforms:{tile:{value:a.texture},drift:{value:new Oe},shift:{value:new Oe},threshold:{value:2},scale:{value:_l},tint:{value:new tt(1,1,1)},strength:{value:1},sun:{value:new Oe}},vertexShader:$3,fragmentShader:W3,transparent:!0,depthWrite:!1}));return E.position.y=P,E.renderOrder=y,E.frustumCulled=!1,t.add(E),E},l=o(6,8),c=o(bh,10),d=new Map,h=null,f=null,p=null,m=Date.parse(n.epoch);function v(P,y){let E=P.id+(y?"/ccd":"");if(!d.has(E)){let L=t1(P,y);L.group.visible=!1,t.add(L.group),d.set(E,L)}let A=d.get(E);return h!==A&&(h&&(h.group.visible=!1),A.group.visible=!0,h=A),A}function g(P,y){let E=n.weather.flow,A=Math.cos(P.lat*Gi),L=E.u*111200*A/3600,S=E.v*111200/3600;return{x:-L*y*_l,y:S*y*_l}}function u(P,y,E){let A=Bt(y.mode),L=h.extent,S,C,k,N=!0;if(A){let z=y.azimuth*Gi,H=Math.max(9,Math.min(60,y.elevation))*Gi;S=new $(Math.sin(z)*Math.cos(H),Math.sin(H),-Math.cos(z)*Math.cos(H)),C=3.4,k=.06}else if(y.mode==="IR")S=new $(.2,1,.1).normalize(),C=.7,k=2.1,N=!1;else{let z=Hd(P.lat,P.lon,m+E*1e3),H=yh((z.y+.02)/.22);S=new $(z.x,Math.max(.05,z.y),z.z).normalize(),C=3.3*H,k=.12+1.15*H,s.color.setHex(16773852).lerp(new tt(16753756),.8*(1-yh(z.y/.35)))}y.mode!=="EO"&&s.color.setHex(16777215),s.position.copy(S).multiplyScalar(L*3),s.target.position.set(0,0,0),s.intensity=C,s.castShadow=N,r.intensity=k,r.color.setHex(y.mode==="EO"?13624575:16777215),r.groundColor.setHex(y.mode==="EO"?3756636:8947848);let O=s.shadow.camera,U=L*.62;return O.right!==U&&(Object.assign(O,{left:-U,right:U,top:U,bottom:-U,near:L*.5,far:L*6}),O.updateProjectionMatrix()),S}function x(P,y,E,A){let L=Bt(y.mode)?0:y.cloud??0,S=g(P,E),C=h.extent*14,k=L<.012?2:a.threshold(L);for(let O of[c,l])O.visible=L>=.012,O.scale.set(C,1,C),O.material.uniforms.threshold.value=k,O.material.uniforms.drift.value.set(S.x,S.y);let N=y.mode==="EO"?yh((A.y-.05)/.2):1;return c.material.uniforms.tint.value.setScalar(y.mode==="IR"?.2:.25+.75*N),c.material.uniforms.sun.value.set(A.x,A.z),l.material.uniforms.tint.value.setScalar(0),l.material.uniforms.strength.value=y.mode==="EO"?.42*N:0,l.material.uniforms.shift.value.set(A.x/A.y*bh,A.z/A.y*bh),l.visible&&(l.visible=y.mode==="EO"),{threshold:k,d:S}}function b(P,y,E,A){let L=Math.max(64,Math.round(A.width)),S=Math.max(64,Math.round(A.height)),C=v(P,y.ccd);Jg(y.mode==="ISAR"?"SAR":y.mode),C.animate(E),cu(i,C.extent,y);let k=u(P,y,E);x(P,y,E,k);let N=Bt(y.mode);t.background=new tt(N?0:y.mode==="IR"?1907997:8362928),e.toneMappingExposure=N?1.5:y.mode==="IR"?1.05:1.08;let O=du(C.extent,{...A,width:L,height:S}),U=Math.max(1,y.gsd/O/(N?1:1.15)),z=Math.max(48,Math.round(L/U)),H=Math.max(36,Math.round(S/U));e.setPixelRatio(1),e.setSize(z,H,!1),Ml(i,{...A,width:L,height:S}),e.render(t,i),Ml(i,null),f??(f=document.createElement("canvas")),(f.width!==L||f.height!==S)&&(f.width=L,f.height=S);let V=f.getContext("2d",{alpha:!1});return V.save(),V.imageSmoothingEnabled=!0,V.imageSmoothingQuality=U>2.5?"low":"high",V.filter=N?"grayscale(1) contrast(1.35) brightness(1.1)":y.mode==="IR"?"grayscale(1) contrast(1.2)":"none",V.drawImage(e.domElement,0,0,z,H,0,0,L,S),V.filter="none",w(V,L,S,y,E,C,A,U),V.restore(),f}function w(P,y,E,A,L,S,C,k){let N=Bt(A.mode),O=Y3(),U=P.createPattern(O,"repeat"),z=Math.floor(L*9)*37%256;if(!N&&A.mode==="EO"){let V=.03+.3*(1-Math.sin(Math.max(4,A.elevation)*Gi))**1.5;P.fillStyle=`rgba(176,196,212,${V})`,P.fillRect(0,0,y,E)}if(P.save(),P.translate(-z,-(z*7%256)),P.fillStyle=U,N){let V=Math.max(1,Math.min(4,k*.8));P.scale(V,V),P.globalCompositeOperation="multiply",P.globalAlpha=A.mode==="ISAR"?.82:.7,P.fillRect(0,0,(y+512)/V,(E+512)/V),P.globalCompositeOperation="screen",P.globalAlpha=.1,P.fillRect(0,0,(y+512)/V,(E+512)/V)}else P.globalCompositeOperation="overlay",P.globalAlpha=A.mode==="IR"?.22:.09+.05*Math.min(3,k),P.fillRect(0,0,y+512,E+512);P.restore();let H=_(0,0,C,y,E);if(A.dazzle>0){let V=Math.hypot(y,E)*(.16+.5*A.dazzle)*Math.min(2.2,Math.sqrt(C.zoom)),pe=.92+.08*Math.sin(L*13);P.save(),P.globalCompositeOperation="screen";let Y=P.createRadialGradient(H.x,H.y,0,H.x,H.y,V*pe);Y.addColorStop(0,"#ffffff"),Y.addColorStop(.34+.2*A.dazzle,"#fffffff2"),Y.addColorStop(.62,"#d9ffe0aa"),Y.addColorStop(.82,"#7dffa033"),Y.addColorStop(1,"#3cff7a00"),P.fillStyle=Y,P.fillRect(0,0,y,E),P.globalAlpha=.85*A.dazzle;let ne=P.createLinearGradient(H.x-V*.12,0,H.x+V*.12,0);ne.addColorStop(0,"#ffffff00"),ne.addColorStop(.5,"#ffffff"),ne.addColorStop(1,"#ffffff00"),P.fillStyle=ne,P.fillRect(H.x-V*.12,0,V*.24,E),P.restore()}if(A.jam>0){P.save();let V=911+Math.floor(L*6),pe=()=>(V=Math.imul(V,1664525)+1013904223>>>0,V/4294967296);P.fillStyle=U,P.globalCompositeOperation="screen";for(let Y=0;Y<26*A.jam;Y++){let ne=pe()*E,Te=E*(.012+.09*pe()*A.jam);P.globalAlpha=.45+.55*pe(),P.fillRect(0,ne,y,Te),P.fillStyle="#ffffff",P.globalAlpha=.1+.3*pe(),P.fillRect(0,ne,y,Te),P.fillStyle=U}P.globalAlpha=.5*A.jam,P.fillRect(0,0,y,E),P.restore()}A.dark&&(P.fillStyle="rgba(2,5,12,.93)",P.fillRect(0,0,y,E))}function _(P,y,E,A,L){Ml(i,{...E,width:A,height:L});let S=new $(P,0,y).project(i);return Ml(i,null),{x:(S.x+1)/2*A,y:(1-S.y)/2*L}}function M(P,y,E,A){let L=v(P,y.ccd),S=Bt(y.mode);cu(i,L.extent,y);let C=A.width,k=A.height,N=y.azimuth*Gi,O=bh/Math.tan(Math.max(4,y.elevation)*Gi),U=S?0:y.cloud??0,z=U<.012?2:a.threshold(U),H=g(P,E),V=_(0,0,A,C,k),pe=y.dazzle>0?Math.hypot(C,k)*(.16+.5*y.dazzle)*Math.min(2.2,Math.sqrt(A.zoom))*.62:0,Y=0,ne=0;for(let Te of L.evidence)for(let[X,me]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){let Z=Te.x+X*Te.r,ue=Te.z+me*Te.r,Me=_(Z,ue,A,C,k);if(ne++,Me.x<0||Me.x>C||Me.y<0||Me.y>k||pe&&Math.hypot(Me.x-V.x,Me.y-V.y)<pe)continue;let Re=Z+Math.sin(N)*O,be=ue-Math.cos(N)*O;a.sample(Re*_l+H.x,be*_l+H.y)>z+.01||Y++}return ne?Y/ne:0}function I(){for(let P of d.values())P.dispose();for(let P of[c,l])P.geometry.dispose(),P.material.dispose();e.dispose(),e.forceContextLoss()}return{frame:b,visible:M,dispose:I,extentOf:P=>P.extent_m}}var j3="watchfloor.imagery",pu="shots",a1="image/jpeg",wh=new Map,fu=new Map,uu=(n,e)=>JSON.stringify([n.id,n.seed,n.epoch,e]);function Z3(){return new Promise((n,e)=>{if(!globalThis.indexedDB){e(new Error("no database"));return}let t=indexedDB.open(j3,1);t.onupgradeneeded=()=>t.result.createObjectStore(pu),t.onerror=t.onblocked=()=>e(t.error||new Error("blocked")),t.onsuccess=()=>n(t.result)})}async function o1(n,e){let t=await Z3();try{return await new Promise((i,s)=>{let r=t.transaction(pu,n),a=e(r.objectStore(pu));r.oncomplete=()=>i(a?.result),r.onabort=r.onerror=()=>s(r.error)})}finally{t.close()}}function J3(n){let e=Math.min(1,360/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL(a1,.72)}async function l1(n,e,t){let i=uu(n,e),s=J3(t),r=await new Promise(a=>t.toBlob(a,a1,.92));if(!r)return"failed";wh.set(i,{image:r,thumb:s});try{return await o1("readwrite",a=>a.put({image:r,thumb:s},i)),"saved"}catch{return"session"}}async function c1(n,e){let t=uu(n,e);if(wh.has(t))return wh.get(t);try{let i=await o1("readonly",s=>s.get(t));if(i?.image)return wh.set(t,i),i}catch{}return null}async function mu(n,e){let t=await c1(n,e),i=uu(n,e);return t?(fu.has(i)||fu.set(i,URL.createObjectURL(t.image)),{url:fu.get(i),thumb:t.thumb}):null}async function Sl(n,e){return(await c1(n,e))?.thumb||null}var Ja={below:["No access","The satellite is below the elevation it needs to image any open requirement."],range:["Out of range","No open requirement is within this sensor's reach from here."],ground:["On the ground","Task the aircraft to launch it."],horizon:["Below the horizon","The target is beyond the sensor's line of sight."],weather:["Orbit untenable","Severe convection: the aircraft cannot hold a stable orbit here."],damaged:["Sensor lost","Battle damage: the sensor turret is gone. The aircraft is recovering to base."],lost:["Aircraft lost","This aircraft was shot down."],downlink:["No downlink","The downlink is jammed: there is no connection to the satellite."],offline:["Payload offline","The operator has taken the payload offline."],manoeuvre:["Unavailable","The satellite is manoeuvring to avoid debris and cannot image."],preempted:["Unavailable","Re-tasked to a higher-priority national requirement outside the theater."]},d1=1920;function h1(n,{world:e,game:t,clock:i},s,{preferred:r,renderEarth:a,onExit:o,onSource:l,onTask:c,onShutter:d,onNotice:h,onPlayback:f,canRecord:p}){let m=Vn(s),v=r1(e),g=r||null,u=!1,x=1,b,w=!1,_=-1/0,M="",I=null,P=!1,y=()=>Hi(t,i.t).filter(N=>N.asset===s.id).length,E=N=>N.commercial?{...N,gsd:Math.max(N.gsd*5,2.6)}:N,A=(N,O)=>({...N,orbital:m,cloud:N.cloud});function L(N){if(m){let z=zi(e,t.sim,s,N);return z.down?`${z.why} \xB7 until ${Se(z.until)}`:I?.look.pass?`In access of ${I.pir.id} \xB7 ${Math.max(0,Math.ceil(I.look.pass.end-N))} s left`:"Automatic orbit"}let O=sn(t.sim,s.id,N);if(!O||O.lost)return"Aircraft lost";let U=O.pir?` \xB7 ${O.pir}`:"";return{parked:`Parked at ${s.home.name}`,turnaround:`Turning round until ${Se(O.readyAt)}`,repair:`In repair until ${Se(O.readyAt)}`,transit:`En route${U} \xB7 ETA ${O.eta?Se(O.eta):""}`,station:`On station${U} \xB7 ${O.profile==="close"?"close orbit":"stand-off orbit"}`,hold:`Turned away${U} \xB7 holding outside the ring`,holding:`Holding \xB7 ${s.holding?.name||"on patrol"}`,rtb:O.damaged?"Mission-killed \xB7 recovering to base":"Returning to base"}[O.phase]||""}function S(N,O=!1){if(w)return;let U=i.t,z=ja(e,t.sim,s,U);z.some(Re=>Re.pir.id===g)||(g=z[0]?.pir.id||null);let H=z.find(Re=>Re.pir.id===g)||null,V=[Math.floor(U*(i.playing?4:1e6)),i.playing,i.rate,g,u,x,z.length,y()].join("/");if(!O&&(V===M||N-_<45))return;M=V,_=N,I=H;let pe={t:U,playing:i.playing,rate:i.rate,shots:y(),targets:z.length,status:L(U),canWide:!!a},Y=m?null:sn(t.sim,s.id,U),ne=null;if(m){let Re=zi(e,t.sim,s,U);Re.down&&(ne=[Ja[Re.code][0],`${Re.why}. Back at ${Se(Re.until)}.`])}else!Y||Y.lost?ne=Ja.lost:Y.airborne?Y.damaged&&(ne=Ja.damaged):ne=[L(U),"Task the aircraft from the map to launch it."];if(ne){b.update({...pe,frame:null,emptyTitle:ne[0],emptyDetail:ne[1],wide:!1});return}if(!H||u){let Re=a?a(s,U,x,!m):null,be=!H&&!m&&Zp(e,t.sim,s,e.pirs[0],U).reason==="weather"?Ja.weather:null;b.update({...pe,frame:Re,wide:!0,wideZoom:x,mode:m?s.sensor:"WIDE",data:"",north:null,metres:null,canShoot:!1,emptyTitle:(be||Ja[m?"below":"range"])[0],emptyDetail:(be||Ja[m?"below":"range"])[1],target:H?`${H.pir.id} \xB7 ${H.pir.title}`:"",condition:H?"":C(U)});return}let{pir:Te,look:X}=H,me=A(E(X),Te),Z=Bt(X.mode),ue=[`<b>${X.mode}</b> ${Cs[X.mode]}`,`GSD <b>${me.gsd.toFixed(2)} m</b> ${Rn[Jn(me.gsd)]}`,`NIIRS <b>${(5-3.32*Math.log10(me.gsd/.63)).toFixed(1)}</b>`,`EL <b>${Math.round(X.elevation)}\xB0</b>`,`AZ <b>${String(Math.round(X.azimuth)).padStart(3,"0")}\xB0</b>`,`SLANT <b>${Math.round(X.slantKm)} km</b>`,Z?"CLOUD <b>n/a</b>":`CLOUD <b>${Wt(X.cloudField)}</b> \xB7 CFLOS <b>${Wt(X.cflos)}</b>`,Z?"":`SUN <b>${Math.round(X.sun)}\xB0</b>`].filter(Boolean).map(Re=>`<span>${Re}</span>`).join(""),Me=X.commercial?`Commercial order: browse preview only. Full resolution is delivered ${Math.round(X.latency/3600)} h after collection.`:X.dark?"No daylight at the target: an optical sensor has nothing to image.":X.dazzle?"Sensor dazzled: a ground laser is in the optics.":X.jam?"Radar jammed: noise in the receive band.":X.latency?"Exploitation backlog: this image is delivered six hours late.":"";b.update({...pe,wide:!1,mode:X.mode,target:`${Te.id} \xB7 ${Te.title}`,data:ue,notice:Me,warn:!!(X.dark||X.dazzle||X.jam),frame:Re=>v.frame(Te,me,U,Re),canShoot:!P,why:P?"Saving the exposure\u2026":"",north:Z||m?0:-(X.azimuth+180),metres:Z||m?Re=>du(Te.extent_m,Re):null,condition:`${Te.id} \xB7 ${Te.question}`})}function C(N){if(!m)return"";let O=null;for(let U of t.sim.pirs.filter(z=>z.issued<=N))for(let z of Is(e,s,U))z.start>N&&(!O||z.start<O.pass.start)&&(O={pass:z,pir:U});return O?`Next access: ${O.pir.id} at ${Se(O.pass.start)}, elevation ${Math.round(O.pass.maxElevation)}\xB0`:"No further access to an open requirement today"}async function k(N){if(!I||P||u)return;if(p&&!p()){h?.("You are reviewing the past. Return to the latest time to take an exposure.",!0);return}let O=i.t,{pir:U,look:z}=I,H=t.nextId("IMG"),V=!!z.commercial&&os(e.seed,`bump:${s.id}:${U.key}:${z.pass?.start}`)<(s.bump_risk||0),pe=A(z,U),Y={zoom:N.zoom,x:N.x,y:N.y,width:d1,height:Math.round(d1*N.height/N.width)},ne={id:H,t:O,asset:s.id,pir:U.id,mode:z.mode,gsd:z.gsd,elevation:z.elevation,azimuth:z.azimuth,slantKm:z.slantKm,sun:z.sun,cloud:z.cloud,cflos:z.cflos,dark:!!z.dark,orbital:m,extent:U.extent_m,crop:Y,fx:{dazzle:z.dazzle||0,jam:z.jam||0,ccd:!!z.ccd},availableAt:O+(z.latency||0),commercial:!!z.commercial,bumped:V,visible:V?0:v.visible(U,pe,O,Y)};if(V){t.addShot(ne),h?.(`${s.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`,!0),S(performance.now(),!0);return}P=!0,S(performance.now(),!0);let Te=v.frame(U,pe,O,Y),X=document.createElement("canvas");X.width=Te.width,X.height=Te.height,X.getContext("2d").drawImage(Te,0,0);let me=await l1(e,H,X);w||(t.addShot(ne),P=!1,d?.(ne,X,me),S(performance.now(),!0))}return b=Zg(n,{source:s.name,sourceType:s.roster?.type||s.type||"",mode:m?s.sensor:"EO",onExit:o,onTask:m?void 0:c,onSource:()=>l?.(g),onEarth:a?N=>{N==null?u=!u:x=jt(N,1,16),S(performance.now(),!0)}:void 0,onTime:N=>{Gd(i,N),f?.(),S(performance.now(),!0)},onCycle:N=>{let O=ja(e,t.sim,s,i.t).map(U=>U.pir.id);u=!1,O.length&&(g=O[(Math.max(0,O.indexOf(g))+O.length+N)%O.length]),b.reframe(),S(performance.now(),!0)},onShutter:N=>{k(N)}}),S(performance.now(),!0),{update:S,target:()=>g,dispose(){w=!0,b.dispose(),v.dispose()}}}var El="Not determinable from this image",gu={AMPHIB:{place:"East pier and hardstand, Yulin Naval Base",observables:[{id:"count",level:"detect",prompt:"Large hulls alongside the east pier",options:["None","One or two","Three or four","Five or more"],truth:{true:2,benign:2,different:2}},{id:"type",level:"identify",prompt:"Hull type, by length and deck layout",options:["Amphibious assault ships","Roll-on/roll-off ferries and a hospital ship","Minelayers and ammunition auxiliaries","Destroyers or frigates"],truth:{true:0,benign:1,different:2}},{id:"activity",level:"classify",prompt:"Activity on the hardstand",options:["Military vehicles staged in rows","Buses and crowds on foot","Cylindrical objects on rail cradles being craned aboard","Hardstand empty"],truth:{true:0,benign:1,different:2}}],keys:[["Amphibious assault ship","230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate."],["Roll-on/roll-off ferry","170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft."],["Hospital ship","About 180 m. White hull, red crosses on the deck and sides."],["Minelayer","100 to 130 m. Grey. Mine rails running to the stern, a crane amidships."],["Ammunition auxiliary","110 to 130 m. Grey. Cargo kingposts and a clear working deck."]]},SORTIE:{place:"East pier, basin and harbour mouth, Yulin Naval Base",observables:[{id:"pier",level:"detect",prompt:"Large hulls alongside the east pier",options:["None: the pier is empty","One or two","Three or four"],truth:{true:0,benign:0,different:2}},{id:"where",level:"identify",prompt:"Where the large ships are",options:["At sea south of the harbour mouth, in column","On moorings inside the breakwater","Still alongside the pier"],truth:{true:0,benign:1,different:2}},{id:"sea",level:"identify",prompt:"Vessels under way outside the harbour mouth",options:["Four large ships, long wakes, heading south","None","A column of eight small fast craft"],truth:{true:0,benign:1,different:2}}],keys:[["Large ship under way","200 m and more. A long white wake; the bow wave shows the heading."],["Ship on a storm mooring","No wake. Lies to a buoy inside the breakwater, often with awnings rigged."],["Fast attack craft","About 43 m. A short hull with a wake several times its own length at speed."]]},SUBS:{place:"Ballistic-missile submarine piers, Yulin submarine base",observables:[{id:"berths",level:"detect",prompt:"Occupied berths at the four ballistic-missile submarine piers",options:["Two of four","Three of four","All four","None"],truth:{true:0,benign:0,different:2}},{id:"docks",level:"classify",prompt:"The dry docks on the north side",options:["Empty, gates open","Two hulls in dock, staging rigged, gates shut"],truth:{true:0,benign:1,different:0}},{id:"attack",level:"classify",prompt:"The attack-submarine piers to the south-west",options:["Three hulls alongside","Empty; a tender is leaving its berth"],truth:{true:0,benign:0,different:1}}],keys:[["Ballistic-missile submarine","About 135 m. A raised missile deck aft of the sail, with two rows of hatches."],["Nuclear attack submarine","About 110 m. Slender, no raised deck."],["Hull in dry dock","The dock floor is dry and grey, the gate is shut and staging surrounds the hull."]]},RADARS:{place:"North spit, Fiery Cross Reef",observables:[{id:"pads",level:"detect",prompt:"New construction on the north spit",options:["No new construction","Two new cleared pads with structures","Four or more new pads"],truth:{true:1,benign:1,different:1}},{id:"revet",level:"classify",prompt:"The pads",options:["Revetted: earth berms on three sides","Open, no revetment"],truth:{true:0,benign:1,different:0}},{id:"what",level:"target",prompt:"What stands on the pads",options:["Shelters carrying rotating flat-array antennas, with cable trenches","A radome on a mast, and a plant with storage tanks","Wheeled transporter-launchers with canisters elevated"],truth:{true:0,benign:1,different:2}}],keys:[["Air-search radar","A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut."],["Weather radar","A single white radome of about 6 m on a mast or small building. No revetment."],["Desalination plant","A long low building with a row of cylindrical storage tanks."],["Anti-ship missile launcher","A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by."]]},FIGHTERS:{place:"Airfield apron, Fiery Cross Reef",observables:[{id:"count",level:"detect",prompt:"Aircraft-sized objects on the apron",options:["None","One to four","Five to eight","More than eight"],truth:{true:2,benign:2,different:2}},{id:"type",level:"classify",prompt:"What the objects are",options:["Swept-wing fighters","Decoys: no undercarriage shadow, some collapsed","Large straight-wing uncrewed aircraft"],truth:{true:0,benign:1,different:2}},{id:"support",level:"classify",prompt:"Ground support on the apron",options:["Fuel bowsers and weapons trolleys alongside","None","Control vans with satellite dishes"],truth:{true:0,benign:1,different:2}}],keys:[["Fighter","About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage."],["Inflatable decoy","The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind."],["Strike drone","About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail."]]},COMBATANTS:{place:"Mid-strait, Bashi Channel",observables:[{id:"count",level:"detect",prompt:"Vessels in company, southbound",options:["None","Two","Three or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Two warships of 130 to 160 m","A ship of about 140 m with a small vessel of under 50 m","An auxiliary leading a low, narrow hull of about 75 m"],truth:{true:0,benign:1,different:2}},{id:"class",level:"classify",prompt:"Identifying features",options:["Gun forward, missile cells, mast, flight deck aft: destroyers","Large stern sheave and cable tanks: a cable ship, with a tug","Cranes and a surfaced submarine with a sail: a tender and a submarine"],truth:{true:0,benign:1,different:2}}],keys:[["Destroyer","About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft."],["Cable-laying ship","About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward."],["Tug","Under 40 m, broad for its length."],["Submarine tender","About 150 m. Grey auxiliary with heavy cranes amidships."],["Diesel submarine, surfaced","About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake."]]},BARRIER:{place:"Northern entrance, Bashi Channel",observables:[{id:"line",level:"detect",prompt:"A line of objects on the water",options:["A line of small objects with two vessels at one end","No line: two small craft working back and forth"],truth:{true:0,benign:0,different:1}},{id:"what",level:"classify",prompt:"What the objects are",options:["Rectangular pontoons, linked end to end","Circular pens, in a string under tow","No floating objects; spheres on the craft's stern racks"],truth:{true:0,benign:1,different:2}},{id:"across",level:"classify",prompt:"How it lies",options:["Across the entrance, anchored at the shore","Along the channel, moving with its tow","Nothing lies across the entrance"],truth:{true:0,benign:1,different:2}}],keys:[["Barrier pontoon","A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore."],["Aquaculture pen","A ring of about 28 m. Towed in a string by small tenders; each leaves a wake."],["Minelaying craft","About 18 m. A rack of spheres at the stern; a slow, regular track across the channel."]]},MILITIA:{place:"Lee of the bank, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Small vessels on the lee side of the bank",options:["Fewer than ten","About twenty","About forty","More than sixty"],truth:{true:2,benign:2,different:2}},{id:"pattern",level:"identify",prompt:"How they lie",options:["Rafted hull to hull in three tight clusters","Anchored singly, scattered"],truth:{true:0,benign:1,different:0}},{id:"what",level:"classify",prompt:"What they are",options:["Steel trawlers of one type, no nets, some with covered deck cargo","Mixed fishing boats with nets and floats on deck","Trawlers rafted round grey craft with canister launchers"],truth:{true:0,benign:1,different:2}}],keys:[["Militia trawler","About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters."],["Fishing boat","20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck."],["Missile boat","About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft."]]},SAG:{place:"East of Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels in the group",options:["One or two","Four","Six or more"],truth:{true:1,benign:1,different:1}},{id:"move",level:"identify",prompt:"What they are doing",options:["Under way in a loose formation, wakes","Drifting, no wakes, headings random","Stopped in pairs with small craft alongside"],truth:{true:0,benign:1,different:2}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["One warship of about 180 m and three of about 130 m","Four merchant ships of 190 to 225 m with deck cranes","Replenishment ships and tankers of about 180 m"],truth:{true:0,benign:1,different:2}}],keys:[["Cruiser","About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft."],["Frigate","About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft."],["Bulk carrier","190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft."],["Replenishment ship","About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft."],["Tanker","About 180 m. A deck of pipework along the centreline, the bridge aft."]]},DREDGE:{place:"Lagoon entrance, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels inside the lagoon entrance",options:["None","Three","Six or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers","A crane barge and two ships of 60 to 90 m","A heavy-lift ship of about 170 m and two barges"],truth:{true:0,benign:1,different:2}},{id:"works",level:"identify",prompt:"Works on the reef",options:["Floating pipelines onto the reef flat, fresh sand fill and a sediment plume","None: a vessel aground on the reef edge","A steel platform with a mast, set on piles"],truth:{true:0,benign:1,different:2}}],keys:[["Cutter-suction dredger","110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern."],["Crane barge","About 80 m by 28 m. A flat barge with one large crane."],["Survey ship","60 to 90 m. White, an A-frame aft."],["Heavy-lift ship","About 170 m, beam 40 m. A long open flat deck, bridge right forward."]]}},f1={none:0,detect:1,identify:2,classify:3,target:4};function xu(n,e){return gu[n.key].observables.map(i=>{let s=!e.deceived&&f1[e.level]>=f1[i.level];return{id:i.id,prompt:i.prompt,determinable:s,answer:s?i.options[i.truth[n.variant]]:El}})}function _h(n,e,t){let i=xu(n,e),s=new Map((t?.answers||[]).map(a=>[a.id,a.answer])),r=i.map(a=>{let o=s.get(a.id)??null,l=o===a.answer?1:a.determinable&&o===El?.5:0;return{...a,given:o,credit:l}});return{rows:r,rate:r.length?r.reduce((a,o)=>a+o.credit,0)/r.length:0}}var $i=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,Zt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function p1(n,{world:e,game:t,shot:i,url:s,clock:r,readOnly:a=!1,compare:o=[],loadImage:l,onClose:c,onSaved:d,onReport:h,onPlayback:f}){let p=t.sim.pirs.find(Q=>Q.id===i.pir),m=gu[p.key],v=ls(e,i.asset),g=document.activeElement,u=document.createElement("section");u.className="wf-exploit",u.setAttribute("role","dialog"),u.setAttribute("aria-modal","true"),u.setAttribute("aria-label","Image exploitation");let x=Bt(i.mode),b=[[i.mode,Cs[i.mode]],["GSD",i.gsd.toFixed(2)+" m \xB7 "+Rn[Jn(i.gsd)]],["NIIRS",Wd(i.gsd).toFixed(1)],["Elevation",Math.round(i.elevation)+"\xB0"],["Azimuth",String(Math.round(i.azimuth)).padStart(3,"0")+"\xB0"],["Slant",Math.round(i.slantKm)+" km"],x?["Cloud","not a factor"]:["Cloud",Wt(i.cloud)],x?null:["Sun",Math.round(i.sun)+"\xB0"]].filter(Boolean),w=new Map((i.finding?.answers||[]).map(Q=>[Q.id,Q.answer]));u.innerHTML=`
    <header class="ex-top">
      ${r?`<div class="ex-watch" role="group" aria-label="Watch playback"><div><b></b><time></time></div>
        <button type="button" data-slower title="Slower playback" aria-label="Slower playback">${$i("M11 6l-8 6 8 6zM21 6l-8 6 8 6z")}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster title="Faster playback" aria-label="Faster playback">${$i("M3 6l8 6-8 6zM13 6l8 6-8 6z")}</button></div>`:""}
      <div class="ex-meta"><strong>${Zt(i.id)} \xB7 ${Zt(p.id)} \xB7 ${Zt(p.title)}</strong>
        <span>${Zt(v?.name||i.asset)} \xB7 ${Zt((v?.roster?.type||v?.type||"").split(" (")[0])} \xB7 collected ${Se(i.t)}</span></div>
      <button type="button" data-save title="Save this image chip as a PNG">${$i("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save chip</span></button>
      <button type="button" data-close title="Close (Esc)" aria-label="Close exploitation">${$i("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="ex-work">
      <div class="ex-view"><div class="ex-stage"><img alt="Collected image of the target" draggable="false"><svg class="ex-overlay" aria-hidden="true"></svg></div>
        <div class="ex-banner">${Zt(e.meta.classification)} \xB7 COMPUTER-GENERATED</div>
        <div class="ex-status" role="status"></div></div>
      <div class="ex-tools" role="group" aria-label="Image tools">
        <div class="ex-zoom"><button type="button" data-out title="Zoom out (\u2212)" aria-label="Zoom out">${$i("M5 12h14")}</button><output></output>
          <button type="button" data-in title="Zoom in (+)" aria-label="Zoom in">${$i("M5 12h14M12 5v14")}</button>
          <button type="button" data-fit title="Fit (0)">${$i("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button></div>
        <button type="button" data-measure aria-pressed="false" title="Measure a length on the ground (M)">${$i("M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2")} Measure</button>
        <button type="button" data-clear hidden title="Clear measurements">Clear</button>
        ${o.length?`<select data-compare aria-label="Compare with another image"><option value="">Compare with\u2026</option>${o.map(Q=>`<option value="${Zt(Q.id)}">${Zt(Q.id)} \xB7 ${Zt(ls(e,Q.asset)?.name||Q.asset)} \xB7 ${Zt(Q.mode)} \xB7 ${Se(Q.t)}</option>`).join("")}</select>`:""}
        <label>Exposure <span data-ev></span><input type="range" data-exposure min="-2" max="2" step=".1" value="0" aria-label="Exposure"></label>
        <label>Contrast <span data-co></span><input type="range" data-contrast min="-80" max="120" value="0" aria-label="Contrast"></label>
        <button type="button" data-neutral title="Reset exposure and contrast">${$i("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
      </div>
    </div>
    <aside class="ex-panel">
      <span class="ex-step">First-phase exploitation</span>
      <h2>${Zt(p.question)}</h2>
      <p class="ex-place">${Zt(m.place)} \xB7 requirement asks you to <b>${Zt(p.level)}</b> \xB7 needs ${Zt(Rn[p.min_res])} imagery</p>
      <dl class="ex-facts">${b.map(([Q,re])=>`<div><dt>${Zt(Q)}</dt><dd>${Zt(re)}</dd></div>`).join("")}</dl>
      <form class="ex-sheet">
        ${m.observables.map((Q,re)=>`<fieldset data-observable="${Zt(Q.id)}"><legend><b>${re+1}</b> ${Zt(Q.prompt)}</legend>
          ${[...Q.options,El].map(D=>`<label><input type="radio" name="o-${Zt(Q.id)}" value="${Zt(D)}" ${w.get(Q.id)===D?"checked":""} ${a?"disabled":""}><span>${Zt(D)}</span></label>`).join("")}
        </fieldset>`).join("")}
        <label class="ex-note">Analyst note on this image<textarea rows="3" maxlength="600" placeholder="What else the image shows; what it does not." ${a?"disabled":""}>${Zt(i.finding?.note||"")}</textarea></label>
      </form>
      <details class="ex-keys"><summary>Recognition keys</summary>${m.keys.map(([Q,re])=>`<p><b>${Zt(Q)}</b> ${Zt(re)}</p>`).join("")}
        <p class="ex-rule">Measure a hull before you name it. Imaging radar shows size, outline and layout, never colour or markings.</p></details>
      <div class="ex-actions"><p role="status"></p>
        <button type="button" data-record ${a?"disabled":""}>Record findings</button>
        <button type="button" data-report class="wf-primary" ${a?"disabled":""}>Record and open the report ${$i("M3 12h18m-6-6 6 6-6 6")}</button></div>
    </aside>`,n.append(u);let _=Q=>u.querySelector(Q),M=_(".ex-view"),I=_(".ex-stage"),P=_("img"),y=_(".ex-overlay"),E=_(".ex-status"),A=1,L=0,S=0,C=0,k=0,N={w:i.crop.width,h:i.crop.height},O=!1,U=!1,z=null,H=[],V=new Map;P.onload=()=>{N={w:P.naturalWidth,h:P.naturalHeight},y.setAttribute("viewBox",`0 0 ${N.w} ${N.h}`),Y()},P.src=s,y.setAttribute("viewBox",`0 0 ${N.w} ${N.h}`);function pe(){let Q=Math.max(0,(C*A-M.clientWidth)/2),re=Math.max(0,(k*A-M.clientHeight)/2);L=jt(L,-Q,Q),S=jt(S,-re,re),I.style.width=C+"px",I.style.height=k+"px",I.style.transform=`translate(-50%,-50%) translate(${L}px,${S}px) scale(${A})`,_(".ex-zoom output").value=A.toFixed(1)+"\xD7",_("[data-out]").disabled=A<=1,_("[data-in]").disabled=A>=12,me()}function Y(){let Q=Math.min(M.clientWidth/N.w,M.clientHeight/N.h);Q&&(C=N.w*Q,k=N.h*Q,pe())}function ne(Q,re=0,D=0,R=0,q=0){let oe=jt(A*Q,1,12);L=re+(L-re)*oe/A+R,S=D+(S-D)*oe/A+q,A=oe,pe()}function Te(Q){let re=I.getBoundingClientRect();return{u:jt((Q.clientX-re.left)/re.width,0,1),v:jt((Q.clientY-re.top)/re.height,0,1)}}let X=(Q,re)=>{let D=hu(i,Q.u,Q.v),R=hu(i,re.u,re.v);return Math.hypot(D.x-R.x,D.z-R.z)};function me(){let Q=z?[...H,z]:H,re=N.w/(C*A||1);y.innerHTML=Q.map(D=>{let R=D.a.u*N.w,q=D.a.v*N.h,oe=D.b.u*N.w,we=D.b.v*N.h,ce=X(D.a,D.b),Ve=ce>=1e3?(ce/1e3).toFixed(2)+" km":ce>=20?Math.round(ce)+" m":ce.toFixed(1)+" m";return`<g><line x1="${R}" y1="${q}" x2="${oe}" y2="${we}" stroke="#000" stroke-width="${4*re}" opacity=".55"/>
        <line x1="${R}" y1="${q}" x2="${oe}" y2="${we}" stroke="#ffe27a" stroke-width="${1.6*re}"/>
        <circle cx="${R}" cy="${q}" r="${3.5*re}" fill="#ffe27a"/><circle cx="${oe}" cy="${we}" r="${3.5*re}" fill="#ffe27a"/>
        <text x="${(R+oe)/2}" y="${(q+we)/2-9*re}" font-size="${14*re}" font-weight="600" text-anchor="middle" fill="#ffe27a" stroke="#000" stroke-opacity=".75" stroke-width="${2.4*re}" stroke-linejoin="round" paint-order="stroke"
          font-family="ui-monospace,monospace">${Ve}</text></g>`}).join(""),_("[data-clear]").hidden=!H.length}function Z(Q){U=Q,_("[data-measure]").setAttribute("aria-pressed",String(Q)),M.classList.toggle("measuring",Q),E.textContent=Q?x||i.orbital?"Drag along a feature to measure it on the ground.":"Drag along a feature. An oblique view measures on the water or ground plane; heights stretch it.":""}M.addEventListener("wheel",Q=>{Q.preventDefault();let re=M.getBoundingClientRect(),D=Q.deltaY*(Q.deltaMode===1?16:Q.deltaMode===2?re.height:1);ne(Math.exp(-jt(D,-160,160)*.0042),Q.clientX-re.left-re.width/2,Q.clientY-re.top-re.height/2)},{passive:!1}),M.onpointerdown=Q=>{if(!(Q.button||V.size>=2)&&(M.setPointerCapture(Q.pointerId),V.set(Q.pointerId,Q),U&&V.size===1)){let re=Te(Q);z={a:re,b:re}}},M.onpointermove=Q=>{if(!V.has(Q.pointerId))return;if(z&&V.size===1){z.b=Te(Q),V.set(Q.pointerId,Q),me();return}let re=()=>{let[Ne,Xe=Ne]=V.values();return[(Ne.clientX+Xe.clientX)/2,(Ne.clientY+Xe.clientY)/2,Math.max(1,Math.hypot(Ne.clientX-Xe.clientX,Ne.clientY-Xe.clientY))]},[D,R,q]=re();V.set(Q.pointerId,Q);let[oe,we,ce]=re(),Ve=M.getBoundingClientRect();ne(ce/q,D-Ve.left-Ve.width/2,R-Ve.top-Ve.height/2,oe-D,we-R)},M.onpointerup=M.onpointercancel=M.onlostpointercapture=Q=>{z&&V.has(Q.pointerId)&&(Math.hypot(z.a.u-z.b.u,z.a.v-z.b.v)>.004&&(H.push(z),H.length>8&&H.shift()),z=null,me()),V.delete(Q.pointerId)},_("[data-in]").onclick=()=>ne(1.5),_("[data-out]").onclick=()=>ne(1/1.5),_("[data-fit]").onclick=()=>{A=1,L=S=0,pe()},_("[data-measure]").onclick=()=>Z(!U),_("[data-clear]").onclick=()=>{H.length=0,me()};let ue=_("[data-exposure]"),Me=_("[data-contrast]");function Re(){let Q=ue.valueAsNumber,re=Me.valueAsNumber;P.style.filter=Q||re?`brightness(${2**Q}) contrast(${1+re/100})`:"none",_("[data-ev]").textContent=(Q>0?"+":"")+Q.toFixed(1)+" EV",_("[data-co]").textContent=(re>0?"+":"")+re+"%",_("[data-neutral]").disabled=!Q&&!re}ue.oninput=Me.oninput=Re,_("[data-neutral]").onclick=()=>{ue.value=Me.value="0",Re()},Re();let be=_("[data-compare]");be&&(be.onchange=async()=>{let Q=be.value&&await l(be.value);O||(P.src=Q?.url||s,H.length=0,z=null,me(),M.classList.toggle("comparing",!!Q),E.textContent=Q?"Showing the comparison image. Measurements and the worksheet apply to "+i.id+" only.":"",Q&&Z(!1),_("[data-measure]").disabled=!!Q)}),_("[data-save]").onclick=()=>{let Q=document.createElement("canvas"),re=46;Q.width=N.w,Q.height=N.h+re;let D=Q.getContext("2d");D.fillStyle="#05101a",D.fillRect(0,0,Q.width,Q.height),D.filter=P.style.filter||"none",D.drawImage(P,0,0,N.w,N.h),D.filter="none",D.fillStyle="#dfe9ee",D.font="600 16px ui-monospace,monospace",D.fillText(`${e.meta.classification} \xB7 COMPUTER-GENERATED`,14,N.h+19),D.fillStyle="#9fb4c0",D.font="14px ui-monospace,monospace",D.fillText(`${i.id} \xB7 ${p.id} ${p.title} \xB7 ${v?.name||i.asset} ${i.mode} \xB7 ${Se(i.t)} \xB7 GSD ${i.gsd.toFixed(2)} m \xB7 EL ${Math.round(i.elevation)}\xB0`,14,N.h+38),Q.toBlob(R=>{if(!R)return;let q=document.createElement("a");q.href=URL.createObjectURL(R),q.download=`Watchfloor-${i.id}-${p.id}.png`,q.click(),setTimeout(()=>URL.revokeObjectURL(q.href),4e3)})};let Ae=_(".ex-actions p");function ee(){let Q=m.observables.map(D=>({id:D.id,prompt:D.prompt,answer:u.querySelector(`input[name="o-${D.id}"]:checked`)?.value||null}));return Q.filter(D=>!D.answer).length?(Ae.textContent=`Answer every line. Where the image cannot show it, say so: \u201C${El}\u201D.`,null):{answers:Q,note:_("textarea").value.trim(),t:r?.t??i.t,measured:H.length}}function ve(Q){let re=ee();re&&(d?.(re),Ae.textContent="Findings recorded with "+i.id+".",Q?.())}_("[data-record]").onclick=()=>ve(),_("[data-report]").onclick=()=>ve(()=>{Le(),h?.()});function ge(){if(!r||O)return;let{playing:Q,rate:re,t:D}=r;_(".ex-watch b").textContent=(Q?re<0?"Replay":"Live":"Paused")+" \xB7 "+Math.abs(re)+"\xD7",_(".ex-watch time").textContent=ir(D)+"Z";let R=_("[data-playback]"),q=Q?"Pause (P)":"Play (P)";R.title!==q&&(R.title=q,R.setAttribute("aria-label",q),R.innerHTML=$i(Q?"M8 5v14M16 5v14":"M7 4l12 8-12 8z"))}if(r){let Q=re=>{Gd(r,re),ge(),f?.()};_("[data-playback]").onclick=()=>Q("toggle"),_("[data-slower]").onclick=()=>Q("slower"),_("[data-faster]").onclick=()=>Q("faster"),ge()}function Le(){O||(O=!0,Fe.disconnect(),window.removeEventListener("keydown",We,!0),u.remove(),g?.focus?.({preventScroll:!0}))}function B(){O||(Le(),c?.())}function We(Q){if(Q.altKey||Q.metaKey||Q.ctrlKey||(Q.stopPropagation(),/^(TEXTAREA|SELECT)$/.test(Q.target.tagName)&&Q.key!=="Escape")||Q.target.type==="radio"&&Q.key.startsWith("Arrow")||Q.target.type==="range"&&Q.key.startsWith("Arrow"))return;let re={Escape:B,"+":()=>ne(1.5),"=":()=>ne(1.5),"-":()=>ne(1/1.5),0:_("[data-fit]").onclick,m:()=>Z(!U),p:()=>r&&_("[data-playback]").onclick(),ArrowLeft:()=>ne(1,0,0,60,0),ArrowRight:()=>ne(1,0,0,-60,0),ArrowUp:()=>ne(1,0,0,0,60),ArrowDown:()=>ne(1,0,0,0,-60)},D=re[Q.key]||re[Q.key.toLowerCase()];D&&(Q.preventDefault(),D())}let Fe=new ResizeObserver(Y);return Fe.observe(M),Y(),_("[data-close]").onclick=B,window.addEventListener("keydown",We,!0),_("[data-in]").focus({preventScroll:!0}),Object.assign(Le,{updateTime:ge})}var Sh={POSSIBLE:{icd:"low confidence",means:"consistent with what the imagery shows, but not established"},PROBABLE:{icd:"moderate confidence",means:"the weight of the imagery supports it; some doubt remains"},CONFIRMED:{icd:"high confidence",means:"identified on imagery good enough to be sure"}},Kr={CONFIRMED:{label:"Confirmed",summary:"The activity the requirement asks about is present."},CONSISTENT:{label:"Consistent, not identified",summary:"Activity consistent with the requirement is present, but what it is has not been identified."},NEGATIVE:{label:"Not a threat",summary:"Negative: the activity the requirement asks about is not present. What is there is not a threat."},OTHER_THREAT:{label:"A different threat",summary:"The activity the requirement asks about is not present. A different threat activity is."}},Eh={DISSEMINATE:{label:"Report",help:"Send the report to the consumer."},QUALIFY:{label:"Report with caveats",help:"Send it, flagged with the limitations in paragraph 5."},WITHHOLD:{label:"Withhold",help:"Close the requirement without an answer. Honest when the imagery supports nothing."},ESCALATE:{label:"Request LTIOV extension",help:"Spend one of two escalations to move the deadline six hours."}},vu={cloud:"Cloud obscured part of the target at time over target",oblique:"Low elevation angle: features are foreshortened and partly masked",radar:"Imaging radar: identifies by size, outline and layout; cannot classify or target",infrared:"Infrared: no colour or markings; small detail is not resolved",coarse:"Resolution is below what the requirement needs",single:"Single source: no second sensor has looked at the target",ccd:"Camouflage, concealment and deception is assessed over the target",age:"Imagery is more than six hours old; the situation may have changed",degraded:"Sensor degraded by dazzle or jamming during the collection",pending:"Further imagery is ordered and not yet delivered"},u1=["FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the imagery interpretation report (IIR), carrying the IPIR and the SUPIR","ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from assumptions and judgments","ICD 206, Sourcing Requirements for Disseminated Analytic Products"];function m1(n,e,t,i=0){let s=new Set;for(let a of e)!Bt(a.mode)&&(a.cloud>.25||(a.visible??1)<.85)&&s.add("cloud"),a.elevation<25&&s.add("oblique"),Bt(a.mode)&&s.add("radar"),a.mode==="IR"&&s.add("infrared"),((a.fx?.dazzle||0)>.15||(a.fx?.jam||0)>.15)&&s.add("degraded"),a.fx?.ccd&&s.add("ccd"),t-a.t>6*3600&&s.add("age");let r={identify:1,classify:2,target:3}[n.level];return e.length&&!e.some(a=>!Bt(a.mode)&&["low","medium","high","very_high"].indexOf(Jn(a.gsd))>=r)&&s.add("coarse"),new Set(e.map(a=>a.asset)).size===1&&s.add("single"),i&&s.add("pending"),s}function bu(n,e,t){let i=n.deadline-e<=t.meta.period_seconds;return i&&n.priority===1?"IMMEDIATE":i||n.priority===1?"PRIORITY":"ROUTINE"}function K3(n,e){let t=(i,s,r,a)=>{let o=Math.floor(Math.abs(i)),l=Math.round((Math.abs(i)-o)*60);return l===60&&(o++,l=0),String(o).padStart(a,"0")+String(l).padStart(2,"0")+(i>=0?s:r)};return t(n,"N","S",2)+" "+t(e,"E","W",3)}function Th(n){return n<=1?["IPIR","INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"]:["SUPIR","SUPPLEMENTAL INTERPRETATION REPORT"]}function yu(n,e,t){let i=ls(n,e.asset),s=Math.max(0,t-e.t),r=Math.floor(s/3600);return`${e.id} // ${i?.name||e.asset} (${(i?.roster?.type||i?.type||"").split(" (")[0]}) // ${Cs[e.mode].toLowerCase()} // collected ${Se(e.t)}${r?", "+r+" h old":""} // GSD ${e.gsd.toFixed(2)} m (${Rn[Jn(e.gsd)]}), elevation ${Math.round(e.elevation)}\xB0${Bt(e.mode)?"":", cloud "+Math.round(e.cloud*100)+"%"}`}function wu(n){let e=n.finding;return e?((e.answers||[]).map(i=>`${i.prompt}: ${i.answer}`).join(". ")+(e.note?". "+e.note:"")).trim()||"Nothing recorded.":"Not yet exploited."}function Mh(n,e,t,i){let s=Fn(e.sim,t.pir,i),r=n.sectors[s.sector],a=t.version??fs(e,i,s.id).filter(u=>u.action!=="ESCALATE"&&u.action!=="WITHHOLD").length+1,[,o]=Th(a),l=[n.meta.classification,bu(s,i,n),"DTG: "+Se(i),"FM: FORWARD GEOINT CELL, LUZON","TO: INDOPACOM JIOC // J2"],c=`REF: ${s.id}. ${s.question} (LTIOV ${Se(s.deadline)})`,d=`${r.name.toUpperCase()} ${K3(s.lat,s.lon)}`,h=(t.comment||"").trim()||"(not yet written)";if(t.action==="WITHHOLD")return[l[0],"NO REPORT SENT",c,`1. ${s.id} is closed without an answer to the consumer.`,`2. ANALYST'S RECORD. ${h}`].join(`
`);if(t.action==="ESCALATE")return[...l,`SUBJ: REQUEST TO EXTEND LTIOV // ${s.id} // ${d}`,c,"1. REQUEST. Extend the latest time information is of value by one reporting period (six hours).",`2. JUSTIFICATION. ${h}`,"3. COLLECTION. Collection against this requirement continues through the extension."].join(`
`);let f=e.log.shots.filter(u=>(t.cites||[]).includes(u.id)),p=Sh[t.certainty],m=n.comms.channels[t.channel],v=[...(t.limits||[]).map(u=>vu[u]),(t.limitsText||"").trim()].filter(Boolean),g=[...l,"VIA: "+(m?.name||"(channel not chosen)"),`SUBJ: ${o} ${String(a).padStart(3,"0")} // ${s.id} // ${d}`,c];return g.push("1. SUMMARY. "+(p?t.certainty+". ":"(certainty not chosen) ")+(Kr[t.reading]?.summary||"(interpretation not chosen)")+(t.action==="QUALIFY"?" Reported with the limitations in paragraph 5.":"")),g.push("2. IMAGERY AND SOURCES."),g.push(...f.length?f.map((u,x)=>`   ${String.fromCharCode(65+x)}. ${yu(n,u,i)}`):["   NONE CITED. This report rests on no source."]),g.push("3. OBSERVATION (what the imagery shows)."),g.push(...f.length?f.map((u,x)=>`   ${String.fromCharCode(65+x)}. ${wu(u)}`):["   Nothing observed."]),g.push("4. ANALYST COMMENT (judgment, not observation). "+(p?`Assessed with ${p.icd}. `:"")+h),g.push("5. LIMITATIONS AND GAPS. "+(v.length?v.join(". ")+".":"None stated.")),g.push("6. STATUS. "+(a<=1?"Initial report on this requirement.":`Supplements and supersedes report ${String(a-1).padStart(3,"0")} on this requirement.`)),g.join(`
`)}function _u(n,e,t,i){let s=Fn(e.sim,t.pir,i),r=[];if(!Eh[t.action])return["Choose what to do with this requirement."];if((t.comment||"").trim()||r.push("Write the analyst comment: your reasoning, in your own words."),t.action==="ESCALATE"){let o=bl(n,e,s.id,i);return o.ok||r.push(o.why),r}if(t.action==="WITHHOLD")return r;let a=e.log.shots.filter(o=>(t.cites||[]).includes(o.id));return a.length||r.push("Cite the imagery this report rests on."),a.some(o=>!hi(o,i))&&r.push("A cited image has not been delivered yet."),a.some(o=>!o.finding)&&r.push("Exploit every cited image first: record what it shows."),Kr[t.reading]||r.push("State what the imagery shows about the question."),Sh[t.certainty]||r.push("State your certainty: possible, probable or confirmed."),n.comms.channels[t.channel]||r.push("Choose a dissemination channel."),t.action==="QUALIFY"&&!(t.limits||[]).length&&!(t.limitsText||"").trim()&&r.push("A report with caveats must state them."),r}function g1(n,e,t,i){let s=_u(n,e,t,i);if(s.length)return{ok:!1,problems:s};let r=Fn(e.sim,t.pir,i);if(t.action==="ESCALATE"){let d=Mh(n,e,t,i);return e.escalate(r.id,i),{ok:!0,report:e.fileReport({id:e.nextId("RPT"),pir:r.id,t:i,action:"ESCALATE",comment:t.comment.trim(),text:d,delivery:{status:"delivered",at:i}}),deadline:Fn(e.sim,r.id,i).deadline}}let o=fs(e,i,r.id).filter(d=>d.action==="DISSEMINATE"||d.action==="QUALIFY").length+1,[l]=Th(o),c={id:e.nextId("RPT"),pir:r.id,t:i,action:t.action,version:o,type:l,comment:t.comment.trim(),deadline:r.deadline};if(t.action==="WITHHOLD")Object.assign(c,{delivery:{status:"withheld",at:i}});else{let d=Yr(n,e.sim,i).find(f=>f.id===t.channel),h=i+d.delay;Object.assign(c,{reading:t.reading,certainty:t.certainty,cites:[...t.cites],limits:[...t.limits||[]],limitsText:(t.limitsText||"").trim(),channel:t.channel,delivery:d.up?{status:"delivered",at:h,onTime:h<=r.deadline}:{status:"failed_channel_down",at:null,onTime:!1,cause:d.cause}})}return c.text=Mh(n,e,{...t,version:o},i),{ok:!0,report:e.fileReport(c)}}var kt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Ah=new WeakMap;function Q3(n,e){Ah.has(n)||Ah.set(n,new Map);let t=Ah.get(n);return t.has(e)||t.set(e,{pir:e,action:"",reading:"",certainty:"",cites:[],limits:[],limitsText:"",comment:"",channel:""}),t.get(e)}function x1(n,{world:e,game:t,pirId:i,clock:s,isReplay:r,onFiled:a,onOpenShot:o,onClose:l,cite:c}){let d=Q3(t,i);c&&!d.cites.includes(c)&&d.cites.push(c),n.classList.add("wf-desk");function h(){let f=s.t,p=r(),m=Vi(e,t,i,f),v=m.pir,g=fs(t,f,i),u=g.filter(C=>C.action==="DISSEMINATE"||C.action==="QUALIFY"),[x,b]=Th(u.length+1),w=m.held,_=Yr(e,t.sim,f),M=bl(e,t,i,f);d.cites=d.cites.filter(C=>w.some(k=>k.id===C));let I=d.action==="DISSEMINATE"||d.action==="QUALIFY",P=f>=v.deadline;n.innerHTML=`
      <div class="desk-head"><b>${x}</b><span>${kt(b.toLowerCase())}</span><span>${kt(v.id)} \xB7 ${kt(v.sector_name)}</span>
        <span>precedence <b>${bu(v,f,e)}</b></span><span class="${P?"late":""}">LTIOV ${Se(v.deadline)}${P?" \xB7 passed":""}</span></div>
      <p class="desk-question">${kt(v.question)} <small>Asks you to ${kt(v.level)}: needs ${kt(Rn[v.min_res])} imagery, ${kt(e.meta.res_tiers[v.min_res]||"")}.</small></p>
      ${p?'<p class="wf-notice">You are in replay. Return to the latest time to file a report.</p>':""}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(Eh).map(([C,k])=>`<label title="${kt(k.help)}${C==="ESCALATE"&&!M.ok?" "+kt(M.why):""}"><input type="radio" name="action" value="${C}" ${d.action===C?"checked":""} ${C==="ESCALATE"&&!M.ok?"disabled":""}><span>${kt(k.label)}</span></label>`).join("")}</div>
          <small>${d.action?kt(Eh[d.action].help):"Report, report with caveats, withhold, or ask for the deadline to move."}${d.action==="ESCALATE"&&M.ok?` ${M.left} of ${e.meta.escalations} escalations left.`:""}</small></fieldset>
        <fieldset ${I?"":"hidden"}><legend>1 \xB7 Imagery and sources</legend>
          ${w.length?`<div class="desk-sources">${w.map(C=>`<label class="${C.finding?"":"raw"}"><input type="checkbox" name="cite" value="${kt(C.id)}" ${d.cites.includes(C.id)?"checked":""}>
            <img alt="" data-thumb="${kt(C.id)}"><span><b>${kt(yu(e,C,f))}</b><small>${C.finding?kt(wu(C)):"Not yet exploited."}</small></span>
            <button type="button" data-open="${kt(C.id)}">${C.finding?"Review":"Exploit"}</button></label>`).join("")}</div>`:'<p class="wf-empty">No imagery is held on this requirement.</p>'}
          ${m.pending.length?`<small>${m.pending.length} commercial order${m.pending.length>1?"s":""} not yet delivered (${m.pending.map(C=>Se(C.availableAt)).join(", ")}).</small>`:""}</fieldset>
        <fieldset ${I?"":"hidden"}><legend>2 \xB7 What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(Kr).map(([C,k])=>`<label><input type="radio" name="reading" value="${C}" ${d.reading===C?"checked":""}><span><b>${kt(k.label)}</b><small>${kt(k.summary)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${I?"":"hidden"}><legend>3 \xB7 Certainty and limitations</legend><div class="desk-choices">${Object.entries(Sh).map(([C,k])=>`<label title="${kt(k.means)}"><input type="radio" name="certainty" value="${C}" ${d.certainty===C?"checked":""}><span><b>${C[0]+C.slice(1).toLowerCase()}</b><small>${kt(k.icd)}</small></span></label>`).join("")}</div>
          <div class="desk-limits">${Object.entries(vu).map(([C,k])=>`<label><input type="checkbox" name="limit" value="${C}" ${d.limits.includes(C)?"checked":""}><span>${kt(k)}</span></label>`).join("")}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${kt(d.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${I?"":"hidden"}><legend>4 \xB7 Dissemination</legend><div class="desk-choices tall">${_.map(C=>`<label class="${C.up?"":"down"}"><input type="radio" name="channel" value="${C.id}" ${d.channel===C.id?"checked":""}><span><b>${kt(C.name)}</b>
            <small>${C.up?C.delay?`arrives ${Se(f+C.delay)}${f+C.delay>v.deadline?", after the LTIOV":""}`:"arrives at once":`DOWN until ${Se(C.until)}${C.cause?" \xB7 "+kt(C.cause):""}`} \xB7 ${kt(C.bearer)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${d.action?"":"hidden"}><legend>${I?"5 \xB7 Analyst comment":"Reason"} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${I?"Why you read it this way, and what would change your mind.":"Why this is the right call."}">${kt(d.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${g.length?`<details class="desk-filed"><summary>${g.length} filed on this requirement</summary>${g.map(C=>`<article><header><b>${kt(C.id)} \xB7 ${kt(C.type||C.action)}</b>
          <span>${Se(C.t)} \xB7 ${C.action==="WITHHOLD"?"withheld":C.action==="ESCALATE"?"LTIOV extension granted":C.delivery.status==="delivered"?C.delivery.at>f?"in transit, arrives "+Se(C.delivery.at):"delivered "+Se(C.delivery.at):"NOT DELIVERED: channel down"}</span></header><pre>${kt(C.text)}</pre></article>`).join("")}</details>`:""}
        <details class="desk-refs"><summary>What this form follows</summary>${u1.map(C=>`<p>${kt(C)}</p>`).join("")}</details></div></div>`;let y=n.querySelector("form"),E=n.querySelector(".desk-message"),A=n.querySelector(".desk-problems"),L=n.querySelector("[data-file]");function S(){let C=s.t,k=d.action?_u(e,t,d,C):["Choose what to do with this requirement."];E.textContent=d.action?Mh(e,t,d,C):"The message is composed here as you fill in the form.",A.innerHTML=k.map(N=>`<li>${kt(N)}</li>`).join(""),L.disabled=!!k.length||r(),L.textContent={DISSEMINATE:"File and send",QUALIFY:"File and send with caveats",WITHHOLD:"Record the decision to withhold",ESCALATE:"Send the request"}[d.action]||"File"}y.oninput=C=>{let{name:k,value:N,checked:O,type:U}=C.target;if(U==="checkbox"){let z=k==="cite"?"cites":"limits";d[z]=O?[...new Set([...d[z],N])]:d[z].filter(H=>H!==N)}else k&&(d[k]=N);if(k==="action"){h();return}S()};for(let C of n.querySelectorAll("[data-open]"))C.onclick=()=>o(C.dataset.open);for(let C of n.querySelectorAll("[data-thumb]"))Sl(e,C.dataset.thumb).then(k=>{k&&C.isConnected&&(C.src=k)});n.querySelector("[data-cancel]").onclick=l,L.onclick=()=>{let C=g1(e,t,d,s.t);if(!C.ok){S();return}Ah.get(t).delete(i),a(C)},S()}return h(),{refresh:h}}var eM=[{key:"accuracy",group:"Analytic tradecraft",name:"Accuracy of judgments",weight:15,standard:"ICD 203, standard 9",measures:"Each report's reading against what its cited imagery supports, and each exploitation worksheet against what its image shows."},{key:"uncertainty",group:"Analytic tradecraft",name:"Expression of uncertainty",weight:15,standard:"ICD 203, standard 2",measures:"Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery."},{key:"sourcing",group:"Analytic tradecraft",name:"Sourcing",weight:10,standard:"ICD 206",measures:"Every cited image bears on the question, and the best image held was cited."},{key:"distinction",group:"Analytic tradecraft",name:"Evidence distinguished from assumption",weight:10,standard:"ICD 203, standard 3",measures:"The limitations stated are the ones that apply to the cited imagery, no more and no fewer."},{key:"timeliness",group:"Analytic tradecraft",name:"Timeliness and relevance",weight:10,standard:"ICD 203",measures:"A report delivered to the consumer before the latest time the information is of value."},{key:"satisfaction",group:"Collection management",name:"Requirements satisfied by collection",weight:15,standard:"JP 2-01",measures:"Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline."},{key:"matching",group:"Collection management",name:"Asset matched to requirement",weight:10,standard:"ATP 2-01",measures:"Share of exposures taken with a sensor, geometry and sky that could show the activity."},{key:"strategy",group:"Collection management",name:"Collection strategy",weight:10,standard:"JP 2-0",measures:"Priority one requirements served first, and answers corroborated by a second source or sensor."},{key:"preservation",group:"Collection management",name:"Preservation of collection capability",weight:5,standard:"JP 2-01",measures:"Aircraft still available at the end of the watch."}],tM={STRONG:["DISSEMINATE","QUALIFY"],MODERATE:["QUALIFY"],WEAK:["QUALIFY","WITHHOLD"],NONE:["WITHHOLD"]},v1=["POSSIBLE","PROBABLE","CONFIRMED"],nM=n=>n.priority===1?2:1;function Mu(n,e){let t=e.map(o=>({shot:o,support:rr(n,o)})).filter(o=>o.support.level!=="none");if(!t.length)return{state:"NONE",best:null,level:"none",readings:[],certainty:null,rated:t};let i=t.reduce((o,l)=>It(l.support.level)>It(o.support.level)?l:o),s=t.filter(o=>It(o.support.level)>=It("identify")&&!o.support.deceived),r=i.support.certainty;return r==="PROBABLE"&&new Set(s.map(o=>Bt(o.shot.mode)?"radar":o.shot.mode)).size>=2&&(r="CONFIRMED"),{state:s.length?i.support.meets||r==="CONFIRMED"?"STRONG":"MODERATE":"WEAK",best:i,level:i.support.level,readings:s.length?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:r,rated:t,deceived:t.some(o=>o.support.deceived)}}function iM(n,e,t,i,s){let r=e.log.shots.filter(P=>(i.cites||[]).includes(P.id)),a=Mu(t,r),o=Mu(t,s),l=[];if(i.action==="WITHHOLD"){let P=o.state==="NONE"||o.state==="WEAK";return P?l.push(o.state==="NONE"?"No usable imagery was held: withholding was the honest call.":"Only weak imagery was held: withholding was defensible."):l.push("Avoidable silence: imagery that identified the activity was held and a report was withheld."),{report:i,ev:o,accuracy:P?1:o.state==="MODERATE"?.5:0,uncertainty:P?1:0,sourcing:1,distinction:1,notes:l}}let c=It(a.level)>=It("identify")&&a.readings.includes(t.reading),d;a.state==="NONE"?(d=0,l.push("The cited imagery shows nothing usable; the report rests on no evidence.")):c?(d=i.reading===t.reading?1:i.reading==="CONSISTENT"?.5:0,d===.5&&l.push("Under-read: the cited imagery identified what was there."),d||l.push("Misread: the cited imagery showed something else.")):(d=i.reading==="CONSISTENT"?1:i.reading===t.reading?.25:0,d===.25&&l.push("Right, but the cited imagery could not show it: a guess the evidence did not support."),d||l.push("The cited imagery could only show activity consistent with the question."));let h=r.filter(P=>P.finding).map(P=>_h(t,rr(t,P),P.finding).rate),f=h.length?h.reduce((P,y)=>P+y,0)/h.length:0,p=a.certainty?v1.indexOf(a.certainty):-1,m=v1.indexOf(i.certainty),v=p<0?0:m===p?1:m<p?.6:0;m>p&&l.push(`Overstated: reported ${i.certainty} on imagery that supports ${a.certainty||"nothing"}.`),p>=0&&m<p&&l.push(`Understated: the imagery supported ${a.certainty}.`);let g=tM[a.state].includes(i.action)?1:a.state==="STRONG"?.5:0;g||l.push(`${i.action==="DISSEMINATE"?"Reported without caveat":"Reported"} on ${a.state.toLowerCase()} evidence.`);let u=r.length?a.rated.length/r.length:0,x=o.best&&!r.includes(o.best.shot)&&It(o.level)>It(a.level);x&&l.push(`A sharper image was held and not cited (${o.best.shot.id}).`),u<1&&r.length&&l.push("An image was cited that shows nothing of the activity.");let b=m1(t,r,i.t),w=new Set(i.limits||[]);a.deceived&&!w.has("ccd")&&l.push("Camouflage, concealment and deception was over the target and was not called out.");let _=new Set([...b,...w]),M=[...b].filter(P=>w.has(P)).length,I=_.size?M/_.size:1;return{report:i,ev:a,accuracy:.7*d+.3*f,uncertainty:.5*v+.5*g,sourcing:u*(x?.7:1),distinction:I,notes:l}}function b1(n,e,t){let i=e.sim,s=hs(i,t),r=[];for(let y of s){let E=t>=y.deadline,A=Hi(e,t,y.id).filter(O=>hi(O,t)),L=A.filter(O=>O.availableAt<=y.deadline),S=fs(e,t,y.id).filter(O=>O.action!=="ESCALATE"),C=S[0],k=Mu(y,L),N={pir:y,closed:E,shots:A,reports:S,latest:C,state:k,weight:nM(y),counted:!!C||E,satisfied:k.state==="STRONG"?1:k.state==="MODERATE"?.5:0};if(C){let O=S.map(z=>iM(n,e,y,z,Hi(e,z.t,y.id).filter(H=>hi(H,z.t))));N.review=O[0],N.versions=O;let U=C.action==="WITHHOLD"?C.t<=y.deadline:C.delivery.status==="delivered"&&C.delivery.at<=y.deadline;N.timeliness=U?1:0,N.delivery=C.action==="WITHHOLD"?"Withheld":C.delivery.status!=="delivered"?"Not delivered: channel down":C.delivery.at>y.deadline?"Delivered after the LTIOV":"Delivered on time"}else E&&(N.review={accuracy:0,uncertainty:0,sourcing:0,distinction:0,notes:["No report was filed before the latest time of value."]},N.timeliness=0,N.delivery="No report");r.push(N)}let a=r.filter(y=>y.counted),o=a.reduce((y,E)=>y+E.weight,0)||1,l=y=>a.reduce((E,A)=>E+A.weight*y(A),0)/o,c=Hi(e,t),d=c.map(y=>{let E=i.pirs.find(A=>A.id===y.pir);return E?rr(E,y):{level:"none"}}),h=c.length?d.reduce((y,E)=>y+(It(E.level)>=It("identify")?1:E.level==="detect"?.5:0),0)/c.length:0,f=y=>{let E=a.filter(A=>A.pir.priority===y);return E.length?E.reduce((A,L)=>A+L.satisfied,0)/E.length:null},p=f(1),m=f(2),v=p!=null&&m!=null&&m>p+.01,g=a.filter(y=>y.latest&&y.latest.action!=="WITHHOLD"),u=g.length?g.filter(y=>new Set(y.shots.map(E=>E.asset)).size>=2).length/g.length:0,x=n.assets.filter(Ht).map(y=>sn(i,y.id,t)),b=x.filter(y=>y.lost).length,w=x.filter(y=>!y.lost&&(y.damaged||y.phase==="repair")).length,_={accuracy:[l(y=>y.review.accuracy),`${a.filter(y=>y.review.accuracy>=.85).length} of ${a.length} requirements read as the imagery supported`],uncertainty:[l(y=>y.review.uncertainty),"Certainty and action against the strength of the cited imagery"],sourcing:[l(y=>y.review.sourcing),"Cited imagery that bears on the question"],distinction:[l(y=>y.review.distinction),"Limitations stated against limitations that applied"],timeliness:[l(y=>y.timeliness),`${a.filter(y=>y.timeliness).length} of ${a.length} answered before the LTIOV`],satisfaction:[l(y=>y.satisfied),`${a.filter(y=>y.satisfied===1).length} of ${a.length} requirements held imagery sharp enough to answer`],matching:[h,c.length?`${d.filter(y=>It(y.level)>=It("identify")).length} of ${c.length} exposures identified the activity`:"No imagery taken"],strategy:[a.length?.5*(v?0:1)+.5*u:0,(v?"A priority two requirement was served better than priority one. ":"Priority one served first. ")+`${Math.round(u*100)}% of answers had a second source`],preservation:[c.length||b||w?Math.max(0,1-(b+.5*w)/x.length):0,`${b} lost, ${w} mission-killed of ${x.length} aircraft`]},M=eM.map(y=>({...y,rate:_[y.key][0],points:Math.round(_[y.key][0]*y.weight*10)/10,detail:_[y.key][1]})),I=y=>Math.round(M.filter(E=>!y||E.group===y).reduce((E,A)=>E+A.points,0)*10)/10,P=Math.round(I());return{score:P,band:P>=85?"Highly defensible":P>=70?"Defensible":P>=50?"Partly defensible":"Needs work",tradecraft:I("Analytic tradecraft"),collection:I("Collection management"),components:M,requirements:r,pending:s.length-a.length,aircraft:{lost:b,damaged:w,total:x.length}}}function y1(n){return{reading:n.reading,variant:n.variant,truth:n.truth,label:n.truth_label||(n.variant==="true"?"As the requirement feared":""),finding:n.finding,twist:n.variant!=="true"}}var ht=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),sM={STRONG:"Strong: identified at the level asked",MODERATE:"Moderate: identified, below the level asked",WEAK:"Weak: detected, not identified",NONE:"None"};function rM(n,e,t){let i=hs(e.sim,t).map(s=>Vi(n,e,s.id,t));return`<section class="ob-standing"><h3>Requirements at ${Se(t)}</h3><table><thead><tr><th>Requirement</th><th>LTIOV</th><th>Imagery held</th><th>Report</th></tr></thead><tbody>${i.map(s=>`<tr><td><b>${ht(s.pir.id)}</b> P${s.pir.priority} \xB7 ${ht(s.pir.title)}</td><td>${Se(s.pir.deadline)}</td><td>${s.held.length}${s.pending.length?" (+"+s.pending.length+" on order)":""}</td>
      <td>${ht(s.status)}${s.latest?" \xB7 "+ht(s.latest.id):""}</td></tr>`).join("")}</tbody></table>
    <p class="wf-explainer">The score, the ground truth and Red's decisions are revealed when the watch closes at ${Se(n.duration)}. The simulation's rating of each image is not shown during play.</p></section>`}function Su(n,e,t){if(!(t>=n.duration))return rM(n,e,t);let s=b1(n,e,t),r=e.sim,a=[...new Set(s.components.map(f=>f.group))],o=`<section class="ob-score"><div class="ob-total"><strong>${s.score}</strong><span>/ 100</span><b>${ht(s.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${s.tradecraft} / 60</b></span><span>Collection management <b>${s.collection} / 40</b></span></div>
    ${a.map(f=>`<table><caption>${ht(f)}</caption><tbody>${s.components.filter(p=>p.group===f).map(p=>`<tr><td><b>${ht(p.name)}</b><small>${ht(p.standard)} \xB7 ${ht(p.measures)}</small></td><td><i style="--rate:${Math.round(p.rate*100)}%"></i></td><td>${p.points} / ${p.weight}</td><td>${ht(p.detail)}</td></tr>`).join("")}</tbody></table>`).join("")}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`,l=s.requirements.map(f=>{let p=y1(f.pir),m=f.latest,v=f.shots.map(x=>{let b=rr(f.pir,x),w=ls(n,x.asset),_=x.finding?_h(f.pir,b,x.finding):null;return`<tr><td>${ht(x.id)}</td><td>${ht(w?.name||x.asset)} \xB7 ${ht(x.mode)}</td><td>${Se(x.t)}</td><td>${x.gsd.toFixed(2)} m \xB7 ${ht(Rn[Jn(x.gsd)])}</td>
        <td><b>${ht(b.level)}</b>${b.why?" \xB7 "+ht(b.why):""}${x.fx?.ccd?" \xB7 CCD":""}${x.fx?.dazzle?" \xB7 dazzled":""}${x.fx?.jam?" \xB7 jammed":""}</td>
        <td>${_?Math.round(_.rate*100)+"% of worksheet":"not exploited"}</td></tr>`}).join(""),u=f.shots.map(x=>rr(f.pir,x)).sort((x,b)=>["none","detect","identify","classify","target"].indexOf(b.level)-["none","detect","identify","classify","target"].indexOf(x.level))[0]?xu(f.pir,{level:"target",deceived:!1}):[];return`<article class="ob-req ${p.twist?"twist":""}"><header><span class="wf-priority p${f.pir.priority}">P${f.pir.priority}</span><b>${ht(f.pir.id)}</b><span>${ht(f.pir.title)}</span><time>LTIOV ${Se(f.pir.deadline)}</time></header>
      <h4>${ht(f.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${p.twist?" \xB7 NOT WHAT THE QUESTION ASSUMED":""}</small><p>${ht(p.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${ht(p.finding)}</p>
        <p class="ob-key">${u.map(x=>`<span>${ht(x.prompt)}: <b>${ht(x.answer)}</b></span>`).join("")}</p></div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${m?(m.action==="WITHHOLD"?"Withheld.":`<b>${ht(Kr[m.reading]?.label)}</b>, ${ht(m.certainty?.toLowerCase())}. `)+ht(f.delivery)+".":"No report filed."}
        ${m&&m.action!=="WITHHOLD"?m.reading===f.pir.reading?' <i class="ok">Matches the ground truth.</i>':' <i class="miss">The ground truth was: '+ht(Kr[f.pir.reading].label)+".</i>":""}</p>
        <p>Imagery held by the deadline: <b>${ht(sM[f.state.state])}</b>.</p>
        ${(f.review?.notes||[]).length?`<ul>${f.review.notes.map(x=>`<li>${ht(x)}</li>`).join("")}</ul>`:""}</div>
      ${v?`<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${v}</tbody></table>`:'<p class="wf-empty">No imagery was collected.</p>'}
    </article>`}).join(""),c=`<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${ht(n.doctrine.commander.role)}. ${ht(n.doctrine.commander.objective)}</p>
    ${r.red.map(f=>`<article><header><b>Period ${f.period+1} \xB7 ${Se(f.t)}</b><span>${ht(f.estimate.stageName)}</span></header><p>${ht(f.estimate.intent)}</p>
      ${f.estimate.lines.length?`<p class="ob-est">${f.estimate.lines.map(ht).join(" ")}</p>`:""}
      <ul>${f.moves.map(p=>`<li><b>${ht(p.label)}</b> \xB7 ${ht(String(p.target))}<small>${ht(p.rationale)}</small><i>${ht(p.effect)}</i></li>`).join("")||"<li>No move.</li>"}</ul></article>`).join("")}
    <p class="wf-explainer">Red reads only what it could observe: public orbits, its own forces, the aircraft its radars detected, and the channels reports moved on. Doctrine sources: ${n.doctrine.sources.map(ht).join("; ")}.</p></section>`,d=r.events.filter(f=>["aircraft_lost","aircraft_damaged","turned_away"].includes(f.kind)),h=d.length?`<section class="ob-air"><h3>Aircraft</h3><ul>${d.map(f=>`<li><time>${Se(f.t)}</time> <b>${ht(f.title)}</b> ${ht(f.detail)}${f.risk?`<small>${ht(f.risk.why)}</small>`:""}</li>`).join("")}</ul></section>`:"";return o+`<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${l}</section>`+h+c}function w1(n,e,t){let i=fs(e,t).reverse().map(a=>`<article><h4>${ht(a.id)} \xB7 ${ht(a.pir)} \xB7 ${Se(a.t)}</h4><pre>${ht(a.text)}</pre></article>`).join(""),s=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Watchfloor outbrief \xB7 seed ${n.seed}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor \xB7 Operation CORAL SENTRY \xB7 outbrief</h1>
    <p>${ht(n.meta.classification)} \xB7 seed ${n.seed} \xB7 ${ht(n.meta.load)} load \xB7 weather: ${ht(n.meta.weather_pattern)} \xB7 through ${Se(t)} \xB7 all imagery computer-generated</p>
    ${Su(n,e,t)}<h3>Reports as filed</h3>${i||"<p>None.</p>"}</html>`,r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"text/html"})),r.download=`Watchfloor-outbrief-seed${n.seed}.html`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),5e3)}var _n=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),_1=["detect","identify","classify","target"];function M1(n,e,t){if(Bt(e))return!(e==="ISAR"?n.isar_identifies:n.sar_identifies||n.level==="identify")||Zn(t)<Zn("medium")?{tone:"grey",text:"Radar: detects; cannot say what it is here"}:n.level==="identify"?{tone:"green",text:"Radar: can identify (probable at best)"}:{tone:"yellow",text:`Radar: identifies only; this asks you to ${n.level}`};let i=_1[Zn(t)],s=e==="IR"?_1[Math.max(0,Zn(t)-(Zn(t)>1?1:0))]:i;return It(s)>=It(n.level)?{tone:"green",text:`${Rn[t]}: sharp enough to ${n.level}`}:It(s)>=It("identify")?{tone:"yellow",text:`${Rn[t]}: can ${s}, not ${n.level}`}:{tone:"red",text:`${Rn[t]}: too coarse to say what is there`}}function Rh(n,e,t,i,s=6){return Xd(n,t,i,n.duration).slice(0,14).map(r=>{let a=n.satellites.find(d=>d.id===r.sat),o=zi(n,e.sim,a,Math.max(i,r.start)),l=Bt(r.mode)?null:Wr($r(n.weather,t.lat,t.lon,r.tca/3600),r.maxElevation,n.weather.cloud_aspect),c=jp(n,{satOutages:[]},a,t,r).risk;return{pass:r,sat:a,status:o,cloud:l,risk:c,late:r.start>=t.deadline,fit:M1(t,r.mode,r.tier)}}).slice(0,s)}function Eu(n,e,t,i,s){let r=Ai(n,i),a=n.sectors[t.sector],o=n.assets.filter(Ht).filter(d=>!s||d.id===s).map(d=>{let h=sn(e.sim,d.id,i),f=uh(n,e.sim,d,t,i),p=h.pir===t.id&&["transit","station","hold"].includes(h.phase);return`<article class="tk-asset"><header><b>${_n(d.name)}</b><span>${_n(d.roster.type)}</span>
      <em>${h.lost?"Lost":p?h.phase==="station"?"On station here":h.phase==="hold"?"Turned away, holding":"En route here":_n({parked:"Parked \xB7 "+d.home.name,turnaround:"Turning round until "+Se(h.readyAt),repair:"In repair until "+Se(h.readyAt),holding:"Holding \xB7 Philippine Sea",transit:"En route \xB7 "+(h.pir||""),station:"On station \xB7 "+(h.pir||""),hold:"Turned away \xB7 "+(h.pir||""),rtb:"Returning to base"}[h.phase]||"")}</em></header>
      ${f.map(m=>{let v=m.look,g=v.ok?M1(t,v.mode,v.tier):{tone:"red",text:"No look from this station"},u=p&&h.profile===m.profile;return`<div class="tk-option ${g.tone}"><div><strong>${_n(m.label)}</strong>
          <span>${Math.round(m.distanceKm)} km \xB7 on station <b>${Se(m.eta)}</b>${m.late?' \xB7 <i class="late">after the LTIOV</i>':""}</span>
          <span>${v.ok?`${_n(Cs[v.mode])}, GSD ${v.gsd.toFixed(2)} m \xB7 ${_n(g.text)}`:_n(g.text)}</span>
          ${m.cloud?`<span>CFLOS on arrival ${Wt(m.cloud.first)} at ${Math.round(v.elevation)}\xB0 elevation; ${Wt(m.cloud.fourHours)} for at least one clear look in four hours</span>`:v.ok?"<span>Radar: cloud and darkness are not a factor</span>":""}
          ${m.severe?'<span class="late">Severe convection over the station on arrival</span>':""}
          <span class="tk-risk">Engagement risk <b>${Wt(m.risk.ingress)}</b> on arrival, <b>${Wt(m.risk.p)}</b> over a six-hour orbit${m.risk.p?`; if hit, ${Wt(m.risk.killShare)} shot down`:""}</span>
          <small>${_n(m.risk.why)}${m.risk.warned?"; the defences were forewarned by UAS reconnaissance of "+_n(d.home.name):""}${m.risk.alerts?`; alert state raised by ${m.risk.alerts} earlier detection(s)`:""}</small>
          ${m.denied?`<span class="late">OPFOR has closed the airspace over ${_n(a.name)} until ${Se(e.sim.periods[r].end)}: the aircraft will be turned away</span>`:""}</div>
          <button type="button" data-task="${_n(d.id)}" data-profile="${_n(m.profile)}" ${m.blocked||u?"disabled":""}>${u?"Tasked":m.blocked?_n(m.blocked):h.airborne?"Retask":"Launch"}</button></div>`}).join("")}
      ${h.airborne&&!h.damaged&&h.phase!=="rtb"?`<button type="button" class="tk-rtb" data-rtb="${_n(d.id)}">Return ${_n(d.name)} to base</button>`:""}</article>`}).join(""),c=`<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>Sharpness</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${Rh(n,e,t,i,8).map(d=>`<tr class="${d.late?"late":""} ${d.fit.tone}"><td><b>${_n(d.sat.name)}</b><small>${d.pass.mode}${d.sat.national?" \xB7 national":" \xB7 commercial order"}</small></td>
      <td>${Se(d.pass.start)}<small>${Math.round(d.pass.end-d.pass.start)} s${d.late?" \xB7 after LTIOV":""}</small></td><td>${Math.round(d.pass.maxElevation)}\xB0</td>
      <td>${d.pass.gsd.toFixed(2)} m<small>${_n(d.fit.text)}</small></td>
      <td>${d.pass.dark?"night":d.cloud==null?"n/a":Wt(d.cloud)}</td>
      <td>${d.status.down?_n(d.status.why):d.risk?.p?`${d.pass.mode==="EO"?"laser":"jammer"} ${Wt(d.risk.p)}<small>${_n(d.risk.parts[0].name)}</small>`:"\u2014"}</td></tr>`).join("")||'<tr><td colspan="6">No further satellite access today.</td></tr>'}</tbody></table>`;return{aircraft:o,sats:c}}var Ih=window.CA=window.CA||{};Ih.views=Ih.views||{};var S1={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',image:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',alert:'<path d="M12 3 2 20h20zM12 10v5M12 17.5v.5"/>',report:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>'};function Nt(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${S1[n]||S1.target}</svg>`}var Ee=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function at(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function Mt(n,e,t,i=""){let s=at("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var Iu=(n,e=20)=>Ht(n)?nr(n,e):Nt("satellite",e),Qr=n=>(n.roster?.type||n.type||"").split(" (")[0],T=null;function aM(n,e,t){let i=!!T?.pendingReset;!T||T.root!==n||T.payload.id!==e.id||i?(T&&O1(),i&&Jp(e).reset(),T={root:n,payload:e,api:t,game:Jp(e),sound:gg(),clock:H0(e.duration),selected:null,tab:"requirements",view:"theatre",options:{coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,threats:!0,counterspace:!0,cinematic:!1,quality:"high"},hold:{passes:"all",events:!0},raf:0,lastUI:0,lastPanel:0,briefing:!e.meta?.briefed,modal:null,lastCheckpoint:performance.now(),highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),alert:null,raised:new Set},T.clock.seek(e.meta?.playback_time||0),T.clock.setRate(T.briefing?120:e.meta?.playback_rate||120),n.replaceChildren(),oM(),Tl(),T.world=Lg(T.stage,T.display,{onSelect:Au,onSite:s=>ea(s),onCameraEarthChange:()=>T?.camera?.update(performance.now(),!0),onStatus:s=>{T&&(T.status.textContent=s)}}),T.briefing&&F1(!0),T.keyHandler=vM,window.addEventListener("keydown",T.keyHandler),T.saveOnExit=()=>{T&&!T.firstBriefing&&xn()},window.addEventListener("pagehide",T.saveOnExit),T.visibilityHandler=()=>{document.hidden&&T?.saveOnExit()},document.addEventListener("visibilitychange",T.visibilityHandler),T.briefing||(T.raf=requestAnimationFrame(Nu))):(T.payload=e,T.api=t,T.game.world=e,T.highWater=Math.max(T.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),T.displayRevision=-1,Tl(),e.meta?.command_error&&pn(e.meta.command_error,!0),ku(!0)),t.setHeight(920),Ih.test={view:"continuous",game:()=>T.game,world:()=>T.payload,state:()=>({t:T.clock.t,playing:T.clock.playing,rate:T.clock.rate,view:T.view,selected:T.selected,briefing:T.briefing,tab:T.tab,alert:T.alert?.title||null,camera:!!T.camera,exploit:!!T.exploit,shots:T.game.log.shots.length,reports:T.game.log.reports.length,...T.world.diagnostics()}),seek:s=>{T.clock.seek(s),T.highWater=Math.max(T.highWater,T.clock.t),fn(!0)},play:()=>T.clock.play(),pause:()=>T.clock.pause(),setRate:s=>T.clock.setRate(s),setView:kh,select:Au,skip:Ru,tab:Ka,hold:s=>Object.assign(T.hold,s),openCamera:ta,openRequirement:ea,openReport:eo,openExploit:Qa,showOutbrief:Lu,showSites:Du}}function Tl(){if(T.displayRevision===T.game.revision)return;T.displayRevision=T.game.revision;let n=T.game.sim;T.display={...T.payload,pirs:[],collections:[],assets:T.payload.assets.map(e=>{let t=n.aircraft.get(e.id);return t?{...e,route:t.route,lostAt:t.lostAt,groundAt:i=>!sn(n,e.id,i).airborne,profileAt:i=>sn(n,e.id,i).profile}:e})},T.world?.setPayload(T.display),T.cues=null,T.sitesKey=null}var Ft=()=>T.payload,St=()=>T.game.sim,Fs=()=>vp(T.clock.t,T.highWater),ur=n=>ls(T.payload,n),Ph=n=>hs(St(),n).filter(e=>n<e.deadline);function oM(){let n=T.shell=at("main","wf-shell");T.root.append(n);let e=at("header","wf-header",`<div class="wf-brand">${Nt("orbital",28)}<div><strong>WATCHFLOOR<span> / ISR</span></strong><small>OPERATION CORAL SENTRY</small></div></div>
    <nav class="wf-topnav" aria-label="Watch"><span class="active"><i></i> ON WATCH</span></nav>
    <div class="wf-header-right"><span class="wf-signal">${Nt("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e);let t=e.querySelector("nav"),i=Mt("Toggle ambient audio","SOUND OFF",async()=>{try{await T.sound.enable(!T.audioOn),T.audioOn=!T.audioOn,i.textContent=T.audioOn?"SOUND ON":"SOUND OFF"}catch{pn("Audio is unavailable in this browser.",!0)}});t.append(Mt("Mission brief","MISSION BRIEF",()=>F1()),Mt("Outbrief and score","OUTBRIEF",Lu),Mt("Data and sources","DATA & SOURCES",T1),i);let s=T.space=at("div","wf-space");n.append(s),T.stage=at("div","wf-stage"),s.append(T.stage),T.status=at("div","wf-render-status","Loading Earth imagery\u2026"),s.append(T.status),T.overview=at("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> <span data-period></span></div><h1>South China Sea</h1><p data-metoc></p>'),s.append(T.overview),T.alertBox=at("aside","wf-alert"),T.alertBox.hidden=!0,T.alertBox.setAttribute("role","status"),s.append(T.alertBox);let r=at("div","wf-dock");s.append(r);let a=Mt("Requirements",Nt("list")+"<span>Requirements</span><b data-count></b>",()=>Tu("requirements")),o=Mt("Collection",Nt("satellite")+"<span>Collection</span>",()=>Tu("collection")),l=Mt("Imagery library",Nt("image")+"<span>Imagery</span><b data-count></b>",()=>Tu("imagery"));T.pirCount=a.querySelector("b"),T.imageCount=l.querySelector("b"),r.append(a,o,l);let c=at("div","wf-view-rail");s.append(c),T.viewButtons={};for(let[_,M]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let I=Mt(`${M} view`,`${Nt(_,20)}<span>${M}</span>`,()=>kh(_),"wf-view"+(_===T.view?" active":""));c.append(I),T.viewButtons[_]=I}let d=at("div","wf-world-tools");s.append(d),d.append(Mt("Task an aircraft",Nt("arrow",17)+"<span>TASK AIRCRAFT</span>",()=>pr(),"wf-tool wf-dispatch-open"),Mt("Operate a sensor",Nt("eye")+"<span>SENSORS</span>",()=>N1(),"wf-tool wf-camera-open"),Mt("Blue hangar",nr({},22)+"<span>HANGAR</span>",mM,"wf-tool"),Mt("OPFOR sites",Nt("target")+"<span>OPFOR SITES</span>",()=>Du(),"wf-tool"));let h=Mt("Director camera",Nt("eye")+"<span>DIRECTOR</span>",()=>kh("director"),"wf-tool");d.append(h),T.viewButtons.director=h,d.append(Mt("Map layers and holds",`${Nt("layers")}<span>LAYERS</span>`,gM,"wf-tool")),R0(d,async()=>{let _=T;try{_.world.update(_.clock.t,A1());let{width:M,height:I}=await _.world.saveStill();T===_&&pn(`PNG download started \xB7 ${M} \xD7 ${I}`)}catch(M){console.error("Cannot save this view",M),T===_&&pn("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(Mt("Hide map controls",Nt("expand"),()=>{T.options.cinematic=!T.options.cinematic,n.classList.toggle("cinematic",T.options.cinematic)},"wf-tool")),T.selection=at("div","wf-selected hidden"),s.append(T.selection);let f=T.panel=at("aside","wf-panel");s.append(f),f.inert=!0;let p=at("div","wf-panel-tabs");f.append(p),T.tabButtons={};for(let[_,M]of[["requirements","PIRs"],["collection","Collect"],["imagery","Imagery"],["threat","Threat"],["log","Log"]]){let I=Mt(M,M,()=>Ka(_),_===T.tab?"active":"");p.append(I),T.tabButtons[_]=I}T.panelBody=at("div","wf-panel-body"),f.append(T.panelBody),T.panelBody.addEventListener("click",dM);let m=at("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${Nt("info",16)}</button>`);f.append(m),m.querySelector("[data-dismiss]").onclick=fi,m.lastElementChild.onclick=T1,T.feed=at("div","wf-live-feed"),s.append(T.feed),s.append(at("div","wf-map-legend",'<span><i class="blue"></i>COLLECTOR</span><span><i class="neutral"></i>TARGET</span><span><i class="red"></i>OPFOR AIR DEFENCE</span><span><i class="laser"></i>LASER</span><span><i class="jam"></i>JAMMER</span>'));let v=at("section","wf-timeline");n.append(v);let g=at("div","wf-timeline-top",`<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div>
    <div class="wf-time-mode"><b data-mode>PAUSED</b><span></span></div>`);v.append(g),T.clockEl=g.querySelector("[data-clock]"),T.dateEl=g.querySelector("[data-date]"),T.modeEl=g.querySelector("[data-mode]"),T.latestButton=Mt("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{$d(T.clock,T.highWater),fn(!0),xn(),T.playButton.focus({preventScroll:!0})},"wf-latest"),T.clockEl.before(T.latestButton);let u=g.querySelector(".wf-transport");u.append(Mt("Rewind",Nt("back"),()=>{T.clock.setRate(-Math.abs(T.clock.rate)),T.clock.play(),fn(!0),xn()},"wf-rewind")),T.playButton=Mt("Play",Nt("play",23),Cu,"wf-play"),u.append(T.playButton),u.append(Mt("Play forward",Nt("forward"),()=>{T.clock.setRate(Math.abs(T.clock.rate)),T.clock.play(),fn(!0),xn()})),u.append(Mt("Run the clock to the next event that needs you","NEXT EVENT "+Nt("arrow",15),xM,"wf-next-hold"));let x=at("div","wf-rates");u.append(x),T.rateButtons=[];for(let _ of Vd){let M=Mt(`${_} times speed`,`${_}\xD7`,()=>{T.clock.setRate(_*(T.clock.rate<0?-1:1)),fn(!0),xn()});x.append(M),T.rateButtons.push([_,M])}let b=at("div","wf-scrub-wrap");v.append(b),T.periodBands=at("div","wf-period-bands"),b.append(T.periodBands),T.eventTicks=at("div","wf-event-ticks"),b.append(T.eventTicks),T.scrub=at("input","wf-scrub"),Object.assign(T.scrub,{type:"range",min:0,max:Ft().duration||86400,step:1,value:0}),T.scrub.setAttribute("aria-label","Scrub exercise time"),b.append(T.scrub),T.scrub.addEventListener("change",xn),T.scrub.addEventListener("input",()=>{T.clock.seek(Math.min(+T.scrub.value,T.highWater)),fn(!0)});let w=at("div","wf-ruler");for(let _=0;_<=24;_+=3)w.append(Mt(`Review ${_}:00`,`${String(_).padStart(2,"0")}:00`,()=>{T.clock.seek(Math.min(_*3600,T.highWater)),fn(!0),xn()}));v.append(w),n.append(at("footer","wf-footer","<span>SELECT A TARGET OR COLLECTOR <i>\xB7</i> SPACE TO PAUSE <i>\xB7</i> SCROLL TO ZOOM</span><span>REAL PLACES AND ORBITS  \xB7  INVENTED CRISIS  \xB7  COMPUTER-GENERATED IMAGERY</span>")),T.toast=at("div","wf-toast hidden"),T.toast.setAttribute("role","status"),n.append(T.toast),fn(!0)}function A1(){let n=T.clock.t,e=[Math.floor(n/60),T.game.revision,T.options.threats,T.options.counterspace,T.game.log.reports.length].join();if(e!==T.sitesKey){T.sitesKey=e;let t=Ft(),i=St().periods[Ai(t,n)],s=[];for(let a of hs(St(),n)){let o=Vi(t,T.game,a.id,n);if(n>=a.deadline&&o.status!=="open"||n>=a.deadline+3600)continue;let l=R1(a,n);s.push({id:a.id,kind:"target",lat:a.lat,lon:a.lon,label:`${a.id} \xB7 P${a.priority}`,alert:!!l.length,sub:l.length?l.map(c=>c.name).join(", ")+" in reach":n>=a.deadline?"LTIOV passed":o.status==="open"?"LTIOV "+Se(a.deadline).slice(3):o.status})}if(T.options.threats){for(let a of t.threats)s.push({id:a.id,kind:"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,label:a.short||a.name,sub:`${a.range_km} km`});if(n>=i.start+120)for(let a of i.systems)s.push({id:a.id,kind:a.kind==="fighters"?"patrol":"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,dashed:!0,label:a.name,sub:"until "+Se(a.until).slice(3),alert:!0});if(n>=i.start+300)for(let a of i.denied){let o=t.sectors[a];s.push({id:"closed-"+a,kind:"patrol",lat:o.lat+.35,lon:o.lon,label:"AIRSPACE CLOSED",sub:"until "+Se(i.end).slice(3),alert:!0})}}if(T.options.counterspace)for(let a of t.asat)s.push({id:a.id,kind:a.kind==="asat_laser"?"laser":"jammer",lat:a.lat,lon:a.lon,ringKm:a.ring_km,faint:!0,dashed:!0,label:a.short,sub:a.name.split(",")[1]?.split("(")[0].trim()||""});let r=t.comms.geo?.cell;r&&s.push({id:"cell",kind:"comms",lat:r.lat,lon:r.lon,label:"GEOINT CELL",sub:Yr(t,St(),n).filter(a=>!a.up).map(a=>a.name.split(" ")[0]+" down").join(" \xB7 ")}),T.sites=s}return{...T.options,sites:T.sites}}function R1(n,e){let t=[];for(let i of bp(Ft()))if(Vn(i))Is(Ft(),i,n).some(s=>e>=s.start&&e<=s.end)&&!zi(Ft(),St(),i,e).down&&t.push(i);else{let s=sn(St(),i.id,e);s.phase==="station"&&s.pir===n.id&&!s.damaged&&t.push(i)}return t}function C1(){if(T.cues&&T.cuesShots===T.game.log.shots.length)return T.cues;let n=Ft(),e=n.meta.period_seconds,t=[];for(let s of St().events)["on_station","aircraft_lost","aircraft_damaged","turned_away","sat_interrupted","comms_down","airspace_closed","threat","counter_recon","white_event","tip"].includes(s.kind)&&s.t>0&&t.push({t:s.t,kind:"event",event:s}),s.kind==="pir_issued"&&s.t>0&&t.push({t:s.t,kind:"pir",pir:s.pir,event:s});for(let s=1;s<n.meta.periods;s++)t.push({t:s*e,kind:"period",period:s});for(let s of St().pirs){for(let r of Xd(n,s,s.issued,n.duration))t.push({t:r.start,kind:"pass",pass:r,pir:s.id});for(let r of[{t:s.baseDeadline},...s.changes.map(a=>({t:a.deadline}))])r.t-3600>s.issued&&t.push({t:r.t-3600,kind:"ltiov",pir:s.id})}for(let s of T.game.log.shots)!s.bumped&&s.availableAt>s.t&&t.push({t:s.availableAt,kind:"delivery",shot:s.id,pir:s.pir});let i={pir:0,event:1,ltiov:2,pass:3,delivery:4,period:5};for(let s of t)s.key=[s.kind,s.t,s.pir||"",s.pass?.sat||"",s.event?s.event.kind+(s.event.asset||"")+s.event.title:"",s.shot||""].join(":");return T.cues=t.sort((s,r)=>s.t-r.t||i[s.kind]-i[r.kind]),T.cuesShots=T.game.log.shots.length,T.cues}function I1(n){let e=Ft(),t=n.t;if(n.kind==="pass"){if(T.hold.passes==="off")return!1;let i=Fn(St(),n.pir,t),s=e.satellites.find(r=>r.id===n.pass.sat);return!i||t>=i.deadline||T.hold.passes==="p1"&&i.priority!==1||n.pass.dark||zi(e,St(),s,t+1).down?!1:Vi(e,T.game,i.id,t).status==="open"}if(n.kind==="ltiov"){let i=Fn(St(),n.pir,t);return Math.abs(i.deadline-3600-t)<1&&Vi(e,T.game,i.id,t).status==="open"}return T.hold.events||n.kind==="pir"||n.kind==="period"}function lM(n){let e=Ft(),t=n.t;if(n.kind==="pass"){let r=e.satellites.find(o=>o.id===n.pass.sat),a=Fn(St(),n.pir,t);return{tone:"blue",title:`${r.name} in access \xB7 ${a.id}`,detail:`${n.pass.mode} pass over ${a.title}: ${Math.round(n.pass.end-n.pass.start)} s, peak elevation ${Math.round(n.pass.maxElevation)}\xB0 at ${Se(n.pass.tca).slice(3)}. The image is sharpest at the peak.`,until:n.pass.end,actions:[["Operate the sensor",()=>ta(r.id,a.id)]]}}if(n.kind==="pir")return{tone:"amber",title:n.event.title,detail:n.event.detail,actions:[["Open the requirement",()=>ea(n.pir)]]};if(n.kind==="period"){let r=vl(e,n.period);return{tone:"white",title:`Reporting period ${n.period+1} of ${e.meta.periods}`,detail:`${r.pattern}. New J2 and White Cell reporting is in the log.`,actions:[["Read the log",()=>Ka("log")]]}}if(n.kind==="ltiov"){let r=Fn(St(),n.pir,t);return{tone:"amber",title:`${r.id}: one hour to the LTIOV`,detail:`No report is filed on ${r.id}. ${r.question}`,actions:[["Report",()=>eo(r.id)],["Open the requirement",()=>ea(r.id)]]}}if(n.kind==="delivery")return{tone:"blue",title:`${n.shot} delivered`,detail:`The commercial order on ${n.pir} has arrived in the imagery library.`,actions:[["Exploit the image",()=>Qa(n.shot)]]};let i=n.event,s=[];return i.kind==="on_station"?s.push(["Operate the sensor",()=>ta(i.asset,i.pir)]):i.kind==="threat"||i.kind==="airspace_closed"||i.kind==="comms_down"||i.kind==="sat_interrupted"?s.push(["Threat picture",()=>Ka("threat")]):i.pir&&s.push(["Open the requirement",()=>ea(i.pir)]),{tone:i.severity==="critical"?"red":i.side==="blue"?"blue":i.severity==="major"?"amber":"white",title:i.title,detail:i.detail,actions:s}}function P1(n){let e=lM(n);T.raised.add(n.key),T.alert={...e,t:n.t,key:n.key},T.sound.airCue?.(e.tone==="red"?"cut":"pass"),(T.camera||T.exploit)&&pn(`${e.title}. The clock is paused.`),Pu()}function Pu(){let n=T.alert,e=T.alertBox;if(!n||n.until&&T.clock.t>n.until||T.clock.t<n.t-1){e.hidden=!0,T.alert=null,e.dataset.key="";return}if(e.hidden=!1,e.dataset.key!==n.key){e.dataset.key=n.key,e.dataset.tone=n.tone,e.innerHTML=`<div><small>${Se(n.t)} \xB7 CLOCK HELD</small><strong>${Ee(n.title)}</strong><p>${Ee(n.detail)}</p><em></em></div><div class="wf-alert-actions"></div>`;let t=e.lastChild;for(let[i,s]of n.actions)t.append(Mt(i,Ee(i)+Nt("arrow",14),()=>{Ch(),s()},"wf-primary"));t.append(Mt("Continue the watch","Continue",()=>{Ch(),T.clock.play(),fn(!0)}),Mt("Dismiss",Nt("close",14),Ch))}e.querySelector("small").textContent=`${Se(n.t)} \xB7 ${T.clock.playing?"CLOCK RUNNING":"CLOCK HELD"}`,e.querySelector("em").textContent=n.until?`Access closes in ${B0(Math.max(0,n.until-T.clock.t))}`:""}function Ch(){T.alert=null,Pu()}function fi(){T.space.classList.remove("board-open"),T.panel.inert=!0}function Tu(n){T.tab===n&&T.space.classList.contains("board-open")?fi():Ka(n)}function Ka(n){if(T.tabButtons[n]){T.panel.inert=!1,T.space.classList.add("board-open"),T.tab=n;for(let[e,t]of Object.entries(T.tabButtons))t.classList.toggle("active",e===n);ku(!0)}}function kh(n){if(T.viewButtons[n]){T.view=n,n!=="surface"&&(T.selected=null,T.world?.focus(null),Nh()),T.world?.setView(n);for(let[e,t]of Object.entries(T.viewButtons))t.classList.toggle("active",e===n)}}function Au(n){let e=ur(n);!e||T.camera||T.exploit||T.briefing||Ht(e)&&sn(St(),n,T.clock.t).lost||(T.selected=n,T.world?.focus(n,!1),T.cardId=null,Nh())}function Al(n,e){if(Vn(n)){let s=zi(Ft(),St(),n,e);if(s.down)return`${s.why} \xB7 until ${Se(s.until).slice(3)}`;let r=ja(Ft(),St(),n,e);if(r.length)return`In access \xB7 ${r.map(o=>o.pir.id).join(", ")}`;let a=cM(n,e);return a?`Next access ${a.pir.id} at ${Se(a.pass.start).slice(3)}`:"No further access to an open requirement"}let t=sn(St(),n.id,e),i=t.pir?" \xB7 "+t.pir:"";return t.lost?"Shot down":{parked:t.readyAt>e?`Not ready until ${Se(t.readyAt).slice(3)}`:`Ready \xB7 ${n.home.name}`,turnaround:`Turning round until ${Se(t.readyAt).slice(3)}`,repair:`In repair until ${Se(t.readyAt).slice(3)}`,transit:`En route${i}${t.eta?" \xB7 ETA "+Se(t.eta).slice(3):""}`,station:`On station${i} \xB7 ${t.profile==="close"?"close orbit":"stand-off"}`,hold:`Turned away${i} \xB7 holding`,holding:`Holding \xB7 ${n.holding?.name||"on patrol"}`,rtb:t.damaged?"Mission-killed \xB7 recovering":"Returning to base"}[t.phase]||""}function cM(n,e){let t=null;for(let i of Ph(e))for(let s of Is(Ft(),n,i))if(s.end>e&&s.start<i.deadline&&(!t||s.start<t.pass.start)){t={pass:s,pir:i};break}return t}function Nh(){let n=ur(T.selected),e=T.selection;if(!n){e.classList.add("hidden"),T.cardId=null;return}let t=T.clock.t;e.classList.remove("hidden"),T.cardId!==n.id&&(T.cardId=n.id,e.innerHTML=`<div class="wf-selection-icon blue">${Iu(n,36)}</div><div class="wf-track-name"><small></small><strong>${Ee(n.name)} \xB7 ${Ee(Qr(n))}</strong><span></span></div>`,e.append(Mt("Operate the sensor",Nt("eye",16)+" Sensor",()=>ta(n.id),"wf-snap")),Ht(n)&&e.append(Mt("Task this aircraft","Task",()=>pr(n.id),"wf-snap")),e.append(Mt("Clear selection",Nt("close",16),()=>{T.selected=null,T.world?.focus(null),Nh()}))),e.querySelector("small").textContent=Vn(n)?`${n.sensor} \xB7 ${n.national?"NATIONAL":"COMMERCIAL ORDER"} \xB7 AUTOMATIC ORBIT`:`${n.roster.class} \xB7 ${Object.values(n.profiles).map(i=>i.mode).join(" / ")}`,e.querySelector(".wf-track-name span").textContent=Al(n,t)}function k1(n){return n<=0?"LTIOV PASSED":n<3600?`${Math.ceil(n/60)} MIN LEFT`:`${(n/3600).toFixed(1)} H LEFT`}function E1(n,e){let t=n.pir,i=Ft(),s=e>=t.deadline,r=i.assets.filter(Ht).map(c=>[c,sn(St(),c.id,e)]).filter(([,c])=>c.pir===t.id&&["transit","station","hold"].includes(c.phase)).map(([c,d])=>`${c.name} ${d.phase==="station"?"on station":d.phase==="hold"?"turned away":"ETA "+Se(d.eta).slice(3)}`),a=s?[]:Rh(i,T.game,t,e,3).filter(c=>!c.late&&!c.status.down).slice(0,2).map(c=>`${c.sat.name} ${Se(c.pass.start).slice(3)} ${c.pass.mode}${c.pass.dark?" (night)":""}`),o=n.held.filter(c=>c.finding).length,l=[`Asks you to <b>${Ee(t.level)}</b> \xB7 needs ${Ee(Rn[t.min_res])} resolution`,`Imagery: <b>${n.held.length}</b> held${n.held.length?`, ${o} exploited`:""}${n.pending.length?` \xB7 ${n.pending.length} on order`:""}`,r.length?"Aircraft: "+r.map(Ee).join(", "):"",a.length?"Next access: "+a.map(Ee).join(" \xB7 "):""].filter(Boolean);return`<article class="wf-case ${s?"closed":""}" data-status="${Ee(n.status)}"><button class="wf-pir-card ${s?"expired":""}" data-pir="${Ee(t.id)}"><div><span class="wf-priority p${t.priority}">P${t.priority}</span><small>${Ee(t.id)} \xB7 ${Ee(t.sector_name)}</small>
    <time>${k1(t.deadline-e)}</time></div><h3>${Ee(t.title)}</h3><p>${Ee(t.question)}</p><span class="wf-pir-flights">${l.join("<br>")}</span>
    <footer><span class="wf-status ${Ee(n.status.replace(" ","-"))}">${Ee(n.status.toUpperCase())}${n.latest?" \xB7 "+Ee(n.latest.id):""}</span><span>LTIOV ${Se(t.deadline)} ${Nt("arrow",13)}</span></footer></button>
    <div class="wf-case-actions"><button data-pir="${Ee(t.id)}">Collect</button><button data-report="${Ee(t.id)}">${n.latest?"Supplement":"Report"}</button></div></article>`}function L1(n,e){let t=ur(n.asset),i=n.bumped?["bumped","Not collected: the vendor gave the pass to another customer"]:hi(n,e)?n.finding?["done","Exploited"]:["new","Not yet exploited"]:["pending",`On order \xB7 delivered ${Se(n.availableAt)}`];return`<button class="wf-shot ${i[0]}" data-shot="${Ee(n.id)}" ${i[0]==="bumped"||i[0]==="pending"?"disabled":""}><img alt="" data-thumb="${Ee(n.id)}"><span><b>${Ee(n.id)} \xB7 ${Ee(n.pir)}</b>
    <small>${Ee(t?.name||n.asset)} \xB7 ${Ee(n.mode)} \xB7 ${Se(n.t)}</small><small>GSD ${n.gsd.toFixed(2)} m \xB7 el ${Math.round(n.elevation)}\xB0${Bt(n.mode)?"":" \xB7 cloud "+Wt(n.cloud)}</small><em>${Ee(i[1])}</em></span></button>`}function ku(n=!1){if(!T.space.classList.contains("board-open"))return;let e=performance.now(),t=T.clock.t,i=Ft(),s=[T.tab,Math.floor(t/60),T.game.revision,T.game.log.shots.length,T.game.log.shots.filter(c=>c.finding).length,T.selected].join();if(!n&&(s===T.panelSignature||e-T.lastPanel<700)||!n&&T.panelBody.contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;T.panelSignature=s,T.lastPanel=e;let r=T.panelBody.scrollTop,a=new Set([...T.panelBody.querySelectorAll("details[open]")].map(c=>c.dataset.key)),o=hs(St(),t).map(c=>Vi(i,T.game,c.id,t)),l="";if(T.tab==="requirements"){let c=o.filter(f=>t<f.pir.deadline).sort((f,p)=>f.pir.deadline-p.pir.deadline||f.pir.priority-p.pir.priority),d=o.filter(f=>t>=f.pir.deadline),h=i.meta.escalations-T.game.log.escalations.filter(f=>f.t<=t).length;l=`<div class="wf-section-head"><div><small>PRIORITY INTELLIGENCE REQUIREMENTS</small><h2>The Commander's questions</h2></div><span class="wf-count">${c.length}</span></div>
      <p class="wf-panel-intro">Collect imagery of each target, exploit it yourself, and report before the latest time information is of value (LTIOV). ${h} of ${i.meta.escalations} LTIOV extensions left.</p>
      <div class="wf-pir-list">${c.map(f=>E1(f,t)).join("")||'<p class="wf-empty">No requirement is open.</p>'}</div>
      ${d.length?`<details class="wf-expired" data-key="done"><summary>${d.length} past the LTIOV</summary>${d.map(f=>E1(f,t)).join("")}</details>`:""}`}else if(T.tab==="collection"){let c=i.assets.filter(Ht),d=i.satellites.filter(Vn),h=Ph(t).flatMap(f=>Rh(i,T.game,f,t,4).filter(p=>!p.late).map(p=>({...p,pir:f}))).sort((f,p)=>f.pass.start-p.pass.start).slice(0,10);l=`<div class="wf-section-head"><div><small>COLLECTION MANAGEMENT</small><h2>Your collectors</h2></div><span class="wf-count">${c.length+d.length}</span></div>
      <p class="wf-panel-intro">You task the aircraft. The satellites fly their orbits whether you ask or not: be on the sensor when one passes a target.</p>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${c.map(f=>{let p=sn(St(),f.id,t);return`<div class="wf-collector ${p.lost?"lost":""}"><button class="wf-asset-row" data-asset="${Ee(f.id)}"><span class="wf-asset-glyph blue">${Iu(f,28)}</span><span><b>${Ee(f.name)} \xB7 ${Ee(Qr(f))}</b><small>${Ee(Al(f,t))}</small></span></button>
          <span class="wf-collector-actions"><button data-sensor="${Ee(f.id)}" ${p.airborne&&!p.damaged?"":"disabled"}>Sensor</button><button data-task="${Ee(f.id)}" ${p.lost?"disabled":""}>Task</button></span></div>`}).join("")}
      <h3 class="wf-group-label">Satellites \xB7 automatic orbits</h3>${d.map(f=>`<div class="wf-collector"><button class="wf-asset-row" data-asset="${Ee(f.id)}"><span class="wf-asset-glyph blue">${Nt("satellite",20)}</span>
        <span><b>${Ee(f.name)} \xB7 ${Ee(f.sensor)}${f.national?"":" \xB7 commercial"}</b><small>${Ee(Al(f,t))}</small></span></button><span class="wf-collector-actions"><button data-sensor="${Ee(f.id)}">Sensor</button></span></div>`).join("")}
      <h3 class="wf-group-label">Next satellite access to open requirements</h3><table class="wf-schedule"><tbody>${h.map(f=>`<tr class="${f.fit.tone}"><td>${Se(f.pass.start).slice(3)}</td><td><b>${Ee(f.sat.name)}</b><small>${f.pass.mode} \xB7 ${Math.round(f.pass.maxElevation)}\xB0${f.pass.dark?" \xB7 night":""}${f.status.down?" \xB7 "+Ee(f.status.why):""}</small></td>
        <td><button data-pir="${Ee(f.pir.id)}">${Ee(f.pir.id)}</button><small>${Ee(f.fit.text)}</small></td></tr>`).join("")||"<tr><td>No access to an open requirement remains.</td></tr>"}</tbody></table>`}else if(T.tab==="imagery"){let c=Hi(T.game,t).slice().reverse();l=`<div class="wf-section-head"><div><small>IMAGERY LIBRARY</small><h2>Your exposures</h2></div><span class="wf-count">${c.filter(d=>hi(d,t)).length}</span></div>
      <p class="wf-panel-intro">Every exposure you take is kept here. Open one to exploit it: magnify, measure, and record what it shows. A report can cite only exploited imagery.</p>
      <div class="wf-shots">${c.map(d=>L1(d,t)).join("")||'<p class="wf-empty">No imagery yet. Operate a sensor while a collector has a target in reach.</p>'}</div>`}else if(T.tab==="threat"){let c=Ai(i,t),d=St().periods[c],h=vl(i,c),f=i.assets.find(x=>Ht(x)&&x.profiles.close&&!x.profiles.standoff),p=i.assets.find(x=>Ht(x)&&x.profiles.standoff),m=Ph(t).map(x=>{let b=(w,_)=>{let M=w&&uh(i,St(),w,x,t).find(I=>I.profile===_);return M?Wt(M.risk.p):"\u2014"};return`<tr><td><b>${Ee(x.id)}</b><small>${Ee(x.sector_name)}</small></td><td>${b(f,"close")}</td><td>${b(p,"standoff")}</td></tr>`}).join(""),v=t>=d.start+120?d.systems:[],g=t>=d.start+300?[...d.denied]:[],u=i.satellites.filter(Vn).map(x=>[x,zi(i,St(),x,t)]).filter(([,x])=>x.down);l=`<div class="wf-section-head"><div><small>PERIOD ${c+1} OF ${i.meta.periods} \xB7 ${Se(d.start)}\u2013${Se(d.end).slice(3)}</small><h2>Threat and conditions</h2></div></div>
      <h3 class="wf-group-label">METOC \xB7 cloud-free line of sight at nadir</h3><p class="wf-panel-intro">${Ee(h.pattern)}. Winds aloft ${Ee(h.wind)}.</p>
      <table class="wf-metoc"><thead><tr><th>Sector</th>${h.hours.map(x=>`<th>${Se(x*3600).slice(3)}</th>`).join("")}</tr></thead><tbody>${h.rows.map(x=>`<tr><td>${Ee(x.name)}${x.severe?' <i class="late">severe convection</i>':""}</td>${x.clear.map(b=>`<td class="${b>.6?"green":b>.3?"yellow":"red"}">${Wt(b)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <h3 class="wf-group-label">Engagement risk this period, six-hour orbit</h3><table class="wf-metoc"><thead><tr><th>Requirement</th><th>${Ee(f?Qr(f):"")} close</th><th>${Ee(p?Qr(p):"")} stand-off</th></tr></thead><tbody>${m||'<tr><td colspan="3">No open requirement.</td></tr>'}</tbody></table>
      <h3 class="wf-group-label">OPFOR air defences</h3>${[...i.threats,...v].map(x=>`<article class="wf-ledger-entry red"><h3>${Ee(x.name)}</h3><p>${Ee(i.sectors[x.sector]?.name||"")} \xB7 reach ${x.range_km} km${x.event?" \xB7 until "+Se(x.until):""}</p>${!x.event&&gl(x)?`<button data-site="${Ee(x.id)}">View the site</button>`:""}</article>`).join("")}
      ${g.map(x=>`<article class="wf-ledger-entry red"><h3>Airspace closed \xB7 ${Ee(i.sectors[x].name)}</h3><p>ISR aircraft are turned away until ${Se(d.end)}. Satellites are unaffected.</p></article>`).join("")}
      <h3 class="wf-group-label">Counter-space</h3>${u.map(([x,b])=>`<article class="wf-ledger-entry red"><h3>${Ee(x.name)} unavailable</h3><p>${Ee(b.why)} \xB7 until ${Se(b.until)}</p></article>`).join("")}
      ${i.asat.map(x=>`<article class="wf-ledger-entry"><h3>${Ee(x.name)}</h3><p>${x.kind==="asat_laser"?"Dazzles optical satellites imaging nearby targets":"Jams radar satellites imaging nearby targets"} \xB7 base chance ${Wt(x.risk)} a pass</p>${gl(x)?`<button data-site="${Ee(x.id)}">View the site</button>`:""}</article>`).join("")}
      <h3 class="wf-group-label">Reporting channels</h3>${Yr(i,St(),t).map(x=>`<article class="wf-ledger-entry ${x.up?"":"red"}"><h3>${Ee(x.name)} \xB7 ${x.up?"UP":"DOWN until "+Se(x.until)}</h3><p>${Ee(x.up?x.desc:x.cause)}${x.delay?" Arrives "+x.delay/3600+" h after it leaves.":""}</p></article>`).join("")}`}else l=`<div class="wf-section-head"><div><small>WATCH LOG</small><h2>J2, White Cell and the cell's own traffic</h2></div></div>
      ${St().events.filter(d=>d.t<=t).slice(-60).reverse().map(d=>`<article class="wf-ledger-entry ${Ee(d.side||"white")} ${Ee(d.severity||"")}"><div><time>${Se(d.t)}</time><span>${Ee(d.kind.replace(/_/g," "))}</span></div><h3>${Ee(d.title)}</h3><p>${Ee(d.detail)}</p>
        ${d.end?`<small>${t<d.end?"IN FORCE UNTIL":"ENDED"} ${Se(d.end)}</small>`:""}${d.pir?`<button data-pir="${Ee(d.pir)}">${Ee(d.pir)}</button>`:""}</article>`).join("")||'<p class="wf-empty">Nothing yet.</p>'}`;T.panelBody.innerHTML=l;for(let c of T.panelBody.querySelectorAll("details"))a.has(c.dataset.key)&&(c.open=!0);for(let c of T.panelBody.querySelectorAll("[data-thumb]"))Sl(i,c.dataset.thumb).then(d=>{d&&c.isConnected&&(c.src=d)});T.panelBody.scrollTop=r}function dM(n){let e=n.target.closest("button");if(!e||e.disabled)return;let t=e.dataset;t.report?eo(t.report):t.pir?ea(t.pir):t.sensor?ta(t.sensor):t.task?pr(t.task):t.asset?Au(t.asset):t.shot?Qa(t.shot):t.site&&Du(t.site)}function Wi(n,e,t=""){Ns(),T.modalTrigger=document.activeElement;let i=T.modal=at("div","wf-modal-layer"),s=at("section","wf-modal "+t);s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label",n),i.append(s),s.innerHTML=`<header><div><small>${Ee(e)}</small><h2>${Ee(n)}</h2></div><button aria-label="Close dialog">${Nt("close")}</button></header>`;let r=s.querySelector("button");return r.onclick=Ns,i.addEventListener("click",a=>{a.target===i&&Ns()}),s.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.defaultPrevented)return;let o=[...s.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]')].filter(d=>d.getClientRects().length),l=o[0],c=o.at(-1);a.shiftKey&&document.activeElement===l&&(a.preventDefault(),c.focus()),!a.shiftKey&&document.activeElement===c&&(a.preventDefault(),l.focus())}),T.shell.append(i),r.focus(),s}function Ns(){T&&(T.disposeHangar?.(),T.disposeHangar=null,T.modal?.remove(),T.modal=null,T.refreshModal=null,T.modalTrigger?.isConnected&&T.modalTrigger.focus({preventScroll:!0}),T.modalTrigger=null)}function hM(n,e){n.append(at("p","wf-notice","You are reviewing the past. Return to the latest time to task, collect or report.")),n.append(Mt("Return to the present","Return to "+Se(T.highWater),()=>{$d(T.clock,T.highWater),fn(!0),e()},"wf-primary"))}function fM(n,e,t){if(Fs()){pn("Return to the latest time to task an aircraft.",!0);return}let i=ur(n),s=T.game.order(n,e,t,T.clock.t);if(!s.ok){pn(`${i.name}: ${s.why}`,!0);return}Tl();let r=sn(St(),n,T.clock.t+61);pn(`${i.name} tasked to ${e}${r.eta?" \xB7 on station "+Se(r.eta):""}`),T.selected=n,T.world?.focus(n,!1),T.cardId=null,xn(),fn(!0)}function pM(n){if(Fs()){pn("Return to the latest time to recall an aircraft.",!0);return}T.game.recall(n,T.clock.t),Tl(),pn(`${ur(n).name} is returning to base`),xn(),fn(!0)}function D1(n,e){n.addEventListener("click",t=>{let i=t.target.closest("button");!i||i.disabled||(i.dataset.task&&i.dataset.profile?(fM(i.dataset.task,n.dataset.pir||i.closest("[data-pir]")?.dataset.pir,i.dataset.profile),e()):i.dataset.rtb?(pM(i.dataset.rtb),e()):i.dataset.sensor?ta(i.dataset.sensor,i.dataset.for):i.dataset.shot&&Qa(i.dataset.shot,{back:e}))})}function ea(n){let e=T.clock.t,t=Ft(),i=Fn(St(),n,e);if(!i||i.issued>e||T.camera||T.exploit||T.briefing)return;fi();let s=Wi(`${i.id} \xB7 ${i.title}`,`PRIORITY ${i.priority} \xB7 ${i.sector_name.toUpperCase()} \xB7 LTIOV ${Se(i.deadline)}`,"wf-requirement"),r=at("div","wf-req-body");s.append(r);let a=()=>{let l=T.clock.t,c=Vi(t,T.game,n,l),d=c.pir,h=R1(d,l),f=Eu(t,T.game,d,l);r.dataset.pir=n,r.innerHTML=`<p class="wf-req-question">${Ee(d.question)}</p>
      <div class="wf-req-facts"><span>Asks you to <b>${Ee(d.level)}</b></span><span>Needs <b>${Ee(t.meta.res_tiers[d.min_res]||Rn[d.min_res])}</b></span><span class="${l>=d.deadline?"late":""}"><b>${k1(d.deadline-l)}</b></span>
        <span>Status <b>${Ee(c.status)}</b></span></div>
      ${h.length?`<div class="wf-req-live">${h.map(p=>`<button class="wf-primary" data-sensor="${Ee(p.id)}" data-for="${Ee(d.id)}">${Nt("eye",16)} ${Ee(p.name)} has the target in reach: operate the sensor</button>`).join("")}</div>`:""}
      <h3 class="wf-group-label">Imagery held</h3><div class="wf-shots row">${c.shots.slice().reverse().map(p=>L1(p,l)).join("")||'<p class="wf-empty">None yet.</p>'}</div>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${Fs()?'<p class="wf-notice">You are reviewing the past. Return to the latest time to task an aircraft.</p>':""}<div class="tk-aircraft">${f.aircraft}</div>
      <h3 class="wf-group-label">Satellites \xB7 automatic: be on the sensor during the access</h3>${f.sats}
      <div class="wf-req-actions"><button class="wf-primary" data-open-report>${Nt("report",16)} ${c.latest?"Supplement the report":"Report on this requirement"}</button></div>`,r.querySelector("[data-open-report]").onclick=()=>eo(n);for(let p of r.querySelectorAll("[data-thumb]"))Sl(t,p.dataset.thumb).then(m=>{m&&p.isConnected&&(p.src=m)});T.reqKey=[Math.floor(l/60),T.game.revision,T.game.log.shots.length].join()};D1(r,()=>{T.modal?.contains(r)?a():ea(n)});let o=performance.now();T.refreshModal=()=>{let l=performance.now();T.clock.playing&&l-o>1500&&[Math.floor(T.clock.t/60),T.game.revision,T.game.log.shots.length].join()!==T.reqKey&&(o=l,a())},a()}function pr(n){fi();let e=Ft(),t=T.clock.t;if(!n){let o=Wi("Task an aircraft",Se(t)+" \xB7 CHOOSE AN AIRCRAFT","wf-dispatch");o.append(at("p","wf-explainer","Aircraft go where you send them and stay until you recall them, they are turned away, or OPFOR engages them. Satellites are not tasked: their orbits are automatic."));let l=at("div","wf-flight-list");o.append(l);for(let c of e.assets.filter(Ht)){let d=sn(St(),c.id,t),h=Mt("Task "+c.name,`${nr(c,48)}<div><strong>${Ee(c.name)}</strong> <span>${Ee(c.roster.class)}</span><small>${Ee(Qr(c))} \xB7 ${Object.values(c.profiles).map(f=>f.label).join(" / ")}</small></div>
        <div><b>${Ee(Al(c,t))}</b><small>${Ee(c.home.name)}</small></div><em><span>${d.airborne?"Retask":"Task"}</span>${Nt("arrow",15)}</em>`,()=>pr(c.id));h.disabled=d.lost,l.append(h)}return}let i=ur(n),s=Wi(`${i.name} \xB7 ${Qr(i)}`,"TASK THIS AIRCRAFT \xB7 "+Se(t),"wf-requirement");if(s.append(at("p","wf-explainer",Ee(i.quality_note||i.description||""))),Fs()){hM(s,()=>pr(n));return}let r=at("div","wf-req-body");s.append(r);let a=()=>{let o=T.clock.t,l=Ph(o).sort((c,d)=>c.priority-d.priority||c.deadline-d.deadline);r.innerHTML=l.map(c=>`<section data-pir="${Ee(c.id)}"><h3 class="wf-group-label"><span class="wf-priority p${c.priority}">P${c.priority}</span> ${Ee(c.id)} \xB7 ${Ee(c.title)} \xB7 LTIOV ${Se(c.deadline)}</h3>
      <p class="wf-req-question small">${Ee(c.question)}</p>${Eu(e,T.game,c,o,n).aircraft}</section>`).join("")||'<p class="wf-empty">No requirement is open.</p>'};D1(r,()=>{T.modal?.contains(r)&&a()}),a()}function N1(n){fi();let e=Ft(),t=T.clock.t,i=Wi("Operate a sensor",Se(t)+" \xB7 COLLECTORS","wf-camera-menu");i.append(at("p","wf-explainer","Open a collector to see what its sensor sees. A target is in reach while a satellite is in access or an aircraft is on station."));for(let[s,r]of[["Aircraft",e.assets.filter(Ht)],["Satellites \xB7 automatic orbits",e.satellites.filter(Vn)]]){i.append(at("h3","wf-group-label",s));let a=at("div","wf-cams");i.append(a);for(let o of r){let l=ja(e,St(),o,t),c=Ht(o)&&sn(St(),o.id,t).lost,d=at("div","wf-camera-row"),h=Mt("Open "+o.name,`<div class="wf-cam-id">${Iu(o,Ht(o)?34:20)}<div><b>${Ee(o.name)}</b><small>${Ee(Al(o,t))}</small></div></div>
        <div class="wf-cam-meta"><span>${Ee(Qr(o))} \xB7 ${Ht(o)?Object.values(o.profiles).map(f=>f.mode).join(" + "):o.sensor}</span><span class="${l.length?"in-range":""}">${l.length?l.map(f=>f.pir.id).join(", ")+" in reach":"Nothing in reach"}</span></div>`,()=>ta(o.id,n));h.disabled=c,d.append(h),a.append(d)}}}function Lh(n){for(let e of T.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function fr(){Lh(!1),T.camera?.dispose(),T.camera=null,T.cameraId=null,fn(!0)}function ta(n,e){let t=ur(n);if(!t||T.camera||T.exploit||T.briefing)return;if(Fs()){pn("Return to the latest time to operate a sensor.",!0);return}if(Ht(t)){let s=sn(St(),n,T.clock.t);if(s.lost){pn(`${t.name} was shot down.`,!0);return}if(!s.airborne){pr(n);return}}Ns(),fi(),T.selected=n,T.world?.focus(n,!1),T.cardId=null,Lh(!0),T.cameraId=n,T.toast.classList.add("hidden");let i=T;try{T.camera=h1(T.shell,{world:Ft(),game:T.game,clock:T.clock},t,{preferred:e,renderEarth:i.world?.renderCameraEarth,onExit:fr,canRecord:()=>!Fs(),onTask:Ht(t)?()=>{fr(),pr(n)}:void 0,onSource:s=>{fr(),N1(s)},onPlayback:xn,onNotice:(s,r)=>pn(s,r),onShutter:s=>{T===i&&(i.sound.shutter?.(),T.cues=null,xn(),hi(s,T.clock.t)?pn(`${s.id} saved \xB7 ${s.pir}`,!1,["Exploit it now",()=>{fr(),Qa(s.id)}]):pn(`${s.id} ordered \xB7 the vendor delivers it at ${Se(s.availableAt)}`))}})}catch(s){console.error("Sensor unavailable",s),fr(),pn("The sensor view needs WebGL. Enable it to operate a sensor.",!0)}}async function Qa(n,{back:e}={}){if(T.exploit||T.camera)return;let t=T,i=Ft(),s=T.game.log.shots.find(l=>l.id===n);if(!s||!hi(s,T.clock.t)){pn("That image has not been delivered yet.",!0);return}let r=await mu(i,n);if(T!==t||T.exploit)return;if(!r){pn(`The picture for ${n} is not in this browser's library. Its record and your findings are kept.`,!0);return}Ns(),fi(),Lh(!0),T.toast.classList.add("hidden");let a=()=>{Lh(!1),T.exploit=null,fn(!0)},o=Hi(T.game,T.clock.t,s.pir).filter(l=>l.id!==n&&hi(l,T.clock.t));T.exploit=p1(T.shell,{world:i,game:T.game,shot:s,url:r.url,clock:T.clock,readOnly:!1,compare:o,loadImage:l=>mu(i,l),onPlayback:xn,onSaved:l=>{T.game.updateShot(n,{finding:l}),T.panelSignature=null},onClose:()=>{a(),e?.()},onReport:()=>{a(),eo(s.pir,n)}})}function eo(n,e){if(T.camera||T.exploit)return;fi();let t=Fn(St(),n,T.clock.t);if(!t)return;let i=Wi(`Report \xB7 ${t.id} \xB7 ${t.title}`,"IMAGERY INTERPRETATION REPORT","wf-report"),s=at("div");i.append(s),x1(s,{world:Ft(),game:T.game,pirId:n,clock:T.clock,isReplay:Fs,cite:e,onOpenShot:r=>Qa(r,{back:()=>eo(n)}),onClose:Ns,onFiled:r=>{Tl(),T.sitesKey=null,xn(),Ns(),fn(!0);let a=r.report;pn(a.action==="ESCALATE"?`${n}: LTIOV extended to ${Se(r.deadline)}`:a.action==="WITHHOLD"?`${n}: decision to withhold recorded`:a.delivery.status!=="delivered"?`${a.id} did NOT go out: the channel is down. File again on another channel.`:a.delivery.at>T.clock.t?`${a.id} is with the courier \xB7 arrives ${Se(a.delivery.at)}`:`${a.id} delivered to the JIOC`,a.delivery?.status&&a.delivery.status!=="delivered"&&a.action!=="WITHHOLD")}})}function Lu(){if(T.camera||T.exploit)return;xn(),fi();let n=T.highWater,e=Ft(),t=n>=e.duration,i=Wi(t?"End of watch \xB7 outbrief":"Watch summary",Se(n)+(t?" \xB7 THE COMMANDER DECIDES":" \xB7 THE WATCH IS STILL RUNNING"),"wf-outbrief");i.append(at("div","wf-outbrief-body",Su(e,T.game,n)));let s=at("div","wf-req-actions");i.append(s),t&&s.append(Mt("Save the outbrief","Save the outbrief (HTML)",()=>w1(e,T.game,n),"wf-primary")),T.api.local&&s.append(Mt("Start a new exercise","NEW EXERCISE",uM))}function uM(){let n=Ft(),e=Wi("Start a new exercise?","NEW EXERCISE");if(T.api.fixed){e.append(at("p","wf-panel-intro","This replaces the current watch and replays this exercise from D1 0000Z. This file carries one exercise; run the local application to draw a different seed.")),e.append(Mt("Replace this watch","START THE WATCH AGAIN",()=>{T.pendingReset=!0,T.api.setValue({type:"reset",nonce:xl()})},"wf-primary"));return}e.append(at("p","wf-panel-intro","This replaces the current watch. A new seed draws different requirements, ground truth, weather and White Cell events."));let t=at("div","wf-new",`<label>Seed <input type="number" min="1" max="2147483646" value="${(n.seed+1)%2147483647}"></label>
    <label class="wf-toggle"><span>Heavy requirement load: eight requirements, forcing triage</span><input type="checkbox" ${n.meta.load==="heavy"?"checked":""}></label>`);e.append(t,Mt("Replace this exercise","START THE NEW WATCH",()=>{T.pendingReset=!0,T.api.setValue({type:"reset",seed:jt(Math.round(+t.querySelector("input").value)||1,1,2147483646),load:t.querySelector("[type=checkbox]").checked?"heavy":"standard",nonce:xl()})},"wf-primary"))}function Du(n){if(T.camera||T.exploit||!Pp(Ft()).length)return;fi();let e=Wi("OPFOR sites","RECOGNITION AID  /  NOTIONAL PLACEMENT","wf-sites-modal");T.disposeHangar=dg(e,{world:Ft(),clock:T.clock,initial:n})}function mM(){fi();let n=Wi("Blue hangar","AIRCRAFT  /  ARTWORK");T.disposeHangar=q0(n,Ft())}function T1(){let n=Ft(),e=Wi("About this exercise","DATA & SIMULATION"),t=at("div","wf-source-body");if(e.append(t),t.innerHTML=`<p class="wf-panel-intro">Build 54F0E8FD \xB7 seed ${n.seed} \xB7 ${Ee(n.meta.load)} load \xB7 weather pattern: ${Ee(n.meta.weather_pattern)}</p>
    <p>${Ee(n.meta.source)}</p>
    <h3>What is simulated</h3><p>The clock runs one 24-hour day in four six-hour reporting periods. Satellite paths replay public orbital elements with SGP4; a satellite can image a target only while it is above its minimum elevation, and its ground sample distance worsens off nadir.
      Aircraft fly great-circle routes at their cruise speeds and hold where you send them. Weather is one seeded cloud field: the map, the METOC table and every image look through the same clouds.
      Each image is rendered from a hidden scene of what is really at the target, at the sensor's resolution, look angle, sun and cloud, with any laser dazzle, radar jamming or camouflage OPFOR has applied. All imagery is computer-generated.</p>
    <h3>The Red Cell and the White Cell</h3><p>A rule-based OPFOR commander acts at the start of each period on what it could observe: public orbits, the aircraft its radars detected, the channels your reports moved on. The White Cell injects friction and support from a seeded draw. Neither sees your reports' content. Their decisions are revealed in the outbrief.</p>
    <h3>Scoring</h3><p>Reports are scored against ICD 203 and ICD 206 tradecraft and against collection-management doctrine: a report is judged against what the imagery it cites can support, not against ground truth you could not have seen.</p>
    <h3>Assumptions</h3><ul>${(n.meta.assumptions||[]).map(i=>`<li>${Ee(i)}</li>`).join("")}</ul>
    <h3>Orbital data</h3><p>${Ee(n.epoch?.slice(0,10))} UTC \xB7 ${n.satellites.length} satellites \xB7 ${Ee(n.meta.orbit_source||"Skyfield / SGP4")}</p>
    <div class="wf-provenance">${n.satellites.map(i=>`<article><b>${Ee(i.name)}</b><span>NORAD ${Ee(i.provenance?.catnr||i.provenance?.norad||"\u2014")} \xB7 ${Ee(i.sensor)} \xB7 ${i.national?"national tasking":"commercial order"}</span><small>${Ee(i.type||"")}<br>${Ee(i.quality_note||"")}</small></article>`).join("")}</div>
    <div class="wf-source-links"></div>`,document.getElementById("credits")){let i=at("a","","Image credits and software licenses");i.href="#credits",t.querySelector(".wf-source-links").prepend(i)}}function gM(){let n=Wi("Map layers and clock holds","SETTINGS"),e=at("div","wf-layer-settings");n.append(e);for(let[r,a]of[["threats","OPFOR air defences and closures"],["counterspace","Laser and jammer sites"],["coverage","Collector reach"],["weather","Weather"],["orbits","Satellite orbits"],["trails","Movement trails"],["labels","Labels"]]){let o=at("label","wf-toggle",`<span>${a}</span><input type="checkbox" ${T.options[r]?"checked":""}>`);o.querySelector("input").onchange=l=>{T.options[r]=l.target.checked,T.sitesKey=null},e.append(o)}let t=at("label","wf-quality",'<span>HOLD THE CLOCK WHEN A SATELLITE REACHES A TARGET</span><select><option value="all">Every open requirement</option><option value="p1">Priority one requirements only</option><option value="off">Never: I will watch the schedule</option></select>');t.querySelector("select").value=T.hold.passes,t.querySelector("select").onchange=r=>{T.hold.passes=r.target.value},e.append(t);let i=at("label","wf-toggle",`<span>Hold the clock for J2, White Cell and aircraft events</span><input type="checkbox" ${T.hold.events?"checked":""}>`);i.querySelector("input").onchange=r=>{T.hold.events=r.target.checked},e.append(i);let s=at("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');s.querySelector("select").value=T.options.quality,s.querySelector("select").onchange=r=>{T.options.quality=r.target.value},e.append(s)}function F1(n=!1){T.camera||T.exploit||(n||xn(),T.firstBriefing=n,T.disposeBriefing?.(),T.briefing=!0,fi(),Ns(),T.disposeBriefing=mg(T.shell,{onLaunch:Ru,onSkip:Ru,world:Ft()}))}function Ru(){T?.briefing&&(T.disposeBriefing?.(),T.disposeBriefing=null,T.briefing=!1,T.firstBriefing&&(T.firstBriefing=!1,T.raf=requestAnimationFrame(Nu),kh("theatre"),Ka("requirements"),T.alert={tone:"amber",t:0,key:"start",title:"The watch is yours",detail:"The clock is held at D1 0000Z. Read the requirements, task your aircraft, then press play. The clock stops when a satellite reaches a target.",actions:[["Task an aircraft",()=>pr()]]},T.api.setValue({type:"continuous_briefed",nonce:xl()}),fn(!0)))}function Nu(n){if(!T)return;T.raf=requestAnimationFrame(Nu);let e=T.clock.playing,t=T.clock.t,i=Ft().duration||86400,s=T.clock.tick(n);if(e&&T.clock.rate>0&&s>t&&s>T.highWater){let r=C1().find(a=>a.t>=t&&a.t<=s&&!T.raised.has(a.key)&&I1(a));r&&(T.clock.seek(r.t),T.clock.pause(),s=r.t,P1(r),xn())}if(T.highWater=Math.max(T.highWater,s),s<i?T.endPending=!1:e&&T.clock.rate>0&&(T.camera&&fr(),T.endPending=!0,xn()),T.endPending&&!T.exploit&&!T.modal&&!T.briefing&&(T.endPending=!1,Lu()),T.camera&&Ht(ur(T.cameraId))&&!sn(St(),T.cameraId,s).airborne&&(fr(),pn("The aircraft is no longer airborne.")),!T.briefing&&!T.exploit&&!T.disposeHangar)if(T.camera)try{T.camera.update(n)}catch(r){fr(),console.error(r),pn("Unable to render the sensor view.",!0)}else T.world?.update(s,A1());n-T.lastUI>200&&(T.sound.update(s,St().events,["director","surface","focus"].includes(T.view),T.clock.playing),fn(),T.lastUI=n),n-T.lastCheckpoint>1e4&&!T.firstBriefing&&(xn(),T.lastCheckpoint=n)}function xn(){if(!T)return;T.highWater=Math.max(T.highWater,T.clock.t);let n=[T.clock.t,T.highWater,T.clock.rate,T.clock.playing].join();n!==T.saved&&(T.saved=n,T.api.setValue({type:"checkpoint",t:T.clock.t,high_water:T.highWater,rate:T.clock.rate,playing:!1,nonce:xl()}))}function fn(n=!1){if(T.refreshModal?.(),T.exploit?.updateTime?.(),!T.clockEl)return;let e=T.clock.t,t=Ft(),i=t.duration||86400,s=t.meta.period_seconds,r=Ai(t,e);T.clockEl.textContent=ir(e);let a=new Date(Date.parse(t.epoch)+e*1e3);T.dateEl.textContent=(Number.isFinite(+a)?a.toISOString().slice(0,10)+" \xB7 ":"")+Se(e);let o=z0(T.clock,T.highWater,i),l=T.clock.playing?"Pause":"Play";T.playButton.innerHTML=Nt(T.clock.playing?"pause":"play",23),T.playButton.title=l,T.playButton.setAttribute("aria-label",l),T.modeEl.textContent=o,T.modeEl.nextElementSibling.textContent=`Reporting period ${r+1} of ${t.meta.periods} \xB7 next at ${Se(Math.min(i,(r+1)*s)).slice(3)}`,T.latestButton.hidden=!Fs(),T.rateButtons.forEach(([h,f])=>{let p=Math.abs(T.clock.rate)===h;f.classList.toggle("active",p),f.setAttribute("aria-pressed",String(p))}),T.scrub.value=Math.floor(e),T.scrub.setAttribute("aria-valuetext",ir(e)+" UTC \xB7 "+o),T.scrub.style.setProperty("--progress",`${100*e/i}%`),T.scrub.style.setProperty("--latest",`${100*T.highWater/i}%`);let c=hs(St(),e).map(h=>Vi(t,T.game,h.id,e));T.pirCount.textContent=c.filter(h=>h.status==="open").length,T.imageCount.textContent=Hi(T.game,e).filter(h=>hi(h,e)&&!h.finding).length||"",T.overview.querySelector("[data-period]").textContent=`PERIOD ${r+1} OF ${t.meta.periods} \xB7 ${t.meta.weather_pattern.toUpperCase()}`;let d=St().events.filter(h=>h.t<=e);T.feed.innerHTML=d.slice(-2).reverse().map(h=>`<div class="wf-feed-item"><span class="wf-event-dot ${Ee(h.side||"white")}"></span><time>${Se(h.t).slice(3)}</time><span>${Ee(h.title)}</span></div>`).join(""),(n||T.lastEventCount!==d.length)&&(T.lastEventCount=d.length,T.eventTicks.innerHTML=d.filter(h=>h.kind!=="metoc").map(h=>`<i title="${Ee(h.title)}" class="${Ee(h.side||"white")}" style="left:${jt(100*h.t/i,0,100)}%"></i>`).join(""),T.periodBands.innerHTML=Array.from({length:t.meta.periods},(h,f)=>`<i style="left:${100*f*s/i}%;width:${100*s/i}%"><b>P${f+1}</b></i>`).join("")),Pu(),Nh(),ku(n)}function xM(){if(T.camera||T.exploit||T.briefing)return;Fs()&&$d(T.clock,T.highWater);let n=Ft().duration||86400,e=T.highWater,t=C1().find(i=>i.t>=e&&!T.raised.has(i.key)&&I1(i));T.clock.pause(),T.clock.seek(t?t.t:n),T.highWater=T.clock.t,t?P1(t):(T.alert=null,T.endPending=!0),xn(),fn(!0)}function Cu(){xp(T.clock),T.clock.playing&&T.alert&&!T.alert.until&&Ch(),fn(!0),xn()}function pn(n,e=!1,t){T.toast.textContent=n,T.toast.className="wf-toast"+(e?" error":""),t&&T.toast.append(Mt(t[0],Ee(t[0]),()=>{T.toast.classList.add("hidden"),t[1]()})),clearTimeout(T.toastTimer),T.toastTimer=setTimeout(()=>{T&&T.toast.classList.add("hidden")},e?9e3:t?8e3:4500)}function vM(n){if(!T||T.camera||T.exploit||T.briefing||n.defaultPrevented)return;let e=/^(INPUT|TEXTAREA|SELECT)$/.test(n.target.tagName)||n.target.isContentEditable;if(n.key.toLowerCase()==="p"&&!n.altKey&&!n.metaKey&&!n.ctrlKey&&!e){n.preventDefault(),n.repeat||Cu();return}if(n.key==="Escape"){T.modal?Ns():(fi(),T.options.cinematic=!1,T.shell.classList.remove("cinematic"));return}T.modal||e||/^(BUTTON|SUMMARY)$/.test(n.target.tagName)||(n.code==="Space"&&(n.preventDefault(),n.repeat||Cu()),n.key==="ArrowLeft"&&(T.clock.seek(T.clock.t-300),fn(!0)),n.key==="ArrowRight"&&(T.clock.seek(Math.min(T.clock.t+300,T.highWater)),fn(!0)))}function O1(){T&&(cancelAnimationFrame(T.raf),clearTimeout(T.toastTimer),T.disposeBriefing?.(),T.disposeHangar?.(),T.camera?.dispose(),T.exploit?.(),window.removeEventListener("pagehide",T.saveOnExit),window.removeEventListener("keydown",T.keyHandler),document.removeEventListener("visibilitychange",T.visibilityHandler),T.sound.destroy(),T.world?.destroy(),T.root.replaceChildren(),T=null)}Ih.views.continuous={render:aM,destroy:O1};})();
/*! For license information please see continuous.js.LEGAL.txt */

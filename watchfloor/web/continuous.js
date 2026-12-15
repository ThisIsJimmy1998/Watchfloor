(()=>{var Q0=0,ep=1,em=2;var vl=1,hr=2,Ka=3,ds=0,Vn=1,ln=2,us=0,zs=1,ms=2,tp=3,np=4,sd=5,rr=100,tm=101,nm=102,im=103,sm=104,rm=200,am=201,om=202,lm=203,Rc=204,Cc=205,cm=206,dm=207,hm=208,fm=209,pm=210,um=211,mm=212,rd=213,ad=214,od=0,ld=1,cd=2,Hr=3,dd=4,hd=5,fd=6,pd=7,ip=0,gm=1,xm=2,Ki=0,sp=1,rp=2,ap=3,Qi=4,op=5,lp=6,cp=7;var dp=300,fr=301,Yr=302,ud=303,md=304,bl=306,ai=1e3,Ni=1001,Ic=1002,Nn=1003,vm=1004;var yl=1005;var Wt=1006,gd=1007;var Bi=1008;var ci=1009,hp=1010,fp=1011,Qa=1012,xd=1013,es=1014,zi=1015,gs=1016,vd=1017,bd=1018,eo=1020,pp=35902,up=35899,mp=1021,gp=1022,di=1023,hs=1026,pr=1027,xs=1028,yd=1029,jr=1030,wd=1031;var _d=1033,wl=33776,_l=33777,Ml=33778,Sl=33779,Md=35840,Sd=35841,Ed=35842,Td=35843,Ad=36196,Rd=37492,Cd=37496,Id=37488,kd=37489,Pd=37490,Ld=37491,Dd=37808,Nd=37809,Od=37810,Fd=37811,Ud=37812,Bd=37813,zd=37814,Hd=37815,Vd=37816,Gd=37817,$d=37818,Wd=37819,qd=37820,Xd=37821,Yd=36492,jd=36494,Zd=36495,Jd=36283,Kd=36284,Qd=36285,eh=36286;var Ho=2300,kc=2301,Tc=2302,Hf=2400,Vf=2401,Gf=2402;var bm=3200;var xp=0,ym=1,Gs="",Jt="srgb",Vr="srgb-linear",Vo="linear",Ut="srgb";var Br=7680;var $f=519,wm=512,_m=513,Mm=514,th=515,Sm=516,Em=517,nh=518,Tm=519,Wf=35044,El=35048;var vp="300 es",ji=2e3,Go=2001;function bp(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Vx(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Ua(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Am(){let n=Ua("canvas");return n.style.display="block",n}var w0={},Ba=null;function yp(...n){let e="THREE."+n.shift();Ba?Ba("log",e,...n):console.log(e,...n)}function dt(...n){let e="THREE."+n.shift();Ba?Ba("warn",e,...n):console.warn(e,...n)}function ft(...n){let e="THREE."+n.shift();Ba?Ba("error",e,...n):console.error(e,...n)}function za(...n){let e=n.join(" ");e in w0||(w0[e]=!0,dt(...n))}function Rm(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Hs=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Gn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],_0=1234567,Fo=Math.PI/180,Ha=180/Math.PI;function Zr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Gn[n&255]+Gn[n>>8&255]+Gn[n>>16&255]+Gn[n>>24&255]+"-"+Gn[e&255]+Gn[e>>8&255]+"-"+Gn[e>>16&15|64]+Gn[e>>24&255]+"-"+Gn[t&63|128]+Gn[t>>8&255]+"-"+Gn[t>>16&255]+Gn[t>>24&255]+Gn[i&255]+Gn[i>>8&255]+Gn[i>>16&255]+Gn[i>>24&255]).toLowerCase()}function Mt(n,e,t){return Math.max(e,Math.min(t,n))}function wp(n,e){return(n%e+e)%e}function Gx(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function $x(n,e,t){return n!==e?(t-n)/(e-n):0}function Uo(n,e,t){return(1-t)*n+t*e}function Wx(n,e,t,i){return Uo(n,e,1-Math.exp(-t*i))}function qx(n,e=1){return e-Math.abs(wp(n,e*2)-e)}function Xx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Yx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function jx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Zx(n,e){return n+Math.random()*(e-n)}function Jx(n){return n*(.5-Math.random())}function Kx(n){n!==void 0&&(_0=n);let e=_0+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Qx(n){return n*Fo}function e2(n){return n*Ha}function t2(n){return(n&n-1)===0&&n!==0}function n2(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function i2(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function s2(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),d=a((e+i)/2),h=r((e-i)/2),f=a((e-i)/2),p=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*d,l*h,l*f,o*c);break;case"YZY":n.set(l*f,o*d,l*h,o*c);break;case"ZXZ":n.set(l*h,l*f,o*d,o*c);break;case"XZX":n.set(o*d,l*m,l*p,o*c);break;case"YXY":n.set(l*p,o*d,l*m,o*c);break;case"ZYZ":n.set(l*m,l*p,o*d,o*c);break;default:dt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Oa(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function jn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var gn={DEG2RAD:Fo,RAD2DEG:Ha,generateUUID:Zr,clamp:Mt,euclideanModulo:wp,mapLinear:Gx,inverseLerp:$x,lerp:Uo,damp:Wx,pingpong:qx,smoothstep:Xx,smootherstep:Yx,randInt:jx,randFloat:Zx,randFloatSpread:Jx,seededRandom:Kx,degToRad:Qx,radToDeg:e2,isPowerOfTwo:t2,ceilPowerOfTwo:n2,floorPowerOfTwo:i2,setQuaternionFromProperEuler:s2,normalize:jn,denormalize:Oa},Fe=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Mt(this.x,e.x,t.x),this.y=Mt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Mt(this.x,e,t),this.y=Mt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Mt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Mt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Wn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3],f=r[a+0],p=r[a+1],m=r[a+2],v=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(o>=1){e[t+0]=f,e[t+1]=p,e[t+2]=m,e[t+3]=v;return}if(h!==v||l!==f||c!==p||d!==m){let x=l*f+c*p+d*m+h*v;x<0&&(f=-f,p=-p,m=-m,v=-v,x=-x);let u=1-o;if(x<.9995){let g=Math.acos(x),y=Math.sin(g);u=Math.sin(u*g)/y,o=Math.sin(o*g)/y,l=l*u+f*o,c=c*u+p*o,d=d*u+m*o,h=h*u+v*o}else{l=l*u+f*o,c=c*u+p*o,d=d*u+m*o,h=h*u+v*o;let g=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=g,c*=g,d*=g,h*=g}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[a],f=r[a+1],p=r[a+2],m=r[a+3];return e[t]=o*m+d*h+l*p-c*f,e[t+1]=l*m+d*f+c*h-o*p,e[t+2]=c*m+d*p+o*f-l*h,e[t+3]=d*m-o*h-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(s/2),h=o(r/2),f=l(i/2),p=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=f*d*h+c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h-f*p*m;break;case"YXZ":this._x=f*d*h+c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h+f*p*m;break;case"ZXY":this._x=f*d*h-c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h-f*p*m;break;case"ZYX":this._x=f*d*h-c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h+f*p*m;break;case"YZX":this._x=f*d*h+c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h-f*p*m;break;case"XZY":this._x=f*d*h-c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h+f*p*m;break;default:dt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],f=i+o+h;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>h){let p=2*Math.sqrt(1+i-o-h);this._w=(d-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>h){let p=2*Math.sqrt(1+o-i-h);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+d)/p}else{let p=2*Math.sqrt(1+h-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Mt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-i*c,this._z=r*d+a*c+i*l-s*o,this._w=a*d-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},$=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(M0.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(M0.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),d=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+l*c+a*h-o*d,this.y=i+l*d+o*c-r*h,this.z=s+l*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Mt(this.x,e.x,t.x),this.y=Mt(this.y,e.y,t.y),this.z=Mt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Mt(this.x,e,t),this.y=Mt(this.y,e,t),this.z=Mt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Mt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return mf.copy(this).projectOnVector(e),this.sub(mf)}reflect(e){return this.sub(mf.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Mt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},mf=new $,M0=new Wn,vt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],f=i[2],p=i[5],m=i[8],v=s[0],x=s[3],u=s[6],g=s[1],y=s[4],w=s[7],_=s[2],S=s[5],A=s[8];return r[0]=a*v+o*g+l*_,r[3]=a*x+o*y+l*S,r[6]=a*u+o*w+l*A,r[1]=c*v+d*g+h*_,r[4]=c*x+d*y+h*S,r[7]=c*u+d*w+h*A,r[2]=f*v+p*g+m*_,r[5]=f*x+p*y+m*S,r[8]=f*u+p*w+m*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*r*d+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*a-o*c,f=o*l-d*r,p=c*r-a*l,m=t*h+i*f+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return e[0]=h*v,e[1]=(s*c-d*i)*v,e[2]=(o*i-s*a)*v,e[3]=f*v,e[4]=(d*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=p*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(gf.makeScale(e,t)),this}rotate(e){return this.premultiply(gf.makeRotation(-e)),this}translate(e,t){return this.premultiply(gf.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},gf=new vt,S0=new vt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),E0=new vt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function r2(){let n={enabled:!0,workingColorSpace:Vr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ut&&(s.r=Bs(s.r),s.g=Bs(s.g),s.b=Bs(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ut&&(s.r=Fa(s.r),s.g=Fa(s.g),s.b=Fa(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Gs?Vo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return za("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return za("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Vr]:{primaries:e,whitePoint:i,transfer:Vo,toXYZ:S0,fromXYZ:E0,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Jt},outputColorSpaceConfig:{drawingBufferColorSpace:Jt}},[Jt]:{primaries:e,whitePoint:i,transfer:Ut,toXYZ:S0,fromXYZ:E0,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Jt}}}),n}var Ct=r2();function Bs(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Fa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var _a,Pc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{_a===void 0&&(_a=Ua("canvas")),_a.width=e.width,_a.height=e.height;let s=_a.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=_a}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ua("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Bs(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Bs(t[i]/255)*255):t[i]=Bs(t[i]);return{data:t,width:e.width,height:e.height}}else return dt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},a2=0,Va=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:a2++}),this.uuid=Zr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(xf(s[a].image)):r.push(xf(s[a]))}else r=xf(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function xf(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Pc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(dt("Texture: Unable to serialize Texture."),{})}var o2=0,vf=new $,qn=class n extends Hs{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Ni,s=Ni,r=Wt,a=Bi,o=di,l=ci,c=n.DEFAULT_ANISOTROPY,d=Gs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:o2++}),this.uuid=Zr(),this.name="",this.source=new Va(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new vt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(vf).x}get height(){return this.source.getSize(vf).y}get depth(){return this.source.getSize(vf).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){dt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){dt(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==dp)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ai:e.x=e.x-Math.floor(e.x);break;case Ni:e.x=e.x<0?0:1;break;case Ic:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ai:e.y=e.y-Math.floor(e.y);break;case Ni:e.y=e.y<0?0:1;break;case Ic:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};qn.DEFAULT_IMAGE=null;qn.DEFAULT_MAPPING=dp;qn.DEFAULT_ANISOTROPY=1;var Kt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],d=l[4],h=l[8],f=l[1],p=l[5],m=l[9],v=l[2],x=l[6],u=l[10];if(Math.abs(d-f)<.01&&Math.abs(h-v)<.01&&Math.abs(m-x)<.01){if(Math.abs(d+f)<.1&&Math.abs(h+v)<.1&&Math.abs(m+x)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,w=(p+1)/2,_=(u+1)/2,S=(d+f)/4,A=(h+v)/4,I=(m+x)/4;return y>w&&y>_?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=S/i,r=A/i):w>_?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=S/s,r=I/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=A/r,s=I/r),this.set(i,s,r,t),this}let g=Math.sqrt((x-m)*(x-m)+(h-v)*(h-v)+(f-d)*(f-d));return Math.abs(g)<.001&&(g=1),this.x=(x-m)/g,this.y=(h-v)/g,this.z=(f-d)/g,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Mt(this.x,e.x,t.x),this.y=Mt(this.y,e.y,t.y),this.z=Mt(this.z,e.z,t.z),this.w=Mt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Mt(this.x,e,t),this.y=Mt(this.y,e,t),this.z=Mt(this.z,e,t),this.w=Mt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Mt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Lc=class extends Hs{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Wt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Kt(0,0,e,t),this.scissorTest=!1,this.viewport=new Kt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new qn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Wt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Va(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},xi=class extends Lc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},$o=class extends qn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Nn,this.minFilter=Nn,this.wrapR=Ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Dc=class extends qn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Nn,this.minFilter=Nn,this.wrapR=Ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Rn=class{constructor(e=new $(1/0,1/0,1/0),t=new $(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(qi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(qi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=qi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,qi):qi.fromBufferAttribute(r,a),qi.applyMatrix4(e.matrixWorld),this.expandByPoint(qi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ec.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ec.copy(i.boundingBox)),ec.applyMatrix4(e.matrixWorld),this.union(ec)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,qi),qi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Co),tc.subVectors(this.max,Co),Ma.subVectors(e.a,Co),Sa.subVectors(e.b,Co),Ea.subVectors(e.c,Co),Ks.subVectors(Sa,Ma),Qs.subVectors(Ea,Sa),Nr.subVectors(Ma,Ea);let t=[0,-Ks.z,Ks.y,0,-Qs.z,Qs.y,0,-Nr.z,Nr.y,Ks.z,0,-Ks.x,Qs.z,0,-Qs.x,Nr.z,0,-Nr.x,-Ks.y,Ks.x,0,-Qs.y,Qs.x,0,-Nr.y,Nr.x,0];return!bf(t,Ma,Sa,Ea,tc)||(t=[1,0,0,0,1,0,0,0,1],!bf(t,Ma,Sa,Ea,tc))?!1:(nc.crossVectors(Ks,Qs),t=[nc.x,nc.y,nc.z],bf(t,Ma,Sa,Ea,tc))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,qi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(qi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ds[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ds[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ds[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ds[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ds[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ds[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ds[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ds[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ds),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ds=[new $,new $,new $,new $,new $,new $,new $,new $],qi=new $,ec=new Rn,Ma=new $,Sa=new $,Ea=new $,Ks=new $,Qs=new $,Nr=new $,Co=new $,tc=new $,nc=new $,Or=new $;function bf(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Or.fromArray(n,r);let o=s.x*Math.abs(Or.x)+s.y*Math.abs(Or.y)+s.z*Math.abs(Or.z),l=e.dot(Or),c=t.dot(Or),d=i.dot(Or);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}var l2=new Rn,Io=new $,yf=new $,Oi=class{constructor(e=new $,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):l2.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Io.subVectors(e,this.center);let t=Io.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Io,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(yf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Io.copy(e.center).add(yf)),this.expandByPoint(Io.copy(e.center).sub(yf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ns=new $,wf=new $,ic=new $,er=new $,_f=new $,sc=new $,Mf=new $,Ga=class{constructor(e=new $,t=new $(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ns)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ns.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ns.copy(this.origin).addScaledVector(this.direction,t),Ns.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){wf.copy(e).add(t).multiplyScalar(.5),ic.copy(t).sub(e).normalize(),er.copy(this.origin).sub(wf);let r=e.distanceTo(t)*.5,a=-this.direction.dot(ic),o=er.dot(this.direction),l=-er.dot(ic),c=er.lengthSq(),d=Math.abs(1-a*a),h,f,p,m;if(d>0)if(h=a*l-o,f=a*o-l,m=r*d,h>=0)if(f>=-m)if(f<=m){let v=1/d;h*=v,f*=v,p=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f<=-m?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c):f<=m?(h=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(wf).addScaledVector(ic,f),p}intersectSphere(e,t){Ns.subVectors(e.center,this.origin);let i=Ns.dot(this.direction),s=Ns.dot(Ns)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(r=(e.min.y-f.y)*d,a=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,a=(e.min.y-f.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ns)!==null}intersectTriangle(e,t,i,s,r){_f.subVectors(t,e),sc.subVectors(i,e),Mf.crossVectors(_f,sc);let a=this.direction.dot(Mf),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;er.subVectors(this.origin,e);let l=o*this.direction.dot(sc.crossVectors(er,sc));if(l<0)return null;let c=o*this.direction.dot(_f.cross(er));if(c<0||l+c>a)return null;let d=-o*er.dot(Mf);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tt=class n{constructor(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,x){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,x)}set(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,x){let u=this.elements;return u[0]=e,u[4]=t,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=d,u[10]=h,u[14]=f,u[3]=p,u[7]=m,u[11]=v,u[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Ta.setFromMatrixColumn(e,0).length(),r=1/Ta.setFromMatrixColumn(e,1).length(),a=1/Ta.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*d,p=a*h,m=o*d,v=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=p+m*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=m+p*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*d,p=l*h,m=c*d,v=c*h;t[0]=f+v*o,t[4]=m*o-p,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=p*o-m,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*d,p=l*h,m=c*d,v=c*h;t[0]=f-v*o,t[4]=-a*h,t[8]=m+p*o,t[1]=p+m*o,t[5]=a*d,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*d,p=a*h,m=o*d,v=o*h;t[0]=l*d,t[4]=m*c-p,t[8]=f*c+v,t[1]=l*h,t[5]=v*c+f,t[9]=p*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,p=a*c,m=o*l,v=o*c;t[0]=l*d,t[4]=v-f*h,t[8]=m*h+p,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*h+m,t[10]=f-v*h}else if(e.order==="XZY"){let f=a*l,p=a*c,m=o*l,v=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=f*h+v,t[5]=a*d,t[9]=p*h-m,t[2]=m*h-p,t[6]=o*d,t[10]=v*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(c2,e,d2)}lookAt(e,t,i){let s=this.elements;return mi.subVectors(e,t),mi.lengthSq()===0&&(mi.z=1),mi.normalize(),tr.crossVectors(i,mi),tr.lengthSq()===0&&(Math.abs(i.z)===1?mi.x+=1e-4:mi.z+=1e-4,mi.normalize(),tr.crossVectors(i,mi)),tr.normalize(),rc.crossVectors(mi,tr),s[0]=tr.x,s[4]=rc.x,s[8]=mi.x,s[1]=tr.y,s[5]=rc.y,s[9]=mi.y,s[2]=tr.z,s[6]=rc.z,s[10]=mi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],f=i[9],p=i[13],m=i[2],v=i[6],x=i[10],u=i[14],g=i[3],y=i[7],w=i[11],_=i[15],S=s[0],A=s[4],I=s[8],b=s[12],E=s[1],P=s[5],R=s[9],M=s[13],C=s[2],D=s[6],L=s[10],O=s[14],B=s[3],U=s[7],V=s[11],H=s[15];return r[0]=a*S+o*E+l*C+c*B,r[4]=a*A+o*P+l*D+c*U,r[8]=a*I+o*R+l*L+c*V,r[12]=a*b+o*M+l*O+c*H,r[1]=d*S+h*E+f*C+p*B,r[5]=d*A+h*P+f*D+p*U,r[9]=d*I+h*R+f*L+p*V,r[13]=d*b+h*M+f*O+p*H,r[2]=m*S+v*E+x*C+u*B,r[6]=m*A+v*P+x*D+u*U,r[10]=m*I+v*R+x*L+u*V,r[14]=m*b+v*M+x*O+u*H,r[3]=g*S+y*E+w*C+_*B,r[7]=g*A+y*P+w*D+_*U,r[11]=g*I+y*R+w*L+_*V,r[15]=g*b+y*M+w*O+_*H,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],f=e[10],p=e[14],m=e[3],v=e[7],x=e[11],u=e[15],g=l*p-c*f,y=o*p-c*h,w=o*f-l*h,_=a*p-c*d,S=a*f-l*d,A=a*h-o*d;return t*(v*g-x*y+u*w)-i*(m*g-x*_+u*S)+s*(m*y-v*_+u*A)-r*(m*w-v*S+x*A)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],f=e[10],p=e[11],m=e[12],v=e[13],x=e[14],u=e[15],g=h*x*c-v*f*c+v*l*p-o*x*p-h*l*u+o*f*u,y=m*f*c-d*x*c-m*l*p+a*x*p+d*l*u-a*f*u,w=d*v*c-m*h*c+m*o*p-a*v*p-d*o*u+a*h*u,_=m*h*l-d*v*l-m*o*f+a*v*f+d*o*x-a*h*x,S=t*g+i*y+s*w+r*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/S;return e[0]=g*A,e[1]=(v*f*r-h*x*r-v*s*p+i*x*p+h*s*u-i*f*u)*A,e[2]=(o*x*r-v*l*r+v*s*c-i*x*c-o*s*u+i*l*u)*A,e[3]=(h*l*r-o*f*r-h*s*c+i*f*c+o*s*p-i*l*p)*A,e[4]=y*A,e[5]=(d*x*r-m*f*r+m*s*p-t*x*p-d*s*u+t*f*u)*A,e[6]=(m*l*r-a*x*r-m*s*c+t*x*c+a*s*u-t*l*u)*A,e[7]=(a*f*r-d*l*r+d*s*c-t*f*c-a*s*p+t*l*p)*A,e[8]=w*A,e[9]=(m*h*r-d*v*r-m*i*p+t*v*p+d*i*u-t*h*u)*A,e[10]=(a*v*r-m*o*r+m*i*c-t*v*c-a*i*u+t*o*u)*A,e[11]=(d*o*r-a*h*r-d*i*c+t*h*c+a*i*p-t*o*p)*A,e[12]=_*A,e[13]=(d*v*s-m*h*s+m*i*f-t*v*f-d*i*x+t*h*x)*A,e[14]=(m*o*s-a*v*s-m*i*l+t*v*l+a*i*x-t*o*x)*A,e[15]=(a*h*s-d*o*s+d*i*l-t*h*l-a*i*f+t*o*f)*A,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+i,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,h=o+o,f=r*c,p=r*d,m=r*h,v=a*d,x=a*h,u=o*h,g=l*c,y=l*d,w=l*h,_=i.x,S=i.y,A=i.z;return s[0]=(1-(v+u))*_,s[1]=(p+w)*_,s[2]=(m-y)*_,s[3]=0,s[4]=(p-w)*S,s[5]=(1-(f+u))*S,s[6]=(x+g)*S,s[7]=0,s[8]=(m+y)*A,s[9]=(x-g)*A,s[10]=(1-(f+v))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=Ta.set(s[0],s[1],s[2]).length(),a=Ta.set(s[4],s[5],s[6]).length(),o=Ta.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),Xi.copy(this);let c=1/r,d=1/a,h=1/o;return Xi.elements[0]*=c,Xi.elements[1]*=c,Xi.elements[2]*=c,Xi.elements[4]*=d,Xi.elements[5]*=d,Xi.elements[6]*=d,Xi.elements[8]*=h,Xi.elements[9]*=h,Xi.elements[10]*=h,t.setFromRotationMatrix(Xi),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=ji,l=!1){let c=this.elements,d=2*r/(t-e),h=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),m,v;if(l)m=r/(a-r),v=a*r/(a-r);else if(o===ji)m=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Go)m=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=ji,l=!1){let c=this.elements,d=2/(t-e),h=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),m,v;if(l)m=1/(a-r),v=a/(a-r);else if(o===ji)m=-2/(a-r),v=-(a+r)/(a-r);else if(o===Go)m=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Ta=new $,Xi=new Tt,c2=new $(0,0,0),d2=new $(1,1,1),tr=new $,rc=new $,mi=new $,T0=new Tt,A0=new Wn,vi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Mt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Mt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Mt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Mt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Mt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Mt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:dt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return T0.makeRotationFromQuaternion(e),this.setFromRotationMatrix(T0,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return A0.setFromEuler(this),this.setFromQuaternion(A0,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};vi.DEFAULT_ORDER="XYZ";var Wo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},h2=0,R0=new $,Aa=new Wn,Os=new Tt,ac=new $,ko=new $,f2=new $,p2=new Wn,C0=new $(1,0,0),I0=new $(0,1,0),k0=new $(0,0,1),P0={type:"added"},u2={type:"removed"},Ra={type:"childadded",child:null},Sf={type:"childremoved",child:null},Mn=class n extends Hs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:h2++}),this.uuid=Zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new $,t=new vi,i=new Wn,s=new $(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Tt},normalMatrix:{value:new vt}}),this.matrix=new Tt,this.matrixWorld=new Tt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Wo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Aa.setFromAxisAngle(e,t),this.quaternion.multiply(Aa),this}rotateOnWorldAxis(e,t){return Aa.setFromAxisAngle(e,t),this.quaternion.premultiply(Aa),this}rotateX(e){return this.rotateOnAxis(C0,e)}rotateY(e){return this.rotateOnAxis(I0,e)}rotateZ(e){return this.rotateOnAxis(k0,e)}translateOnAxis(e,t){return R0.copy(e).applyQuaternion(this.quaternion),this.position.add(R0.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(C0,e)}translateY(e){return this.translateOnAxis(I0,e)}translateZ(e){return this.translateOnAxis(k0,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Os.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ac.copy(e):ac.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ko.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Os.lookAt(ko,ac,this.up):Os.lookAt(ac,ko,this.up),this.quaternion.setFromRotationMatrix(Os),s&&(Os.extractRotation(s.matrixWorld),Aa.setFromRotationMatrix(Os),this.quaternion.premultiply(Aa.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ft("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(P0),Ra.child=e,this.dispatchEvent(Ra),Ra.child=null):ft("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(u2),Sf.child=e,this.dispatchEvent(Sf),Sf.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Os.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Os.multiply(e.parent.matrixWorld)),e.applyMatrix4(Os),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(P0),Ra.child=e,this.dispatchEvent(Ra),Ra.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ko,e,f2),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ko,p2,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let l=[];for(let c in o){let d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Mn.DEFAULT_UP=new $(0,1,0);Mn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Mn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Yi=new $,Fs=new $,Ef=new $,Us=new $,Ca=new $,Ia=new $,L0=new $,Tf=new $,Af=new $,Rf=new $,Cf=new Kt,If=new Kt,kf=new Kt,sr=class n{constructor(e=new $,t=new $,i=new $){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Yi.subVectors(e,t),s.cross(Yi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Yi.subVectors(s,t),Fs.subVectors(i,t),Ef.subVectors(e,t);let a=Yi.dot(Yi),o=Yi.dot(Fs),l=Yi.dot(Ef),c=Fs.dot(Fs),d=Fs.dot(Ef),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,p=(c*l-o*d)*f,m=(a*d-o*l)*f;return r.set(1-p-m,m,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Us)===null?!1:Us.x>=0&&Us.y>=0&&Us.x+Us.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Us)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Us.x),l.addScaledVector(a,Us.y),l.addScaledVector(o,Us.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Cf.setScalar(0),If.setScalar(0),kf.setScalar(0),Cf.fromBufferAttribute(e,t),If.fromBufferAttribute(e,i),kf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Cf,r.x),a.addScaledVector(If,r.y),a.addScaledVector(kf,r.z),a}static isFrontFacing(e,t,i,s){return Yi.subVectors(i,t),Fs.subVectors(e,t),Yi.cross(Fs).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Yi.subVectors(this.c,this.b),Fs.subVectors(this.a,this.b),Yi.cross(Fs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;Ca.subVectors(s,i),Ia.subVectors(r,i),Tf.subVectors(e,i);let l=Ca.dot(Tf),c=Ia.dot(Tf);if(l<=0&&c<=0)return t.copy(i);Af.subVectors(e,s);let d=Ca.dot(Af),h=Ia.dot(Af);if(d>=0&&h<=d)return t.copy(s);let f=l*h-d*c;if(f<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(i).addScaledVector(Ca,a);Rf.subVectors(e,r);let p=Ca.dot(Rf),m=Ia.dot(Rf);if(m>=0&&p<=m)return t.copy(r);let v=p*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector(Ia,o);let x=d*m-p*h;if(x<=0&&h-d>=0&&p-m>=0)return L0.subVectors(r,s),o=(h-d)/(h-d+(p-m)),t.copy(s).addScaledVector(L0,o);let u=1/(x+v+f);return a=v*u,o=f*u,t.copy(i).addScaledVector(Ca,a).addScaledVector(Ia,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Cm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},nr={h:0,s:0,l:0},oc={h:0,s:0,l:0};function Pf(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Je=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Jt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ct.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Ct.workingColorSpace){return this.r=e,this.g=t,this.b=i,Ct.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Ct.workingColorSpace){if(e=wp(e,1),t=Mt(t,0,1),i=Mt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Pf(a,r,e+1/3),this.g=Pf(a,r,e),this.b=Pf(a,r,e-1/3)}return Ct.colorSpaceToWorking(this,s),this}setStyle(e,t=Jt){function i(r){r!==void 0&&parseFloat(r)<1&&dt("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:dt("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);dt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Jt){let i=Cm[e.toLowerCase()];return i!==void 0?this.setHex(i,t):dt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Bs(e.r),this.g=Bs(e.g),this.b=Bs(e.b),this}copyLinearToSRGB(e){return this.r=Fa(e.r),this.g=Fa(e.g),this.b=Fa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Jt){return Ct.workingToColorSpace($n.copy(this),e),Math.round(Mt($n.r*255,0,255))*65536+Math.round(Mt($n.g*255,0,255))*256+Math.round(Mt($n.b*255,0,255))}getHexString(e=Jt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ct.workingColorSpace){Ct.workingToColorSpace($n.copy(this),t);let i=$n.r,s=$n.g,r=$n.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,d=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=d<=.5?h/(a+o):h/(2-a-o),a){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Ct.workingColorSpace){return Ct.workingToColorSpace($n.copy(this),t),e.r=$n.r,e.g=$n.g,e.b=$n.b,e}getStyle(e=Jt){Ct.workingToColorSpace($n.copy(this),e);let t=$n.r,i=$n.g,s=$n.b;return e!==Jt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(nr),this.setHSL(nr.h+e,nr.s+t,nr.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(nr),e.getHSL(oc);let i=Uo(nr.h,oc.h,t),s=Uo(nr.s,oc.s,t),r=Uo(nr.l,oc.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},$n=new Je;Je.NAMES=Cm;var m2=0,Zi=class extends Hs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:m2++}),this.uuid=Zr(),this.name="",this.type="Material",this.blending=zs,this.side=ds,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rc,this.blendDst=Cc,this.blendEquation=rr,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Je(0,0,0),this.blendAlpha=0,this.depthFunc=Hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=$f,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Br,this.stencilZFail=Br,this.stencilZPass=Br,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){dt(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){dt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==zs&&(i.blending=this.blending),this.side!==ds&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Rc&&(i.blendSrc=this.blendSrc),this.blendDst!==Cc&&(i.blendDst=this.blendDst),this.blendEquation!==rr&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Hr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==$f&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Br&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Br&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Br&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Zn=class extends Zi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vi,this.combine=ip,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var wn=new $,lc=new Fe,g2=0,_n=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:g2++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Wf,this.updateRanges=[],this.gpuType=zi,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)lc.fromBufferAttribute(this,t),lc.applyMatrix3(e),this.setXY(t,lc.x,lc.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)wn.fromBufferAttribute(this,t),wn.applyMatrix3(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)wn.fromBufferAttribute(this,t),wn.applyMatrix4(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)wn.fromBufferAttribute(this,t),wn.applyNormalMatrix(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)wn.fromBufferAttribute(this,t),wn.transformDirection(e),this.setXYZ(t,wn.x,wn.y,wn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Oa(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=jn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Oa(t,this.array)),t}setX(e,t){return this.normalized&&(t=jn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Oa(t,this.array)),t}setY(e,t){return this.normalized&&(t=jn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Oa(t,this.array)),t}setZ(e,t){return this.normalized&&(t=jn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Oa(t,this.array)),t}setW(e,t){return this.normalized&&(t=jn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=jn(t,this.array),i=jn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=jn(t,this.array),i=jn(i,this.array),s=jn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=jn(t,this.array),i=jn(i,this.array),s=jn(s,this.array),r=jn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Wf&&(e.usage=this.usage),e}};var qo=class extends _n{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Xo=class extends _n{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var st=class extends _n{constructor(e,t,i){super(new Float32Array(e),t,i)}},x2=0,Di=new Tt,Lf=new Mn,ka=new $,gi=new Rn,Po=new Rn,Dn=new $,bt=class n extends Hs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:x2++}),this.uuid=Zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(bp(e)?Xo:qo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new vt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Di.makeRotationFromQuaternion(e),this.applyMatrix4(Di),this}rotateX(e){return Di.makeRotationX(e),this.applyMatrix4(Di),this}rotateY(e){return Di.makeRotationY(e),this.applyMatrix4(Di),this}rotateZ(e){return Di.makeRotationZ(e),this.applyMatrix4(Di),this}translate(e,t,i){return Di.makeTranslation(e,t,i),this.applyMatrix4(Di),this}scale(e,t,i){return Di.makeScale(e,t,i),this.applyMatrix4(Di),this}lookAt(e){return Lf.lookAt(e),Lf.updateMatrix(),this.applyMatrix4(Lf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ka).negate(),this.translate(ka.x,ka.y,ka.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new st(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&dt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ft("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new $(-1/0,-1/0,-1/0),new $(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];gi.setFromBufferAttribute(r),this.morphTargetsRelative?(Dn.addVectors(this.boundingBox.min,gi.min),this.boundingBox.expandByPoint(Dn),Dn.addVectors(this.boundingBox.max,gi.max),this.boundingBox.expandByPoint(Dn)):(this.boundingBox.expandByPoint(gi.min),this.boundingBox.expandByPoint(gi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ft('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Oi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ft("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new $,1/0);return}if(e){let i=this.boundingSphere.center;if(gi.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Po.setFromBufferAttribute(o),this.morphTargetsRelative?(Dn.addVectors(gi.min,Po.min),gi.expandByPoint(Dn),Dn.addVectors(gi.max,Po.max),gi.expandByPoint(Dn)):(gi.expandByPoint(Po.min),gi.expandByPoint(Po.max))}gi.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Dn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Dn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Dn.fromBufferAttribute(o,c),l&&(ka.fromBufferAttribute(e,c),Dn.add(ka)),s=Math.max(s,i.distanceToSquared(Dn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ft('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ft("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new _n(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<i.count;I++)o[I]=new $,l[I]=new $;let c=new $,d=new $,h=new $,f=new Fe,p=new Fe,m=new Fe,v=new $,x=new $;function u(I,b,E){c.fromBufferAttribute(i,I),d.fromBufferAttribute(i,b),h.fromBufferAttribute(i,E),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,b),m.fromBufferAttribute(r,E),d.sub(c),h.sub(c),p.sub(f),m.sub(f);let P=1/(p.x*m.y-m.x*p.y);isFinite(P)&&(v.copy(d).multiplyScalar(m.y).addScaledVector(h,-p.y).multiplyScalar(P),x.copy(h).multiplyScalar(p.x).addScaledVector(d,-m.x).multiplyScalar(P),o[I].add(v),o[b].add(v),o[E].add(v),l[I].add(x),l[b].add(x),l[E].add(x))}let g=this.groups;g.length===0&&(g=[{start:0,count:e.count}]);for(let I=0,b=g.length;I<b;++I){let E=g[I],P=E.start,R=E.count;for(let M=P,C=P+R;M<C;M+=3)u(e.getX(M+0),e.getX(M+1),e.getX(M+2))}let y=new $,w=new $,_=new $,S=new $;function A(I){_.fromBufferAttribute(s,I),S.copy(_);let b=o[I];y.copy(b),y.sub(_.multiplyScalar(_.dot(b))).normalize(),w.crossVectors(S,b);let P=w.dot(l[I])<0?-1:1;a.setXYZW(I,y.x,y.y,y.z,P)}for(let I=0,b=g.length;I<b;++I){let E=g[I],P=E.start,R=E.count;for(let M=P,C=P+R;M<C;M+=3)A(e.getX(M+0)),A(e.getX(M+1)),A(e.getX(M+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new _n(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new $,r=new $,a=new $,o=new $,l=new $,c=new $,d=new $,h=new $;if(e)for(let f=0,p=e.count;f<p;f+=3){let m=e.getX(f+0),v=e.getX(f+1),x=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,x),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,x),o.add(d),l.add(d),c.add(d),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(x,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),i.setXYZ(f+0,d.x,d.y,d.z),i.setXYZ(f+1,d.x,d.y,d.z),i.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Dn.fromBufferAttribute(e,t),Dn.normalize(),e.setXYZ(t,Dn.x,Dn.y,Dn.z)}toNonIndexed(){function e(o,l){let c=o.array,d=o.itemSize,h=o.normalized,f=new c.constructor(l.length*d),p=0,m=0;for(let v=0,x=l.length;v<x;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*d;for(let u=0;u<d;u++)f[m++]=c[p++]}return new _n(f,d,h)}if(this.index===null)return dt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let d=0,h=c.length;d<h;d++){let f=c[d],p=e(f,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,f=c.length;h<f;h++){let p=c[h];d.push(p.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],h=r[c];for(let f=0,p=h.length;f<p;f++)d.push(h[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,d=a.length;c<d;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},D0=new Tt,Fr=new Ga,cc=new Oi,N0=new $,dc=new $,hc=new $,fc=new $,Df=new $,pc=new $,O0=new $,uc=new $,ot=class extends Mn{constructor(e=new bt,t=new Zn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){pc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=o[l],h=r[l];d!==0&&(Df.fromBufferAttribute(h,e),a?pc.addScaledVector(Df,d):pc.addScaledVector(Df.sub(t),d))}t.add(pc)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),cc.copy(i.boundingSphere),cc.applyMatrix4(r),Fr.copy(e.ray).recast(e.near),!(cc.containsPoint(Fr.origin)===!1&&(Fr.intersectSphere(cc,N0)===null||Fr.origin.distanceToSquared(N0)>(e.far-e.near)**2))&&(D0.copy(r).invert(),Fr.copy(e.ray).applyMatrix4(D0),!(i.boundingBox!==null&&Fr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Fr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let x=f[m],u=a[x.materialIndex],g=Math.max(x.start,p.start),y=Math.min(o.count,Math.min(x.start+x.count,p.start+p.count));for(let w=g,_=y;w<_;w+=3){let S=o.getX(w),A=o.getX(w+1),I=o.getX(w+2);s=mc(this,u,e,i,c,d,h,S,A,I),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let x=m,u=v;x<u;x+=3){let g=o.getX(x),y=o.getX(x+1),w=o.getX(x+2);s=mc(this,a,e,i,c,d,h,g,y,w),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let x=f[m],u=a[x.materialIndex],g=Math.max(x.start,p.start),y=Math.min(l.count,Math.min(x.start+x.count,p.start+p.count));for(let w=g,_=y;w<_;w+=3){let S=w,A=w+1,I=w+2;s=mc(this,u,e,i,c,d,h,S,A,I),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let x=m,u=v;x<u;x+=3){let g=x,y=x+1,w=x+2;s=mc(this,a,e,i,c,d,h,g,y,w),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};function v2(n,e,t,i,s,r,a,o){let l;if(e.side===Vn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===ds,o),l===null)return null;uc.copy(o),uc.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(uc);return c<t.near||c>t.far?null:{distance:c,point:uc.clone(),object:n}}function mc(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,dc),n.getVertexPosition(l,hc),n.getVertexPosition(c,fc);let d=v2(n,e,t,i,dc,hc,fc,O0);if(d){let h=new $;sr.getBarycoord(O0,dc,hc,fc,h),s&&(d.uv=sr.getInterpolatedAttribute(s,o,l,c,h,new Fe)),r&&(d.uv1=sr.getInterpolatedAttribute(r,o,l,c,h,new Fe)),a&&(d.normal=sr.getInterpolatedAttribute(a,o,l,c,h,new $),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new $,materialIndex:0};sr.getNormal(dc,hc,fc,f.normal),d.face=f,d.barycoord=h}return d}var fs=class n extends bt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],d=[],h=[],f=0,p=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new st(c,3)),this.setAttribute("normal",new st(d,3)),this.setAttribute("uv",new st(h,2));function m(v,x,u,g,y,w,_,S,A,I,b){let E=w/A,P=_/I,R=w/2,M=_/2,C=S/2,D=A+1,L=I+1,O=0,B=0,U=new $;for(let V=0;V<L;V++){let H=V*P-M;for(let ge=0;ge<D;ge++){let se=ge*E-R;U[v]=se*g,U[x]=H*y,U[u]=C,c.push(U.x,U.y,U.z),U[v]=0,U[x]=0,U[u]=S>0?1:-1,d.push(U.x,U.y,U.z),h.push(ge/A),h.push(1-V/I),O+=1}}for(let V=0;V<I;V++)for(let H=0;H<A;H++){let ge=f+H+D*V,se=f+H+D*(V+1),pe=f+(H+1)+D*(V+1),Ce=f+(H+1)+D*V;l.push(ge,se,Ce),l.push(se,pe,Ce),B+=6}o.addGroup(p,B,b),p+=B,f+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Jr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(dt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Xn(n){let e={};for(let t=0;t<n.length;t++){let i=Jr(n[t]);for(let s in i)e[s]=i[s]}return e}function b2(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function _p(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ct.workingColorSpace}var Im={clone:Jr,merge:Xn},y2=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,w2=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Qt=class extends Zi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=y2,this.fragmentShader=w2,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Jr(e.uniforms),this.uniformsGroups=b2(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Yo=class extends Mn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Tt,this.projectionMatrix=new Tt,this.projectionMatrixInverse=new Tt,this.coordinateSystem=ji,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ir=new $,F0=new Fe,U0=new Fe,nn=class extends Yo{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ha*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Fo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ha*2*Math.atan(Math.tan(Fo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){ir.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ir.x,ir.y).multiplyScalar(-e/ir.z),ir.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ir.x,ir.y).multiplyScalar(-e/ir.z)}getViewSize(e,t){return this.getViewBounds(e,F0,U0),t.subVectors(U0,F0)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Fo*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Pa=-90,La=1,Nc=class extends Mn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new nn(Pa,La,e,t);s.layers=this.layers,this.add(s);let r=new nn(Pa,La,e,t);r.layers=this.layers,this.add(r);let a=new nn(Pa,La,e,t);a.layers=this.layers,this.add(a);let o=new nn(Pa,La,e,t);o.layers=this.layers,this.add(o);let l=new nn(Pa,La,e,t);l.layers=this.layers,this.add(l);let c=new nn(Pa,La,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===ji)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Go)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,d]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,f,p),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},jo=class extends qn{constructor(e=[],t=fr,i,s,r,a,o,l,c,d){super(e,t,i,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Zo=class extends xi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new jo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new fs(5,5,5),r=new Qt({name:"CubemapFromEquirect",uniforms:Jr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Vn,blending:us});r.uniforms.tEquirect.value=t;let a=new ot(s,r),o=t.minFilter;return t.minFilter===Bi&&(t.minFilter=Wt),new Nc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},wt=class extends Mn{constructor(){super(),this.isGroup=!0,this.type="Group"}},_2={type:"move"},$a=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new wt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new wt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new $,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new $),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new wt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new $,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new $),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let x=t.getJointPose(v,i),u=this._getHandJoint(c,v);x!==null&&(u.matrix.fromArray(x.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=x.radius),u.visible=x!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=d.position.distanceTo(h.position),p=.02,m=.005;c.inputState.pinching&&f>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(_2)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new wt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Jo=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Je(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Fi=class extends Mn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vi,this.environmentIntensity=1,this.environmentRotation=new vi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var oi=class extends qn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=Nn,d=Nn,h,f){super(null,a,o,l,c,d,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ko=class extends _n{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Da=new Tt,B0=new Tt,gc=[],z0=new Rn,M2=new Tt,Lo=new ot,Do=new Oi,Qo=class extends ot{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ko(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,M2)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Rn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Da),z0.copy(e.boundingBox).applyMatrix4(Da),this.boundingBox.union(z0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Oi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Da),Do.copy(e.boundingSphere).applyMatrix4(Da),this.boundingSphere.union(Do)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Lo.geometry=this.geometry,Lo.material=this.material,Lo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Do.copy(this.boundingSphere),Do.applyMatrix4(i),e.ray.intersectsSphere(Do)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Da),B0.multiplyMatrices(i,Da),Lo.matrixWorld=B0,Lo.raycast(e,gc);for(let a=0,o=gc.length;a<o;a++){let l=gc[a];l.instanceId=r,l.object=this,t.push(l)}gc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ko(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new oi(new Float32Array(s*this.count),s,this.count,xs,zi));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Nf=new $,S2=new $,E2=new vt,cs=class{constructor(e=new $(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Nf.subVectors(i,t).cross(S2.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(Nf),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||E2.getNormalMatrix(e),s=this.coplanarPoint(Nf).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ur=new Oi,T2=new Fe(.5,.5),xc=new $,Wa=class{constructor(e=new cs,t=new cs,i=new cs,s=new cs,r=new cs,a=new cs){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=ji,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],h=r[5],f=r[6],p=r[7],m=r[8],v=r[9],x=r[10],u=r[11],g=r[12],y=r[13],w=r[14],_=r[15];if(s[0].setComponents(c-a,p-d,u-m,_-g).normalize(),s[1].setComponents(c+a,p+d,u+m,_+g).normalize(),s[2].setComponents(c+o,p+h,u+v,_+y).normalize(),s[3].setComponents(c-o,p-h,u-v,_-y).normalize(),i)s[4].setComponents(l,f,x,w).normalize(),s[5].setComponents(c-l,p-f,u-x,_-w).normalize();else if(s[4].setComponents(c-l,p-f,u-x,_-w).normalize(),t===ji)s[5].setComponents(c+l,p+f,u+x,_+w).normalize();else if(t===Go)s[5].setComponents(l,f,x,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ur.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ur.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ur)}intersectsSprite(e){Ur.center.set(0,0,0);let t=T2.distanceTo(e.center);return Ur.radius=.7071067811865476+t,Ur.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ur)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(xc.x=s.normal.x>0?e.max.x:e.min.x,xc.y=s.normal.y>0?e.max.y:e.min.y,xc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(xc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var bi=class extends Zi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Je(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Oc=new $,Fc=new $,H0=new Tt,No=new Ga,vc=new Oi,Of=new $,V0=new $,ps=class extends Mn{constructor(e=new bt,t=new bi){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Oc.fromBufferAttribute(t,s-1),Fc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Oc.distanceTo(Fc);e.setAttribute("lineDistance",new st(i,1))}else dt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),vc.copy(i.boundingSphere),vc.applyMatrix4(s),vc.radius+=r,e.ray.intersectsSphere(vc)===!1)return;H0.copy(s).invert(),No.copy(e.ray).applyMatrix4(H0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=i.index,f=i.attributes.position;if(d!==null){let p=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let v=p,x=m-1;v<x;v+=c){let u=d.getX(v),g=d.getX(v+1),y=bc(this,e,No,l,u,g,v);y&&t.push(y)}if(this.isLineLoop){let v=d.getX(m-1),x=d.getX(p),u=bc(this,e,No,l,v,x,m-1);u&&t.push(u)}}else{let p=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let v=p,x=m-1;v<x;v+=c){let u=bc(this,e,No,l,v,v+1,v);u&&t.push(u)}if(this.isLineLoop){let v=bc(this,e,No,l,m-1,p,m-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function bc(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Oc.fromBufferAttribute(o,s),Fc.fromBufferAttribute(o,r),t.distanceSqToSegment(Oc,Fc,Of,V0)>i)return;Of.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Of);if(!(c<e.near||c>e.far))return{distance:c,point:V0.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var G0=new $,$0=new $,el=class extends ps{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)G0.fromBufferAttribute(t,s),$0.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+G0.distanceTo($0);e.setAttribute("lineDistance",new st(i,1))}else dt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var qa=class extends Zi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Je(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},W0=new Tt,qf=new Ga,yc=new Oi,wc=new $,tl=class extends Mn{constructor(e=new bt,t=new qa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),yc.copy(i.boundingSphere),yc.applyMatrix4(s),yc.radius+=r,e.ray.intersectsSphere(yc)===!1)return;W0.copy(s).invert(),qf.copy(e.ray).applyMatrix4(W0);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,h=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let m=f,v=p;m<v;m++){let x=c.getX(m);wc.fromBufferAttribute(h,x),q0(wc,x,l,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let m=f,v=p;m<v;m++)wc.fromBufferAttribute(h,m),q0(wc,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function q0(n,e,t,i,s,r,a){let o=qf.distanceSqToPoint(n);if(o<t){let l=new $;qf.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Jn=class extends qn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ar=class extends qn{constructor(e,t,i=es,s,r,a,o=Nn,l=Nn,c,d=hs,h=1){if(d!==hs&&d!==pr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Va(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Uc=class extends ar{constructor(e,t=es,i=fr,s,r,a=Nn,o=Nn,l,c=hs){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,s,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},nl=class extends qn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},il=class n extends bt{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],d=t/2,h=Math.PI/2*e,f=t,p=2*h+f,m=i*2+r,v=s+1,x=new $,u=new $;for(let g=0;g<=m;g++){let y=0,w=0,_=0,S=0;if(g<=i){let b=g/i,E=b*Math.PI/2;w=-d-e*Math.cos(E),_=e*Math.sin(E),S=-e*Math.cos(E),y=b*h}else if(g<=i+r){let b=(g-i)/r;w=-d+b*t,_=e,S=0,y=h+b*f}else{let b=(g-i-r)/i,E=b*Math.PI/2;w=d+e*Math.sin(E),_=e*Math.cos(E),S=e*Math.sin(E),y=h+f+b*h}let A=Math.max(0,Math.min(1,y/p)),I=0;g===0?I=.5/s:g===m&&(I=-.5/s);for(let b=0;b<=s;b++){let E=b/s,P=E*Math.PI*2,R=Math.sin(P),M=Math.cos(P);u.x=-_*M,u.y=w,u.z=_*R,o.push(u.x,u.y,u.z),x.set(-_*M,S,_*R),x.normalize(),l.push(x.x,x.y,x.z),c.push(E+I,A)}if(g>0){let b=(g-1)*v;for(let E=0;E<s;E++){let P=b+E,R=b+E+1,M=g*v+E,C=g*v+E+1;a.push(P,R,M),a.push(R,C,M)}}}this.setIndex(a),this.setAttribute("position",new st(o,3)),this.setAttribute("normal",new st(l,3)),this.setAttribute("uv",new st(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},sl=class n extends bt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new $,d=new Fe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,f=3;h<=t;h++,f+=3){let p=i+h/t*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[f]/e+1)/2,d.y=(a[f+1]/e+1)/2,l.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new st(a,3)),this.setAttribute("normal",new st(o,3)),this.setAttribute("uv",new st(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},or=class n extends bt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],f=[],p=[],m=0,v=[],x=i/2,u=0;g(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(d),this.setAttribute("position",new st(h,3)),this.setAttribute("normal",new st(f,3)),this.setAttribute("uv",new st(p,2));function g(){let w=new $,_=new $,S=0,A=(t-e)/i;for(let I=0;I<=r;I++){let b=[],E=I/r,P=E*(t-e)+e;for(let R=0;R<=s;R++){let M=R/s,C=M*l+o,D=Math.sin(C),L=Math.cos(C);_.x=P*D,_.y=-E*i+x,_.z=P*L,h.push(_.x,_.y,_.z),w.set(D,A,L).normalize(),f.push(w.x,w.y,w.z),p.push(M,1-E),b.push(m++)}v.push(b)}for(let I=0;I<s;I++)for(let b=0;b<r;b++){let E=v[b][I],P=v[b+1][I],R=v[b+1][I+1],M=v[b][I+1];(e>0||b!==0)&&(d.push(E,P,M),S+=3),(t>0||b!==r-1)&&(d.push(P,R,M),S+=3)}c.addGroup(u,S,0),u+=S}function y(w){let _=m,S=new Fe,A=new $,I=0,b=w===!0?e:t,E=w===!0?1:-1;for(let R=1;R<=s;R++)h.push(0,x*E,0),f.push(0,E,0),p.push(.5,.5),m++;let P=m;for(let R=0;R<=s;R++){let C=R/s*l+o,D=Math.cos(C),L=Math.sin(C);A.x=b*L,A.y=x*E,A.z=b*D,h.push(A.x,A.y,A.z),f.push(0,E,0),S.x=D*.5+.5,S.y=L*.5*E+.5,p.push(S.x,S.y),m++}for(let R=0;R<s;R++){let M=_+R,C=P+R;w===!0?d.push(C,C+1,M):d.push(C+1,C,M),I+=3}c.addGroup(u,I,w===!0?1:2),u+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},rl=class n extends or{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var yi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){dt("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let d=i[s],f=i[s+1]-d,p=(a-d)/f;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Fe:new $);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new $,s=[],r=[],a=[],o=new $,l=new Tt;for(let p=0;p<=e;p++){let m=p/e;s[p]=this.getTangentAt(m,new $)}r[0]=new $,a[0]=new $;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Mt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(Mt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],p*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Xa=class extends yi{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Fe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*d-p*h+this.aX,c=f*h+p*d+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Bc=class extends Xa{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Mp(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,h){let f=(a-r)/c-(o-r)/(c+d)+(o-a)/d,p=(o-a)/d-(l-a)/(d+h)+(l-o)/h;f*=d,p*=d,s(a,o,f,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var _c=new $,Ff=new Mp,Uf=new Mp,Bf=new Mp,zc=class extends yi{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new $){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(_c.subVectors(s[0],s[1]).add(s[0]),c=_c);let h=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(_c.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=_c),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(h),p),v=Math.pow(h.distanceToSquared(f),p),x=Math.pow(f.distanceToSquared(d),p);v<1e-4&&(v=1),m<1e-4&&(m=v),x<1e-4&&(x=v),Ff.initNonuniformCatmullRom(c.x,h.x,f.x,d.x,m,v,x),Uf.initNonuniformCatmullRom(c.y,h.y,f.y,d.y,m,v,x),Bf.initNonuniformCatmullRom(c.z,h.z,f.z,d.z,m,v,x)}else this.curveType==="catmullrom"&&(Ff.initCatmullRom(c.x,h.x,f.x,d.x,this.tension),Uf.initCatmullRom(c.y,h.y,f.y,d.y,this.tension),Bf.initCatmullRom(c.z,h.z,f.z,d.z,this.tension));return i.set(Ff.calc(l),Uf.calc(l),Bf.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new $().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function X0(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function A2(n,e){let t=1-n;return t*t*e}function R2(n,e){return 2*(1-n)*n*e}function C2(n,e){return n*n*e}function Bo(n,e,t,i){return A2(n,e)+R2(n,t)+C2(n,i)}function I2(n,e){let t=1-n;return t*t*t*e}function k2(n,e){let t=1-n;return 3*t*t*n*e}function P2(n,e){return 3*(1-n)*n*n*e}function L2(n,e){return n*n*n*e}function zo(n,e,t,i,s){return I2(n,e)+k2(n,t)+P2(n,i)+L2(n,s)}var al=class extends yi{constructor(e=new Fe,t=new Fe,i=new Fe,s=new Fe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Fe){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(zo(e,s.x,r.x,a.x,o.x),zo(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Hc=class extends yi{constructor(e=new $,t=new $,i=new $,s=new $){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new $){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(zo(e,s.x,r.x,a.x,o.x),zo(e,s.y,r.y,a.y,o.y),zo(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ol=class extends yi{constructor(e=new Fe,t=new Fe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Fe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Fe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vc=class extends yi{constructor(e=new $,t=new $){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new $){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new $){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ll=class extends yi{constructor(e=new Fe,t=new Fe,i=new Fe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Fe){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Bo(e,s.x,r.x,a.x),Bo(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Gc=class extends yi{constructor(e=new $,t=new $,i=new $){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new $){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Bo(e,s.x,r.x,a.x),Bo(e,s.y,r.y,a.y),Bo(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cl=class extends yi{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Fe){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return i.set(X0(o,l.x,c.x,d.x,h.x),X0(o,l.y,c.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Fe().fromArray(s))}return this}},Xf=Object.freeze({__proto__:null,ArcCurve:Bc,CatmullRomCurve3:zc,CubicBezierCurve:al,CubicBezierCurve3:Hc,EllipseCurve:Xa,LineCurve:ol,LineCurve3:Vc,QuadraticBezierCurve:ll,QuadraticBezierCurve3:Gc,SplineCurve:cl}),$c=class extends yi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Xf[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let d=l[c];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new Xf[s.type]().fromJSON(s))}return this}},dl=class extends $c{constructor(e){super(),this.type="Path",this.currentPoint=new Fe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new ol(this.currentPoint.clone(),new Fe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new ll(this.currentPoint.clone(),new Fe(e,t),new Fe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new al(this.currentPoint.clone(),new Fe(e,t),new Fe(i,s),new Fe(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new cl(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new Xa(e,t,i,s,r,a,o,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},lr=class extends dl{constructor(e){super(e),this.uuid=Zr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new dl().fromJSON(s))}return this}};function D2(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=km(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=B2(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let d=o,h=l;for(let f=t;f<s;f+=t){let p=n[f],m=n[f+1];p<o&&(o=p),m<l&&(l=m),p>d&&(d=p),m>h&&(h=m)}c=Math.max(d-o,h-l),c=c!==0?32767/c:0}return hl(r,a,t,o,l,c,0),a}function km(n,e,t,i,s){let r;if(s===Z2(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=Y0(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=Y0(a/i|0,n[a],n[a+1],r);return r&&Ya(r,r.next)&&(pl(r),r=r.next),r}function Gr(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Ya(t,t.next)||on(t.prev,t,t.next)===0)){if(pl(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function hl(n,e,t,i,s,r,a){if(!n)return;!a&&r&&$2(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?O2(n,i,s,r):N2(n)){e.push(l.i,n.i,c.i),pl(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=F2(Gr(n),e),hl(n,e,t,i,s,r,2)):a===2&&U2(n,e,t,i,s,r):hl(Gr(n),e,t,i,s,r,1);break}}}function N2(n){let e=n.prev,t=n,i=n.next;if(on(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,d=Math.min(s,r,a),h=Math.min(o,l,c),f=Math.max(s,r,a),p=Math.max(o,l,c),m=i.next;for(;m!==e;){if(m.x>=d&&m.x<=f&&m.y>=h&&m.y<=p&&Oo(s,o,r,l,a,c,m.x,m.y)&&on(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function O2(n,e,t,i){let s=n.prev,r=n,a=n.next;if(on(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,d=s.y,h=r.y,f=a.y,p=Math.min(o,l,c),m=Math.min(d,h,f),v=Math.max(o,l,c),x=Math.max(d,h,f),u=Yf(p,m,e,t,i),g=Yf(v,x,e,t,i),y=n.prevZ,w=n.nextZ;for(;y&&y.z>=u&&w&&w.z<=g;){if(y.x>=p&&y.x<=v&&y.y>=m&&y.y<=x&&y!==s&&y!==a&&Oo(o,d,l,h,c,f,y.x,y.y)&&on(y.prev,y,y.next)>=0||(y=y.prevZ,w.x>=p&&w.x<=v&&w.y>=m&&w.y<=x&&w!==s&&w!==a&&Oo(o,d,l,h,c,f,w.x,w.y)&&on(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;y&&y.z>=u;){if(y.x>=p&&y.x<=v&&y.y>=m&&y.y<=x&&y!==s&&y!==a&&Oo(o,d,l,h,c,f,y.x,y.y)&&on(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;w&&w.z<=g;){if(w.x>=p&&w.x<=v&&w.y>=m&&w.y<=x&&w!==s&&w!==a&&Oo(o,d,l,h,c,f,w.x,w.y)&&on(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function F2(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Ya(i,s)&&Lm(i,t,t.next,s)&&fl(i,s)&&fl(s,i)&&(e.push(i.i,t.i,s.i),pl(t),pl(t.next),t=n=s),t=t.next}while(t!==n);return Gr(t)}function U2(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&X2(a,o)){let l=Dm(a,o);a=Gr(a,a.next),l=Gr(l,l.next),hl(a,e,t,i,s,r,0),hl(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function B2(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=km(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(q2(c))}s.sort(z2);for(let r=0;r<s.length;r++)t=H2(s[r],t);return t}function z2(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function H2(n,e){let t=V2(n,e);if(!t)return e;let i=Dm(t,n);return Gr(i,i.next),Gr(t,t.next)}function V2(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(Ya(n,t))return t;do{if(Ya(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let h=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Pm(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let h=Math.abs(s-t.y)/(i-t.x);fl(t,n)&&(h<d||h===d&&(t.x>a.x||t.x===a.x&&G2(a,t)))&&(a=t,d=h)}t=t.next}while(t!==o);return a}function G2(n,e){return on(n.prev,n,e.prev)<0&&on(e.next,n,n.next)<0}function $2(n,e,t,i){let s=n;do s.z===0&&(s.z=Yf(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,W2(s)}function W2(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Yf(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function q2(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Pm(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function Oo(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&Pm(n,e,t,i,s,r,a,o)}function X2(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Y2(n,e)&&(fl(n,e)&&fl(e,n)&&j2(n,e)&&(on(n.prev,n,e.prev)||on(n,e.prev,e))||Ya(n,e)&&on(n.prev,n,n.next)>0&&on(e.prev,e,e.next)>0)}function on(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Ya(n,e){return n.x===e.x&&n.y===e.y}function Lm(n,e,t,i){let s=Sc(on(n,e,t)),r=Sc(on(n,e,i)),a=Sc(on(t,i,n)),o=Sc(on(t,i,e));return!!(s!==r&&a!==o||s===0&&Mc(n,t,e)||r===0&&Mc(n,i,e)||a===0&&Mc(t,n,i)||o===0&&Mc(t,e,i))}function Mc(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Sc(n){return n>0?1:n<0?-1:0}function Y2(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Lm(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function fl(n,e){return on(n.prev,n,n.next)<0?on(n,e,n.next)>=0&&on(n,n.prev,e)>=0:on(n,e,n.prev)<0||on(n,n.next,e)<0}function j2(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Dm(n,e){let t=jf(n.i,n.x,n.y),i=jf(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Y0(n,e,t,i){let s=jf(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function pl(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function jf(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Z2(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Zf=class{static triangulate(e,t,i=2){return D2(e,t,i)}},zr=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];j0(e),Z0(i,e);let a=e.length;t.forEach(j0);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Z0(i,t[l]);let o=Zf.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function j0(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Z0(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var $r=class n extends bt{constructor(e=new lr([new Fe(.5,.5),new Fe(-.5,.5),new Fe(-.5,-.5),new Fe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new st(s,3)),this.setAttribute("uv",new st(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:p-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,x=t.bevelSegments!==void 0?t.bevelSegments:3,u=t.extrudePath,g=t.UVGenerator!==void 0?t.UVGenerator:J2,y,w=!1,_,S,A,I;if(u){y=u.getSpacedPoints(d),w=!0,f=!1;let Q=u.isCatmullRomCurve3?u.closed:!1;_=u.computeFrenetFrames(d,Q),S=new $,A=new $,I=new $}f||(x=0,p=0,m=0,v=0);let b=o.extractPoints(c),E=b.shape,P=b.holes;if(!zr.isClockWise(E)){E=E.reverse();for(let Q=0,xe=P.length;Q<xe;Q++){let ve=P[Q];zr.isClockWise(ve)&&(P[Q]=ve.reverse())}}function M(Q){let ve=10000000000000001e-36,De=Q[0];for(let z=1;z<=Q.length;z++){let qe=z%Q.length,Ue=Q[qe],ee=Ue.x-De.x,re=Ue.y-De.y,N=ee*ee+re*re,k=Math.max(Math.abs(Ue.x),Math.abs(Ue.y),Math.abs(De.x),Math.abs(De.y)),q=ve*k*k;if(N<=q){Q.splice(qe,1),z--;continue}De=Ue}}M(E),P.forEach(M);let C=P.length,D=E;for(let Q=0;Q<C;Q++){let xe=P[Q];E=E.concat(xe)}function L(Q,xe,ve){return xe||ft("ExtrudeGeometry: vec does not exist"),Q.clone().addScaledVector(xe,ve)}let O=E.length;function B(Q,xe,ve){let De,z,qe,Ue=Q.x-xe.x,ee=Q.y-xe.y,re=ve.x-Q.x,N=ve.y-Q.y,k=Ue*Ue+ee*ee,q=Ue*N-ee*re;if(Math.abs(q)>Number.EPSILON){let oe=Math.sqrt(k),_e=Math.sqrt(re*re+N*N),de=xe.x-ee/oe,Ge=xe.y+Ue/oe,Oe=ve.x-N/_e,Ye=ve.y+re/_e,ct=((Oe-de)*N-(Ye-Ge)*re)/(Ue*N-ee*re);De=de+Ue*ct-Q.x,z=Ge+ee*ct-Q.y;let Ie=De*De+z*z;if(Ie<=2)return new Fe(De,z);qe=Math.sqrt(Ie/2)}else{let oe=!1;Ue>Number.EPSILON?re>Number.EPSILON&&(oe=!0):Ue<-Number.EPSILON?re<-Number.EPSILON&&(oe=!0):Math.sign(ee)===Math.sign(N)&&(oe=!0),oe?(De=-ee,z=Ue,qe=Math.sqrt(k)):(De=Ue,z=ee,qe=Math.sqrt(k/2))}return new Fe(De/qe,z/qe)}let U=[];for(let Q=0,xe=D.length,ve=xe-1,De=Q+1;Q<xe;Q++,ve++,De++)ve===xe&&(ve=0),De===xe&&(De=0),U[Q]=B(D[Q],D[ve],D[De]);let V=[],H,ge=U.concat();for(let Q=0,xe=C;Q<xe;Q++){let ve=P[Q];H=[];for(let De=0,z=ve.length,qe=z-1,Ue=De+1;De<z;De++,qe++,Ue++)qe===z&&(qe=0),Ue===z&&(Ue=0),H[De]=B(ve[De],ve[qe],ve[Ue]);V.push(H),ge=ge.concat(H)}let se;if(x===0)se=zr.triangulateShape(D,P);else{let Q=[],xe=[];for(let ve=0;ve<x;ve++){let De=ve/x,z=p*Math.cos(De*Math.PI/2),qe=m*Math.sin(De*Math.PI/2)+v;for(let Ue=0,ee=D.length;Ue<ee;Ue++){let re=L(D[Ue],U[Ue],qe);ue(re.x,re.y,-z),De===0&&Q.push(re)}for(let Ue=0,ee=C;Ue<ee;Ue++){let re=P[Ue];H=V[Ue];let N=[];for(let k=0,q=re.length;k<q;k++){let oe=L(re[k],H[k],qe);ue(oe.x,oe.y,-z),De===0&&N.push(oe)}De===0&&xe.push(N)}}se=zr.triangulateShape(Q,xe)}let pe=se.length,Ce=m+v;for(let Q=0;Q<O;Q++){let xe=f?L(E[Q],ge[Q],Ce):E[Q];w?(A.copy(_.normals[0]).multiplyScalar(xe.x),S.copy(_.binormals[0]).multiplyScalar(xe.y),I.copy(y[0]).add(A).add(S),ue(I.x,I.y,I.z)):ue(xe.x,xe.y,0)}for(let Q=1;Q<=d;Q++)for(let xe=0;xe<O;xe++){let ve=f?L(E[xe],ge[xe],Ce):E[xe];w?(A.copy(_.normals[Q]).multiplyScalar(ve.x),S.copy(_.binormals[Q]).multiplyScalar(ve.y),I.copy(y[Q]).add(A).add(S),ue(I.x,I.y,I.z)):ue(ve.x,ve.y,h/d*Q)}for(let Q=x-1;Q>=0;Q--){let xe=Q/x,ve=p*Math.cos(xe*Math.PI/2),De=m*Math.sin(xe*Math.PI/2)+v;for(let z=0,qe=D.length;z<qe;z++){let Ue=L(D[z],U[z],De);ue(Ue.x,Ue.y,h+ve)}for(let z=0,qe=P.length;z<qe;z++){let Ue=P[z];H=V[z];for(let ee=0,re=Ue.length;ee<re;ee++){let N=L(Ue[ee],H[ee],De);w?ue(N.x,N.y+y[d-1].y,y[d-1].x+ve):ue(N.x,N.y,h+ve)}}}J(),Z();function J(){let Q=s.length/3;if(f){let xe=0,ve=O*xe;for(let De=0;De<pe;De++){let z=se[De];fe(z[2]+ve,z[1]+ve,z[0]+ve)}xe=d+x*2,ve=O*xe;for(let De=0;De<pe;De++){let z=se[De];fe(z[0]+ve,z[1]+ve,z[2]+ve)}}else{for(let xe=0;xe<pe;xe++){let ve=se[xe];fe(ve[2],ve[1],ve[0])}for(let xe=0;xe<pe;xe++){let ve=se[xe];fe(ve[0]+O*d,ve[1]+O*d,ve[2]+O*d)}}i.addGroup(Q,s.length/3-Q,0)}function Z(){let Q=s.length/3,xe=0;X(D,xe),xe+=D.length;for(let ve=0,De=P.length;ve<De;ve++){let z=P[ve];X(z,xe),xe+=z.length}i.addGroup(Q,s.length/3-Q,1)}function X(Q,xe){let ve=Q.length;for(;--ve>=0;){let De=ve,z=ve-1;z<0&&(z=Q.length-1);for(let qe=0,Ue=d+x*2;qe<Ue;qe++){let ee=O*qe,re=O*(qe+1),N=xe+De+ee,k=xe+z+ee,q=xe+z+re,oe=xe+De+re;Re(N,k,q,oe)}}}function ue(Q,xe,ve){l.push(Q),l.push(xe),l.push(ve)}function fe(Q,xe,ve){ye(Q),ye(xe),ye(ve);let De=s.length/3,z=g.generateTopUV(i,s,De-3,De-2,De-1);Te(z[0]),Te(z[1]),Te(z[2])}function Re(Q,xe,ve,De){ye(Q),ye(xe),ye(De),ye(xe),ye(ve),ye(De);let z=s.length/3,qe=g.generateSideWallUV(i,s,z-6,z-3,z-2,z-1);Te(qe[0]),Te(qe[1]),Te(qe[3]),Te(qe[1]),Te(qe[2]),Te(qe[3])}function ye(Q){s.push(l[Q*3+0]),s.push(l[Q*3+1]),s.push(l[Q*3+2])}function Te(Q){r.push(Q.x),r.push(Q.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return K2(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Xf[s.type]().fromJSON(s)),new n(i,e.options)}},J2={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],d=e[s*3+1];return[new Fe(r,a),new Fe(o,l),new Fe(c,d)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],d=e[i*3+1],h=e[i*3+2],f=e[s*3],p=e[s*3+1],m=e[s*3+2],v=e[r*3],x=e[r*3+1],u=e[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new Fe(a,1-l),new Fe(c,1-h),new Fe(f,1-m),new Fe(v,1-u)]:[new Fe(o,1-l),new Fe(d,1-h),new Fe(p,1-m),new Fe(x,1-u)]}};function K2(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var li=class n extends bt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,d=l+1,h=e/o,f=t/l,p=[],m=[],v=[],x=[];for(let u=0;u<d;u++){let g=u*f-a;for(let y=0;y<c;y++){let w=y*h-r;m.push(w,-g,0),v.push(0,0,1),x.push(y/o),x.push(1-u/l)}}for(let u=0;u<l;u++)for(let g=0;g<o;g++){let y=g+c*u,w=g+c*(u+1),_=g+1+c*(u+1),S=g+1+c*u;p.push(y,w,S),p.push(w,_,S)}this.setIndex(p),this.setAttribute("position",new st(m,3)),this.setAttribute("normal",new st(v,3)),this.setAttribute("uv",new st(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ji=class n extends bt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],d=[],h=e,f=(t-e)/s,p=new $,m=new Fe;for(let v=0;v<=s;v++){for(let x=0;x<=i;x++){let u=r+x/i*a;p.x=h*Math.cos(u),p.y=h*Math.sin(u),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,d.push(m.x,m.y)}h+=f}for(let v=0;v<s;v++){let x=v*(i+1);for(let u=0;u<i;u++){let g=u+x,y=g,w=g+i+1,_=g+i+2,S=g+1;o.push(y,w,S),o.push(w,_,S)}}this.setIndex(o),this.setAttribute("position",new st(l,3)),this.setAttribute("normal",new st(c,3)),this.setAttribute("uv",new st(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var wi=class n extends bt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,d=[],h=new $,f=new $,p=[],m=[],v=[],x=[];for(let u=0;u<=i;u++){let g=[],y=u/i,w=0;u===0&&a===0?w=.5/t:u===i&&l===Math.PI&&(w=-.5/t);for(let _=0;_<=t;_++){let S=_/t;h.x=-e*Math.cos(s+S*r)*Math.sin(a+y*o),h.y=e*Math.cos(a+y*o),h.z=e*Math.sin(s+S*r)*Math.sin(a+y*o),m.push(h.x,h.y,h.z),f.copy(h).normalize(),v.push(f.x,f.y,f.z),x.push(S+w,1-y),g.push(c++)}d.push(g)}for(let u=0;u<i;u++)for(let g=0;g<t;g++){let y=d[u][g+1],w=d[u][g],_=d[u+1][g],S=d[u+1][g+1];(u!==0||a>0)&&p.push(y,w,S),(u!==i-1||l<Math.PI)&&p.push(w,_,S)}this.setIndex(p),this.setAttribute("position",new st(m,3)),this.setAttribute("normal",new st(v,3)),this.setAttribute("uv",new st(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Wr=class n extends bt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],d=new $,h=new $,f=new $;for(let p=0;p<=i;p++)for(let m=0;m<=s;m++){let v=m/s*r,x=p/i*Math.PI*2;h.x=(e+t*Math.cos(x))*Math.cos(v),h.y=(e+t*Math.cos(x))*Math.sin(v),h.z=t*Math.sin(x),o.push(h.x,h.y,h.z),d.x=e*Math.cos(v),d.y=e*Math.sin(v),f.subVectors(h,d).normalize(),l.push(f.x,f.y,f.z),c.push(m/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=s;m++){let v=(s+1)*p+m-1,x=(s+1)*(p-1)+m-1,u=(s+1)*(p-1)+m,g=(s+1)*p+m;a.push(v,x,g),a.push(x,u,g)}this.setIndex(a),this.setAttribute("position",new st(o,3)),this.setAttribute("normal",new st(l,3)),this.setAttribute("uv",new st(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var ul=class extends Zi{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Je(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}},Wc=class extends Qt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Hn=class extends Zi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Je(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xp,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var qc=class extends Zi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=bm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Xc=class extends Zi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var qr=class extends bi{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function Ec(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var Xr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Yc=class extends Xr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Hf,endingEnd:Hf}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Vf:r=e,o=2*t-i;break;case Gf:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Vf:a=e,l=2*i-t;break;case Gf:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,m=(i-t)/(s-t),v=m*m,x=v*m,u=-f*x+2*f*v-f*m,g=(1+f)*x+(-1.5-2*f)*v+(-.5+f)*m+1,y=(-1-p)*x+(1.5+p)*v+.5*m,w=p*x-p*v;for(let _=0;_!==o;++_)r[_]=u*a[d+_]+g*a[c+_]+y*a[l+_]+w*a[h+_];return r}},jc=class extends Xr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(i-t)/(s-t),h=1-d;for(let f=0;f!==o;++f)r[f]=a[c+f]*h+a[l+f]*d;return r}},Zc=class extends Xr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},_i=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ec(t,this.TimeBufferType),this.values=Ec(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Ec(e.times,Array),values:Ec(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Zc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new jc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Yc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ho:t=this.InterpolantFactoryMethodDiscrete;break;case kc:t=this.InterpolantFactoryMethodLinear;break;case Tc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return dt("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ho;case this.InterpolantFactoryMethodLinear:return kc;case this.InterpolantFactoryMethodSmooth:return Tc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ft("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ft("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ft("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ft("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Vx(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ft("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Tc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{let h=o*i,f=h-i,p=h+i;for(let m=0;m!==i;++m){let v=t[h+m];if(v!==t[f+m]||v!==t[p+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};_i.prototype.ValueTypeName="";_i.prototype.TimeBufferType=Float32Array;_i.prototype.ValueBufferType=Float32Array;_i.prototype.DefaultInterpolation=kc;var cr=class extends _i{constructor(e,t,i){super(e,t,i)}};cr.prototype.ValueTypeName="bool";cr.prototype.ValueBufferType=Array;cr.prototype.DefaultInterpolation=Ho;cr.prototype.InterpolantFactoryMethodLinear=void 0;cr.prototype.InterpolantFactoryMethodSmooth=void 0;var Jc=class extends _i{constructor(e,t,i,s){super(e,t,i,s)}};Jc.prototype.ValueTypeName="color";var Kc=class extends _i{constructor(e,t,i,s){super(e,t,i,s)}};Kc.prototype.ValueTypeName="number";var Qc=class extends Xr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let d=c+o;c!==d;c+=4)Wn.slerpFlat(r,0,a,c-o,a,c,l);return r}},ml=class extends _i{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Qc(this.times,this.values,this.getValueSize(),e)}};ml.prototype.ValueTypeName="quaternion";ml.prototype.InterpolantFactoryMethodSmooth=void 0;var dr=class extends _i{constructor(e,t,i){super(e,t,i)}};dr.prototype.ValueTypeName="string";dr.prototype.ValueBufferType=Array;dr.prototype.DefaultInterpolation=Ho;dr.prototype.InterpolantFactoryMethodLinear=void 0;dr.prototype.InterpolantFactoryMethodSmooth=void 0;var ed=class extends _i{constructor(e,t,i,s){super(e,t,i,s)}};ed.prototype.ValueTypeName="vector";var Ac={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},td=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,f=c.length;h<f;h+=2){let p=c[h],m=c[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Nm=new td,ja=class{constructor(e){this.manager=e!==void 0?e:Nm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ja.DEFAULT_MATERIAL_NAME="__DEFAULT";var Na=new WeakMap,nd=class extends ja{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ac.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=Na.get(a);h===void 0&&(h=[],Na.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=Ua("img");function l(){d(),t&&t(this);let h=Na.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onLoad&&p.onLoad(this)}Na.delete(this),r.manager.itemEnd(e)}function c(h){d(),s&&s(h),Ac.remove(`image:${e}`);let f=Na.get(this)||[];for(let p=0;p<f.length;p++){let m=f[p];m.onError&&m.onError(h)}Na.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ac.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var gl=class extends ja{constructor(e){super(e)}load(e,t,i,s){let r=new qn,a=new nd(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},Za=class extends Mn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Je(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Vs=class extends Za{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Mn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Je(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},zf=new Tt,J0=new $,K0=new $,Jf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.mapType=ci,this.map=null,this.mapPass=null,this.matrix=new Tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Wa,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new Kt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;J0.setFromMatrixPosition(e.matrixWorld),t.position.copy(J0),K0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(K0),t.updateMatrixWorld(),zf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(zf,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(zf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Ja=class extends Yo{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Kf=class extends Jf{constructor(){super(new Ja(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ui=class extends Za{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Mn.DEFAULT_UP),this.updateMatrix(),this.target=new Mn,this.shadow=new Kf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},xl=class extends Za{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var id=class extends nn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Sp="\\[\\]\\.:\\/",Q2=new RegExp("["+Sp+"]","g"),Ep="[^"+Sp+"]",ev="[^"+Sp.replace("\\.","")+"]",tv=/((?:WC+[\/:])*)/.source.replace("WC",Ep),nv=/(WCOD+)?/.source.replace("WCOD",ev),iv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ep),sv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ep),rv=new RegExp("^"+tv+nv+iv+sv+"$"),av=["material","materials","bones","map"],Qf=class{constructor(e,t,i){let s=i||Zt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Zt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Q2,"")}static parseTrackName(e){let t=rv.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);av.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){dt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){ft("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ft("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ft("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ft("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ft("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ft("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ft("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;ft("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ft("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ft("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Zt.Composite=Qf;Zt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Zt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Zt.prototype.GetterByBindingType=[Zt.prototype._getValue_direct,Zt.prototype._getValue_array,Zt.prototype._getValue_arrayElement,Zt.prototype._getValue_toArray];Zt.prototype.SetterByBindingTypeAndVersioning=[[Zt.prototype._setValue_direct,Zt.prototype._setValue_direct_setNeedsUpdate,Zt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Zt.prototype._setValue_array,Zt.prototype._setValue_array_setNeedsUpdate,Zt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Zt.prototype._setValue_arrayElement,Zt.prototype._setValue_arrayElement_setNeedsUpdate,Zt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Zt.prototype._setValue_fromArray,Zt.prototype._setValue_fromArray_setNeedsUpdate,Zt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var W5=new Float32Array(1);function Tp(n,e,t,i){let s=ov(i);switch(t){case mp:return n*e;case xs:return n*e/s.components*s.byteLength;case yd:return n*e/s.components*s.byteLength;case jr:return n*e*2/s.components*s.byteLength;case wd:return n*e*2/s.components*s.byteLength;case gp:return n*e*3/s.components*s.byteLength;case di:return n*e*4/s.components*s.byteLength;case _d:return n*e*4/s.components*s.byteLength;case wl:case _l:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ml:case Sl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Sd:case Td:return Math.max(n,16)*Math.max(e,8)/4;case Md:case Ed:return Math.max(n,8)*Math.max(e,8)/2;case Ad:case Rd:case Id:case kd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Cd:case Pd:case Ld:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Dd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Nd:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Od:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Fd:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ud:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Bd:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case zd:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Hd:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Vd:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Gd:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case $d:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Wd:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case qd:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Xd:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Yd:case jd:case Zd:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Jd:case Kd:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Qd:case eh:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ov(n){switch(n){case ci:case hp:return{byteLength:1,components:1};case Qa:case fp:case gs:return{byteLength:2,components:1};case vd:case bd:return{byteLength:2,components:4};case es:case xd:case zi:return{byteLength:4,components:1};case pp:case up:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?dt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function sg(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function cv(n){let e=new WeakMap;function t(o,l){let c=o.array,d=o.usage,h=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){let d=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,m)=>p.start-m.start);let f=0;for(let p=1;p<h.length;p++){let m=h[f],v=h[p];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++f,h[f]=v)}h.length=f+1;for(let p=0,m=h.length;p<m;p++){let v=h[p];n.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var dv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,hv=`#ifdef USE_ALPHAHASH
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
#endif`,fv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,pv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,uv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,mv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,gv=`#ifdef USE_AOMAP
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
#endif`,xv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vv=`#ifdef USE_BATCHING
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
#endif`,bv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_v=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Mv=`#ifdef USE_IRIDESCENCE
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
#endif`,Sv=`#ifdef USE_BUMPMAP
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
#endif`,Ev=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Tv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Av=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Rv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Cv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Iv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,kv=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Lv=`#define PI 3.141592653589793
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
} // validated`,Dv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Nv=`vec3 transformedNormal = objectNormal;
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
#endif`,Ov=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Uv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Bv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,zv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Hv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Vv=`#ifdef USE_ENVMAP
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
#endif`,Gv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,$v=`#ifdef USE_ENVMAP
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
#endif`,Wv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,qv=`#ifdef USE_ENVMAP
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
#endif`,Xv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Yv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,jv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jv=`#ifdef USE_GRADIENTMAP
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
}`,Kv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Qv=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,eb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,tb=`uniform bool receiveShadow;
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
#endif`,nb=`#ifdef USE_ENVMAP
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
#endif`,ib=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,sb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,rb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ab=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ob=`PhysicalMaterial material;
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
#endif`,lb=`uniform sampler2D dfgLUT;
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
}`,cb=`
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
#endif`,db=`#if defined( RE_IndirectDiffuse )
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
#endif`,hb=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ub=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,gb=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vb=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,bb=`#if defined( USE_POINTS_UV )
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
#endif`,yb=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wb=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_b=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Mb=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Sb=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Eb=`#ifdef USE_MORPHTARGETS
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
#endif`,Tb=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ab=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Rb=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Cb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ib=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,kb=`#ifndef FLAT_SHADED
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
#endif`,Lb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Db=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Nb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ob=`#ifdef USE_IRIDESCENCEMAP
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
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ub=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Bb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,zb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Gb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,$b=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Wb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,qb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xb=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Yb=`float getShadowMask() {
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
}`,jb=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zb=`#ifdef USE_SKINNING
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
#endif`,Jb=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kb=`#ifdef USE_SKINNING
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
#endif`,Qb=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ey=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ty=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ny=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,iy=`#ifdef USE_TRANSMISSION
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
#endif`,sy=`#ifdef USE_TRANSMISSION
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
#endif`,ry=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ay=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,oy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ly=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,cy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dy=`uniform sampler2D t2D;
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
}`,hy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fy=`#ifdef ENVMAP_TYPE_CUBE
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
}`,py=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,uy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,my=`#include <common>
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
}`,gy=`#if DEPTH_PACKING == 3200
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
}`,xy=`#define DISTANCE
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
}`,vy=`#define DISTANCE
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
}`,by=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wy=`uniform float scale;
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
}`,_y=`uniform vec3 diffuse;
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
}`,My=`#include <common>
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
}`,Sy=`uniform vec3 diffuse;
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
}`,Ey=`#define LAMBERT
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
}`,Ty=`#define LAMBERT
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
}`,Ay=`#define MATCAP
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
}`,Ry=`#define MATCAP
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
}`,Cy=`#define NORMAL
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
}`,Iy=`#define NORMAL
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
}`,ky=`#define PHONG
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
}`,Ly=`#define STANDARD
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
}`,Dy=`#define STANDARD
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
}`,Ny=`#define TOON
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
}`,Oy=`#define TOON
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
}`,Uy=`uniform vec3 diffuse;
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
}`,By=`#include <common>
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
}`,zy=`uniform vec3 color;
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
}`,Hy=`uniform float rotation;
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
}`,Vy=`uniform vec3 diffuse;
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
}`,_t={alphahash_fragment:dv,alphahash_pars_fragment:hv,alphamap_fragment:fv,alphamap_pars_fragment:pv,alphatest_fragment:uv,alphatest_pars_fragment:mv,aomap_fragment:gv,aomap_pars_fragment:xv,batching_pars_vertex:vv,batching_vertex:bv,begin_vertex:yv,beginnormal_vertex:wv,bsdfs:_v,iridescence_fragment:Mv,bumpmap_pars_fragment:Sv,clipping_planes_fragment:Ev,clipping_planes_pars_fragment:Tv,clipping_planes_pars_vertex:Av,clipping_planes_vertex:Rv,color_fragment:Cv,color_pars_fragment:Iv,color_pars_vertex:kv,color_vertex:Pv,common:Lv,cube_uv_reflection_fragment:Dv,defaultnormal_vertex:Nv,displacementmap_pars_vertex:Ov,displacementmap_vertex:Fv,emissivemap_fragment:Uv,emissivemap_pars_fragment:Bv,colorspace_fragment:zv,colorspace_pars_fragment:Hv,envmap_fragment:Vv,envmap_common_pars_fragment:Gv,envmap_pars_fragment:$v,envmap_pars_vertex:Wv,envmap_physical_pars_fragment:nb,envmap_vertex:qv,fog_vertex:Xv,fog_pars_vertex:Yv,fog_fragment:jv,fog_pars_fragment:Zv,gradientmap_pars_fragment:Jv,lightmap_pars_fragment:Kv,lights_lambert_fragment:Qv,lights_lambert_pars_fragment:eb,lights_pars_begin:tb,lights_toon_fragment:ib,lights_toon_pars_fragment:sb,lights_phong_fragment:rb,lights_phong_pars_fragment:ab,lights_physical_fragment:ob,lights_physical_pars_fragment:lb,lights_fragment_begin:cb,lights_fragment_maps:db,lights_fragment_end:hb,logdepthbuf_fragment:fb,logdepthbuf_pars_fragment:pb,logdepthbuf_pars_vertex:ub,logdepthbuf_vertex:mb,map_fragment:gb,map_pars_fragment:xb,map_particle_fragment:vb,map_particle_pars_fragment:bb,metalnessmap_fragment:yb,metalnessmap_pars_fragment:wb,morphinstance_vertex:_b,morphcolor_vertex:Mb,morphnormal_vertex:Sb,morphtarget_pars_vertex:Eb,morphtarget_vertex:Tb,normal_fragment_begin:Ab,normal_fragment_maps:Rb,normal_pars_fragment:Cb,normal_pars_vertex:Ib,normal_vertex:kb,normalmap_pars_fragment:Pb,clearcoat_normal_fragment_begin:Lb,clearcoat_normal_fragment_maps:Db,clearcoat_pars_fragment:Nb,iridescence_pars_fragment:Ob,opaque_fragment:Fb,packing:Ub,premultiplied_alpha_fragment:Bb,project_vertex:zb,dithering_fragment:Hb,dithering_pars_fragment:Vb,roughnessmap_fragment:Gb,roughnessmap_pars_fragment:$b,shadowmap_pars_fragment:Wb,shadowmap_pars_vertex:qb,shadowmap_vertex:Xb,shadowmask_pars_fragment:Yb,skinbase_vertex:jb,skinning_pars_vertex:Zb,skinning_vertex:Jb,skinnormal_vertex:Kb,specularmap_fragment:Qb,specularmap_pars_fragment:ey,tonemapping_fragment:ty,tonemapping_pars_fragment:ny,transmission_fragment:iy,transmission_pars_fragment:sy,uv_pars_fragment:ry,uv_pars_vertex:ay,uv_vertex:oy,worldpos_vertex:ly,background_vert:cy,background_frag:dy,backgroundCube_vert:hy,backgroundCube_frag:fy,cube_vert:py,cube_frag:uy,depth_vert:my,depth_frag:gy,distance_vert:xy,distance_frag:vy,equirect_vert:by,equirect_frag:yy,linedashed_vert:wy,linedashed_frag:_y,meshbasic_vert:My,meshbasic_frag:Sy,meshlambert_vert:Ey,meshlambert_frag:Ty,meshmatcap_vert:Ay,meshmatcap_frag:Ry,meshnormal_vert:Cy,meshnormal_frag:Iy,meshphong_vert:ky,meshphong_frag:Py,meshphysical_vert:Ly,meshphysical_frag:Dy,meshtoon_vert:Ny,meshtoon_frag:Oy,points_vert:Fy,points_frag:Uy,shadow_vert:By,shadow_frag:zy,sprite_vert:Hy,sprite_frag:Vy},We={common:{diffuse:{value:new Je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new vt},alphaMap:{value:null},alphaMapTransform:{value:new vt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new vt}},envmap:{envMap:{value:null},envMapRotation:{value:new vt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new vt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new vt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new vt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new vt},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new vt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new vt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new vt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new vt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new vt},alphaTest:{value:0},uvTransform:{value:new vt}},sprite:{diffuse:{value:new Je(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new vt},alphaMap:{value:null},alphaMapTransform:{value:new vt},alphaTest:{value:0}}},bs={basic:{uniforms:Xn([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.fog]),vertexShader:_t.meshbasic_vert,fragmentShader:_t.meshbasic_frag},lambert:{uniforms:Xn([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.fog,We.lights,{emissive:{value:new Je(0)}}]),vertexShader:_t.meshlambert_vert,fragmentShader:_t.meshlambert_frag},phong:{uniforms:Xn([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.fog,We.lights,{emissive:{value:new Je(0)},specular:{value:new Je(1118481)},shininess:{value:30}}]),vertexShader:_t.meshphong_vert,fragmentShader:_t.meshphong_frag},standard:{uniforms:Xn([We.common,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.roughnessmap,We.metalnessmap,We.fog,We.lights,{emissive:{value:new Je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:_t.meshphysical_vert,fragmentShader:_t.meshphysical_frag},toon:{uniforms:Xn([We.common,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.gradientmap,We.fog,We.lights,{emissive:{value:new Je(0)}}]),vertexShader:_t.meshtoon_vert,fragmentShader:_t.meshtoon_frag},matcap:{uniforms:Xn([We.common,We.bumpmap,We.normalmap,We.displacementmap,We.fog,{matcap:{value:null}}]),vertexShader:_t.meshmatcap_vert,fragmentShader:_t.meshmatcap_frag},points:{uniforms:Xn([We.points,We.fog]),vertexShader:_t.points_vert,fragmentShader:_t.points_frag},dashed:{uniforms:Xn([We.common,We.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:_t.linedashed_vert,fragmentShader:_t.linedashed_frag},depth:{uniforms:Xn([We.common,We.displacementmap]),vertexShader:_t.depth_vert,fragmentShader:_t.depth_frag},normal:{uniforms:Xn([We.common,We.bumpmap,We.normalmap,We.displacementmap,{opacity:{value:1}}]),vertexShader:_t.meshnormal_vert,fragmentShader:_t.meshnormal_frag},sprite:{uniforms:Xn([We.sprite,We.fog]),vertexShader:_t.sprite_vert,fragmentShader:_t.sprite_frag},background:{uniforms:{uvTransform:{value:new vt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:_t.background_vert,fragmentShader:_t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new vt}},vertexShader:_t.backgroundCube_vert,fragmentShader:_t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:_t.cube_vert,fragmentShader:_t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:_t.equirect_vert,fragmentShader:_t.equirect_frag},distance:{uniforms:Xn([We.common,We.displacementmap,{referencePosition:{value:new $},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:_t.distance_vert,fragmentShader:_t.distance_frag},shadow:{uniforms:Xn([We.lights,We.fog,{color:{value:new Je(0)},opacity:{value:1}}]),vertexShader:_t.shadow_vert,fragmentShader:_t.shadow_frag}};bs.physical={uniforms:Xn([bs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new vt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new vt},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new vt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new vt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new vt},sheen:{value:0},sheenColor:{value:new Je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new vt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new vt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new vt},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new vt},attenuationDistance:{value:0},attenuationColor:{value:new Je(0)},specularColor:{value:new Je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new vt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new vt},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new vt}}]),vertexShader:_t.meshphysical_vert,fragmentShader:_t.meshphysical_frag};var ih={r:0,b:0,g:0},Kr=new vi,Gy=new Tt;function $y(n,e,t,i,s,r,a){let o=new Je(0),l=r===!0?0:1,c,d,h=null,f=0,p=null;function m(y){let w=y.isScene===!0?y.background:null;return w&&w.isTexture&&(w=(y.backgroundBlurriness>0?t:e).get(w)),w}function v(y){let w=!1,_=m(y);_===null?u(o,l):_&&_.isColor&&(u(_,1),w=!0);let S=n.xr.getEnvironmentBlendMode();S==="additive"?i.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||w)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function x(y,w){let _=m(w);_&&(_.isCubeTexture||_.mapping===bl)?(d===void 0&&(d=new ot(new fs(1,1,1),new Qt({name:"BackgroundCubeMaterial",uniforms:Jr(bs.backgroundCube.uniforms),vertexShader:bs.backgroundCube.vertexShader,fragmentShader:bs.backgroundCube.fragmentShader,side:Vn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(S,A,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Kr.copy(w.backgroundRotation),Kr.x*=-1,Kr.y*=-1,Kr.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Kr.y*=-1,Kr.z*=-1),d.material.uniforms.envMap.value=_,d.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Gy.makeRotationFromEuler(Kr)),d.material.toneMapped=Ct.getTransfer(_.colorSpace)!==Ut,(h!==_||f!==_.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),d.layers.enableAll(),y.unshift(d,d.geometry,d.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ot(new li(2,2),new Qt({name:"BackgroundMaterial",uniforms:Jr(bs.background.uniforms),vertexShader:bs.background.vertexShader,fragmentShader:bs.background.fragmentShader,side:ds,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=Ct.getTransfer(_.colorSpace)!==Ut,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function u(y,w){y.getRGB(ih,_p(n)),i.buffers.color.setClear(ih.r,ih.g,ih.b,w,a)}function g(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,w=1){o.set(y),l=w,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,u(o,l)},render:v,addToRenderList:x,dispose:g}}function Wy(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(E,P,R,M,C){let D=!1,L=h(M,R,P);r!==L&&(r=L,c(r.object)),D=p(E,M,R,C),D&&m(E,M,R,C),C!==null&&e.update(C,n.ELEMENT_ARRAY_BUFFER),(D||a)&&(a=!1,w(E,P,R,M),C!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(C).buffer))}function l(){return n.createVertexArray()}function c(E){return n.bindVertexArray(E)}function d(E){return n.deleteVertexArray(E)}function h(E,P,R){let M=R.wireframe===!0,C=i[E.id];C===void 0&&(C={},i[E.id]=C);let D=C[P.id];D===void 0&&(D={},C[P.id]=D);let L=D[M];return L===void 0&&(L=f(l()),D[M]=L),L}function f(E){let P=[],R=[],M=[];for(let C=0;C<t;C++)P[C]=0,R[C]=0,M[C]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:R,attributeDivisors:M,object:E,attributes:{},index:null}}function p(E,P,R,M){let C=r.attributes,D=P.attributes,L=0,O=R.getAttributes();for(let B in O)if(O[B].location>=0){let V=C[B],H=D[B];if(H===void 0&&(B==="instanceMatrix"&&E.instanceMatrix&&(H=E.instanceMatrix),B==="instanceColor"&&E.instanceColor&&(H=E.instanceColor)),V===void 0||V.attribute!==H||H&&V.data!==H.data)return!0;L++}return r.attributesNum!==L||r.index!==M}function m(E,P,R,M){let C={},D=P.attributes,L=0,O=R.getAttributes();for(let B in O)if(O[B].location>=0){let V=D[B];V===void 0&&(B==="instanceMatrix"&&E.instanceMatrix&&(V=E.instanceMatrix),B==="instanceColor"&&E.instanceColor&&(V=E.instanceColor));let H={};H.attribute=V,V&&V.data&&(H.data=V.data),C[B]=H,L++}r.attributes=C,r.attributesNum=L,r.index=M}function v(){let E=r.newAttributes;for(let P=0,R=E.length;P<R;P++)E[P]=0}function x(E){u(E,0)}function u(E,P){let R=r.newAttributes,M=r.enabledAttributes,C=r.attributeDivisors;R[E]=1,M[E]===0&&(n.enableVertexAttribArray(E),M[E]=1),C[E]!==P&&(n.vertexAttribDivisor(E,P),C[E]=P)}function g(){let E=r.newAttributes,P=r.enabledAttributes;for(let R=0,M=P.length;R<M;R++)P[R]!==E[R]&&(n.disableVertexAttribArray(R),P[R]=0)}function y(E,P,R,M,C,D,L){L===!0?n.vertexAttribIPointer(E,P,R,C,D):n.vertexAttribPointer(E,P,R,M,C,D)}function w(E,P,R,M){v();let C=M.attributes,D=R.getAttributes(),L=P.defaultAttributeValues;for(let O in D){let B=D[O];if(B.location>=0){let U=C[O];if(U===void 0&&(O==="instanceMatrix"&&E.instanceMatrix&&(U=E.instanceMatrix),O==="instanceColor"&&E.instanceColor&&(U=E.instanceColor)),U!==void 0){let V=U.normalized,H=U.itemSize,ge=e.get(U);if(ge===void 0)continue;let se=ge.buffer,pe=ge.type,Ce=ge.bytesPerElement,J=pe===n.INT||pe===n.UNSIGNED_INT||U.gpuType===xd;if(U.isInterleavedBufferAttribute){let Z=U.data,X=Z.stride,ue=U.offset;if(Z.isInstancedInterleavedBuffer){for(let fe=0;fe<B.locationSize;fe++)u(B.location+fe,Z.meshPerAttribute);E.isInstancedMesh!==!0&&M._maxInstanceCount===void 0&&(M._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let fe=0;fe<B.locationSize;fe++)x(B.location+fe);n.bindBuffer(n.ARRAY_BUFFER,se);for(let fe=0;fe<B.locationSize;fe++)y(B.location+fe,H/B.locationSize,pe,V,X*Ce,(ue+H/B.locationSize*fe)*Ce,J)}else{if(U.isInstancedBufferAttribute){for(let Z=0;Z<B.locationSize;Z++)u(B.location+Z,U.meshPerAttribute);E.isInstancedMesh!==!0&&M._maxInstanceCount===void 0&&(M._maxInstanceCount=U.meshPerAttribute*U.count)}else for(let Z=0;Z<B.locationSize;Z++)x(B.location+Z);n.bindBuffer(n.ARRAY_BUFFER,se);for(let Z=0;Z<B.locationSize;Z++)y(B.location+Z,H/B.locationSize,pe,V,H*Ce,H/B.locationSize*Z*Ce,J)}}else if(L!==void 0){let V=L[O];if(V!==void 0)switch(V.length){case 2:n.vertexAttrib2fv(B.location,V);break;case 3:n.vertexAttrib3fv(B.location,V);break;case 4:n.vertexAttrib4fv(B.location,V);break;default:n.vertexAttrib1fv(B.location,V)}}}}g()}function _(){I();for(let E in i){let P=i[E];for(let R in P){let M=P[R];for(let C in M)d(M[C].object),delete M[C];delete P[R]}delete i[E]}}function S(E){if(i[E.id]===void 0)return;let P=i[E.id];for(let R in P){let M=P[R];for(let C in M)d(M[C].object),delete M[C];delete P[R]}delete i[E.id]}function A(E){for(let P in i){let R=i[P];if(R[E.id]===void 0)continue;let M=R[E.id];for(let C in M)d(M[C].object),delete M[C];delete R[E.id]}}function I(){b(),a=!0,r!==s&&(r=s,c(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:b,dispose:_,releaseStatesOfGeometry:S,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:x,disableUnusedAttributes:g}}function qy(n,e,t){let i;function s(c){i=c}function r(c,d){n.drawArrays(i,c,d),t.update(d,i,1)}function a(c,d,h){h!==0&&(n.drawArraysInstanced(i,c,d,h),t.update(d,i,h))}function o(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,d,0,h);let p=0;for(let m=0;m<h;m++)p+=d[m];t.update(p,i,1)}function l(c,d,h,f){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)a(c[m],d[m],f[m]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,d,0,f,0,h);let m=0;for(let v=0;v<h;v++)m+=d[v]*f[v];t.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Xy(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==di&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let I=A===gs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==ci&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==zi&&!I)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(dt("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),g=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:x,maxAttributes:u,maxVertexUniforms:g,maxVaryings:y,maxFragmentUniforms:w,maxSamples:_,samples:S}}function Yy(n){let e=this,t=null,i=0,s=!1,r=!1,a=new cs,o=new vt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let p=h.length!==0||f||i!==0||s;return s=f,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=d(h,f,0)},this.setState=function(h,f,p){let m=h.clippingPlanes,v=h.clipIntersection,x=h.clipShadows,u=n.get(h);if(!s||m===null||m.length===0||r&&!x)r?d(null):c();else{let g=r?0:i,y=g*4,w=u.clippingState||null;l.value=w,w=d(m,f,y,p);for(let _=0;_!==y;++_)w[_]=t[_];u.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=g}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,f,p,m){let v=h!==null?h.length:0,x=null;if(v!==0){if(x=l.value,m!==!0||x===null){let u=p+v*4,g=f.matrixWorldInverse;o.getNormalMatrix(g),(x===null||x.length<u)&&(x=new Float32Array(u));for(let y=0,w=p;y!==v;++y,w+=4)a.copy(h[y]).applyMatrix4(g,o),a.normal.toArray(x,w),x[w+3]=a.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,x}}function jy(n){let e=new WeakMap;function t(a,o){return o===ud?a.mapping=fr:o===md&&(a.mapping=Yr),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===ud||o===md)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Zo(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var ur=4,Om=[.125,.215,.35,.446,.526,.582],ea=20,Zy=256,Tl=new Ja,Fm=new Je,Ap=null,Rp=0,Cp=0,Ip=!1,Jy=new $,rh=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=Jy}=r;Ap=this._renderer.getRenderTarget(),Rp=this._renderer.getActiveCubeFace(),Cp=this._renderer.getActiveMipmapLevel(),Ip=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Bm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Ap,Rp,Cp),this._renderer.xr.enabled=Ip,e.scissorTest=!1,to(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===fr||e.mapping===Yr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ap=this._renderer.getRenderTarget(),Rp=this._renderer.getActiveCubeFace(),Cp=this._renderer.getActiveMipmapLevel(),Ip=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Wt,minFilter:Wt,generateMipmaps:!1,type:gs,format:di,colorSpace:Vr,depthBuffer:!1},s=Um(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Um(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Ky(r)),this._blurMaterial=ew(r,e,t),this._ggxMaterial=Qy(r,e,t)}return s}_compileMaterial(e){let t=new ot(new bt,e);this._renderer.compile(t,Tl)}_sceneToCubeUV(e,t,i,s,r){let l=new nn(90,1,t,i),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,p=h.toneMapping;h.getClearColor(Fm),h.toneMapping=Ki,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ot(new fs,new Zn({name:"PMREM.Background",side:Vn,depthWrite:!1,depthTest:!1})));let v=this._backgroundBox,x=v.material,u=!1,g=e.background;g?g.isColor&&(x.color.copy(g),e.background=null,u=!0):(x.color.copy(Fm),u=!0);for(let y=0;y<6;y++){let w=y%3;w===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+d[y],r.y,r.z)):w===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+d[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+d[y]));let _=this._cubeSize;to(s,w*_,y>2?_:0,_,_),h.setRenderTarget(s),u&&h.render(v,l),h.render(e,l)}h.toneMapping=p,h.autoClear=f,e.background=g}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===fr||e.mapping===Yr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=zm()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Bm());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;to(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,Tl)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(c*c-d*d),f=0+c*1.25,p=h*f,{_lodMax:m}=this,v=this._sizeLods[i],x=3*v*(i>m-ur?i-m+ur:0),u=4*(this._cubeSize-v);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=m-t,to(r,x,u,3*v,2*v),s.setRenderTarget(r),s.render(o,Tl),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,to(e,x,u,3*v,2*v),s.setRenderTarget(e),s.render(o,Tl)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&ft("blur direction must be either latitudinal or longitudinal!");let d=3,h=this._lodMeshes[s];h.material=c;let f=c.uniforms,p=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ea-1),v=r/m,x=isFinite(r)?1+Math.floor(d*v):ea;x>ea&&dt(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${ea}`);let u=[],g=0;for(let A=0;A<ea;++A){let I=A/v,b=Math.exp(-I*I/2);u.push(b),A===0?g+=b:A<x&&(g+=2*b)}for(let A=0;A<u.length;A++)u[A]=u[A]/g;f.envMap.value=e.texture,f.samples.value=x,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:y}=this;f.dTheta.value=m,f.mipInt.value=y-i;let w=this._sizeLods[s],_=3*w*(s>y-ur?s-y+ur:0),S=4*(this._cubeSize-w);to(t,_,S,3*w,2*w),l.setRenderTarget(t),l.render(h,Tl)}};function Ky(n){let e=[],t=[],i=[],s=n,r=n-ur+1+Om.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-ur?l=Om[a-n+ur-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),d=-c,h=1+c,f=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,m=6,v=3,x=2,u=1,g=new Float32Array(v*m*p),y=new Float32Array(x*m*p),w=new Float32Array(u*m*p);for(let S=0;S<p;S++){let A=S%3*2/3-1,I=S>2?0:-1,b=[A,I,0,A+2/3,I,0,A+2/3,I+1,0,A,I,0,A+2/3,I+1,0,A,I+1,0];g.set(b,v*m*S),y.set(f,x*m*S);let E=[S,S,S,S,S,S];w.set(E,u*m*S)}let _=new bt;_.setAttribute("position",new _n(g,v)),_.setAttribute("uv",new _n(y,x)),_.setAttribute("faceIndex",new _n(w,u)),i.push(new ot(_,null)),s>ur&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Um(n,e,t){let i=new xi(n,e,t);return i.texture.mapping=bl,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function to(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Qy(n,e,t){return new Qt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Zy,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:ah(),fragmentShader:`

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
		`,blending:us,depthTest:!1,depthWrite:!1})}function ew(n,e,t){let i=new Float32Array(ea),s=new $(0,1,0);return new Qt({name:"SphericalGaussianBlur",defines:{n:ea,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ah(),fragmentShader:`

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
		`,blending:us,depthTest:!1,depthWrite:!1})}function Bm(){return new Qt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ah(),fragmentShader:`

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
		`,blending:us,depthTest:!1,depthWrite:!1})}function zm(){return new Qt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ah(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:us,depthTest:!1,depthWrite:!1})}function ah(){return`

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
	`}function tw(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===ud||l===md,d=l===fr||l===Yr;if(c||d){let h=e.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new rh(n)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return c&&p&&p.height>0||d&&p&&s(p)?(t===null&&(t=new rh(n)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0,c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function nw(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&za("WebGLRenderer: "+i+" extension not supported."),s}}}function iw(n,e,t,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let m in f.attributes)e.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(h){let f=h.attributes;for(let p in f)e.update(f[p],n.ARRAY_BUFFER)}function c(h){let f=[],p=h.index,m=h.attributes.position,v=0;if(p!==null){let g=p.array;v=p.version;for(let y=0,w=g.length;y<w;y+=3){let _=g[y+0],S=g[y+1],A=g[y+2];f.push(_,S,S,A,A,_)}}else if(m!==void 0){let g=m.array;v=m.version;for(let y=0,w=g.length/3-1;y<w;y+=3){let _=y+0,S=y+1,A=y+2;f.push(_,S,S,A,A,_)}}else return;let x=new(bp(f)?Xo:qo)(f,1);x.version=v;let u=r.get(h);u&&e.remove(u),r.set(h,x)}function d(h){let f=r.get(h);if(f){let p=h.index;p!==null&&f.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function sw(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,p){n.drawElements(i,p,r,f*a),t.update(p,i,1)}function c(f,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,f*a,m),t.update(p,i,m))}function d(f,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,m);let x=0;for(let u=0;u<m;u++)x+=p[u];t.update(x,i,1)}function h(f,p,m,v){if(m===0)return;let x=e.get("WEBGL_multi_draw");if(x===null)for(let u=0;u<f.length;u++)c(f[u]/a,p[u],v[u]);else{x.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,v,0,m);let u=0;for(let g=0;g<m;g++)u+=p[g]*v[g];t.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function rw(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ft("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function aw(n,e,t){let i=new WeakMap,s=new Kt;function r(a,o,l){let c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,f=i.get(o);if(f===void 0||f.count!==h){let b=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,x=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],g=o.morphAttributes.color||[],y=0;p===!0&&(y=1),m===!0&&(y=2),v===!0&&(y=3);let w=o.attributes.position.count*y,_=1;w>e.maxTextureSize&&(_=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let S=new Float32Array(w*_*4*h),A=new $o(S,w,_,h);A.type=zi,A.needsUpdate=!0;let I=y*4;for(let E=0;E<h;E++){let P=x[E],R=u[E],M=g[E],C=w*_*4*E;for(let D=0;D<P.count;D++){let L=D*I;p===!0&&(s.fromBufferAttribute(P,D),S[C+L+0]=s.x,S[C+L+1]=s.y,S[C+L+2]=s.z,S[C+L+3]=0),m===!0&&(s.fromBufferAttribute(R,D),S[C+L+4]=s.x,S[C+L+5]=s.y,S[C+L+6]=s.z,S[C+L+7]=0),v===!0&&(s.fromBufferAttribute(M,D),S[C+L+8]=s.x,S[C+L+9]=s.y,S[C+L+10]=s.z,S[C+L+11]=M.itemSize===4?s.w:1)}}f={count:h,texture:A,size:new Fe(w,_)},i.set(o,f),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function ow(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var lw={[sp]:"LINEAR_TONE_MAPPING",[rp]:"REINHARD_TONE_MAPPING",[ap]:"CINEON_TONE_MAPPING",[Qi]:"ACES_FILMIC_TONE_MAPPING",[lp]:"AGX_TONE_MAPPING",[cp]:"NEUTRAL_TONE_MAPPING",[op]:"CUSTOM_TONE_MAPPING"};function cw(n,e,t,i,s){let r=new xi(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new xi(e,t,{type:gs,depthBuffer:!1,stencilBuffer:!1}),o=new bt;o.setAttribute("position",new st([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new st([0,2,0,0,2,0],2));let l=new Wc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),c=new ot(o,l),d=new Ja(-1,1,1,-1,0,1),h=null,f=null,p=!1,m,v=null,x=[],u=!1;this.setSize=function(g,y){r.setSize(g,y),a.setSize(g,y);for(let w=0;w<x.length;w++){let _=x[w];_.setSize&&_.setSize(g,y)}},this.setEffects=function(g){x=g,u=x.length>0&&x[0].isRenderPass===!0;let y=r.width,w=r.height;for(let _=0;_<x.length;_++){let S=x[_];S.setSize&&S.setSize(y,w)}},this.begin=function(g,y){if(p||g.toneMapping===Ki&&x.length===0)return!1;if(v=y,y!==null){let w=y.width,_=y.height;(r.width!==w||r.height!==_)&&this.setSize(w,_)}return u===!1&&g.setRenderTarget(r),m=g.toneMapping,g.toneMapping=Ki,!0},this.hasRenderPass=function(){return u},this.end=function(g,y){g.toneMapping=m,p=!0;let w=r,_=a;for(let S=0;S<x.length;S++){let A=x[S];if(A.enabled!==!1&&(A.render(g,_,w,y),A.needsSwap!==!1)){let I=w;w=_,_=I}}if(h!==g.outputColorSpace||f!==g.toneMapping){h=g.outputColorSpace,f=g.toneMapping,l.defines={},Ct.getTransfer(h)===Ut&&(l.defines.SRGB_TRANSFER="");let S=lw[f];S&&(l.defines[S]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=w.texture,g.setRenderTarget(v),g.render(c,d),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var rg=new qn,Lp=new ar(1,1),ag=new $o,og=new Dc,lg=new jo,Hm=[],Vm=[],Gm=new Float32Array(16),$m=new Float32Array(9),Wm=new Float32Array(4);function io(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=Hm[s];if(r===void 0&&(r=new Float32Array(s),Hm[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Cn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function In(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function oh(n,e){let t=Vm[e];t===void 0&&(t=new Int32Array(e),Vm[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function dw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function hw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Cn(t,e))return;n.uniform2fv(this.addr,e),In(t,e)}}function fw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Cn(t,e))return;n.uniform3fv(this.addr,e),In(t,e)}}function pw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Cn(t,e))return;n.uniform4fv(this.addr,e),In(t,e)}}function uw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Cn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),In(t,e)}else{if(Cn(t,i))return;Wm.set(i),n.uniformMatrix2fv(this.addr,!1,Wm),In(t,i)}}function mw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Cn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),In(t,e)}else{if(Cn(t,i))return;$m.set(i),n.uniformMatrix3fv(this.addr,!1,$m),In(t,i)}}function gw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Cn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),In(t,e)}else{if(Cn(t,i))return;Gm.set(i),n.uniformMatrix4fv(this.addr,!1,Gm),In(t,i)}}function xw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function vw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Cn(t,e))return;n.uniform2iv(this.addr,e),In(t,e)}}function bw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Cn(t,e))return;n.uniform3iv(this.addr,e),In(t,e)}}function yw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Cn(t,e))return;n.uniform4iv(this.addr,e),In(t,e)}}function ww(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function _w(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Cn(t,e))return;n.uniform2uiv(this.addr,e),In(t,e)}}function Mw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Cn(t,e))return;n.uniform3uiv(this.addr,e),In(t,e)}}function Sw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Cn(t,e))return;n.uniform4uiv(this.addr,e),In(t,e)}}function Ew(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Lp.compareFunction=t.isReversedDepthBuffer()?nh:th,r=Lp):r=rg,t.setTexture2D(e||r,s)}function Tw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||og,s)}function Aw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||lg,s)}function Rw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||ag,s)}function Cw(n){switch(n){case 5126:return dw;case 35664:return hw;case 35665:return fw;case 35666:return pw;case 35674:return uw;case 35675:return mw;case 35676:return gw;case 5124:case 35670:return xw;case 35667:case 35671:return vw;case 35668:case 35672:return bw;case 35669:case 35673:return yw;case 5125:return ww;case 36294:return _w;case 36295:return Mw;case 36296:return Sw;case 35678:case 36198:case 36298:case 36306:case 35682:return Ew;case 35679:case 36299:case 36307:return Tw;case 35680:case 36300:case 36308:case 36293:return Aw;case 36289:case 36303:case 36311:case 36292:return Rw}}function Iw(n,e){n.uniform1fv(this.addr,e)}function kw(n,e){let t=io(e,this.size,2);n.uniform2fv(this.addr,t)}function Pw(n,e){let t=io(e,this.size,3);n.uniform3fv(this.addr,t)}function Lw(n,e){let t=io(e,this.size,4);n.uniform4fv(this.addr,t)}function Dw(n,e){let t=io(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Nw(n,e){let t=io(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Ow(n,e){let t=io(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Fw(n,e){n.uniform1iv(this.addr,e)}function Uw(n,e){n.uniform2iv(this.addr,e)}function Bw(n,e){n.uniform3iv(this.addr,e)}function zw(n,e){n.uniform4iv(this.addr,e)}function Hw(n,e){n.uniform1uiv(this.addr,e)}function Vw(n,e){n.uniform2uiv(this.addr,e)}function Gw(n,e){n.uniform3uiv(this.addr,e)}function $w(n,e){n.uniform4uiv(this.addr,e)}function Ww(n,e,t){let i=this.cache,s=e.length,r=oh(t,s);Cn(i,r)||(n.uniform1iv(this.addr,r),In(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Lp:a=rg;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function qw(n,e,t){let i=this.cache,s=e.length,r=oh(t,s);Cn(i,r)||(n.uniform1iv(this.addr,r),In(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||og,r[a])}function Xw(n,e,t){let i=this.cache,s=e.length,r=oh(t,s);Cn(i,r)||(n.uniform1iv(this.addr,r),In(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||lg,r[a])}function Yw(n,e,t){let i=this.cache,s=e.length,r=oh(t,s);Cn(i,r)||(n.uniform1iv(this.addr,r),In(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||ag,r[a])}function jw(n){switch(n){case 5126:return Iw;case 35664:return kw;case 35665:return Pw;case 35666:return Lw;case 35674:return Dw;case 35675:return Nw;case 35676:return Ow;case 5124:case 35670:return Fw;case 35667:case 35671:return Uw;case 35668:case 35672:return Bw;case 35669:case 35673:return zw;case 5125:return Hw;case 36294:return Vw;case 36295:return Gw;case 36296:return $w;case 35678:case 36198:case 36298:case 36306:case 35682:return Ww;case 35679:case 36299:case 36307:return qw;case 35680:case 36300:case 36308:case 36293:return Xw;case 36289:case 36303:case 36311:case 36292:return Yw}}var Dp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Cw(t.type)}},Np=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=jw(t.type)}},Op=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},kp=/(\w+)(\])?(\[|\.)?/g;function qm(n,e){n.seq.push(e),n.map[e.id]=e}function Zw(n,e,t){let i=n.name,s=i.length;for(kp.lastIndex=0;;){let r=kp.exec(i),a=kp.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){qm(t,c===void 0?new Dp(o,n,e):new Np(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new Op(o),qm(t,h)),t=h}}}var no=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Zw(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Xm(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Jw=37297,Kw=0;function Qw(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Ym=new vt;function e3(n){Ct._getMatrix(Ym,Ct.workingColorSpace,n);let e=`mat3( ${Ym.elements.map(t=>t.toFixed(4))} )`;switch(Ct.getTransfer(n)){case Vo:return[e,"LinearTransferOETF"];case Ut:return[e,"sRGBTransferOETF"];default:return dt("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function jm(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Qw(n.getShaderSource(e),o)}else return r}function t3(n,e){let t=e3(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var n3={[sp]:"Linear",[rp]:"Reinhard",[ap]:"Cineon",[Qi]:"ACESFilmic",[lp]:"AgX",[cp]:"Neutral",[op]:"Custom"};function i3(n,e){let t=n3[e];return t===void 0?(dt("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var sh=new $;function s3(){Ct.getLuminanceCoefficients(sh);let n=sh.x.toFixed(4),e=sh.y.toFixed(4),t=sh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function r3(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rl).join(`
`)}function a3(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function o3(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Rl(n){return n!==""}function Zm(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Jm(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var l3=/^[ \t]*#include +<([\w\d./]+)>/gm;function Fp(n){return n.replace(l3,d3)}var c3=new Map;function d3(n,e){let t=_t[e];if(t===void 0){let i=c3.get(e);if(i!==void 0)t=_t[i],dt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Fp(t)}var h3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Km(n){return n.replace(h3,f3)}function f3(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qm(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var p3={[vl]:"SHADOWMAP_TYPE_PCF",[Ka]:"SHADOWMAP_TYPE_VSM"};function u3(n){return p3[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var m3={[fr]:"ENVMAP_TYPE_CUBE",[Yr]:"ENVMAP_TYPE_CUBE",[bl]:"ENVMAP_TYPE_CUBE_UV"};function g3(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":m3[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var x3={[Yr]:"ENVMAP_MODE_REFRACTION"};function v3(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":x3[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var b3={[ip]:"ENVMAP_BLENDING_MULTIPLY",[gm]:"ENVMAP_BLENDING_MIX",[xm]:"ENVMAP_BLENDING_ADD"};function y3(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":b3[n.combine]||"ENVMAP_BLENDING_NONE"}function w3(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function _3(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=u3(t),c=g3(t),d=v3(t),h=y3(t),f=w3(t),p=r3(t),m=a3(r),v=s.createProgram(),x,u,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Rl).join(`
`),x.length>0&&(x+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Rl).join(`
`),u.length>0&&(u+=`
`)):(x=[Qm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rl).join(`
`),u=[Qm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ki?"#define TONE_MAPPING":"",t.toneMapping!==Ki?_t.tonemapping_pars_fragment:"",t.toneMapping!==Ki?i3("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",_t.colorspace_pars_fragment,t3("linearToOutputTexel",t.outputColorSpace),s3(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rl).join(`
`)),a=Fp(a),a=Zm(a,t),a=Jm(a,t),o=Fp(o),o=Zm(o,t),o=Jm(o,t),a=Km(a),o=Km(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,u=["#define varying in",t.glslVersion===vp?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===vp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let y=g+x+a,w=g+u+o,_=Xm(s,s.VERTEX_SHADER,y),S=Xm(s,s.FRAGMENT_SHADER,w);s.attachShader(v,_),s.attachShader(v,S),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function A(P){if(n.debug.checkShaderErrors){let R=s.getProgramInfoLog(v)||"",M=s.getShaderInfoLog(_)||"",C=s.getShaderInfoLog(S)||"",D=R.trim(),L=M.trim(),O=C.trim(),B=!0,U=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,v,_,S);else{let V=jm(s,_,"vertex"),H=jm(s,S,"fragment");ft("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+D+`
`+V+`
`+H)}else D!==""?dt("WebGLProgram: Program Info Log:",D):(L===""||O==="")&&(U=!1);U&&(P.diagnostics={runnable:B,programLog:D,vertexShader:{log:L,prefix:x},fragmentShader:{log:O,prefix:u}})}s.deleteShader(_),s.deleteShader(S),I=new no(s,v),b=o3(s,v)}let I;this.getUniforms=function(){return I===void 0&&A(this),I};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(v,Jw)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Kw++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=_,this.fragmentShader=S,this}var M3=0,Up=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Bp(e),t.set(e,i)),i}},Bp=class{constructor(e){this.id=M3++,this.code=e,this.usedTimes=0}};function S3(n,e,t,i,s,r,a){let o=new Wo,l=new Up,c=new Set,d=[],h=new Map,f=s.logarithmicDepthBuffer,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return c.add(b),b===0?"uv":`uv${b}`}function x(b,E,P,R,M){let C=R.fog,D=M.geometry,L=b.isMeshStandardMaterial?R.environment:null,O=(b.isMeshStandardMaterial?t:e).get(b.envMap||L),B=O&&O.mapping===bl?O.image.height:null,U=m[b.type];b.precision!==null&&(p=s.getMaxPrecision(b.precision),p!==b.precision&&dt("WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));let V=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,H=V!==void 0?V.length:0,ge=0;D.morphAttributes.position!==void 0&&(ge=1),D.morphAttributes.normal!==void 0&&(ge=2),D.morphAttributes.color!==void 0&&(ge=3);let se,pe,Ce,J;if(U){let mt=bs[U];se=mt.vertexShader,pe=mt.fragmentShader}else se=b.vertexShader,pe=b.fragmentShader,l.update(b),Ce=l.getVertexShaderID(b),J=l.getFragmentShaderID(b);let Z=n.getRenderTarget(),X=n.state.buffers.depth.getReversed(),ue=M.isInstancedMesh===!0,fe=M.isBatchedMesh===!0,Re=!!b.map,ye=!!b.matcap,Te=!!O,Q=!!b.aoMap,xe=!!b.lightMap,ve=!!b.bumpMap,De=!!b.normalMap,z=!!b.displacementMap,qe=!!b.emissiveMap,Ue=!!b.metalnessMap,ee=!!b.roughnessMap,re=b.anisotropy>0,N=b.clearcoat>0,k=b.dispersion>0,q=b.iridescence>0,oe=b.sheen>0,_e=b.transmission>0,de=re&&!!b.anisotropyMap,Ge=N&&!!b.clearcoatMap,Oe=N&&!!b.clearcoatNormalMap,Ye=N&&!!b.clearcoatRoughnessMap,ct=q&&!!b.iridescenceMap,Ie=q&&!!b.iridescenceThicknessMap,ze=oe&&!!b.sheenColorMap,Ke=oe&&!!b.sheenRoughnessMap,je=!!b.specularMap,Be=!!b.specularColorMap,at=!!b.specularIntensityMap,Y=_e&&!!b.transmissionMap,$e=_e&&!!b.thicknessMap,ke=!!b.gradientMap,Xe=!!b.alphaMap,be=b.alphaTest>0,le=!!b.alphaHash,Pe=!!b.extensions,it=Ki;b.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(it=n.toneMapping);let yt={shaderID:U,shaderType:b.type,shaderName:b.name,vertexShader:se,fragmentShader:pe,defines:b.defines,customVertexShaderID:Ce,customFragmentShaderID:J,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:fe,batchingColor:fe&&M._colorsTexture!==null,instancing:ue,instancingColor:ue&&M.instanceColor!==null,instancingMorph:ue&&M.morphTexture!==null,outputColorSpace:Z===null?n.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:Vr,alphaToCoverage:!!b.alphaToCoverage,map:Re,matcap:ye,envMap:Te,envMapMode:Te&&O.mapping,envMapCubeUVHeight:B,aoMap:Q,lightMap:xe,bumpMap:ve,normalMap:De,displacementMap:z,emissiveMap:qe,normalMapObjectSpace:De&&b.normalMapType===ym,normalMapTangentSpace:De&&b.normalMapType===xp,metalnessMap:Ue,roughnessMap:ee,anisotropy:re,anisotropyMap:de,clearcoat:N,clearcoatMap:Ge,clearcoatNormalMap:Oe,clearcoatRoughnessMap:Ye,dispersion:k,iridescence:q,iridescenceMap:ct,iridescenceThicknessMap:Ie,sheen:oe,sheenColorMap:ze,sheenRoughnessMap:Ke,specularMap:je,specularColorMap:Be,specularIntensityMap:at,transmission:_e,transmissionMap:Y,thicknessMap:$e,gradientMap:ke,opaque:b.transparent===!1&&b.blending===zs&&b.alphaToCoverage===!1,alphaMap:Xe,alphaTest:be,alphaHash:le,combine:b.combine,mapUv:Re&&v(b.map.channel),aoMapUv:Q&&v(b.aoMap.channel),lightMapUv:xe&&v(b.lightMap.channel),bumpMapUv:ve&&v(b.bumpMap.channel),normalMapUv:De&&v(b.normalMap.channel),displacementMapUv:z&&v(b.displacementMap.channel),emissiveMapUv:qe&&v(b.emissiveMap.channel),metalnessMapUv:Ue&&v(b.metalnessMap.channel),roughnessMapUv:ee&&v(b.roughnessMap.channel),anisotropyMapUv:de&&v(b.anisotropyMap.channel),clearcoatMapUv:Ge&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:Oe&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ye&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:ct&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Ie&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:ze&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:Ke&&v(b.sheenRoughnessMap.channel),specularMapUv:je&&v(b.specularMap.channel),specularColorMapUv:Be&&v(b.specularColorMap.channel),specularIntensityMapUv:at&&v(b.specularIntensityMap.channel),transmissionMapUv:Y&&v(b.transmissionMap.channel),thicknessMapUv:$e&&v(b.thicknessMap.channel),alphaMapUv:Xe&&v(b.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(De||re),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:M.isPoints===!0&&!!D.attributes.uv&&(Re||Xe),fog:!!C,useFog:b.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:X,skinning:M.isSkinnedMesh===!0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:H,morphTextureStride:ge,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:it,decodeVideoTexture:Re&&b.map.isVideoTexture===!0&&Ct.getTransfer(b.map.colorSpace)===Ut,decodeVideoTextureEmissive:qe&&b.emissiveMap.isVideoTexture===!0&&Ct.getTransfer(b.emissiveMap.colorSpace)===Ut,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===ln,flipSided:b.side===Vn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Pe&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pe&&b.extensions.multiDraw===!0||fe)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return yt.vertexUv1s=c.has(1),yt.vertexUv2s=c.has(2),yt.vertexUv3s=c.has(3),c.clear(),yt}function u(b){let E=[];if(b.shaderID?E.push(b.shaderID):(E.push(b.customVertexShaderID),E.push(b.customFragmentShaderID)),b.defines!==void 0)for(let P in b.defines)E.push(P),E.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(g(E,b),y(E,b),E.push(n.outputColorSpace)),E.push(b.customProgramCacheKey),E.join()}function g(b,E){b.push(E.precision),b.push(E.outputColorSpace),b.push(E.envMapMode),b.push(E.envMapCubeUVHeight),b.push(E.mapUv),b.push(E.alphaMapUv),b.push(E.lightMapUv),b.push(E.aoMapUv),b.push(E.bumpMapUv),b.push(E.normalMapUv),b.push(E.displacementMapUv),b.push(E.emissiveMapUv),b.push(E.metalnessMapUv),b.push(E.roughnessMapUv),b.push(E.anisotropyMapUv),b.push(E.clearcoatMapUv),b.push(E.clearcoatNormalMapUv),b.push(E.clearcoatRoughnessMapUv),b.push(E.iridescenceMapUv),b.push(E.iridescenceThicknessMapUv),b.push(E.sheenColorMapUv),b.push(E.sheenRoughnessMapUv),b.push(E.specularMapUv),b.push(E.specularColorMapUv),b.push(E.specularIntensityMapUv),b.push(E.transmissionMapUv),b.push(E.thicknessMapUv),b.push(E.combine),b.push(E.fogExp2),b.push(E.sizeAttenuation),b.push(E.morphTargetsCount),b.push(E.morphAttributeCount),b.push(E.numDirLights),b.push(E.numPointLights),b.push(E.numSpotLights),b.push(E.numSpotLightMaps),b.push(E.numHemiLights),b.push(E.numRectAreaLights),b.push(E.numDirLightShadows),b.push(E.numPointLightShadows),b.push(E.numSpotLightShadows),b.push(E.numSpotLightShadowsWithMaps),b.push(E.numLightProbes),b.push(E.shadowMapType),b.push(E.toneMapping),b.push(E.numClippingPlanes),b.push(E.numClipIntersection),b.push(E.depthPacking)}function y(b,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),b.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),b.push(o.mask)}function w(b){let E=m[b.type],P;if(E){let R=bs[E];P=Im.clone(R.uniforms)}else P=b.uniforms;return P}function _(b,E){let P=h.get(E);return P!==void 0?++P.usedTimes:(P=new _3(n,E,b,r),d.push(P),h.set(E,P)),P}function S(b){if(--b.usedTimes===0){let E=d.indexOf(b);d[E]=d[d.length-1],d.pop(),h.delete(b.cacheKey),b.destroy()}}function A(b){l.remove(b)}function I(){l.dispose()}return{getParameters:x,getProgramCacheKey:u,getUniforms:w,acquireProgram:_,releaseProgram:S,releaseShaderCache:A,programs:d,dispose:I}}function E3(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function T3(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function eg(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function tg(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,f,p,m,v,x){let u=n[e];return u===void 0?(u={id:h.id,object:h,geometry:f,material:p,groupOrder:m,renderOrder:h.renderOrder,z:v,group:x},n[e]=u):(u.id=h.id,u.object=h,u.geometry=f,u.material=p,u.groupOrder=m,u.renderOrder=h.renderOrder,u.z=v,u.group=x),e++,u}function o(h,f,p,m,v,x){let u=a(h,f,p,m,v,x);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(h,f,p,m,v,x){let u=a(h,f,p,m,v,x);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(h,f){t.length>1&&t.sort(h||T3),i.length>1&&i.sort(f||eg),s.length>1&&s.sort(f||eg)}function d(){for(let h=e,f=n.length;h<f;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:d,sort:c}}function A3(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new tg,n.set(i,[a])):s>=r.length?(a=new tg,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function R3(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new $,color:new Je};break;case"SpotLight":t={position:new $,direction:new $,color:new Je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new $,color:new Je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new $,skyColor:new Je,groundColor:new Je};break;case"RectAreaLight":t={color:new Je,position:new $,halfWidth:new $,halfHeight:new $};break}return n[e.id]=t,t}}}function C3(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var I3=0;function k3(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function P3(n){let e=new R3,t=C3(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new $);let s=new $,r=new Tt,a=new Tt;function o(c){let d=0,h=0,f=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let p=0,m=0,v=0,x=0,u=0,g=0,y=0,w=0,_=0,S=0,A=0;c.sort(k3);for(let b=0,E=c.length;b<E;b++){let P=c[b],R=P.color,M=P.intensity,C=P.distance,D=null;if(P.shadow&&P.shadow.map&&(P.shadow.map.texture.format===jr?D=P.shadow.map.texture:D=P.shadow.map.depthTexture||P.shadow.map.texture),P.isAmbientLight)d+=R.r*M,h+=R.g*M,f+=R.b*M;else if(P.isLightProbe){for(let L=0;L<9;L++)i.probe[L].addScaledVector(P.sh.coefficients[L],M);A++}else if(P.isDirectionalLight){let L=e.get(P);if(L.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let O=P.shadow,B=t.get(P);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,i.directionalShadow[p]=B,i.directionalShadowMap[p]=D,i.directionalShadowMatrix[p]=P.shadow.matrix,g++}i.directional[p]=L,p++}else if(P.isSpotLight){let L=e.get(P);L.position.setFromMatrixPosition(P.matrixWorld),L.color.copy(R).multiplyScalar(M),L.distance=C,L.coneCos=Math.cos(P.angle),L.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),L.decay=P.decay,i.spot[v]=L;let O=P.shadow;if(P.map&&(i.spotLightMap[_]=P.map,_++,O.updateMatrices(P),P.castShadow&&S++),i.spotLightMatrix[v]=O.matrix,P.castShadow){let B=t.get(P);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,i.spotShadow[v]=B,i.spotShadowMap[v]=D,w++}v++}else if(P.isRectAreaLight){let L=e.get(P);L.color.copy(R).multiplyScalar(M),L.halfWidth.set(P.width*.5,0,0),L.halfHeight.set(0,P.height*.5,0),i.rectArea[x]=L,x++}else if(P.isPointLight){let L=e.get(P);if(L.color.copy(P.color).multiplyScalar(P.intensity),L.distance=P.distance,L.decay=P.decay,P.castShadow){let O=P.shadow,B=t.get(P);B.shadowIntensity=O.intensity,B.shadowBias=O.bias,B.shadowNormalBias=O.normalBias,B.shadowRadius=O.radius,B.shadowMapSize=O.mapSize,B.shadowCameraNear=O.camera.near,B.shadowCameraFar=O.camera.far,i.pointShadow[m]=B,i.pointShadowMap[m]=D,i.pointShadowMatrix[m]=P.shadow.matrix,y++}i.point[m]=L,m++}else if(P.isHemisphereLight){let L=e.get(P);L.skyColor.copy(P.color).multiplyScalar(M),L.groundColor.copy(P.groundColor).multiplyScalar(M),i.hemi[u]=L,u++}}x>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=We.LTC_FLOAT_1,i.rectAreaLTC2=We.LTC_FLOAT_2):(i.rectAreaLTC1=We.LTC_HALF_1,i.rectAreaLTC2=We.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=f;let I=i.hash;(I.directionalLength!==p||I.pointLength!==m||I.spotLength!==v||I.rectAreaLength!==x||I.hemiLength!==u||I.numDirectionalShadows!==g||I.numPointShadows!==y||I.numSpotShadows!==w||I.numSpotMaps!==_||I.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=v,i.rectArea.length=x,i.point.length=m,i.hemi.length=u,i.directionalShadow.length=g,i.directionalShadowMap.length=g,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=w,i.spotShadowMap.length=w,i.directionalShadowMatrix.length=g,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=w+_-S,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=A,I.directionalLength=p,I.pointLength=m,I.spotLength=v,I.rectAreaLength=x,I.hemiLength=u,I.numDirectionalShadows=g,I.numPointShadows=y,I.numSpotShadows=w,I.numSpotMaps=_,I.numLightProbes=A,i.version=I3++)}function l(c,d){let h=0,f=0,p=0,m=0,v=0,x=d.matrixWorldInverse;for(let u=0,g=c.length;u<g;u++){let y=c[u];if(y.isDirectionalLight){let w=i.directional[h];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(x),h++}else if(y.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(x),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(x),p++}else if(y.isRectAreaLight){let w=i.rectArea[m];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(x),a.identity(),r.copy(y.matrixWorld),r.premultiply(x),a.extractRotation(r),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),m++}else if(y.isPointLight){let w=i.point[f];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(x),f++}else if(y.isHemisphereLight){let w=i.hemi[v];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(x),v++}}}return{setup:o,setupView:l,state:i}}function ng(n){let e=new P3(n),t=[],i=[];function s(d){c.camera=d,t.length=0,i.length=0}function r(d){t.push(d)}function a(d){i.push(d)}function o(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function L3(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new ng(n),e.set(s,[o])):r>=a.length?(o=new ng(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var D3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,N3=`uniform sampler2D shadow_pass;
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
}`,O3=[new $(1,0,0),new $(-1,0,0),new $(0,1,0),new $(0,-1,0),new $(0,0,1),new $(0,0,-1)],F3=[new $(0,-1,0),new $(0,-1,0),new $(0,0,1),new $(0,0,-1),new $(0,-1,0),new $(0,-1,0)],ig=new Tt,Al=new $,Pp=new $;function U3(n,e,t){let i=new Wa,s=new Fe,r=new Fe,a=new Kt,o=new qc,l=new Xc,c={},d=t.maxTextureSize,h={[ds]:Vn,[Vn]:ds,[ln]:ln},f=new Qt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:D3,fragmentShader:N3}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new bt;m.setAttribute("position",new _n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new ot(m,f),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vl;let u=this.type;this.render=function(S,A,I){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||S.length===0)return;S.type===hr&&(dt("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),S.type=vl);let b=n.getRenderTarget(),E=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),R=n.state;R.setBlending(us),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let M=u!==this.type;M&&A.traverse(function(C){C.material&&(Array.isArray(C.material)?C.material.forEach(D=>D.needsUpdate=!0):C.material.needsUpdate=!0)});for(let C=0,D=S.length;C<D;C++){let L=S[C],O=L.shadow;if(O===void 0){dt("WebGLShadowMap:",L,"has no shadow.");continue}if(O.autoUpdate===!1&&O.needsUpdate===!1)continue;s.copy(O.mapSize);let B=O.getFrameExtents();if(s.multiply(B),r.copy(O.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/B.x),s.x=r.x*B.x,O.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/B.y),s.y=r.y*B.y,O.mapSize.y=r.y)),O.map===null||M===!0){if(O.map!==null&&(O.map.depthTexture!==null&&(O.map.depthTexture.dispose(),O.map.depthTexture=null),O.map.dispose()),this.type===Ka){if(L.isPointLight){dt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}O.map=new xi(s.x,s.y,{format:jr,type:gs,minFilter:Wt,magFilter:Wt,generateMipmaps:!1}),O.map.texture.name=L.name+".shadowMap",O.map.depthTexture=new ar(s.x,s.y,zi),O.map.depthTexture.name=L.name+".shadowMapDepth",O.map.depthTexture.format=hs,O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Nn,O.map.depthTexture.magFilter=Nn}else{L.isPointLight?(O.map=new Zo(s.x),O.map.depthTexture=new Uc(s.x,es)):(O.map=new xi(s.x,s.y),O.map.depthTexture=new ar(s.x,s.y,es)),O.map.depthTexture.name=L.name+".shadowMap",O.map.depthTexture.format=hs;let V=n.state.buffers.depth.getReversed();this.type===vl?(O.map.depthTexture.compareFunction=V?nh:th,O.map.depthTexture.minFilter=Wt,O.map.depthTexture.magFilter=Wt):(O.map.depthTexture.compareFunction=null,O.map.depthTexture.minFilter=Nn,O.map.depthTexture.magFilter=Nn)}O.camera.updateProjectionMatrix()}let U=O.map.isWebGLCubeRenderTarget?6:1;for(let V=0;V<U;V++){if(O.map.isWebGLCubeRenderTarget)n.setRenderTarget(O.map,V),n.clear();else{V===0&&(n.setRenderTarget(O.map),n.clear());let H=O.getViewport(V);a.set(r.x*H.x,r.y*H.y,r.x*H.z,r.y*H.w),R.viewport(a)}if(L.isPointLight){let H=O.camera,ge=O.matrix,se=L.distance||H.far;se!==H.far&&(H.far=se,H.updateProjectionMatrix()),Al.setFromMatrixPosition(L.matrixWorld),H.position.copy(Al),Pp.copy(H.position),Pp.add(O3[V]),H.up.copy(F3[V]),H.lookAt(Pp),H.updateMatrixWorld(),ge.makeTranslation(-Al.x,-Al.y,-Al.z),ig.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),O._frustum.setFromProjectionMatrix(ig,H.coordinateSystem,H.reversedDepth)}else O.updateMatrices(L);i=O.getFrustum(),w(A,I,O.camera,L,this.type)}O.isPointLightShadow!==!0&&this.type===Ka&&g(O,I),O.needsUpdate=!1}u=this.type,x.needsUpdate=!1,n.setRenderTarget(b,E,P)};function g(S,A){let I=e.update(v);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new xi(s.x,s.y,{format:jr,type:gs})),f.uniforms.shadow_pass.value=S.map.depthTexture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(A,null,I,f,v,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(A,null,I,p,v,null)}function y(S,A,I,b){let E=null,P=I.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(P!==void 0)E=P;else if(E=I.isPointLight===!0?l:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let R=E.uuid,M=A.uuid,C=c[R];C===void 0&&(C={},c[R]=C);let D=C[M];D===void 0&&(D=E.clone(),C[M]=D,A.addEventListener("dispose",_)),E=D}if(E.visible=A.visible,E.wireframe=A.wireframe,b===Ka?E.side=A.shadowSide!==null?A.shadowSide:A.side:E.side=A.shadowSide!==null?A.shadowSide:h[A.side],E.alphaMap=A.alphaMap,E.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,E.map=A.map,E.clipShadows=A.clipShadows,E.clippingPlanes=A.clippingPlanes,E.clipIntersection=A.clipIntersection,E.displacementMap=A.displacementMap,E.displacementScale=A.displacementScale,E.displacementBias=A.displacementBias,E.wireframeLinewidth=A.wireframeLinewidth,E.linewidth=A.linewidth,I.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let R=n.properties.get(E);R.light=I}return E}function w(S,A,I,b,E){if(S.visible===!1)return;if(S.layers.test(A.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&E===Ka)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,S.matrixWorld);let M=e.update(S),C=S.material;if(Array.isArray(C)){let D=M.groups;for(let L=0,O=D.length;L<O;L++){let B=D[L],U=C[B.materialIndex];if(U&&U.visible){let V=y(S,U,b,E);S.onBeforeShadow(n,S,A,I,M,V,B),n.renderBufferDirect(I,null,M,V,S,B),S.onAfterShadow(n,S,A,I,M,V,B)}}}else if(C.visible){let D=y(S,C,b,E);S.onBeforeShadow(n,S,A,I,M,D,null),n.renderBufferDirect(I,null,M,D,S,null),S.onAfterShadow(n,S,A,I,M,D,null)}}let R=S.children;for(let M=0,C=R.length;M<C;M++)w(R[M],A,I,b,E)}function _(S){S.target.removeEventListener("dispose",_);for(let I in c){let b=c[I],E=S.target.uuid;E in b&&(b[E].dispose(),delete b[E])}}}var B3={[od]:ld,[cd]:fd,[dd]:pd,[Hr]:hd,[ld]:od,[fd]:cd,[pd]:dd,[hd]:Hr};function z3(n,e){function t(){let Y=!1,$e=new Kt,ke=null,Xe=new Kt(0,0,0,0);return{setMask:function(be){ke!==be&&!Y&&(n.colorMask(be,be,be,be),ke=be)},setLocked:function(be){Y=be},setClear:function(be,le,Pe,it,yt){yt===!0&&(be*=it,le*=it,Pe*=it),$e.set(be,le,Pe,it),Xe.equals($e)===!1&&(n.clearColor(be,le,Pe,it),Xe.copy($e))},reset:function(){Y=!1,ke=null,Xe.set(-1,0,0,0)}}}function i(){let Y=!1,$e=!1,ke=null,Xe=null,be=null;return{setReversed:function(le){if($e!==le){let Pe=e.get("EXT_clip_control");le?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),$e=le;let it=be;be=null,this.setClear(it)}},getReversed:function(){return $e},setTest:function(le){le?Z(n.DEPTH_TEST):X(n.DEPTH_TEST)},setMask:function(le){ke!==le&&!Y&&(n.depthMask(le),ke=le)},setFunc:function(le){if($e&&(le=B3[le]),Xe!==le){switch(le){case od:n.depthFunc(n.NEVER);break;case ld:n.depthFunc(n.ALWAYS);break;case cd:n.depthFunc(n.LESS);break;case Hr:n.depthFunc(n.LEQUAL);break;case dd:n.depthFunc(n.EQUAL);break;case hd:n.depthFunc(n.GEQUAL);break;case fd:n.depthFunc(n.GREATER);break;case pd:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Xe=le}},setLocked:function(le){Y=le},setClear:function(le){be!==le&&($e&&(le=1-le),n.clearDepth(le),be=le)},reset:function(){Y=!1,ke=null,Xe=null,be=null,$e=!1}}}function s(){let Y=!1,$e=null,ke=null,Xe=null,be=null,le=null,Pe=null,it=null,yt=null;return{setTest:function(mt){Y||(mt?Z(n.STENCIL_TEST):X(n.STENCIL_TEST))},setMask:function(mt){$e!==mt&&!Y&&(n.stencilMask(mt),$e=mt)},setFunc:function(mt,zn,ii){(ke!==mt||Xe!==zn||be!==ii)&&(n.stencilFunc(mt,zn,ii),ke=mt,Xe=zn,be=ii)},setOp:function(mt,zn,ii){(le!==mt||Pe!==zn||it!==ii)&&(n.stencilOp(mt,zn,ii),le=mt,Pe=zn,it=ii)},setLocked:function(mt){Y=mt},setClear:function(mt){yt!==mt&&(n.clearStencil(mt),yt=mt)},reset:function(){Y=!1,$e=null,ke=null,Xe=null,be=null,le=null,Pe=null,it=null,yt=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,d={},h={},f=new WeakMap,p=[],m=null,v=!1,x=null,u=null,g=null,y=null,w=null,_=null,S=null,A=new Je(0,0,0),I=0,b=!1,E=null,P=null,R=null,M=null,C=null,D=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),L=!1,O=0,B=n.getParameter(n.VERSION);B.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(B)[1]),L=O>=1):B.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),L=O>=2);let U=null,V={},H=n.getParameter(n.SCISSOR_BOX),ge=n.getParameter(n.VIEWPORT),se=new Kt().fromArray(H),pe=new Kt().fromArray(ge);function Ce(Y,$e,ke,Xe){let be=new Uint8Array(4),le=n.createTexture();n.bindTexture(Y,le),n.texParameteri(Y,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(Y,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Pe=0;Pe<ke;Pe++)Y===n.TEXTURE_3D||Y===n.TEXTURE_2D_ARRAY?n.texImage3D($e,0,n.RGBA,1,1,Xe,0,n.RGBA,n.UNSIGNED_BYTE,be):n.texImage2D($e+Pe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,be);return le}let J={};J[n.TEXTURE_2D]=Ce(n.TEXTURE_2D,n.TEXTURE_2D,1),J[n.TEXTURE_CUBE_MAP]=Ce(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),J[n.TEXTURE_2D_ARRAY]=Ce(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),J[n.TEXTURE_3D]=Ce(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Z(n.DEPTH_TEST),a.setFunc(Hr),ve(!1),De(ep),Z(n.CULL_FACE),Q(us);function Z(Y){d[Y]!==!0&&(n.enable(Y),d[Y]=!0)}function X(Y){d[Y]!==!1&&(n.disable(Y),d[Y]=!1)}function ue(Y,$e){return h[Y]!==$e?(n.bindFramebuffer(Y,$e),h[Y]=$e,Y===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=$e),Y===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=$e),!0):!1}function fe(Y,$e){let ke=p,Xe=!1;if(Y){ke=f.get($e),ke===void 0&&(ke=[],f.set($e,ke));let be=Y.textures;if(ke.length!==be.length||ke[0]!==n.COLOR_ATTACHMENT0){for(let le=0,Pe=be.length;le<Pe;le++)ke[le]=n.COLOR_ATTACHMENT0+le;ke.length=be.length,Xe=!0}}else ke[0]!==n.BACK&&(ke[0]=n.BACK,Xe=!0);Xe&&n.drawBuffers(ke)}function Re(Y){return m!==Y?(n.useProgram(Y),m=Y,!0):!1}let ye={[rr]:n.FUNC_ADD,[tm]:n.FUNC_SUBTRACT,[nm]:n.FUNC_REVERSE_SUBTRACT};ye[im]=n.MIN,ye[sm]=n.MAX;let Te={[rm]:n.ZERO,[am]:n.ONE,[om]:n.SRC_COLOR,[Rc]:n.SRC_ALPHA,[pm]:n.SRC_ALPHA_SATURATE,[hm]:n.DST_COLOR,[cm]:n.DST_ALPHA,[lm]:n.ONE_MINUS_SRC_COLOR,[Cc]:n.ONE_MINUS_SRC_ALPHA,[fm]:n.ONE_MINUS_DST_COLOR,[dm]:n.ONE_MINUS_DST_ALPHA,[um]:n.CONSTANT_COLOR,[mm]:n.ONE_MINUS_CONSTANT_COLOR,[rd]:n.CONSTANT_ALPHA,[ad]:n.ONE_MINUS_CONSTANT_ALPHA};function Q(Y,$e,ke,Xe,be,le,Pe,it,yt,mt){if(Y===us){v===!0&&(X(n.BLEND),v=!1);return}if(v===!1&&(Z(n.BLEND),v=!0),Y!==sd){if(Y!==x||mt!==b){if((u!==rr||w!==rr)&&(n.blendEquation(n.FUNC_ADD),u=rr,w=rr),mt)switch(Y){case zs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ms:n.blendFunc(n.ONE,n.ONE);break;case tp:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case np:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ft("WebGLState: Invalid blending: ",Y);break}else switch(Y){case zs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ms:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case tp:ft("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case np:ft("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ft("WebGLState: Invalid blending: ",Y);break}g=null,y=null,_=null,S=null,A.set(0,0,0),I=0,x=Y,b=mt}return}be=be||$e,le=le||ke,Pe=Pe||Xe,($e!==u||be!==w)&&(n.blendEquationSeparate(ye[$e],ye[be]),u=$e,w=be),(ke!==g||Xe!==y||le!==_||Pe!==S)&&(n.blendFuncSeparate(Te[ke],Te[Xe],Te[le],Te[Pe]),g=ke,y=Xe,_=le,S=Pe),(it.equals(A)===!1||yt!==I)&&(n.blendColor(it.r,it.g,it.b,yt),A.copy(it),I=yt),x=Y,b=!1}function xe(Y,$e){Y.side===ln?X(n.CULL_FACE):Z(n.CULL_FACE);let ke=Y.side===Vn;$e&&(ke=!ke),ve(ke),Y.blending===zs&&Y.transparent===!1?Q(us):Q(Y.blending,Y.blendEquation,Y.blendSrc,Y.blendDst,Y.blendEquationAlpha,Y.blendSrcAlpha,Y.blendDstAlpha,Y.blendColor,Y.blendAlpha,Y.premultipliedAlpha),a.setFunc(Y.depthFunc),a.setTest(Y.depthTest),a.setMask(Y.depthWrite),r.setMask(Y.colorWrite);let Xe=Y.stencilWrite;o.setTest(Xe),Xe&&(o.setMask(Y.stencilWriteMask),o.setFunc(Y.stencilFunc,Y.stencilRef,Y.stencilFuncMask),o.setOp(Y.stencilFail,Y.stencilZFail,Y.stencilZPass)),qe(Y.polygonOffset,Y.polygonOffsetFactor,Y.polygonOffsetUnits),Y.alphaToCoverage===!0?Z(n.SAMPLE_ALPHA_TO_COVERAGE):X(n.SAMPLE_ALPHA_TO_COVERAGE)}function ve(Y){E!==Y&&(Y?n.frontFace(n.CW):n.frontFace(n.CCW),E=Y)}function De(Y){Y!==Q0?(Z(n.CULL_FACE),Y!==P&&(Y===ep?n.cullFace(n.BACK):Y===em?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):X(n.CULL_FACE),P=Y}function z(Y){Y!==R&&(L&&n.lineWidth(Y),R=Y)}function qe(Y,$e,ke){Y?(Z(n.POLYGON_OFFSET_FILL),(M!==$e||C!==ke)&&(n.polygonOffset($e,ke),M=$e,C=ke)):X(n.POLYGON_OFFSET_FILL)}function Ue(Y){Y?Z(n.SCISSOR_TEST):X(n.SCISSOR_TEST)}function ee(Y){Y===void 0&&(Y=n.TEXTURE0+D-1),U!==Y&&(n.activeTexture(Y),U=Y)}function re(Y,$e,ke){ke===void 0&&(U===null?ke=n.TEXTURE0+D-1:ke=U);let Xe=V[ke];Xe===void 0&&(Xe={type:void 0,texture:void 0},V[ke]=Xe),(Xe.type!==Y||Xe.texture!==$e)&&(U!==ke&&(n.activeTexture(ke),U=ke),n.bindTexture(Y,$e||J[Y]),Xe.type=Y,Xe.texture=$e)}function N(){let Y=V[U];Y!==void 0&&Y.type!==void 0&&(n.bindTexture(Y.type,null),Y.type=void 0,Y.texture=void 0)}function k(){try{n.compressedTexImage2D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function q(){try{n.compressedTexImage3D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function oe(){try{n.texSubImage2D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function _e(){try{n.texSubImage3D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function de(){try{n.compressedTexSubImage2D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function Ge(){try{n.compressedTexSubImage3D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function Oe(){try{n.texStorage2D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function Ye(){try{n.texStorage3D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function ct(){try{n.texImage2D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function Ie(){try{n.texImage3D(...arguments)}catch(Y){ft("WebGLState:",Y)}}function ze(Y){se.equals(Y)===!1&&(n.scissor(Y.x,Y.y,Y.z,Y.w),se.copy(Y))}function Ke(Y){pe.equals(Y)===!1&&(n.viewport(Y.x,Y.y,Y.z,Y.w),pe.copy(Y))}function je(Y,$e){let ke=c.get($e);ke===void 0&&(ke=new WeakMap,c.set($e,ke));let Xe=ke.get(Y);Xe===void 0&&(Xe=n.getUniformBlockIndex($e,Y.name),ke.set(Y,Xe))}function Be(Y,$e){let Xe=c.get($e).get(Y);l.get($e)!==Xe&&(n.uniformBlockBinding($e,Xe,Y.__bindingPointIndex),l.set($e,Xe))}function at(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},U=null,V={},h={},f=new WeakMap,p=[],m=null,v=!1,x=null,u=null,g=null,y=null,w=null,_=null,S=null,A=new Je(0,0,0),I=0,b=!1,E=null,P=null,R=null,M=null,C=null,se.set(0,0,n.canvas.width,n.canvas.height),pe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Z,disable:X,bindFramebuffer:ue,drawBuffers:fe,useProgram:Re,setBlending:Q,setMaterial:xe,setFlipSided:ve,setCullFace:De,setLineWidth:z,setPolygonOffset:qe,setScissorTest:Ue,activeTexture:ee,bindTexture:re,unbindTexture:N,compressedTexImage2D:k,compressedTexImage3D:q,texImage2D:ct,texImage3D:Ie,updateUBOMapping:je,uniformBlockBinding:Be,texStorage2D:Oe,texStorage3D:Ye,texSubImage2D:oe,texSubImage3D:_e,compressedTexSubImage2D:de,compressedTexSubImage3D:Ge,scissor:ze,viewport:Ke,reset:at}}function H3(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Fe,d=new WeakMap,h,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(N,k){return p?new OffscreenCanvas(N,k):Ua("canvas")}function v(N,k,q){let oe=1,_e=re(N);if((_e.width>q||_e.height>q)&&(oe=q/Math.max(_e.width,_e.height)),oe<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let de=Math.floor(oe*_e.width),Ge=Math.floor(oe*_e.height);h===void 0&&(h=m(de,Ge));let Oe=k?m(de,Ge):h;return Oe.width=de,Oe.height=Ge,Oe.getContext("2d").drawImage(N,0,0,de,Ge),dt("WebGLRenderer: Texture has been resized from ("+_e.width+"x"+_e.height+") to ("+de+"x"+Ge+")."),Oe}else return"data"in N&&dt("WebGLRenderer: Image in DataTexture is too big ("+_e.width+"x"+_e.height+")."),N;return N}function x(N){return N.generateMipmaps}function u(N){n.generateMipmap(N)}function g(N){return N.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?n.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(N,k,q,oe,_e=!1){if(N!==null){if(n[N]!==void 0)return n[N];dt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let de=k;if(k===n.RED&&(q===n.FLOAT&&(de=n.R32F),q===n.HALF_FLOAT&&(de=n.R16F),q===n.UNSIGNED_BYTE&&(de=n.R8)),k===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(de=n.R8UI),q===n.UNSIGNED_SHORT&&(de=n.R16UI),q===n.UNSIGNED_INT&&(de=n.R32UI),q===n.BYTE&&(de=n.R8I),q===n.SHORT&&(de=n.R16I),q===n.INT&&(de=n.R32I)),k===n.RG&&(q===n.FLOAT&&(de=n.RG32F),q===n.HALF_FLOAT&&(de=n.RG16F),q===n.UNSIGNED_BYTE&&(de=n.RG8)),k===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(de=n.RG8UI),q===n.UNSIGNED_SHORT&&(de=n.RG16UI),q===n.UNSIGNED_INT&&(de=n.RG32UI),q===n.BYTE&&(de=n.RG8I),q===n.SHORT&&(de=n.RG16I),q===n.INT&&(de=n.RG32I)),k===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(de=n.RGB8UI),q===n.UNSIGNED_SHORT&&(de=n.RGB16UI),q===n.UNSIGNED_INT&&(de=n.RGB32UI),q===n.BYTE&&(de=n.RGB8I),q===n.SHORT&&(de=n.RGB16I),q===n.INT&&(de=n.RGB32I)),k===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(de=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(de=n.RGBA16UI),q===n.UNSIGNED_INT&&(de=n.RGBA32UI),q===n.BYTE&&(de=n.RGBA8I),q===n.SHORT&&(de=n.RGBA16I),q===n.INT&&(de=n.RGBA32I)),k===n.RGB&&(q===n.UNSIGNED_INT_5_9_9_9_REV&&(de=n.RGB9_E5),q===n.UNSIGNED_INT_10F_11F_11F_REV&&(de=n.R11F_G11F_B10F)),k===n.RGBA){let Ge=_e?Vo:Ct.getTransfer(oe);q===n.FLOAT&&(de=n.RGBA32F),q===n.HALF_FLOAT&&(de=n.RGBA16F),q===n.UNSIGNED_BYTE&&(de=Ge===Ut?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT_4_4_4_4&&(de=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(de=n.RGB5_A1)}return(de===n.R16F||de===n.R32F||de===n.RG16F||de===n.RG32F||de===n.RGBA16F||de===n.RGBA32F)&&e.get("EXT_color_buffer_float"),de}function w(N,k){let q;return N?k===null||k===es||k===eo?q=n.DEPTH24_STENCIL8:k===zi?q=n.DEPTH32F_STENCIL8:k===Qa&&(q=n.DEPTH24_STENCIL8,dt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):k===null||k===es||k===eo?q=n.DEPTH_COMPONENT24:k===zi?q=n.DEPTH_COMPONENT32F:k===Qa&&(q=n.DEPTH_COMPONENT16),q}function _(N,k){return x(N)===!0||N.isFramebufferTexture&&N.minFilter!==Nn&&N.minFilter!==Wt?Math.log2(Math.max(k.width,k.height))+1:N.mipmaps!==void 0&&N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?k.mipmaps.length:1}function S(N){let k=N.target;k.removeEventListener("dispose",S),I(k),k.isVideoTexture&&d.delete(k)}function A(N){let k=N.target;k.removeEventListener("dispose",A),E(k)}function I(N){let k=i.get(N);if(k.__webglInit===void 0)return;let q=N.source,oe=f.get(q);if(oe){let _e=oe[k.__cacheKey];_e.usedTimes--,_e.usedTimes===0&&b(N),Object.keys(oe).length===0&&f.delete(q)}i.remove(N)}function b(N){let k=i.get(N);n.deleteTexture(k.__webglTexture);let q=N.source,oe=f.get(q);delete oe[k.__cacheKey],a.memory.textures--}function E(N){let k=i.get(N);if(N.depthTexture&&(N.depthTexture.dispose(),i.remove(N.depthTexture)),N.isWebGLCubeRenderTarget)for(let oe=0;oe<6;oe++){if(Array.isArray(k.__webglFramebuffer[oe]))for(let _e=0;_e<k.__webglFramebuffer[oe].length;_e++)n.deleteFramebuffer(k.__webglFramebuffer[oe][_e]);else n.deleteFramebuffer(k.__webglFramebuffer[oe]);k.__webglDepthbuffer&&n.deleteRenderbuffer(k.__webglDepthbuffer[oe])}else{if(Array.isArray(k.__webglFramebuffer))for(let oe=0;oe<k.__webglFramebuffer.length;oe++)n.deleteFramebuffer(k.__webglFramebuffer[oe]);else n.deleteFramebuffer(k.__webglFramebuffer);if(k.__webglDepthbuffer&&n.deleteRenderbuffer(k.__webglDepthbuffer),k.__webglMultisampledFramebuffer&&n.deleteFramebuffer(k.__webglMultisampledFramebuffer),k.__webglColorRenderbuffer)for(let oe=0;oe<k.__webglColorRenderbuffer.length;oe++)k.__webglColorRenderbuffer[oe]&&n.deleteRenderbuffer(k.__webglColorRenderbuffer[oe]);k.__webglDepthRenderbuffer&&n.deleteRenderbuffer(k.__webglDepthRenderbuffer)}let q=N.textures;for(let oe=0,_e=q.length;oe<_e;oe++){let de=i.get(q[oe]);de.__webglTexture&&(n.deleteTexture(de.__webglTexture),a.memory.textures--),i.remove(q[oe])}i.remove(N)}let P=0;function R(){P=0}function M(){let N=P;return N>=s.maxTextures&&dt("WebGLTextures: Trying to use "+N+" texture units while this GPU supports only "+s.maxTextures),P+=1,N}function C(N){let k=[];return k.push(N.wrapS),k.push(N.wrapT),k.push(N.wrapR||0),k.push(N.magFilter),k.push(N.minFilter),k.push(N.anisotropy),k.push(N.internalFormat),k.push(N.format),k.push(N.type),k.push(N.generateMipmaps),k.push(N.premultiplyAlpha),k.push(N.flipY),k.push(N.unpackAlignment),k.push(N.colorSpace),k.join()}function D(N,k){let q=i.get(N);if(N.isVideoTexture&&Ue(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&q.__version!==N.version){let oe=N.image;if(oe===null)dt("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)dt("WebGLRenderer: Texture marked for update but image is incomplete");else{J(q,N,k);return}}else N.isExternalTexture&&(q.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+k)}function L(N,k){let q=i.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&q.__version!==N.version){J(q,N,k);return}else N.isExternalTexture&&(q.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+k)}function O(N,k){let q=i.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&q.__version!==N.version){J(q,N,k);return}t.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+k)}function B(N,k){let q=i.get(N);if(N.isCubeDepthTexture!==!0&&N.version>0&&q.__version!==N.version){Z(q,N,k);return}t.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+k)}let U={[ai]:n.REPEAT,[Ni]:n.CLAMP_TO_EDGE,[Ic]:n.MIRRORED_REPEAT},V={[Nn]:n.NEAREST,[vm]:n.NEAREST_MIPMAP_NEAREST,[yl]:n.NEAREST_MIPMAP_LINEAR,[Wt]:n.LINEAR,[gd]:n.LINEAR_MIPMAP_NEAREST,[Bi]:n.LINEAR_MIPMAP_LINEAR},H={[wm]:n.NEVER,[Tm]:n.ALWAYS,[_m]:n.LESS,[th]:n.LEQUAL,[Mm]:n.EQUAL,[nh]:n.GEQUAL,[Sm]:n.GREATER,[Em]:n.NOTEQUAL};function ge(N,k){if(k.type===zi&&e.has("OES_texture_float_linear")===!1&&(k.magFilter===Wt||k.magFilter===gd||k.magFilter===yl||k.magFilter===Bi||k.minFilter===Wt||k.minFilter===gd||k.minFilter===yl||k.minFilter===Bi)&&dt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(N,n.TEXTURE_WRAP_S,U[k.wrapS]),n.texParameteri(N,n.TEXTURE_WRAP_T,U[k.wrapT]),(N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY)&&n.texParameteri(N,n.TEXTURE_WRAP_R,U[k.wrapR]),n.texParameteri(N,n.TEXTURE_MAG_FILTER,V[k.magFilter]),n.texParameteri(N,n.TEXTURE_MIN_FILTER,V[k.minFilter]),k.compareFunction&&(n.texParameteri(N,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(N,n.TEXTURE_COMPARE_FUNC,H[k.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(k.magFilter===Nn||k.minFilter!==yl&&k.minFilter!==Bi||k.type===zi&&e.has("OES_texture_float_linear")===!1)return;if(k.anisotropy>1||i.get(k).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");n.texParameterf(N,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(k.anisotropy,s.getMaxAnisotropy())),i.get(k).__currentAnisotropy=k.anisotropy}}}function se(N,k){let q=!1;N.__webglInit===void 0&&(N.__webglInit=!0,k.addEventListener("dispose",S));let oe=k.source,_e=f.get(oe);_e===void 0&&(_e={},f.set(oe,_e));let de=C(k);if(de!==N.__cacheKey){_e[de]===void 0&&(_e[de]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,q=!0),_e[de].usedTimes++;let Ge=_e[N.__cacheKey];Ge!==void 0&&(_e[N.__cacheKey].usedTimes--,Ge.usedTimes===0&&b(k)),N.__cacheKey=de,N.__webglTexture=_e[de].texture}return q}function pe(N,k,q){return Math.floor(Math.floor(N/q)/k)}function Ce(N,k,q,oe){let de=N.updateRanges;if(de.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,k.width,k.height,q,oe,k.data);else{de.sort((Ie,ze)=>Ie.start-ze.start);let Ge=0;for(let Ie=1;Ie<de.length;Ie++){let ze=de[Ge],Ke=de[Ie],je=ze.start+ze.count,Be=pe(Ke.start,k.width,4),at=pe(ze.start,k.width,4);Ke.start<=je+1&&Be===at&&pe(Ke.start+Ke.count-1,k.width,4)===Be?ze.count=Math.max(ze.count,Ke.start+Ke.count-ze.start):(++Ge,de[Ge]=Ke)}de.length=Ge+1;let Oe=n.getParameter(n.UNPACK_ROW_LENGTH),Ye=n.getParameter(n.UNPACK_SKIP_PIXELS),ct=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,k.width);for(let Ie=0,ze=de.length;Ie<ze;Ie++){let Ke=de[Ie],je=Math.floor(Ke.start/4),Be=Math.ceil(Ke.count/4),at=je%k.width,Y=Math.floor(je/k.width),$e=Be,ke=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,at),n.pixelStorei(n.UNPACK_SKIP_ROWS,Y),t.texSubImage2D(n.TEXTURE_2D,0,at,Y,$e,ke,q,oe,k.data)}N.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,Oe),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ye),n.pixelStorei(n.UNPACK_SKIP_ROWS,ct)}}function J(N,k,q){let oe=n.TEXTURE_2D;(k.isDataArrayTexture||k.isCompressedArrayTexture)&&(oe=n.TEXTURE_2D_ARRAY),k.isData3DTexture&&(oe=n.TEXTURE_3D);let _e=se(N,k),de=k.source;t.bindTexture(oe,N.__webglTexture,n.TEXTURE0+q);let Ge=i.get(de);if(de.version!==Ge.__version||_e===!0){t.activeTexture(n.TEXTURE0+q);let Oe=Ct.getPrimaries(Ct.workingColorSpace),Ye=k.colorSpace===Gs?null:Ct.getPrimaries(k.colorSpace),ct=k.colorSpace===Gs||Oe===Ye?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,k.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,k.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,ct);let Ie=v(k.image,!1,s.maxTextureSize);Ie=ee(k,Ie);let ze=r.convert(k.format,k.colorSpace),Ke=r.convert(k.type),je=y(k.internalFormat,ze,Ke,k.colorSpace,k.isVideoTexture);ge(oe,k);let Be,at=k.mipmaps,Y=k.isVideoTexture!==!0,$e=Ge.__version===void 0||_e===!0,ke=de.dataReady,Xe=_(k,Ie);if(k.isDepthTexture)je=w(k.format===pr,k.type),$e&&(Y?t.texStorage2D(n.TEXTURE_2D,1,je,Ie.width,Ie.height):t.texImage2D(n.TEXTURE_2D,0,je,Ie.width,Ie.height,0,ze,Ke,null));else if(k.isDataTexture)if(at.length>0){Y&&$e&&t.texStorage2D(n.TEXTURE_2D,Xe,je,at[0].width,at[0].height);for(let be=0,le=at.length;be<le;be++)Be=at[be],Y?ke&&t.texSubImage2D(n.TEXTURE_2D,be,0,0,Be.width,Be.height,ze,Ke,Be.data):t.texImage2D(n.TEXTURE_2D,be,je,Be.width,Be.height,0,ze,Ke,Be.data);k.generateMipmaps=!1}else Y?($e&&t.texStorage2D(n.TEXTURE_2D,Xe,je,Ie.width,Ie.height),ke&&Ce(k,Ie,ze,Ke)):t.texImage2D(n.TEXTURE_2D,0,je,Ie.width,Ie.height,0,ze,Ke,Ie.data);else if(k.isCompressedTexture)if(k.isCompressedArrayTexture){Y&&$e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Xe,je,at[0].width,at[0].height,Ie.depth);for(let be=0,le=at.length;be<le;be++)if(Be=at[be],k.format!==di)if(ze!==null)if(Y){if(ke)if(k.layerUpdates.size>0){let Pe=Tp(Be.width,Be.height,k.format,k.type);for(let it of k.layerUpdates){let yt=Be.data.subarray(it*Pe/Be.data.BYTES_PER_ELEMENT,(it+1)*Pe/Be.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,be,0,0,it,Be.width,Be.height,1,ze,yt)}k.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,be,0,0,0,Be.width,Be.height,Ie.depth,ze,Be.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,be,je,Be.width,Be.height,Ie.depth,0,Be.data,0,0);else dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Y?ke&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,be,0,0,0,Be.width,Be.height,Ie.depth,ze,Ke,Be.data):t.texImage3D(n.TEXTURE_2D_ARRAY,be,je,Be.width,Be.height,Ie.depth,0,ze,Ke,Be.data)}else{Y&&$e&&t.texStorage2D(n.TEXTURE_2D,Xe,je,at[0].width,at[0].height);for(let be=0,le=at.length;be<le;be++)Be=at[be],k.format!==di?ze!==null?Y?ke&&t.compressedTexSubImage2D(n.TEXTURE_2D,be,0,0,Be.width,Be.height,ze,Be.data):t.compressedTexImage2D(n.TEXTURE_2D,be,je,Be.width,Be.height,0,Be.data):dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Y?ke&&t.texSubImage2D(n.TEXTURE_2D,be,0,0,Be.width,Be.height,ze,Ke,Be.data):t.texImage2D(n.TEXTURE_2D,be,je,Be.width,Be.height,0,ze,Ke,Be.data)}else if(k.isDataArrayTexture)if(Y){if($e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Xe,je,Ie.width,Ie.height,Ie.depth),ke)if(k.layerUpdates.size>0){let be=Tp(Ie.width,Ie.height,k.format,k.type);for(let le of k.layerUpdates){let Pe=Ie.data.subarray(le*be/Ie.data.BYTES_PER_ELEMENT,(le+1)*be/Ie.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,le,Ie.width,Ie.height,1,ze,Ke,Pe)}k.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Ie.width,Ie.height,Ie.depth,ze,Ke,Ie.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,je,Ie.width,Ie.height,Ie.depth,0,ze,Ke,Ie.data);else if(k.isData3DTexture)Y?($e&&t.texStorage3D(n.TEXTURE_3D,Xe,je,Ie.width,Ie.height,Ie.depth),ke&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Ie.width,Ie.height,Ie.depth,ze,Ke,Ie.data)):t.texImage3D(n.TEXTURE_3D,0,je,Ie.width,Ie.height,Ie.depth,0,ze,Ke,Ie.data);else if(k.isFramebufferTexture){if($e)if(Y)t.texStorage2D(n.TEXTURE_2D,Xe,je,Ie.width,Ie.height);else{let be=Ie.width,le=Ie.height;for(let Pe=0;Pe<Xe;Pe++)t.texImage2D(n.TEXTURE_2D,Pe,je,be,le,0,ze,Ke,null),be>>=1,le>>=1}}else if(at.length>0){if(Y&&$e){let be=re(at[0]);t.texStorage2D(n.TEXTURE_2D,Xe,je,be.width,be.height)}for(let be=0,le=at.length;be<le;be++)Be=at[be],Y?ke&&t.texSubImage2D(n.TEXTURE_2D,be,0,0,ze,Ke,Be):t.texImage2D(n.TEXTURE_2D,be,je,ze,Ke,Be);k.generateMipmaps=!1}else if(Y){if($e){let be=re(Ie);t.texStorage2D(n.TEXTURE_2D,Xe,je,be.width,be.height)}ke&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ze,Ke,Ie)}else t.texImage2D(n.TEXTURE_2D,0,je,ze,Ke,Ie);x(k)&&u(oe),Ge.__version=de.version,k.onUpdate&&k.onUpdate(k)}N.__version=k.version}function Z(N,k,q){if(k.image.length!==6)return;let oe=se(N,k),_e=k.source;t.bindTexture(n.TEXTURE_CUBE_MAP,N.__webglTexture,n.TEXTURE0+q);let de=i.get(_e);if(_e.version!==de.__version||oe===!0){t.activeTexture(n.TEXTURE0+q);let Ge=Ct.getPrimaries(Ct.workingColorSpace),Oe=k.colorSpace===Gs?null:Ct.getPrimaries(k.colorSpace),Ye=k.colorSpace===Gs||Ge===Oe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,k.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,k.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ye);let ct=k.isCompressedTexture||k.image[0].isCompressedTexture,Ie=k.image[0]&&k.image[0].isDataTexture,ze=[];for(let le=0;le<6;le++)!ct&&!Ie?ze[le]=v(k.image[le],!0,s.maxCubemapSize):ze[le]=Ie?k.image[le].image:k.image[le],ze[le]=ee(k,ze[le]);let Ke=ze[0],je=r.convert(k.format,k.colorSpace),Be=r.convert(k.type),at=y(k.internalFormat,je,Be,k.colorSpace),Y=k.isVideoTexture!==!0,$e=de.__version===void 0||oe===!0,ke=_e.dataReady,Xe=_(k,Ke);ge(n.TEXTURE_CUBE_MAP,k);let be;if(ct){Y&&$e&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Xe,at,Ke.width,Ke.height);for(let le=0;le<6;le++){be=ze[le].mipmaps;for(let Pe=0;Pe<be.length;Pe++){let it=be[Pe];k.format!==di?je!==null?Y?ke&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,0,0,it.width,it.height,je,it.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,at,it.width,it.height,0,it.data):dt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Y?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,0,0,it.width,it.height,je,Be,it.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe,at,it.width,it.height,0,je,Be,it.data)}}}else{if(be=k.mipmaps,Y&&$e){be.length>0&&Xe++;let le=re(ze[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Xe,at,le.width,le.height)}for(let le=0;le<6;le++)if(Ie){Y?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,ze[le].width,ze[le].height,je,Be,ze[le].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,at,ze[le].width,ze[le].height,0,je,Be,ze[le].data);for(let Pe=0;Pe<be.length;Pe++){let yt=be[Pe].image[le].image;Y?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,0,0,yt.width,yt.height,je,Be,yt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,at,yt.width,yt.height,0,je,Be,yt.data)}}else{Y?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,je,Be,ze[le]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,at,je,Be,ze[le]);for(let Pe=0;Pe<be.length;Pe++){let it=be[Pe];Y?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,0,0,je,Be,it.image[le]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,Pe+1,at,je,Be,it.image[le])}}}x(k)&&u(n.TEXTURE_CUBE_MAP),de.__version=_e.version,k.onUpdate&&k.onUpdate(k)}N.__version=k.version}function X(N,k,q,oe,_e,de){let Ge=r.convert(q.format,q.colorSpace),Oe=r.convert(q.type),Ye=y(q.internalFormat,Ge,Oe,q.colorSpace),ct=i.get(k),Ie=i.get(q);if(Ie.__renderTarget=k,!ct.__hasExternalTextures){let ze=Math.max(1,k.width>>de),Ke=Math.max(1,k.height>>de);_e===n.TEXTURE_3D||_e===n.TEXTURE_2D_ARRAY?t.texImage3D(_e,de,Ye,ze,Ke,k.depth,0,Ge,Oe,null):t.texImage2D(_e,de,Ye,ze,Ke,0,Ge,Oe,null)}t.bindFramebuffer(n.FRAMEBUFFER,N),qe(k)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,oe,_e,Ie.__webglTexture,0,z(k)):(_e===n.TEXTURE_2D||_e>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&_e<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,oe,_e,Ie.__webglTexture,de),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ue(N,k,q){if(n.bindRenderbuffer(n.RENDERBUFFER,N),k.depthBuffer){let oe=k.depthTexture,_e=oe&&oe.isDepthTexture?oe.type:null,de=w(k.stencilBuffer,_e),Ge=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;qe(k)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(k),de,k.width,k.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(k),de,k.width,k.height):n.renderbufferStorage(n.RENDERBUFFER,de,k.width,k.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ge,n.RENDERBUFFER,N)}else{let oe=k.textures;for(let _e=0;_e<oe.length;_e++){let de=oe[_e],Ge=r.convert(de.format,de.colorSpace),Oe=r.convert(de.type),Ye=y(de.internalFormat,Ge,Oe,de.colorSpace);qe(k)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(k),Ye,k.width,k.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(k),Ye,k.width,k.height):n.renderbufferStorage(n.RENDERBUFFER,Ye,k.width,k.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function fe(N,k,q){let oe=k.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,N),!(k.depthTexture&&k.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let _e=i.get(k.depthTexture);if(_e.__renderTarget=k,(!_e.__webglTexture||k.depthTexture.image.width!==k.width||k.depthTexture.image.height!==k.height)&&(k.depthTexture.image.width=k.width,k.depthTexture.image.height=k.height,k.depthTexture.needsUpdate=!0),oe){if(_e.__webglInit===void 0&&(_e.__webglInit=!0,k.depthTexture.addEventListener("dispose",S)),_e.__webglTexture===void 0){_e.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,_e.__webglTexture),ge(n.TEXTURE_CUBE_MAP,k.depthTexture);let ct=r.convert(k.depthTexture.format),Ie=r.convert(k.depthTexture.type),ze;k.depthTexture.format===hs?ze=n.DEPTH_COMPONENT24:k.depthTexture.format===pr&&(ze=n.DEPTH24_STENCIL8);for(let Ke=0;Ke<6;Ke++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ke,0,ze,k.width,k.height,0,ct,Ie,null)}}else D(k.depthTexture,0);let de=_e.__webglTexture,Ge=z(k),Oe=oe?n.TEXTURE_CUBE_MAP_POSITIVE_X+q:n.TEXTURE_2D,Ye=k.depthTexture.format===pr?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(k.depthTexture.format===hs)qe(k)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Ye,Oe,de,0,Ge):n.framebufferTexture2D(n.FRAMEBUFFER,Ye,Oe,de,0);else if(k.depthTexture.format===pr)qe(k)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Ye,Oe,de,0,Ge):n.framebufferTexture2D(n.FRAMEBUFFER,Ye,Oe,de,0);else throw new Error("Unknown depthTexture format")}function Re(N){let k=i.get(N),q=N.isWebGLCubeRenderTarget===!0;if(k.__boundDepthTexture!==N.depthTexture){let oe=N.depthTexture;if(k.__depthDisposeCallback&&k.__depthDisposeCallback(),oe){let _e=()=>{delete k.__boundDepthTexture,delete k.__depthDisposeCallback,oe.removeEventListener("dispose",_e)};oe.addEventListener("dispose",_e),k.__depthDisposeCallback=_e}k.__boundDepthTexture=oe}if(N.depthTexture&&!k.__autoAllocateDepthBuffer)if(q)for(let oe=0;oe<6;oe++)fe(k.__webglFramebuffer[oe],N,oe);else{let oe=N.texture.mipmaps;oe&&oe.length>0?fe(k.__webglFramebuffer[0],N,0):fe(k.__webglFramebuffer,N,0)}else if(q){k.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(n.FRAMEBUFFER,k.__webglFramebuffer[oe]),k.__webglDepthbuffer[oe]===void 0)k.__webglDepthbuffer[oe]=n.createRenderbuffer(),ue(k.__webglDepthbuffer[oe],N,!1);else{let _e=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=k.__webglDepthbuffer[oe];n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,_e,n.RENDERBUFFER,de)}}else{let oe=N.texture.mipmaps;if(oe&&oe.length>0?t.bindFramebuffer(n.FRAMEBUFFER,k.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,k.__webglFramebuffer),k.__webglDepthbuffer===void 0)k.__webglDepthbuffer=n.createRenderbuffer(),ue(k.__webglDepthbuffer,N,!1);else{let _e=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=k.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,_e,n.RENDERBUFFER,de)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ye(N,k,q){let oe=i.get(N);k!==void 0&&X(oe.__webglFramebuffer,N,N.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&Re(N)}function Te(N){let k=N.texture,q=i.get(N),oe=i.get(k);N.addEventListener("dispose",A);let _e=N.textures,de=N.isWebGLCubeRenderTarget===!0,Ge=_e.length>1;if(Ge||(oe.__webglTexture===void 0&&(oe.__webglTexture=n.createTexture()),oe.__version=k.version,a.memory.textures++),de){q.__webglFramebuffer=[];for(let Oe=0;Oe<6;Oe++)if(k.mipmaps&&k.mipmaps.length>0){q.__webglFramebuffer[Oe]=[];for(let Ye=0;Ye<k.mipmaps.length;Ye++)q.__webglFramebuffer[Oe][Ye]=n.createFramebuffer()}else q.__webglFramebuffer[Oe]=n.createFramebuffer()}else{if(k.mipmaps&&k.mipmaps.length>0){q.__webglFramebuffer=[];for(let Oe=0;Oe<k.mipmaps.length;Oe++)q.__webglFramebuffer[Oe]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(Ge)for(let Oe=0,Ye=_e.length;Oe<Ye;Oe++){let ct=i.get(_e[Oe]);ct.__webglTexture===void 0&&(ct.__webglTexture=n.createTexture(),a.memory.textures++)}if(N.samples>0&&qe(N)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let Oe=0;Oe<_e.length;Oe++){let Ye=_e[Oe];q.__webglColorRenderbuffer[Oe]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[Oe]);let ct=r.convert(Ye.format,Ye.colorSpace),Ie=r.convert(Ye.type),ze=y(Ye.internalFormat,ct,Ie,Ye.colorSpace,N.isXRRenderTarget===!0),Ke=z(N);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ke,ze,N.width,N.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Oe,n.RENDERBUFFER,q.__webglColorRenderbuffer[Oe])}n.bindRenderbuffer(n.RENDERBUFFER,null),N.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),ue(q.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(de){t.bindTexture(n.TEXTURE_CUBE_MAP,oe.__webglTexture),ge(n.TEXTURE_CUBE_MAP,k);for(let Oe=0;Oe<6;Oe++)if(k.mipmaps&&k.mipmaps.length>0)for(let Ye=0;Ye<k.mipmaps.length;Ye++)X(q.__webglFramebuffer[Oe][Ye],N,k,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Oe,Ye);else X(q.__webglFramebuffer[Oe],N,k,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Oe,0);x(k)&&u(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ge){for(let Oe=0,Ye=_e.length;Oe<Ye;Oe++){let ct=_e[Oe],Ie=i.get(ct),ze=n.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(ze=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ze,Ie.__webglTexture),ge(ze,ct),X(q.__webglFramebuffer,N,ct,n.COLOR_ATTACHMENT0+Oe,ze,0),x(ct)&&u(ze)}t.unbindTexture()}else{let Oe=n.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Oe=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Oe,oe.__webglTexture),ge(Oe,k),k.mipmaps&&k.mipmaps.length>0)for(let Ye=0;Ye<k.mipmaps.length;Ye++)X(q.__webglFramebuffer[Ye],N,k,n.COLOR_ATTACHMENT0,Oe,Ye);else X(q.__webglFramebuffer,N,k,n.COLOR_ATTACHMENT0,Oe,0);x(k)&&u(Oe),t.unbindTexture()}N.depthBuffer&&Re(N)}function Q(N){let k=N.textures;for(let q=0,oe=k.length;q<oe;q++){let _e=k[q];if(x(_e)){let de=g(N),Ge=i.get(_e).__webglTexture;t.bindTexture(de,Ge),u(de),t.unbindTexture()}}}let xe=[],ve=[];function De(N){if(N.samples>0){if(qe(N)===!1){let k=N.textures,q=N.width,oe=N.height,_e=n.COLOR_BUFFER_BIT,de=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ge=i.get(N),Oe=k.length>1;if(Oe)for(let ct=0;ct<k.length;ct++)t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ge.__webglMultisampledFramebuffer);let Ye=N.texture.mipmaps;Ye&&Ye.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer);for(let ct=0;ct<k.length;ct++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(_e|=n.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(_e|=n.STENCIL_BUFFER_BIT)),Oe){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ge.__webglColorRenderbuffer[ct]);let Ie=i.get(k[ct]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ie,0)}n.blitFramebuffer(0,0,q,oe,0,0,q,oe,_e,n.NEAREST),l===!0&&(xe.length=0,ve.length=0,xe.push(n.COLOR_ATTACHMENT0+ct),N.depthBuffer&&N.resolveDepthBuffer===!1&&(xe.push(de),ve.push(de),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ve)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,xe))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Oe)for(let ct=0;ct<k.length;ct++){t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,Ge.__webglColorRenderbuffer[ct]);let Ie=i.get(k[ct]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,Ie,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.resolveDepthBuffer===!1&&l){let k=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[k])}}}function z(N){return Math.min(s.maxSamples,N.samples)}function qe(N){let k=i.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&k.__useRenderToTexture!==!1}function Ue(N){let k=a.render.frame;d.get(N)!==k&&(d.set(N,k),N.update())}function ee(N,k){let q=N.colorSpace,oe=N.format,_e=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||q!==Vr&&q!==Gs&&(Ct.getTransfer(q)===Ut?(oe!==di||_e!==ci)&&dt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ft("WebGLTextures: Unsupported texture color space:",q)),k}function re(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(c.width=N.naturalWidth||N.width,c.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(c.width=N.displayWidth,c.height=N.displayHeight):(c.width=N.width,c.height=N.height),c}this.allocateTextureUnit=M,this.resetTextureUnits=R,this.setTexture2D=D,this.setTexture2DArray=L,this.setTexture3D=O,this.setTextureCube=B,this.rebindTextures=ye,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=Q,this.updateMultisampleRenderTarget=De,this.setupDepthRenderbuffer=Re,this.setupFrameBufferTexture=X,this.useMultisampledRTT=qe,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function V3(n,e){function t(i,s=Gs){let r,a=Ct.getTransfer(s);if(i===ci)return n.UNSIGNED_BYTE;if(i===vd)return n.UNSIGNED_SHORT_4_4_4_4;if(i===bd)return n.UNSIGNED_SHORT_5_5_5_1;if(i===pp)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===up)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===hp)return n.BYTE;if(i===fp)return n.SHORT;if(i===Qa)return n.UNSIGNED_SHORT;if(i===xd)return n.INT;if(i===es)return n.UNSIGNED_INT;if(i===zi)return n.FLOAT;if(i===gs)return n.HALF_FLOAT;if(i===mp)return n.ALPHA;if(i===gp)return n.RGB;if(i===di)return n.RGBA;if(i===hs)return n.DEPTH_COMPONENT;if(i===pr)return n.DEPTH_STENCIL;if(i===xs)return n.RED;if(i===yd)return n.RED_INTEGER;if(i===jr)return n.RG;if(i===wd)return n.RG_INTEGER;if(i===_d)return n.RGBA_INTEGER;if(i===wl||i===_l||i===Ml||i===Sl)if(a===Ut)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===wl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===_l)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ml)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Sl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===wl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===_l)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ml)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Sl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Md||i===Sd||i===Ed||i===Td)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Md)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Sd)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Ed)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Td)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ad||i===Rd||i===Cd||i===Id||i===kd||i===Pd||i===Ld)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Ad||i===Rd)return a===Ut?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Cd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Id)return r.COMPRESSED_R11_EAC;if(i===kd)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Pd)return r.COMPRESSED_RG11_EAC;if(i===Ld)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Dd||i===Nd||i===Od||i===Fd||i===Ud||i===Bd||i===zd||i===Hd||i===Vd||i===Gd||i===$d||i===Wd||i===qd||i===Xd)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Dd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Nd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Od)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Fd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ud)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Bd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===zd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Hd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Vd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Gd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===$d)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Wd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===qd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Xd)return a===Ut?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Yd||i===jd||i===Zd)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Yd)return a===Ut?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===jd)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Zd)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Jd||i===Kd||i===Qd||i===eh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Jd)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Kd)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Qd)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===eh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===eo?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var G3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,$3=`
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

}`,zp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new nl(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Qt({vertexShader:G3,fragmentShader:$3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ot(new li(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Hp=class extends Hs{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,h=null,f=null,p=null,m=null,v=typeof XRWebGLBinding<"u",x=new zp,u={},g=t.getContextAttributes(),y=null,w=null,_=[],S=[],A=new Fe,I=null,b=new nn;b.viewport=new Kt;let E=new nn;E.viewport=new Kt;let P=[b,E],R=new id,M=null,C=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let Z=_[J];return Z===void 0&&(Z=new $a,_[J]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(J){let Z=_[J];return Z===void 0&&(Z=new $a,_[J]=Z),Z.getGripSpace()},this.getHand=function(J){let Z=_[J];return Z===void 0&&(Z=new $a,_[J]=Z),Z.getHandSpace()};function D(J){let Z=S.indexOf(J.inputSource);if(Z===-1)return;let X=_[Z];X!==void 0&&(X.update(J.inputSource,J.frame,c||a),X.dispatchEvent({type:J.type,data:J.inputSource}))}function L(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",L),s.removeEventListener("inputsourceschange",O);for(let J=0;J<_.length;J++){let Z=S[J];Z!==null&&(S[J]=null,_[J].disconnect(Z))}M=null,C=null,x.reset();for(let J in u)delete u[J];e.setRenderTarget(y),p=null,f=null,h=null,s=null,w=null,Ce.stop(),i.isPresenting=!1,e.setPixelRatio(I),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,i.isPresenting===!0&&dt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,i.isPresenting===!0&&dt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",L),s.addEventListener("inputsourceschange",O),g.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(A),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let X=null,ue=null,fe=null;g.depth&&(fe=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,X=g.stencil?pr:hs,ue=g.stencil?eo:es);let Re={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Re),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),w=new xi(f.textureWidth,f.textureHeight,{format:di,type:ci,depthTexture:new ar(f.textureWidth,f.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,X),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let X={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,X),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new xi(p.framebufferWidth,p.framebufferHeight,{format:di,type:ci,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ce.setContext(s),Ce.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function O(J){for(let Z=0;Z<J.removed.length;Z++){let X=J.removed[Z],ue=S.indexOf(X);ue>=0&&(S[ue]=null,_[ue].disconnect(X))}for(let Z=0;Z<J.added.length;Z++){let X=J.added[Z],ue=S.indexOf(X);if(ue===-1){for(let Re=0;Re<_.length;Re++)if(Re>=S.length){S.push(X),ue=Re;break}else if(S[Re]===null){S[Re]=X,ue=Re;break}if(ue===-1)break}let fe=_[ue];fe&&fe.connect(X)}}let B=new $,U=new $;function V(J,Z,X){B.setFromMatrixPosition(Z.matrixWorld),U.setFromMatrixPosition(X.matrixWorld);let ue=B.distanceTo(U),fe=Z.projectionMatrix.elements,Re=X.projectionMatrix.elements,ye=fe[14]/(fe[10]-1),Te=fe[14]/(fe[10]+1),Q=(fe[9]+1)/fe[5],xe=(fe[9]-1)/fe[5],ve=(fe[8]-1)/fe[0],De=(Re[8]+1)/Re[0],z=ye*ve,qe=ye*De,Ue=ue/(-ve+De),ee=Ue*-ve;if(Z.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(ee),J.translateZ(Ue),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),fe[10]===-1)J.projectionMatrix.copy(Z.projectionMatrix),J.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{let re=ye+Ue,N=Te+Ue,k=z-ee,q=qe+(ue-ee),oe=Q*Te/N*re,_e=xe*Te/N*re;J.projectionMatrix.makePerspective(k,q,oe,_e,re,N),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function H(J,Z){Z===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(Z.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let Z=J.near,X=J.far;x.texture!==null&&(x.depthNear>0&&(Z=x.depthNear),x.depthFar>0&&(X=x.depthFar)),R.near=E.near=b.near=Z,R.far=E.far=b.far=X,(M!==R.near||C!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),M=R.near,C=R.far),R.layers.mask=J.layers.mask|6,b.layers.mask=R.layers.mask&3,E.layers.mask=R.layers.mask&5;let ue=J.parent,fe=R.cameras;H(R,ue);for(let Re=0;Re<fe.length;Re++)H(fe[Re],ue);fe.length===2?V(R,b,E):R.projectionMatrix.copy(b.projectionMatrix),ge(J,R,ue)};function ge(J,Z,X){X===null?J.matrix.copy(Z.matrixWorld):(J.matrix.copy(X.matrixWorld),J.matrix.invert(),J.matrix.multiply(Z.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(Z.projectionMatrix),J.projectionMatrixInverse.copy(Z.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Ha*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(J){l=J,f!==null&&(f.fixedFoveation=J),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=J)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(R)},this.getCameraTexture=function(J){return u[J]};let se=null;function pe(J,Z){if(d=Z.getViewerPose(c||a),m=Z,d!==null){let X=d.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let ue=!1;X.length!==R.cameras.length&&(R.cameras.length=0,ue=!0);for(let Te=0;Te<X.length;Te++){let Q=X[Te],xe=null;if(p!==null)xe=p.getViewport(Q);else{let De=h.getViewSubImage(f,Q);xe=De.viewport,Te===0&&(e.setRenderTargetTextures(w,De.colorTexture,De.depthStencilTexture),e.setRenderTarget(w))}let ve=P[Te];ve===void 0&&(ve=new nn,ve.layers.enable(Te),ve.viewport=new Kt,P[Te]=ve),ve.matrix.fromArray(Q.transform.matrix),ve.matrix.decompose(ve.position,ve.quaternion,ve.scale),ve.projectionMatrix.fromArray(Q.projectionMatrix),ve.projectionMatrixInverse.copy(ve.projectionMatrix).invert(),ve.viewport.set(xe.x,xe.y,xe.width,xe.height),Te===0&&(R.matrix.copy(ve.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),ue===!0&&R.cameras.push(ve)}let fe=s.enabledFeatures;if(fe&&fe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){h=i.getBinding();let Te=h.getDepthInformation(X[0]);Te&&Te.isValid&&Te.texture&&x.init(Te,s.renderState)}if(fe&&fe.includes("camera-access")&&v){e.state.unbindTexture(),h=i.getBinding();for(let Te=0;Te<X.length;Te++){let Q=X[Te].camera;if(Q){let xe=u[Q];xe||(xe=new nl,u[Q]=xe);let ve=h.getCameraImage(Q);xe.sourceTexture=ve}}}}for(let X=0;X<_.length;X++){let ue=S[X],fe=_[X];ue!==null&&fe!==void 0&&fe.update(ue,Z,c||a)}se&&se(J,Z),Z.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Z}),m=null}let Ce=new sg;Ce.setAnimationLoop(pe),this.setAnimationLoop=function(J){se=J},this.dispose=function(){}}},Qr=new vi,W3=new Tt;function q3(n,e){function t(x,u){x.matrixAutoUpdate===!0&&x.updateMatrix(),u.value.copy(x.matrix)}function i(x,u){u.color.getRGB(x.fogColor.value,_p(n)),u.isFog?(x.fogNear.value=u.near,x.fogFar.value=u.far):u.isFogExp2&&(x.fogDensity.value=u.density)}function s(x,u,g,y,w){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(x,u):u.isMeshToonMaterial?(r(x,u),h(x,u)):u.isMeshPhongMaterial?(r(x,u),d(x,u)):u.isMeshStandardMaterial?(r(x,u),f(x,u),u.isMeshPhysicalMaterial&&p(x,u,w)):u.isMeshMatcapMaterial?(r(x,u),m(x,u)):u.isMeshDepthMaterial?r(x,u):u.isMeshDistanceMaterial?(r(x,u),v(x,u)):u.isMeshNormalMaterial?r(x,u):u.isLineBasicMaterial?(a(x,u),u.isLineDashedMaterial&&o(x,u)):u.isPointsMaterial?l(x,u,g,y):u.isSpriteMaterial?c(x,u):u.isShadowMaterial?(x.color.value.copy(u.color),x.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(x,u){x.opacity.value=u.opacity,u.color&&x.diffuse.value.copy(u.color),u.emissive&&x.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(x.map.value=u.map,t(u.map,x.mapTransform)),u.alphaMap&&(x.alphaMap.value=u.alphaMap,t(u.alphaMap,x.alphaMapTransform)),u.bumpMap&&(x.bumpMap.value=u.bumpMap,t(u.bumpMap,x.bumpMapTransform),x.bumpScale.value=u.bumpScale,u.side===Vn&&(x.bumpScale.value*=-1)),u.normalMap&&(x.normalMap.value=u.normalMap,t(u.normalMap,x.normalMapTransform),x.normalScale.value.copy(u.normalScale),u.side===Vn&&x.normalScale.value.negate()),u.displacementMap&&(x.displacementMap.value=u.displacementMap,t(u.displacementMap,x.displacementMapTransform),x.displacementScale.value=u.displacementScale,x.displacementBias.value=u.displacementBias),u.emissiveMap&&(x.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,x.emissiveMapTransform)),u.specularMap&&(x.specularMap.value=u.specularMap,t(u.specularMap,x.specularMapTransform)),u.alphaTest>0&&(x.alphaTest.value=u.alphaTest);let g=e.get(u),y=g.envMap,w=g.envMapRotation;y&&(x.envMap.value=y,Qr.copy(w),Qr.x*=-1,Qr.y*=-1,Qr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Qr.y*=-1,Qr.z*=-1),x.envMapRotation.value.setFromMatrix4(W3.makeRotationFromEuler(Qr)),x.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,x.reflectivity.value=u.reflectivity,x.ior.value=u.ior,x.refractionRatio.value=u.refractionRatio),u.lightMap&&(x.lightMap.value=u.lightMap,x.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,x.lightMapTransform)),u.aoMap&&(x.aoMap.value=u.aoMap,x.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,x.aoMapTransform))}function a(x,u){x.diffuse.value.copy(u.color),x.opacity.value=u.opacity,u.map&&(x.map.value=u.map,t(u.map,x.mapTransform))}function o(x,u){x.dashSize.value=u.dashSize,x.totalSize.value=u.dashSize+u.gapSize,x.scale.value=u.scale}function l(x,u,g,y){x.diffuse.value.copy(u.color),x.opacity.value=u.opacity,x.size.value=u.size*g,x.scale.value=y*.5,u.map&&(x.map.value=u.map,t(u.map,x.uvTransform)),u.alphaMap&&(x.alphaMap.value=u.alphaMap,t(u.alphaMap,x.alphaMapTransform)),u.alphaTest>0&&(x.alphaTest.value=u.alphaTest)}function c(x,u){x.diffuse.value.copy(u.color),x.opacity.value=u.opacity,x.rotation.value=u.rotation,u.map&&(x.map.value=u.map,t(u.map,x.mapTransform)),u.alphaMap&&(x.alphaMap.value=u.alphaMap,t(u.alphaMap,x.alphaMapTransform)),u.alphaTest>0&&(x.alphaTest.value=u.alphaTest)}function d(x,u){x.specular.value.copy(u.specular),x.shininess.value=Math.max(u.shininess,1e-4)}function h(x,u){u.gradientMap&&(x.gradientMap.value=u.gradientMap)}function f(x,u){x.metalness.value=u.metalness,u.metalnessMap&&(x.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,x.metalnessMapTransform)),x.roughness.value=u.roughness,u.roughnessMap&&(x.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,x.roughnessMapTransform)),u.envMap&&(x.envMapIntensity.value=u.envMapIntensity)}function p(x,u,g){x.ior.value=u.ior,u.sheen>0&&(x.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),x.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(x.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,x.sheenColorMapTransform)),u.sheenRoughnessMap&&(x.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,x.sheenRoughnessMapTransform))),u.clearcoat>0&&(x.clearcoat.value=u.clearcoat,x.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(x.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,x.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(x.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Vn&&x.clearcoatNormalScale.value.negate())),u.dispersion>0&&(x.dispersion.value=u.dispersion),u.iridescence>0&&(x.iridescence.value=u.iridescence,x.iridescenceIOR.value=u.iridescenceIOR,x.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(x.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,x.iridescenceMapTransform)),u.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),u.transmission>0&&(x.transmission.value=u.transmission,x.transmissionSamplerMap.value=g.texture,x.transmissionSamplerSize.value.set(g.width,g.height),u.transmissionMap&&(x.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,x.transmissionMapTransform)),x.thickness.value=u.thickness,u.thicknessMap&&(x.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=u.attenuationDistance,x.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(x.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(x.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=u.specularIntensity,x.specularColor.value.copy(u.specularColor),u.specularColorMap&&(x.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,x.specularColorMapTransform)),u.specularIntensityMap&&(x.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,x.specularIntensityMapTransform))}function m(x,u){u.matcap&&(x.matcap.value=u.matcap)}function v(x,u){let g=e.get(u).light;x.referencePosition.value.setFromMatrixPosition(g.matrixWorld),x.nearDistance.value=g.shadow.camera.near,x.farDistance.value=g.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function X3(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(g,y){let w=y.program;i.uniformBlockBinding(g,w)}function c(g,y){let w=s[g.id];w===void 0&&(m(g),w=d(g),s[g.id]=w,g.addEventListener("dispose",x));let _=y.program;i.updateUBOMapping(g,_);let S=e.render.frame;r[g.id]!==S&&(f(g),r[g.id]=S)}function d(g){let y=h();g.__bindingPointIndex=y;let w=n.createBuffer(),_=g.__size,S=g.usage;return n.bindBuffer(n.UNIFORM_BUFFER,w),n.bufferData(n.UNIFORM_BUFFER,_,S),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,w),w}function h(){for(let g=0;g<o;g++)if(a.indexOf(g)===-1)return a.push(g),g;return ft("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(g){let y=s[g.id],w=g.uniforms,_=g.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let S=0,A=w.length;S<A;S++){let I=Array.isArray(w[S])?w[S]:[w[S]];for(let b=0,E=I.length;b<E;b++){let P=I[b];if(p(P,S,b,_)===!0){let R=P.__offset,M=Array.isArray(P.value)?P.value:[P.value],C=0;for(let D=0;D<M.length;D++){let L=M[D],O=v(L);typeof L=="number"||typeof L=="boolean"?(P.__data[0]=L,n.bufferSubData(n.UNIFORM_BUFFER,R+C,P.__data)):L.isMatrix3?(P.__data[0]=L.elements[0],P.__data[1]=L.elements[1],P.__data[2]=L.elements[2],P.__data[3]=0,P.__data[4]=L.elements[3],P.__data[5]=L.elements[4],P.__data[6]=L.elements[5],P.__data[7]=0,P.__data[8]=L.elements[6],P.__data[9]=L.elements[7],P.__data[10]=L.elements[8],P.__data[11]=0):(L.toArray(P.__data,C),C+=O.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(g,y,w,_){let S=g.value,A=y+"_"+w;if(_[A]===void 0)return typeof S=="number"||typeof S=="boolean"?_[A]=S:_[A]=S.clone(),!0;{let I=_[A];if(typeof S=="number"||typeof S=="boolean"){if(I!==S)return _[A]=S,!0}else if(I.equals(S)===!1)return I.copy(S),!0}return!1}function m(g){let y=g.uniforms,w=0,_=16;for(let A=0,I=y.length;A<I;A++){let b=Array.isArray(y[A])?y[A]:[y[A]];for(let E=0,P=b.length;E<P;E++){let R=b[E],M=Array.isArray(R.value)?R.value:[R.value];for(let C=0,D=M.length;C<D;C++){let L=M[C],O=v(L),B=w%_,U=B%O.boundary,V=B+U;w+=U,V!==0&&_-V<O.storage&&(w+=_-V),R.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=w,w+=O.storage}}}let S=w%_;return S>0&&(w+=_-S),g.__size=w,g.__cache={},this}function v(g){let y={boundary:0,storage:0};return typeof g=="number"||typeof g=="boolean"?(y.boundary=4,y.storage=4):g.isVector2?(y.boundary=8,y.storage=8):g.isVector3||g.isColor?(y.boundary=16,y.storage=12):g.isVector4?(y.boundary=16,y.storage=16):g.isMatrix3?(y.boundary=48,y.storage=48):g.isMatrix4?(y.boundary=64,y.storage=64):g.isTexture?dt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):dt("WebGLRenderer: Unsupported uniform value type.",g),y}function x(g){let y=g.target;y.removeEventListener("dispose",x);let w=a.indexOf(y.__bindingPointIndex);a.splice(w,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function u(){for(let g in s)n.deleteBuffer(s[g]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var Y3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),vs=null;function j3(){return vs===null&&(vs=new oi(Y3,16,16,jr,gs),vs.name="DFG_LUT",vs.minFilter=Wt,vs.magFilter=Wt,vs.wrapS=Ni,vs.wrapT=Ni,vs.generateMipmaps=!1,vs.needsUpdate=!0),vs}var ys=class{constructor(e={}){let{canvas:t=Am(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:p=ci}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let v=p,x=new Set([_d,wd,yd]),u=new Set([ci,es,Qa,eo,vd,bd]),g=new Uint32Array(4),y=new Int32Array(4),w=null,_=null,S=[],A=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ki,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,E=!1;this._outputColorSpace=Jt;let P=0,R=0,M=null,C=-1,D=null,L=new Kt,O=new Kt,B=null,U=new Je(0),V=0,H=t.width,ge=t.height,se=1,pe=null,Ce=null,J=new Kt(0,0,H,ge),Z=new Kt(0,0,H,ge),X=!1,ue=new Wa,fe=!1,Re=!1,ye=new Tt,Te=new $,Q=new Kt,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function De(){return M===null?se:1}let z=i;function qe(F,K){return t.getContext(F,K)}try{let F={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",it,!1),t.addEventListener("webglcontextrestored",yt,!1),t.addEventListener("webglcontextcreationerror",mt,!1),z===null){let K="webgl2";if(z=qe(K,F),z===null)throw qe(K)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(F){throw ft("WebGLRenderer: "+F.message),F}let Ue,ee,re,N,k,q,oe,_e,de,Ge,Oe,Ye,ct,Ie,ze,Ke,je,Be,at,Y,$e,ke,Xe,be;function le(){Ue=new nw(z),Ue.init(),ke=new V3(z,Ue),ee=new Xy(z,Ue,e,ke),re=new z3(z,Ue),ee.reversedDepthBuffer&&f&&re.buffers.depth.setReversed(!0),N=new rw(z),k=new E3,q=new H3(z,Ue,re,k,ee,ke,N),oe=new jy(b),_e=new tw(b),de=new cv(z),Xe=new Wy(z,de),Ge=new iw(z,de,N,Xe),Oe=new ow(z,Ge,de,N),at=new aw(z,ee,q),Ke=new Yy(k),Ye=new S3(b,oe,_e,Ue,ee,Xe,Ke),ct=new q3(b,k),Ie=new A3,ze=new L3(Ue),Be=new $y(b,oe,_e,re,Oe,m,l),je=new U3(b,Oe,ee),be=new X3(z,N,ee,re),Y=new qy(z,Ue,N),$e=new sw(z,Ue,N),N.programs=Ye.programs,b.capabilities=ee,b.extensions=Ue,b.properties=k,b.renderLists=Ie,b.shadowMap=je,b.state=re,b.info=N}le(),v!==ci&&(I=new cw(v,t.width,t.height,s,r));let Pe=new Hp(b,z);this.xr=Pe,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let F=Ue.get("WEBGL_lose_context");F&&F.loseContext()},this.forceContextRestore=function(){let F=Ue.get("WEBGL_lose_context");F&&F.restoreContext()},this.getPixelRatio=function(){return se},this.setPixelRatio=function(F){F!==void 0&&(se=F,this.setSize(H,ge,!1))},this.getSize=function(F){return F.set(H,ge)},this.setSize=function(F,K,me=!0){if(Pe.isPresenting){dt("WebGLRenderer: Can't change size while VR device is presenting.");return}H=F,ge=K,t.width=Math.floor(F*se),t.height=Math.floor(K*se),me===!0&&(t.style.width=F+"px",t.style.height=K+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,F,K)},this.getDrawingBufferSize=function(F){return F.set(H*se,ge*se).floor()},this.setDrawingBufferSize=function(F,K,me){H=F,ge=K,se=me,t.width=Math.floor(F*me),t.height=Math.floor(K*me),this.setViewport(0,0,F,K)},this.setEffects=function(F){if(v===ci){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(F){for(let K=0;K<F.length;K++)if(F[K].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(F||[])},this.getCurrentViewport=function(F){return F.copy(L)},this.getViewport=function(F){return F.copy(J)},this.setViewport=function(F,K,me,he){F.isVector4?J.set(F.x,F.y,F.z,F.w):J.set(F,K,me,he),re.viewport(L.copy(J).multiplyScalar(se).round())},this.getScissor=function(F){return F.copy(Z)},this.setScissor=function(F,K,me,he){F.isVector4?Z.set(F.x,F.y,F.z,F.w):Z.set(F,K,me,he),re.scissor(O.copy(Z).multiplyScalar(se).round())},this.getScissorTest=function(){return X},this.setScissorTest=function(F){re.setScissorTest(X=F)},this.setOpaqueSort=function(F){pe=F},this.setTransparentSort=function(F){Ce=F},this.getClearColor=function(F){return F.copy(Be.getClearColor())},this.setClearColor=function(){Be.setClearColor(...arguments)},this.getClearAlpha=function(){return Be.getClearAlpha()},this.setClearAlpha=function(){Be.setClearAlpha(...arguments)},this.clear=function(F=!0,K=!0,me=!0){let he=0;if(F){let ie=!1;if(M!==null){let Ve=M.texture.format;ie=x.has(Ve)}if(ie){let Ve=M.texture.type,G=u.has(Ve),W=Be.getClearColor(),te=Be.getClearAlpha(),ae=W.r,we=W.g,Le=W.b;G?(g[0]=ae,g[1]=we,g[2]=Le,g[3]=te,z.clearBufferuiv(z.COLOR,0,g)):(y[0]=ae,y[1]=we,y[2]=Le,y[3]=te,z.clearBufferiv(z.COLOR,0,y))}else he|=z.COLOR_BUFFER_BIT}K&&(he|=z.DEPTH_BUFFER_BIT),me&&(he|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(he)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",it,!1),t.removeEventListener("webglcontextrestored",yt,!1),t.removeEventListener("webglcontextcreationerror",mt,!1),Be.dispose(),Ie.dispose(),ze.dispose(),k.dispose(),oe.dispose(),_e.dispose(),Oe.dispose(),Xe.dispose(),be.dispose(),Ye.dispose(),Pe.dispose(),Pe.removeEventListener("sessionstart",$i),Pe.removeEventListener("sessionend",Cr),ki.stop()};function it(F){F.preventDefault(),yp("WebGLRenderer: Context Lost."),E=!0}function yt(){yp("WebGLRenderer: Context Restored."),E=!1;let F=N.autoReset,K=je.enabled,me=je.autoUpdate,he=je.needsUpdate,ie=je.type;le(),N.autoReset=F,je.enabled=K,je.autoUpdate=me,je.needsUpdate=he,je.type=ie}function mt(F){ft("WebGLRenderer: A WebGL context could not be created. Reason: ",F.statusMessage)}function zn(F){let K=F.target;K.removeEventListener("dispose",zn),ii(K)}function ii(F){Kl(F),k.remove(F)}function Kl(F){let K=k.get(F).programs;K!==void 0&&(K.forEach(function(me){Ye.releaseProgram(me)}),F.isShaderMaterial&&Ye.releaseShaderCache(F))}this.renderBufferDirect=function(F,K,me,he,ie,Ve){K===null&&(K=xe);let G=ie.isMesh&&ie.matrixWorld.determinant()<0,W=To(F,K,me,he,ie);re.setMaterial(he,G);let te=me.index,ae=1;if(he.wireframe===!0){if(te=Ge.getWireframeAttribute(me),te===void 0)return;ae=2}let we=me.drawRange,Le=me.attributes.position,He=we.start*ae,rt=(we.start+we.count)*ae;Ve!==null&&(He=Math.max(He,Ve.start*ae),rt=Math.min(rt,(Ve.start+Ve.count)*ae)),te!==null?(He=Math.max(He,0),rt=Math.min(rt,te.count)):Le!=null&&(He=Math.max(He,0),rt=Math.min(rt,Le.count));let et=rt-He;if(et<0||et===1/0)return;Xe.setup(ie,he,W,me,te);let Ze,Qe=Y;if(te!==null&&(Ze=de.get(te),Qe=$e,Qe.setIndex(Ze)),ie.isMesh)he.wireframe===!0?(re.setLineWidth(he.wireframeLinewidth*De()),Qe.setMode(z.LINES)):Qe.setMode(z.TRIANGLES);else if(ie.isLine){let Ne=he.linewidth;Ne===void 0&&(Ne=1),re.setLineWidth(Ne*De()),ie.isLineSegments?Qe.setMode(z.LINES):ie.isLineLoop?Qe.setMode(z.LINE_LOOP):Qe.setMode(z.LINE_STRIP)}else ie.isPoints?Qe.setMode(z.POINTS):ie.isSprite&&Qe.setMode(z.TRIANGLES);if(ie.isBatchedMesh)if(ie._multiDrawInstances!==null)za("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Qe.renderMultiDrawInstances(ie._multiDrawStarts,ie._multiDrawCounts,ie._multiDrawCount,ie._multiDrawInstances);else if(Ue.get("WEBGL_multi_draw"))Qe.renderMultiDraw(ie._multiDrawStarts,ie._multiDrawCounts,ie._multiDrawCount);else{let Ne=ie._multiDrawStarts,gt=ie._multiDrawCounts,xt=ie._multiDrawCount,un=te?de.get(te).bytesPerElement:1,si=k.get(he).currentProgram.getUniforms();for(let mn=0;mn<xt;mn++)si.setValue(z,"_gl_DrawID",mn),Qe.render(Ne[mn]/un,gt[mn])}else if(ie.isInstancedMesh)Qe.renderInstances(He,et,ie.count);else if(me.isInstancedBufferGeometry){let Ne=me._maxInstanceCount!==void 0?me._maxInstanceCount:1/0,gt=Math.min(me.instanceCount,Ne);Qe.renderInstances(He,et,gt)}else Qe.render(He,et)};function Rr(F,K,me){F.transparent===!0&&F.side===ln&&F.forceSinglePass===!1?(F.side=Vn,F.needsUpdate=!0,kr(F,K,me),F.side=ds,F.needsUpdate=!0,kr(F,K,me),F.side=ln):kr(F,K,me)}this.compile=function(F,K,me=null){me===null&&(me=F),_=ze.get(me),_.init(K),A.push(_),me.traverseVisible(function(ie){ie.isLight&&ie.layers.test(K.layers)&&(_.pushLight(ie),ie.castShadow&&_.pushShadow(ie))}),F!==me&&F.traverseVisible(function(ie){ie.isLight&&ie.layers.test(K.layers)&&(_.pushLight(ie),ie.castShadow&&_.pushShadow(ie))}),_.setupLights();let he=new Set;return F.traverse(function(ie){if(!(ie.isMesh||ie.isPoints||ie.isLine||ie.isSprite))return;let Ve=ie.material;if(Ve)if(Array.isArray(Ve))for(let G=0;G<Ve.length;G++){let W=Ve[G];Rr(W,me,ie),he.add(W)}else Rr(Ve,me,ie),he.add(Ve)}),_=A.pop(),he},this.compileAsync=function(F,K,me=null){let he=this.compile(F,K,me);return new Promise(ie=>{function Ve(){if(he.forEach(function(G){k.get(G).currentProgram.isReady()&&he.delete(G)}),he.size===0){ie(F);return}setTimeout(Ve,10)}Ue.get("KHR_parallel_shader_compile")!==null?Ve():setTimeout(Ve,10)})};let ba=null;function pn(F){ba&&ba(F)}function $i(){ki.stop()}function Cr(){ki.start()}let ki=new sg;ki.setAnimationLoop(pn),typeof self<"u"&&ki.setContext(self),this.setAnimationLoop=function(F){ba=F,Pe.setAnimationLoop(F),F===null?ki.stop():ki.start()},Pe.addEventListener("sessionstart",$i),Pe.addEventListener("sessionend",Cr),this.render=function(F,K){if(K!==void 0&&K.isCamera!==!0){ft("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;let me=Pe.enabled===!0&&Pe.isPresenting===!0,he=I!==null&&(M===null||me)&&I.begin(b,M);if(F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),K.parent===null&&K.matrixWorldAutoUpdate===!0&&K.updateMatrixWorld(),Pe.enabled===!0&&Pe.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(Pe.cameraAutoUpdate===!0&&Pe.updateCamera(K),K=Pe.getCamera()),F.isScene===!0&&F.onBeforeRender(b,F,K,M),_=ze.get(F,A.length),_.init(K),A.push(_),ye.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),ue.setFromProjectionMatrix(ye,ji,K.reversedDepth),Re=this.localClippingEnabled,fe=Ke.init(this.clippingPlanes,Re),w=Ie.get(F,S.length),w.init(),S.push(w),Pe.enabled===!0&&Pe.isPresenting===!0){let G=b.xr.getDepthSensingMesh();G!==null&&ya(G,K,-1/0,b.sortObjects)}ya(F,K,0,b.sortObjects),w.finish(),b.sortObjects===!0&&w.sort(pe,Ce),ve=Pe.enabled===!1||Pe.isPresenting===!1||Pe.hasDepthSensing()===!1,ve&&Be.addToRenderList(w,F),this.info.render.frame++,fe===!0&&Ke.beginShadows();let ie=_.state.shadowsArray;if(je.render(ie,F,K),fe===!0&&Ke.endShadows(),this.info.autoReset===!0&&this.info.reset(),(he&&I.hasRenderPass())===!1){let G=w.opaque,W=w.transmissive;if(_.setupLights(),K.isArrayCamera){let te=K.cameras;if(W.length>0)for(let ae=0,we=te.length;ae<we;ae++){let Le=te[ae];ks(G,W,F,Le)}ve&&Be.render(F);for(let ae=0,we=te.length;ae<we;ae++){let Le=te[ae];_o(w,F,Le,Le.viewport)}}else W.length>0&&ks(G,W,F,K),ve&&Be.render(F),_o(w,F,K)}M!==null&&R===0&&(q.updateMultisampleRenderTarget(M),q.updateRenderTargetMipmap(M)),he&&I.end(b),F.isScene===!0&&F.onAfterRender(b,F,K),Xe.resetDefaultState(),C=-1,D=null,A.pop(),A.length>0?(_=A[A.length-1],fe===!0&&Ke.setGlobalState(b.clippingPlanes,_.state.camera)):_=null,S.pop(),S.length>0?w=S[S.length-1]:w=null};function ya(F,K,me,he){if(F.visible===!1)return;if(F.layers.test(K.layers)){if(F.isGroup)me=F.renderOrder;else if(F.isLOD)F.autoUpdate===!0&&F.update(K);else if(F.isLight)_.pushLight(F),F.castShadow&&_.pushShadow(F);else if(F.isSprite){if(!F.frustumCulled||ue.intersectsSprite(F)){he&&Q.setFromMatrixPosition(F.matrixWorld).applyMatrix4(ye);let G=Oe.update(F),W=F.material;W.visible&&w.push(F,G,W,me,Q.z,null)}}else if((F.isMesh||F.isLine||F.isPoints)&&(!F.frustumCulled||ue.intersectsObject(F))){let G=Oe.update(F),W=F.material;if(he&&(F.boundingSphere!==void 0?(F.boundingSphere===null&&F.computeBoundingSphere(),Q.copy(F.boundingSphere.center)):(G.boundingSphere===null&&G.computeBoundingSphere(),Q.copy(G.boundingSphere.center)),Q.applyMatrix4(F.matrixWorld).applyMatrix4(ye)),Array.isArray(W)){let te=G.groups;for(let ae=0,we=te.length;ae<we;ae++){let Le=te[ae],He=W[Le.materialIndex];He&&He.visible&&w.push(F,G,He,me,Q.z,Le)}}else W.visible&&w.push(F,G,W,me,Q.z,null)}}let Ve=F.children;for(let G=0,W=Ve.length;G<W;G++)ya(Ve[G],K,me,he)}function _o(F,K,me,he){let{opaque:ie,transmissive:Ve,transparent:G}=F;_.setupLightsView(me),fe===!0&&Ke.setGlobalState(b.clippingPlanes,me),he&&re.viewport(L.copy(he)),ie.length>0&&Ir(ie,K,me),Ve.length>0&&Ir(Ve,K,me),G.length>0&&Ir(G,K,me),re.buffers.depth.setTest(!0),re.buffers.depth.setMask(!0),re.buffers.color.setMask(!0),re.setPolygonOffset(!1)}function ks(F,K,me,he){if((me.isScene===!0?me.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[he.id]===void 0){let He=Ue.has("EXT_color_buffer_half_float")||Ue.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[he.id]=new xi(1,1,{generateMipmaps:!0,type:He?gs:ci,minFilter:Bi,samples:ee.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ct.workingColorSpace})}let Ve=_.state.transmissionRenderTarget[he.id],G=he.viewport||L;Ve.setSize(G.z*b.transmissionResolutionScale,G.w*b.transmissionResolutionScale);let W=b.getRenderTarget(),te=b.getActiveCubeFace(),ae=b.getActiveMipmapLevel();b.setRenderTarget(Ve),b.getClearColor(U),V=b.getClearAlpha(),V<1&&b.setClearColor(16777215,.5),b.clear(),ve&&Be.render(me);let we=b.toneMapping;b.toneMapping=Ki;let Le=he.viewport;if(he.viewport!==void 0&&(he.viewport=void 0),_.setupLightsView(he),fe===!0&&Ke.setGlobalState(b.clippingPlanes,he),Ir(F,me,he),q.updateMultisampleRenderTarget(Ve),q.updateRenderTargetMipmap(Ve),Ue.has("WEBGL_multisampled_render_to_texture")===!1){let He=!1;for(let rt=0,et=K.length;rt<et;rt++){let Ze=K[rt],{object:Qe,geometry:Ne,material:gt,group:xt}=Ze;if(gt.side===ln&&Qe.layers.test(he.layers)){let un=gt.side;gt.side=Vn,gt.needsUpdate=!0,Mo(Qe,me,he,Ne,gt,xt),gt.side=un,gt.needsUpdate=!0,He=!0}}He===!0&&(q.updateMultisampleRenderTarget(Ve),q.updateRenderTargetMipmap(Ve))}b.setRenderTarget(W,te,ae),b.setClearColor(U,V),Le!==void 0&&(he.viewport=Le),b.toneMapping=we}function Ir(F,K,me){let he=K.isScene===!0?K.overrideMaterial:null;for(let ie=0,Ve=F.length;ie<Ve;ie++){let G=F[ie],{object:W,geometry:te,group:ae}=G,we=G.material;we.allowOverride===!0&&he!==null&&(we=he),W.layers.test(me.layers)&&Mo(W,K,me,te,we,ae)}}function Mo(F,K,me,he,ie,Ve){F.onBeforeRender(b,K,me,he,ie,Ve),F.modelViewMatrix.multiplyMatrices(me.matrixWorldInverse,F.matrixWorld),F.normalMatrix.getNormalMatrix(F.modelViewMatrix),ie.onBeforeRender(b,K,me,he,F,Ve),ie.transparent===!0&&ie.side===ln&&ie.forceSinglePass===!1?(ie.side=Vn,ie.needsUpdate=!0,b.renderBufferDirect(me,K,he,ie,F,Ve),ie.side=ds,ie.needsUpdate=!0,b.renderBufferDirect(me,K,he,ie,F,Ve),ie.side=ln):b.renderBufferDirect(me,K,he,ie,F,Ve),F.onAfterRender(b,K,me,he,ie,Ve)}function kr(F,K,me){K.isScene!==!0&&(K=xe);let he=k.get(F),ie=_.state.lights,Ve=_.state.shadowsArray,G=ie.state.version,W=Ye.getParameters(F,ie.state,Ve,K,me),te=Ye.getProgramCacheKey(W),ae=he.programs;he.environment=F.isMeshStandardMaterial?K.environment:null,he.fog=K.fog,he.envMap=(F.isMeshStandardMaterial?_e:oe).get(F.envMap||he.environment),he.envMapRotation=he.environment!==null&&F.envMap===null?K.environmentRotation:F.envMapRotation,ae===void 0&&(F.addEventListener("dispose",zn),ae=new Map,he.programs=ae);let we=ae.get(te);if(we!==void 0){if(he.currentProgram===we&&he.lightsStateVersion===G)return Eo(F,W),we}else W.uniforms=Ye.getUniforms(F),F.onBeforeCompile(W,b),we=Ye.acquireProgram(W,te),ae.set(te,we),he.uniforms=W.uniforms;let Le=he.uniforms;return(!F.isShaderMaterial&&!F.isRawShaderMaterial||F.clipping===!0)&&(Le.clippingPlanes=Ke.uniform),Eo(F,W),he.needsLights=Ql(F),he.lightsStateVersion=G,he.needsLights&&(Le.ambientLightColor.value=ie.state.ambient,Le.lightProbe.value=ie.state.probe,Le.directionalLights.value=ie.state.directional,Le.directionalLightShadows.value=ie.state.directionalShadow,Le.spotLights.value=ie.state.spot,Le.spotLightShadows.value=ie.state.spotShadow,Le.rectAreaLights.value=ie.state.rectArea,Le.ltc_1.value=ie.state.rectAreaLTC1,Le.ltc_2.value=ie.state.rectAreaLTC2,Le.pointLights.value=ie.state.point,Le.pointLightShadows.value=ie.state.pointShadow,Le.hemisphereLights.value=ie.state.hemi,Le.directionalShadowMap.value=ie.state.directionalShadowMap,Le.directionalShadowMatrix.value=ie.state.directionalShadowMatrix,Le.spotShadowMap.value=ie.state.spotShadowMap,Le.spotLightMatrix.value=ie.state.spotLightMatrix,Le.spotLightMap.value=ie.state.spotLightMap,Le.pointShadowMap.value=ie.state.pointShadowMap,Le.pointShadowMatrix.value=ie.state.pointShadowMatrix),he.currentProgram=we,he.uniformsList=null,we}function So(F){if(F.uniformsList===null){let K=F.currentProgram.getUniforms();F.uniformsList=no.seqWithValue(K.seq,F.uniforms)}return F.uniformsList}function Eo(F,K){let me=k.get(F);me.outputColorSpace=K.outputColorSpace,me.batching=K.batching,me.batchingColor=K.batchingColor,me.instancing=K.instancing,me.instancingColor=K.instancingColor,me.instancingMorph=K.instancingMorph,me.skinning=K.skinning,me.morphTargets=K.morphTargets,me.morphNormals=K.morphNormals,me.morphColors=K.morphColors,me.morphTargetsCount=K.morphTargetsCount,me.numClippingPlanes=K.numClippingPlanes,me.numIntersection=K.numClipIntersection,me.vertexAlphas=K.vertexAlphas,me.vertexTangents=K.vertexTangents,me.toneMapping=K.toneMapping}function To(F,K,me,he,ie){K.isScene!==!0&&(K=xe),q.resetTextureUnits();let Ve=K.fog,G=he.isMeshStandardMaterial?K.environment:null,W=M===null?b.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:Vr,te=(he.isMeshStandardMaterial?_e:oe).get(he.envMap||G),ae=he.vertexColors===!0&&!!me.attributes.color&&me.attributes.color.itemSize===4,we=!!me.attributes.tangent&&(!!he.normalMap||he.anisotropy>0),Le=!!me.morphAttributes.position,He=!!me.morphAttributes.normal,rt=!!me.morphAttributes.color,et=Ki;he.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(et=b.toneMapping);let Ze=me.morphAttributes.position||me.morphAttributes.normal||me.morphAttributes.color,Qe=Ze!==void 0?Ze.length:0,Ne=k.get(he),gt=_.state.lights;if(fe===!0&&(Re===!0||F!==D)){let Me=F===D&&he.id===C;Ke.setState(he,F,Me)}let xt=!1;he.version===Ne.__version?(Ne.needsLights&&Ne.lightsStateVersion!==gt.state.version||Ne.outputColorSpace!==W||ie.isBatchedMesh&&Ne.batching===!1||!ie.isBatchedMesh&&Ne.batching===!0||ie.isBatchedMesh&&Ne.batchingColor===!0&&ie.colorTexture===null||ie.isBatchedMesh&&Ne.batchingColor===!1&&ie.colorTexture!==null||ie.isInstancedMesh&&Ne.instancing===!1||!ie.isInstancedMesh&&Ne.instancing===!0||ie.isSkinnedMesh&&Ne.skinning===!1||!ie.isSkinnedMesh&&Ne.skinning===!0||ie.isInstancedMesh&&Ne.instancingColor===!0&&ie.instanceColor===null||ie.isInstancedMesh&&Ne.instancingColor===!1&&ie.instanceColor!==null||ie.isInstancedMesh&&Ne.instancingMorph===!0&&ie.morphTexture===null||ie.isInstancedMesh&&Ne.instancingMorph===!1&&ie.morphTexture!==null||Ne.envMap!==te||he.fog===!0&&Ne.fog!==Ve||Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==Ke.numPlanes||Ne.numIntersection!==Ke.numIntersection)||Ne.vertexAlphas!==ae||Ne.vertexTangents!==we||Ne.morphTargets!==Le||Ne.morphNormals!==He||Ne.morphColors!==rt||Ne.toneMapping!==et||Ne.morphTargetsCount!==Qe)&&(xt=!0):(xt=!0,Ne.__version=he.version);let un=Ne.currentProgram;xt===!0&&(un=kr(he,K,ie));let si=!1,mn=!1,ls=!1,kt=un.getUniforms(),Bt=Ne.uniforms;if(re.useProgram(un.program)&&(si=!0,mn=!0,ls=!0),he.id!==C&&(C=he.id,mn=!0),si||D!==F){re.buffers.depth.getReversed()&&F.reversedDepth!==!0&&(F._reversedDepth=!0,F.updateProjectionMatrix()),kt.setValue(z,"projectionMatrix",F.projectionMatrix),kt.setValue(z,"viewMatrix",F.matrixWorldInverse);let nt=kt.map.cameraPosition;nt!==void 0&&nt.setValue(z,Te.setFromMatrixPosition(F.matrixWorld)),ee.logarithmicDepthBuffer&&kt.setValue(z,"logDepthBufFC",2/(Math.log(F.far+1)/Math.LN2)),(he.isMeshPhongMaterial||he.isMeshToonMaterial||he.isMeshLambertMaterial||he.isMeshBasicMaterial||he.isMeshStandardMaterial||he.isShaderMaterial)&&kt.setValue(z,"isOrthographic",F.isOrthographicCamera===!0),D!==F&&(D=F,mn=!0,ls=!0)}if(Ne.needsLights&&(gt.state.directionalShadowMap.length>0&&kt.setValue(z,"directionalShadowMap",gt.state.directionalShadowMap,q),gt.state.spotShadowMap.length>0&&kt.setValue(z,"spotShadowMap",gt.state.spotShadowMap,q),gt.state.pointShadowMap.length>0&&kt.setValue(z,"pointShadowMap",gt.state.pointShadowMap,q)),ie.isSkinnedMesh){kt.setOptional(z,ie,"bindMatrix"),kt.setOptional(z,ie,"bindMatrixInverse");let Me=ie.skeleton;Me&&(Me.boneTexture===null&&Me.computeBoneTexture(),kt.setValue(z,"boneTexture",Me.boneTexture,q))}ie.isBatchedMesh&&(kt.setOptional(z,ie,"batchingTexture"),kt.setValue(z,"batchingTexture",ie._matricesTexture,q),kt.setOptional(z,ie,"batchingIdTexture"),kt.setValue(z,"batchingIdTexture",ie._indirectTexture,q),kt.setOptional(z,ie,"batchingColorTexture"),ie._colorsTexture!==null&&kt.setValue(z,"batchingColorTexture",ie._colorsTexture,q));let Pt=me.morphAttributes;if((Pt.position!==void 0||Pt.normal!==void 0||Pt.color!==void 0)&&at.update(ie,me,un),(mn||Ne.receiveShadow!==ie.receiveShadow)&&(Ne.receiveShadow=ie.receiveShadow,kt.setValue(z,"receiveShadow",ie.receiveShadow)),he.isMeshGouraudMaterial&&he.envMap!==null&&(Bt.envMap.value=te,Bt.flipEnvMap.value=te.isCubeTexture&&te.isRenderTargetTexture===!1?-1:1),he.isMeshStandardMaterial&&he.envMap===null&&K.environment!==null&&(Bt.envMapIntensity.value=K.environmentIntensity),Bt.dfgLUT!==void 0&&(Bt.dfgLUT.value=j3()),mn&&(kt.setValue(z,"toneMappingExposure",b.toneMappingExposure),Ne.needsLights&&wa(Bt,ls),Ve&&he.fog===!0&&ct.refreshFogUniforms(Bt,Ve),ct.refreshMaterialUniforms(Bt,he,se,ge,_.state.transmissionRenderTarget[F.id]),no.upload(z,So(Ne),Bt,q)),he.isShaderMaterial&&he.uniformsNeedUpdate===!0&&(no.upload(z,So(Ne),Bt,q),he.uniformsNeedUpdate=!1),he.isSpriteMaterial&&kt.setValue(z,"center",ie.center),kt.setValue(z,"modelViewMatrix",ie.modelViewMatrix),kt.setValue(z,"normalMatrix",ie.normalMatrix),kt.setValue(z,"modelMatrix",ie.matrixWorld),he.isShaderMaterial||he.isRawShaderMaterial){let Me=he.uniformsGroups;for(let nt=0,Vt=Me.length;nt<Vt;nt++){let It=Me[nt];be.update(It,un),be.bind(It,un)}}return un}function wa(F,K){F.ambientLightColor.needsUpdate=K,F.lightProbe.needsUpdate=K,F.directionalLights.needsUpdate=K,F.directionalLightShadows.needsUpdate=K,F.pointLights.needsUpdate=K,F.pointLightShadows.needsUpdate=K,F.spotLights.needsUpdate=K,F.spotLightShadows.needsUpdate=K,F.rectAreaLights.needsUpdate=K,F.hemisphereLights.needsUpdate=K}function Ql(F){return F.isMeshLambertMaterial||F.isMeshToonMaterial||F.isMeshPhongMaterial||F.isMeshStandardMaterial||F.isShadowMaterial||F.isShaderMaterial&&F.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(F,K,me){let he=k.get(F);he.__autoAllocateDepthBuffer=F.resolveDepthBuffer===!1,he.__autoAllocateDepthBuffer===!1&&(he.__useRenderToTexture=!1),k.get(F.texture).__webglTexture=K,k.get(F.depthTexture).__webglTexture=he.__autoAllocateDepthBuffer?void 0:me,he.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(F,K){let me=k.get(F);me.__webglFramebuffer=K,me.__useDefaultFramebuffer=K===void 0};let uf=z.createFramebuffer();this.setRenderTarget=function(F,K=0,me=0){M=F,P=K,R=me;let he=null,ie=!1,Ve=!1;if(F){let W=k.get(F);if(W.__useDefaultFramebuffer!==void 0){re.bindFramebuffer(z.FRAMEBUFFER,W.__webglFramebuffer),L.copy(F.viewport),O.copy(F.scissor),B=F.scissorTest,re.viewport(L),re.scissor(O),re.setScissorTest(B),C=-1;return}else if(W.__webglFramebuffer===void 0)q.setupRenderTarget(F);else if(W.__hasExternalTextures)q.rebindTextures(F,k.get(F.texture).__webglTexture,k.get(F.depthTexture).__webglTexture);else if(F.depthBuffer){let we=F.depthTexture;if(W.__boundDepthTexture!==we){if(we!==null&&k.has(we)&&(F.width!==we.image.width||F.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");q.setupDepthRenderbuffer(F)}}let te=F.texture;(te.isData3DTexture||te.isDataArrayTexture||te.isCompressedArrayTexture)&&(Ve=!0);let ae=k.get(F).__webglFramebuffer;F.isWebGLCubeRenderTarget?(Array.isArray(ae[K])?he=ae[K][me]:he=ae[K],ie=!0):F.samples>0&&q.useMultisampledRTT(F)===!1?he=k.get(F).__webglMultisampledFramebuffer:Array.isArray(ae)?he=ae[me]:he=ae,L.copy(F.viewport),O.copy(F.scissor),B=F.scissorTest}else L.copy(J).multiplyScalar(se).floor(),O.copy(Z).multiplyScalar(se).floor(),B=X;if(me!==0&&(he=uf),re.bindFramebuffer(z.FRAMEBUFFER,he)&&re.drawBuffers(F,he),re.viewport(L),re.scissor(O),re.setScissorTest(B),ie){let W=k.get(F.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+K,W.__webglTexture,me)}else if(Ve){let W=K;for(let te=0;te<F.textures.length;te++){let ae=k.get(F.textures[te]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+te,ae.__webglTexture,me,W)}}else if(F!==null&&me!==0){let W=k.get(F.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,W.__webglTexture,me)}C=-1},this.readRenderTargetPixels=function(F,K,me,he,ie,Ve,G,W=0){if(!(F&&F.isWebGLRenderTarget)){ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let te=k.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&G!==void 0&&(te=te[G]),te){re.bindFramebuffer(z.FRAMEBUFFER,te);try{let ae=F.textures[W],we=ae.format,Le=ae.type;if(!ee.textureFormatReadable(we)){ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(Le)){ft("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}K>=0&&K<=F.width-he&&me>=0&&me<=F.height-ie&&(F.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+W),z.readPixels(K,me,he,ie,ke.convert(we),ke.convert(Le),Ve))}finally{let ae=M!==null?k.get(M).__webglFramebuffer:null;re.bindFramebuffer(z.FRAMEBUFFER,ae)}}},this.readRenderTargetPixelsAsync=async function(F,K,me,he,ie,Ve,G,W=0){if(!(F&&F.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let te=k.get(F).__webglFramebuffer;if(F.isWebGLCubeRenderTarget&&G!==void 0&&(te=te[G]),te)if(K>=0&&K<=F.width-he&&me>=0&&me<=F.height-ie){re.bindFramebuffer(z.FRAMEBUFFER,te);let ae=F.textures[W],we=ae.format,Le=ae.type;if(!ee.textureFormatReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let He=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,He),z.bufferData(z.PIXEL_PACK_BUFFER,Ve.byteLength,z.STREAM_READ),F.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+W),z.readPixels(K,me,he,ie,ke.convert(we),ke.convert(Le),0);let rt=M!==null?k.get(M).__webglFramebuffer:null;re.bindFramebuffer(z.FRAMEBUFFER,rt);let et=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Rm(z,et,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,He),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,Ve),z.deleteBuffer(He),z.deleteSync(et),Ve}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(F,K=null,me=0){let he=Math.pow(2,-me),ie=Math.floor(F.image.width*he),Ve=Math.floor(F.image.height*he),G=K!==null?K.x:0,W=K!==null?K.y:0;q.setTexture2D(F,0),z.copyTexSubImage2D(z.TEXTURE_2D,me,0,0,G,W,ie,Ve),re.unbindTexture()};let Js=z.createFramebuffer(),Ps=z.createFramebuffer();this.copyTextureToTexture=function(F,K,me=null,he=null,ie=0,Ve=null){Ve===null&&(ie!==0?(za("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Ve=ie,ie=0):Ve=0);let G,W,te,ae,we,Le,He,rt,et,Ze=F.isCompressedTexture?F.mipmaps[Ve]:F.image;if(me!==null)G=me.max.x-me.min.x,W=me.max.y-me.min.y,te=me.isBox3?me.max.z-me.min.z:1,ae=me.min.x,we=me.min.y,Le=me.isBox3?me.min.z:0;else{let Pt=Math.pow(2,-ie);G=Math.floor(Ze.width*Pt),W=Math.floor(Ze.height*Pt),F.isDataArrayTexture?te=Ze.depth:F.isData3DTexture?te=Math.floor(Ze.depth*Pt):te=1,ae=0,we=0,Le=0}he!==null?(He=he.x,rt=he.y,et=he.z):(He=0,rt=0,et=0);let Qe=ke.convert(K.format),Ne=ke.convert(K.type),gt;K.isData3DTexture?(q.setTexture3D(K,0),gt=z.TEXTURE_3D):K.isDataArrayTexture||K.isCompressedArrayTexture?(q.setTexture2DArray(K,0),gt=z.TEXTURE_2D_ARRAY):(q.setTexture2D(K,0),gt=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,K.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,K.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,K.unpackAlignment);let xt=z.getParameter(z.UNPACK_ROW_LENGTH),un=z.getParameter(z.UNPACK_IMAGE_HEIGHT),si=z.getParameter(z.UNPACK_SKIP_PIXELS),mn=z.getParameter(z.UNPACK_SKIP_ROWS),ls=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,Ze.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Ze.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,ae),z.pixelStorei(z.UNPACK_SKIP_ROWS,we),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Le);let kt=F.isDataArrayTexture||F.isData3DTexture,Bt=K.isDataArrayTexture||K.isData3DTexture;if(F.isDepthTexture){let Pt=k.get(F),Me=k.get(K),nt=k.get(Pt.__renderTarget),Vt=k.get(Me.__renderTarget);re.bindFramebuffer(z.READ_FRAMEBUFFER,nt.__webglFramebuffer),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,Vt.__webglFramebuffer);for(let It=0;It<te;It++)kt&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,k.get(F).__webglTexture,ie,Le+It),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,k.get(K).__webglTexture,Ve,et+It)),z.blitFramebuffer(ae,we,G,W,He,rt,G,W,z.DEPTH_BUFFER_BIT,z.NEAREST);re.bindFramebuffer(z.READ_FRAMEBUFFER,null),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(ie!==0||F.isRenderTargetTexture||k.has(F)){let Pt=k.get(F),Me=k.get(K);re.bindFramebuffer(z.READ_FRAMEBUFFER,Js),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,Ps);for(let nt=0;nt<te;nt++)kt?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Pt.__webglTexture,ie,Le+nt):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Pt.__webglTexture,ie),Bt?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Me.__webglTexture,Ve,et+nt):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Me.__webglTexture,Ve),ie!==0?z.blitFramebuffer(ae,we,G,W,He,rt,G,W,z.COLOR_BUFFER_BIT,z.NEAREST):Bt?z.copyTexSubImage3D(gt,Ve,He,rt,et+nt,ae,we,G,W):z.copyTexSubImage2D(gt,Ve,He,rt,ae,we,G,W);re.bindFramebuffer(z.READ_FRAMEBUFFER,null),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Bt?F.isDataTexture||F.isData3DTexture?z.texSubImage3D(gt,Ve,He,rt,et,G,W,te,Qe,Ne,Ze.data):K.isCompressedArrayTexture?z.compressedTexSubImage3D(gt,Ve,He,rt,et,G,W,te,Qe,Ze.data):z.texSubImage3D(gt,Ve,He,rt,et,G,W,te,Qe,Ne,Ze):F.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,Ve,He,rt,G,W,Qe,Ne,Ze.data):F.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,Ve,He,rt,Ze.width,Ze.height,Qe,Ze.data):z.texSubImage2D(z.TEXTURE_2D,Ve,He,rt,G,W,Qe,Ne,Ze);z.pixelStorei(z.UNPACK_ROW_LENGTH,xt),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,un),z.pixelStorei(z.UNPACK_SKIP_PIXELS,si),z.pixelStorei(z.UNPACK_SKIP_ROWS,mn),z.pixelStorei(z.UNPACK_SKIP_IMAGES,ls),Ve===0&&K.generateMipmaps&&z.generateMipmap(gt),re.unbindTexture()},this.initRenderTarget=function(F){k.get(F).__webglFramebuffer===void 0&&q.setupRenderTarget(F)},this.initTexture=function(F){F.isCubeTexture?q.setTextureCube(F,0):F.isData3DTexture?q.setTexture3D(F,0):F.isDataArrayTexture||F.isCompressedArrayTexture?q.setTexture2DArray(F,0):q.setTexture2D(F,0),re.unbindTexture()},this.resetState=function(){P=0,R=0,M=null,re.reset(),Xe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ji}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ct._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ct._getUnpackColorSpace()}};async function cg(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Fe),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let l=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),c=r.getParameter(r.MAX_VIEWPORT_DIMS),d=(x,u)=>{let g=Math.min(x/a.x,u/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*g)),Math.max(1,Math.floor(a.y*g))]},[h,f]=d(Math.min(l,c?.[0]??l),Math.min(l,c?.[1]??l)),p=document.createElement("canvas"),m=p.getContext("2d",{alpha:!1});if(!m)throw new Error("Could not create the image canvas.");let v=s.filter(x=>x?.visible);try{for(let x of v)x.visible=!1;if(n.setDrawingBufferSize(h,f,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<h||r.drawingBufferHeight<f)&&([h,f]=d(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(h,f,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==h||r.drawingBufferHeight!==f)throw new Error("Could not render the full image.");p.width=h,p.height=f,m.drawImage(n.domElement,0,0)}finally{for(let x of v)x.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await Z3(p,i),{width:h,height:f}}async function Z3(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function dg(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var hg=`varying vec3 lacquerPosition;
`,J3=`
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
`,K3=n=>`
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
    float seam = ${n} * max(cut.x, cut.y);
    float rim = ${n} * max(lip.x, lip.y);

    // Rows of pinpoints with a worn crescent on the edge of each impression.
    float along = (fract(tile.y * 8.) - .5) * pitch.y * .125;
    vec2 offset = vec2(dist.x - .009, along);
    float resolve = ${n} * (1. - smoothstep(.0018, .008, pixel));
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
`;function fg(n,{joints:e=1}={}){let t=Number(e).toFixed(3);return n.onBeforeCompile=i=>{i.vertexShader=hg+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),i.fragmentShader=hg+J3+i.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+K3(t))},n.customProgramCacheKey=()=>"lacquer-v1-"+t,n.needsUpdate=!0,n}var Gp=2*Math.PI,pg=[-1,1],$p=gn.lerp,Q3=14804197,e_=13224650,Cl=10265771,ta=6449778,lh=3160131,t_=10003113,Vp=12502730,na=1647662,n_=2369063;function Il(){let n=[],e=[],t=[],i=[],s=new Je;function r(h,f,p=1){return n.push(...h),s.set(f).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(h,f,p,m=!1){let v=n.length/3;h.forEach((x,u)=>{for(let g=0;g<f;g++){let[y,w,_]=p(x,Gp*g/f,u,g);if(r(y,w,_),!u)continue;let S=v+f*(u-1)+g,A=v+f*(u-1)+(g+1)%f;m?t.push(S,S+f,A,A,S+f,A+f):t.push(S,A,S+f,A,A+f,S+f)}})}function o(h,f,p,m,v){let x=n.length/3;v&&h.scale(...v),m&&h.applyQuaternion(m),h.translate(...p);let{position:u,normal:g}=h.attributes;i.push([x,g.array]);for(let y=0;y<u.count;y++)r([u.getX(y),u.getY(y),u.getZ(y)],f);for(let y of h.index.array)t.push(x+y);h.dispose()}function l(h,f,p){o(new wi(1,24,13),h,f,null,p)}function c(h,f,p,m,v=m){let x=new $(...f),u=new $(...p),g=u.clone().sub(x),y=new Wn().setFromUnitVectors(new $(0,1,0),g.clone().normalize());o(new or(v,m,g.length(),m>.014?32:14),h,x.lerp(u,.5).toArray(),y)}function d(h,f,p=16777215){let m=new bt;m.setAttribute("position",new st(n,3)),m.setAttribute("color",new st(e,3)),m.setIndex(t),m.computeVertexNormals();for(let[g,y]of i)m.attributes.normal.array.set(y,g*3);let v=f==="trim-inlays",x=new Hn({color:p,metalness:v?.18:.045,roughness:v?.48:.62,vertexColors:!0,side:ln});fg(x);let u=new ot(m,x);return u.name=f,u.castShadow=u.receiveShadow=!0,h.add(u),u}return{lathe:a,ball:l,rod:c,render:d,add:o}}function ch(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let l=n[i+1][o],c=a-(n[i-1]?.[o]??a),d=l-a,h=(n[i+2]?.[o]??l)-l,f=(p,m)=>p*m<=0?0:2*p*m/(p+m);return $p(a,l,r*r*(3-2*r))+r*(1-r)*((1-r)*f(c,d)-r*f(d,h))}))}return t.push(n.at(-1)),t}function Wp(n,e){let t=n==="dusk",i=n==="mist"||t,s=new wt;s.name="blue-miniature";let r=Il(),a=Il(),o=Il(),l=t?12042696:i?Q3:e_,c=t?7701390:i?t_:9344667;function d(p,m,v){let x=ch(p,5);r.lathe(x,64,([u,g,y,w,_],S)=>{let A=Math.sin(S),I=[g*Math.cos(S),y+A*(A<0?_:w),u],b=A<-.01?v:m;return[I,b,1-.045*Math.exp(-Math.abs(A)*7)]})}if(i){if(d(t?[[-.905,.001,.03,.002,.002],[-.87,.03,.03,.03,.028],[-.68,.062,.02,.06,.05],[-.4,.082,.01,.075,.075],[-.1,.092,.004,.082,.088],[.15,.096,.004,.088,.094],[.33,.098,.006,.1,.098],[.47,.102,.01,.135,.1],[.6,.106,.012,.166,.102],[.69,.104,.012,.164,.1],[.77,.094,.011,.142,.094],[.83,.072,.008,.098,.076],[.865,.04,.006,.05,.044],[.88,.001,.006,.001,.002]]:[[-.905,.002,.03,.002,.003],[-.86,.036,.026,.034,.032],[-.66,.066,.016,.062,.052],[-.36,.088,.008,.08,.08],[.1,.098,.004,.088,.098],[.32,.102,.008,.1,.106],[.48,.106,.012,.14,.11],[.6,.108,.014,.168,.112],[.7,.104,.013,.16,.106],[.78,.09,.01,.128,.094],[.84,.062,.008,.078,.07],[.87,.03,.008,.034,.036],[.885,.001,.01,.001,.002]],l,c),d(t?[[-.925,.003,.135,.003,.003],[-.905,.052,.136,.05,.048],[-.84,.066,.134,.068,.064],[-.7,.078,.13,.08,.08],[-.52,.082,.128,.084,.08],[-.38,.078,.13,.076,.07],[-.315,.074,.13,.07,.06],[-.305,.002,.132,.002,.002]]:[[-.92,.004,.136,.004,.003],[-.9,.054,.138,.05,.048],[-.83,.07,.136,.07,.064],[-.68,.082,.132,.084,.082],[-.5,.085,.13,.086,.082],[-.37,.08,.132,.078,.07],[-.31,.076,.132,.072,.06],[-.3,.002,.134,.002,.002]],t?10201781:13883352,Cl),o.ball(na,[0,.133,t?-.308:-.303],[.066,.06,.01]),o.ball(lh,[0,.134,t?-.3:-.295],[.054,.047,.007]),t){for(let[p,m,v]of[[-.305,.132,.068],[-.908,.136,.048]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([x,u],g,y)=>[[v*u*Math.cos(g),m+.88*v*u*Math.sin(g),p+x*Math.sign(p+.6)],y===0?ta:y===3?na:Vp]);o.ball(na,[0,.136,-.909],[.043,.038,.006]),r.ball(c,[0,-.086,.2],[.052,.034,.27])}else o.ball(4674399,[0,.137,-.9],[.047,.043,.014]),o.ball(na,[0,.137,-.908],[.037,.035,.009]),r.ball(14277852,[0,-.094,.27],[.088,.05,.104]),o.rod(Cl,[0,-.07,.735],[0,-.098,.735],.02),o.ball(lh,[0,-.106,.735],[.03,.03,.03]),o.ball(na,[0,-.112,.752],[.018,.018,.016]);for(let p of t?[.2,-.05]:[.26,.02,-.16])o.rod(ta,[0,.082,p],[0,.118,p-.022],.006,.003)}else{d([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],l,c),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(na,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016),o.rod(Cl,[0,-.085,.8],[0,-.112,.8],.03),o.ball(lh,[0,-.135,.8],[.05,.05,.05]),o.ball(na,[0,-.146,.826],[.031,.031,.028]);for(let p of[.36,.05,-.3])o.rod(ta,[0,.079,p],[0,.118,p-.024],.006,.003);o.rod(ta,[0,-.078,.3],[0,-.112,.28],.006,.003)}let h=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function f(p,m,v,x,u=[]){let g=Math.cos(v),y=Math.sin(v),w=.004,_=A=>{let I=Math.max(1,p.findIndex(R=>R[0]>=A)),b=p[I-1],E=p[I],P=(A-b[0])/(E[0]-b[0]);return b.map((R,M)=>$p(R,E[M],P))},S=p.filter(A=>u.every(I=>Math.abs(A[0]-I)>2.5*w)).map(A=>[...A,0]);for(let A of u)S.push([..._(A-2*w),0],[..._(A-w),1],[..._(A+w),1],[..._(A+2*w),0]);S.sort((A,I)=>A[0]-I[0]),a.lathe(S,h.length,([A,I,b,E,P,R],M,C,D)=>{let[L,O]=h[D],B=(D===5||D===21)&&C>2,U=(C<2?.9:1)*(B?.73:R&&(D<5||D>21)?.6:D<5?.94:1);return[[m*(A*g-P*O*y),I+A*y+P*O*g,$p(b,E,L)],x,U]},m<0)}for(let p of pg){f(ch(t?[[.04,-.052,-.115,.17,.034],[.2,-.054,-.112,.15,.03],[.6,-.05,-.118,.112,.024],[1.3,-.026,-.135,.04,.018],[2.1,.03,-.155,-.045,.011],[2.4,.06,-.162,-.078,.008],[2.44,.066,-.155,-.09,.005],[2.452,.068,-.14,-.105,.002]]:i?[[.04,-.058,-.13,.18,.04],[.2,-.06,-.126,.158,.034],[.6,-.055,-.13,.118,.027],[1.3,-.03,-.146,.044,.02],[2.1,.024,-.166,-.042,.013],[2.4,.05,-.172,-.074,.009],[2.44,.056,-.165,-.088,.006],[2.452,.058,-.15,-.104,.002]]:[[.03,-.018,-.233,.177,.043],[.194,-.006,-.203,.144,.035],[.765,.014,-.156,.126,.024],[1.55,.048,-.118,.106,.017],[2.04,.084,-.089,.083,.012],[2.09,.091,-.08,.065,.008],[2.099,.092,-.018,-.012,.001]],5),p,0,l,i?[.33,1.02,1.08,2.3]:[.26,.98,1.04,1.96]),f(ch(t?[[.02,.03,-.86,-.665,.022],[.12,.03,-.875,-.7,.018],[.36,.03,-.915,-.79,.011],[.44,.03,-.928,-.825,.007],[.447,.03,-.922,-.832,.002]]:i?[[.02,.03,-.855,-.65,.024],[.13,.03,-.872,-.69,.019],[.37,.03,-.912,-.785,.012],[.45,.03,-.925,-.82,.008],[.457,.03,-.918,-.828,.002]]:[[.032,0,-1.041,-.686,.021],[.14,0,-1.05,-.72,.018],[.44,.013,-1.07,-.852,.011],[.535,.019,-1.078,-.905,.008],[.542,.019,-1.074,-.908,.002]],4),p,t||i?.87:.76,l,[t||i?.09:.1]),o.ball(i?Cl:11843511,[(i?.088:.1)*p,i?-.056:-.012,i?.02:-.05],i?[.05,.036,.2]:[.04,.032,.21]);let x=p>0?7821141:5400932;i?o.ball(x,[p*2.44,t?.067:.057,t?-.122:-.127],[.011,.008,.017]):o.ball(x,[p*2.082,.091,.015],[.014,.009,.022])}if(!i){f(ch([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,ta);let p=Il();for(let v=0;v<3;v++){let x=Gp*v/3,u=(g,y,w)=>[Math.cos(x)*g-Math.sin(x)*y,Math.sin(x)*g+Math.cos(x)*y,w];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([g,y,w],_)=>[u(g,w+y*Math.cos(_),.38*y*Math.sin(_)),g>.26?ta:2567734])}let m=p.render(s,"spinning-art");if(m.position.set(0,.027,-1.137),m.material.transparent=!0,m.material.opacity=e==="studio"?.92:.62,m.material.depthWrite=!1,m.castShadow=!1,e==="studio"){let v=Il(),x=new Wn().setFromAxisAngle(new $(0,1,0),Math.PI/2);for(let u of[0,-1,1]){let g=u*.296,y=u?-.129:.612,w=u?-.351:-.345,_=u?.051:.042,S=[.066*u,-.054,u?-.095:.534],A=[g*.83,w+.118,y-.025];v.rod(ta,S,A,.016,.013),v.rod(Vp,A,[g,w+.031,y],.013,.009),v.rod(lh,[g,w+.031,y],[g,w,y],.012,.011),v.rod(6712172,[g,w+.122,y-.025],[u*.052,-.063,u?.039:.577],.005),v.add(new Wr(_,.015,16,48),n_,[g,w,y],x),v.rod(8750468,[g-.014,w,y],[g+.014,w,y],_-.012),v.rod(3948610,[g-.015,w,y],[g+.015,w,y],_*.52),v.rod(Cl,[g-.016,w,y],[g+.016,w,y],_*.28);for(let I of pg)for(let b=0;b<6;b++){let E=Gp*b/6;v.ball(Vp,[g+I*.015,w+_*.4*Math.sin(E),y+_*.4*Math.cos(E)],[.0015,.002,.002])}}v.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var i_=4343892,s_=14211027,qp={graphite:{paint:i_,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:s_,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function dh(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function r_(n,e){let{sweep:t,depth:i}=qp[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function ug(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return Wp(n,e);if(!Object.hasOwn(qp,n))return Wp("cloud",e);let t=qp[n],i=new wt;i.name="blue-miniature";let s=new Hn({color:t.paint,metalness:.27,roughness:.51,side:ln}),r=new Hn({color:t.edge,metalness:.43,roughness:.55}),a=new Hn({color:t.crest,metalness:.27,roughness:.63}),o=[],l=[],c=[],d=(g,y,w=1)=>{let _=Math.abs(g),S=r_(n,_),A=Math.pow(Math.max(0,Math.sin(y*Math.PI)),.72),I=Math.exp(-Math.pow(g*9,2))*(1-.52*y);return[g*(2.1-.055*y),S.rise+w*S.thick*A+.085*I*A,S.front+(S.back-S.front)*y]};for(let g of[1,-1]){let y=o.length/3;for(let w=0;w<=20;w++)for(let _=0;_<=80;_++)if(o.push(...d(_/40-1,w/20,g)),_&&w){let S=y+w*81+_;g>0?l.push(S-82,S-81,S,S-82,S,S-1):l.push(S-82,S,S-81,S-82,S-1,S)}}let h=new bt;h.setAttribute("position",new st(o,3)),h.setIndex(l),h.computeVertexNormals();let f=new ot(h,s);f.name="sculpted-wing",i.add(f);function p(g,y,w,_){let A=I=>{let b=d(g+(w-g)*I/24,y+(_-y)*I/24);return b[1]+=.006,b};for(let I=0;I<24;I++)c.push(...A(I),...A(I+1))}function m(g,y,w,_,S=[0,0,0]){let A=new ot(g,y);A.position.set(...w),A.scale.set(..._),A.rotation.set(...S),i.add(A)}let v=new wi(1,32,18),x=new fs;m(v,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),m(v,r,[0,.245,.2],[.068,.007,.14]);for(let g of[-1,1]){for(let w of[.135,.36,.75,.92])p(w*g,.07,w*g,.93);p(.14*g,.78,.99*g,.78),p(.14*g,.92,.99*g,.92),p(.39*g,.09,.95*g,.09);let y=d(g*.956,.55);m(x,r,y,[.11,.009,.11],[0,.49*g,.11*g])}let u=new bt;return u.setAttribute("position",new st(c,3)),i.add(new el(u,new bi({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(g=>{g.userData.assetId=e,g.isMesh&&(g.castShadow=g.receiveShadow=!0)}),i}var a_={cloud:{outline:"M0 -12 C2 -12 2.2 -8 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 5.2 6.7 8.6 6.7 11 1.2 9.2 1 12.2 -1 12.2 -1.2 9.2 -6.7 11 -6.7 8.6 -1.32 5.2 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -8 -2 -12 0 -12Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -11 Q1.7 -11 1 1 L0 7.6 -1 1 Q-1.7 -11 0 -11Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 4h2v2.6h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 13.7 Q-4.4 11.9 0 12.2 Q3.5 12.8 5.7 12.5 Q4.4 14.3 0 14 Q-3.5 13.4 -5.7 13.7Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="13.1" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -8.6 C2.35 -8.6 2.85 -6.3 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 5 5.6 7 5.6 9.6 1.1 8 0 8.8 -1.1 8 -5.6 9.6 -5.6 7 -1.65 5 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -6.3 -2.35 -8.6 0 -8.6Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -8.3 Q2.7 -7.6 1.45 0 L-1.45 0 Q-2.7 -7.6 0 -8.3Z",trim:"M-1.45 1.3h2.9v3.4L0 6.6l-1.45-1.9z M-5.6 7.3l4 -2.3v1.6l-4 2.6z M5.6 7.3l-4 -2.3v1.6l4 2.6z"},dusk:{outline:"M0 -8.4 Q2.8 -8.4 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 5.2 6.5 7.3 6.6 9.7 1 8 0 9 -1 8 -6.6 9.7 -6.5 7.3 -1.7 5.2 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -8.4 0 -8.4Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -8.1 Q2 -7.5 1.2 1 L-1.2 1 Q-2 -7.5 0 -8.1Z",trim:"M-1.4 1.3h2.8L1 6.4h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function mr(n,e=24){let t=dh(n),{outline:i,enamel:s,trim:r,prop:a=""}=a_[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function Xp(n){return Math.round(gn.clamp(32*(42/n)**.32,22,38))}function mg(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function o_(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(l=>e(r,l[0])||e(r,l[l.length-1]));if(a<0){let l=s[0];if(t.some(c=>e(l,c[0])||e(l,c[c.length-1]))){s.reverse();continue}Math.abs(r[0]-l[0])===360&&l[1]<-60&&s.push([r[0],-90],[l[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function gg(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of o_(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new Jn(n)}var xg=`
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
}`;var ia=6371.0088,en=Math.PI/180,l_=n=>Math.max(0,Math.min(1,n));function Mi(n,e){let t=Math.sin((e.lat-n.lat)*en/2)**2+Math.cos(n.lat*en)*Math.cos(e.lat*en)*Math.sin((e.lon-n.lon)*en/2)**2;return 2*ia*Math.asin(Math.sqrt(l_(t)))}function hh(n,e){let t=(e.lon-n.lon)*en,i=n.lat*en,s=e.lat*en,r=Math.sin(t)*Math.cos(s),a=Math.cos(i)*Math.sin(s)-Math.sin(i)*Math.cos(s)*Math.cos(t);return(Math.atan2(r,a)/en+360)%360}function so(n,e,t){let i=t/ia,s=e*en,r=n.lat*en,a=Math.asin(Math.sin(r)*Math.cos(i)+Math.cos(r)*Math.sin(i)*Math.cos(s)),o=n.lon*en+Math.atan2(Math.sin(s)*Math.sin(i)*Math.cos(r),Math.cos(i)-Math.sin(r)*Math.sin(a));return{lat:a/en,lon:(o/en+540)%360-180}}function ro(n,e,t){let i=Mi(n,e);return i<1e-6?{lat:n.lat,lon:n.lon}:so(n,hh(n,e),Math.min(t,i))}function ws(n,e){let t=Mi(n,e),i=t/ia,s=ia+(e.alt||0),r=Math.sqrt(ia**2+s**2-2*ia*s*Math.cos(i)),a=r<1e-9?1:(s*Math.cos(i)-ia)/r;return{elevation:Math.asin(Math.max(-1,Math.min(1,a)))/en,azimuth:hh(n,e),slantKm:r,groundKm:t}}function Yp(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*en,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*en,o=(23.439-4e-7*i)*en,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*en-c,f=n*en;return Math.asin(Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h))/en}function fh(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*en,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*en,o=(23.439-4e-7*i)*en,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*en-c,f=n*en,p=Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h),m=-Math.cos(l)*Math.sin(h),v=Math.cos(f)*Math.sin(l)-Math.sin(f)*Math.cos(l)*Math.cos(h);return{x:m,y:p,z:-v}}function _s(n,e){let t=(n|0)^2654435769;for(let i=0;i<e.length;i++)t=Math.imul(t^e.charCodeAt(i),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function Ee(n){let e=Math.max(0,Math.floor(n)),t=1+Math.floor(e/86400),i=e%86400;return"D"+t+" "+String(Math.floor(i/3600)).padStart(2,"0")+String(Math.floor(i/60)%60).padStart(2,"0")+"Z"}var tn=n=>Math.round(n*100)+"%";var ph=[1,30,120,600,3600],sn=(n,e,t)=>Math.max(e,Math.min(t,n));function gr(n){let e=Math.floor(sn(Number(n)||0,0,86400));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function vg(n){let e=Math.ceil(n),t=gr(e);return e>=3600?t:t.slice(3)}function jp(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function uh(n,e){if(e==="toggle")return jp(n);let t=Math.abs(n.rate),i=e==="faster"?ph.find(s=>s>t):e==="slower"?ph.filter(s=>s<t).at(-1):void 0;i!=null&&n.setRate(Math.sign(n.rate)*i)}function Zp(n,e){return n<e-.01}function bg(n,e,t=86400){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":Zp(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function mh(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function yg(n=86400){let e=0,t=1,i=!1,s=null,r,a,o=()=>t>0?e>=n:e<=0;return{get t(){return e},get rate(){return t},get playing(){return i},seek(l){let c=Number(l);if(!Number.isFinite(c))return e;let d=sn(c,0,n);return e!==d&&(e=d,s=null),e},setRate(l){if(!Number.isFinite(l)||!l)return;let c=sn(l,-3600,3600);t!==c&&(t=c,s=null)},play(){i||o()||(i=!0,s=null)},pause(){i=!1,s=null},tick(l){if(!i||!Number.isFinite(l)||s!=null&&l<=s)return e;if(s==null)r=l,a=e;else{let c=a+(l-r)*t/1e3,d=Math.round(c);e=sn(Math.abs(c-d)<1e-9?d:c,0,n)}return s=l,o()&&(i=!1),e}}}function xr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let m=t+i>>1;n[m].t<=e?t=m:i=m}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,l=m=>[Math.cos(m.lat*o)*Math.cos(m.lon*o),Math.cos(m.lat*o)*Math.sin(m.lon*o),Math.sin(m.lat*o)],c=l(s),d=l(r),h=Math.acos(sn(c.reduce((m,v,x)=>m+v*d[x],0),-1,1)),f=Math.sin(h),p=h<1e-7||Math.abs(f)<1e-7?c.map((m,v)=>m+(d[v]-m)*a):c.map((m,v)=>(m*Math.sin((1-a)*h)+d[v]*Math.sin(a*h))/f);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}var c_=["low","medium","high","very_high"],_g=["none","detect","identify","classify","target"],On={low:"low",medium:"medium",high:"high",very_high:"very high"},hi=n=>c_.indexOf(n),Dt=n=>_g.indexOf(n);function fi(n){return n<.4?"very_high":n<=1?"high":n<=2.5?"medium":"low"}function gh(n){return Math.max(1,Math.min(8.5,5-3.32*Math.log10(n/.63)))}var $s={EO:"Electro-optical",IR:"Infrared",SAR:"Synthetic aperture radar",ISAR:"Inverse synthetic aperture radar"},Gt=n=>n==="SAR"||n==="ISAR";function Kn(n){return n?.kind==="satellite"&&n.side==="blue"&&!!n.route?.length}function qt(n){return n?.kind==="aircraft"&&n.side==="blue"&&!!n.profiles}function Jp(n){return[...n.assets.filter(qt),...n.satellites.filter(Kn)]}function Ms(n,e){return Jp(n).find(t=>t.id===e)}var Kp=n=>n.meta.rules||{},Mg=(n,e)=>Kp(n).satellite_min_elevation?.[e.sensor]??25,Sg=n=>Date.parse(n.epoch);function xh(n,e,t,i){let s=ws(t,xr(e.route,i));if(s.elevation<Mg(n,e))return{ok:!1,reason:"below"};let r=Yp(t.lat,t.lon,Sg(n)+i*1e3),a=e.sensor,o=Math.sin(s.elevation*Math.PI/180),l=a==="EO"?e.gsd/o**1.3:e.gsd,c=a==="EO"&&r<(Kp(n).eo_min_sun_degrees??10);return{ok:!0,mode:a,gsd:l,tier:fi(l),...s,sun:r,dark:c}}var wg=new WeakMap;function Ws(n,e,t){let i=wg.get(e.route);i||wg.set(e.route,i=new Map);let s=t.lat+","+t.lon;if(i.has(s))return i.get(s);let r=Mg(n,e),a=h=>ws(t,xr(e.route,h)).elevation,o=(h,f,p)=>{for(let m=0;m<8;m++){let v=(h+f)/2;a(v)>=r===p?f=v:h=v}return Math.round(f)},l=[],c=null,d=null;for(let h of e.route){let f=ws(t,h).elevation;if(f>=r)c||(c={start:h.t>0?o(h.t-60,h.t,!0):0},d={t:h.t,e:f}),f>d.e&&(d={t:h.t,e:f});else if(c){let p=o(h.t,h.t-60,!1);l.push({sat:e.id,start:c.start,end:p,tca:d.t,maxElevation:d.e}),c=null}}return c&&l.push({sat:e.id,start:c.start,end:n.duration,tca:d.t,maxElevation:d.e}),i.set(s,l),l}function vh(n,e,t=0,i=n.duration){let s=[];for(let r of n.satellites.filter(Kn))for(let a of Ws(n,r,e)){if(a.end<=t||a.start>=i)continue;let o=xh(n,r,e,a.tca);s.push({...a,mode:r.sensor,national:!!r.national,dark:!!o.dark,gsd:o.gsd,tier:o.tier})}return s.sort((r,a)=>r.start-a.start)}function Qp(n,e,t,i,s,r){let a=e.profiles[i];if(!a||!(t.alt>.05))return{ok:!1,reason:"ground"};let o=ws(s,t);if(o.elevation<1)return{ok:!1,reason:"horizon"};let l=Yp(s.lat,s.lon,Sg(n)+r*1e3);if(a.mode==="EO"){if(o.slantKm>a.ref_km*1.7)return{ok:!1,reason:"range",...o};let d=l<(Kp(n).eo_min_sun_degrees??10),h=(d?a.night_gsd:a.gsd)*Math.max(.6,o.slantKm/a.ref_km);return{ok:!0,mode:d?a.night_mode:"EO",gsd:h,tier:fi(h),...o,sun:l,dark:!1}}if(o.slantKm>a.range_km)return{ok:!1,reason:"range",...o};let c=a.mode==="ISAR"&&!s.isar_target?a.land_gsd:a.gsd;return{ok:!0,mode:a.mode,gsd:c,tier:fi(c),...o,sun:l,dark:!1}}var d_={identify:"medium",classify:"high",target:"very_high"};function vr(n,e){let t={level:"none",meets:!1,readings:[],deceived:!1,why:""};if(!e||e.bumped)return{...t,why:"not collected"};let i=e.fx||{};if(e.dark)return{...t,why:"no daylight at the target"};if((i.dazzle||0)>=.5)return{...t,why:"sensor dazzled"};if((i.jam||0)>=.5)return{...t,why:"radar jammed"};let s=e.visible??0;if(s<.25)return{...t,why:"target obscured or out of frame"};let r=fi(e.gsd),a=Gt(e.mode),o;if(a){let d=e.mode==="ISAR"?n.isar_identifies:n.sar_identifies;o=hi(r)>=hi("medium")&&(d||n.level==="identify"&&e.mode==="SAR")?"identify":hi(r)>=hi(n.detect_res==="medium"?"medium":"low")?"detect":"none"}else{o="none",hi(r)>=hi(n.detect_res)&&(o="detect");for(let[d,h]of Object.entries(d_))hi(r)>=hi(h)&&(o=d);e.mode==="IR"&&Dt(o)>Dt("identify")&&(o=_g[Dt(o)-1])}s<.6&&Dt(o)>Dt("detect")&&(o="detect");let l=!!i.ccd&&!a;if(l&&(o=Dt(o)>=Dt("detect")?"detect":"none"),o==="none")return{...t,why:"too coarse to show the activity"};let c=Dt(o)>=Dt("identify");return{level:o,deceived:l,meets:!l&&Dt(o)>=Dt(n.level),readings:c?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:c?a||e.mode==="IR"||Dt(o)<Dt(n.level)?"PROBABLE":"CONFIRMED":"POSSIBLE",why:l?"camouflage, concealment and deception over the target":""}}var h_=n=>n.name,f_=n=>n.roster?.class||"";function p_(n){let e=new Map;for(let t of n.assets){if(!qt(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:dh(t),level:f_(t),ids:[],names:[]};r.ids.push(s),r.names.push(h_(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function Eg(n,e){let t=p_(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),l;try{l=new ys({antialias:!0,alpha:!0})}catch{}let c=new nn(25,1,.01,70),d=new Fi,h=new Map,f=new Vs(14084607,9076869,1.55),p=new Ui(16770763,3.8);p.position.set(-3,3,-2);let m=new Ui(10081791,2.6);m.position.set(3,.6,1),d.add(f,p,m);let v=i.querySelector(".hangar-caption"),x=i.querySelector(".hangar-controls"),u=new Rn,g=new $,y=new Tt,w,_,S,A,I,b,E,P,R,M,C=matchMedia("(prefers-reduced-motion: reduce)"),D=!1,L=-1/0;function O(){return["cloud","mist","dusk"].includes(M?.style)}function B(ye){!R||!l||C.matches||(!document.hidden&&ye-L>=1e3/30&&(L=ye,R.rotation.z=ye*.018,l.render(d,c)),P=requestAnimationFrame(B))}function U(){cancelAnimationFrame(P),R&&!C.matches&&(P=requestAnimationFrame(B))}C.addEventListener("change",U);function V(){if(!w||!l)return;let ye=O()?8.7:5;c.position.set(0,Math.sin(A)*ye,Math.cos(A)*ye),c.lookAt(0,0,0),O()&&!D&&c.rotateZ(M.style==="mist"?-.18:-.092),w.rotation.y=S,c.zoom=1,c.clearViewOffset(),c.updateMatrixWorld(),w.updateMatrixWorld(),u.makeEmpty(),w.traverse(re=>{let N=re.geometry?.attributes.position;if(!(!N||re===R||!re.visible)){y.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(re.matrixWorld);for(let k=0;k<N.count;k++)u.expandByPoint(g.fromBufferAttribute(N,k).applyMatrix4(y))}});let{min:Te,max:Q}=u,xe=b<660||c.aspect<1.6,ve=xe?v.offsetTop+v.offsetHeight+8:E*.1,De=xe?x.offsetTop-8:E*.9,z=xe?.9:gn.clamp(1.05-.155*c.aspect,.66,.8),qe=Math.min(2*z/(Q.x-Te.x),2*Math.max(.25,(De-ve)/E)/(Q.y-Te.y));c.zoom=qe*_*(O()?1.055:1);let Ue=(Te.x+Q.x)*c.zoom/4-(xe?0:.055),ee=-(Te.y+Q.y)*c.zoom/4;c.setViewOffset(b,E,b*Ue,E*ee+(E-ve-De)/2,b,E),l.render(d,c)}function H(){D=!1;let ye=w?.userData.style==="pearl";S=ye?.19:.52,A=ye?1.47:.76,O()&&(S=M.style==="cloud"?.74:M.style==="dusk"?.54:.63,A=M.style==="cloud"?.57:.48),_=1,V()}function ge(ye){w&&d.remove(w),M=ye,pe.textContent="Drag to rotate \xB7 Scroll to zoom",l&&(l.shadowMap.enabled=O(),l.shadowMap.type=hr,p.castShadow=O(),O()?(p.position.set(2.8,4,-.8),f.intensity=1.7,p.intensity=3.45,m.intensity=1.28,p.shadow.mapSize.set(2048,2048),Object.assign(p.shadow.camera,{left:-2.9,right:2.9,top:2.9,bottom:-2.9,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),f.intensity=1.55,p.intensity=3.8,m.intensity=2.6)),h.has(ye.style)||h.set(ye.style,ug(ye.style)),w=h.get(ye.style),w.userData.style=ye.style,R=w.getObjectByName("spinning-art"),U(),d.add(w);let Te=w.getObjectByName("display-wheels");X.hidden=!Te,Te&&(X.setAttribute("aria-pressed",String(Te.visible)),X.onclick=()=>{Te.visible=!Te.visible,X.setAttribute("aria-pressed",String(Te.visible)),V()}),i.dataset.finish=ye.style,r.textContent=ye.ids.length?ye.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=ye.title,o.textContent=ye.ids.length?ye.names.join("   \xB7   "):"Unavailable for photo assignments";for(let Q of s.children)Q.setAttribute("aria-pressed",String(Q.dataset.style===ye.style));H()}for(let ye of t){let Te=document.createElement("button");Te.type="button",Te.dataset.style=ye.style;let Q=document.createElement("span");Q.textContent=ye.title.replace(" (Block 40)","");let xe=document.createElement("small");if(xe.textContent=ye.ids.length?ye.level+" \xD7 "+ye.ids.length:"Art only",ye.ids.length||Te.classList.add("hangar-concept"),ye.ids.length){let ve=document.createElement("i");ve.innerHTML=mr({roster:{id:ye.ids[0],type:ye.title}},32),Te.append(ve)}Te.append(Q,xe),Te.onclick=()=>ge(ye),s.append(Te)}let se=i.querySelector(".hangar-controls"),pe=se.querySelector("span");pe.setAttribute("role","status");let Ce=se.querySelector("button");Ce.onclick=H;let J=document.createElement("button");J.type="button",J.textContent="Side view",J.onclick=()=>{D=!0,S=1.51,A=.032,_=1,V()};let Z=document.createElement("button");Z.type="button",Z.textContent="Save still \u2193",Z.setAttribute("aria-label","Save aircraft still");let X=document.createElement("button");X.type="button",X.textContent="Wheels",X.hidden=!0,se.insertBefore(X,Ce),se.insertBefore(J,Ce),se.insertBefore(Z,Ce);let ue=new Image;ue.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,Z.onclick=async()=>{if(!l||Z.disabled)return;Z.disabled=!0;let ye=document.createElement("canvas"),Te=l.domElement,Q=l.getPixelRatio(),xe=M.style,ve=M.title.replace(/[^a-z0-9]+/gi,"-");try{l.setPixelRatio(Math.min(3,Math.max(Q,2080/b))),V(),ye.width=Te.width,ye.height=Te.height;let De=ye.getContext("2d");De.drawImage(Te,0,0),l.setPixelRatio(Q),V(),await ue.decode();let z=ye.width,qe=ye.height,Ue=Math.max(z/ue.width,qe/ue.height),ee=ue.width*Ue,re=ue.height*Ue;De.globalCompositeOperation="destination-over",xe==="pearl"&&(De.filter="sepia(.44) brightness(.83)"),De.drawImage(ue,(z-ee)/2,(qe-re)/2,ee,re);let N=await new Promise(oe=>ye.toBlob(oe,"image/png"));if(!N)throw new Error("PNG unavailable");if(!i.isConnected)return;let k=document.createElement("a"),q=URL.createObjectURL(N);k.href=q,k.download="Coral-Horizon-"+ve+".png",k.click(),setTimeout(()=>URL.revokeObjectURL(q),3e4),pe.textContent="PNG download started"}catch{i.isConnected&&(l.setPixelRatio(Q),V(),pe.textContent="Could not save still")}finally{Z.disabled=!1}};function fe(){l&&(b=Math.max(1,i.clientWidth),E=Math.max(1,i.clientHeight),l.setSize(b,E,!1),c.aspect=b/E,V())}if(l){l.setPixelRatio(Math.min(devicePixelRatio,2)),l.toneMapping=Qi,l.toneMappingExposure=1.02;let ye=l.domElement;ye.tabIndex=0,ye.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(ye);let Te=gn.clamp;ye.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),ye.onpointerdown=Q=>{ye.setPointerCapture(Q.pointerId),I=[Q.clientX,Q.clientY]},ye.onpointermove=Q=>{if(Q.pointerType==="mouse"&&!C.matches){let xe=Te(.5-Q.offsetX/b,-.5,.5),ve=Te(.5-Q.offsetY/E,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${xe*24}px,${ve*14}px)`)}I&&(S+=(Q.clientX-I[0])*.009,A=Te(A+(Q.clientY-I[1])*.009,-1.54,1.54),I=[Q.clientX,Q.clientY],V())},ye.onpointerup=ye.onpointercancel=ye.onlostpointercapture=()=>{I=null},ye.onwheel=Q=>{Q.preventDefault(),_=Te(_*Math.exp(-Q.deltaY*.0017),.58,2.8),V()},ye.onkeydown=Q=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(Q.key)&&(Q.preventDefault(),Q.stopPropagation(),Q.key.startsWith("Arrow")?(S+=Q.key==="ArrowLeft"?-.15:Q.key==="ArrowRight"?.15:0,A=Te(A+(Q.key==="ArrowDown"?-.15:Q.key==="ArrowUp"?.15:0),-1.54,1.54)):_=Te(_*(Q.key==="-"?.9:1.1),.58,2.8),V())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let Re=new ResizeObserver(fe);return Re.observe(i),fe(),ge(t[0]),()=>{Re.disconnect(),cancelAnimationFrame(P),C.removeEventListener("change",U),p.shadow.dispose();let ye=new Set,Te=new Set;for(let Q of h.values())Q.traverse(xe=>{xe.geometry&&Te.add(xe.geometry),xe.material&&ye.add(xe.material)});for(let Q of Te)Q.dispose();for(let Q of ye)Q.dispose();l?.dispose(),l?.forceContextLoss()}}var Qn=[-1,1],u_=.24,kn=2106664,Nt=3160896,cn=6648694,br=11449774,ao=15656655,Tg=9974085,oo=15637286,m_=13732644,eu=2179922,tu=3235188,bh=11026474,g_=10134173,lo=12831172;function sa(n,e,t,i){let s=Math.cos(i),r=Math.sin(i),a=([p,m,v])=>[e+s*p+r*v,u_+m,t+s*v-r*p],o=p=>(m,v,x,u,g,y,w,_=0,S=0)=>p.box(m,...a([v,x,u]),g,y,w,_,i,S),l=o(n),c=o(n.lamps),d=(p,...m)=>n.face(p,...m.map(a)),h=(p,m,v,x,u=x,g=8)=>n.rod(p,a(m),a(v),x,u,g);function f(p,m,v,x,u){let[g,,y]=a([p,0,m]);n.shade(g,y,Math.hypot(v*s,x*r),Math.hypot(x*s,v*r),u)}return{box:l,light:c,face:d,rod:h,shade:f,point:a}}function Ss({rod:n,shade:e},t,i,s,r,a=g_){for(let o of Qn){let l=c=>[o*(i-c),s,t];n(kn,l(r),l(.007),s,s,12),n(2830643,l(.007),l(0),s,s*.84,12),n(a,l(.003),l(-.004),s*.56,s*.47,8),n(cn,l(-.004),l(-.012),s*.25,s*.2,6),e(o*(i-r/2),t,r,s*1.4,.82)}}function nu({box:n,face:e,light:t},i,s,r,a,o,l,c){let d=i-.035,h=a-.036,f=s-.012,p=(u,g,y)=>[[-g+.025,u,y],[g-.025,u,y],[g,u,y-.03],[g,u,o],[-g,u,o],[-g,u,y-.03]],m=p(r,f,d),v=p(h,f-.012,d-l);for(let u=0;u<6;u++){let g=(u+1)%6;e([eu,c,3626341,eu,3494756,c][u],m[u],m[g],v[g],v[u])}n(c,0,r-.046,(d+o)/2,s*2,.093,d-o+.01),n(Nt,0,h+.003,(o+d-l)/2,s*2,.012,d-l-o+.02),n(c,0,a-.014,(o+d-l)/2,s*2+.004,.028,d-l-o+.024);let x=-Math.atan2(l,h-r);n(Nt,0,(r+h)/2,d-l/2+.002,.009,Math.hypot(h-r,l),.007,x),n(kn,0,r-.048,d+.007,s*1.03,.069,.011);for(let u=-1;u<=1;u++)n(cn,0,r-.047+u*.018,d+.014,s*.98,.006,.004);n(Nt,0,r-.112,i-.023,s*2,.043,.046),n(ao,0,r-.109,i+.001,.077,.019,.005),n(kn,0,h-.004,d-l+.016,s*1.94,.007,.04,.3);for(let u of Qn){n(c,u*(f-.009),(r+h)/2,o+.008,.024,h-r,.022),n(kn,u*s,r-.03,o+.047,.007,.012,.042);for(let g of[o+.022,d-.04])n(Nt,u*(s+.001),r-.046,g,.003,.08,.004);n(oo,u*s*.8,a+.004,d-l-.012,.02,.008,.012),n(Nt,u*s,r+.039,d-.071,.066,.009,.014),n(Nt,u*(s+.03),r+.05,d-.071,.012,.07,.028),n(lo,u*(s+.03),r+.05,d-.086,.008,.06,.003),t(16768160,u*s*.733,r-.051,d+.011,s*.305,.03,.016),n(oo,u*s*.942,r-.051,d+.01,.014,.031,.017)}}function x_(n){let{box:e,shade:t}=n;t(0,0,.292,.657,.85),Ss(n,-.274,.18,.076,.051),Ss(n,.255,.18,.076,.051),e(kn,0,.11,0,.246,.065,.762),e(ao,0,.281,-.158,.354,.27,.507),e(Tg,0,.307,-.158,.358,.104,.515),e(Tg,0,.422,-.159,.351,.016,.51),e(ao,-.065,.433,-.159,.043,.007,.51),e(ao,0,.209,.093,.35,.118,.048),nu(n,.417,.176,.257,.416,.092,.092,ao);for(let i of Qn){for(let s of[-.274,.255]){e(kn,i*.179,.163,s,.006,.022,.19);for(let r of Qn)e(kn,i*.179,.128,s+r*.089,.006,.06,.014)}e(Nt,i*.1785,.4,-.12,.004,.006,.3),e(Nt,i*.1785,.27,-.27,.003,.2,.004)}e(13617330,.07,.436,-.2,.09,.014,.11),e(Nt,.07,.445,-.2,.07,.006,.09),e(Nt,0,.265,-.417,.006,.284,.007),e(Nt,0,.119,-.392,.36,.048,.055);for(let i of Qn)e(kn,i*.087,.314,-.417,.124,.099,.006),e(eu,i*.087,.314,-.422,.111,.085,.005),e(bh,i*.157,.212,-.417,.025,.088,.013),e(ao,i*.156,.226,-.425,.023,.021,.004),e(cn,i*.18,.214,-.118,.006,.009,.345),e(Nt,i*.175,.279,.066,.011,.249,.006),e(cn,i*.177,.251,.028,.01,.011,.037),e(Nt,i*.16,.122,-.009,.02,.028,.31)}function v_(n,e,t){let{box:i,shade:s,rod:r}=n,a=e?.82:.695,o=-a;s(0,0,.344,a*1.44,.81);for(let d of[.165,.381])Ss(n,o+d,.218,.092,.075);Ss(n,a-.19,.217,.092,.066),i(Nt,0,.14,0,.262,.079,a*1.93),i(cn,0,.197,0,.431,.027,a*1.91),nu(n,a,.207,.338,.522,a-.379,.039,t),i(t,0,.219,a-.211,.404,.062,.346),i(Nt,0,.526,a-.25,.15,.006,.12),i(t,0,.53,a-.25,.13,.008,.1);for(let d of Qn)r(lo,[d*.12,.535,a-.33],[d*.12,.535,a-.2],.009,.013,6);i(cn,0,.113,o+.027,.439,.039,.044);let l=a-.4;r(5065284,[.165,.21,l],[.165,.5,l],.017,.017,6),r(lo,[.165,.5,l],[.165,.6,l],.009,.009,6),r(lo,[-.165,.128,-.03],[-.165,.128,.23],.046,.046,10);for(let d of[.01,.18])r(cn,[-.165,.128,d],[-.165,.128,d+.012],.048,.048,10);i(cn,.169,.127,.108,.054,.079,.2);for(let d of Qn)i(kn,d*.185,.196,a-.19,.078,.012,.23),i(kn,d*.185,.166,a-.31,.078,.05,.008,.5),i(kn,d*.185,.115,a-.325,.07,.1,.006),i(kn,d*.185,.196,o+.273,.078,.012,.47),i(br,d*.212,.1,-.02,.008,.022,.24),i(br,d*.198,.111,.108,.016,.013,.285),i(kn,d*.168,.1,o+.061,.095,.137,.011),i(bh,d*.161,.119,o+.004,.073,.028,.011),i(oo,d*.2,.119,o+.002,.015,.028,.012),i(Nt,d*.197,.263,a-.313,.036,.01,.115),i(br,d*.205,.21,a-.313,.03,.013,.115);if(!e){i(13882052,0,.389,-.2,.44,.358,.95),i(t,0,.555,a-.345,.36,.012,.09,-.75);for(let d of Qn)i(t,d*.176,.548,a-.34,.008,.05,.07);for(let d=-6;d<=6;d++){let h=-.2+d*.069;i(br,0,.57,h,.439,.006,.011);for(let f of Qn)i(11252908,f*.22,.396,h,.009,.314,.011)}for(let d of Qn){i(t,d*.226,.284,-.2,.007,.049,.94),i(cn,d*.223,.219,-.2,.01,.017,.953),i(cn,d*.098,.383,-.683,.012,.326,.012),i(Nt,d*.098,.301,-.69,.085,.009,.007);for(let h of[.251,.513])i(br,d*.194,h,-.68,.06,.028,.01)}i(Nt,0,.389,-.678,.007,.356,.01);return}let c=d=>[0,.353,d];r(14080972,c(-.727),c(.318),.177,.177,20);for(let[d,h]of[[-.727,-1],[.318,1]])r(br,c(d),c(d+h*.043),.177,.144,20),r(13028288,c(d+h*.043),c(d+h*.057),.144,.089,20);for(let d of[-.621,-.277,.079,.249])r(cn,c(d),c(d+.019),.181,.181,14);for(let d of Qn)i(tu,d*.178,.355,-.201,.013,.042,1.044),i(cn,d*.191,.215,-.211,.018,.044,1.093),i(cn,d*.062,.354,-.795,.011,.392,.014);for(let d=0;d<6;d++)i(br,0,.191+.061*d,-.801,.136,.011,.011);r(tu,[0,.504,-.448],[0,.552,-.448],.075,.075,12),i(cn,0,.542,-.659,.14,.019,.281);for(let d of Qn){for(let h of[-.78,-.54,-.3])i(cn,d*.066,.575,h,.008,.05,.008);i(cn,d*.066,.6,-.54,.008,.008,.49),r(9147280,[d*.2,.245,-.7],[d*.2,.245,.2],.022,.022,6),r(Nt,[d*.2,.245,-.702],[d*.2,.245,-.69],.025,.025,6)}i(cn,0,.2,-.76,.2,.05,.06);for(let d of[-.06,0,.06])r(bh,[d,.2,-.8],[d,.2,-.79],.016,.016,6)}function b_(n,e,t){let{box:i,rod:s,shade:r,light:a}=n,o=e?.274:.169,l=e?-.567:-.393,c=e?.44:.167,d=e?.633:.462,h=e?.224:.16;r(0,(l+c)/2,o*1.66,(c-l)*.78,.89),Ss(n,l+o*.72,o,e?.113:.066,o*.4),Ss(n,c-o*.71,o,e?.128:.083,o*.4),i(Nt,0,h*.64,(l+c)/2,1.12*o,h*.82,c-l),i(t,0,h+.026,(l+c)/2,o*1.86,.063,c-l),i(t,0,h+.082,l+o*.55,o*1.82,.087,o*1.09),i(kn,0,h+.081,l,o*1.18,.064,.009);for(let p=-1;p<=1;p++)i(cn,0,h+.081+p*.016,l-.005,o*1.06,.006,.006);if(e){nu(n,.166,.196,.377,.572,-.19,.043,t),i(Nt,0,.275,-.016,.402,.056,.341);for(let p=0;p<6;p++)i(cn,0,.354,l+.046+p*.033,.311,.012,.016)}else{for(let p of Qn){for(let m of[-.204,.079])i(Nt,p*.117,.315,m,.017,.227,.017);i(Nt,p*.117,.422,-.063,.019,.023,.314)}for(let p=0;p<6;p++)i(cn,0,.432,-.193+.052*p,.246,.014,.026);i(kn,0,.241,-.099,.147,.041,.127),i(kn,0,.289,-.161,.153,.117,.032,-.17),s(Nt,[0,.213,.051],[0,.298,.018],.014),s(kn,[0,.298,.018],[0,.309,.014],.038)}let f=e?.57:.289;for(let p of Qn)i(Nt,p*o*.573,(d+.038)/2,c,.026,d-.038,.04),i(br,p*o*.573,d/2,c+.02,.011,d-.117,.009),i(kn,p*o*.282,d*.536,c-.013,.013,d*.806,.018),a(16764808,p*o*.513,d-.023,c+.026,.028,.025,.013),e?(i(Nt,p*.245,.419,.494,.034,.133,.087),i(oo,p*.245,.479,.532,.052,.033,.074)):(i(cn,p*.087,.108,.21,.036,.146,.025),i(cn,p*.087,.047,.302,.036,.019,.196));i(Nt,0,d-.011,c,o*1.385,.023,.043),s(lo,[0,h*.5,c-.004],[0,d*.86,c-.004],e?.016:.01,e?.016:.01,6),s(Nt,[0,h*.5,c-.004],[0,d*.45,c-.004],e?.024:.015,e?.024:.015,6);for(let p=-2;p<=2;p++)i(Nt,p*f*.2,(e?.485:.13)+(e?.09:.075),c+.06,.008,e?.12:.1,.008);if(e){i(Nt,0,.6,c+.07,.6,.03,.05);for(let p of Qn){i(oo,p*.29,.58,c+.07,.03,.07,.07),i(kn,p*.29,.535,c+.07,.016,.02,.016);for(let m=0;m<3;m++)i(cn,p*.215,.12+m*.07,-.12,.04,.008,.07)}s(5065284,[.14,.3,l+.1],[.14,.52,l+.1],.018,.018,6),s(lo,[.14,.52,l+.1],[.14,.6,l+.1],.01,.01,6)}i(t,0,e?.485:.13,c+.051,f,.069,.054),i(Nt,0,e?.459:.103,c+.081,f,.015,.009),a(oo,0,e?.592:.454,e?-.125:-.157,.031,.04,.031)}function Si(n,e,t,i,s=0){let r=sa(n,t,i,s),a=Math.abs(Math.round(29*t+19*i))%3;if(e==="van")return x_(r);if(e==="truck"||e==="tanker")return v_(r,e==="tanker",[tu,bh,4290164][a]);if(e==="forklift"||e==="handler")return b_(r,e==="handler",[m_,12999973,15249721][a]);throw new RangeError("Unknown yard vehicle "+e)}var y_=[-1,1];function Ag(n,e,t){let i=(u,g,y)=>[e+u,g,t+y],s=(u,g,y,w,..._)=>n.box(u,e+g,y,t+w,..._),r=(u,g,y,w,_=w,S=6)=>n.rod(u,i(...g),i(...y),w,_,S),{face:a,smoothFace:o,bridge:l}=n,c=[[0,1],[-.7,.96],[-.93,.77],[-1,.08],[-1,-.11],[-.86,-.64],[-.5,-.92],[0,-1]];c.push(...c.slice(1,-1).reverse().map(([u,g])=>[-u,g]));let d;for(let[u,g,y,w,_,S]of[[-1.103,.473,.017,.022,16157476],[-.945,.468,.043,.056,16157476],[-.84,.461,.055,.069,1335925],[-.789,.456,.06,.071,15984845],[-.365,.431,.128,.153,15984845],[-.19,.427,.151,.171,15984845,!0],[-.167,.426,.154,.173,15984845],[.018,.418,.161,.18,15984845,!0],[.045,.418,.161,.18,15984845],[.295,.416,.161,.18,15984845,!0],[.316,.415,.161,.181,15984845],[.493,.385,.15,.091,15984845,"front"],[.525,.38,.143,.091,15984845],[.557,.38,.139,.091,1335925],[.801,.381,.116,.086,16157476],[.84,.381,.092,.065,16760387]]){let A=c.map(([I,b])=>i(y*I,g+w*b,u));d&&A.forEach((I,b)=>{let E=(b+1)%A.length,P=Math.min(b,A.length-1-b),R=S&&(P===2||S==="front"&&P<2);(R?a:o)(R?P===0?3561578:2113360:P===3?1335925:P===4?16157476:_,d[b],d[E],A[E],I)}),d=A}r(15984845,[0,.596,.316],[0,.476,.493],.009),r(2700347,[.148,.33,.6],[.185,.29,.47],.016,.014),s(2700347,0,.384,.56,.292,.19,.006),r(11253943,[0,.598,.05],[0,.69,.03],.005,.003),r(5595242,[0,.69,.03],[0,.79,-1.03],.0018,.0018,3),s(14172204,0,.806,-1.03,.014,.014,.03);for(let u of[-.02,.19])r(7304044,[.162,.3,u],[.159,.5,u],.003);s(11253943,.2,.262,.09,.07,.008,.12),r(2700347,[0,.381,.837],[0,.381,.89],.095,.043,12),r(16157476,[0,.381,.882],[0,.381,.958],.061,.012,12);function h(u,g){let y;for(let[w,_,S,A,I,b]of g){let E=[[.5,0],[.445,.62],[.236,1],[-.294,.51],[-.5,.09],[-.5,-.08],[-.3,-.2],[.29,-.39],[.46,-.36]].map(([P,R])=>i(u*w,_+R*I,S+P*A));y&&l(b,y,E),y=E}}for(let u of y_){h(u,[[0,.589,.117,.469,.051],[.19,.589,.117,.469,.051,15984845],[.95,.622,.114,.437,.044,15984845],[1.3,.636,.094,.388,.04,15984845],[1.39,.64,.088,.372,.038,15984845],[1.416,.641,.086,.366,.037,1335925],[1.47,.646,.08,.34,.033,16157476],[1.52,.652,.074,.27,.026,16157476],[1.544,.658,.068,.14,.015,16157476],[1.548,.662,.066,.03,.004,16157476]]),h(u,[[0,.493,-.894,.299,.024],[.322,.503,-.954,.212,.018,15984845],[.372,.505,-.97,.19,.014,1335925],[.479,.509,-1.005,.147,.012,16157476],[.516,.511,-1.014,.073,.009,16157476],[.52,.511,-1.013,.013,.002,16760387]]),r(9277833,[u*.21,.617,-.02],[u*1.4,.658,-.03],.0035);for(let[w,_,S]of[[.21,.593,-.117],[.7,.613,-.11],[1.4,.642,-.094]])r(7304044,[u*w,_+.024,S+.095],[u*w,_+.003,S],.003);r(9277833,[u*.06,.507,-.99],[u*.47,.517,-1.04],.003),s(u>0?14172204:3525002,u*1.538,.662,.1,.014,.012,.03),r(11253943,[u*.135,.316,.211],[u*.923,.611,.224],.013,.009),r(15984845,[u*.135,.316,.211],[u*.825,.614,-.036],.012,.009),r(15984845,[u*.158,.417,.317],[u*.14,.47,.487],.011),s(11253943,u*.16,.378,.088,.013,.012,.046),s(16157476,u*.56,.649,.17,.074,.01,.08);for(let w=0;w<3;w++)s(2700347,u*(.137-w*.004),.388,.586+w*.039,.009,.053,.017);let g=u*.315,y;for(let[w,_,S,A]of[[-.765,.045,.028,.043],[-.56,.027,.064,.063],[-.01,.031,.083,.076],[.004,.016,.083,.093],[.53,.029,.081,.081],[.692,.058,.064,.066],[.795,.101,.027,.04],[.839,.13,.007,.013]]){let I=[[.75,1],[-.75,1],[-1,.66],[-1,.23],[-.86,-.47],[0,-1],[.86,-.47],[1,.23],[1,.66]].map(([b,E])=>i(g+S*b,_+A*E,w));y&&I.forEach((b,E)=>{let P=(E+1)%I.length;a(E===0?11253943:E===2||E===7?1335925:E===4||E===5?2700347:15984845,y[E],y[P],I[P],b)}),y=I}s(2700347,g,.113,.072,.095,.009,.729);for(let w=0;w<4;w++)s(11253943,g,.119,-.229+w*.18,.064,.004,.012);for(let w of[-.23,.369])r(15984845,[g,.11,w],[u*.106,.301,w*.79],.016),r(11253943,[g,.11,w],[-u*.098,.303,w*.79],.005),s(1335925,g,.122,w,.103,.025,.055);r(11253943,[g,.127,-.203],[g,.142,.303],.007),s(2700347,g,.042,-.781,.019,.142,.092,.17)}for(let u of[-.23,.369])r(11253943,[-.315,.123,u],[.315,.123,u],.013);let f;for(let[u,g,y,w]of[[.475,-1.137,-.62],[.593,-1.149,-.82,15984845],[.643,-1.152,-.852,1335925],[.665,-1.157,-.87,15984845],[.773,-1.146,-.94,16157476],[.796,-1.101,-.974,16760387]]){let _=[i(-.013,u,g),i(-.013,u,y),i(.013,u,y),i(.013,u,g)];f&&l(w,f,_),f=_}a(16760387,...f);for(let u=0;u<3;u++){let g=.22+u*2*Math.PI/3,y=Math.sin(g),w=Math.cos(g),_;for(let[S,A,I,b]of[[.042,0,.01],[.137,.011,.026,2700347],[.209,.014,.021,2700347],[.231,.011,.018,15984845],[.245,.005,.009,16157476]]){let E=(R,M)=>i(y*S+w*M,.381+w*S-y*M,R),P=[E(.87,A-I),E(.87,A+I),E(.879,A+I),E(.879,A-I)];_&&l(b,_,P),_=P}a(16157476,..._)}let p=1.68,m=1.51,v=-3.34,x=[9988164,11699809,10055248,12028513,8874069];s(2700347,p,.061,(v+m)/2,.335,.149,m-v);for(let u=0;u<49;u++)s(x[u%5],p,.139,v+(u+.5)*(m-v)/49,.388,.042,.094);s(11253943,p,.193,v+.349,.395,.043,.823,.12);for(let u=0;u<9;u++)s(2700347,p,.259-u*.011,v+.002+u*.09,.361,.009,.021,.12);for(let u of[v+.12,-1.76,-.81,.916,m-.13])r(2700347,[p+.157,-.12,u],[p+.157,.294,u],.036),r(15984845,[p+.157,.29,u],[p+.157,.314,u],.038);s(2700347,.991,.062,.988,1.01,.127,.327);for(let u=0;u<10;u++)s(x[(u+2)%5],.54+u*.1,.139,.988,.095,.042,.362);s(2700347,.594,.062,.086,.242,.127,1.452);for(let u=0;u<15;u++)s(x[u%5],.594,.139,-.591+u*.096,.281,.042,.092);for(let u of[-.512,.606]){r(11253943,[.559,.16,u],[.559,.199,u],.014),r(11253943,[.559,.2,u-.052],[.559,.2,u+.052],.011);let g=u*.814;r(11253943,[.315,.081,g],[.315,.125,g],.011),r(14072445,[.315,.111,g],[.448,.105,u*.93],.006),r(14072445,[.448,.105,u*.93],[.559,.198,u],.006)}}var St=[-1,1];function kl({box:n,face:e,rod:t,shade:i,lamps:s,glow:r},a,o,l,c,d,h,f,p=!1){let m=.24+d,v=m+.21*c,x=o+c/2;i(a,o,l*.84,c*.93,.79),n(h,a,.24+d/2,o,l,d,c),n(3753290,a,.24+.05,o,l+.03,.1,c+.03);let u=Math.atan(.42);for(let y of St){let w=a+y*l/2;e(h,[w,m,o-c/2],[w,v,o],[w,m,o+c/2]);for(let A=0;A<12;A++)n(10003618,w,m-d*.48,o-c/2+c*A/12,.023,d*.93,.012);n(f,a,m+c*.105,o+y*c/4,l+.13,.041,c*.55+.05,y*u),p&&(n(9974085,a+l*.225,m+c*.105+.025,o+y*c/4,l*.25,.008,c*.55+.05,y*u),n(15854038,a+l*.175,m+c*.105+.031,o+y*c/4,l*.05,.006,c*.55+.05,y*u));for(let A=0;A<=20;A++){let I=a-l/2+l*A/20,b=p&&A>=12&&A<=17?9974085:f;n(b,I,m+c*.105+.024,o+y*c/4,.017,.018,c*.55+.05,y*u)}t(10003618,[a-l/2-.08,m-.02,o+y*(c/2+.04)],[a+l/2+.08,m-.02,o+y*(c/2+.04)],.024),t(10003618,[w,.24,x],[w,m,x],.024);let _=Math.min(.194,d*.209),S=m-_*.64;n(3753290,a,S,o+y*(c/2+.005),l*.94,_,.022);for(let A=0;A<10;A++){let I=a+l*(A-4.5)*.092,b=o+y*(c/2+.018);p&&(A===2||A===3||A===7)?s.box(12687459,I,S,b,l*.083,_*.72,.01):n(A%3===0?5403003:2377045,I,S,b,l*.083,_*.72,.01)}for(let A of St)n(10003618,w+y*.061,m+c*.105,o+A*c/4,.028,.062,c*.55+.06,A*u);n(3753290,w+y*.015,m+c*.052,o,.034,c*.116,c*.249);for(let A=0;A<4;A++)n(10003618,w+y*.036,m+A*c*.029,o,.04,c*.013,c*.232,0,0,-y*.34)}n(10003618,a,v+.034,o,l+.16,.032,.09),n(3753290,a-l*.11,.24+d*.35,x+.015,l*.53,d*.7,.03);for(let y=0;y<10;y++)n(6386809,a-l*.11,.24+d*(.035+y*.067),x+.034,l*.49,d*.058,.02);n(p?9974085:3753290,a+l*.316,.24+d*.316,x+.02,l*.155,d*.63,.04),n(2377045,a+l*.316,.24+d*.45,x+.046,l*.117,d*.19,.012),s.box(16764290,a+l*.316,.24+d*.68,x+.061,.135,.035,.047),n(3753290,a+l*.316,.24+d*.713,x+.052,.164,.026,.088),r(a+l*.316,x+.115,l*.224,.403,.23),t(3753290,[a-l*.34,m,o-c*.24],[a-l*.34,v+.18,o-c*.24],.052),t(10003618,[a-l*.34,v+.16,o-c*.24],[a-l*.34,v+.2,o-c*.24],.078);for(let y of St){let w=a-l*.11+y*l*.3;t(14194738,[w,.24,x+.11],[w,.24+.13,x+.11],.02,.02,6),t(3753290,[w,.24+.07,x+.11],[w,.24+.1,x+.11],.021,.021,6)}n(9276288,a-l*.11,.24+.008,x+.07,l*.53,.016,.14),s.box(16764290,a-l*.11,.24+d*.78,x+.04,.1,.02,.03);let g=a+l/2;n(3753290,g+.07,.24+.03,o-c*.22,.12,.02,.2),n(8227464,g+.07,.24+.13,o-c*.22,.11,.18,.22),t(1846063,[g+.126,.24+.13,o-c*.22],[g+.128,.24+.13,o-c*.22],.07,.07,10);for(let y of[-.03,.03])t(10003618,[g+.012,.24+.2,o-c*.22+y],[g+.012,m-.04,o-c*.22+y],.008,.008,4);for(let y of St)t(10003618,[a+y*l/2,.24,o-c/2-.02],[a+y*l/2,m,o-c/2-.02],.02,.02,6)}function iu({box:n,rod:e,shade:t,lamps:i,face:s,glow:r,strip:a},o,l,c,d,h){let f=.24+d,p=l+.91,m=c/h,v=7768201,x=4743015,u=9543838;t(o,l,c*.76,1.46,.91),n(v,o,.24+d/2,l-.88,c,d,.06),n(4541257,o,.24+.009,l,c,.018,1.82),n(v,o,f-.165,p-.036,c,.33,.072);for(let w=0;w<=h;w++){let _=w===0?1:w===h?-1:0,S=o-c/2+(w+_*.054)*m,A=m*(_?.108:.216);n(v,S,.24+d*.5,p-.059,A,d,.114);for(let I of St)n(u,S+I*A*.25,.24+d*.5,p+.013,.018,d,.028);n(6841953,S,.24+.091,p-.067,A+.012,.182,.189)}for(let w=0;w<=h*12;w++){let _=o-c/2+c*w/(h*12);n(w%4?6649723:x,_,.24+d*.5,l-.914,.024,d,.013)}for(let w of St){let _=o+w*c/2;n(v,_-w*.035,.24+d*.5,l,.07,d,1.82),n(6841953,_,.24+.091,l,.05,.182,1.86),s(v,[_,f,l-.91],[_,f+.186,l],[_,f,l+.91]);for(let I=-10;I<=10;I++){let b=.185*(1-Math.abs(I)/11);n(I%4?u:x,_,.24+(d+b)/2,l+I*.085,.024,d+b,.019)}let S=w*Math.atan(.205),A=l+w*.48;n(x,o,f+.088,A,c+.112,.041,.984,S);for(let I=0;I<=h*14;I++){let b=o-c/2+c*I/(h*14);n(I%7?6584705:10003618,b,f+.114,A,.014,.022,.982,S)}for(let I=0;I<h;I++){let b=o-c/2+m*(I+.5);n(3753290,b,f+.129,A,m*.69,.042,.427,S);for(let E=-2;E<=2;E++)n(E===1?7837597:10270393,b+E*m*.131,f+.155,A,m*.115,.018,.391,S)}n(3753290,o,f-.02,l+w*.963,c+.122,.075,.063),e(10003618,[_,.24,p+.04],[_,f,p+.04],.028)}n(10003618,o,f+.208,l,c+.143,.046,.105);for(let w=1;w<h;w++)e(10003618,[o-c/2+w*m,.24,p+.045],[o-c/2+w*m,f-.33,p+.045],.02,.02,6);let g=o-c/2,y=l-.2;n(3753290,g-.006,.24+.22,l-.55,.012,.44,.24),n(9980214,g-.012,.24+.21,l-.55,.012,.4,.2),n(3753290,g-.05,.24+.46,l-.55,.1,.014,.26),i.box(16765322,g-.03,.24+.445,l-.55,.03,.014,.1),r(g-.16,l-.55,.3,.3,.2,.24+.024);for(let w of St)n(3753290,g-.03,.24+(d+.12)/2,y+w*.06,.012,d+.12,.012),n(3753290,g-.1,.24+.3+(d-.3)/2,y+w*.075,.008,d-.3,.008);for(let w=0;.06+w*.09<d-.03;w++)n(10003618,g-.03,.24+.06+w*.09,y,.01,.01,.12);for(let w=0;w<Math.floor((d-.3)/.2)+1;w++){let _=.54+w*.2;n(3753290,g-.1,_,y,.008,.012,.158);for(let S of St)n(3753290,g-.065,_,y+S*.075,.07,.012,.008)}for(let w=0;w<h;w++){let _=o-c/2+m*(w+.5),S=d-.358,A=w===1?S*.64:.01;if(n(1846320,_,.24+(S+A)/2,p+.014,m*.79,S-A,.042),w===1){for(let b of St){let E=_+b*m*.316;n(3753290,E,.24+.477,l,.05,.954,1.74),a(14194738,E,.24+.02,l,.034,1.655),n(3753290,_+b*.277,.24+.161,p-.349,.044,.322,.275)}n(10845010,_,.24+.321,p-.346,.71,.048,.297),n(12877368,_+.171,.24+.417,p-.326,.224,.148,.186),n(8934707,_+.171,.24+.473,p-.326,.236,.027,.197),i.box(16766623,_,.24+.605,p-.613,.526,.022,.035),r(_,p-.137,.55,.544,.3,.24+.023)}for(let b=0;b<12;b++)n(b%3?6845561:8358539,_,.24+A+(S-A)*(b+.5)/12,p+.044,m*.734,(S-A)/13,.016);n(3753290,_,.24+A+.019,p+.056,m*.739,.04,.021),a(9867910,_,.24+.02,p+.108,m*.77,.212);for(let b of St)a(14194738,_+b*m*.357,.24+.022,p+.108,.028,.212);for(let b of St){let E=_+b*m*.4;n(x,E,.24+S/2,p+.053,.056,S,.079),n(14194738,E,.24+.125,p+.104,.079,.25,.055)}n(9980214,_,f-.342,p+.042,m*.88,.104,.15),n(3753290,_,f-.157,p+.014,m*.949,.194,.036);for(let b=0;b<6;b++)n(b%3?2377045:6520967,_+m*(b-2.5)*.155,f-.155,p+.036,m*.142,.149,.016);i.box(16765322,_,f-.359,p+.125,.242,.033,.02),r(_,p+.175,m*.545,.435,.292,.24+.024),n(3753290,_,f-.324,p+.135,.28,.032,.083);let I=_-.363*m;e(3753290,[I,f,l-.72],[I,f+.246,l-.72],.067),e(10003618,[I,f+.217,l-.72],[I,f+.301,l-.72],.108,.078,12),n(3753290,_,f+.285,l,m*.548,.136,.161);for(let b of St)for(let E=0;E<3;E++)n(u,_,f+.244+E*.04,l+b*.095,m*.54,.015,.057,b*.34);n(x,_,f+.363,l,m*.59,.035,.266),n(u,_,f+.389,l,m*.603,.018,.267)}}function Rg({shade:n,box:e,lamps:t,strip:i,glow:s,face:r},a,o,l,c,d){let h=o+c/2,f=d+.23;n(a,o,l*.787,c*.932,.8,.243),e(7371129,a,.23+d/2,o,l,d,c);let p=Math.max(1,Math.round(l/1.51)),m=l/p;for(let v=0;v<p;v++){let x=a-l/2+(v+.5)*m;for(let u of St){let g=o+u*c/2;r(9016213,[x-m/2,f,g],[x,f+.158,g],[x+m/2,f,g]),e(v%3?5464426:6516076,x+u*m*.25,f+.078,o,m*.525,.062,c+.147,0,0,-u*.204),e(8426904,x+u*.229,f+.157,o,.133,.037,c*.79,0,0,-u*.204);for(let y=-2;y<=2;y++)e(3753290,x+u*.229,f+.177,o+y*c*.158,.139,.018,.017,0,0,-u*.204)}e(10003618,x,f+.175,o,.057,.029,c+.172),e(3753290,x-m*.5,.829,h+.044,.044,1.192,.064),e(3753290,x,.68,h+.021,m*.744,.912,.048),e(v%4?5463649:2699829,x,.668,h+.055,m*.69,.876,.026),e(4409419,x,1.166,h+.163,m*.989,.082,.371),t.box(15119997,x,1.124,h+.278,.286,.021,.046),i(9801080,x,.236,h+.272,m*.829,.53),s(x,h+.339,m*.55,.514,.241,.24);for(let u of St)e(2304814,x+u*m*.3,.34,h+.06,.07,.16,.05);e(3753290,x,f+.21,o+c*.2,.2,.07,.16),e(10003618,x,f+.255,o+c*.2,.24,.02,.2)}}function su({box:n,rod:e,shade:t,lamps:i},s,r){t(s,r,1.33,.92,.8,.241);for(let c of St)for(let d of St)n(3753290,s+c*.56,.367,r+d*.394,.266,.257,.279),e(10376247,[s+c*.56,.475,r+d*.394],[s+c*.273,1.79,r+d*.248],.112,.081,5);n(10376247,s,1.794,r,1.239,.226,.934),e(3753290,[s,1.904,r],[s,2.094,r],.414,.391,16),n(8159351,s,2.281,r-.276,.866,.482,1.128),n(3753290,s,2.233,r-.782,.956,.612,.391);let l=s+.456;n(12236201,l,2.502,r+.235,.373,.495,.517),n(2377045,l,2.56,r+.245,.389,.246,.535),n(10266017,l,2.756,r+.296,.437,.058,.694),n(3753290,l,2.421,r+.251,.411,.044,.581);for(let c of St)for(let d of[-.015,.236,.506])n(13026745,l+c*.188,2.562,r+d,.026,.246,.022);n(13026745,l,2.562,r+.514,.018,.246,.019),n(3753290,s,2.068,r-.368,1.318,.071,1.419);for(let c of St){let d=s+c*.631,h=c===1?-.096:.29;for(let f=0;f<5;f++)n(12745030,d,2.215,r-1.037+f*(h+1.037)/4,.018,.244,.018);for(let f of[2.23,2.335])n(12745030,d,f,r+(h-1.037)/2,.018,.018,h+1.037);for(let f=0;f<6;f++)n(3753290,s+c*.445,2.291,r-.498+f*.067,.027,.243,.031)}for(let c=-4;c<=4;c++)n(6254956,s+c*.079,2.552,r-.783,.044,.031,.277);for(let c of St){let d=s+c*.186;e(12745030,[d,2.37,r-.48],[d,3.632,r-.242],.046),e(10376247,[d,3.632,r-.242],[d,2.21,r+.311],.044),e(2304814,[d,3.632,r-.242],[d,3.917,r+2.81],.012),e(2304814,[d,3.632,r-.242],[d,2.479,r-.912],.016);let h=(f,p)=>[d,2.284+f*.18+p*.123,r+.318+f*.277-p*.077];for(let f of St)e(12745030,h(0,f),h(9,f),.033);for(let f=0;f<9;f++){let p=f%2?1:-1;e(10376247,h(f,p),h(f+1,-p),.024,.024,5),c===1&&e(10376247,h(f,p),[s-.186,...h(f,p).slice(1)],.025)}e(2304814,[d,3.903,r+2.812],[s+c*.057,1.56,r+2.812],.01)}n(10376247,s,3.933,r+2.811,.446,.226,.209);for(let c of St){let d=s+c*.227,h=s+c*.268;e(3753290,[d,3.921,r+2.811],[h,3.921,r+2.811],.116,.116,16),e(14194738,[h,3.921,r+2.811],[h+c*.017,3.921,r+2.811],.053,.053,12)}i.box(16749637,s,4.083,r+2.811,.073,.085,.079),n(3753290,s,1.558,r+2.812,.194,.207,.146),e(14194738,[s,1.448,r+2.812],[s,1.299,r+2.812],.049,.033)}function w_({box:n,rod:e},t,i,s){for(let a of St){for(let o of St)e(2699830,[t+.105*a,2.985,i+.147*o],[t+.045*a,s,i+.072*o],.007,.007,5);e(3753290,[t-.052,s,i+a*.063],[t+.052,s,i+a*.063],.058,.058,12),n(14194738,t+a*.063,s-.012,i,.027,.147,.253);for(let o of St)e(2304814,[t+a*.074,s,i+o*.065],[t+a*.086,s,i+o*.065],.022)}n(3753290,t,s-.102,i,.142,.048,.166),e(10003618,[t,s-.122,i],[t,s-.179,i],.029);let r=[t,s-.169,i];for(let a=0;a<=12;a++){let o=Math.PI*(.38+a*.146),l=[t,s-.254+.069*Math.sin(o),i+.069*Math.cos(o)];e(3753290,r,l,.023,a>10?.009:.024),r=l}}function Cg(n,e){let{box:t,rod:i,shade:s,face:r,lamps:a}=n,o=13855279,l=15967048,c=9977123;for(let h of St){let f=h*1.465;s(e,f,.87,.276,.89),t(3753290,e,.415,f,1.198,.133,.194),t(o,e,.496,f,1.127,.088,.21);for(let m of St){let v=e+m*.439,x=e+m*.148,u=m*Math.atan(.291/2.313);for(let y of St){let w=v+y*.087;i(2304814,[w,.378,f-.113],[w,.378,f+.113],.076,.076,12),i(10003618,[w,.378,f+h*.112],[w,.378,f+h*.124],.038)}let g=(v+x)/2;t(o,g,1.685,f,.125,2.334,.139,0,0,u);for(let y of St)t(y===h?l:c,g,1.685,f+y*.079,.166,2.334,.026,0,0,u);t(c,v,.567,f,.222,.095,.219),i(o,[v,.657,f],[e-m*.26,1.876,f],.026,.026,5),i(l,[e+m*.26,1.876,f],[e-m*.148,2.823,f],.023,.023,5),i(o,[e+m*.202,2.344,f],[x,2.84,f-h*.421],.047,.047,6)}t(c,e,1.883,f,.69,.105,.163),t(3753290,e,2.813,f,.646,.089,.307),t(o,e,2.892,f,.501,.119,.336);let p=e+h*.185;t(c,p,2.902,0,.124,.066,3.633),t(o,p,3.176,0,.115,.079,3.633),t(l,p,3.222,0,.138,.025,3.664);for(let m=0;m<16;m++){let v=-1.792+m*.224,x=m%2?3.157:2.921,u=m%2?2.921:3.157;i(o,[p,x,v],[p,u,v+.224],.029,.029,5),m%4===0&&t(c,p,3.04,v,.083,.253,.04)}t(3753290,e+h*.281,2.871,0,.193,.037,3.635);for(let m=-5;m<=5;m++)t(l,e+h*.374,2.983,m*.353,.016,.219,.016);for(let m of[2.987,3.088])t(l,e+h*.374,m,0,.016,.018,3.552);t(o,e,3.035,h*1.794,.511,.339,.054),t(c,e,3.035,h*1.827,.397,.224,.016);for(let m=-1;m<=1;m++){let v=h*1.839,x=e+m*.114;r(16368981,[x-.078,2.947,v],[x-.016,2.947,v],[x+.081,3.122,v],[x+.019,3.122,v])}a.box(16768409,e,2.845,h*1.753,.124,.044,.079)}for(let h of St)for(let f of St)t(c,e+f*.439,.5,h*1.465+h*.15,.16,.11,.09),i(3753290,[e+f*.439,.5,h*1.465+h*.195],[e+f*.439,.5,h*1.465+h*.24],.04,.04,8);i(3753290,[e+.56,.8,-1.57],[e+.56,.8,-1.36],.13,.13,12),i(2304814,[e+.56,.8,-1.55],[e+.56,.8,-1.38],.1,.1,12);for(let h of[-1.58,-1.35])i(l,[e+.56,.8,h],[e+.56,.8,h+.01],.15,.15,12);t(c,e+.5,.72,-1.465,.06,.3,.06),i(10003618,[e-.185,3.23,1.5],[e-.185,3.56,1.5],.01,.007,5),t(10003618,e-.185,3.54,1.5,.12,.008,.008),t(10003618,e-.185,3.54,1.5,.008,.008,.12);for(let h=-6;h<=6;h++)t(2304814,e+.1,2.84,h*.26,.012,.05,.02),h<6&&i(2304814,[e+.1,2.82,h*.26],[e+.1,2.82,h*.26+.26],.006,.006,4);let d=e+.352;t(o,d,2.557,-1.09,.343,.146,.421),t(2377045,d,2.721,-1.09,.319,.196,.402);for(let h of St)for(let f of St)t(l,d+h*.156,2.72,-1.09+f*.197,.028,.21,.028);t(15523782,d,2.831,-1.09,.397,.052,.469);for(let h of St)t(10003618,e+h*.076,1.715,-1.595,.024,2.61,.024);for(let h=0;h<20;h++)t(10003618,e,.51+h*.13,-1.595,.166,.012,.018);for(let[h,f]of[[.79,1.686],[-.33,2.185]]){t(3753290,e,3.266,h,.562,.092,.481),t(o,e,3.376,h-.098,.419,.149,.205),i(3753290,[e-.182,3.381,h+.118],[e+.182,3.381,h+.118],.084,.084,12);for(let p=-5;p<=5;p++){let m=e+p*.031;i(10003618,[m-.011,3.381,h+.118],[m+.011,3.381,h+.118],.088,.088,12)}for(let p=-2;p<=2;p++)t(c,e+p*.067,3.455,h-.098,.038,.014,.126);for(let p of St)t(c,e+p*.203,3.379,h+.118,.046,.19,.183);w_(n,e,h,f)}}function Pl({box:n,rod:e,shade:t,lamps:i,strip:s},r,a,o){let l=.48*o+.114;t(r,a,l*.78,.615,.9),n(10395024,r,.285,a,l,.09,.748),n(3753290,r,.355,a,l-.048,.052,.595);for(let d=0;d<o;d++){let h=r+(d-(o-1)/2)*.48;n(5795954,h,.68,a,.465,.61,.55),n(11647668,h,.995,a,.484,.046,.582);for(let f of St)n(10990507,h+f*.11,.674,a+.283,.207,.558,.022),n(3753290,h+f*.027,.655,a+.305,.014,.111,.02),n(8688526,h+f*.207,.625,a-.295,.031,.475,.054);for(let f=0;f<7;f++)n(3754829,h-.11,.46+f*.034,a+.295,.158,.017,.009),n(9411993,h-.11,.47+f*.034,a+.305,.172,.016,.04,.27);n(3753290,h+.098,.812,a+.3,.162,.086,.019),i.box(9295267,h+.062,.814,a+.314,.024,.025,.012),n(14194738,h+.124,.814,a+.314,.046,.024,.012),e(6649715,[h,1.017,a],[h,1.041,a],.203,.198,20),e(1846063,[h,1.04,a],[h,1.043,a],.179,.179,20);for(let f=0;f<6;f++){let p=f*Math.PI/3;n(5860203,h+.103*Math.sin(p),1.05,a+.103*Math.cos(p),.062,.011,.131,0,p+.23)}e(10003618,[h,1.041,a],[h,1.069,a],.052,.037,10);for(let f=-4;f<=4;f++){let p=f*.039;n(9083030,h+p,1.076,a,.008,.009,2*Math.sqrt(.184**2-p*p))}for(let f of St)n(3753290,h,1.073,a+f*.061,.358,.011,.013);s(12822358,h,.331,a+.333,.431,.025)}for(let d of St){let h=r+d*(l/2-.048);e(14194738,[h,.327,a+.328],[h,.601,a+.328],.036,.033),e(3753290,[h,.491,a+.328],[h,.548,a+.328],.037)}let c=l/2-.07;for(let[d,h]of[[.47,11187376],[.58,9412774]]){e(h,[r-c,d,a-.338],[r+c,d,a-.338],.028,.028,8);for(let f=0;f<=o;f++){let p=r+(f-o/2)*.48*(c/(o*.24));e(3753290,[p-.008,d,a-.338],[p+.008,d,a-.338],.038,.038,8)}e(11026474,[r+c-.06,d+.03,a-.338],[r+c-.06,d+.05,a-.338],.03,.03,8)}}function Ig({box:n,rod:e,shade:t,lamps:i},s,r){let c=(d,h,f)=>[s+Math.cos(d*Math.PI/8)*h,f,r+Math.sin(d*Math.PI/8)*h];t(s,r,1.367,1.24,.86,.24),e(9210494,[s,.23,r],[s,.31,r],.895,.875,28),e(5861489,[s,.31,r],[s,1.559,r],.095,.095,12);for(let d=0;d<16;d++){let h=c(d,.781,1.848);if(e(5861489,h,c(d+1,.781,1.848),.053,.053,5),e(10003618,h,c(d,.781,2.044),.014,.014,5),e(14194738,c(d,.781,2.044),c(d+1,.781,2.044),.015,.015,5),d%2)continue;let f=c(d,.619,.307),p=c(d,.518,1.849);e(5861489,f,p,.058,.045,6),e(3753290,f,c(d,.619,.396),.097,.097,6),e(10003618,f,c(d+2,.518,1.849),.019,.019,5),e(5861489,p,c(d+2,.619,.307),.017,.017,5),e(5861489,p,h,.043,.043,6)}for(let[d,h,f,p,m]of[[1.405,.466,.119,.661,12174784],[1.871,.836,.661,.661,12174784],[2.707,.036,.704,.704,4356219],[2.743,.206,.704,.094,7704716],[2.949,.069,.094,.094,5861489],[3.018,.029,.142,.123,10003618],[2.293,.161,.664,.664,4356219],[2.48,.036,.664,.664,4356219]])e(m,[s,d,r],[s,d+h,r],f,p,32);for(let d=0;d<16;d++)e(10003618,c(d,.683,2.75),c(d,.111,2.951),.014,.014,5);for(let d of St)n(5861489,s+d*.083,1.175,r+.839,.018,1.757,.024);for(let d=0;d<14;d++)n(10003618,s,.367+d*.123,r+.843,.183,.016,.017);i.box(16741170,s,3.084,r,.051,.077,.051)}function Hi({box:n,rod:e,shade:t,lamps:i,glow:s},r,a,o=1){let l=a+o*.38;t(r,a,.181,.177,.74),e(8947320,[r,.235,a],[r,.393,a],.087,.073),e(6781307,[r,.39,a],[r,1.892,a],.031,.02),e(10003618,[r,1.845,a],[r,1.994,l],.018),e(10003618,[r,1.6,a],[r,1.93,a+o*.2],.009,.009,4),n(8227464,r,.72,a-o*.045,.07,.13,.04),n(3753290,r,.33,a,.2,.016,.2),n(3753290,r,1.994,l,.226,.059,.285,-o*.168),i.box(16768920,r,1.961,l,.189,.023,.244,-o*.168),s(r,l+o*.243,.818,.742,.26,.247)}function kg({face:n,box:e,rod:t,lamps:i,shade:s}){let p=[-1,1],m=[[-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],[-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],[.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],[1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],[2.035,.014,-.285,.218]],v=[[.48,.48,1,6959145],[.54,.72,.85,8467498],[.66,.89,.63,9911857],[.805,.967,.42,11553846],[.884,.989,.31,2503479],[.934,1,.25,5399145],[1.095,1,.12,6386041],[1.242,1,0,2503479],[1.286,1.015,0,10069410]],x=m.map(([R,M,C,D])=>v.map(([L,O,B])=>[R+C*B,L+D*(1-B),M*O])),u=([R,M,C])=>[R,M,-C],g=(R,M,C)=>R.map((D,L)=>D+(M[L]-D)*C);for(let R of p){let M=R===1?x:x.map(L=>L.map(u)),C=(L,O,B,U,V)=>R===1?n(L,O,B,U,V):n(L,B,O,V,U);for(let L=1;L<M.length;L++){let O=M[L-1],B=M[L];for(let H=1;H<v.length;H++){let se=function(pe,Ce,J,Z,X,ue=.002){function fe(Re,ye){let Te=g(g(O[H-1],B[H-1],Re),g(O[H],B[H],Re),ye);return Te[2]+=R*ue,Te}C(pe,fe(Ce,J),fe(Ce+Z,J),fe(Ce+Z,J+X),fe(Ce,J+X))},ge=v[H-1][3];if(C(ge+L%3*131586,O[H-1],B[H-1],B[H],O[H]),!(H<3||H===5||H===8)&&(se(4341048,0,0,.018,1),se(H<5?7484201:4412508,0,0,1,.045),(L+3*H+R)%7===0&&L<11&&(se(4538172,.13,.1,.72,.78,.005),se(H<5?12279876:9016466,.15,.14,.68,.7,.008),se(10858412,.15,.81,.68,.035,.01)),H===7&&L<12)){let pe=.13+L*7%11*.058;se(8671549,pe,.35,.04,.65,.005),se(9921611,pe+.05,.71,.028,.29,.005),se(2503479,.29,.67,.31,.18,.009)}}let U=O.at(-1),V=B.at(-1);t(2503479,U,V,.022,.022,6),(L%2||L>8)&&t(10858412,U,[U[0],U[1]+.139,U[2]],.009,.009,5);for(let H of[.075,.14])t(H>.1?14211530:10858412,[U[0],U[1]+H,U[2]],[V[0],V[1]+H,V[2]],.007,.007,5);R===1&&(n(6911607,u(U),U,V,u(V)),n(2503479,O[0],u(O[0]),u(B[0]),B[0]))}let D=R===1?M.at(-1):M[0];for(let L=1;L<D.length;L++)n(v[L-1][3],D[L-1],u(D[L-1]),u(D[L]),D[L])}let y=11570506;t(10858412,[-1.6,.625,0],[-1.8,.615,0],.022,.022,6),t(y,[-1.79,.615,0],[-1.87,.612,0],.04,.022,8);for(let R=0;R<4;R++){let M=R*Math.PI/2+.4;e(y,-1.825,.614+.075*Math.cos(M),.075*Math.sin(M),.014,.13,.06,M,.5)}e(2503479,-1.935,.66,0,.13,.33,.026),t(5399145,[-1.905,.5,0],[-1.905,.86,0],.018,.018,6);for(let R of p){e(10858412,-1.5,.56,R*.2,.12,.03,.016);for(let M=0;M<5;M++)e(14211530,1.83-.012*M,.86+M*.05,R*(.215+.012*M),.03,.012,.008,0,R*.55);t(2503479,[1.66,1.13,R*.36],[1.66,1.13,R*.4],.045,.045,8),e(1778471,1.655,1.04,R*.385,.03,.16,.02,0,R*.5),e(1778471,1.655,.97,R*.38,.11,.03,.02,0,R*.5)}e(14211530,.32,1.475,0,1.22,.38,.802),e(5399145,.32,1.325,0,1.24,.078,.817),e(2503479,.39,1.665,0,1.24,.048,.974),e(14211530,.39,1.7,0,1.25,.041,.982);function w(R,M,C,D){return[[M,R,-C+.119],[M,R,C-.119],[M-.119,R,C],[D+.071,R,C],[D,R,C-.071],[D,R,-C+.071],[D+.071,R,-C],[M-.119,R,-C]]}let _=w(1.718,.884,.361,-.026),S=w(1.803,.884,.361,-.026),A=w(1.974,.956,.397,-.048),I=w(1.974,1.017,.449,-.094),b=w(2.014,1.017,.449,-.094),E=w(2.029,1.008,.44,-.085),P=[4,1,5,1,4,1,5,1];for(let R=0;R<8;R++){let M=(R+1)%8;for(let[D,L,O]of[[_,S,14211530],[A,I,2503479],[I,b,14211530],[b,E,10858412]])n(O,D[R],L[R],L[M],D[M]);n(7832705,[.45,2.029,0],E[M],E[R]),t(14211530,E[R],E[M],.011,.011,5);let C=(D,L)=>g(g(S[R],S[M],D),g(A[R],A[M],D),L);for(let D=0;D<P[R];D++){let L=(O,B)=>C((D+O)/P[R],B);if(n([2638672,3166300,2178377][(R+D)%3],L(0,0),L(0,1),L(1,1),L(1,0)),t(14211530,L(0,0),L(0,1),.011,.011,5),t(2503479,L(.083,0),L(.083,1),.005,.005,4),R===0){let O=(B,U)=>{let V=L(B,U);return V[0]+=.006,V};t(2503479,O(.3,.98),O(.62,.42),.005,.005,4),t(2503479,O(.43,.12),O(.78,.7),.006,.006,4)}}t(5399145,S[R],S[M],.012,.012,5),t(2503479,A[R],A[M],.014,.014,5)}e(5266521,.171,2.033,0,.425,.006,.176);for(let R=0;R<6;R++)e(9145726,.012+R*.048,2.038,0,.012,.005,.16);e(2503479,.654,2.046,0,.308,.036,.256),e(11646377,.654,2.07,0,.294,.021,.239);for(let R of p){e(5399145,.654+R*.112,2.087,.114,.047,.016,.033),e(10858412,.654+R*.038,2.095,-.065,.013,.032,.016);let M=R>0?.106:.236,C=R*.35;t(5399145,[M,2.029,C],[M,2.066,C],.034,.027),t(14211530,[M,2.066,C],[M-.025,2.323+R*.058,C],.009,.003,5),t(2503479,[M,2.04,C],[.364,2.04,R*.154],.007,.007,5),t(10858412,[.364,2.04,R*.154],[.364,2.235,0],.01,.01,5);let D=R>0?.58:.73;t(2503479,[D,2.027,R*.266],[D,2.09,R*.266],.052,.049,10),t(14211530,[D,2.086,R*.266],[D,2.11,R*.266],.073,.048,10);for(let L of[.1,.53,.886])t(10858412,[L,1.72,R*.479],[L,1.854,R*.479],.008,.008,5);t(10858412,[.1,1.854,R*.479],[.886,1.854,R*.479],.009,.009,5),e(5399145,.326,2.05,R*.302,.131,.04,.112);for(let L=-2;L<=2;L++)e(10858412,.326+L*.023,2.077,R*.302,.013,.016,.105);e(5399145,-.094,1.478,R*.407,.186,.292,.019),e(10858412,-.094,1.477,R*.42,.152,.26,.014),e(2111301,-.094,1.532,R*.43,.101,.089,.01),e(15181109,-.04,1.444,R*.438,.044,.012,.019),i.box(16763526,-.092,1.613,R*.438,.083,.025,.038);for(let L of[.21,.43,.65])t(10858412,[L,1.51,R*.4],[L,1.51,R*.42],.07,.07,10),t(2111301,[L,1.51,R*.418],[L,1.51,R*.43],.052,.052,10);e(15181109,-.414,1.599,R*.257,.21,.62,.205);for(let L=0;L<5;L++)e(5399145,-.414,1.695+L*.035,R*.363,.168,.017,.012);t(2503479,[-.414,1.903,R*.257],[-.443,2.042,R*.257],.079,.072,10);for(let L of[-1.64,-.83,.74,1.38]){let O=L>1?1.366:1.29,B=R*(L>1?.324:.462);e(5399145,L,O,B,.198,.032,.125);for(let U of[-.054,.054])t(2503479,[L+U,O,B],[L+U,O+.088,B],.031),t(5399145,[L+U,O+.083,B],[L+U,O+.101,B],.044)}}t(10858412,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);for(let R of p)t(10858412,[-.137,1.721,R*.081],[-.092,2.06,R*.081],.01,.01,5);for(let R=0;R<5;R++){let M=-.129+R*.009,C=1.78+R*.064;t(5399145,[M,C,-.081],[M,C,.081],.008,.008,5)}e(2503479,1.34,1.367,0,.38,.082,.367,0,0,.133);for(let R of p){let M=R*.103;t(5399145,[1.336,1.38,M],[1.336,1.444,M],.088,.088,10);for(let C=0;C<4;C++){let D=1.444+C*.018;t(9929829,[1.336,D,M],[1.336,D+.015,M],.071,.071,10)}t(15181109,[1.336,1.513,M],[1.336,1.531,M],.087,.087,12),t(5399145,[1.336,1.531,M],[1.336,1.549,M],.033)}e(2503479,-1.467,1.307,0,.625,.06,.686),e(10858412,-1.467,1.349,0,.596,.04,.647);for(let R=-3;R<=3;R++)e(5399145,-1.467+R*.073,1.375,0,.027,.022,.598);for(let R of p)e(5399145,-.891,1.373,R*.211,.27,.167,.048),t(15181109,[-.891,1.462,R*.144],[-.891,1.462,R*.185],.161,.161,16);t(2503479,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);for(let R=-4;R<=4;R++)t(7695189,[-.891,1.462,R*.03-.01],[-.891,1.462,R*.03+.01],.121,.121,12);t(10858412,[.364,2.029,0],[.364,2.318,0],.024,.016),t(5399145,[.364,2.029,0],[.364,2.087,0],.05,.039),t(14211530,[.364,2.318,-.178],[.364,2.318,.178],.023),i.box(16755781,.364,2.367,0,.044,.061,.044);for(let R of p){let M=R>0?-1.54:-1.18,C=R*.93,D=.65;s(M+.975,C,1.36,.272,.48),e(5399145,M+.975,.752,C,2.03,.048,.289),e(15181109,M+.975,.794,C+R*.144,2.03,.062,.017);for(let L=0;L<4;L++){let O=M+D*L;for(let U of p){let V=C+U*.132;e(2503479,O,.264,V,.099,.048,.093),t(10858412,[O,.265,V],[O,U===R?1.131:.804,V],.015,.015,6)}let B=C+R*.132;if(L<3)for(let U of[.298,.727])t(10858412,[O,U,B],[O+D,1.025-U,B],.01,.01,5)}for(let L of[.96,1.113])t(15181109,[M,L,C+R*.132],[M+1.95,L,C+R*.132],.013,.013,6);for(let L of[-.078,.078])t(10858412,[M-.24,.25,C+L],[M,.82,C+L],.013);for(let L=1;L<=5;L++)t(10858412,[M-.24+L*.04,.25+L*.095,C-.078],[M-.24+L*.04,.25+L*.095,C+.078],.011);e(12210478,M+.35,.862,C,.23,.17,.162),e(2503479,M+.35,.914,C,.234,.018,.168)}}var qs=2*Math.PI,Lt=[-1,1],ra=6648140,Fn=4871737,Pn=3884333,__=11774600,M_=11050096,ht=3160896,Yt=6648694,rn=10003618,Xt=3753290,co=12104609,Dl=9407357,S_=15198434,E_=14080726,ho=1054492,ou=2106664,Og=11844794,T_=1782592,wh=15637286,Fg=11680298,fo=5792831,Th=7108440,_h=n=>new $(...n),Mh=n=>(n=Math.min(1,Math.max(0,n)),n*n*(3-2*n));function lu(n,e,t,[i,s,r]){let a=Math.cos(t),o=Math.sin(t);return[n+a*i+o*r,.24+s,e+a*r-o*i]}var au=[ra,4674362,9932648,3028523],Nl=.04;function yr(n,e,t){let i=Math.imul(n|0,668265261)^Math.imul(e|0,374761393)^Math.imul(t|0,2654435761);return i=Math.imul(i^i>>>15,2246822507),i=Math.imul(i^i>>>13,3266489909),((i^i>>>16)>>>0)/4294967296}function Pg(n,e,t){let i=Math.floor(e),s=Math.floor(t),r=e-i,a=t-s,o=yr(n,i,s),l=yr(n,i+1,s);return(o+(l-o)*r)*(1-a)+(yr(n,i,s+1)*(1-r)+yr(n,i+1,s+1)*r)*a}function Sh(n,e,t){let i=Pg(n,e/4.2,t/4.2)+.14*(yr(n+5,e,t)-.5),s=Pg(n+11,e/3.3,t/3.3)+.14*(yr(n+9,e,t)-.5);return i>.62?1:s>.68?2:i<.29?3:0}var Ol=(n,e)=>Math.round(37*n+91*e)*16;function Ll(n,e,t,i,s,r,a){let o=(g,y)=>g[0]*y[0]+g[1]*y[1]+g[2]*y[2],l=Math.max(1,Math.round(r/Nl)),c=Math.max(1,Math.round(a/Nl)),d=Math.round(o(t,i)/Nl),h=Math.round(o(t,s)/Nl),f=(g,y)=>t.map((w,_)=>w+i[_]*r*g/l+s[_]*a*y/c),p=r>=a,m=p?c:l,v=p?l:c,x=(g,y)=>p?Sh(e,d+g,h+y):Sh(e,d+y,h+g),u=new Map;for(let g=0;g<=m;g++){let y=new Map;for(let w=1,_=0,S=g<m?x(0,g):-1;g<m&&w<=v;w++){let A=w<v?x(w,g):-1;if(A===S)continue;let I=(_*256+w)*4+S;y.set(I,u.has(I)?u.get(I):g),_=w,S=A}for(let[w,_]of u){if(y.has(w))continue;let S=w>>10,A=w>>2&255;p?n(au[w&3],f(S,_),f(A,_),f(A,g),f(S,g)):n(au[w&3],f(_,S),f(g,S),f(g,A),f(_,A))}u=y}}function pi(n,e,t,i,s,r,a,o,l=""){let c=t-r/2,d=t+r/2,h=i-a/2,f=i+a/2,p=s-o/2,m=s+o/2;l.includes("E")||Ll(n,e+1,[d,h,m],[0,0,-1],[0,1,0],o,a),l.includes("W")||Ll(n,e+2,[c,h,p],[0,0,1],[0,1,0],o,a),l.includes("N")||Ll(n,e+3,[c,h,m],[1,0,0],[0,1,0],r,a),l.includes("S")||Ll(n,e+4,[d,h,p],[-1,0,0],[0,1,0],r,a),l.includes("T")||Ll(n,e+5,[c,f,m],[1,0,0],[0,0,-1],r,o)}function A_(n,e,t,i,s,r,a,o,l=10){let c=Math.max(1,Math.round((r-s)/Nl));for(let d=0;d<l;d++){let h=qs*d/l,f=qs*(d+1)/l,p=(h+f)/2,m=[t+a*Math.sin(h),i+a*Math.cos(h)],v=[t+a*Math.sin(f),i+a*Math.cos(f)],x=Math.sin(p)*o[0]+Math.cos(p)*o[1]>.55*Math.hypot(...o);for(let u=1,g=0,y=Sh(e,d,0);u<=c;u++){let w=u<c&&!x?Sh(e,d,u):u<c?y:-1;if(w===y)continue;let _=s+(r-s)*g/c,S=s+(r-s)*u/c;n(x?Fn:au[y],[m[0],_,m[1]],[v[0],_,v[1]],[v[0],S,v[1]],[m[0],S,m[1]]),g=u,y=w}}}function yh(n,e,[t,i,s,r],a){let o=(d,h)=>t.map((f,p)=>(t[p]+(i[p]-t[p])*d)*(1-h)+(r[p]+(s[p]-r[p])*d)*h),l=(d,h,f,p,m)=>n(d,o(h,p),o(f,p),o(f,m),o(h,m)),c=0;for(let[d,h,f,p]of a)l(e,c,d,0,1),l(e,d,h,0,f),l(T_,d,h,f,p),l(e,d,h,p,1),c=h;l(e,c,1,0,1)}function Ug(n,e,{nose:t,half:i,length:s,floor:r,chin:a,arch:o,sill:l,roof:c,rake:d,grille:h}){let f=t-.014,p=t-s,m=c-.018,v=.014;pi(n.face,e,0,(r+l)/2,(f+p)/2,2*i,l-r,f-p,"ST"),pi(n.face,e,0,(a+r)/2,(f+o)/2,2*i,r-a,f-o,"ST");let x=[i,l,f],u=[i,l,p],g=[-i,l,p],y=[-i,l,f],w=[i-v,m,f-d],_=[i-v,m,p],S=[-i+v,m,p],A=[-i+v,m,f-d];yh(n.face,ra,[y,x,w,A],[[.05,.485,.14,.9],[.515,.95,.14,.9]]),yh(n.face,ra,[x,u,_,w],[[.1,.52,.14,.88],[.63,.87,.22,.88]]),yh(n.face,ra,[g,y,A,S],[[.13,.37,.22,.88],[.48,.9,.14,.88]]),yh(n.face,ra,[u,g,S,_],[]);let I=f-d+.016-p;pi(n.face,e+7,0,c-.009,p+I/2,2*(i-v)+.014,.018,I),n.rod(Fn,[i*.42,c,p+I*.45],[i*.42,c+.007,p+I*.45],.048,.048,10),n.box(Pn,i*.42,c+.01,p+I*.45,.05,.006,.012);for(let b of Lt)n.box(wh,b*i*.62,c+.005,f-d,.022,.01,.012);n.rod(rn,[-i+.03,c,p+.03],[-i+.03,c+.27,p+.03],.004,.002,4),n.box(ht,0,a-.012,t-.014,2*i+.012,.058,.03),n.box(14210240,0,a-.012,t+.002,.07,.022,.003);for(let b of Lt){n.box(ht,b*i*.74,a+.047,f+.002,.074,.05,.006),n.box(14013117,b*i*.78,a+.047,f+.005,.04,.032,.006),n.box(wh,b*i*.6,a+.047,f+.005,.014,.024,.006),n.box(Yt,b*i*.4,a-.014,t+.005,.018,.03,.012);for(let E of[p+.05,p+s*.66])n.box(Pn,b*(i+.001),(r+l)/2,E,.003,l-r-.012,.004);n.box(Yt,b*(i+.003),l-.028,p+.085,.004,.008,.03);for(let E of[a-.075,a-.03])n.box(ht,b*(i-.02),E,o+.07,.03,.008,.09);n.box(ht,b*(i+.022),l+.07,f-d-.02,.05,.006,.006),n.box(ou,b*(i+.046),l+.06,f-d-.02,.008,.07,.032)}if(h){n.box(ht,0,(r+l)/2-.004,f+.002,i*1.1,l-r-.05,.006);for(let b=0;b<5;b++)n.box(Yt,0,r+.04+b*.022,f+.006,i*1.02,.006,.004)}else{n.box(ht,0,l-.05,f+.002,i*.8,.05,.005);for(let b=0;b<3;b++)n.box(Fn,0,l-.066+b*.016,f+.005,i*.74,.006,.004)}}function Eh(n,e,t){for(let i of Lt)n.box(ou,i*(t-.036),.105,e,.07,.13,.006)}function cu(n,e,t){for(let i of e)for(let s of Lt)n.box(ht,s*(t-.05),.165,i,.1,.04,.05),n.rod(Fn,[s*t,.1,i],[s*t,.25,i],.021,.021,6),n.rod(Og,[s*t,.018,i],[s*t,.1,i],.011,.011,4),n.rod(ht,[s*t,.002,i],[s*t,.02,i],.045,.038,6)}function Bg(n,e,t=-.845){n.shade(0,(.845+t)/2,.39,(.845-t)*.75,.84);for(let r of[.845-.36,.845-.64,-.845+.58,-.845+.3])Ss(n,r,.231+.001,.1,.072,Fn),n.rod(ht,[-.15,.1,r],[.15,.1,r],.03,.03,6);n.box(ht,0,.15,(.845-.1+t)/2,.26,.09,.845-.1-t),pi(n.face,e+20,0,.218,(t+.3)/2,2*.231,.03,.3-t,"N"),Ug(n,e,{nose:.845,half:.23,length:.34,floor:.215,chin:.14,arch:.6,sill:.36,roof:.505,rake:.05}),pi(n.face,e+30,0,.352,.4,.44,.237,.18,"NS"),n.box(ht,0,.472,.415,.24,.006,.11);for(let r=-2;r<=2;r++)n.box(Fn,0,.477,.415+r*.02,.23,.005,.008);n.rod(5065279,[-.19,.492,.335],[.03,.492,.335],.021,.021,8),n.rod(ht,[.03,.492,.335],[.075,.55,.335],.011,.011,6);for(let r of[.14,.19])n.rod(Fn,[r,.47,.345],[r,.515,.345],.021,.021,8),n.rod(ht,[r,.515,.345],[r,.522,.345],.025,.025,8);for(let r of Lt){for(let a=0;a<4;a++)n.box(Pn,r*.2215,.31+a*.03,.4,.004,.012,.12);n.box(Fg,r*.19,.17,t-.001,.04,.026,.006),n.box(wh,r*.145,.17,t-.001,.022,.026,.006)}Eh(n,.094,.231),Eh(n,-.845+.3-.112,.231),n.rod(5858122,[-.183,.125,-.15],[-.183,.125,.02],.05,.05,10);for(let r of[-.11,-.02])n.rod(Pn,[-.183,.125,r],[-.183,.125,r+.012],.052,.052,10);return pi(n.face,e+40,.183,.14,-.07,.092,.11,.16,"WT"),n.box(Pn,.2305,.14,-.07,.003,.09,.004),n.box(ht,0,.17,t+.008,.44,.05,.016),n.box(ht,0,.1,t+.016,.42,.02,.02),t}function zg(n,e){n.shade(0,0,.34,.72*1.5,.84);for(let r of[.5,-.22,-.44])Ss(n,r,.2+.001,.088,.062,Fn),n.rod(ht,[-.13,.088,r],[.13,.088,r],.026,.026,6);n.box(ht,0,.14,-.05,.22,.08,1.3),pi(n.face,e+20,0,.2,-.16,2*.2,.026,1.12,"N"),Ug(n,e,{nose:.72,half:.2,length:.3,floor:.19,chin:.11,arch:.6,sill:.33,roof:.47,rake:.028,grille:!0}),n.rod(5065279,[.15,.213,.39],[.15,.43,.39],.018,.018,8),n.rod(ht,[.15,.43,.39],[.15,.52,.39],.009,.009,6),n.rod(Fn,[-.14,.213,.39],[-.14,.33,.39],.022,.022,8),Eh(n,.5-.1,.2),Eh(n,-.44-.1,.2),n.rod(5858122,[-.155,.115,.06],[-.155,.115,.3],.046,.046,10);for(let r of[.1,.25])n.rod(Pn,[-.155,.115,r],[-.155,.115,r+.012],.048,.048,10);pi(n.face,e+40,.155,.125,.19,.086,.1,.2,"WT");for(let r of Lt)n.box(Fg,r*.16,.15,-.72-.001,.036,.024,.006),n.box(wh,r*.12,.15,-.72-.001,.02,.024,.006);return n.box(ht,0,.15,-.72+.008,.38,.046,.016),-.72}function R_(n,e){let t=n(),i=.069,s=1.08,r=.262,a=[-(.035+i),-(.043+3*i)];a.forEach((c,d)=>{for(let h of Lt){let f=h*(i+.004);A_(t.face,900+31*d+7*h,f,c,.02-r,s-r,i,[-h,d?1:-1]);for(let p of[.012,.27,.53,.79,1.06])t.rod(Pn,[f,p-r,c],[f,p-r+.018,c],i+.006,i+.006,10);t.rod(__,[f,s-r-.002,c],[f,s-r+.008,c],i*.88,i*.82,10)}});let o=(a[0]+a[1])/2,l=a[0]-a[1]+2*i+.016;for(let c of[-.13,.3,.66]){for(let d of Lt)t.box(Fn,d*(2*i+.015),c,o,.012,.04,l);for(let d of[o-l/2,o+l/2])t.box(Fn,0,c,d,4*i+.042,.04,.012)}for(let c of Lt)t.box(ht,c*.1,.26,-.018,.03,.92,.03),t.box(ht,c*.167,0,-.012,.026,.06,.05),t.rod(ht,[c*.167,-.05,.24],[c*.167,.13,.1],.015,.015,6),t.rod(Og,[c*.167,.13,.1],[c*.167,.3,-.03],.009,.009,6),t.box(ht,c*.167,.3,-.03,.03,.04,.03);return t.box(ht,0,.007-r,o,4*i+.05,.012,l+.01),t.mesh("Launch canisters",e)}function C_(n,e){let t=n(),i=.47,s=.52,r=.38,a=9214072,o=Math.sin(r),l=Math.cos(r),c=[.3,.14],d=(h,f,p)=>[h,c[0]+f*l+p*o,c[1]-f*o+p*l];t.rod(ht,[0,0,0],[0,.022,0],.18,.18,16),pi(t.face,700,0,.15,-.01,.4,.256,.34),t.box(fo,0,.14,-.182,.12,.2,.004),t.box(Yt,.045,.14,-.186,.006,.03,.004);for(let h=0;h<4;h++)t.box(Pn,-.202,.1+h*.03,-.02,.004,.012,.16);t.box(Th,.215,.16,-.04,.03,.12,.14),t.rod(ho,[.231,.16,-.04],[.232,.16,-.04],.04,.04,10),t.box(Fn,...d(0,s/2,0),i,s,.05,-r),t.box(a,...d(0,s/2,.027),i-.04,s-.04,.006,-r);for(let h=-1;h<=1;h++)t.box(7569503,...d(h*(i-.04)/4,s/2,.031),.004,s-.045,.003,-r),t.box(7569503,...d(0,s/2+h*(s-.04)/4,.031),i-.045,.004,.003,-r);for(let h of Lt)t.box(Pn,...d(h*(i/2-.01),s/2,.03),.02,s,.012,-r),t.box(Pn,...d(0,s/2+h*(s/2-.01),.03),i,.02,.012,-r),t.box(a,...d(h*.15,-.03,.03),.1,.06,.03,-r),t.box(Pn,...d(h*.12,s/2,-.03),.02,s*.94,.012,-r),t.rod(ht,[h*.14,.28,-.16],d(h*.14,s*.74,-.03),.011);for(let h of[.12,.4])t.box(Pn,...d(0,h,-.03),i*.94,.02,.012,-r);return t.box(ra,...d(0,.25,-.05),.2,.16,.05,-r),t.box(a,...d(0,s+.03,.005),i*.82,.04,.03,-r),t.rod(ht,[0,.286,.16],[0,.33,.35],.009),t.box(Fn,0,.335,.365,.06,.045,.045,.5),t.mesh("Engagement radar",e)}function I_(n,e){let t=n(),i=.44,s=.62,r=.2,a=-.1,o=Math.sin(a),l=Math.cos(a),c=r+s/2,d=(h,f,p)=>[h,c+f*l-p*o,.03+f*o+p*l];t.rod(Yt,[0,0,0],[0,.05,0],.075,.06,10),t.box(ht,0,.095,0,.1,.09,.12),t.rod(Yt,[0,.14,0],[0,.26,0],.028,.024,8),t.box(Fn,...d(0,0,0),i,s,.024,a);for(let h=0;h<16;h++)t.box(h%2?9148280:8358764,...d(0,(h-7.5)*(s-.03)/16,.016),i-.02,.02,.008,a);for(let h of Lt)t.box(ht,...d(h*(i/2+.004),0,.004),.012,s+.016,.04,a),t.box(ht,...d(0,h*(s/2+.004),.004),i+.02,.012,.04,a),t.box(Pn,...d(h*.12,0,-.026),.022,s*.92,.03,a),t.rod(ht,[h*.04,.12,-.05],d(h*.12,.12,-.04),.01);for(let h of[-.22,0,.22])t.box(Pn,...d(0,h,-.026),i*.92,.02,.028,a);return t.box(ra,...d(0,-.11,-.06),.18,.16,.06,a),t.mesh("Acquisition radar",e)}function ru({box:n,face:e,shade:t,rand:i},s,r,a,o){let l=Math.hypot(a-s,o-r),c=Math.max(1,Math.round(l/.19)),d=Math.atan2(a-s,o-r),h=Math.cos(d),f=Math.sin(d),p=.088;t((s+a)/2,(r+o)/2,Math.abs(a-s)/2+.2,Math.abs(o-r)/2+.2,.6);for(let m=0;m<c;m++){let v=(m+.5)/c,x=s+(a-s)*v,u=r+(o-r)*v,g=.19+.03*i(),y=new Je(M_).multiplyScalar(.9+.18*i()),w=(I,b,E)=>[x+h*I+f*E,.24+b,u+h*E-f*I];n(10130552,x,.24+g/2,u,2*p,g,2*p,0,d);for(let[I,b,E,P]of[[p,p,0,-1],[-p,-p,0,1],[-p,p,1,0],[p,-p,-1,0]]){let R=[-P,E].map(M=>M*.002);for(let M=0;M<=3;M++){let C=I+E*2*p*M/3+R[0],D=b+P*2*p*M/3+R[1],L=.004;e(rn,w(C-E*L,0,D-P*L),w(C+E*L,0,D+P*L),w(C+E*L,g,D+P*L),w(C-E*L,g,D-P*L))}}n(rn,x,.24+g-.003,u,2*p+.008,.006,2*p+.008,0,d);let _=.07*(yr(m,c,7)-.5),S=w(_,g+.012+.018*yr(m,c,3),-_),A=[w(-p+.01,g,-p+.01),w(-p+.01,g,p-.01),w(p-.01,g,p-.01),w(p-.01,g,-p+.01)];A.forEach((I,b)=>e(b%2?y:y.clone().multiplyScalar(.93),I,A[(b+1)%4],S))}}function k_(n,e,t,i,s){let r=sa(n,e,t,i),a=Ol(e,t),o=-.715;Bg(r,a,o-.03),pi(r.face,a+50,0,.319,.215,.44,.172,.15,"N");for(let c of Lt)r.box(Pn,c*.2215,.32,.215,.003,.14,.004),r.box(Yt,c*.2225,.33,.25,.004,.008,.024),r.box(ht,c*.21,.425,.2,.016,.04,.03),r.box(Fn,c*.1,.2475,(o+.1)/2,.03,.029,.1-o-.04),r.box(ht,c*.19,.24,o,.03,.075,.08),r.box(ht,c*.167,.243,o+.24,.04,.02,.07);r.rod(Yt,[-.21,.425,.2],[.21,.425,.2],.011,.011,6);for(let c of[-.5,-.2])r.box(ht,0,.2475,c,.3,.029,.026);r.box(Fn,0,.262,.085,.32,.058,.03),r.rod(Yt,[-.2,.262,o],[.2,.262,o],.013,.013,6),cu(r,[o+.015,.045],.252);let l=s.clone();return l.position.set(...lu(e,t,i,[0,.262,o])),l.rotation.order="YXZ",l.rotation.y=i,n.group.add(l),l}function P_(n,e,t,i){let s=sa(n,e,t,i),r=Ol(e,t)+3,a=Bg(s,r);pi(s.face,r+50,0,.368,.03,.45,.27,.53,"N"),s.box(fo,.2265,.36,.12,.003,.21,.11),s.box(Yt,.229,.36,.085,.004,.03,.006);for(let l of[.14,.19])s.box(ht,.24,l,.12,.03,.008,.1);for(let l=0;l<5;l++)s.box(Pn,-.2265,.3+l*.03,-.05,.004,.012,.2);s.box(Th,-.09,.54,.19,.17,.058,.13),s.rod(ho,[-.09,.569,.19],[-.09,.571,.19],.045,.045,10),s.box(Pn,.1,.515,-.08,.12,.008,.12),s.box(ht,0,.25,-.275,.1,.034,.08),s.rod(ht,[0,.232,a+.33],[0,.262,a+.33],.2,.2,16),cu(s,[a+.08,.045],.252);let o=C_(n.batch,n.finish);return o.position.set(...lu(e,t,i,[0,.262,a+.33])),n.group.add(o),o}function L_(n,e,t,i){let s=sa(n,e,t,i),r=Ol(e,t)+5,a=zg(s,r);pi(s.face,r+50,0,.335,.08,.41,.245,.56,"N"),s.box(fo,-.2065,.33,.2,.003,.2,.1),s.box(Yt,-.209,.33,.165,.004,.03,.006);for(let l=0;l<4;l++)s.box(Pn,.2065,.29+l*.03,0,.004,.012,.18);s.box(Th,.07,.492,.22,.16,.052,.12),s.rod(ho,[.07,.518,.22],[.07,.52,.22],.042,.042,10),s.rod(ht,[0,.213,a+.24],[0,.3,a+.24],.12,.1,12);for(let l of Lt){for(let c of[a+.03,a+.24,a+.45])s.rod(Yt,[l*.19,.213,c],[l*.19,.3,c],.005,.005,4);s.rod(Yt,[l*.19,.3,a+.03],[l*.19,.3,a+.45],.005,.005,4)}cu(s,[a+.08,0],.222);let o=I_(n.batch,n.finish);return o.position.set(...lu(e,t,i,[0,.3,a+.24])),n.group.add(o),o}function D_(n,e,t,i){let s=sa(n,e,t,i),r=Ol(e,t)+9,a=zg(s,r);pi(s.face,r+50,0,.39,-.17,.42,.355,1.06,"N"),s.box(fo,.06,.38,a+.018,.12,.26,.003),s.box(Yt,.02,.38,a+.015,.006,.03,.004);for(let o of[.1,.16])s.box(ht,.06,o,a-.02,.13,.008,.04);s.box(fo,.2115,.38,.2,.003,.26,.11),s.box(Yt,.214,.38,.16,.004,.03,.006),s.box(ht,-.2115,.3,-.45,.004,.1,.14);for(let o of[-.3,0])s.box(ho,-.2115,.45,o,.004,.06,.09);for(let o of[.16,-.2])s.box(Th,-.07,.602,o,.17,.052,.14),s.rod(ho,[-.07,.628,o],[-.07,.63,o],.045,.045,10);s.rod(Yt,[.14,.59,-.62],[.14,.59,.3],.012,.012,6);for(let o of[-.5,-.1,.25])s.box(ht,.14,.582,o,.04,.014,.02);for(let o of[-.16,.16])s.rod(rn,[o,.57,a+.12],[o,1.02,a+.12],.006,.003,5)}function N_(n,e,t){let i=sa(n,e,t,Math.PI/2),s=Ol(e,t)+13;i.shade(0,0,.3,.42,.8),Ss(i,-.04,.2,.07,.045,Fn),i.box(ht,0,.1,-.04,.3,.03,.54),pi(i.face,s,0,.235,-.04,.32,.24,.5);for(let r of Lt){i.box(Fn,r*.185,.15,-.04,.05,.012,.2);for(let a=0;a<5;a++)i.box(Pn,r*.1615,.18+a*.03,.08,.004,.012,.18);i.rod(ht,[r*.12,.1,.21],[0,.1,.33],.012,.012,5),i.rod(Yt,[r*.13,.02,-.27],[r*.13,.1,-.27],.008,.008,4)}i.box(fo,.1615,.24,-.16,.003,.17,.14),i.box(ht,0,.25,-.292,.2,.12,.004),i.rod(Yt,[-.09,.355,-.2],[-.09,.47,-.2],.02,.018,8),i.rod(ht,[-.09,.47,-.2],[-.09,.476,-.2],.026,.026,8),i.box(ht,0,.372,-.04,.03,.02,.2),i.rod(Yt,[0,.1,.33],[0,.1,.36],.014,.014,6),i.rod(Yt,[0,.05,.3],[0,.13,.3],.008,.008,4),i.rod(ou,[-.012,.028,.3],[.012,.028,.3],.028,.028,8)}function Hg(n){let{strip:e,group:t,batch:i,finish:s,surface:r,shore:a}=n,o=Math.PI/2,l=-Math.PI/2,c=Math.PI,d=10129787,h=9407616,f=1909542,p=[[-1.45,1.25,c],[1.45,1.25,c],[-2.05,-1,o],[2.05,-1,l]],m=[0,-.15],v=-.2,x=-3.4;n.spread(r.gravel,d,n.plot(-3.74,x-.05,3.74,2.7,.8,.005),.25);let u=Array.from({length:28},(R,M)=>[m[0]+1.5*Math.cos(qs*M/28),m[1]+1.02*Math.sin(qs*M/28)]),g=(R,M=.42)=>n.ribbon(r.ruts,d,R,M,.24-.0055);n.ribbon(r.ruts,d,u,.42,.24-.0055,{closed:!0}),g(n.sweep([[v,x],[v+.05,-2.3],[m[0],m[1]-1.02]])),n.track(n.sweep([[v-.4,a.road(v-.4)+.55],[v-.1,x-1],[v,x+.1]]),.52);let y=R_(i,s),w=p.map(([R,M,C])=>{let D=[Math.sin(C),Math.cos(C)],L=[Math.cos(C),-Math.sin(C)],O=(ge,se)=>[R+D[0]*ge+L[0]*se,M+D[1]*ge+L[1]*se],B=Math.atan2((M-m[1])/1.02,(R-m[0])/1.5);g([[m[0]+1.5*Math.cos(B),m[1]+1.02*Math.sin(B)],O(.3,0)],.4);let[U,V]=O(-.1,0),H=Math.abs(D[0])>.5;return e(h,U,.24-.003,V,H?2.1:.84,H?.84:2.1,r.concrete),n.ribbon(r.marking,f,[m,O(.2,.16)],.02,.24+.006),ru(n,...O(-1.26,-.52),...O(.42,-.52)),ru(n,...O(-1.26,.52),...O(.42,.52)),ru(n,...O(-1.3,-.36),...O(-1.3,.36)),k_(n,R,M,C,y)});e(h,.4,.24-.003,m[1],2.1,.84,r.concrete),e(h,0,.24-.003,1.55,1.8,.76,r.concrete);let _=P_(n,.4,m[1],o),S=L_(n,0,1.55,l);e(h,1.05,.24-.003,-2.45,1.8,.76,r.concrete),D_(n,1.05,-2.45,o),N_(n,-1.2,-2.45),n.ribbon(r.marking,f,n.sweep([[-1.2,-2.25],[-.85,-1.3],[-.2,m[1]-.2]],.2),.02,.24+.006),n.ribbon(r.marking,f,n.sweep([[.5,-2.22],[.35,-1.3],[.2,m[1]-.2]],.2),.02,.24+.006),n.ribbon(r.marking,f,[[0,m[1]+.2],[0,1.35]],.02,.24+.006);let A=-3.76,I=3.76,b=2.74;n.fence([[v-.32,x],[A,x],[A,b],[I,b],[I,x],[v+.32,x]]),n.gate([v-.32,x],[v+.32,x],[0,1]),n.sentry(v-.74,x+.3),Hi(n,v-1.3,x+.1,1),Hi(n,2.9,x+.15,1),n.pennant(1.9,-3.05,1.12,.5);let E=150,P=R=>{let M=(R%E+E)%E/E;return(M<.55?0:M<.65?Mh((M-.55)/.1):M<.85?1:M<.95?1-Mh((M-.85)/.1):0)*Math.PI/2};return t.userData.animate=R=>{w[0].rotation.x=P(R),w[3].rotation.x=P(R+E/2),_.rotation.y=o+.2+.8*Math.sin(R*.21),S.rotation.y=l+R*.63},new Rn(_h([-3.22,.24,-2.8]),_h([3.22,1.42,2.45]))}function Lg(n,e,t,i,s,r,a,o){let l=[];for(let f=0;f<=t;f++){let p=Math.PI/2*f/t,m=[];for(let v=0;v<i;v++){let x=qs*v/i;m.push([e*Math.cos(p)*Math.sin(x),e*Math.sin(p),e*Math.cos(p)*Math.cos(x)])}l.push(m)}let c=[0,e,0];function d(f,p){let m=[],v=x=>p*x[0]>=s-1e-9;return f.forEach((x,u)=>{let g=f[(u+1)%f.length];if(v(x)&&m.push(x),v(x)!==v(g)){let y=(p*s-x[0])/(g[0]-x[0]);m.push(x.map((w,_)=>w+(g[_]-w)*y))}}),m}for(let f=0;f<t;f++)for(let p=0;p<i;p++){let m=(p+1)%i,v=f===t-1?[l[f][p],l[f][m],c]:[l[f][p],l[f][m],l[f+1][m],l[f+1][p]];for(let x of Lt){let u=d(v,x);for(let g=1;g+1<u.length;g+=2)n.face(o(p),u[0],u[g],u[g+1],...g+2<u.length?[u[g+2]]:[])}}let h=f=>Math.sqrt(e*e-f*f);for(let[f,p]of[[0,r],[Math.PI/2+a,Math.PI]]){let m=Math.max(1,Math.round((p-f)/(Math.PI/2/t))),v=Array.from({length:m+1},(x,u)=>{let g=f+(p-f)*u/m;return[-s,0,s].map(y=>[y,h(y)*Math.sin(g),h(y)*Math.cos(g)])});for(let x=0;x<m;x++)for(let u=0;u<2;u++)n.face(o(0),v[x][u],v[x][u+1],v[x+1][u+1],v[x+1][u])}}function Dg({batch:n,finish:e,group:t,rod:i},[s,r,a],o,l){let c=o,d=c>.3,h=d?36:24,f=.27*c,p=.2,m=.2,v=.3*c;i(ho,[s,r-.01,a],[s,r+.012*c,a],.93*c,.93*c,16);let x=new wt;x.position.set(s,r,a);let u=n();Lg(u,c,d?8:6,h,f,p,m,b=>b%2?S_:E_),Lg(u,.95*c,4,14,f,p,m,()=>2370350);for(let b=0;b<h;b++){let E=C=>[1.012*c*Math.sin(C),0,1.012*c*Math.cos(C)],P=C=>[1.012*c*Math.sin(C),.07*c,1.012*c*Math.cos(C)],R=qs*b/h,M=qs*(b+1)/h;u.face(b%7===3?10463138:12568e3,E(R),E(M),P(M),P(R))}let g=(b,E,P)=>[b,Math.sqrt(P*P-b*b)*Math.sin(E),Math.sqrt(P*P-b*b)*Math.cos(E)];for(let b of Lt)for(let E=0;E<12;E++)u.rod(11186605,g(b*f,Math.PI*E/12,1.004*c),g(b*f,Math.PI*(E+1)/12,1.004*c),.02*c,.02*c,4);u.rod(9344658,g(-f,p,1.01*c),g(f,p,1.01*c),.018*c,.018*c,4);let y=Math.PI/2+m+.03,w=Math.PI-.16,_=f*1.14;for(let b=0;b<5;b++){let E=y+(w-y)*b/5,P=y+(w-y)*(b+1)/5;u.face(14541019,g(-_,E,1.04*c),g(_,E,1.04*c),g(_,P,1.04*c),g(-_,P,1.04*c));for(let R of Lt)u.rod(9344658,g(R*_,E,1.04*c),g(R*_,P,1.04*c),.014*c,.014*c,4)}for(let b of[y,w])u.rod(9344658,g(-_,b,1.04*c),g(_,b,1.04*c),.014*c,.014*c,4);u.rod(Yt,[0,.012*c,0],[0,.035*c,0],.34*c,.32*c,12);for(let b of Lt)u.box(5662828,b*.31*c,(v+.1*c)/2,0,.07*c,v+.08*c,.2*c),u.rod(rn,[b*.27*c,v,0],[b*.36*c,v,0],.075*c,.075*c,8);x.add(u.mesh("Dome",e));let S=n();S.rod(13883090,[0,0,-.2*c],[0,0,.54*c],.2*c,.2*c,14),S.rod(9344658,[0,0,.54*c],[0,0,.58*c],.215*c,.215*c,14),S.rod(1451052,[0,0,.58*c],[0,0,.584*c],.185*c,.185*c,14),S.rod(9344658,[0,0,.54*c],[0,0,.61*c],.06*c,.05*c,8),S.box(ht,0,0,.587*c,.38*c,.014*c,.008*c),S.box(ht,0,0,.587*c,.014*c,.38*c,.008*c),S.rod(Yt,[0,0,-.23*c],[0,0,-.2*c],.16*c,.2*c,12),S.box(ht,0,0,-.24*c,.16*c,.14*c,.06*c);for(let b of[-.1,.3])S.rod(9344658,[0,0,b*c],[0,0,(b+.03)*c],.208*c,.208*c,14);S.box(Yt,0,0,0,.56*c,.16*c,.16*c),S.rod(2765880,[0,.245*c,-.1*c],[0,.245*c,.34*c],.04*c,.04*c,8);for(let b of[-.02,.26])S.box(Yt,0,.215*c,b*c,.05*c,.05*c,.03*c);let A=S.mesh("Beam director",e);A.position.y=v,x.add(A);let I=null;if(l){let b=n();b.rod(16767392,[0,0,o*.62],[0,0,13],.007,.005,6),b.rod(11883036,[0,0,o*.62],[0,0,13],.024,.016,8),I=b.mesh("Laser beam",new Zn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:ms,toneMapped:!1})),I.frustumCulled=!1,A.add(I)}return t.add(x),{mount:x,scope:A,light:I}}function O_({box:n},[e,t],[i,s],r){let a=Math.abs(i-e)>Math.abs(s-t),o=Math.abs(a?i-e:s-t),l=(e+i)/2,c=(t+s)/2;for(let h of Lt)a?n(rn,l,r,c+h*.03,o,.014,.006):n(rn,l+h*.03,r,c,.006,.014,o);a?n(2831158,l,r-.002,c,o,.006,.05):n(2831158,l,r-.002,c,.05,.006,o);let d=Math.max(1,Math.round(o/.09));for(let h=0;h<=d;h++)a?n(rn,e+(i-e)*h/d,r,c,.008,.01,.066):n(rn,l,r,t+(s-t)*h/d,.066,.01,.008)}function Ng({box:n,rod:e},t,i,s){e(rn,[t,.24,i],[t,s,i],.012,.012,6),n(rn,t,s+.01,i,.04,.03,.04);for(let r of[.25,.7])n(Xt,t,.24+(s-.24)*r,i,.032,.008,.032)}function F_(n,e,t){let{box:i,rod:s,shade:r,lamps:a,glow:o}=n,l=2.6,c=1.3,d=.62,h=.24+d,f=t+c/2,p=t-c/2,m=e-l/2,v=e+l/2,x=9407614,u=7172458;r(e,t,l*.6,c*.82,.82),i(co,e,.24+d/2,t,l,d,c),i(7828843,e,.24+.04,t,l+.02,.08,c+.02);for(let R=1;R<6;R++)for(let M of[f+.001,p-.001])i(x,m+l*R/6,.24+d/2+.04,M,.008,d-.08,.004);for(let R=1;R<3;R++)for(let M of[m-.001,v+.001])i(x,M,.24+d/2+.04,p+c*R/3,.004,d-.08,.008);i(u,e,h+.009,t,l-.04,.018,c-.04);for(let R of Lt)i(co,e,h+.035,t+R*(c/2-.02),l,.07,.04),i(Dl,e,h+.076,t+R*(c/2-.02),l+.03,.012,.062),i(co,e+R*(l/2-.02),h+.035,t,.04,.07,c-.08),i(Dl,e+R*(l/2-.02),h+.076,t,.062,.012,c+.03);let g=e-l*.36;i(Xt,g,.24+.225,f+.008,.24,.45,.016),i(9974085,g,.24+.22,f+.014,.2,.4,.02),i(2377045,g+.04,.24+.3,f+.026,.06,.12,.004),i(rn,g-.075,.24+.22,f+.027,.01,.03,.008),i(Dl,g,.24+.5,f+.08,.34,.02,.16),i(7828843,g,.24+.012,f+.09,.34,.024,.18),a.box(16764290,g,.24+.48,f+.1,.16,.012,.04),o(g,f+.14,.3,.36,.22);for(let R=0;R<4;R++){let M=e-l*.2+R*.31;i(Xt,M,.24+.36,f+.008,.21,.19,.016),R%2?a.box(12687459,M,.24+.36,f+.018,.17,.15,.008):i(2377045,M,.24+.36,f+.018,.17,.15,.008),i(Xt,M,.24+.36,f+.021,.008,.15,.006),i(Dl,M,.24+.258,f+.016,.23,.014,.032)}let y=e+.98;i(Xt,y,.24+.24,f+.008,.44,.48,.016);for(let R=0;R<10;R++)i(R%2?7635327:6845811,y,.24+.03+R*.044,f+.018,.38,.042,.008);i(4409419,y,.24+.5,f+.03,.44,.05,.05);for(let R of Lt)s(14004810,[y+R*.27,.24,f+.1],[y+R*.27,.24+.11,f+.1],.016,.016,6),a.box(16764290,e+R*(l/2-.25),.24+.52,f+.02,.05,.016,.03),Ng(n,e+R*(l/2-.06),f+.014,h-.02),Ng(n,e+R*(l/2-.1),p-.014,h-.02);let w=t+.3;for(let R=0;R<8;R++)i(rn,m-.02,.24+.07+R*.08,w,.012,.01,.13);for(let R of Lt)i(Xt,m-.02,.24+(d+.2)/2,w+R*.065,.012,d+.2,.012),i(Xt,m-.085,.24+.24+(d-.16)/2,w+R*.075,.008,d-.16,.008),i(Xt,m+.06,h+.15,w+R*.065,.17,.008,.008);for(let R=0;R<4;R++){let M=.24+.26+R*.14;i(Xt,m-.085,M,w,.008,.01,.158);for(let C of Lt)i(Xt,m-.052,M,w+C*.075,.066,.01,.008)}i(5202024,v+.008,.24+.21,t+.25,.016,.4,.2),i(Xt,v+.006,.24+.42,t-.2,.012,.16,.3);for(let R=0;R<5;R++)i(7635327,v+.014,.24+.36+R*.03,t-.2,.012,.012,.28);i(8227464,v+.05,.24+.16,t-.38,.1,.3,.2),i(Xt,v+.102,.24+.16,t-.38,.004,.26,.008);for(let R of[e-.9,e+.8]){i(Xt,R,.24+.44,p-.006,.34,.14,.012);for(let M=0;M<4;M++)i(7635327,R,.24+.39+M*.032,p-.014,.32,.012,.012)}i(5202024,e-.3,.24+.21,p-.008,.2,.4,.016),a.box(16764290,e-.3,.24+.46,p-.02,.08,.014,.03),o(e-.3,p-.14,.26,.3,.18);for(let R=0;R<2;R++){let M=e-.95+R*.42,C=t-.25;for(let D of Lt)i(Xt,M+D*.12,h+.03,C,.02,.024,.26);i(8227464,M,h+.11,C,.3,.13,.26),i(6713967,M,h+.11,C+.132,.24,.09,.004),s(5661537,[M,h+.175,C],[M,h+.184,C],.1,.1,12),s(1846063,[M,h+.184,C],[M,h+.186,C],.086,.086,12),i(9083030,M,h+.19,C,.19,.006,.01),i(9083030,M,h+.19,C,.01,.006,.19),i(10134945,M,h+.07,C-.19,.14,.08,.12)}for(let[R,M]of[[e-.2,t+.42],[e-.05,t+.42],[e+.1,t-.45]])s(rn,[R,h+.018,M],[R,h+.1,M],.014,.014,6),s(Xt,[R,h+.1,M],[R,h+.11,M],.022,.022,6);s(rn,[m+.12,h+.07,p+.1],[m+.12,h+.42,p+.1],.007,.005,5),i(rn,m+.12,h+.36,p+.1,.1,.006,.006),i(14277846,m+.165,h+.37,p+.1,.02,.03,.02);let _=[e+.72,h+.24,t],S=.46,[A,I]=_;s(7828843,[A,h+.018,t],[A,h+.04,t],S+.06,S+.06,28),s(13619400,[A,h+.04,t],[A,I,t],S+.025,S+.025,28),s(7828843,[A,I-.02,t],[A,I,t],S+.04,S+.04,28),i(5202024,A-(S+.027),h+.12,t,.008,.17,.1);let b=16,E=S+.14,P=R=>[A+E*Math.cos(R),0,t+E*Math.sin(R)];for(let R=0;R<b;R++){let[M,,C]=P(qs*R/b),[D,,L]=P(qs*(R+1)/b);if(!(Math.abs(C-t)>c/2-.07||M>v-.07)&&(s(14004810,[M,h+.018,C],[M,h+.13,C],.006,.006,4),!(Math.abs(L-t)>c/2-.07||D>v-.07)))for(let O of[.075,.13])s(14004810,[M,h+O,C],[D,h+O,L],.005,.005,4)}return O_(n,[A-.3,t-.4],[A-.3,p+.05],h+.05),i(rn,A-.3,.24+(d+.05)/2,p-.012,.07,d+.05,.014),i(rn,A-.3,h+.062,p+.02,.07,.03,.1),{centre:_,radius:S,width:l,depth:c}}function U_({box:n,rod:e,shade:t},i,s){let r=[i,.24+.52,s];t(i,s,.5,.5,.8),n(9407357,i,.24+.008,s,.66,.016,.66),n(co,i,.24+.24,s,.5,.48,.5),n(7828843,i,.24+.03,s,.52,.06,.52),n(Dl,i,.24+.5,s,.6,.04,.6),n(5202024,i-.08,.24+.2,s+.254,.16,.32,.012),n(rn,i-.03,.24+.2,s+.262,.008,.03,.008),n(8227464,i+.14,.24+.2,s+.27,.1,.16,.04),e(rn,[i+.14,.24+.28,s+.27],[i+.14,.24+.48,s+.27],.01,.01,5);for(let a=0;a<6;a++)n(rn,i+.262,.24+.06+a*.08,s,.012,.01,.12);for(let a of Lt)n(Xt,i+.262,.24+.3,s+a*.06,.012,.6,.012);for(let[a,o]of[[-1,-1],[-1,1],[1,-1],[1,1],[1,-.32],[1,.32]])e(14004810,[i+a*.285,.24+.52,s+o*.285],[i+a*.285,.24+.62,s+o*.285],.006,.006,4);for(let a of[.57,.62]){for(let o of Lt)e(14004810,[i-.285,.24+a,s+o*.285],[i+.285,.24+a,s+o*.285],.005,.005,4);e(14004810,[i-.285,.24+a,s-.285],[i-.285,.24+a,s+.285],.005,.005,4);for(let o of Lt)e(14004810,[i+.285,.24+a,s+o*.285],[i+.285,.24+a,s+o*.09],.005,.005,4)}return e(13619400,[i,.24+.5,s],[i,r[1],s],.245,.245,20),r}function B_({box:n,rod:e,shade:t},i,s){let d=.24+.03;t(i,s,.8,.36,.84);for(let h of Lt)n(Xt,i,.24+.015,s+h*.15,1.1,.03,.05);n(6122322,i,d+.4/2,s,1.1,.4,.42);for(let h of Lt){for(let f=-9;f<=9;f++)f>5&&f<9||n(5069381,i+f*.055,d+.4/2,s+h*(.42/2+.003),.02,.4-.05,.008);n(Xt,i+.385,d+.4/2,s+h*(.42/2+.004),.14,.4-.1,.008);for(let f=0;f<7;f++)n(7635327,i+.385,d+.08+f*.04,s+h*(.42/2+.009),.13,.014,.008);for(let f of[.012,.4-.012])n(5069381,i,d+f,s+h*(.42/2+.004),1.1,.024,.01);n(5069381,i-1.1/2-.004,d+.4/2,s+h*.1,.008,.4-.04,.19);for(let f of[.05,.15])e(rn,[i-1.1/2-.01,d+.02,s+h*f],[i-1.1/2-.01,d+.4-.02,s+h*f],.005,.005,4);for(let f of Lt)for(let p of[.015,.4-.015])n(Xt,i+f*(1.1/2-.02),d+p,s+h*(.42/2-.02),.044,.034,.044)}n(5202024,i-.1,d+.19,s+.42/2+.005,.1,.3,.01),n(14004810,i-.1,d+.3,s+.42/2+.011,.04,.04,.004),n(5069381,i,d+.4+.004,s,1.1-.04,.008,.42-.04);for(let h=-4;h<=4;h++)n(6122322,i+h*.11,d+.4+.01,s,.03,.008,.42-.06);e(9077880,[i+.05,d+.4+.06,s-.08],[i+.33,d+.4+.06,s-.08],.04,.04,10);for(let h of[.1,.28])n(Xt,i+h,d+.4+.025,s-.08,.02,.03,.07);e(Yt,[i+.33,d+.4+.06,s-.08],[i+.36,d+.4+.2,s-.08],.022,.02,8),e(Xt,[i+.36,d+.4+.2,s-.08],[i+.362,d+.4+.21,s-.08],.028,.028,8),n(8227464,i+.42,d+.4+.03,s+.08,.2,.05,.2),e(1846063,[i+.42,d+.4+.055,s+.08],[i+.42,d+.4+.058,s+.08],.075,.075,12),n(8227464,i+1.1/2+.03,d+.14,s-.1,.06,.2,.14)}function z_({box:n,rod:e,shade:t},i,s){let a=.24+.21;t(i,s,.62,.24,.8),n(7302758,i,.24+.006,s,1.04,.012,.38);for(let o of Lt)n(co,i,.24+.035,s+o*.2,1.1,.07,.03),n(co,i+o*.535,.24+.035,s,.03,.07,.4),e(13225410,[i+o*.42,a,s],[i+o*.455,a,s],.13,.1,16),e(13225410,[i+o*.455,a,s],[i+o*.468,a,s],.1,.05,16),n(Xt,i+o*.3,.24+.07,s,.06,.14,.24),e(Xt,[i+o*.3-.008,a,s],[i+o*.3+.008,a,s],.134,.134,16);e(13225410,[i-.42,a,s],[i+.42,a,s],.13,.13,16),e(Yt,[i-.1,a+.12,s],[i-.1,a+.15,s],.04,.04,10),e(Xt,[i-.1,a+.15,s],[i-.1,a+.156,s],.046,.046,10),e(rn,[i+.25,a+.12,s],[i+.25,a+.26,s],.008,.008,5),e(Xt,[i+.25,a+.26,s],[i+.25,a+.27,s],.016,.016,6),e(11026474,[i-.3,a+.12,s+.03],[i-.3,a+.16,s+.03],.012,.012,6),e(11026474,[i-.3,a+.16,s+.03],[i-.3,a+.16,s+.165],.012,.012,6),e(11026474,[i-.3,a+.16,s+.165],[i-.3,.24+.1,s+.165],.012,.012,6),n(14004810,i+.05,a+.02,s+.131,.06,.06,.004);for(let o of Lt)n(Xt,i+.12+o*.035,.24+.2,s+.145,.008,.38,.008);for(let o=0;o<5;o++)n(rn,i+.12,.24+.06+o*.075,s+.145,.07,.008,.008)}function Vg(n){let{rod:e,strip:t,surface:i,shore:s}=n,r=-.6,a=-.9,o=-2.9,l=-3.4;for(let u=-3;u<3;u++)for(let g=2;g<5;g++)t(new Je(9473412).multiplyScalar(.965+.07*n.rand()),(u+.5)*.85,.24-.002,2.5-(g+.5)*.8125,.85,.8125,i.slab);n.spread(i.gravel,9275772,n.plot(-2.62,-3.22,2.75,-1.5,.3,.004),.2),n.track([[o,s.road(o)+.55],[o,l-.8],[o,l],[o,-1.6],[o,-.2],[o,1.05]],.62,!0);let c=-3.36,d=3.3,h=2.32;n.fence([[o+.34,l],[d,l],[d,h],[c,h],[c,l],[o-.34,l]]),n.gate([o-.34,l],[o+.34,l],[0,1]),n.sentry(o+.75,l+.3);let{centre:f,radius:p,depth:m}=F_(n,r,a),v=Dg(n,f,p,!0),x=Dg(n,U_(n,1.95,.55),.23,!1);Pl(n,-.95,-2.5,3);for(let u of[-1.4,-.5])e(8227464,[u,.24+.06,-2.2],[u,.24+.06,a-m/2],.03,.03,8),e(8227464,[u,.24+.06,a-m/2+.01],[u,.24+.3,a-m/2+.01],.03,.03,8);B_(n,1.75,-2.4),z_(n,1.75,-1.6),t(1909542,1.75,.24+.006,-2,.02,.5,i.marking),t(1909542,.95,.24+.006,-1.75,1.6,.02,i.marking);for(let u=0;u<9;u++)t(14004810,r-.96+u*.24,.24+.006,.15,.1,.5,i.marking);for(let u of[-.12,.42])t(14004810,r,.24+.006,u,2.06,.03,i.marking);return Si(n,"van",o,.5),Hi(n,o+.62,l-.1,1),Hi(n,2.95,l+.12,1),n.pennant(2.62,1.9,1.1,.5),n.group.userData.animate=(u,g)=>{let y=.35+1.05*Math.sin(u*.045)+.25*Math.sin(u*.017),w=1+.3*Math.sin(u*.071+.6);for(let{mount:A,scope:I}of[v,x])A.rotation.y=y,I.rotation.x=-w;let _=(u%200+200)%200,S=Mh((_-20)/5)*(1-Mh((_-110)/5));v.light.material.opacity=S*(.32+.68*g),v.light.visible=S>.01},new Rn(_h([-2.72,.24,-2.86]),_h([2.72,1.58,1.2]))}var ts=2*Math.PI,$t=3753290,Ih=2304814,Es=10003618,H_=14867390,Zg=9858374,uo=14194738,Jg=10044978,pu=9974085,Kg=15854038,En=[-1,1],Vi=n=>new $(...n),Et={slab:1,road:3,lane:4,marking:5,concrete:6,ground:7,gravel:8,track:9,ruts:10,rock:11},hu={yard:{grass:[.082,.108,.062],straw:[.2,.185,.105],earth:[.2,.165,.11],sand:[.3,.27,.2],rock:[.2,.19,.17],bare:.2,beach:.12},solar:{grass:[.1,.125,.06],straw:[.25,.215,.115],earth:[.27,.205,.125],sand:[.47,.41,.29],rock:[.22,.205,.18],bare:.14,beach:.15},wind:{grass:[.066,.118,.052],straw:[.16,.19,.085],earth:[.19,.153,.091],sand:[.43,.385,.28],rock:[.2,.19,.172],bare:.34,beach:.13},sam:{grass:[.07,.104,.05],straw:[.19,.165,.08],earth:[.3,.158,.088],sand:[.4,.33,.22],rock:[.23,.2,.17],bare:.03,beach:.14},laser:{grass:[.085,.115,.06],straw:[.21,.2,.11],earth:[.22,.18,.12],sand:[.31,.275,.21],rock:[.2,.195,.18],bare:.22,beach:.15}},Fl=n=>"vec3("+n.map(e=>e.toFixed(3)).join(",")+")";function Gg(n="yard"){let e=hu[n]??hu.yard,t=new Hn({vertexColors:!0,side:ln,roughness:.74});return t.customProgramCacheKey=()=>"shore-"+n,t.onBeforeCompile=i=>{let s=`varying vec3 shoreUV;
varying vec2 shoreFinish;
varying vec3 shoreAt;
varying vec2 shoreSoft;
`;i.vertexShader=`attribute float shoreKind;
attribute vec2 shoreEdge;
`+s+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      shoreUV = vec3(abs(normal.x) > .75 ? position.z : position.x,
                     abs(normal.y) > .65 ? position.z : position.y, position.y);
      shoreFinish = vec2(abs(normal.y),shoreKind);
      shoreAt = position;
      shoreSoft = shoreEdge;`),i.fragmentShader=s+`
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
      // Turf with drifts of dry grass and worn soil. Sand below the strand
      // line darkens where it is wet. Cut banks and armoured slopes show rock.
      vec3 terrain(vec2 q,float y,float up,float field,float mid,float stone,float grit) {
        float dry=smoothstep(-.23,.34,field+.15*mid+.11*stone);
        vec3 turf=mix(${Fl(e.grass)},${Fl(e.straw)},dry);
        turf*=1.+.42*mottling(q*31.)*(1.-.5*dry)+.2*stone;
        float bare=smoothstep(.0,.16,mottling(q*.61+7.3)+.25*mid+.12*stone-.5+${e.bare.toFixed(3)});
        vec3 soil=${Fl(e.earth)}*(1.+.2*mid+.3*stone+.2*grit);
        vec3 ground=mix(turf,soil,bare);
        float h=y+.04*field+.022*mid+.012*stone;
        float beach=1.-smoothstep(${(e.beach-.045).toFixed(3)},${(e.beach+.025).toFixed(3)},h);
        vec3 sand=${Fl(e.sand)}*(1.+.1*mid+.14*stone+.2*grit);
        float wrack=(1.-smoothstep(.0,.013,abs(h-${(e.beach*.6).toFixed(3)})))*smoothstep(-.15,.2,mid);
        sand*=1.-.3*wrack;
        ground=mix(ground,sand,beach);
        // Tipped stone reads as rubble: strong contrast from block to block.
        float steep=1.-smoothstep(.84,.965,up);
        ground=mix(ground,${Fl(e.rock)}*(1.+.75*stone+.4*mid+.3*grit),steep*(1.-.2*beach));
        return ground*mix(.56,1.,smoothstep(.012,.085,h));
      }
    `+i.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      int kind=int(shoreFinish.y+.5);
      bool natural=kind>=${Et.ground} && kind<=${Et.ruts};
      vec2 uvShore = natural ? shoreAt.xz : shoreUV.xy;
      float patches=mottling(uvShore*3.7);
      float pixelSpan=length(fwidth(uvShore));
      float detail=1.-smoothstep(.004,.015,pixelSpan);
      float grit=mottling(uvShore*185.)*detail;
      float wet=1.-smoothstep(.055,.21,shoreUV.z+.065*patches+.018*grit);
      float wear;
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
        if(natural) {
          vec3 ground=terrain(uvShore,shoreAt.y,shoreFinish.x,field,mid,stone,grit);
          float inside=kind==${Et.ground} ? 0.
            : smoothstep(.1,.55,1.-shoreSoft.y+.3*mid+.22*stone+.16*broad);
          // Loose stone: single pebbles lighter and darker than the bed.
          vec3 laid=diffuseColor.rgb*(1.+.14*mid+.36*stone+.1*broad+.3*grit);
          if(kind>=${Et.track}) {
            // Two compacted wheel paths. A track across open ground keeps
            // a grown-over crown between them.
            float across=shoreSoft.x;
            float rut=1.-smoothstep(.02,.085,abs(abs(across+.03*broad)-.125)+.02*stone);
            laid*=1.-.27*rut;
            if(kind==${Et.track}) {
              float crown=(1.-smoothstep(.01,.07,abs(across)))*smoothstep(-.1,.3,mid+.6*broad);
              laid=mix(laid,ground,.4*crown);
            }
          }
          diffuseColor.rgb=mix(ground,laid,inside);
          wear=.1*mid;
          wet=.12*stain*inside;
          patches*=.5;
        } else if(kind==${Et.rock}) {
          // Armour stone: a dark wet band at the waterline and weed above it.
          float damp=1.-smoothstep(.03,.15,shoreUV.z+.05*patches);
          float weed=1.-smoothstep(.0,.05,abs(shoreUV.z-.07+.03*mid));
          diffuseColor.rgb*=1.+.3*mid+.3*stone;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.075,.04),.45*weed);
          wear=-.3*damp;
          wet=.7*damp;
        } else if(kind==${Et.road} || kind==${Et.lane}) {
          // Paired wheel paths follow the two lanes of a road or the single
          // lane of a drive. Abrasion fades along each stretch of road.
          float across=kind==${Et.road} ? abs(shoreSoft.x)-.293 : shoreSoft.x;
          float gap=abs(abs(across+.032*broad+.013*mid)-.133);
          float tracks=1.-smoothstep(.011,.082,gap+.015*stone);
          float shoulder=smoothstep(.231,.317,abs(across)+.018*stone);
          wear+=.11*broad+.19*shoulder-(.21+.32*field)*tracks;
          wet+=.08*tracks;
        } else if(kind==${Et.marking}) {
          float bare=smoothstep(.08,.38,.38*mid+.59*stone+.36*grit+.21*patches);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.093,.087),.13+.77*bare);
        } else if(kind==${Et.slab}) {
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
    `)},t}function po(){let n=[],e=[],t=[],i=[],s=[],r=new Je,a=new Map;function o(u,g,y,w,_){let S=n.length/3;r.set(u);for(let A of _?[g,y,w,_]:[g,y,w])n.push(...A),e.push(r.r,r.g,r.b);t.push(S,S+1,S+2),_&&t.push(S,S+2,S+3)}function l(u,...g){let y=n.length/3;o(u,...g),g.forEach((w,_)=>{a.has(w)||a.set(w,[]),a.get(w).push(y+_)})}function c(u,g,y){g.forEach((w,_)=>{let S=(_+1)%g.length;o(u,w,g[S],y[S],y[_])})}function d(u,g,y,w,_,S,A,I=0,b=0,E=0){let P=I||b||E?new vi(I,b,E,"YXZ"):null;function R(D,L,O){let B=new $(D*_/2,L*S/2,O*A/2);return P&&B.applyEuler(P),[g+B.x,y+B.y,w+B.z]}let[M,C]=En.map(D=>[R(-1,D,-1),R(-1,D,1),R(1,D,1),R(1,D,-1)]);c(u,M,C),o(u,...M.reverse()),o(u,...C)}function h(u,g,y,w,_=w,S=8){let A=Vi(y).sub(Vi(g)).normalize(),I=Vi(Math.abs(A.y)>.9?[1,0,0]:[0,1,0]).cross(A).normalize(),b=A.clone().cross(I),E=[],P=[];for(let R=0;R<S;R++){let M=R*ts/S,C=I.clone().multiplyScalar(Math.cos(M)).addScaledVector(b,Math.sin(M));E.push(Vi(g).addScaledVector(C,w).toArray()),P.push(Vi(y).addScaledVector(C,_).toArray())}c(u,E,P);for(let R=2;R<S;R++)o(u,E[0],E[R],E[R-1]),o(u,P[0],P[R-1],P[R])}function f(u,g){let y=new bt;if(y.setAttribute("position",new st(n,3)),y.setAttribute("color",new st(e,3)),i.length){let I=new Uint8Array(n.length/3);for(let[E,P,R]of i)I.fill(P,E,E+R);y.setAttribute("shoreKind",new _n(I,1));let b=new Float32Array(n.length/3*2);for(let[E,P]of s)b.set(P,E*2);y.setAttribute("shoreEdge",new _n(b,2))}y.setIndex(t),y.computeVertexNormals();let w=y.attributes.normal,_=new $,S=new $;for(let I of a.values()){_.set(0,0,0);for(let b of I)_.add(S.fromBufferAttribute(w,b));_.normalize();for(let b of I)w.setXYZ(b,_.x,_.y,_.z)}let A=new ot(y,g);return A.name=u,A.castShadow=A.receiveShadow=!g.isMeshBasicMaterial,A}function p(u,g,y,w,_,S,A=0){A&&i.push([n.length/3,A,4]),o(u,[g-_/2,y,w-S/2],[g-_/2,y,w+S/2],[g+_/2,y,w+S/2],[g+_/2,y,w-S/2])}function m(u,g){let y=n.length/3;g(),i.push([y,u,n.length/3-y])}function v(u,g,y,w){let[_,S,A]=y;(S[2]-_[2])*(A[0]-_[0])-(S[0]-_[0])*(A[2]-_[2])<0&&(y=[...y].reverse(),w=w&&[...w].reverse());let b=n.length/3;i.push([b,g,y.length]),w&&s.push([b,w.flat()]),o(u,...y)}function x(u,g,...y){i.push([n.length/3,g,y.length]),l(u,...y)}return{face:o,smoothFace:l,bridge:c,box:d,rod:h,mesh:f,strip:p,finished:m,patch:v,sward:x}}function $g(n=!1){let e=[],t=[],i=[],s=n?[1,.61,.28]:[.008,.015,.021];function r(o,l,c,d,h=.5,f=.24+.004){let p=e.length/3;e.push(o,f,l),t.push(...s,h);for(let m=0;m<20;m++)e.push(o+c*Math.cos(ts*m/20),f,l+d*Math.sin(ts*m/20)),t.push(...s,0),i.push(p,p+1+(m+1)%20,p+1+m)}function a(){let o=new bt;o.setAttribute("position",new st(e,3)),o.setAttribute("color",new st(t,4)),o.setIndex(i);let l=new ot(o,new Zn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:n?ms:zs}));return l.name=n?"Apron light":"Contact shadows",n&&(l.renderOrder=1),l}return{shade:r,mesh:a}}function Ph({group:n,rod:e,shade:t},i,s,r,a){let o=.24+r;t(i,s,.143,.143),e($t,[i,.24,s],[i,.24+.085,s],.075,.042),e(Es,[i,.24+.07,s],[i,o,s],.019,.011),e(uo,[i,o,s],[i,o+.033,s],.022,.017);let l=po();for(let h=0;h<14;h++){let f=h/14,p=(h+1)/14;l.face(h===3||h===4?Kg:pu,[f,0,0],[p,0,0],[p,1,0],[f,1,0])}let c=l.mesh("Relief pennant",new Hn({side:ln,vertexColors:!0,roughness:1}));c.position.set(i,o-.024,s),c.scale.setScalar(a);let d=c.geometry;d.setAttribute("pattern",d.attributes.position.clone()),d.attributes.position.setUsage(El),d.boundingSphere=new Oi(Vi([.5,-.25,.15]),.73),n.add(c)}function V_(n,e){let{position:t,pattern:i}=n.attributes;for(let s=0;s<t.count;s++){let r=i.getX(s),a=i.getY(s),o=r*9-e*4+.55*a;t.setXYZ(s,.91*r,-a*(.52-.21*r)-.08*r+.045*r*Math.cos(o),r*(.27+.12*Math.sin(o)+.06*Math.sin(o*1.8)))}t.needsUpdate=!0,n.computeVertexNormals()}function kh({box:n,shade:e},t,i){e(t,i,.42,.35,.69);for(let s of En)n(Zg,t+s*.136,.24+.029,i,.056,.055,.37);for(let s=0;s<5;s++)n(12292457,t,.24+.064,i+(s-2)*.077,.461,.021,.067);for(let s of En)for(let r of En)for(let a=0;a<2;a++)n(a?Kg:13089171,t+s*.109,.24+.132+a*.119,i+r*.087,.211,.115,.169);for(let s of En)n(pu,t+s*.123,.24+.192,i,.035,.249,.352);n(uo,t,.24+.317,i,.105,.005,.062)}function G_(n){let{box:e,rod:t,face:i,shade:s,rand:r,strip:a}=n,o=[7880242,5465701,4413796,9327419,7764338,2969933,10525058];function l(d,h,f){s(d,h,1.12,.451,.8,.241);for(let p=0;p<f;p++){let m=.443+p*.409,v=o[Math.floor(r()*o.length)],x=new Je(v).multiplyScalar(.61);e(v,d,m,h,1.777,.397,.37);for(let u=-7;u<=7;u++){let g=d+u*.111;p===f-1&&a(x,g,m+.202,h,.023,.325);for(let y of En){let w=h+y*.188;i(x,[g,m-.177,w],[g+.025,m-.177,w],[g+.025,m+.177,w],[g,m+.177,w])}}for(let u of En){let g=d+u*.889;e(x,g,m,h,.013,.41,.391);for(let y of En)e(Es,g+u*.013,m,h+y*.054,.012,.343,.012);e(x,d,m+.194,h+u*.191,1.788,.021,.014)}e(12629659,d+.642,m+.082,h+.193,.157,.083,.007)}}function c(d,h,f,p){for(let m=0;m<f;m++)for(let v=0;v<p;v++)l(d+m*1.882,h-v*.457,1+Math.floor(r()*3))}for(let[d,h,f,p]of[[-13.8,-4.89,1.67,[-1]],[10.5,20,3.46,En]]){let m=h-d,v=(d+h)/2;e(5593429,v,-.131,(f-4)/2,m,.714,f+4),a(8421238,v,.234,(f-4)/2,m,f+4,Et.concrete);for(let x of p){let u=v+x*(m/2-.109);e(10065803,u,.238,(f-4)/2,.218,.109,f+4);for(let g=f-.4;g>-4;g-=.868)e(Ih,u+x*.126,.111,g,.099,.372,.171),e($t,u,.302,g,.172,.078,.159);a(11971205,u-x*.513,.239,(f-4)/2,.032,f+3.88,Et.marking)}for(let x=0;x<m-.2;x+=.68){let u=d+x+.305;e(10525580,u,.216,f,.671,.096,.225),e(Ih,u,.097,f+.129,.17,.314,.096),x%2<.68&&t($t,[u,.26,f],[u,.398,f],.052,.091)}for(let x=0;x<4;x++){let u=d+1.04+x*1.881;a(10786162,u,.238,-1.46,.024,4.41,Et.marking),s(u,-3.64,.294,.28,.68,.241)}}c(-11.83,-.074,3,3),c(-11.83,-2.023,3,3),c(12.55,1.598,4,4),c(12.55,-1.931,4,3);for(let[d,h,f,p,m]of[[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],[11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]])Rg(n,d,h,f,p,m);a(5264467,0,.233,-11.04,37,1.381,Et.concrete);for(let d=-17;d<=17;d++)a(13023634,d,.236,-11.04,.472,.024,Et.marking);for(let d=0;d<3;d++)for(let h=0;h<2;h++){let f=2.774+d*1.353,p=-7.115-h*1.499,m=h?3.276:2.799;s(f,p,1.12,.941,.79,.239),t(6974308,[f,.23,p],[f,.414,p],.658,.655,20),t(h?9672592:11710371,[f,.411,p],[f,m,p],.586,.586,24);for(let v=0;v<6;v++){let x=.468+(m-.517)*v/5;t(7436147,[f,x,p],[f,x+.034,p],.601,.601,24)}t(8554113,[f,m,p],[f,m+.231,p],.613,.126,24),t($t,[f,m+.227,p],[f,m+.349,p],.119,.106,12);for(let v of En)e($t,f+v*.085,m/2+.218,p+.593,.019,m-.145,.026);for(let v=.401;v<m;v+=.162)e(Es,f,v,p+.599,.195,.023,.028);if(d===1){e($t,f,m+.389,p,3.53,.082,.259);for(let v of En)e(11571287,f,m+.581,p+v*.124,3.54,.026,.022);for(let v=-4;v<=4;v++)for(let x of En)e($t,f+v*.411,m+.489,p+x*.124,.016,.209,.019)}}su(n,-5.921,.467),su(n,17.4,2.379),Si(n,"handler",-6.592,-1.32,-.29),Si(n,"truck",13.06,-.914,-Math.PI/2),Si(n,"tanker",3.948,-5.143,Math.PI/2),Hi(n,-5.65,-3.698,-1),Hi(n,11.05,-3.735,-1),e1(n,Array.from({length:57},(d,h)=>[-21+h*.75,-4.85]));for(let d of[[-21,-4,-13.8,-4,0,1],[3.4,-4,10.5,-4,0,1],[20,-4,21,-4,0,1],[-4.89,1.67,-3.4,1.67,0,1]])Qg(n,d);a(8421238,-4.145,.234,-1.165,1.49,5.67,Et.concrete)}var dn=.23,fu=[-21,-22,21,9],Ah=.2,Ei=(n,e,t)=>{let i=Math.min(1,Math.max(0,(t-n)/(e-n)));return i*i*(3-2*i)},Ti=(n,e,t)=>n+(e-n)*t;function Ul(n,e){let t=n*e,i=.035;return t<dn-i?Math.max(t,-.9):t>dn+i?dn:dn-(dn+i-t)**2/(4*i)}var Wg=n=>n>=.3?dn:n>0?dn*n/.3:Math.max(n,-.9);function Rh(n){let s=Float64Array.from({length:541},(r,a)=>n(-27+a*.1));return(r,a)=>{let o=n(r),l=Math.min(3.4,Math.abs(o-a)),c=l*l,d=Math.max(0,Math.floor((r-l- -27)/.1)),h=Math.min(539,Math.ceil((r+l- -27)/.1));for(let f=d;f<=h;f++){let p=-27+f*.1-r,m=s[f]-a,v=s[f+1]-s[f],x=Math.min(1,Math.max(0,-(p*.1+m*v)/(.1*.1+v*v)));c=Math.min(c,(p+x*.1)**2+(m+x*v)**2)}return Math.sign(o-a)*Math.sqrt(c)}}function qg(n,e,[t,i,s,r]){let a=Math.max(t-n,n-s),o=Math.max(i-e,e-r);return a<0&&o<0?-Math.max(a,o):-Math.hypot(Math.max(a,0),Math.max(o,0))}function Ch(n,e,t){let i=Ei(t,t-5,e);if(!i)return 0;let s=.6+.4*Math.sin(.29*n+1.7)*Math.cos(.21*e+.6)+.22*Math.sin(.71*n-.4*e);return 1.3*i*Math.max(0,s)}var $_=[[-23,-24,23,-4],[-13.8,-24,-3.4,1.67],[-3.4,-24,3.4,2.5],[10.5,-24,20,3.46]],Xg={yard:{road:()=>-4.85,height(n,e){let t=-9;for(let i of $_)t=Math.max(t,qg(n,e,i));return Wg(t)},ramp:(n,e)=>n>3.4&&n<6.3&&Math.abs(e)<.8?.264-.21*(n-3.29):void 0,walls:[[-21,-4,-13.8,-4,0,1],[-13.8,-4,-13.8,1.67,-1,0],[-13.8,1.67,-3.4,1.67,0,1],[-3.4,1.67,-3.4,2.5,-1,0],[-3.4,2.5,3.4,2.5,0,1],[3.4,2.5,3.4,-4,1,0],[3.4,-4,10.5,-4,0,1],[10.5,-4,10.5,3.46,-1,0],[10.5,3.46,20,3.46,0,1],[20,3.46,20,-4,1,0],[20,-4,21,-4,0,1]]},solar:{road:n=>-5.95+.25*Math.sin(.21*n+.6),coast:Rh(n=>{let e=4.05+.22*Math.sin(.45*n+.8)+.1*Math.sin(1.3*n)-1.3*Ei(10,17,n),t=-3.62+.1*Math.sin(1.1*n),i=1.3+.4*Math.sin(.4*n+1);return t+(e-t)*Ei(-3.62,-3.08,n)+(i-t)*(1-Ei(-11.4,-9.6,n))}),height(n,e){let t=Ei(-4.9,-4.2,n)*(1-Ei(2.3,3.1,e));return Ul(this.coast(n,e),Ti(.17,.62,t))+Ch(n,e,-10.4)},armour:[[-3.75,-4.15,-2.95,2.75,640,.09],[-4.8,-4.2,-3.7,-3.3,120,.09]],clear:[[-3.2,-4.9,8.9,2.7],[2.2,-6,3.6,-4]]},wind:{road:n=>-5.4+.3*Math.sin(.19*n+.8),coast:Rh(n=>-2.75+.5*Math.sin(.29*n+.5)+.28*Math.sin(.8*n+2.1)+1.1*Ei(8,17,Math.abs(n))),height(n,e){let t=this.coast(n,e),i=Math.atan2(e+1.25,n),r=(1+.06*Math.sin(3*i+1.2)+.04*Math.sin(5*i+.4)+.022*Math.sin(9*i)-Math.hypot(n/4.95,(e+1.25)/5.05))*4.95;return Math.max(Ul(t,.17),Ul(r,.5))+Ch(n,e,-9.9)},armour:[[-5.6,-2.2,5.6,4.4,1500,.15,-.12,.14]],clear:[[-2.9,-4.1,2.5,-2],[-2.9,-1.9,2.9,-.4],[-1,-.5,1,1.9],[-.3,-5,1.3,-4]]},sam:{road:n=>-5.6+.28*Math.sin(.23*n+2),coast:Rh(n=>3.32+.14*Math.sin(.6*n+.4)+.3*Math.sin(.33*n)-2.3*Ei(5.8,9.6,n)-1.5*Ei(5.6,10,-n)+1.5*Math.exp(-(((n-14.5)/2.2)**2))),height(n,e){let t=1-Ei(4.9,6.3,Math.abs(n));return Ul(this.coast(n,e),Ti(.17,.62,t))+Ch(n,e,-10.1)},armour:[[-6.2,2.4,6.2,3.75,1250,.092]],clear:[[-4,-3.7,4,3],[-1.1,-6,.6,-3.6]]},laser:{road:n=>-5.5+.3*Math.sin(.2*n+3.4),coast:Rh(n=>Ti(2.3+.25*Math.sin(.5*n+2)-1.2*Ei(6,13,-n),-2.5+.35*Math.sin(.4*n),Ei(3.1,4.7,n))),height(n,e){let t=qg(n,e,[-3.9,-24,3.75,2.7]),i=t<0?.14+.55*t:-1;return Math.max(Ul(this.coast(n,e),.17),Wg(t),i)+Ch(n,e,-10)},walls:[[-3.9,1.7,-3.9,2.7,-1,0],[-3.9,2.7,3.75,2.7,0,1],[3.75,2.7,3.75,-1,1,0]],faces:[],armour:[[-4.25,2.68,4.1,3.02,380,.09,-.09,.16],[3.73,-.8,4.07,2.9,300,.09,-.09,.16],[-4.27,1.9,-3.88,2.9,70,.09,-.09,.16]],clear:[[-3.5,-3.6,3.45,2.5],[-3.4,-6,-2.3,-3.5]]}},du=new Map;function W_(n){if(du.has(n))return du.get(n);let e=Xg[n]??Xg.yard,[t,i,s,r]=fu,a=e.walls??[],o=e.faces??a,l=Math.round((s-t)/Ah),c=Math.round((r-i)/Ah),d=new Uint8Array(l*c*4),h=m=>Math.round(255*Math.min(1,Math.max(0,m)));for(let m=0;m<c;m++)for(let v=0;v<l;v++){let x=t+(v+.5)*Ah,u=i+(m+.5)*Ah,g=4*(m*l+v),y=e.ramp?.(x,u),w=y??e.height(x,u),_=9;if(w<dn-.001)for(let[S,A,I,b]of o){let E=I-S,P=b-A,R=Math.min(1,Math.max(0,((x-S)*E+(u-A)*P)/(E*E+P*P)));_=Math.min(_,Math.hypot(x-S-R*E,u-A-R*P))}d[g]=h((w+1)/1.28),d[g+1]=h(y===void 0?_/1.65:1),d[g+2]=h(y===void 0?Ei(.5,1.7,_):.16),d[g+3]=255}let f=new oi(d,l,c,di);f.magFilter=f.minFilter=Wt,f.needsUpdate=!0;let p={theme:n,map:f,box:fu,walls:a,height:(m,v)=>e.height(m,v),road:e.road,armour:e.armour??[],clear:e.clear??[]};return du.set(n,p),p}function q_({sward:n,face:e,finished:t},i){let s=(m,v,x)=>{let u=[];for(let g=m;g<v-1e-6;g+=Math.abs(g+.01)<x?.25:Math.abs(g+.01)<x+3?.5:1)u.push(g);return[...u,v]},[r,a,o,l]=fu,c=s(r,o,7),d=s(a,l,6.5),h=d.map(m=>c.map(v=>[v,i.height(v,m),m])),f=new Je(...hu[i.theme].straw);for(let m=0;m+1<d.length;m++)for(let v=0;v+1<c.length;v++){let x=[h[m][v],h[m+1][v],h[m+1][v+1],h[m][v+1]];x.some(u=>u[1]>-.3)&&n(f,Et.ground,...x)}let p=(m,v)=>{(m[1]>-.3||v[1]>-.3)&&e(f,m,v,[v[0],-.6,v[2]],[m[0],-.6,m[2]])};t(Et.ground,()=>{for(let m=0;m+1<c.length;m++)p(h[0][m],h[0][m+1]);for(let m=0;m+1<d.length;m++)for(let v of[0,c.length-1])p(h[m][v],h[m+1][v])})}function X_({bridge:n,face:e},t,i,s,r,a,o){let l=a()*ts,c=a()-.5,d=r*(.53+a()*.37),h=[],f=[];for(let p=0;p<5;p++){let m=l+ts*p/5,v=r*Math.cos(m),x=r*Math.sin(m);h.push([t+v*.8,i-.1-r*.4,s+x*.85]),f.push([t+v*.58+r*c*.3,i+d*.8+v*c*.36,s+x*.64])}n(o,f,h);for(let p=0;p<5;p++)e(o,f[(p+1)%5],f[p],[t+r*c*.2,i+d,s])}function Y_(n,e){let t=40961,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296;n.finished(Et.rock,()=>{for(let[s,r,a,o,l,c,d=-.1,h=.2]of e.armour)for(let f=0;f<l;f++){let p=Ti(s,a,i()),m=Ti(r,o,i()),v=c*(.6+.8*i()),x=e.height(p,m),u=.82+.36*i();if(x<d||x>h)continue;let g=new Je(f%3?7959912:5988445).multiplyScalar(u);X_(n,p,Math.max(x,-.06),m,v,i,g)}})}function Qg({box:n,finished:e},[t,i,s,r,a,o]){let l=Math.hypot(s-t,r-i),c=o!==0,d=(t+s)/2,h=(i+r)/2;e(Et.concrete,()=>n(7039328,d-a*.15,-.19,h-o*.15,c?l+.3:.3,.842,c?.3:l+.3));let f=Math.max(1,Math.round(l/.43)),p=l/f;for(let m=0;m<f;m++){let v=(m+.5)/f,x=Ti(t,s,v)-a*.075,u=Ti(i,r,v)-o*.075;n(m%2?12037526:11445906,x,.236,u,c?p-.008:.15,.09,c?.15:p-.008)}}function aa({patch:n},e,t,i,s,r,{soft:a=0,closed:o=!1}={}){let l=i.length,c=s/2,d=i.map((m,v)=>{let x=i[o?(v+l-1)%l:Math.max(0,v-1)],u=i[o?(v+1)%l:Math.min(l-1,v+1)],g=u[0]-x[0],y=u[1]-x[1],w=Math.hypot(g,y)||1;return[-y/w,g/w]}),h=a?[-c,a-c,c-a,c]:[-c,c],f=(m,v)=>[i[m][0]+d[m][0]*v,r,i[m][1]+d[m][1]*v],p=m=>[m,a&&Math.abs(m)>c-1e-9?1:0];for(let m=0;m<(o?l:l-1);m++)for(let v=0;v+1<h.length;v++){let x=(m+1)%l,u=h[v],g=h[v+1];n(t,e,[f(m,g),f(x,g),f(x,u),f(m,u)],[p(g),p(g),p(u),p(u)])}}function j_({patch:n},e,t,i,s,r=.3){let a=i.length,o=i.reduce((d,h)=>[d[0]+h[0]/a,d[1]+h[1]/a],[0,0]),l=i.map(([d,h])=>{let f=o[0]-d,p=o[1]-h,m=Math.hypot(f,p),v=Math.min(.6,r/m);return[d+f*v,s,h+p*v]}),c=[o[0],s,o[1]];i.forEach(([d,h],f)=>{let p=(f+1)%a;r&&n(t,e,[[d,s,h],[i[p][0],s,i[p][1]],l[p],l[f]],[[0,1],[0,1],[0,0],[0,0]]),n(t,e,[c,l[f],l[p]])})}function Z_(n,e,t,i,s=.5,r=0){let a=[],o=(t-n)/2,l=(i-e)/2,c=Math.min(s,o,l),d=Math.max(12,Math.round((o+l)*2.2));for(let h=0;h<d;h++){let f=ts*h/d,p=Math.cos(f),m=Math.sin(f),v=2/(1+4*(1-c/Math.min(o,l))),x=1+r*(Math.sin(3*f+n)+.6*Math.sin(7*f+e));a.push([(n+t)/2+o*Math.sign(p)*Math.abs(p)**v*x,(e+i)/2+l*Math.sign(m)*Math.abs(m)**v*x])}return a}function J_(){let n=[],e=[],t=[];function i(r,a,o,l){let c=n.length/3,d=Math.hypot(a[0]-r[0],a[1]-r[1]);n.push(r[0],o,r[1],a[0],o,a[1],a[0],l,a[1],r[0],l,r[1]),e.push(0,0,d,0,d,l-o,0,l-o),t.push(c,c+1,c+2,c,c+2,c+3)}function s(){let r=new bt;r.setAttribute("position",new st(n,3)),r.setAttribute("wire",new st(e,2)),r.setIndex(t),r.computeVertexNormals();let a=new Hn({color:11121327,transparent:!0,depthWrite:!1,side:ln,roughness:.5,metalness:.35});a.onBeforeCompile=l=>{l.vertexShader=`attribute vec2 wire;
varying vec2 wireAt;
`+l.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
wireAt=wire;`),l.fragmentShader=`varying vec2 wireAt;
`+l.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 lattice=vec2(wireAt.x+wireAt.y,wireAt.x-wireAt.y)*44.;
        vec2 span=max(fwidth(lattice),vec2(.0001));
        vec2 strand=1.-smoothstep(vec2(.08),vec2(.08)+span,abs(fract(lattice)-.5));
        float cover=mix(max(strand.x,strand.y),.3,smoothstep(.25,.8,max(span.x,span.y)));
        diffuseColor.a*=.92*cover;`)};let o=new ot(r,a);return o.name="Perimeter fence",o}return{panel:i,mesh:s,count:()=>t.length}}function K_({box:n,wire:e},t,i=.36){for(let r=0;r+1<t.length;r++){let a=t[r],o=t[r+1],l=Math.hypot(o[0]-a[0],o[1]-a[1]),c=Math.max(1,Math.round(l/.44));for(let d=r?1:0;d<=c;d++){let h=d/c;n(8358536,Ti(a[0],o[0],h),dn+i/2+.01,Ti(a[1],o[1],h),.022,i+.02,.022)}n(8358536,(a[0]+o[0])/2,dn+i,(a[1]+o[1])/2,.014,.014,l,0,Math.atan2(o[0]-a[0],o[1]-a[1])),e.panel(a,o,dn,dn+i)}}function Q_({box:n,rod:e,wire:t,shade:i},s,r,a,o=.36){let l=Math.hypot(r[0]-s[0],r[1]-s[1])/2;for(let[c,d]of[[s,r],[r,s]]){let h=(d[0]-c[0])/(2*l),f=(d[1]-c[1])/(2*l),p=[c[0]+l*(.26*h+.96*a[0]),c[1]+l*(.26*f+.96*a[1])];n(5003097,c[0],dn+o/2+.03,c[1],.04,o+.06,.04),i(c[0],c[1],.07,.07,.5);for(let m of[dn+.03,dn+o])e(8358536,[c[0],m,c[1]],[p[0],m,p[1]],.008,.008,4);e(8358536,[p[0],dn+.02,p[1]],[p[0],dn+o,p[1]],.009,.009,4),t.panel(c,p,dn+.03,dn+o)}}function eM({box:n,shade:e,lamps:t,glow:i},s,r){e(s,r,.26,.26,.7),n(12104609,s,.24+.14,r,.24,.28,.24),n($t,s,.24+.02,r,.25,.04,.25),n(5069394,s,.24+.295,r,.32,.03,.32),n(2377045,s,.24+.19,r-.122,.14,.09,.008),n(9974085,s+.05,.24+.11,r+.122,.09,.2,.008),t.box(16764290,s+.05,.24+.245,r+.13,.07,.02,.02),i(s+.05,r+.25,.22,.24,.2)}function e1(n,e){aa(n,Et.concrete,8881529,e,1.51,.232),aa(n,Et.road,5593431,e,1.21,.235);for(let t of En)aa(n,Et.marking,12433571,e.map(([i,s],r)=>{let[a,o]=e[Math.max(0,r-1)],[l,c]=e[Math.min(e.length-1,r+1)],d=Math.hypot(l-a,c-o);return[i-t*.54*(c-o)/d,s+t*.54*(l-a)/d]}),.025,.238);for(let t=0;t+1<e.length;t++){let[i,s]=e[t],[r,a]=e[t+1];aa(n,Et.marking,H_,[[Ti(i,r,.3),Ti(s,a,.3)],[Ti(i,r,.7),Ti(s,a,.7)]],.027,.238)}}function t1(n,e,t=.5,i=!1,s=.2355){i?aa(n,Et.lane,5856862,e,t,s):aa(n,Et.track,10852990,e,t,.2345,{soft:Math.min(.16,t*.3)})}function tM(n,e=.35){let t=[];for(let i=0;i+1<n.length;i++){let s=[n[Math.max(0,i-1)],n[i],n[i+1],n[Math.min(n.length-1,i+2)]],r=Math.max(1,Math.round(Math.hypot(s[2][0]-s[1][0],s[2][1]-s[1][1])/e));for(let a=0;a<r;a++){let o=a/r;t.push([0,1].map(l=>.5*(2*s[1][l]+(s[2][l]-s[0][l])*o+(2*s[0][l]-5*s[1][l]+4*s[2][l]-s[3][l])*o*o+(3*s[1][l]-s[0][l]-3*s[2][l]+s[3][l])*o*o*o)))}}return[...t,n.at(-1)]}function Yg({rod:n,shade:e,face:t},i,s,r,a,o,l){let c=[3164477,4216127,3558978,5267527,4414800],d=a*(l()*.15-.044),h=.22+l()*.12;n(5522994,[i,s-.04,r],[i,s+.22+a*.26,r],.023+a*.012,.02,4),e(i,r,a*h*1.4,a*h,.65,s+.003);let f=new Je(c[o%c.length]);for(let p=0;p<3;p++){let m=p*.239,v=a*h*(1-p*.216),x=[i+d*(m+.52),s+.16+a*(m+.52),r],u=[i+d*m,s+.16+a*(m+.065),r],g=Array.from({length:8},(w,_)=>{let S=ts*(_/8+p*.19+o*.37),A=v*(_%2?.57:.87+l()*.31);return[u[0]+A*Math.cos(S),u[1]-a*l()*.15,r+A*Math.sin(S)]}),y=f.clone().multiplyScalar(.54);for(let w=0;w<8;w++){let _=g[w],S=g[(w+1)%8];t(f,S,_,x),t(y,_,S,u)}f.multiplyScalar(1.18)}}function nM({face:n},e,t,i,s,r,a){let o=new Je([4873528,5596477,4150838,6449471][r%4]).multiplyScalar(.85+.3*a()),l=o.clone().multiplyScalar(1.28),c=(p,m)=>Array.from({length:6},(v,x)=>{let u=ts*(x/6+r*.13),g=s*p*(.75+.5*a());return[e+g*Math.cos(u),t+m*(.8+.4*a()),i+g*Math.sin(u)]}),d=c(1,0).map(p=>[p[0],t-.02,p[2]]),h=c(.72,s*.7),f=[e+s*.3*(a()-.5),t+s*1.05,i];for(let p=0;p<6;p++){let m=(p+1)%6;n(o,d[p],d[m],h[m],h[p]),n(l,h[p],h[m],f)}}function iM(n,e,t=[]){let{strip:i,rand:s,shore:r}=n,a=r.road;e1(n,Array.from({length:57},(d,h)=>[-21+h*.75,a(-21+h*.75)])),Si(n,"truck",e==="solar"?5.2:3.38,a(e==="solar"?5.2:3.38)+.283,-Math.PI/2);for(let d=-4;d<=4;d++){let h=d*3.99,f=a(h)-.76,p=f-1.4-s(),m=2.3+s(),v=p+.8,x=.65+s()*.45;if(e==="wind"&&d===-1){Ig(n,h,p),Si(n,"tanker",h,f-.38,Math.PI/2);continue}i(9013117,h-m*.11,.234,(v+f)/2+.04,m*.76,f-v+.08,Et.concrete),kl(n,h,p,m,1.6,x,d%2?8877930:10657415,d%3?5596009:9326916)}let o=7231,l=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;for(let d=0;d<170;d++){let h=s()*40-20,f=a(h)-3.9-s()*10.5,p=.45+s()*1.67;Yg(n,h,r.height(h,f),f,p,d,l)}let c=(d,h)=>r.height(d,h)>dn-.005&&Math.abs(h-a(d))>1.1&&!t.some(([f,p,m,v])=>d>f&&d<m&&h>p&&h<v);for(let d=0;d<300;d++){let h=s()*40-20,f=a(h)-1+s()*9.5,p=s()<.1,m=s();c(h,f)&&(p?Yg(n,h,dn,f,.45+m*.75,d,l):nM(n,h,dn,f,.06+m*.09,d,l))}}function n1({box:n,rod:e,shade:t},i,s){t(i,s,.65,.46,.65);for(let r=0;r<6;r++)n(Zg,i-.173,.305,s+(r-2.5)*.071,.422,.13,.062);n(12094291,i-.173,.462,s,.394,.205,.357);for(let r of En)n($t,i-.173+r*.13,.465,s,.021,.213,.37);for(let r=0;r<3;r++){let a=i+.142+r%2*.18,o=s+(r>1?.089:-.09);e(r===0?uo:Jg,[a,.24,o],[a,.492,o],.083);for(let l of[.293,.43,.491])e($t,[a,l,o],[a,l+.01,o],.087);e(Es,[a+.048,.493,o],[a+.048,.505,o],.015)}}function sM({box:n,rod:e,shade:t,face:i}){n(5659996,.4,.251,0,5.96,.018,1.49),t(0,0,2.54,.74,.93,.265);for(let s of En){let r=s*1.465;n(6909545,.072,.251,r,5.46,.021,.327),n($t,.072,.27,r,5.46,.025,.112),n(11121070,.072,.292,r,5.46,.024,.051);for(let a=0;a<29;a++){let o=-2.51+a*.184;n(4672329,o,.268,r,.068,.019,.247),n(Es,o,.282,r+s*.084,.033,.019,.03)}for(let a of[-2.615,2.715])n(Jg,a,.344,r,.092,.152,.158);for(let a=0;a<15;a++){let o=-2.355+a*.376;n(a%3?9211009:9803401,o,.336,s*1.212,.37,.19,.174),n(11645095,o,.445,s*1.212,.372,.038,.183),n($t,o,.332,s*1.118,.067,.087,.016);for(let l=0;l<2;l++){let c=o+l*.178-.136;i(15053892,[c,.466,s*1.13],[c+.071,.466,s*1.13],[c+.143,.466,s*1.29],[c+.072,.466,s*1.29])}}n($t,.425,.289,s*.457,5.816,.058,.111),n(Es,.425,.328,s*.457,5.816,.022,.055),n(7829876,4.71,-.064,s*.405,2.9,.058,.796,0,0,-.207),n($t,4.739,.014,s*.457,2.896,.088,.099,0,0,-.207),n(Es,4.747,.063,s*.457,2.896,.022,.064,0,0,-.207);for(let a=0;a<15;a++)n(6710626,3.43+a*.178,.213-a*.037,s*.401,.053,.063,.798,0,0,-.207);n(7039328,4.6,-.395,s*.85,2.5,.7,.1,0,0,-.207)}n(6250071,4.66,-.36,0,2.9,.5,1.62,0,0,-.207);for(let s of[-1.46,-.889,-.318,.253,.824,1.395]){n($t,s,.381,0,.144,.082,1.405),n(11359279,s,.429,0,.167,.025,1.411),n(Ih,s,.461,0,.195,.043,.479);for(let r of En)e(5727079,[s,.433,r*.633],[s,.69,r*(s>1?.392:.528)],.052,.036),n(uo,s,.673,r*(s>1?.39:.518),.168,.121,.053,r*.42)}}function rM(n){let{box:e,rod:t,shade:i,strip:s,bridge:r,rand:a,finished:o}=n;for(let l=0;l<8;l++)for(let c=0;c<8;c++){let d=new Je(9473412).multiplyScalar(.963+a()*.074);s(d,(l-3.5)*.85,.24,2.5-(c+.5)*.8125,.85,.8125,Et.slab)}o(Et.concrete,()=>{e(7039328,0,-.19,2.35,6.8,.842,.3),e(7039328,-3.25,-.19,2.085,.3,.842,.83);for(let[l,c]of[[1.665,1.67],[-2.415,3.17]])e(7039328,3.25,-.19,l,.3,.842,c)});for(let l=0;l<12;l++){let c=2.23-l*.54;Math.abs(c)<.83||(e(11643543,3.35,.24,c,.14,.075,.532),e($t,3.403,.069,c,.044,.29,.125))}e(11643543,-3.35,.24,2.085,.14,.075,.83);for(let l=0;l<16;l++){let c=(l-7.5)*.425;if(e(12037526,c,.233,2.47,.418,.091,.142),e(l%2?$t:uo,c,.282,2.506,.421,.012,.067),l%3!==0)continue;e($t,c,.12,2.557,.156,.31,.071),t($t,[c,.248,2.245],[c,.344,2.245],.049),t(uo,[c,.335,2.245],[c,.374,2.245],.077),i(c,2.245,.18,.16);for(let f of En)t(Es,[c+f*.068,.199,2.608],[c+f*.103,.265,2.537],.011,.011,5);let d=(f,p)=>Array.from({length:16},(m,v)=>[c+f*Math.cos(ts*v/16),.123+f*Math.sin(ts*v/16),p]),h=[d(.068,2.564),d(.117,2.564),d(.135,2.582),d(.135,2.636),d(.117,2.654),d(.068,2.654)];h.forEach((f,p)=>r(p===2?1580833:Ih,f,h[(p+1)%h.length]))}t1(n,[[-2.945,-4.25],[-2.945,-2.6],[-2.945,-.9],[-2.945,.7],[-2.945,1.55]],.61,!0,.24+.003);for(let l=0;l<12;l++)s(13154184,-2.95,.24+.007,1.3-l*.42,.021,.184,Et.marking);for(let l of[-2.2,2.827])Hi(n,l,-3.939,-1)}function jg(n){let{box:e,rod:t,shade:i}=n;rM(n),G_(n),iu(n,-.581,-2.91,3.997,1.467,3),iu(n,2.09,-2.91,1.103,1.046,1),Si(n,"van",-2.949,-2.23),Si(n,"forklift",2.935,-2.264,-.042),Ph(n,2.48,1.955,1.154,.493),sM(n),Cg(n,-2.04),kg(n);for(let[s,r]of[[-1.57,1.93],[1.942,-1.812]]){i(s,r,.803,.257,.66);for(let a of En)e($t,s+a*.412,.292,r,.09,.093,.291);for(let a=0;a<5;a++){let o=s+.028*(a%3);e([4675163,10179393,7831940][a%3],o,.359+a*.039,r,1.206,.033,.257)}}for(let s=0;s<3;s++)for(let r=0;r<4-s;r++){let a=.306+s*.094,o=1.743+s*.056+r*.112;t(r%2?6976887:8671297,[-.576,a,o],[.774,a,o],.054,.054,12);for(let l of[-.577,.775])t(1844261,[l-.001,a,o],[l+.001,a,o],.041,.041,12)}for(let s of[-.432,.633])for(let r of En)e($t,s,.318,1.911+r*.239,.044,.156,.028);return n1(n,1.557,1.934),new Rn(Vi([-2.04,.24,-1.22]),Vi([2.11,2.62,1.22]))}function aM(n){let{box:e,rod:t,shade:i,rand:s,strip:r,shore:a}=n;Ag(n,-5.53,-.66);let o=2.82,l=-4,c=a.road(o);n.spread(Et.gravel,10128754,n.plot(-2.98,l-.05,8.72,2.55,.45,.004),.22),r(9407616,-.175,.2365,-2.875,5.15,1.95,Et.concrete),n.track(n.sweep([[o+.3,c+.55],[o,l-.5],[o,l+.4]]),.55),n.ribbon(Et.ruts,10128754,[[o,l+.3],[o,-1],[o,2.15]],.5,.2345),n.ribbon(Et.ruts,10128754,n.sweep([[o,-2.6],[3.3,-2.22],[5.5,-2.18],[8.3,-2.18]]),.46,.2345),n.track(n.sweep([[o-.3,l-.42],[0,l-.38],[-2.7,l-.32],[-3.55,l-.24],[-3.85,l-.08]]),.26);let d=-2.93,h=8.66,f=2.5;n.fence([[o-.3,l],[d,l],[d,f],[h,f],[h,l],[o+.3,l]]),n.gate([o-.3,l],[o+.3,l],[0,1]),Hi(n,o-.62,l+.12,1),Hi(n,-2.7,-3.25,1),kl(n,1.3,-2.991,1.884,1.116,.657,13090461,6714741,!0),kl(n,-1.17,-3.116,1.67,1.25,.54,12831162,4808805),Si(n,"van",2.81,-.238),Si(n,"forklift",-2.5,-2.12,0),Pl(n,-.008,-3.024,1),Ph(n,-2.508,1.927,1.176,.542),kh(n,-1.196,-2.155),kh(n,-.696,-2.155),n1(n,-2.024,-2.17);let p=po(),m=.41,v=Math.sin(m),x=Math.cos(m);for(let g=-1;g<=1;g++)for(let y of[-1.23,1.23,4.373,7.067]){let w=g*1.31;i(y,w,1.669,.904,.68);for(let _ of En){let S=y+_*.84;e(11512219,S,.302,w,.253,.124,.287),t(Es,[S,.35,w],[S,.712,w],.034),t($t,[S,.376,w],[S,.84,w-.337],.016),e($t,S,.702,w,.05,.056,1.03,m),e($t,y,.74-_*.315*v,w+_*.315*x,2.24,.061,.058,m)}for(let _=0;_<5;_++){let S=y+(_-2)*.449;e(10924721,S,.791,w,.44,.044,.985,m);let A=new Je(2115717).multiplyScalar(.81+s()*.41);p.box(A,S,.791+.027*x,w+.027*v,.419,.012,.964,m)}}let u=new Hn({vertexColors:!0,metalness:.26,roughness:.24});return u.onBeforeCompile=g=>{g.vertexShader=`varying vec2 cell;
`+g.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      cell=vec2((abs(position.x)-.1075)/.449*6.,(position.z-.014)/1.31*18.);
    `),g.fragmentShader=`varying vec2 cell;
`+g.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 pixel=max(fwidth(cell),vec2(.001));
      vec2 lines=1.-smoothstep(.016-.5*pixel,.016+.5*pixel,abs(fract(cell+.5)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.55,.63),.47*max(lines.x,lines.y));
      diffuseColor.rgb+=vec3(.007,.014,.024)*fract(sin(dot(floor(cell),vec2(18.3,24.6)))*412.3);
    `)},n.group.add(p.mesh("Photovoltaic glass",u)),new Rn(Vi([-2.36,.24,-1.79]),Vi([2.36,1.033,1.79]))}function oM(n){let{box:e,rod:t,shade:i,group:s,shore:r}=n,a=[[-1.93,-1.139],[1.93,-1.139],[0,1.06]],o=10852990;n.spread(Et.gravel,o,n.plot(-2.75,-3.95,2.3,-2.2,.4,.012),.22);for(let[f,p]of a)n.spread(Et.gravel,o,n.plot(f-.8,p-.56,f+.8,p+.62,.35,.02),.2);n.track(n.sweep([[.75,r.road(.75)+.55],[.5,-4.3],[.08,-3.1],[0,-1.9],[0,-.6],[0,.5]]),.5),n.track(n.sweep([[0,-1.75],[-.5,-1.3],[-1.3,-1.2]]),.44),n.track(n.sweep([[0,-1.75],[.5,-1.3],[1.3,-1.2]]),.44),n.fence([[-2.42,-3.58],[-.58,-3.58],[-.58,-2.42],[-2.42,-2.42],[-2.42,-3.58]]),Hi(n,-.42,-3.7,1),kl(n,1.2,-3.29,1.35,.969,.506,10395276,4412247,!0),Si(n,"van",0,-.274),Pl(n,-1.505,-3.024,3),Ph(n,-1.452,1.639,1.014,.462),kh(n,.719,-2.427),kh(n,1.212,-2.427);let l=14934222,c=po();for(let f=0;f<3;f++){let p=f*ts/3,m;for(let[v,x,u,g]of[[.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],[.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]]){let y=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([w,_])=>{let S=u+x*w;return[S*Math.cos(p)-v*Math.sin(p),S*Math.sin(p)+v*Math.cos(p),g*(_-w*.69)+v*.026]});m&&c.bridge(v>1.14?12538944:l,m,y),m=y}}c.rod(l,[0,0,-.07],[0,0,.078],.117,.105,16),c.rod(l,[0,0,.078],[0,0,.17],.105,.032,16);let d=c.mesh("Rotor",new Hn({vertexColors:!0,side:ln,roughness:.42})),h=s.userData.rotors=[];for(let[f,p]of a){i(f,p,.65,.62,.76),t(11644313,[f,.238,p],[f,.304,p],.373,.325,18),t($t,[f,.303,p],[f,.356,p],.15,.14,16),t(l,[f,.35,p],[f,2.522,p],.123,.063,20),t(pu,[f,.35,p],[f,.52,p],.127,.122,20),e($t,f,.44,p+.122,.083,.18,.018);for(let x=0;x<3;x++)e(Es,f,.319+x*.019,p+.225-x*.028,.139,.019,.055);e(l,f,2.522,p-.043,.213,.187,.462),e(5406076,f,2.522+.03,p-.276,.183,.048,.008);for(let x=0;x<5;x++)e($t,f,2.522+.095,p-.211+x*.024,.137,.006,.012);let v=d.clone();v.position.set(f,2.522,p+.236),h.push(v),s.add(v)}return new Rn(Vi([-3.19,.24,-1.43]),Vi([3.19,3.79,1.48]))}function i1(n){let e=new wt;e.name="Shore \xB7 "+n;let t=5649,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=W_(n),r=po(),a=po(),o=$g(),l=$g(!0),c=J_(),d={...r,shade:o.shade,glow:l.shade,lamps:a,group:e,rand:i,batch:po,finish:Gg(n),surface:Et,shore:s,wire:c,plot:Z_,sweep:tM};d.pennant=(p,m,v,x)=>Ph(d,p,m,v,x),d.track=(p,m,v)=>t1(d,p,m,v),d.spread=(p,m,v,x)=>j_(d,p,m,v,.2335,x),d.ribbon=(p,m,v,x,u,g)=>aa(d,p,m,v,x,u,g),d.fence=p=>K_(d,p),d.gate=(p,m,v)=>Q_(d,p,m,v),d.sentry=(p,m)=>eM(d,p,m),q_(d,s),Y_(d,s);let h={wind:oM,solar:aM,sam:Hg,laser:Vg}[n]??jg;e.userData.photoBounds=h(d),h!==jg&&(s.walls.forEach(p=>Qg(d,p)),iM(d,n,s.clear)),e.userData.shoreline={map:s.map,box:s.box};let f=a.mesh("Workshop lights",new Zn({vertexColors:!0,toneMapped:!1}));return e.add(r.mesh("Waterfront",Gg(n)),o.mesh(),f,l.mesh()),c.count()&&e.add(c.mesh()),uu(e,0,0),e}function uu(n,e,t=0){V_(n.getObjectByName("Relief pennant").geometry,e),n.userData.rotors?.forEach((s,r)=>{s.rotation.z=.54+r*1.12-e*(.43+r*.019)}),n.userData.animate?.(e,t),n.getObjectByName("Workshop lights").material.color.setScalar(.29+t*.93);let i=n.getObjectByName("Apron light");i.visible=t>0,i.material.opacity=t}function lM(){let n=new Uint8Array(65536),e=91573;for(let i=0;i<n.length;++i)e=Math.imul(1664525,e)+1013904223>>>0,n[i]=e>>>24;let t=new oi(n,256,256,xs);return t.wrapS=t.wrapT=ai,t.magFilter=Wt,t.minFilter=Bi,t.generateMipmaps=!0,t.needsUpdate=!0,t}var s1=`
uniform vec3 sun;
uniform sampler2D noiseMap;
uniform float t, weather;
uniform int climate;
const int CLEAR=1, OVERCAST=2;
float grain(vec2 p){ return texture2D(noiseMap,(p+.5)/256.).r; }
float smoothGrain(vec2 p){
  vec2 f=fract(p);
  return grain(floor(p)+f*f*(3.-2.*f));
}
float day(){ return smoothstep(-.17,.23,sun.y); }
float dusk(){ return smoothstep(-.21,-.025,sun.y)*(1.-smoothstep(.018,.34,sun.y)); }
vec3 directColor(){
  return mix(vec3(1.,.21,.024),vec3(1.,.94,.8),smoothstep(.01,.33,sun.y));
}
vec3 sky(vec3 ray){
  float h=max(0.,ray.y);
  float g=clamp(dot(ray,sun),0.,1.);
  if(climate==OVERCAST){
    // A low opening in the cloud deck also lights the grazing wave faces.
    vec3 light=mix(vec3(.112,.154,.212),vec3(.85,.94,1.02),exp(-h*11.));
    return light+vec3(.76,.72,.66)*pow(g,5.)*(.36+exp(-h*7.));
  }
  if(climate==CLEAR){
    vec3 light=mix(vec3(.032,.148,.376),vec3(.53,.686,.856),exp(-h*9.6));
    return light+vec3(1.,.96,.84)*(.19*pow(g,9.)+.85*pow(g,220.)+2.6*pow(g,2000.));
  }
  vec3 zenith=mix(vec3(.001,.004,.017),vec3(.014,.095,.32),day());
  vec3 haze=mix(vec3(.019,.036,.076),vec3(.52,.72,.91),day());
  // Low sunlight warms the horizon first. Keep the upper sky cool and
  // carry a narrow band of pink into the shadow opposite the sun.
  vec3 amber=mix(vec3(.26,.175,.175),vec3(1.32,.39,.098),pow(g,4.));
  vec3 light=mix(zenith,haze,exp(-h*6.8));
  vec3 sunset=mix(vec3(.042,.079,.166),amber,exp(-h*9.));
  sunset+=vec3(.105,.029,.02)*h*18.*exp(-h*9.);
  light=mix(light,sunset,dusk());
  light+=directColor()*smoothstep(-.16,.1,sun.y)
    *(.23*pow(g,10.)+.82*pow(g,180.)+2.3*pow(g,2200.));
  return light;
}
vec3 seaBody(){
  if(climate==CLEAR) return vec3(.012,.049,.094);
  if(climate==OVERCAST) return vec3(.022,.046,.067);
  return mix(vec3(.001,.009,.022),vec3(.008,.041,.072),day());
}
// Both the finite wave mesh and the background approach the same distant
// water color. The edge of the grid is never the geometric horizon.
vec3 seaHaze(vec3 ray){
  vec3 horizon=sky(normalize(vec3(ray.x,.04,ray.z)));
  float veil=climate==OVERCAST?.39:climate==CLEAR?.225:.2;
  // Long bands of wind remain just visible on a tall screen, where
  // the final few degrees of sea can occupy dozens of pixels.
  vec2 bands=ray.xz*(93.-405.*ray.y)+vec2(.003,.014)*t;
  float surface=(grain(bands)-.5)*smoothstep(.002,.048,-ray.y);
  return mix(seaBody(),horizon,veil+.19*exp(55.*min(0.,ray.y)))*(1.+.26*surface);
}
`,cM=s1+`
varying vec3 direction;
const mat2 turn=mat2(1.64,1.23,-1.23,1.64);
float cumulus(vec2 p){
  float v=.48*smoothGrain(p);
  p=turn*p; v+=.26*smoothGrain(p);
  p=turn*p; v+=.14*smoothGrain(p);
  p=turn*p; v+=.075*grain(p);
  p=turn*p; v+=.045*grain(p);
  return v;
}
vec3 stormClouds(vec3 ray,vec3 light,float g){
  vec2 wind=vec2(.019,.005)*t;
  vec2 uv=ray.xz/(ray.y+.105);
  // Thin streaks above a ragged lower deck. Slightly different speeds
  // let the brighter layer show through shifting gaps in the clouds.
  vec2 high=uv*vec2(.67,2.6)+wind*1.4;
  float veil=.64*smoothGrain(high)+.36*grain(turn*high);
  vec3 silver=vec3(1.19,1.25,1.32)+vec3(.67,.58,.46)*g*g;
  light=mix(light,silver,smoothstep(.38,.84,veil)*.65*smoothstep(.0,.046,ray.y));
  vec2 p=uv*vec2(1.47,2.3)+wind+vec2(31.,14.);
  float density=cumulus(p);
  float opening=smoothstep(.005,.14,ray.y);
  float cover=smoothstep(.435,.785,density+.275*opening);
  vec2 q=p+.32*(sun.xz-ray.xz*sun.y);
  float shade=.65*smoothGrain(q)+.35*smoothGrain(turn*q);
  vec3 base=mix(vec3(.28,.343,.41),vec3(.061,.086,.122),
                smoothstep(.28,.76,.57*density+.43*shade));
  float rim=(1.-cover)*(.36+.6*g*g)+.24*max(0.,density-shade);
  return mix(light,base+silver*rim,cover*smoothstep(.002,.035,ray.y));
}
// Stereographic projection avoids a seam through the star field. The
// footprint keeps the smallest stars visible as the camera moves.
vec3 stars(vec3 ray){
  vec2 p=ray.xz*154./(1.+max(0.,ray.y));
  vec3 seed=fract(floor(p).xyx*vec3(.1031,.1030,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  vec3 r=fract((seed.xxy+seed.yzz)*seed.zyx);
  vec2 delta=fract(p)-(.24+.52*r.xy);
  float size=clamp(length(dFdx(p))*.62,.041,.135);
  float power=smoothstep(.974,1.,r.z);
  vec3 tint=mix(vec3(.48,.7,1.),vec3(1.,.78,.55),r.x);
  return tint*power*power*exp(-dot(delta,delta)/(size*size));
}
void main(){
  vec3 ray=normalize(direction);
  float g=clamp(dot(ray,sun),0.,1.);
  vec3 rgb=sky(ray);
  float horizonWidth=max(.0008,fwidth(ray.y));
  float lit=smoothstep(-.042,.025,sun.y);
  if(climate!=OVERCAST)
    rgb+=directColor()*14.*smoothstep(.999956,.999979,g)*lit*smoothstep(-.002,.002,ray.y);
  if(sun.y<-.065){
    rgb+=stars(ray)*(1.-smoothstep(-.22,-.065,sun.y))*smoothstep(.012,.19,ray.y);
  }
  if(ray.y>.001 && weather>.0 && climate==OVERCAST){
    rgb=stormClouds(ray,rgb,g);
  }else if(ray.y>.001 && weather>.0){
    vec2 uv=ray.xz/(ray.y+.095);
    vec2 wind=vec2(.008,.002)*t;
    vec2 high=uv*vec2(1.36,4.9)+wind*1.5;
    high+=.43*vec2(grain(high*1.8),grain(high*2.3+9.));
    float veil=smoothstep(.45,.9,.52*smoothGrain(high)+.31*grain(turn*high)+.17*grain(high*4.));
    vec3 tint=mix(vec3(.039,.068,.12),vec3(1.12,1.22,1.38),day());
    vec3 bounce=vec3(1.,.24,.05)*dusk()*(.23+.85*g);
    tint=mix(tint,vec3(.12,.068,.13),dusk())+bounce;
    rgb+=tint*.115*veil*smoothstep(.012,.19,ray.y);
    // A second, lower bank has an irregular silhouette and fades into
    // the marine haze. Project it radially so it wraps all bearings.
    vec2 bank=ray.xz*(13.+33.*ray.y)+wind*.6;
    float crest=.47*smoothGrain(bank)+.28*smoothGrain(turn*bank)
      +.16*grain(bank*5.)+.09*grain(turn*bank*7.);
    float depth=crest-5.3*ray.y;
    float distant=smoothstep(.195,.392,depth)*smoothstep(.001,.021,ray.y);
    vec3 base=mix(vec3(.007,.013,.034),vec3(.12,.2,.31),day());
    base=mix(base,vec3(.078,.069,.094),dusk());
    rgb=mix(rgb,mix(tint,base,smoothstep(.24,.56,depth)),distant*(climate==CLEAR?.28:.64));
    // Offset the density sample toward the sun to light the exposed edges.
    vec2 p=uv*1.92+wind+vec2(18.4,11.);
    p+=.28*vec2(grain(p*2.1),grain(p*1.9+43.));
    float density=cumulus(p);
    vec2 q=p+.23*(sun.xz-ray.xz*sun.y);
    float shade=.62*smoothGrain(q)+.38*smoothGrain(turn*q);
    float edge=clamp(.46+3.1*(density-shade)-1.75*(density-.57),0.,1.);
    vec3 cloud=mix(base,tint,edge*.91)+bounce*.08;
    cloud+=directColor()*lit*pow(g,17.)*(.06+.92*edge);
    if(climate==CLEAR) density-=.16;
    float cover=smoothstep(.454,.665,density)*smoothstep(.023,.145,ray.y);
    rgb=mix(rgb,cloud,cover*.96);
  }
  rgb=mix(seaHaze(ray),rgb,smoothstep(-horizonWidth,horizonWidth,ray.y));
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,r1=`
uniform float t, weather;
// Analytic gradients follow the displaced swell even on the coarser grid.
vec3 wave(vec2 p,vec2 k,float speed,float amplitude){
  float phase=dot(p,k)+t*speed;
  return amplitude*vec3(sin(phase),k*cos(phase));
}
vec3 oceanSwell(vec2 p){
  float range=length(p);
  vec3 w=wave(p,vec2(1.17,1.53),.86,.032)
        +wave(p,vec2(-1.86,.94),.96,.018)
        +wave(p,vec2(2.48,2.76),1.25,.015)
        +wave(p,vec2(-1.29,4.17),1.38,.011);
  w+=(wave(p,vec2(6.8,-3.28),-1.78,.006)
     +wave(p,vec2(4.14,8.3),1.97,.004))*(1.-smoothstep(6.,13.,range));
  w*=(.79+.21*weather)*(1.-smoothstep(9.,31.,range));
  return w;
}`,dM=r1+`
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=position.xz;
  vec3 w=oceanSwell(p);
  slope=w.yz;
  point=vec3(p.x,w.x,p.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
}`,hM=s1+`
uniform vec3 eye;
uniform float underway;
uniform vec2 sprayOffset, ridgeOffset, rippleOffset;
#ifdef PHOTO_SEA
  uniform float vessel, variation;
  uniform bool highBackdrop;
  uniform vec2 drift;
  // A shore scene charts its own bed in local XZ: see shoreline() in
  // shore-scene.js. Red is the height of the ground, green the distance to
  // the nearest wall face, and blue is 0 at a wall and 1 on open shore.
  uniform float shoreline;
  uniform sampler2D coastMap;
  uniform vec4 coastBox;
  // Perspective on two flat layers below the subject. Projecting the view
  // ray keeps both layers steady as the close-water mesh ripples underneath.
  vec3 flightBackdrop(vec3 sea, vec3 view) {
    vec2 ray=view.xz/max(view.y,.08);
    vec2 ocean=eye.xz-ray*eye.y;
    vec2 current=ocean*vec2(.68,.95)+vec2(0.,drift.x);
    float bank=smoothGrain(current);
    float streak=grain(current*vec2(7.,23.)+bank*2.);
    float daylight=day();
    vec3 distant=mix(vec3(.003,.014,.028),vec3(.042,.112,.155),daylight);
    distant*=.78+.29*bank+.15*streak;
    // Keep a hint of glitter, without the large foreground wave facets.
    vec3 below=mix(distant,min(sea,vec3(.72)),.21);
    vec3 haze=mix(vec3(.013,.029,.056),vec3(.32,.52,.72),daylight);
    haze=mix(haze,vec3(.49,.25,.17),.47*dusk());
    below=mix(below,haze,.065+.17*(1.-view.y));

    // Broken strands of cloud pass closer and a little faster than the sea.
    vec2 uv=(eye.xz-ray*(eye.y-1.25))*vec2(.45,.73)+vec2(0.,drift.y);
    float base=smoothGrain(uv);
    vec2 curl=vec2(smoothGrain(uv*2.),smoothGrain(uv*2.+37.))-.5;
    float thread=smoothGrain(uv*vec2(3.,5.)+curl*1.5);
    float tuft=grain(uv*vec2(13.,21.)+curl*3.);
    float density=.55*base+.28*thread+.12*tuft+.05*grain(uv*55.);
    float veil=smoothstep(.58,.88,density);
    vec3 wisp=mix(vec3(.045,.07,.11),vec3(.48,.59,.68),daylight);
    wisp+=directColor()*(.11+.23*thread)*daylight;
    return mix(below,wisp,veil*.38);
  }
#endif
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=point.xz;
  vec3 view=normalize(eye-point);
  float dist=length(eye-point);
  vec2 flow=p+vec2(.055,.32)*t;
  #ifdef PHOTO_SEA
    // Offset the fine texture, never the displacement shared by contact shadows.
    flow+=variation*vec2(4.81,-3.65);
  #endif
  vec2 swell=vec2(smoothGrain(flow*vec2(1.7,3.6)),smoothGrain(flow*2.8+7.));
  vec2 ripple=flow+.11*swell;
  mat2 rotate=mat2(.86,.51,-.51,.86);
  float chop=.013*(swell.x-.5)+.005*(smoothGrain(rotate*ripple*vec2(6.,11.))-.5)
    +.0024*(smoothGrain((p+vec2(-.1,.21)*t)*vec2(18.,28.))-.5)
    +.0009*(grain(rotate*ripple*vec2(47.,84.))-.5);
  if(climate!=0){
    vec2 gust=rotate*(p+vec2(.14,.37)*t)+.055*swell;
    chop+=(grain(gust*vec2(7.,41.))-.5)*(.5+swell.y)*(climate==OVERCAST?.0021:.0013);
  }
  vec3 surface=vec3(p.x,chop,p.y);
  vec3 fine=cross(dFdx(surface),dFdy(surface));
  fine/=max(abs(fine.y),.000000001);
  vec2 grad=slope-clamp(fine.xz,-.32,.32)*(1.-.87*smoothstep(8.,64.,dist));
  // Once individual ripples become subpixel, keep bands of wind-driven
  // roughness across the swell instead of reflecting a flat sheet of sky.
  float offshore=smoothstep(9.,37.,dist);
  vec2 streak=p*(130./(length(p)+15.))+vec2(.06,.19)*t;
  vec2 facets=vec2(grain(streak),grain(streak*2.3+23.))-.5;
  grad+=offshore*facets*vec2(.21,.29)*(.74+.26*weather);
  // Irregular wave trains break up the reflection of the sky. Keep the
  // fine texture stable by translating in the repeating noise tile.
  vec2 wind=rotate*p;
  #ifdef PHOTO_SEA
    wind+=variation*vec2(-2.81,1.74);
  #endif
  float gusts=grain((wind+vec2(.018,.086)*t)*vec2(.93,3.7)+swell*.47);
  vec2 field=wind+vec2(.22,.13)*swell+.026*facets;
  float ridges=grain(field*vec2(13.,54.)+ridgeOffset)-.5;
  float whiskers=grain(field*vec2(35.,105.)+rippleOffset+swell)-.5;
  float windStrength=(.44+.73*gusts)*(.85+.36*weather);
  grad+=windStrength*(vec2(.12,.27)*ridges+vec2(-.14,.17)*whiskers);
  vec3 n=normalize(vec3(-grad.x,1.,-grad.y));
  vec3 reflected=reflect(-view,n);
  float nv=clamp(dot(n,view),0.,1.);
  // The visible area of each pixel grows rapidly toward the horizon.
  // Blend the mirror reflection with the average of many rough facets there.
  float haze = smoothstep(7.,32.,dist);
  float roughEye=mix(nv,clamp(view.y+.16,0.,1.),haze*.78);
  float fresnel=.024+(.74-.43*offshore)*pow(1.-roughEye,5.);
  vec3 deep=seaBody();
  float height=smoothstep(-.051,.068,point.y+chop);
  vec3 scatter=vec3(.004,.084,.084)*height*height*(.18+.82*day())*(1.-.65*dusk());
  if(climate==CLEAR){
    scatter=vec3(.005,.043,.056)*height*height;
  }else if(climate==OVERCAST){
    scatter=vec3(.022,.061,.072)*height*height;
  }
  vec3 water=mix(deep*(.65+.58*swell.y)+scatter,sky(reflected),fresnel);
  #ifdef PHOTO_SEA
    // Aerial views see less of the horizon. Keep the diffuse skylight and
    // small facet reflections visible even outside the direct sun path.
    vec3 body=mix(vec3(.012,.052,.089),vec3(.025,.099,.129),.21+.46*height+.25*swell.y);
    body*=vec3(1.-.12*variation,1.+.19*variation,1.-.084*variation);
    vec3 ambient=mix(vec3(.35,.56,.79),vec3(.58,.63,.68),weather);
    float face=dot(n,normalize(vec3(sun.x,.26,sun.z)));
    float flecks=smoothstep(.22,.59,1.-nv+.23*(ridges+whiskers));
    vec3 diffuse=body*(.66+.38*face+.21*gusts+.37*ridges+.25*whiskers);
    diffuse+=ambient*(.026+.054*flecks+.13*pow(flecks,6.));
    water=mix(water,diffuse+sky(reflected)*fresnel,.85*day());
  #endif
  // A narrow broken glitter path sits inside a softer cone of glare.
  float g=clamp(dot(reflected,sun),0.,1.);
  float glint=4.6*pow(g,1300.)+24.*pow(g,10500.);
  if(climate==OVERCAST) glint=.26*pow(g,32.);
  glint*=mix(.18,1.3,smoothstep(.25,.76,swell.x+facets.y*offshore));
  water+=directColor()*smoothstep(-.024,.063,sun.y)*glint*(.23+fresnel);
  float aft=2.52-p.y;
  float x=abs(p.x);
  vec2 washUV=p+vec2(0.,t*.76);
  float rolling=grain(washUV*vec2(5.,3.));
  float bubbles=.52*rolling+.31*grain(washUV*vec2(17.,13.))+.17*grain(flow*63.);
  float width=min(.51,max(0.,aft*.4))+max(0.,aft-2.8)*.26;
  // Fracture the wash into short crests and leave gaps behind the bow.
  float spray=grain(rotate*p*vec2(56.,85.)+sprayOffset+.68*facets);
  float edge=x-width+.21*(rolling-.5)+.071*(spray-.5)+.064*ridges;
  float bow=(1.-smoothstep(.012,.19+.019*max(aft,0.),abs(edge)))*smoothstep(-.08,.48,aft);
  float wash=(1.-smoothstep(.14,.45+.075*max(0.,aft),x))*smoothstep(4.2,5.,aft);
  float trailing=.5*(1.-smoothstep(.01,.25,abs(edge+.43)))*smoothstep(3.,6.,aft);
  float froth=(bow+.89*wash+trailing)*(1.-smoothstep(5.,23.,aft))*underway;
  if(underway>.5){
    // Break the outer lip of the bow wave into short crests. Two streams
    // of churn behind the stern spread and merge into the existing wake.
    float lip=edge-.108-.14*(bubbles-.5);
    float crest=1.-smoothstep(.016,.13,abs(lip));
    crest*=smoothstep(.02,.42,aft)*(1.-smoothstep(1.3,3.6,aft));
    float behind=max(0.,aft-4.65);
    float stream=abs(x-.195-.033*behind+.23*(rolling-.5));
    float churn=1.-smoothstep(.014,.19+.047*behind,stream);
    churn*=smoothstep(0.,.46,behind)*(1.-smoothstep(1.,8.,behind));
    froth*=1.-.24*wash*(1.-rolling);
    froth+=.64*crest*(.4+height)+.53*churn;
  }
  float foam=smoothstep(.65,1.14,.7*froth+bubbles)*min(1.,froth*2.);
  foam+=smoothstep(.64,.86,bubbles)*smoothstep(.027,.06,point.y)*.7;
  float lace=.38*rolling+.33*bubbles+.29*spray;
  float churnLight=smoothstep(.23,.65,lace+.18*ridges+.15*whiskers);
  foam*=.26+.81*churnLight;
  #ifdef PHOTO_SEA
    foam+=smoothstep(.51,.78,.43*ridges+.32*whiskers+.51*spray)
         *smoothstep(.37,.74,height)*(.34+.45*weather);
  #endif
  float keel=length(vec2(x,max(0.,abs(p.y)-1.65)));
  // Let the rippled surface break up the dark reflection near a vessel.
  // Integrate the hull and deckhouse as two broad forms in water coordinates.
  // Skip this work offshore and on the empty sea in the coastal shot.
  #ifdef PHOTO_SEA
    bool hullVisible=vessel>.5;
  #else
    bool hullVisible=underway>.5;
  #endif
  if (hullVisible && keel<6.) {
    vec2 ray=reflected.xz/max(.097,reflected.y);
    vec2 hullPoint=p+ray*.18;
    vec2 deckPoint=p+ray*.62;
    float body=length(vec2(hullPoint.x,max(0.,abs(hullPoint.y)-1.88)));
    float cabin=length(vec2(deckPoint.x,max(0.,abs(deckPoint.y-.19)-.79)));
    float chips=.045+.17*(1.-nv)+.21*abs(rolling-.5);
    float shade=1.-smoothstep(.44-chips,.55+chips,body);
    shade=max(shade,.73*(1.-smoothstep(.27-chips,.37+chips,cabin)));
    float flicker=smoothstep(.065,.52,abs(reflected.y))*.32+.55;
    vec3 steel=mix(vec3(.006,.011,.021),vec3(.043,.067,.083),day());
    water=mix(water,steel*(.64+.82*rolling),shade*flicker*(1.-smoothstep(2.,5.,keel)));
    water*=.3+.7*smoothstep(.38,1.12,keel);
  }
  #ifdef PHOTO_SEA
    vec2 chart=(p-coastBox.xy)/(coastBox.zw-coastBox.xy);
    if(shoreline>.5 && chart.x>0. && chart.x<1. && chart.y>0. && chart.y<1.) {
      vec4 coast=texture2D(coastMap,chart);
      float depth=point.y+chop-(coast.r*1.28-1.);
      float broken=.48*rolling+.32*spray+.20*swell.y;
      float cluster=smoothstep(.32,.69,.65*bubbles+.35*spray+.1*(height-.5));
      if(coast.b>.01 && depth<.6){
        // Over a shelving bed the sand shows through, paler as it shoals.
        float shoal=1.-smoothstep(.0,.5,depth+.05*(broken-.5));
        vec3 bed=mix(vec3(.02,.115,.125),vec3(.31,.32,.24),shoal*shoal*shoal);
        bed*=mix(.1,1.,day())*(.84+.3*broken);
        water=mix(water,bed,coast.b*shoal*(.5+.38*shoal));
        // Swash at the water's edge, then one or two lines of surf that
        // run in over the shallows.
        float lip=.016+.026*(broken-.5);
        float washLine=1.-smoothstep(.004,.034,abs(depth-lip));
        float scum=1.-smoothstep(.0,.1,depth);
        float roller=smoothstep(.72,.97,sin(depth*34.+t*1.3+5.*rolling+2.*swell.x));
        roller*=smoothstep(.03,.07,depth)*(1.-smoothstep(.16,.34,depth));
        foam+=coast.b*cluster*(.8*washLine+.42*scum+.5*roller);
      }
      float gap=coast.g*1.65;
      if(gap<1.6){
        // Project the reflected ray onto the coping. Let wavelets break
        // up the vertical bands of wet stone and rust below the apron.
        vec2 texel=.2/(coastBox.zw-coastBox.xy);
        vec2 outward=vec2(
          texture2D(coastMap,chart+vec2(texel.x,0.)).g-texture2D(coastMap,chart-vec2(texel.x,0.)).g,
          texture2D(coastMap,chart+vec2(0.,texel.y)).g-texture2D(coastMap,chart-vec2(0.,texel.y)).g);
        outward/=max(.0001,length(outward));
        float walled=1.-coast.b;
        float toward=-dot(reflected.xz,outward);
        float run=max(.0,toward)*.26/max(.18,reflected.y);
        float reach=.09+run*(.45+broken);
        float reflection=(1.-smoothstep(.0,reach,gap))*smoothstep(-.22,.4,toward);
        vec3 wet=mix(vec3(.025,.041,.046),vec3(.28,.23,.155),broken*broken);
        wet*=mix(.12,1.,day());
        water=mix(water,wet,walled*(.42+.36*broken)*reflection);
        water*=mix(1.,.71+.29*smoothstep(.015,.17,gap),walled);
        // Broken bands of wash on crests, with sparse bubbles in the troughs.
        float lip=.024+.096*height+.044*(broken-.5);
        float washLine=1.-smoothstep(.012,.072,abs(gap-lip));
        float scum=1.-smoothstep(.018,.205,gap);
        foam+=walled*cluster*(.69*washLine+.31*scum);
      }
    }
  #endif
  water+=vec3(.018,.067,.071)*froth*(.2+.8*day());
  vec3 white=mix(vec3(.062,.12,.172),vec3(.72,.84,.95),day())+vec3(.31,.085,.014)*dusk();
  white*=.75+.25*smoothstep(.02,.6,sun.y);
  water=mix(water,white*(.39+.61*lace),min(foam,1.)*(.35+.65*churnLight));
  // The closest far clip in the gallery is just over 100 local units.
  // Dissolve the last ripple before that plane, even on a tall phone.
  float farSea=smoothstep(16.,92.,dist);
  float textureBand=grain(p*vec2(.86,3.54)+swell)-.5;
  vec3 distant=seaHaze(-view)*(1.+.18*(1.-farSea)*textureBand);
  water=mix(water,distant,farSea);
  #ifdef PHOTO_SEA
    if(highBackdrop) water=flightBackdrop(water,view);
  #endif
  gl_FragColor=vec4(water,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function a1(n,{aerial:e=!1,shadow:t}={}){let i={noiseMap:{value:lM()},t:{value:0},weather:{value:1},underway:{value:1},sprayOffset:{value:new Fe},ridgeOffset:{value:new Fe},rippleOffset:{value:new Fe},climate:{value:0},sun:{value:new $},eye:{value:new $}};e&&Object.assign(i,{highBackdrop:{value:!1},drift:{value:new Fe},shoreline:{value:0},coastMap:{value:null},coastBox:{value:new Kt(0,0,1,1)},vessel:{value:0},variation:{value:0}});let s=new li(2,2,192,192).rotateX(-Math.PI/2),r=s.attributes.position,a=h=>h*(10+350*h**8);for(let h=0;h<r.count;h++)r.setXYZ(h,a(r.getX(h)),0,a(r.getZ(h)));let o=new ot(s,new Qt({uniforms:i,defines:e?{PHOTO_SEA:1}:{},vertexShader:dM,fragmentShader:hM}));t&&(t.material.onBeforeCompile=h=>{h.uniforms.t=i.t,h.uniforms.weather=i.weather,h.vertexShader=r1+`
`+h.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=oceanSwell(position.xz).x;`)});let l=new bt;l.setAttribute("position",new st([-1,-1,0,3,-1,0,-1,3,0],3)),l.setIndex([0,1,2]);let c=new ot(l,new Qt({uniforms:i,depthWrite:!1,fragmentShader:cM,vertexShader:`varying vec3 direction;
      void main(){
        vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        vec2 slope=(position.xy+projectionMatrix[2].xy)/scale;
        direction=vec3(slope,-1.)*mat3(modelViewMatrix);
        gl_Position=vec4(position.xy,.999998,1.);
      }`}));c.name="Marine sky",c.frustumCulled=!1,c.renderOrder=1,c.visible=o.visible=!1,n.add(o,c);let d=new Wn;return function(f,p,m,v,x,u){if(c.visible=o.visible=!!f,!f)return;let g=f.model;o.position.copy(f.p),o.quaternion.copy(g.quaternion),o.scale.copy(g.scale),c.position.copy(p.position),c.quaternion.copy(g.quaternion),d.copy(g.quaternion).invert(),i.eye.value.copy(p.position).sub(f.p).applyQuaternion(d).divideScalar(g.scale.x),i.sun.value.copy(m).applyQuaternion(d),i.t.value=v/(e?3.8:92);let y=i.t.value;if(i.sprayOffset.value.set(-.51*.76*56*y%256,.86*.76*85*y%256),i.ridgeOffset.value.set(.018*13*y%256,.086*54*y%256),i.rippleOffset.value.set(.018*35*y%256,.086*105*y%256),i.weather.value=Number(x||0),i.climate.value=u==="clear"?1:u==="overcast"?2:0,i.underway.value=f.moving?1:0,e){let w=!f.shore&&(f.hull??f.moving);i.highBackdrop.value=!!f.highBackdrop,f.highBackdrop&&i.drift.value.set(v*.32%256,v*.56%256);let _=f.shore&&f.coast;i.shoreline.value=_?1:0,_&&(i.coastMap.value=_.map,i.coastBox.value.fromArray(_.box)),i.vessel.value=w?1:0,i.variation.value=w&&Number.isFinite(f.variant)?gn.clamp(f.variant,0,1)-.5:0,w||(i.underway.value=0)}}}var fM={sam:{kind:"HQ-9B surface-to-air missile battery",look:[["Launchers","Four 8x8 transporter-erector-launchers, each raising four canisters at the rear. Erected canisters mean the battery is ready to fire."],["Engagement radar","One HT-233 phased-array radar on its own truck, at the centre of the site: a flat face leaning back, slewing toward its sector."],["Acquisition radar","A tall, narrow planar antenna turning continuously on a mast, on its own 6x6 truck. It is what detects an aircraft before the battery engages."],["Layout","Launchers spread round the radar behind blast walls, tied to a command post and generator by cable."]]},laser:{kind:"Laser dazzling site",look:[["Beam director","A slit dome on the operations building. The slit opens toward the satellite it is tracking."],["Tracking dome","A second, smaller dome: the optical tracker that holds the beam on a passing satellite."],["Cooling plant","Chillers and tanks beside the building. A laser of this power needs them; a ground station does not."],["The beam","It fires for part of each tracking cycle: faint by day, bright after dark. Between firings the site could pass for an observatory."]]}};function Bl(n){return n.kind==="asat_laser"?"laser":n.kind==="sam"&&/HQ-9/.test(n.name||"")?"sam":null}function mu(n){return[...n.threats,...n.asat].filter(Bl).map(e=>({site:e,scene:Bl(e)}))}function o1(n,{world:e,clock:t,initial:i}){let s=mu(e),r=Z=>String(Z??"").replace(/[&<>"']/g,X=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[X]);n.classList.add("wf-sites");let a=document.createElement("div");a.className="sites-scene",a.innerHTML='<div class="sites-caption"><small></small><h3></h3><p></p></div><div class="sites-controls"><span>Drag to turn \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let o=document.createElement("div");o.className="sites-notes";let l=document.createElement("nav");l.setAttribute("aria-label","OPFOR sites"),n.append(a,o,l);let c;try{c=new ys({antialias:!0})}catch{}c||(a.querySelector(".sites-controls span").textContent="The 3D view needs WebGL.");let d=new Fi,h=new nn(30,1,.05,200),f=new Vs(13624565,7170652,1),p=new Ui(16772304,3);p.castShadow=!0,p.shadow.mapSize.set(2048,2048),p.shadow.bias=-15e-5,p.shadow.normalBias=.004,Object.assign(p.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:40}),p.shadow.camera.updateProjectionMatrix();let m=new ot(new li(12,12,120,120).rotateX(-Math.PI/2),new ul({color:466224,depthWrite:!1}));m.position.y=.008,m.receiveShadow=!0,d.add(f,p,p.target,m);let v=a1(d,{aerial:!0,shadow:m}),x=new Mn,u=new $,g=new $;d.fog=new Jo(10470360,30,120),c&&(c.shadowMap.enabled=!0,c.shadowMap.type=hr,c.toneMapping=Qi,c.outputColorSpace=Jt,c.domElement.setAttribute("aria-label","Three-dimensional view of the site. Drag to turn, scroll to zoom."),c.domElement.tabIndex=0,a.prepend(c.domElement));let y=new Map,w=new $,_=new Je(10470360),S=new Je(462102),A=new Je,I=new Je(10470360);d.background=I;let b=performance.now(),E=matchMedia("(prefers-reduced-motion: reduce)"),P=null,R=null,M=.7,C=.42,D=1,L=9,O=0,B=-1/0,U=null,V=!1;function H(Z){if(V||(O=requestAnimationFrame(H),!c||!R||document.hidden||Z-B<1e3/30))return;B=Z;let X=fh(P.site.lat,P.site.lon,Date.parse(e.epoch)+t.t*1e3),ue=X.y,fe=gn.smoothstep(ue,-.09,.12),Re=1-gn.smoothstep(ue,.02,.4),ye=E.matches?0:(Z-b)/1e3;uu(R,t.t+ye,1-fe),p.position.set(X.x,Math.max(.12,X.y),X.z).normalize().multiplyScalar(18).add(w),p.target.position.copy(w),p.color.setHex(16772304).lerp(A.setHex(16750421),.8*Re),p.intensity=.12+3.1*fe,f.intensity=.22+1.25*fe,I.copy(S).lerp(_,fe),d.fog.color.copy(I),c.toneMappingExposure=1+.35*(1-fe);let Te=L/D;h.position.set(w.x+Math.sin(M)*Math.cos(C)*Te,w.y+Math.sin(C)*Te,w.z+Math.cos(M)*Math.cos(C)*Te),h.lookAt(w),m.material.opacity=.27*gn.smoothstep(ue,.025,.24),v({p:u,model:x,shore:P.scene,coast:R.userData.shoreline,hull:!1,moving:!1},h,g.set(X.x,X.y,X.z).normalize(),t.t+ye,0),c.render(d,h);let Q=a.querySelector(".sites-caption p"),xe=`${Ee(t.t)} \xB7 ${fe>.6?"daylight":fe>.05?"twilight":"night"}`;Q.textContent!==xe&&(Q.textContent=xe)}function ge(){let Z=a.clientWidth,X=a.clientHeight;!c||!Z||!X||(c.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),c.setSize(Z,X,!1),h.aspect=Z/X,h.updateProjectionMatrix())}function se(){M=.7,C=.42,D=1}function pe(Z){P=Z,R&&(R.visible=!1),R=y.get(Z.scene),R||(R=i1(Z.scene),R.traverse(fe=>{fe.isMesh&&(fe.castShadow=!fe.material.transparent,fe.receiveShadow=!0)}),y.set(Z.scene,R),d.add(R)),R.visible=!0;let X=R.userData.photoBounds;X.getCenter(w),w.y=(X.min.y+X.max.y)*.35,L=X.getSize(new $).length()*1.55,se();let ue=fM[Z.scene];a.querySelector("small").textContent=ue.kind.toUpperCase(),a.querySelector("h3").textContent=Z.site.name,o.innerHTML=`<p>${r(Z.site.text||(Z.site.range_km?`Engagement reach ${Z.site.range_km} km. An aircraft inside it is at risk; the risk is shown before you task.`:""))}</p>
      <dl>${ue.look.map(([fe,Re])=>`<div><dt>${r(fe)}</dt><dd>${r(Re)}</dd></div>`).join("")}</dl>
      <p class="sites-rule">Recognition aid. The models follow published dimensions; their placement at this site is notional.</p>`;for(let fe of l.children)fe.setAttribute("aria-pressed",String(fe.dataset.id===Z.site.id))}for(let Z of s){let X=document.createElement("button");X.type="button",X.dataset.id=Z.site.id,X.innerHTML=`<span>${r(Z.site.short||Z.site.name.split(",")[0])}</span><small>${r((Z.site.name.split(",")[1]||Z.site.name).split("(")[0].trim())}</small>`,X.onclick=()=>pe(Z),l.append(X)}a.querySelector("button").onclick=se;let Ce=c?.domElement;if(Ce){Ce.addEventListener("pointerdown",Z=>{U={x:Z.clientX,y:Z.clientY,yaw:M,tilt:C},Ce.setPointerCapture(Z.pointerId)}),Ce.addEventListener("pointermove",Z=>{U&&(M=U.yaw-(Z.clientX-U.x)*.008,C=gn.clamp(U.tilt+(Z.clientY-U.y)*.006,.08,1.45))});for(let Z of["pointerup","pointercancel","lostpointercapture"])Ce.addEventListener(Z,()=>{U=null});Ce.addEventListener("wheel",Z=>{Z.preventDefault(),D=gn.clamp(D*Math.exp(-Z.deltaY*.0015),.6,4.5)},{passive:!1}),Ce.addEventListener("keydown",Z=>{let X={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[Z.key];X&&(Z.preventDefault(),Z.stopPropagation(),M+=X[0],C=gn.clamp(C+X[1],.08,1.45)),(Z.key==="+"||Z.key==="=")&&(D=Math.min(4.5,D*1.2)),Z.key==="-"&&(D=Math.max(.6,D/1.2))})}let J=new ResizeObserver(ge);return J.observe(a),s.length&&pe(s.find(Z=>Z.site.id===i)||s[0]),ge(),O=requestAnimationFrame(H),function(){if(V)return;V=!0,cancelAnimationFrame(O),J.disconnect();let X=new Set,ue=new Set;d.traverse(fe=>{fe.geometry&&X.add(fe.geometry);for(let Re of[].concat(fe.material||[]))ue.add(Re)});for(let fe of X)fe.dispose();for(let fe of ue)fe.map?.dispose(),fe.dispose();p.shadow.map?.dispose(),c?.dispose(),c?.forceContextLoss(),c?.domElement.remove()}}var pM=0,uM=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),zl=()=>globalThis.crypto?.randomUUID?.()??uM+"-"+ ++pM;var l1=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],Lh=n=>Math.max(0,Math.min(n,1));function Tn(n){let e=Lh(n);return e*e*(3-2*e)}function mM(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,Tn(a/.079)*(1-Tn((a-.104)/.129)))}let s=(r,a)=>Tn((t-r)/.082)-Tn((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function c1(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,l=a.data;function c(h,f,p,m=1,v=1){let x=Math.max(0,Math.min(i-1.001,f-e)),u=Math.max(0,Math.min(s-1.001,p-t)),g=Math.floor(x),y=Math.floor(u),w=(y*i+g)*4,_=x-g,S=u-y;for(let A=0;A<3;A++){let I=w+A,b=I+i*4;l[h+A]=o[h+A]*(1-v)+v*m*((1-S)*(o[I]*(1-_)+o[I+4]*_)+S*(o[b]*(1-_)+o[b+4]*_))}}let d=!1;return h=>{if(!h){d&&n.putImageData(r,e,t),d=!1;return}l.set(o),h(e,t,i,s,l,c),n.putImageData(a,e,t),d=!0}}function gM(n,[e,t,i,s,r]){let a=c1(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:l})=>a((o||l)&&((c,d,h,f,p,m)=>{for(let v=e-i;v<=e+i;v++){let x=(v-e)/i,u=1-x*x,g=t+x*r+Math.abs(x)*s*.42,y=g-u*s,w=g+u*s,_=y+u*s*(Math.sin((o-.5)*Math.PI)+1);for(let S=Math.floor(y-s*.63);S<=w;S++){let A=((S-d)*h+v-c)*4;if(o&&S<=_){let I=_-S,b=Math.exp(-((I/(s*.17))**2)),E=Math.sin(Math.PI*Lh(I/(2.36*s))),P=Tn((S-y+s*.63)/(s*.63))*Tn(u*4)*Tn(o*4),R=t+1.62*s+I*.44;m(A,v,R,(.56+.32*E-.38*b)*(1-.24*x*x),P)}else if(l&&S>y){let I=Tn((1.28-Math.hypot(v-e,S-t)/s)*2.7);m(A,v-l*s*.115*I,S+.36*I*Math.abs(l))}}}}))}function xM(n,[e,t,i]){let s=i[5],r=c1(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((l,c,d,h,f,p)=>{let m=a*.116,v=2.27*t;for(let x=l;x<l+d;x++){let u=(x-e)/t,g=Math.abs(u),y=Lh((1+u)/2)*(i.length-1),w=Math.floor(y),_=i[w]+(y-w)*((i[w+1]??i[w])-i[w]),S=Lh(1-(u/(.84+o*.14))**2),A=v*Math.sin(m)*S,I=_-A*.22,b=_+A*.78;for(let E=c;E<c+h;E++){let P=((E-c)*d+x-l)*4;if(E>I&&E<b){let B=(E-I)/t,U=Math.abs(Math.sin(u*14.5)),V=Tn((.048+.027*o+.021*U-(E-s)/t)*58)*Tn(B*42)*Tn((.69-g)*4)*Tn(A/(t*.13)),H=S*(.76+.22*U)*(1-.23*u),ge=Tn((E-I)/A-.47)*S;f[P]=26+H*V*113+27*ge,f[P+1]=10+H*V*105+11*ge,f[P+2]=12+H*V*89+9*ge;continue}let R=(E-_)/t,M=Tn(1-Math.abs(R)*1.7)*Tn((1.25-g)*2.6),C=(x-e)*a*(.047-o*.096)*M,D=Tn(R/.68)*Tn((2-R)/.94)*Tn((1.9-g)/1.25),L=v*Math.sin(m*.59)+t*R*(Math.cos(m)-1),O=E<=I?-.22*A*Tn((R+.65)*2):A*.78*(1-Tn(R/.68))+L*D;(C||O)&&p(P,x+C,E-O)}}}))}function d1(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,l,c,d,h=0,f=0,p;function m(x){r=requestAnimationFrame(m);let u=x-d;if(u<23)return;d=x;let g=p?.(x),y=g?.open>h?32:24;h=g?h+(g.open-h)*(1-Math.exp(-y*u/1e3)):0,f+=((g?.spread||0)-f)*(1-Math.exp(-17*u/1e3)),e.style.setProperty("--level",(g?.level||0).toFixed(2)),l?.(mM((x-c)/1e3,a),{open:h,spread:f})}function v(){if(cancelAnimationFrame(r),i.hidden=!0,l=null,h=f=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let x=a===2,u=i.width=x?1024:512,g=i.height=x?1536:1024;s.drawImage(o,x?0:a*u,0,u,g,0,0,u,g);try{let y=l1[a].eyes.map(_=>gM(s,_)),w=xM(s,l1[a].mouth);l=(_,S)=>{for(let A of y)A(_);w(S)}}catch{return}i.hidden=!1,c=d=performance.now(),r=requestAnimationFrame(m)}return t.addEventListener("change",v),{show(x){a=x,o&&(o.onload=null),o=new Image,v();let u=x===2?"forecaster.png":"cast.png";o.onload=v,o.src=window.CA_EMBEDDED?.[u]||new URL("./assets/"+u,document.baseURI).href},listen(x){p=x},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",v),o&&(o.onload=null),i.remove(),l=o=p=null}}}function vM(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var wr=[],Dh=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,h1=Dh("M3 12h18m-7-7 7 7-7 7"),bM=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function f1(n,{onLaunch:e,onSkip:t=e,world:i}){wr=i.briefing.speakers;let s=U=>String(U??"").replace(/[&<>"']/g,V=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[V]),r=document.activeElement,a=document.createElement("section");a.className="wf-cast",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Operation Coral Sentry mission briefing"),a.setAttribute("aria-describedby","wf-fiction-notice"),a.innerHTML=`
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
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${Dh("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${Dh("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${bM}</div>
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
          ${wr.map((U,V)=>`<button type="button" data-chapter="${V}" title="${s(U.name)} \xB7 ${s(U.role)}" style="--pos:${50*V}%">
            <i></i><span>${s(U.name)}<small>${s(U.role)}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${h1}</button>
        <button type="button" data-next><span></span>${h1}</button>
      </div>
    </div>`,n.append(a);let o=U=>a.querySelector(U),l=[...a.querySelectorAll("[data-chapter]")],c=o("[data-voice]"),d=d1(o(".cast-face"),o(".cast-wave")),h=window.speechSynthesis,f=0,p=!1,m=!1,v=!1,x;function u(){d.listen(null),x&&(x=null,h.cancel())}function g(U=!1){let V=U?"Voice unavailable":m?"Stop briefing":v?"Replay briefing":"Play briefing";c.disabled=U,c.title=V,c.setAttribute("aria-label",V),c.innerHTML=Dh(m?"M6 6h12v12H6z":v?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+V,a.dataset.playing=String(m)}function y(U=!1){m=!1,u(),g(U)}function w(){m&&!p&&y()}function _(){document.hidden&&w()}function S(){p||!m||(f<wr.length-1?b(f+1):(v=!0,y()))}function A(){if(u(),!h||!window.SpeechSynthesisUtterance){y(!0);return}let U=f===0?o(".cast-disclosure span").textContent+" ":"",V=x=new window.SpeechSynthesisUtterance(U+wr[f].line);V.lang="en-US",V.rate=.97,V.pitch=[1,.86,1.08][f];let H;V.onstart=()=>{x===V&&(H=performance.now(),d.listen(ge=>vM((ge-H)/1e3)))},V.onboundary=()=>{H=performance.now()},V.onend=()=>{x===V&&(x=null,S())},V.onerror=()=>{x===V&&(x=null,y(!0))};try{h.speak(V)}catch{y(!0)}}function I(){u(),g(),m&&A()}function b(U){f=U,v=!1,d.show(U);let V=wr[U];a.style.setProperty("--pos",U*50+"%"),a.dataset.channel=U,o(".cast-live b").textContent="CH 0"+(U+1),o(".cast-role span").textContent=V.role,o(".cast-role b").textContent="0"+(U+1)+" / 0"+wr.length,o("h2").textContent=V.name,o("p").textContent="\u201C"+V.line+"\u201D",o(".cast-label").textContent=V.label,o(".cast-still strong").textContent=V.still,o(".cast-still span").textContent=V.note,o("[data-back]").disabled=!U,o("[data-next] span").textContent=U===wr.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",l.forEach((H,ge)=>H.setAttribute("aria-pressed",String(U===ge))),I()}function E(){p||(p=!0,window.removeEventListener("keydown",C,!0),document.removeEventListener("visibilitychange",_),u(),d.dispose(),a.remove(),r?.focus?.({preventScroll:!0}))}function P(U){p||(E(),U())}function R(){f<wr.length-1?b(f+1):P(e)}function M(){f&&b(f-1)}function C(U){if(U.altKey||U.ctrlKey||U.metaKey)return;if(U.key==="Tab"){let H=[...a.querySelectorAll("button:enabled")],ge=H.indexOf(document.activeElement);if(ge>=0&&ge!==(U.shiftKey?0:H.length-1))return;U.preventDefault(),H[U.shiftKey?H.length-1:0].focus();return}let V=U.key==="Escape"?()=>P(t):U.key==="ArrowLeft"?M:U.key==="ArrowRight"||["Enter"," "].includes(U.key)&&!a.contains(U.target)?R:null;V&&(U.preventDefault(),U.stopPropagation(),U.repeat||V())}l.forEach((U,V)=>U.onclick=()=>b(V)),o("[data-next]").onclick=R,o("[data-back]").onclick=M,o("[data-skip]").onclick=()=>P(t),c.onclick=()=>{if(m){y();return}m=!0,v?b(0):I()},b(0),window.addEventListener("keydown",C,!0),document.addEventListener("visibilitychange",_);let D=a.getBoundingClientRect(),L=U=>{if(U.disabled||U.hidden||window.getComputedStyle(U).visibility!=="visible")return!1;let V=U.getBoundingClientRect();return V.width>0&&V.height>0&&V.top>=Math.max(0,D.top)&&V.bottom<=Math.min(window.innerHeight,D.bottom)&&V.left>=Math.max(0,D.left)&&V.right<=Math.min(window.innerWidth,D.right)},O=o("[data-next]"),B=[O,c,o("[data-skip]")].find(L);return B?B.focus({preventScroll:!0}):O.focus(),E}function p1(){let n,e,t,i,s,r,a,o,l=-10,c=!1,d=!1;function h(g,y=0){let w=n.createGain();return w.gain.value=y,w.connect(g),w}function f(g,y,w,_=1){let S=n.createBufferSource(),A=n.createBiquadFilter();return S.buffer=t,S.playbackRate.value=_,A.type=g,A.frequency.value=y,A.Q.value=.65,S.connect(A).connect(w),{source:S,filter:A}}function p(g,y,w,_){let S=h(e),A=S;n.createStereoPanner&&(A=n.createStereoPanner(),A.pan.value=_,A.connect(S));let{source:I,filter:b}=f(g,y,A,w);return I.loop=!0,I.start(0,Math.random()*t.duration),(E,P,R)=>{b.frequency.setTargetAtTime(P,E,.45),S.gain.setTargetAtTime(R,E,.55)}}function m(){let g=globalThis.AudioContext||globalThis.webkitAudioContext;if(!g)throw new Error("Web Audio unavailable");n=new g,e=h(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let y=t.getChannelData(0);for(let w=0;w<y.length;w++)y[w]=Math.random()*2-1;i=p("lowpass",240,.831,-.22),s=p("bandpass",1200,1.013,.32),r=p("bandpass",470,.967,-.37),a=h(e);for(let[w,_]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let S=n.createOscillator();S.frequency.value=w,S.connect(h(a,_)),S.start()}}function v(g,y,w,_){let S=h(e);return S.gain.setValueAtTime(0,g),S.gain.linearRampToValueAtTime(y,g+w),S.gain.exponentialRampToValueAtTime(1e-4,g+_),S}function x(g){let y=n.currentTime;for(let[w,_,S]of[[1,.15,1.4],[2.002,.035,.68]]){let A=n.createOscillator();A.frequency.value=g*w,A.connect(v(y,_,.018,S)),A.start(y),A.stop(y+S)}}function u(){c=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=null}return{async enable(g){if(!(d||c===g)){if(!g){c=!1,await n.suspend();return}try{if(n||m(),await n.resume(),d)return;c=!0,o=void 0,x(330)}catch(y){throw u(),y}}},update(g,y,w,_){if(!c||n.state!=="running")return;let S=n.currentTime,A=S*.73+.43*Math.sin(S*.21),I=.5+.5*Math.sin(A),b=(.5+.5*Math.sin(A-.65))**3,E=.5+.28*Math.sin(S*.39)+.22*Math.sin(S*.93);if(i(S,w?260+270*I:200,w?.31+.25*I:.085),s(S,980+650*b,w?.023+.105*b:0),r(S,380+360*E,w?.075+.115*E:.018),a.gain.setTargetAtTime((w?.46:.88)+.09*Math.sin(S*.17),S,1.2),_&&o!=null&&g>o&&g-o<900&&S-l>1.2){let P=y.find(R=>R.t>o&&R.t<=g&&["collection_result","white_inject"].includes(R.kind));P&&(x(P.kind==="white_inject"?247:494),l=S)}o=g},airCue(g){if(!c||n.state!=="running")return;let y=n.currentTime,w=g==="cut",_=v(y,w?.57:.72,w?.013:.16,w?.71:.92),{source:S,filter:A}=f(w?"lowpass":"bandpass",w?210:230,_);if(A.frequency.exponentialRampToValueAtTime(w?38:1420,y+(w?.5:.19)),w||A.frequency.exponentialRampToValueAtTime(115,y+.78),S.start(y),S.stop(y+1),w){let I=n.createOscillator();I.frequency.setValueAtTime(100,y),I.frequency.exponentialRampToValueAtTime(33,y+.8),I.connect(v(y,.81,.008,1.4)),I.start(y),I.stop(y+1.5)}},shutter(){if(!c||n.state!=="running")return;let g=n.currentTime;for(let[y,w,_]of[[0,2800,.74],[.064,1250,.58]]){let S=g+y,{source:A}=f("bandpass",w,v(S,_,.002,.055));A.start(S,Math.random()*(t.duration-.1)),A.stop(S+.055)}},destroy(){d=!0,u()}}}function u1(n,e){if(n.kind==="satellite"){let i=(e?.meta?.rules?.satellite_min_elevation?.[n.sensor]??25)*Math.PI/180,s=n.route?.[0]?.alt||550;return 6371.0088*(Math.acos(6371.0088/(6371.0088+s)*Math.cos(i))-i)}if(!n.profiles)return 0;let t=n.profiles[n.profileAt?.(0)||Object.keys(n.profiles)[0]];return t.range_km||t.ref_km*1.7}var yM=(n,e)=>!!n.groundAt?.(e),wM=()=>!1,_M=(n,e)=>new Set((n.assets||[]).filter(t=>t.lostAt!=null&&e>=t.lostAt).map(t=>t.id)),MM=`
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
}`,SM=`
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
}`;function m1(n,e,t){let i=e.filter(c=>c.side==="blue"&&c.route?.length&&u1(c)>0);if(!i.length)return()=>{};let s=new Qo(new Ji(.82,1.18,96,3),new Qt({vertexShader:MM,fragmentShader:SM,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage(El),n.add(s);let r=new $,a=new $,o=new $,l=new Tt;return function(d,h,f,p){if(s.visible=h,!h)return;let m=p?_M(p,d):new Set;for(let v=0;v<i.length;v++){let x=f?.get(i[v].id)?.asset??i[v];if(yM(x,d)||wM(x,d)||m.has(x.id)){s.setMatrixAt(v,l.makeScale(0,0,0));continue}let{lat:u,lon:g}=xr(x.route,d);t(u,g,2,r);let y=x.profiles?x.profiles[x.profileAt?.(d)]||Object.values(x.profiles)[0]:null,w=r.length()*Math.sin((y?y.range_km||y.ref_km*1.7:u1(x,p))/6371.0088);t(0,g+90,0,a).setLength(w),o.crossVectors(r,a).setLength(w),l.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(v,l)}s.instanceMatrix.needsUpdate=!0}}var g1={target:15848096,sam:16739157,patrol:16751189,laser:10354554,jammer:13081599,base:7724287,comms:9418697},EM={target:"\u25CE",sam:"\u25B2",patrol:"\u2708",laser:"\u2726",jammer:"\u224B",base:"\u2302",comms:"\u21C4"};function x1(n,e,t,i){let s=new wt;s.name="Sites",n.add(s);let r=new Map;function a(c){let d=document.createElement(c.kind==="target"?"button":"div");d.className="wf-site "+c.kind,c.kind==="target"&&(d.type="button",d.onclick=()=>i?.(c.id)),d.style.cssText="position:absolute;left:0;top:0;display:none;pointer-events:"+(c.kind==="target"?"auto":"none"),d.innerHTML="<i></i><span><b></b><small></small></span>",d.firstChild.textContent=EM[c.kind]||"\u2022",e.appendChild(d);let h=null;if(c.ringKm>0){let f=Array.from({length:97},(p,m)=>{let v=so(c,m*3.75,c.ringKm);return t(v.lat,v.lon,3)});h=new ps(new bt().setFromPoints(f),c.dashed?new qr({color:g1[c.kind],transparent:!0,opacity:.55,dashSize:.35,gapSize:.28,depthWrite:!1}):new bi({color:g1[c.kind],transparent:!0,opacity:.6,depthWrite:!1})),c.dashed&&h.computeLineDistances(),h.frustumCulled=!1,s.add(h)}return{el:d,ring:h,anchor:t(c.lat,c.lon,2),key:o(c)}}let o=c=>[c.kind,c.lat,c.lon,c.ringKm||0,!!c.dashed].join();function l(c){c.el.remove(),c.ring&&(s.remove(c.ring),c.ring.geometry.dispose(),c.ring.material.dispose())}return function(d=[],{project:h,visibleFromCamera:f,width:p,height:m,hidden:v,occupied:x=[],labels:u=!0}){let g=new Map(d.map(_=>[_.id,_]));for(let[_,S]of r)(!g.has(_)||S.key!==o(g.get(_)))&&(l(S),r.delete(_));s.visible=!v;let y=[],w=(_,S,A)=>y.some(I=>_<I.x+I.w&&_+A>I.x&&Math.abs(S-I.y)<26);for(let _ of[...d].sort((S,A)=>(A.kind==="target")-(S.kind==="target")||!!A.alert-!!S.alert)){let S=r.get(_.id);S||r.set(_.id,S=a(_)),S.ring&&(S.ring.visible=_.rings!==!1,S.ring.material.opacity=_.faint?.22:_.dashed?.5:.62);let A=h(S.anchor),I=!v&&A.z>-1&&A.z<1&&A.x>0&&A.x<p&&A.y>0&&A.y<m&&f(S.anchor);if(S.el.style.display=I?"flex":"none",!I)continue;let[b,E]=[S.el.querySelector("b"),S.el.querySelector("small")];b.textContent!==_.label&&(b.textContent=_.label),E.textContent!==(_.sub||"")&&(E.textContent=_.sub||""),S.el.classList.toggle("alert",!!_.alert);let P=34+6.6*Math.max(_.label.length,(_.sub||"").length*.9),R=_.kind!=="target"&&(!u||w(A.x-12,A.y,P));S.el.classList.toggle("bare",R),y.push({x:A.x-12,y:A.y,w:R?24:P}),S.el.style.transform=`translate(${Math.round(A.x)}px,${Math.round(A.y)}px)`,_.kind==="target"&&x.push({left:A.x-8,right:A.x+150,cy:A.y})}}}var Fh=n=>Math.max(0,Math.min(1,n));function Nh(n,e,t){let i=Math.imul(n,374761393)+Math.imul(e,668265263)+Math.imul(t,2147483647)>>>0;return i=Math.imul(i^i>>>13,1274126177)>>>0,i=(i^i>>>16)>>>0,(i&16777215)/16777216}function gu(n,e,t){let i=Math.floor(n),s=Math.floor(e),r=n-i,a=e-s;r=r*r*(3-2*r),a=a*a*(3-2*a);let o=Nh(i,s,t),l=Nh(i+1,s,t),c=Nh(i,s+1,t),d=Nh(i+1,s+1,t);return(o+(l-o)*r)*(1-a)+(c+(d-c)*r)*a}function Oh(n,e,t,i=4){let s=0,r=1,a=0;for(let o=0;o<i;o++)s+=r*gu(n*2**o,e*2**o,t+101*o),a+=r,r*=.5;return s/a}function TM(n,e){if(n.kind==="typhoon")return 1;let t=(e-n.t0)/(n.t1-n.t0);return t<=0||t>=1?0:Math.min(1,t/.3,(1-t)/.3)}function Uh(n,e,t,i){let s=n.noise_seed,r=n.flow,a=i,o=(t-r.u*a)/3.2,l=(e-r.v*a)/3.2,c=(t-1.1*r.u*a)/1.3+40,d=(e-1.1*r.v*a)/1.3+40,h=gu(o*.7+9,l*.7+9,s+7)-.5,f=.62*Oh(o+h,l-h,s,4)+.38*Oh(c,d,s+31,3),p=.05*Math.exp(-(((e-8)/6)**2))-.05*Math.exp(-(((e-22)/5)**2)),m=Oh((t-r.u*a)/9+5,(e-r.v*a)/9+5,s+77,2),v=Fh((f+p+.55*(m-.5)-(n.base??.37))*(n.gain??2.3))*.84,x=.55+.45*Oh((t-r.u*a)/.9+3,(e-r.v*a)/.9,s+55,3),u=Math.cos(e*Math.PI/180);for(let g of n.systems||[]){let y=TM(g,a);if(y<=0)continue;let w=(t-(g.lon0+g.dlon*a))*111.2*u,_=(e-(g.lat0+g.dlat*a))*111.2,S;if(g.kind==="typhoon"){let A=Math.hypot(w,_)+1e-6,I=Math.atan2(_,w),b=g.r_km,E=Math.exp(-((A/(.42*b))**2)),P=1-Math.exp(-((A/26)**2)),R=.5+.5*Math.cos(2*(I+2.3*Math.log(A/45+1)-g.spin*a-g.phase));S=Fh(1.05*E*P+.9*Math.exp(-((A/(1.7*b))**2))*R**1.3*(.5+.5*x))}else if(g.kind==="front"){let A=Math.cos(g.rot),I=Math.sin(g.rot),b=w*A+_*I,E=-w*I+_*A+(g.bend||0)*b*b/g.len_km,P=g.wid_km*(.7+.6*gu(b/180+3,g.len_km,s+5));S=Math.exp(-((E/P)**2))*Math.exp(-((b/g.len_km)**4))*(.4+.6*x)}else S=Math.exp(-((Math.hypot(w,_)/g.r_km)**2))*(.35+.65*x);v=Math.max(v,Fh(S*y*g.peak))}return v}var v1=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function oa(n,e,t,i,s=.25){let r=0;for(let[a,o]of v1){let l=Fh((Uh(n,e+o*s,t+a*s,i)-.12)/.68);r+=l*l*(3-2*l)}return r/v1.length}function la(n,e=90,t=.5){let i=Math.max(10,Math.min(90,e));return(1-Math.min(Math.max(n,0),.995))**(1+t*Math.tan((90-i)*Math.PI/180))}function Bh(n,e,t,i){return Uh(n,e,t,i)>=(n.severe??.86)}function Hl(n,e){let t=[0,3,5.5].map(r=>e*6+r),i=n.weather,s=Object.values(n.sectors).sort((r,a)=>r.id<a.id?-1:1).map(r=>({sector:r.id,name:r.name,clear:t.map(a=>la(oa(i,r.lat,r.lon,a),90,i.cloud_aspect)),severe:t.some(a=>Bh(i,r.lat,r.lon,a))}));return{hours:t,rows:s,pattern:i.pattern_text,wind:String(i.flow.from_deg).padStart(3,"0")+"\xB0 at "+i.flow.knots+" kt ("+Math.round(i.flow.speed_kmh)+" km/h)"}}var mo=[106,4,42,24],vu=[-161,18,7,5],b1=mo[2],xu=mo[3]+vu[3],ca=72;function y1(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=b1*ca,e.height=xu*ca;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],l){t.save(),t.setTransform(ca,0,0,-ca,-s*ca,(xu+r-l)*ca),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let c of n){t.moveTo(...c[0]);for(let d=1;d<c.length;d++)t.lineTo(...c[d]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(mo,0),i(vu,mo[3]),new Jn(e)}var w1=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${vu.join(",")}) : vec4(${mo.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${mo[3]}.;
  vec2 st = xy / vec2(${b1}., ${xu}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${ca}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function _1(){let n=new bt;return n.setAttribute("position",new st([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var M1=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,bu=`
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
`;var go=n=>n.name,yu=(n,e)=>!!n.groundAt?.(e),AM=()=>!1,RM=(n,e,t)=>{let i=(n.assets||[]).find(s=>s.id===e);return i?.lostAt!=null&&t>=i.lostAt},S1=()=>new Map,CM=(n,e)=>e,IM=()=>null,kM=()=>"",PM=()=>0,LM=()=>()=>{},DM=()=>()=>{},NM=()=>()=>null,OM=()=>null,Ai=100,R1=7,Mu=Ai/6371.0088,da=Math.PI/180,FM=new $(0,1,0),E1={blue:7724287,red:16742749,neutral:15321480},Xs=new $,xn=gn.clamp;function UM(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function hn(n,e,t=0,i=new $){let s=n*da,r=e*da,a=Ai+t*Mu;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function _r(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let h=t+i>>>1;n[h].t<=e?t=h:i=h}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=hn(s.lat,s.lon).normalize(),l=hn(r.lat,r.lon).normalize(),c=Math.acos(xn(o.dot(l),-1,1)),d=Math.sin(c);return Math.abs(d)>1e-6?o.multiplyScalar(Math.sin((1-a)*c)/d).addScaledVector(l,Math.sin(a*c)/d):o.lerp(l,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/da,lon:Math.atan2(-o.z,o.x)/da,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function zh(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),l=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),c=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return hn(l/da,180-a*15-c/4).normalize()}var wu=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function BM(){let t=C1(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(l,c,d){let h=Math.floor(l),f=Math.floor(c),p=d-1,m=h&p,v=h+1&p,x=(f&p)*256,u=(f+1&p)*256;return l-=h,c-=f,l*=l*(3-2*l),c*=c*(3-2*c),(i[m+x]*(1-l)+i[v+x]*l)*(1-c)+(i[m+u]*(1-l)+i[v+u]*l)*c}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c,h=10*a(c/32,l/32,8)+3*a(c/8,l/8,32),f=10*a(l/32+3,c/32,8)+3*a(l/8+5,c/8,32),p=0;for(let m=8;m<=128;m*=2){let v=m/256,x=1-Math.abs(a((c+h)*v,(l+f)*v,m));p+=x*x*(4/m)}s[d]=p,r[d*4+2]=128+10*h,r[d*4+3]=255*p}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c;r[d*4]=128+560*(s[l*256+(c-1&255)]-s[l*256+(c+1&255)]),r[d*4+1]=128+560*(s[(l-1&255)*256+c]-s[(l+1&255)*256+c])}let o=new oi(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=ai,o.magFilter=Wt,o.minFilter=Bi,o.generateMipmaps=o.needsUpdate=!0,o}var zM=`
${w1}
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
${bu}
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
}`,HM=`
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
}`,VM=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${bu}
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
}`;function C1(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function T1(n,e,t){let i=new oi(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function A1(n,e,t=.35,i=!1){let s=new bt().setFromPoints(n),r=i?new qr({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new bi({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new ps(s,r);return i&&a.computeLineDistances(),a}function _u(n){return{lat:13,lon:125,range:xn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var Su=n=>382/Math.min(1,n);function GM(n,e,t){return xn(n*e,R1,Math.max(520,Su(t)-Ai,n))}function Hh(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function $M(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],l=new Map,c=new Map;for(let{x:d,y:h,stand:f}of n)for(let[p,m]of f.entries()){let v=h+(p-(f.length-1)*.5)*r;for(let x of[0,1,-1,2,-2,3,-3,4,-4]){let u=xn(v+x*r,a,t-a);if(!Hh(o,d-a,d+a,u,2)){o.push({left:d-a,right:d+a,cy:u}),l.set(m,u);break}}}if(s)for(let{x:d,stand:h,tag:f}of n){if(!f)continue;let p=h.map(g=>l.get(g)).filter(Number.isFinite),m=Math.min(...p)-r/2-13,v=Math.max(...p)+r/2+13,x=Math.min(e-8,32+Math.ceil(f.textContent.length*6.7)),u=[d,d-x,d-x/2].map(g=>xn(g,4,e-x-4));for(let g of[m,v,m-26,v+26,m-52,v+52]){if(g<11||g>t-11)continue;let y=u.find(w=>!Hh(o,w,w+x,g));if(y!==void 0){o.push({left:y,right:y+x,cy:g}),c.set(f,{left:y,top:g-10});break}}}return{occupied:o,slots:l,tags:c}}function WM(n,e=!0){return e?1-gn.smoothstep(n,12,25):1}function qM(n,e,t,i=!1){let s=hn(e.lat,e.lon).normalize();n.zoom=xn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(Ai+r);let a=hn(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function XM(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Fe),{width:l,height:c}=e.canvas,d=n.getPixelRatio(),h=Math.min(1,Math.floor(a*d)/l,Math.floor(o*d)/c),f=h>=.6,p=Math.floor(l*h),m=Math.floor(c*h);try{return f?n.setViewport(0,0,p/d,m/d):n.setDrawingBufferSize(l,c,1),n.render(t,i),f?e.drawImage(n.domElement,0,n.domElement.height-m,p,m,0,0,l,c):e.drawImage(n.domElement,0,0),e.canvas}finally{f?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,d),n.getContext().isContextLost()||n.render(s,r)}}function YM(n,e,t,i){let s=new Map;return function(a,o,l,c=l){let d=Array.isArray(a);if(!d&&!s.size)return!1;for(let[f,p]of s)(!d||!a.some(m=>m.id===f))&&(p.remove(),s.delete(f));if(!d)return!1;let h=[];for(let{id:f,name:p,lat:m,lon:v,suggested:x}of a){let u=s.get(f);u||(u=n.ownerDocument.createElement("button"),u.type="button",u.className="wf-map-stop"+(x?" suggested":""),u.style.position="absolute",u.style.pointerEvents="auto",u.onclick=()=>{!u.disabled&&s.get(f)===u&&i?.(f)},s.set(f,u),n.appendChild(u)),u.textContent!==p&&(u.textContent=p);let g=hn(m,v,1),{x:y,y:w,z:_}=e(g),S=_>-1&&_<1&&y>=0&&y<=o&&w>=0&&w<=l&&t(g);if(u.disabled=!S,u.style.visibility=S?"visible":"hidden",S){let A=o<140?y:xn(y,66,o-66),I=Math.min(l,c)-21,b=xn(w,21,I),E=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(R=>Math.round(b+R)).find(R=>R>=21&&R<=I&&!h.some(M=>Math.abs(A-M.x)<129&&Math.abs(R-M.y)<41));if(E==null){u.disabled=!0,u.style.visibility="hidden";continue}h.push({x:A,y:E}),u.style.left=Math.round(A)+"px",u.style.top=E+"px";let P=E-w;u.style.setProperty?.("--stop-distance",Math.hypot(y-A,P)+"px"),u.style.setProperty?.("--stop-angle",Math.atan2(-P,y-A)+"rad")}}return!0}}function jM(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function I1(n,e,t={}){let i=jM(),s;try{s=new ys({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(G){let W=document.createElement("div");return W.className="world-fallback",W.setAttribute("role","status"),W.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",W.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild(W),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(G)}),destroy(){W.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=Jt,s.toneMapping=Qi,s.toneMappingExposure=1.22;let a=new Fi,o=new Fi,l=new nn(43,16/9,.1,500),c=LM(o),d=DM(o),h,f=new wt;a.add(f);let p=NM(f),m=new nn(43,1,.002,1800),v=document.createElement("div");v.className="world-labels",v.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(v);let x=!1,u=!1,g=0,y=null,w=null,_=performance.now(),S=60,A=Date.parse(e.epoch),I=Number.isFinite(A)?A:Date.UTC(2026,0,1),b={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},E=new Set,P=T1(8,28,47),R=T1(0,0,0);E.add(P),E.add(R);let M={dayMap:{value:P},nightMap:{value:R},cloudMap:{value:R},sunDir:{value:zh(I,0)},time:{value:0},transit:{value:!1}};M.pacificMap={value:P},M.pacificReady={value:0},M.reliefMap={value:BM()},E.add(M.reliefMap.value),M.coastMap={value:y1()||R},E.add(M.coastMap.value);let C=new gl,D=new URL("./assets/",document.baseURI);function L(G,W,te,ae=!1){C.load(window.CA_EMBEDDED?.[G]||new URL(G,D).href,we=>{if(x){we.dispose();return}ae&&(we.colorSpace=Jt),W==="night"&&(we.format=xs),we.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),we.wrapS=W==="pacific"?Ni:ai,W==="pacific"&&(M.pacificReady.value=1),E.add(we),te.value=we,b[W]="ready",i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.(b.day==="ready"?"Select an aircraft to task it \xB7 Select a satellite or an airborne aircraft to open its sensor":"Loading Earth imagery")},void 0,()=>{if(!x){if(G==="earth-lights.jpg"){L("earth-lights-small.jpg",W,te);return}b[W]="unavailable",t.onStatus?.(W==="night"?"Night lights unavailable":`${W==="day"?"Earth":W} imagery unavailable \u2014 procedural fallback`)}})}L("earth-day.jpg","day",M.dayMap,!0),L("earth-pacific.jpg","pacific",M.pacificMap,!0);let O=UM(s.capabilities.maxTextureSize,navigator.deviceMemory);L(O,"night",M.nightMap),L("earth-clouds.png","clouds",M.cloudMap);let B=_1(),U=new wi(Ai,192,128),V=new wi(Ai+.12,144,96),H=[[100.3,.4],[101.3,.13]].map(([G,W])=>({geometry:new wi(G,128,80),strength:W}));function ge(G,W,te){W.tracking={value:te},W.cloudShadow={value:1};let ae=new wt;ae.name=te?"Blue Marble globe":"Earth photography",ae.renderOrder=-3;let we=te?{vertexShader:wu}:{vertexShader:M1,defines:{CAMERA_EARTH:1}};W.centerU={value:.5};let Le=new ot(te?U:B,new Qt({...we,uniforms:W,fragmentShader:zM}));Le.frustumCulled=te,ae.add(Le);let He=new wt,rt={value:1};He.renderOrder=-3;for(let{geometry:Qe,strength:Ne}of H)He.add(new ot(Qe,new Qt({uniforms:{sunDir:W.sunDir,strength:{value:te?Ne*1.34:Ne},atmosphereFade:rt},vertexShader:wu,fragmentShader:HM,transparent:!0,side:Vn,depthWrite:!1,blending:ms})));let et={centerU:W.centerU,cloudMap:W.cloudMap,reliefMap:W.reliefMap,sunDir:W.sunDir,time:W.time,opacity:{value:.76}},Ze=new ot(te?V:B,new Qt({...we,uniforms:et,fragmentShader:VM,transparent:!0,depthWrite:!1}));return Ze.frustumCulled=te,te||(Ze.renderOrder=1),ae.add(He,Ze),G.add(ae),{group:ae,clouds:Ze,atmosphere:He,atmosphereFade:rt,opacity:et.opacity}}let{clouds:se,atmosphere:pe}=ge(o,M,!1),Ce={...M,time:{value:0},sunDir:{value:zh(I,0)},transit:{value:!1}},J=ge(a,Ce,!0);function Z(G,W=g,te=1,ae=!1,we=null){if(x||u||!G||!Number.isFinite(W))return null;let Le=G.route?.length?_r(G.route,W):G;if(!Number.isFinite(Le.lat)||!Number.isFinite(Le.lon))return null;h||(h=document.createElement("canvas"),h.width=1440,h.height=810);let He=h.getContext("2d",{alpha:!1});return He?(qM(l,Le,te,ae),M.transit.value=ae,M.centerU.value=Le.lon/360+.5,se.visible=pe.visible=!ae,M.time.value=W,M.sunDir.value.copy(zh(I,W)),ae&&d(l,M.sunDir.value),c(l,ae?we:null,1.4),i.invalidate(),XM(s,He,o,l,a,m)):null}let X=gg();E.add(X);let ue={atlas:{value:X},sunDir:Ce.sunDir,spacing:{value:1}},fe=new ot(U,new Qt({uniforms:ue,vertexShader:wu,fragmentShader:xg,transparent:!0,blending:sd,blendSrc:rd,blendDst:ad}));fe.renderOrder=-2,a.add(fe);let Re=new Ui(16773335,2.8);a.add(Re,new xl(7575484,.7));let ye=C1(e.seed||42),Te=[],Q=[];for(let G=0;G<3400;G++){let W=ye()*2-1,te=ye()*Math.PI*2,ae=650+ye()*300;Te.push(Math.sqrt(1-W*W)*Math.cos(te)*ae,W*ae,Math.sqrt(1-W*W)*Math.sin(te)*ae);let we=.2+ye()*.65;Q.push(we*.75,we*.84,we)}let xe=new bt;xe.setAttribute("position",new st(Te,3)),xe.setAttribute("color",new st(Q,3));let ve=new tl(xe,new qa({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(ve);let De=[],z=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[G,W,te,ae]of z){let we=document.createElement("div");we.textContent=G,we.style.cssText=`position:absolute;left:0;top:0;color:${ae?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${ae?12:10}px system-ui;letter-spacing:${ae?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,v.appendChild(we),De.push({el:we,pos:hn(W,te,4),large:ae})}let qe=!1,Ue=YM(v,Ps,Js,t.onPickStop),ee=[...e.assets||[],...e.satellites||[]].filter((G,W,te)=>G.route?.length&&te.findIndex(ae=>ae.id===G.id)===W),re=new wt;a.add(re);let N=m1(re,ee,hn),k=new Map,q=new Map,oe=new wt;a.add(oe);for(let G of ee){let W=E1[G.side]||E1.neutral,te=document.createElement("div");te.textContent=G.side==="red"?CM(e,G.id):go(G),G.side==="blue"&&(te.className="wf-source-tag",te.setAttribute("aria-label",go(G)),te.title=(G.roster?.type||go(G))+" \xB7 Open live camera"),te.role="button",te.tabIndex=0;let ae=()=>{!qe&&ke(G)&&t.onSelect?.(G.id)};te.onclick=ae,te.onkeydown=Ne=>{(Ne.key==="Enter"||Ne.key===" ")&&(Ne.preventDefault(),Ne.stopPropagation(),ae())},te.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new Je(W).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,v.appendChild(te);let we=document.createElement("span"),Le=G.side==="blue"&&["aircraft","drone"].includes(G.kind),He=!!IM(G);if(Le||He){if(Le&&G.home&&!q.has(G.home.id)){let Ne=document.createElement("span");Ne.className="wf-airfield",Ne.textContent=G.home.name.split(" (")[0],Ne.hidden=!0,v.appendChild(Ne),q.set(G.home.id,Ne)}we.className=He?"wf-aircraft-pin red":"wf-aircraft-pin blue",we.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",we.innerHTML=He?kM("100%"):mr(G,"100%"),we.firstElementChild.style.display="block"}else we.className="wf-position "+G.side;we.setAttribute("aria-hidden","true"),we.style.display="none",v.appendChild(we);let rt=new bt;rt.setAttribute("position",new _n(new Float32Array(291),3));let et=new ps(rt,new bi({color:W,opacity:.5,transparent:!0,depthWrite:!1}));et.frustumCulled=!1,oe.add(et);let Ze=new bt;Ze.setAttribute("position",new _n(new Float32Array(543),3));let Qe=new ps(Ze,new bi({color:W,opacity:.16,transparent:!0,depthWrite:!1}));Qe.frustumCulled=!1,Qe.visible=!1,oe.add(Qe),k.set(G.id,{asset:G,label:te,pin:we,aircraft:Le,fighter:He,trail:et,orbit:Qe,p:new $,lastTrailTime:-1/0,screen:null})}let _e,de=document.createElement("span");de.className="wf-pair-tag",de.textContent="OPFOR  \xD7 2",de.hidden=!0,v.appendChild(de);let Ge=new wt;a.add(Ge);let Oe=e.weather?.box?e.weather:null,Ye=()=>{};if(Oe){let[G,W]=Oe.box.lon,[te,ae]=Oe.box.lat,we=138,Le=126,He=document.createElement("canvas");He.width=we,He.height=Le;let rt=He.getContext("2d"),et=rt.createImageData(we,Le),Ze=new Jn(He);Ze.colorSpace=Jt,Ze.minFilter=Ze.magFilter=Wt,E.add(Ze);let Qe=46,Ne=42,gt=[],xt=[],un=[];for(let Bt=0;Bt<=Ne;Bt++)for(let Pt=0;Pt<=Qe;Pt++){let Me=hn(ae+(te-ae)*Bt/Ne,G+(W-G)*Pt/Qe,9);gt.push(Me.x,Me.y,Me.z),xt.push(Pt/Qe,1-Bt/Ne)}for(let Bt=0;Bt<Ne;Bt++)for(let Pt=0;Pt<Qe;Pt++){let Me=Bt*(Qe+1)+Pt,nt=Me+Qe+1;un.push(Me,nt,Me+1,Me+1,nt,nt+1)}let si=new bt;si.setAttribute("position",new st(gt,3)),si.setAttribute("uv",new st(xt,2)),si.setIndex(un);let mn=new ot(si,new Zn({map:Ze,transparent:!0,depthWrite:!1,opacity:.9}));mn.renderOrder=-1,Ge.add(mn);let ls=[[te,G],[te,W],[ae,W],[ae,G],[te,G]].flatMap(([Bt,Pt],Me,nt)=>{if(!Me)return[];let[Vt,It]=nt[Me-1];return Array.from({length:24},(Pi,ri)=>hn(Vt+(Bt-Vt)*ri/23,It+(Pt-It)*ri/23,9))});Ge.add(A1(ls,12575978,.22,!0));let kt=-1;Ye=Bt=>{let Pt=Math.floor(Bt/600);if(Pt===kt)return;kt=Pt;let Me=Pt/6;for(let nt=0;nt<Le;nt++)for(let Vt=0;Vt<we;Vt++){let It=Uh(Oe,ae+(te-ae)*(nt+.5)/Le,G+(W-G)*(Vt+.5)/we,Me),Pi=4*(nt*we+Vt),ri=236,Wi=241,ui=243,Pr=255*xn((It-.12)/.5,0,1)*.8;if(It>.62){let Li=xn((It-.62)/.2,0,1);ri=120+115*Li,Wi=205+20*Li,ui=110-50*Li,Pr=215}if(It>.86){let Li=xn((It-.86)/.1,0,1);ri=235,Wi=70-30*Li,ui=60+130*Li,Pr=235}Pr*=xn(Math.min(Vt,we-1-Vt,nt,Le-1-nt)/7,0,1),et.data[Pi]=ri,et.data[Pi+1]=Wi,et.data[Pi+2]=ui,et.data[Pi+3]=Pr}rt.putImageData(et,0,0),Ze.needsUpdate=!0,i.invalidate()}}let ct=[],Ie=x1(a,v,hn,t.onSite),ze=new wt;a.add(ze);let Ke=(e.pirs||[]).map(G=>{let W=new wt;W.position.copy(hn(G.lat,G.lon,4)),W.quaternion.setFromUnitVectors(new $(0,0,1),W.position.clone().normalize());let te=.65,ae=new ot(new Ji(te,te+.018,80),new Zn({color:15848096,transparent:!0,opacity:.5,side:ln,depthWrite:!1}));W.add(ae);let we=new ot(new Ji(.06,.09,32),ae.material.clone());return W.add(we),ze.add(W),{pir:G,group:W,ring:ae}}),je=new ot(new Ji(.85,.9,80),new Zn({color:16777215,transparent:!0,opacity:.7,side:ln,depthWrite:!1}));je.visible=!1,a.add(je);let Be=new wt;a.add(Be);let at=[];function Y(){let G=e.collections||[];if(!(at.length<=G.length&&at.every((te,ae)=>te.collection.id===G[ae]?.id))){for(let te of at)for(let ae of[te.mesh,te.line])Be.remove(ae),ae.geometry.dispose(),ae.material.dispose();at.length=0}for(let te=0;te<at.length;te++)at[te].collection=G[te];if(at.length!==G.length)for(;at.length<G.length;){let te=G[at.length],ae=new Zn({color:9431279,transparent:!0,opacity:.075,side:ln,depthWrite:!1,blending:ms}),we=new ot(new rl(1,1,48,1,!0),ae);we.visible=!1,Be.add(we);let Le=A1([new $,new $],10809343,.5);Le.visible=!1,Be.add(Le),at.push({collection:te,mesh:we,line:Le})}}Y();let $e=S1(e,g),ke=G=>G&&(G.side==="red"?$e.has(G.id):!RM(e,G.id,g));function Xe(){let G=ee.filter(W=>W.side==="red"&&ke(W));return G.length?G:ee.filter(ke)}let be=_u(m.aspect),le={...be},Pe="theatre",it=1,yt=1,mt=null,zn=performance.now();m.position.copy(hn(23,118,3900)),m.lookAt(hn(13,115));function ii(G){Pe=["theatre","orbital","surface","globe","director"].includes(G)?G:"theatre",zn=performance.now(),mt=Pe==="surface"?ke(k.get(y)?.asset)?y:Xe()[0]?.id:null,Pe==="globe"&&Object.assign(le,{lat:18,lon:115,range:Su(m.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),Pe==="orbital"&&Object.assign(le,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),Pe==="theatre"&&Object.assign(le,_u(m.aspect)),Pe==="surface"&&Object.assign(le,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function Kl(G,W=!0){if(G==null){y=null,mt=null;return}if(!ke(k.get(G)?.asset))return;if(y=G,!W){mt!==G&&(mt=null);return}mt=G;let te=k.get(G),ae=_r(te.asset.route,g);Object.assign(le,{lat:ae.lat,lon:ae.lon,targetAlt:ae.alt||0,origin:0,range:9,tilt:.43}),Pe="focus",zn=performance.now()}ii("theatre");function Rr(){i.invalidate(),it=Math.max(1,n.clientWidth),yt=Math.max(1,n.clientHeight),s.setSize(it,yt,!1),m.aspect=it/yt,m.updateProjectionMatrix(),Pe==="theatre"&&le.lon===125&&(le.range=_u(m.aspect).range),Pe==="globe"&&le.origin===1&&(le.range=Su(m.aspect))}let ba=new ResizeObserver(Rr);ba.observe(n),Rr(),Object.assign(be,le);let pn=null,$i=null,Cr=!1;function ki(G){Pe==="director"&&(Pe="focus"),zn=performance.now();let W=Math.max(R1,le.range-le.origin*Ai);if(le.origin=0,le.range=GM(W,G,m.aspect),mt&&le.range>W){let te=Math.max(0,1.4-.25*Math.log(Math.max(1,le.range)));le.tilt=Math.min(le.tilt,te)}}function ya(G){if(G.button!==0||$i||pn?.id===G.pointerId)return;let W={x:G.clientX,y:G.clientY,startX:G.clientX,startY:G.clientY,id:G.pointerId};Cr=!!pn,pn?$i=W:pn=W,r.setPointerCapture(G.pointerId)}function _o(G){if(!pn)return;if($i){let ae=G.pointerId===pn.id?pn:$i;if(ae.id!==G.pointerId)return;let we=ae===pn?$i:pn,Le=Math.max(12,Math.hypot(ae.x-we.x,ae.y-we.y));ae.x=G.clientX,ae.y=G.clientY;let He=Math.max(12,Math.hypot(ae.x-we.x,ae.y-we.y));Le!==He&&ki(Le/He);return}if(pn.id!==G.pointerId)return;let W=G.clientX-pn.x,te=G.clientY-pn.y;if(Math.hypot(G.clientX-pn.startX,G.clientY-pn.startY)>4&&(Cr=!0),Cr)if(zn=performance.now(),Pe==="director"&&(Pe="focus"),G.shiftKey||mt&&le.range<12)le.heading-=W*.006,le.tilt=xn(le.tilt+te*.006,0,1.4);else{mt=null;let ae=xn(le.range/320,.001,.25);le.lon-=W*ae,le.lat=xn(le.lat+te*ae,-85,85)}pn.x=G.clientX,pn.y=G.clientY}function ks(G){if(pn?.id===G.pointerId)pn=$i;else if($i?.id!==G.pointerId)return;if($i=null,r.hasPointerCapture(G.pointerId)&&r.releasePointerCapture(G.pointerId),!qe&&!Cr&&G.type==="pointerup"){let W=r.getBoundingClientRect(),te=G.clientX-W.left,ae=G.clientY-W.top,we=null,Le=24;for(let He of k.values())if(He.screen&&ke(He.asset)){let rt=Math.hypot(He.screen.x-te,He.screen.y-ae);rt<Le&&(we=He,Le=rt)}we&&(y=we.asset.id,t.onSelect?.(y))}}function Ir(G){G.preventDefault();let W=G.deltaMode===1?16:G.deltaMode===2?yt:1;G.deltaY&&ki(Math.exp(xn(G.deltaY*W*(G.ctrlKey?.01:.0025),-.28,.28)))}function Mo(){!qe&&y&&Kl(y)}function kr(G){if(G.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(G.key)&&(G.preventDefault(),zn=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(G.key)&&G.stopPropagation();let W=xn(le.range/50,.02,4);G.key==="ArrowLeft"&&(le.lon-=W),G.key==="ArrowRight"&&(le.lon+=W),G.key==="ArrowUp"&&(le.lat=xn(le.lat+W,-85,85)),G.key==="ArrowDown"&&(le.lat=xn(le.lat-W,-85,85)),G.key==="+"&&ki(.8),G.key==="-"&&ki(1.25),G.key==="Escape"&&ii("theatre")}function So(G){G.preventDefault(),u=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function Eo(){u=!1,i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",ya),r.addEventListener("pointermove",_o),r.addEventListener("pointerup",ks),r.addEventListener("pointercancel",ks),r.addEventListener("lostpointercapture",ks),r.addEventListener("wheel",Ir,{passive:!1}),r.addEventListener("dblclick",Mo),r.addEventListener("keydown",kr),r.addEventListener("webglcontextlost",So),r.addEventListener("webglcontextrestored",Eo);let To=new $,wa=new $,Ql=new $;function uf(G,W){let te=Pe==="director"?Xe():[],ae=te.length>0;if(ae){let Ne=g/1800,gt=Ne%1;mt=te[Math.floor(Ne)%te.length].id,Object.assign(le,{origin:0,range:13+4*Math.cos(gt*Math.PI),heading:.52+1.9*gt+Math.floor(Ne)*2.4,tilt:.74-.27*Math.sin(gt*Math.PI)})}if(mt&&k.has(mt)){let Ne=_r(k.get(mt).asset.route,g);le.lat=Ne.lat,le.lon=Ne.lon,le.targetAlt=Math.max(.25,Ne.alt||0),(ae||be.range<12)&&(be.lat=Ne.lat,be.lon=Ne.lon,be.targetAlt=le.targetAlt)}!ae&&W.cinematic&&!pn&&performance.now()-zn>5e3&&(le.heading+=G*.025);let we=ae?1:1-Math.exp(-G*5.4);for(let Ne of["lat","range","tilt","targetAlt","origin"])be[Ne]+=(le[Ne]-be[Ne])*we;let Le=le.heading-be.heading;be.heading+=Math.atan2(Math.sin(Le),Math.cos(Le))*we;let He=((le.lon-be.lon+180)%360+360)%360-180;be.lon+=He*we;let rt=hn(be.lat,be.lon).normalize(),et=new $(-Math.sin(be.lon*da),0,-Math.cos(be.lon*da)),Qe=new $().crossVectors(rt,et).normalize().clone().multiplyScalar(Math.cos(be.heading)).addScaledVector(et,Math.sin(be.heading));To.copy(rt).multiplyScalar((Ai+be.targetAlt*Mu)*(1-be.origin)),wa.copy(To).addScaledVector(rt,be.range*Math.cos(be.tilt)).addScaledVector(Qe,-be.range*Math.sin(be.tilt)),wa.length()<Ai+.025&&wa.setLength(Ai+.025),m.position.copy(wa),Ql.copy(rt).multiplyScalar(Math.sin(be.tilt)).addScaledVector(Qe,Math.cos(be.tilt)).normalize(),m.up.copy(Ql),m.lookAt(To),m.updateMatrixWorld(),m.near=.1,m.updateProjectionMatrix()}function Js(G){let W=G.clone().sub(m.position),te=W.length();W.divideScalar(te||1);let ae=m.position.dot(W),we=m.position.lengthSq()-Ai*Ai,Le=ae*ae-we;if(Le<0)return!0;let He=-ae-Math.sqrt(Le);return He<0||He>te-.06}function Ps(G){let W=G.clone().project(m);return{x:(W.x+1)*it/2,y:(-W.y+1)*yt/2,z:W.z}}function F(G,W,te,ae){let we=G.asset.kind==="satellite",Le=we&&ae&&!G.orbit.visible;if(G.trail.visible=te,G.orbit.visible=we&&ae,!(te||G.orbit.visible))return;if(!Le&&Math.abs(W-G.lastTrailTime)<(we?3:15)){if(we&&te){let et=G.trail.geometry.attributes.position,Ze=et.count-1,{x:Qe,y:Ne,z:gt}=G.p;(et.getX(Ze)!==Math.fround(Qe)||et.getY(Ze)!==Math.fround(Ne)||et.getZ(Ze)!==Math.fround(gt))&&(et.setXYZ(Ze,Qe,Ne,gt),et.needsUpdate=!0)}return}G.lastTrailTime=W;let He=we?1800:G.asset.kind==="aircraft"?3600:18e3,rt=G.trail.geometry.attributes.position;for(let et=0;et<=96;et++){let Ze=_r(G.asset.route,Math.max(0,W-He*(1-et/96)));hn(Ze.lat,Ze.lon,Math.max(1.5,Ze.alt||0),Xs),rt.setXYZ(et,Xs.x,Xs.y,Xs.z)}if(rt.needsUpdate=!0,G.orbit.visible){let et=G.orbit.geometry.attributes.position;for(let Ze=0;Ze<=180;Ze++){let Qe=_r(G.asset.route,xn(W-2800+Ze/180*5600,0,e.duration||86400));hn(Qe.lat,Qe.lon,Qe.alt||0,Xs),et.setXYZ(Ze,Xs.x,Xs.y,Xs.z)}et.needsUpdate=!0}}function K(G){Y();for(let W of at){let te=W.collection,ae=te.start??te.t??te.requested??0,we=k.get(te.asset||te.asset_id)?.asset.sensor,Le=te.scan_end??Math.min(te.completed_at??te.end??ae+40,ae+(we==="EO"?20:we==="SAR"?25:40)),He=k.get(te.asset||te.asset_id),rt=(e.pirs||[]).find(un=>un.id===(te.pir||te.pir_id)),et=!!He&&!!rt&&ke(He.asset)&&!yu(He.asset,G)&&!AM(He.asset,G)&&G>=ae&&G<=Le;if(W.mesh.visible=W.line.visible=et,!et)continue;let Ze=He.p,Qe=hn(rt.lat,rt.lon,1),Ne=Ze.clone().sub(Qe),gt=Ne.length();W.mesh.position.copy(Ze).add(Qe).multiplyScalar(.5),W.mesh.quaternion.setFromUnitVectors(FM,Ne.normalize()),W.mesh.scale.set(.6,gt,.6);let xt=W.line.geometry.attributes.position;xt.setXYZ(0,Ze.x,Ze.y,Ze.z),xt.setXYZ(1,Qe.x,Qe.y,Qe.z),xt.needsUpdate=!0,W.line.geometry.computeBoundingSphere(),W.mesh.material.opacity=.045+.035*Math.sin((G-ae)*.1)**2}}function me(G,W={}){if(x||u)return;g=xn(Number.isFinite(G)?G:0,0,e.duration||86400);let te=performance.now(),ae=Math.min(.1,Math.max(.001,(te-_)/1e3));_=te,S+=(1/ae-S)*.035;let we=W.quality||"high";if(w!==we&&(w=we,s.setPixelRatio(Math.min(window.devicePixelRatio||1,w==="low"?1:w==="medium"||w==="balanced"?1.4:1.8)),Rr()),ue.sunDir.value.copy(zh(I,g)),Re.position.copy(ue.sunDir.value).multiplyScalar(400),Ce.time.value=g,$e=W.contacts||S1(e,g),y&&!ke(k.get(y)?.asset)&&(y=null),mt&&!ke(k.get(mt)?.asset)&&(mt=null,Pe!=="director"&&ii("theatre")),uf(ae,W),!i.changed(g,be,y,W))return;let Le=WM(be.range,b.day==="ready");fe.visible=Le>0,fe.material.blendAlpha=Le,J.group.visible=Le<1,J.atmosphereFade.value=1-Le,J.clouds.visible=W.weather!==!1&&!Oe,J.opacity.value=.54+.24*gn.smoothstep(be.range,54,195),Ce.cloudShadow.value=J.clouds.visible?J.opacity.value/.78:0,Ge.visible=W.weather!==!1&&!W.cinematic,Ge.visible&&Ye(g),qe=Ue(W.stops,it,yt,W.stopPanel?.offsetTop),ue.spacing.value=Math.log(be.range*.078)/Math.log(5),oe.visible=Be.visible=!W.cinematic;let He=!qe&&W.encounters!==!1?OM(e,null,g):null,rt=He?.event.asset,et=0,Ze=k.get(rt),Qe=Ze?_r(Ze.asset.route,g):null,Ne=Qe&&hn(Qe.lat,Qe.lon,Math.max(.25,Qe.alt||0)),gt=p(Ne,He,be.range),xt;if(gt&&W.labels!==!1&&!W.cinematic&&Js(gt)){let Me=Ps(gt);Me.z>-1&&Me.z<1&&Me.x>0&&Me.x<it&&Me.y>0&&Me.y<yt&&(xt=Me,de.style.left=Math.round(Me.x)+"px",de.style.top=Math.round(Me.y)+"px")}de.hidden=!xt;let un=({asset:Me})=>Me.id===rt?0:Me.side==="blue"?Me.kind==="satellite"?2:1:Me.id===y?3:Me.side==="red"?4:5,si=Array.from(k.values()).sort((Me,nt)=>un(Me)-un(nt)||Me.asset.id.localeCompare(nt.asset.id)),mn=new Map;for(let Me of q.values())Me.hidden=!0;for(let Me of si)if(yu(Me.asset,g)){let nt=Me.asset.home.id;mn.has(nt)||mn.set(nt,[]),mn.get(nt).push(Me)}let ls=[];for(let[Me,nt]of mn){let{lat:Vt,lon:It}=nt[0].asset.home,Pi=hn(Vt,It,.25),{x:ri,y:Wi,z:ui}=Ps(Pi);ui>-1&&ui<1&&ri>0&&ri<it&&Wi>0&&Wi<yt&&Js(Pi)&&ls.push({x:ri,y:Wi,stand:nt,tag:q.get(Me)})}let{slots:kt,tags:Bt,occupied:Pt}=$M(ls,it,yt,Xp(be.range),!qe&&W.labels!==!1&&!W.cinematic);for(let[Me,{left:nt,top:Vt}]of Bt)Me.hidden=!1,Me.style.left=Math.round(nt)+"px",Me.style.top=Math.round(Vt)+"px";for(let Me of si){if(!ke(Me.asset)){Me.trail.visible=Me.orbit.visible=!1,Me.pin.style.display=Me.label.style.display="none",Me.screen=null;continue}let nt=yu(Me.asset,g);Me.aircraft&&nt!==Me.parked&&(Me.parked=nt,Me.label.classList.toggle("wf-parked",nt),Me.label.title=(Me.asset.roster?.type||go(Me.asset))+" \xB7 "+(nt?"Parked at "+Me.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Vt=_r(Me.asset.route,g);hn(Vt.lat,Vt.lon,Math.max(.25,Vt.alt||0),Me.p),F(Me,g,!nt&&Me.asset.side!=="red"&&W.trails!==!1,W.orbits!==!1);let It=Ps(Me.p),Pi=It.z>-1&&It.z<1&&It.x>0&&It.x<it&&It.y>0&&It.y<yt&&Js(Me.p);if(nt&&kt.has(Me)&&(It.y=kt.get(Me)),Me.screen=Pi?It:null,Me.pin.style.display=Pi?"block":"none",Me.label.style.display="none",!Pi)continue;let ri=Math.round(It.x),Wi=Math.round(It.y),ui=12;if(Me.aircraft||Me.fighter){let Lr=(Me.fighter?PM:Xp)(be.range),Ro=Dr=>{let y0=_r(Me.asset.route,Dr);return Ps(hn(y0.lat,y0.lon,Math.max(.25,Vt.alt||0),Xs))},Ls=nt?-35:mg(Ro(g-.5),Ro(g+.5));Me.pin.style.width=Me.pin.style.height=Lr+"px",Me.pin.style.transform=`translate(${ri-Lr/2}px,${Wi-Lr/2}px) rotate(${Ls}deg)`,ui=Lr/2+4}else Me.pin.style.transform=`translate(${ri-4}px,${Wi-4}px) rotate(45deg)`;if(qe||W.cinematic||W.labels===!1||et>=20)continue;let Pr=Me.asset.side==="blue",Li=(nt&&it>550?71:20)+Math.ceil(Me.label.textContent.length*7.5),Bx=Pr?[0,-26,26,-52,52,-78,78]:[0,26,-26],Ao;for(let Lr of Bx){for(let Ro of[1,-1]){let Ls=ri+(Ro===1?ui:-ui-Li),Dr=Wi+Lr;if(!(Ls<0||Ls+Li>it||Dr<12||Dr>yt-12)&&!(xt&&!Pr&&Math.abs(Ls+Li/2-xt.x)<94&&Math.abs(Dr-(xt.y-14))<75)&&!Hh(Pt,Ls,Ls+Li,Dr,2)){Ao={left:Ls,cy:Dr,right:Ls+Li,side:Ro,dy:Lr};break}}if(Ao)break}if(!Ao)continue;let{left:zx,cy:Hx,dy:v0,side:b0}=Ao;Me.label.style.display="block",Me.label.style.transform="translate("+zx+"px,"+(Hx-10)+"px)",Me.label.style.setProperty("--pin-side",b0===1?"0%":"100%"),Me.label.style.setProperty("--pin-line",Math.hypot(ui,v0)-(Me.aircraft||Me.fighter?ui-4:4)+"px"),Me.label.style.setProperty("--pin-angle",Math.atan2(-v0,-b0*ui)+"rad"),Pt.push(Ao),et++,Me.label.style.opacity=Me.asset.side==="red"||y===Me.asset.id?"1":".91"}_e&&_e!==Ze&&(_e.label.classList.remove("wf-airborne"),_e.label.textContent=go(_e.asset)),_e=Ze?.asset.side==="blue"?Ze:null,rt&&Ze?.asset.side==="blue"&&!Ze.label.classList.contains("wf-airborne")&&(Ze.label.classList.add("wf-airborne"),Ze.label.textContent=go(Ze.asset)),N(g,W.coverage!==!1&&!W.cinematic,k,e),Ie(W.sites,{project:Ps,visibleFromCamera:Js,width:it,height:yt,hidden:!!W.cinematic||qe,occupied:Pt,labels:W.labels!==!1});for(let Me of De){let nt=Ps(Me.pos),Vt=!W.cinematic&&W.labels!==!1&&be.range>9&&be.range<178&&nt.z<1&&Js(Me.pos),It=Me.el.textContent.length*(Me.large?6:4.5);Me.el.style.display=Vt&&!Hh(Pt,nt.x-It,nt.x+It,nt.y)?"block":"none",Vt&&(Me.el.style.left=`${nt.x}px`,Me.el.style.top=`${nt.y}px`)}for(let{pir:Me,group:nt,ring:Vt}of Ke)nt.visible=!W.cinematic&&g>=(Me.issued||0)&&g<=(Me.deadline||e.duration||86400),Vt.material.opacity=.23+.1*Math.sin(g*.04);if(je.visible=!W.cinematic&&!!k.get(y)?.screen,je.visible){let Me=k.get(y);je.position.copy(Me.p),je.quaternion.copy(m.quaternion),je.scale.setScalar(Me.p.distanceTo(m.position)*12/yt),je.material.opacity=.55+.2*Math.sin(g*.4)}K(g),s.render(a,m)}function he(G){if(x||!G||G.id!==e.id)return!1;e=G,i.invalidate();let W=new Map([...e.assets||[],...e.satellites||[]].map(te=>[te.id,te]));for(let[te,ae]of k)W.has(te)&&(ae.asset=W.get(te));for(let te of Ke)te.pir=(e.pirs||[]).find(ae=>ae.id===te.pir.id)||te.pir;return Y(),!0}function ie(){if(x)return;x=!0,ba.disconnect(),r.removeEventListener("lostpointercapture",ks);for(let[te,ae]of[["pointerdown",ya],["pointermove",_o],["pointerup",ks],["pointercancel",ks],["wheel",Ir],["dblclick",Mo],["keydown",kr],["webglcontextlost",So],["webglcontextrestored",Eo]])r.removeEventListener(te,ae);let G=new Set,W=new Set;for(let te of[a,o])te.traverse(ae=>{ae.geometry&&G.add(ae.geometry);for(let we of Array.isArray(ae.material)?ae.material:[ae.material])we&&W.add(we)});for(let te of G)te.dispose();for(let te of W)te.dispose();for(let te of E)te.dispose();s.dispose(),s.forceContextLoss(),r.remove(),v.remove()}function Ve(){let G=[re,oe,Be,ze,je,Ge,f],W="Coral-Sentry-"+Pe+"-"+Math.floor(g)+"s.png";return cg(s,a,m,W,G)}return{update:me,resize:Rr,setView:ii,focus:Kl,setPayload:he,destroy:ie,saveStill:Ve,renderCameraEarth:Z,diagnostics:()=>({webgl:!0,contextLost:u,textures:{...b},assets:k.size,collections:at.length,activeBeams:at.filter(G=>G.mesh.visible).length,view:Pe,selected:y,fps:Math.round(S),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((m.position.length()-Ai)/Mu),chartWeight:fe.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var k1=35,ZM=.6,JM=.08,KM=.95,QM=25,P1=15,e5=35,Eu=n=>Math.max(0,Math.min(1,n)),ei=(n,e=4)=>Math.round(n*10**e)/10**e;function Tu(n){let e=1;for(let t of n)e*=1-Eu(t);return 1-e}function Vh(n,e,t,i=1,s=0){let r=[];for(let a of n){let o=Mi(e,a),l=a.range_km,c=Eu((l-o+k1)/(2*k1));if(c<=0)continue;let d=Math.min(KM,(a.readiness??.7)+JM*s*(a.event?0:1)),h=1-ZM*Math.min(1,o/l)**2,f=a.pk??.7,p=d*t*c*f*h*i;r.push({id:a.id,name:a.name,kind:a.kind||"sam",p:ei(p),readiness:ei(d,2),willingness:ei(t,2),geometry:ei(c,2),pk:f,rangeFactor:ei(h,2),susceptibility:i,distanceKm:Math.round(o),rangeKm:Math.round(l),event:!!a.event})}return r.sort((a,o)=>o.p-a.p),{p:ei(Math.min(.97,Tu(r.map(a=>a.p)))),parts:r}}function L1(n){return n.parts.length?n.parts.map(t=>`${t.name} ${tn(t.p)} (ready ${t.readiness.toFixed(2)} \xD7 fire ${t.willingness.toFixed(2)} \xD7 in-envelope ${t.geometry.toFixed(2)} \xD7 pk ${t.pk.toFixed(2)} \xD7 range ${t.rangeFactor.toFixed(2)}`+(t.susceptibility!==1?` \xD7 aircraft ${t.susceptibility.toFixed(2)}`:"")+")").join("; ")+(n.parts.length>1?`; combined 1 \u2212 \u03A0(1 \u2212 p) = ${tn(n.p)}`:""):"outside every air-defence envelope"}var D1=n=>1-(1-n)**.5,N1=n=>1-(1-n)**(1/12);function O1(n,e,t){let i=[];for(let s of n){if(s.kind!=="asat_laser")continue;let r=ws(s,t).elevation,a=ws(e,t),o=ws(s,t),l=Mi(e,s),c=(a.slantKm**2+o.slantKm**2-(2*6371.0088*Math.sin(l/6371.0088/2))**2)/(2*a.slantKm*o.slantKm),d=Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI,h=Eu((r-P1)/(e5-P1)),f=Math.exp(-((d/QM)**2)),p=(s.risk??.3)*h*f;p>=.005&&i.push({id:s.id,name:s.name,p:ei(p),siteP:s.risk??.3,elevation:ei(r,1),mask:ei(h,2),offAxis:ei(d,1),falloff:ei(f,3),distanceKm:Math.round(l)})}return i.sort((s,r)=>r.p-s.p),{p:ei(Tu(i.map(s=>s.p))),parts:i}}function F1(n,e){let t=[];for(let i of n){if(i.kind!=="asat_jammer")continue;let s=Mi(i,e),r=i.reach_km||400,a=Math.exp(-((s/r)**2)),o=(i.risk??.2)*a;o>=.01&&t.push({id:i.id,name:i.name,p:ei(o),siteP:i.risk??.2,distanceKm:Math.round(s),reachKm:Math.round(r),falloff:ei(a,3)})}return t.sort((i,s)=>s.p-i.p),{p:ei(Tu(t.map(i=>i.p))),parts:t}}function U1(n,e){let t=Math.round(n*100),i=Math.round(e*100);if(t===i)return`unchanged at ${i}%`;if(t<=0)return`from 0% to ${i}%`;let s=Math.round((e-n)/n*100);return`from ${t}% to ${i}% (${s>0?"increased":"reduced"} by ${Math.abs(s)}%)`}var Gh={};function B1(n,e,t=4){let i=n.stages;return e<=1?i[0]:e<=Math.max(2,Math.floor((t+1)/2))?i[1]:i[2]}function Au(n,e){let t=e.observations,i=B1(n,e.turn,e.max_turn),s=v=>t.filter(x=>x.kind===v),r=s("own_activity"),a=v=>[...v].sort(),o=a(new Set(r.filter(v=>v.sensitivity==="high").map(v=>v.sector)));o.length||(o=a(new Set(r.map(v=>v.sector))));let l=a(new Set(r.map(v=>v.sector).filter(v=>!o.includes(v)))),c={};for(let v of s("aircraft_detection"))c[v.sector]=(c[v.sector]||0)+1;let d=s("base_recon"),h=a(new Set(d.flatMap(v=>v.reach||[]))),f=[];o.length&&f.push(`Main effort to protect: sector(s) ${o.join(", ")}.`+(l.length?` Lesser activity in ${l.join(", ")}.`:"")),Object.keys(c).length&&f.push("Adversary ISR aircraft were detected over "+Object.entries(c).sort().map(([v,x])=>`${v} (${x} time${x>1?"s":""})`).join(", ")+".");for(let v of d)f.push(`Reconnaissance of ${v.name}: ${(v.ready||[]).join(", ")||"nothing"} ready to fly; within reach of sector(s) ${(v.reach||[]).join(", ")||"none"}.`);let p=a(new Set(s("comms_observed").map(v=>v.channel)));p.length&&f.push(`His reports have been observed moving on: ${p.join(", ")}.`);let m=s("public_pass").length;return m&&f.push(`${m} satellite pass(es) over the area this period are predictable from public orbits.`),{stage:i.key,stageName:i.name,intent:i.intent,mainEffort:o,otherActivity:l,detections:c,threatened:h,lines:f}}function t5(n,e){let{observations:t,turn:i}=e,s=Au(n,e),r=B1(n,i,e.max_turn),a=new Set(s.mainEffort),o=new Set(s.otherActivity),l=s.detections,c=(u,g=1,y=.7,w=.45)=>a.has(u)?g:o.has(u)?y:w,d=Object.fromEntries(t.filter(u=>u.kind==="own_sector").map(u=>[u.sector,u])),h=Object.fromEntries(t.filter(u=>u.kind==="own_activity").map(u=>[u.sector,u])),f=t.filter(u=>u.kind==="own_history"),p=(u,g)=>Math.max(-9,...f.filter(y=>y.action===u&&y.target===g).map(y=>y.turn_used)),m=i>=(e.max_turn??4),v=[];function x(u,g,y,w,_){let S=n.moves[u];if(!S||w<=0)return;let A=S.family==="posture"?r.posture:r[S.family];if(n.delayed.includes(u)&&m)return;let I=p(u,g)===i-1?.55:1;v.push({type:u,target:g,provenance:y,score:Math.round(w*A*I*1e3)/1e3,principle:S.principle,rationale:n.principles[S.principle].title.split(":")[0]+": "+_})}for(let u of t)if(u.kind==="public_pass"){let g=u.sector,y=(u.sensor||"EO")==="EO",w=c(g),_=u.national?1.15:1;y&&d[g]&&x("DECEPTION",g,(h[g]||d[g]).obs_id,.95*w,`an optical satellite (${u.asset}) passes over sector ${g} at ${u.time||"a known time"}; cover the activity there`),y||x("DOWNLINK_DEGRADATION",u.asset,u.obs_id,.8*w*_,`radar sees through camouflage, so delay what ${u.asset} collects over sector ${g}`),x("SAT_INTERRUPTION",u.asset,u.obs_id,.7*w*_,`${u.asset} is a key sensor node over sector ${g}; take it out of the system`)}else if(u.kind==="aircraft_detection"){let g=u.sector,y=c(g,1,.8,.6)*(1+.2*((l[g]||1)-1));x("AIRBORNE_DENIAL",g,u.obs_id,.9*y,`ISR aircraft have worked sector ${g}; close the airspace over it`),x("FIGHTER_CAP",g,u.obs_id,.75*y,`his aircraft return to sector ${g}; have a patrol waiting next period`),d[g]&&(l[g]||0)>=2&&x("SAM_REDEPLOY",g,u.obs_id,.95*y,`repeated ISR flights over sector ${g}; bring a second battery forward`)}else if(u.kind==="own_activity"){let g=u.sector;d[g]||(x("SURFACE_PICKET",g,u.obs_id,.8,`the activity in sector ${g} has no air defence of its own; station a destroyer there`),x("FIGHTER_CAP",g,u.obs_id,.55,`cover the undefended activity in sector ${g} with a patrol`))}else if(u.kind==="base_recon")for(let g of u.reach||[])(u.ready||[]).length&&x("FIGHTER_CAP",g,u.obs_id,.85*(a.has(g)?1:.5),`reconnaissance shows ${u.ready.length} aircraft ready at ${u.name}, within reach of sector ${g}`);else u.kind==="known_airfield"?x("UAS_RECON",u.base,u.obs_id,p("UAS_RECON",u.base)<0?.9:.5,`watch the flight line at ${u.name} to learn what will fly next`):u.kind==="comms_observed"?x("COMMS_DISRUPTION",u.channel,u.obs_id,1,`his reports move on ${u.channel}; cut the link and the report does not arrive`):u.kind==="known_infrastructure"&&x("COMMS_DISRUPTION",u.channel,u.obs_id,.5,`${u.channel} is fixed infrastructure and his first choice for reporting`);for(let u of s.threatened.filter(g=>d[g]).sort())x("AIRBORNE_DENIAL",u,d[u].obs_id,.5*(a.has(u)?1:.6),`aircraft seen readying within reach of sector ${u}`);return v}function z1(n,e){if(!Object.keys(Gh).length)for(let[l,c]of Object.entries(n.lines))for(let d of c.moves)Gh[d]=l;let t=(l,c)=>c.score-l.score||(l.type<c.type?-1:l.type>c.type?1:0)||(String(l.target)<String(c.target)?-1:String(l.target)>String(c.target)?1:0),i=t5(n,e).sort(t),s=[],r={},a=l=>s.some(c=>c.target===l.target)||(r[l.type]||0)>=2?!1:(r[l.type]=(r[l.type]||0)+1,s.push({type:l.type,target:l.target,provenance:l.provenance,rationale:l.rationale,principle:l.principle,line:Gh[l.type],score:l.score}),!0),o=Object.keys(n.lines).map(l=>i.find(c=>Gh[c.type]===l)).filter(Boolean);for(let l of o.sort(t))s.length<e.budget&&a(l);for(let l of i){if(s.length>=e.budget)break;a(l)}return s}var Ru=60,$1=18,Mr=(n,e)=>(n||[]).find(e),H1=(n,e)=>n.replace(/\{(\w+)\}/g,(t,i)=>e[i]??"");function Gi(n,e){return Math.min(n.meta.periods-1,Math.max(0,Math.floor(e/n.meta.period_seconds)))}function ku(n,e,t,i,s){let r=e.profiles[s];if(s==="close")return{centre:{lat:i.lat,lon:i.lon},radius:r.orbit_km,profile:s};let a=n.sectors[i.sector],o=e.holding||e.home,l=a.ring_km?Math.min(a.ring_km+40,Math.max(0,Mi(a,o)-20)):70,c=ro(a,o,l);return Mi(c,i)>r.range_km*.9&&(c=ro(i,o,r.range_km*.88)),{centre:c,radius:$1,profile:s}}function Pu(n,e){return[...n.threats,...e?.systems||[]]}function W1(n,e,t){let i=n.meta.posture;return Math.min(.95,n.sectors[e.sector].willingness*i[Math.min(t,i.length-1)])}function q1(n,e,t,i,s,r,a=s.profile){let o=e.periods[r],l=new Set(e.detections.filter(d=>d.sector===i.sector&&d.period<r).map(d=>d.period)).size+(o?.recon.has(t.home.id)?1:0),c=Vh(Pu(n,o),s.centre,W1(n,i,r),t.susceptibility,l);return{...c,alerts:l,warned:!!o?.recon.has(t.home.id),why:L1(c),ingress:D1(c.p),hourly:N1(c.p),killShare:a==="close"?t.close_kill_share??t.kill_share:t.kill_share}}function n5(n,e,t){return{index:n,start:e,end:t,ccd:new Set,denied:new Set,closeDenied:new Set,satDown:new Map,downlink:new Set,comms:new Map,systems:[],baseClosed:new Set,nmc:new Set,ped:!1,surge:new Set,recon:new Set,red:null,white:[]}}function i5(n,e={}){let t=n.seed,i=n.duration,s=n.meta.period_seconds,r=n.meta.periods,a=[...e.orders||[]].sort((M,C)=>M.t-C.t),o=[...e.reports||[]].sort((M,C)=>M.t-C.t),l=[...e.escalations||[]].sort((M,C)=>M.t-C.t),c=n.pirs.map(M=>({...M,baseDeadline:M.deadline,changes:[]})),d=new Map(c.map(M=>[M.id,M])),h={periods:[],events:[],red:[],detections:[],satOutages:[],aircraft:new Map,pirs:c,tips:[],rejected:[]},f=(M,C,D,L,O={})=>h.events.push({id:C+"-"+h.events.length,t:M,side:"white",kind:C,title:D,detail:L,severity:"info",...O}),p=new Map;for(let M of n.assets.filter(qt)){let C=M.route[0],D=C.alt>0;p.set(M.id,{asset:M,phase:D?"holding":"parked",lat:C.lat,lon:C.lon,alt:C.alt,centre:D?{lat:C.lat,lon:C.lon}:null,radius:$1,angle:0,profile:D?"standoff":"close",readyAt:0,order:null,pir:null,route:[],timeline:[],checks:0,nextCheck:1/0,sorties:0,detected:new Set})}let m=[],v=[],x=0,u=0,g=null,y=(M,C)=>{let D=M.timeline.at(-1),L={t:C,phase:M.phase,pir:M.pir?.id||null,profile:M.profile,order:M.order?.id||null,readyAt:M.readyAt,eta:M.eta??null,damaged:!!M.damaged};(!D||["phase","pir","profile","order","readyAt","damaged"].some(O=>D[O]!==L[O]))&&M.timeline.push(L)},w=(M,C)=>{let D=M.route.at(-1);D&&D.t===C?Object.assign(D,{lat:M.lat,lon:M.lon,alt:M.alt}):M.route.push({t:C,lat:M.lat,lon:M.lon,alt:M.alt})},_=(M,C)=>{let D=n.pirs.find(pe=>pe.sector===M)||{sector:M,...n.sectors[M]},L=n.assets.find(pe=>pe.profiles.close&&!pe.profiles.standoff),O=n.assets.find(pe=>pe.profiles.standoff),B=g.index,U=W1(n,D,B),V=(pe,Ce)=>ku(n,pe,pe.holding||pe.home,{...D,lat:n.sectors[M].lat,lon:n.sectors[M].lon},Ce).centre,H=Pu(n,{systems:g.systems.filter(pe=>pe!==C)}),ge=Pu(n,g),se=(pe,Ce)=>pe?U1(Vh(H,V(pe,Ce),U,pe.susceptibility).p,Vh(ge,V(pe,Ce),U,pe.susceptibility).p):"not applicable";return{risk_change:se(L,"close"),standoff_change:se(O,"standoff")}};function S(M,C){let D=[],L=(H,ge)=>D.push({obs_id:`OBS-${M+1}-${String(D.length+1).padStart(2,"0")}`,kind:H,...ge}),O=Object.values(n.sectors).sort((H,ge)=>H.id<ge.id?-1:1);for(let H of O)H.defended&&L("own_sector",{sector:H.id,name:H.name});let B={};for(let H of n.pirs)B[H.sector]=Math.min(B[H.sector]??9,H.priority);for(let H of Object.keys(B).sort())L("own_activity",{sector:H,name:n.sectors[H].name,sensitivity:B[H]===1?"high":"routine",note:"own force activity that higher command wants concealed"});let U=[...new Set(n.assets.filter(qt).map(H=>H.home.id))].sort();for(let H of U)L("known_airfield",{base:H,name:n.bases[H].name});for(let H of[...g.recon].sort()){let ge=[...p.values()].filter(pe=>pe.asset.home.id===H&&pe.phase==="parked"&&pe.readyAt<=C),se=O.filter(pe=>ge.some(Ce=>Mi(Ce.asset.home,pe)<=Ce.asset.speed_kmh*5)).map(pe=>pe.id);L("base_recon",{base:H,name:n.bases[H].name,ready:ge.map(pe=>pe.asset.roster.type.split(" (")[0]).sort(),reach:se})}let V=[];for(let H of n.satellites.filter(Kn))for(let ge of O){let se=Ws(n,H,ge).find(pe=>pe.start>=C&&pe.start<C+s&&!(H.sensor==="EO"&&xh(n,H,ge,pe.tca).dark));se&&V.push({asset:H.id,asset_type:H.type,sector:ge.id,time:Ee(se.start),sensor:H.sensor,national:!!H.national,start:se.start,end:se.end,note:"public orbital geometry; tasking unknown"})}for(let H of V.sort((ge,se)=>ge.start-se.start||(ge.asset<se.asset?-1:1)))L("public_pass",H);for(let H of h.detections)H.period<M&&n.sectors[H.sector].defended&&L("aircraft_detection",{asset_type:H.type,sector:H.sector,turn_detected:H.period+1});L("known_infrastructure",{channel:"PRIMARY"});for(let H of[...new Set(o.filter(ge=>ge.t<C&&ge.channel&&ge.action!=="WITHHOLD").map(ge=>ge.channel))].sort())L("comms_observed",{channel:H});for(let H of v)L("own_history",H);return{turn:M+1,max_turn:r,budget:n.meta.red_budget,observations:D}}function A(M,C,D,L){let O={period:M,t:C,estimate:Au(n.doctrine,D),moves:[],observations:D.observations.length};for(let B of L){let U=D.observations.find(H=>H.obs_id===B.provenance),V={...B,label:n.doctrine.moves[B.type].label,effect:""};if(B.type==="DECEPTION")g.ccd.add(B.target),V.effect=`Camouflage, concealment and deception over ${n.sectors[B.target].name} until ${Ee(C+s)}.`;else if(B.type==="DOWNLINK_DEGRADATION")g.downlink.add(B.target),V.effect=`${B.target} downlink jammed until ${Ee(C+s)}.`;else if(B.type==="SAT_INTERRUPTION"){let H=n.satellites.find(pe=>pe.id===B.target),ge=Math.min(i,U.start+n.meta.sat_disable_hours*3600);h.satOutages.push({sat:B.target,kind:H.sensor==="EO"?"dazzle":"jam",from:U.start,passEnd:U.end,until:ge,sector:U.sector}),V.effect=`${B.target} ${H.sensor==="EO"?"dazzled":"jammed"} on its ${Ee(U.start)} pass; payload offline until ${Ee(ge)}.`;let se=Mr(n.narratives.SAT_INTERRUPTION?.[H.sensor],pe=>pe.fx===(H.sensor==="EO"?"dazzle":"jam"));f(U.end,"sat_interrupted",`${H.name}: payload offline`,`${se?.text||""} ${H.name} is unavailable until ${Ee(ge)}.`.trim(),{severity:"major",asset:H.id,end:ge})}else if(B.type==="COMMS_DISRUPTION"){let H=n.comms.channels[B.target],ge=H.disruptions||[],se=ge[Math.floor(_s(t,`comms:${M}:${B.target}`)*ge.length)]||{title:"Channel disrupted",how:"",effect:"",restore:""};g.comms.set(B.target,{...se,source:"red"}),V.effect=`${H.name} down until ${Ee(C+s)}: ${se.title}.`,f(C+600,"comms_down",`J6: ${H.name} down`,`${se.title}. ${se.how} ${se.effect} The ${H.name.toLowerCase()} is down until ${Ee(C+s)}.`,{severity:"major",channel:B.target,end:C+s})}else if(B.type==="AIRBORNE_DENIAL"){g.denied.add(B.target);let H=n.narratives.AIRBORNE_DENIAL||[],ge=H[Math.floor(_s(t,`deny:${M}:${B.target}`)*H.length)];V.effect=`Airspace over ${n.sectors[B.target].name} closed to ISR aircraft until ${Ee(C+s)}.`,f(C+300,"airspace_closed",`J2: air-defence closure over ${n.sectors[B.target].name}`,`${ge?.text||""} Any aircraft holding an orbit for ${n.sectors[B.target].name} will be turned away until ${Ee(C+s)}. Satellites are unaffected.`.trim(),{severity:"major",sector:B.target,end:C+s})}else m.push({type:B.type,target:B.target,period:M+1}),V.effect="Ordered now; in force next period.";v.push({action:B.type,target:B.target,turn_used:M+1}),O.moves.push(V)}g.red=O,h.red.push(O)}function I(M,C){g=n5(M,C,C+s),h.periods.push(g);for(let O of m.filter(B=>B.period===M)){if(O.type==="UAS_RECON"){g.recon.add(O.target),f(C+120,"counter_recon","J2: OPFOR reconnaissance UAS off your airfield",`A PLA WZ-7 high-altitude, long-endurance (HALE) reconnaissance UAS held an orbit off ${n.bases[O.target].name} last period with line of sight to the flight line. Assess that OPFOR has observed aircraft readiness at that base: air defences facing sorties from there are at a raised alert state this period.`,{severity:"moderate",base:O.target,end:C+s});continue}let B={FIGHTER_CAP:"CAP",SAM_REDEPLOY:"SAM_MOVE",SURFACE_PICKET:"PICKET"}[O.type],U=n.event_systems[B];if(!U)continue;let V=n.sectors[O.target],H={id:`${B}-${O.target}-${M+1}`,name:U.name,kind:U.kind,range_km:U.range_km,pk:U.pk,readiness:U.readiness,lat:V.lat+(U.dlat||0),lon:V.lon+(U.dlon||0),event:!0,sector:O.target,until:C+s};g.systems.push(H),f(C+120,"threat",U.title,`${Ee(C)}. `+V1(H1(U.text,{sector:V.name,..._(O.target,H)})),{severity:"major",sector:O.target,end:C+s})}for(let O of n.white_events.filter(B=>B.period===M)){let B=O.effect,U=O.candidates,V={},H=!0;if(B.comms_down){let se=n.comms.channels[B.comms_down];g.comms.set(B.comms_down,{title:O.title,how:"",effect:"",restore:"",source:"white",cause:B.cause}),V.channel=se.name.toLowerCase()}else if(B.asset_down?.kind==="sat"){let se=Mr(U.assets,Ce=>!g.satDown.has(Ce)&&!h.satOutages.some(J=>J.sat===Ce&&J.until>C)),pe=n.satellites.find(Ce=>Ce.id===se);pe&&(g.satDown.set(se,{why:B.asset_down.why,until:C+s}),Object.assign(V,{asset:pe.name,asset_type:pe.type})),H=!!pe}else if(B.asset_down?.kind==="air"){let se=Mr(U.assets,pe=>p.get(pe)?.phase==="parked"&&p.get(pe).readyAt<=C);if(se){let pe=p.get(se);g.nmc.add(se),pe.readyAt=C+s,Object.assign(V,{asset:pe.asset.name,asset_type:pe.asset.roster.type})}H=!!se}else if(B.base_closed){let se=Mr(U.bases,pe=>[...p.values()].some(Ce=>Ce.asset.home.id===pe&&Ce.phase!=="lost"));se&&(g.baseClosed.add(se),V.base=n.bases[se].name),H=!!se}else if(B.latency?.vendor_pick){let se=n.satellites.find(pe=>pe.id===Mr(U.assets,Ce=>n.satellites.some(J=>J.id===Ce)));se&&(g.surge.add(se.id),Object.assign(V,{asset:se.name,asset_type:se.type,latency:"two hours"})),H=!!se}else if(B.latency)g.ped=!0;else if("deadline_shift"in B){let se=d.get(Mr(U.pirs,pe=>{let Ce=d.get(pe);return Ce.issued<=C&&Ce.deadline-s>C&&!o.some(J=>J.pir===pe&&J.t<C&&J.action!=="ESCALATE")}));se&&(se.deadline-=s,se.changes.push({t:C,deadline:se.deadline,why:"brief"}),Object.assign(V,{pir:se.id,deadline:Ee(se.deadline)})),H=!!se}else if(B.close_denied){let se=Mr(U.sectors,pe=>n.sectors[pe]);g.closeDenied.add(se),V.sector=n.sectors[se].name}else if(B.partner_report){let se=d.get(Mr(U.pirs,pe=>d.get(pe).issued<=C&&d.get(pe).deadline>C));se&&(h.tips.push({t:C+180,pir:se.id,text:B.partner_report}),Object.assign(V,{pir:se.id,sector:n.sectors[se.sector].name})),H=!!se}if(!H)continue;let ge=H1(O.text.replace("turn {deadline}","{deadline}").replace("{latency} period after collection instead of two","{latency} after collection instead of six hours").replace(/this period/g,`until ${Ee(C+s)}`).replace(/one period late/g,"six hours late"),V);g.white.push({...O,values:V}),f(C+180,"white_event",O.title,`${Ee(C)}. `+V1(ge),{severity:O.kind==="support"?"info":"moderate",key:O.key,end:C+s,tag:O.tag})}let D=S(M,C);A(M,C,D,z1(n.doctrine,D));let L=Hl(n,M);f(C,"metoc",`METOC: period ${M+1}`,`${L.pattern}. Winds aloft ${L.wind}.`,{brief:L,period:M}),M===0&&f(0,"inject","J2: Operation CORAL SENTRY",`${Ee(0)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues ${c.filter(O=>O.issued===0).map(O=>O.id).join(", ")}. Report by each requirement's latest time information is of value (LTIOV).`,{severity:"major"}),M===r-1&&f(C,"inject","J2: final reporting period",`${Ee(C)}. Final reporting period. At ${Ee(i)} the Commander decides whether to move U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report.`,{severity:"major"})}function b(M,C,D){let L=d.get(C.pir),O=M.asset;if(!L||!O.profiles[C.profile]||L.issued>C.t)return"unknown requirement";if(g.closeDenied.has(L.sector)&&C.profile==="close")return"stand-off restriction";if(M.phase==="parked"){if(D<M.readyAt)return"not ready";if(g.baseClosed.has(O.home.id))return"airfield closed";M.sorties++,f(D,"launch",`${O.name} airborne`,`${O.roster.type} launched from ${O.home.name} for ${L.id}, ${L.title}.`,{side:"blue",asset:O.id,pir:L.id})}else if(!["transit","station","hold","holding","rtb"].includes(M.phase)||M.damaged)return"unavailable";let B=ku(n,O,M,L,C.profile);return Object.assign(M,{phase:"transit",order:C,pir:L,profile:C.profile,centre:B.centre,radius:B.radius,entry:ro(B.centre,M,B.radius),checks:0,nextCheck:1/0}),M.eta=D+Mi(M,M.entry)/O.speed_kmh*3600,null}function E(M,C,D,L){let O=M.asset,B=_s(t,`kill:${M.order.id}:${L}`)<D.killShare,U=n.sectors[M.pir.sector].name,V=D.parts[0];if(B){let H=n.narratives.ENGAGED?.[0]?.text||"";Object.assign(M,{phase:"lost",lostAt:C,alt:0,nextCheck:1/0}),f(C,"aircraft_lost",`${O.name} shot down`,`${O.roster.type} shot down by OPFOR air defences over ${U} (${V.name}; period risk ${tn(D.p)}). Airframe lost for the rest of the exercise. ${H}`,{severity:"critical",side:"blue",asset:O.id,pir:M.pir.id,risk:D})}else{let H=n.narratives.DAMAGED?.[0]?.text||"";Object.assign(M,{phase:"rtb",damaged:!0,nextCheck:1/0}),f(C,"aircraft_damaged",`${O.name} mission-killed`,`${O.roster.type} damaged by OPFOR air defences over ${U} (${V.name}; period risk ${tn(D.p)}). ${H} It will be in repair for ${n.meta.repair_hours} hours after it lands.`,{severity:"critical",side:"blue",asset:O.id,pir:M.pir.id,risk:D})}}function P(M,C){let D=M.asset,L=D.speed_kmh*Ru/3600;if(M.phase==="lost"||((M.phase==="turnaround"||M.phase==="repair")&&C>=M.readyAt&&(M.phase="parked",M.damaged=!1),!["transit","station","hold","holding","rtb"].includes(M.phase)))return;let B=M.pir&&n.sectors[M.pir.sector],U=M.pir&&(g.denied.has(M.pir.sector)||g.closeDenied.has(M.pir.sector)&&M.profile==="close");if(M.phase==="station"&&U?(M.phase="hold",M.nextCheck=1/0,M.holdAt=ro(B,D.holding||D.home,B.ring_km+90),f(C,"turned_away",`${D.name} turned away`,g.denied.has(M.pir.sector)?`${D.roster.type} orbit for ${M.pir.id} denied by the OPFOR air-defence closure over ${B.name}; holding outside the ring until ${Ee(g.end)}.`:`${D.roster.type} withdrew from its close orbit over ${B.name} under the J3 stand-off restriction; holding until ${Ee(g.end)}.`,{severity:"major",side:"blue",asset:D.id,pir:M.pir.id}),B.defended&&R(M,g.index)):M.phase==="hold"&&!U&&(M.phase="transit"),M.alt=Math.min(D.cruise_alt_km,M.alt+D.cruise_alt_km*Ru/600),M.phase==="transit"||M.phase==="hold"||M.phase==="rtb"){let V=M.phase==="rtb"?D.home:M.phase==="hold"?M.holdAt:M.entry;if(Mi(M,V)>L)Object.assign(M,ro(M,V,L));else if(Object.assign(M,{lat:V.lat,lon:V.lon}),M.phase==="rtb"){let ge=M.damaged;Object.assign(M,{phase:ge?"repair":"turnaround",alt:0,pir:null,order:null,readyAt:C+(ge?n.meta.repair_hours:D.turnaround_hours)*3600}),f(C,"landed",`${D.name} recovered`,`${D.roster.type} landed at ${D.home.name}; ${ge?"in repair":"turning round"} until ${Ee(M.readyAt)}.`,{side:"blue",asset:D.id})}else if(M.phase==="transit"){if(U)return M.phase="station",P(M,C);M.phase="station",M.arrivedAt=C,M.angle=hh(M.centre,M),M.eta=null,M.ingress=!0,M.nextCheck=C+120+Math.floor(600*_s(t,`delay:${M.order.id}:${M.checks}`)),f(C,"on_station",`${D.name} on station`,`${D.roster.type} established its ${M.profile==="close"?"close":"stand-off"} orbit for ${M.pir.id}, ${M.pir.title}.`,{side:"blue",asset:D.id,pir:M.pir.id})}}else M.angle=(M.angle+L/M.radius*180/Math.PI)%360,Object.assign(M,so(M.centre,M.angle,M.radius));if(M.phase==="station"&&(B.defended&&R(M,g.index),C>=M.nextCheck)){let V={centre:M.centre,profile:M.profile},H=q1(n,h,D,M.pir,V,g.index),ge=M.checks++,se=M.ingress?H.ingress:H.hourly;M.nextCheck=(M.ingress?M.arrivedAt:M.nextCheck)+3600,M.ingress=!1,H.p>0&&_s(t,`engage:${M.order.id}:${ge}`)<se&&E(M,C,H,ge)}}function R(M,C){let D=M.pir.sector+":"+C;M.detected.has(D)||(M.detected.add(D),h.detections.push({sector:M.pir.sector,period:C,asset:M.asset.id,type:M.asset.roster.type}))}for(let M=0;M<=i;M+=Ru){for(M%s===0&&M<i&&I(M/s,M);u<l.length&&l[u].t<=M;){let C=l[u++],D=d.get(C.pir);D&&D.deadline+s<=i&&(D.deadline+=s,D.escalated=C.t,D.changes.push({t:C.t,deadline:D.deadline,why:"escalated"}))}for(;x<a.length&&a[x].t<=M;){let C=a[x++],D=p.get(C.asset);if(!D||D.phase==="lost")continue;if(C.rtb){["transit","station","hold","holding"].includes(D.phase)&&(D.phase="rtb",D.nextCheck=1/0,f(M,"rtb",`${D.asset.name} returning to base`,`${D.asset.roster.type} is recovering to ${D.asset.home.name}.`,{side:"blue",asset:D.asset.id}));continue}let L=b(D,C,M);L&&h.rejected.push({order:C.id,why:L})}for(let C of p.values())P(C,M),y(C,M),w(C,M)}for(let M of c)f(M.issued,"pir_issued",`New requirement \xB7 ${M.id}`,M.inject_text||`${M.id}: ${M.question} LTIOV: ${Ee(M.baseDeadline)}.`,{pir:M.id,severity:M.priority===1?"major":"info"}),f(M.deadline,"pir_deadline",`LTIOV \xB7 ${M.id}`,`The latest time information is of value for ${M.id} has passed.`,{pir:M.id,severity:"moderate"});for(let M of h.tips)f(M.t,"tip",`Tipper \xB7 ${M.pir}`,`${M.text}. Low confidence, single source: a tipper, not imagery.`,{pir:M.pir});h.events.sort((M,C)=>M.t-C.t);for(let M of p.values())h.aircraft.set(M.asset.id,{asset:M.asset,route:M.route,timeline:M.timeline,lostAt:M.lostAt??null,sorties:M.sorties});return h}var V1=n=>n.charAt(0).toUpperCase()+n.slice(1);function fn(n,e,t){let i=n.aircraft.get(e);if(!i)return null;let s=i.timeline[0];for(let a of i.timeline){if(a.t>t)break;s=a}let r=i.lostAt!=null&&t>=i.lostAt;return{...s,...xr(i.route,t),lost:r,airborne:!r&&["transit","station","hold","holding","rtb"].includes(s.phase)}}function Yn(n,e,t){let i=n.pirs.find(r=>r.id===e);if(!i)return null;let s=i.baseDeadline;for(let r of i.changes)r.t<=t&&(s=r.deadline);return{...i,deadline:s,escalated:i.escalated!=null&&i.escalated<=t}}function Ts(n,e){return n.pirs.filter(t=>t.issued<=e).map(t=>Yn(n,t.id,e))}function ns(n,e,t,i){let s=e.periods[Gi(n,i)],r=e.satOutages.find(o=>o.sat===t.id&&i>o.passEnd&&i<o.until);if(r)return{down:!0,why:r.kind==="dazzle"?"Focal plane safed after laser dazzle":"Radar payload offline after jamming",until:r.until,code:"offline"};let a=s.satDown.get(t.id);return a?{down:!0,why:a.why==="manoeuvre"?"Collision-avoidance manoeuvre":"Re-tasked to a national requirement outside the theater",until:a.until,code:a.why}:s.downlink.has(t.id)?{down:!0,why:"Downlink jammed: no connection to the satellite",until:s.end,code:"downlink"}:{down:!1}}function Lu(n,e,t,i,s){let r=e.satOutages.find(l=>l.sat===t.id&&s.end>=l.from&&s.start<=l.passEnd);if(r)return{[r.kind]:1,source:"OPFOR counter-space action"};let a=`asat:${t.id}:${i.key}:${s.start}`;if(t.sensor==="EO"){let l=O1(n.asat,i,xr(t.route,s.tca));return l.p>0&&_s(n.seed,a)<l.p?{dazzle:.55+.45*Math.max(...l.parts.map(c=>c.falloff)),source:l.parts[0].name,risk:l}:{risk:l}}let o=F1(n.asat,i);return o.p>0&&_s(n.seed,a)<o.p?{jam:.6+.4*Math.max(...o.parts.map(l=>l.falloff)),source:o.parts[0].name,risk:o}:{risk:o}}function Du(n,e,t,i,s){let r=e.periods[Gi(n,s)],a=s/3600,o,l={};if(Kn(t)){let h=ns(n,e,t,s);if(h.down)return{ok:!1,reason:h.code,detail:h.why,until:h.until};if(o=xh(n,t,i,s),!o.ok)return o;let f=Ws(n,t,i).find(m=>s>=m.start&&s<=m.end),p=f?Lu(n,e,t,i,f):{};l={pass:f,dazzle:p.dazzle||0,jam:p.jam||0,source:p.source,commercial:!t.national,latency:t.national?r.ped&&t.sensor==="SAR"?n.meta.period_seconds:0:(r.surge.has(t.id)?2:n.meta.commercial_latency_hours)*3600}}else{let h=fn(e,t.id,s);if(!h||h.lost)return{ok:!1,reason:"lost"};if(!h.airborne)return{ok:!1,reason:"ground"};if(h.damaged)return{ok:!1,reason:"damaged",detail:"Sensor turret lost to battle damage"};if(Bh(n.weather,h.lat,h.lon,a))return{ok:!1,reason:"weather",detail:"Severe convection: the aircraft cannot hold a stable orbit here"};if(o=Qp(n,t,h,h.profile,{...i,isar_target:i.isar_identifies},s),!o.ok)return o;l={dazzle:0,jam:0,latency:0,phase:h.phase}}let c=oa(n.weather,i.lat,i.lon,a),d=Gt(o.mode);return{...o,...l,niirs:gh(o.gsd),cloud:d?0:c,cloudField:c,cflos:d?1:la(c,o.elevation,n.weather.cloud_aspect),ccd:!d&&r.ccd.has(i.sector)&&i.deceivable}}function xo(n,e,t,i){let s=[];for(let r of Ts(e,i)){let a=Du(n,e,t,r,i);a.ok&&s.push({pir:r,look:a})}return s}var G1=["PRIMARY","ALTERNATE","COURIER"];function ha(n,e,t){let i=e.periods[Gi(n,t)],s=r=>{let a=G1.indexOf(r);return a<0?G1.length:a};return Object.entries(n.comms.channels).sort(([r],[a])=>s(r)-s(a)||(r<a?-1:1)).map(([r,a])=>{let o=i.comms.get(r);return{id:r,name:a.name,bearer:a.bearer,desc:a.desc,delay:(a.delay||0)*n.meta.period_seconds,up:!o,until:o?i.end:null,cause:o?.title||""}})}function $h(n,e,t,i,s){let r=fn(e,t.id,s),a=Gi(n,s),o=e.periods[a];return Object.entries(t.profiles).sort(([l],[c])=>l<c?1:-1).map(([l,c])=>{let d=ku(n,t,r,i,l),h=Math.max(0,Mi(r,d.centre)-d.radius),f=s+h/t.speed_kmh*3600,p=Gi(n,Math.min(f,n.duration-1)),m=q1(n,e,t,i,d,a,l),v=l==="close"?so(d.centre,0,d.radius):d.centre,x=Qp(n,t,{...v,alt:t.cruise_alt_km},l,{...i,isar_target:i.isar_identifies},Math.min(f,n.duration)),u=null;r.lost?u="Aircraft lost":r.damaged?u="Mission-killed: recovering for repair":r.phase==="turnaround"||r.phase==="repair"||r.phase==="parked"&&r.readyAt>s?u=`Not ready until ${Ee(r.readyAt)}`:r.phase==="parked"&&o.baseClosed.has(t.home.id)?u=`${t.home.name} is closed until ${Ee(o.end)}`:o.closeDenied.has(i.sector)&&l==="close"?u=`J3 stand-off restriction over ${n.sectors[i.sector].name} until ${Ee(o.end)}`:x.ok||(u=x.reason==="horizon"?"Target below the horizon from this orbit":"Target out of sensor range from this orbit");let g=null;if(x.ok&&!Gt(x.mode)){let y=1;for(let w=0;w<4;w++)y*=1-la(oa(n.weather,i.lat,i.lon,Math.min(24,f/3600+w)),x.elevation,n.weather.cloud_aspect);g={first:la(oa(n.weather,i.lat,i.lon,f/3600),x.elevation,n.weather.cloud_aspect),fourHours:1-y}}return{profile:l,label:c.label,station:d,distanceKm:h,eta:f,late:f>=i.deadline,risk:m,look:x,blocked:u,denied:e.periods[p]?.denied.has(i.sector)&&p===a,cloud:g,severe:Bh(n.weather,v.lat,v.lon,f/3600)}})}var Cu=()=>({v:1,orders:[],shots:[],reports:[],escalations:[],seq:0}),s5=n=>"watchfloor.sentry.v1."+JSON.stringify([n.id,n.seed,n.epoch]),Iu=new Map;function Nu(n,e=globalThis.localStorage){let t=s5(n);if(Iu.has(t)){let r=Iu.get(t);return r.world=n,r}let i=Cu();try{let r=JSON.parse(e?.getItem(t));r?.v===1&&Array.isArray(r.orders)&&(i={...Cu(),...r})}catch{}let s={world:n,log:i,revision:0,persistent:!0,_sim:null,_simRevision:-1,get sim(){return this._simRevision!==this.revision&&(this._sim=i5(this.world,this.log),this._simRevision=this.revision),this._sim},save(r=!0){r&&this.revision++;try{e?.setItem(t,JSON.stringify(this.log)),this.persistent=!!e}catch{this.persistent=!1}},nextId(r){return r+"-"+String(++this.log.seq).padStart(3,"0")},order(r,a,o,l){let c={id:this.nextId("ORD"),t:l,asset:r,pir:a,profile:o};this.log.orders.push(c),this.save();let d=this.sim.rejected.find(h=>h.order===c.id);return d?(this.log.orders.pop(),this.save(),{ok:!1,why:d.why}):{ok:!0,order:c}},recall(r,a){this.log.orders.push({id:this.nextId("ORD"),t:a,asset:r,rtb:!0}),this.save()},escalate(r,a){let o=Vl(this.world,this,r,a);return o.ok?(this.log.escalations.push({pir:r,t:a}),this.save(),{ok:!0}):o},addShot(r){return this.log.shots.push(r),this.save(!1),r},updateShot(r,a){let o=this.log.shots.find(l=>l.id===r);return o&&(Object.assign(o,a),this.save(!1)),o},fileReport(r){return this.log.reports.push(r),this.save(),r},reset(){this.log=Cu(),this.save()}};return Iu.set(t,s),s}function is(n,e,t){return n.log.shots.filter(i=>i.t<=e&&(!t||i.pir===t))}var Ri=(n,e)=>!n.bumped&&n.availableAt<=e;function As(n,e,t){return n.log.reports.map((i,s)=>[i,s]).filter(([i])=>i.t<=e&&(!t||i.pir===t)).sort((i,s)=>s[0].t-i[0].t||s[1]-i[1]).map(([i])=>i)}function Vl(n,e,t,i){let s=Yn(e.sim,t,i),r=n.meta.period_seconds,a=e.log.escalations.filter(o=>o.t<=i).length;return s?a>=n.meta.escalations?{ok:!1,why:"No escalations left this exercise"}:e.log.escalations.some(o=>o.pir===t)?{ok:!1,why:`${t} has already been escalated once`}:i>=s.deadline?{ok:!1,why:"The latest time of value has passed"}:i<s.deadline-r?{ok:!1,why:"Escalation answers a deadline you cannot meet: it opens in the requirement's final reporting period"}:s.deadline+r>n.duration?{ok:!1,why:"No reporting period remains, so an extension cannot be granted"}:{ok:!0,left:n.meta.escalations-a}:{ok:!1,why:"Unknown requirement"}}function ss(n,e,t,i){let s=Yn(e.sim,t,i),r=is(e,i,t),a=As(e,i,t).filter(c=>c.action!=="ESCALATE"),o=a[0],l=o?o.action==="WITHHOLD"?"withheld":o.delivery.status==="delivered"&&o.delivery.at<=i?"reported":o.delivery.status==="delivered"?"in transit":"not delivered":i>=s.deadline?"expired":"open";return{pir:s,shots:r,held:r.filter(c=>Ri(c,i)),pending:r.filter(c=>!c.bumped&&c.availableAt>i),reports:a,latest:o,status:l}}var r5={task:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},Rs=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${r5[n]}"/></svg>`,ti=(n,e,t=Rs(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function X1(n,{source:e,sourceType:t,mode:i,onExit:s,onShutter:r,onCycle:a,onTime:o,onSource:l,onEarth:c,onTask:d}){let h=document.activeElement,f=document.createElement("section");f.className="wf-camera",f.tabIndex=-1,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","Sensor console"),f.innerHTML=`
    <canvas aria-label="Sensor picture. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-bar">
      ${ti("exit","Back to the map (Esc)",Rs("exit")+"<span>Map</span>")}
      ${ti("source","Choose another collector","<b></b><span></span>"+Rs("source"))}
      ${c?ti("earth","Wide view from the collector",Rs("earth")+"<span>Wide</span>"):""}
      ${d?ti("task","Task this aircraft",Rs("task")+"<span>Task</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-data" aria-live="off"></div>
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${ti("slower","Slower playback")}${ti("toggle","Play (P)",Rs("play"))}${ti("faster","Faster playback")}<span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${ti("plus","Zoom in (+)")}
      <div class="cam-scale-track cam-scale"><input type="range" min="1" max="8" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${ti("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${ti("prev","Previous target (\u2190)")}${ti("next","Next target (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${ti("grid","Grid (G)")}${ti("shutter","Take the exposure (Space)","<i></i>")}${ti("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${Rs("film")}<span></span></div>
    <div class="cam-empty" hidden>${Rs("iris")}<h2></h2><p></p>${ti("switch","Choose another collector","Choose another collector"+Rs("source"))}</div>
    <div class="cam-flash"></div>`;let p=X=>f.querySelector(X),m=Object.fromEntries([...f.querySelectorAll("button")].map(X=>[X.dataset.action,X])),v=p("canvas"),x=v.getContext("2d",{alpha:!1}),u=p("input"),g=p(".cam-grid"),y=p(".cam-empty"),w=p(".cam-hint"),_=(X,ue)=>{X.textContent!==ue&&(X.textContent=ue)};_(p("[data-action=source] b"),i),_(p("[data-action=source] span"),e),m.source.title=`${e} \xB7 ${t} \xB7 Choose another collector`,m.grid.setAttribute("aria-pressed","false"),n.append(f);let S=new Map,A=window.matchMedia("(pointer:coarse)").matches,I=window.matchMedia("(prefers-reduced-motion: reduce)"),b={frame:null,t:0,playing:!1,rate:1,shots:0,targets:0},E=1,P=0,R=0,M=!1,C=null,D=()=>b.wide?16:8,L=()=>b.wide?b.wideZoom||1:E;function O(){if(C!==null&&(cancelAnimationFrame(C),C=null),M||!b.frame)return;let X={zoom:E,x:P,y:R,width:v.width,height:v.height},ue=typeof b.frame=="function"?b.frame(X):b.frame;if(!ue)return;if(typeof b.frame=="function")x.drawImage(ue,0,0,v.width,v.height);else{let ye=Math.max(v.width/ue.width,v.height/ue.height);x.drawImage(ue,(v.width-ue.width*ye)/2,(v.height-ue.height*ye)/2,ue.width*ye,ue.height*ye)}let fe=p(".cam-ruler"),Re=b.metres?.(X);if(fe.hidden=!Re,Re){let ye=Re*v.width*.18,Te=[5,10,20,50,100,200,500,1e3,2e3].findLast(Q=>Q<=ye)||5;fe.firstChild.style.width=Te/Re/v.width*100+"%",_(fe.lastChild,Te>=1e3?Te/1e3+" km":Te+" m")}}function B(){let X=f.clientWidth,ue=f.clientHeight;if(!X||!ue)return;let fe=Math.min(window.devicePixelRatio||1,Math.sqrt(1920*1200/(X*ue))),Re=Math.max(1,Math.round(X*fe)),ye=Math.max(1,Math.round(ue*fe));v.width!==Re&&(v.width=Re),v.height!==ye&&(v.height=ye),O()}function U(){let X=L();m.minus.disabled=X<=1,m.plus.disabled=X>=D(),_(p(".cam-zoom span"),X.toFixed(1)+"\xD7"),u.max=String(D()),u.value=X.toFixed(1),p(".cam-scale-track").style.setProperty("--level",(X-1)/(D()-1)*100+"%"),v.classList.toggle("can-pan",!b.wide&&E>1),m.shutter.disabled=!b.frame||!!b.wide||!b.canShoot}function V(X){if(M)return;let ue=b.wide,fe=b.playing,Re=!!b.frame;b={...b,...X};let{t:ye,rate:Te,playing:Q,frame:xe,wide:ve}=b;f.classList.toggle("is-wide",!!ve),f.classList.toggle("is-waiting",!xe),f.classList.toggle("is-playing",!!Q),f.dataset.mode=b.mode||i,_(p("[data-action=source] b"),b.mode||i),_(p(".cam-condition"),xe&&b.condition||"");let De=p(".cam-data");De.dataset.text!==(b.data||"")&&(De.dataset.text=b.data||"",De.innerHTML=b.data||""),De.hidden=!xe||!b.data;let z=p(".cam-north");z.hidden=!xe||ve||b.north==null,z.hidden||z.style.setProperty("--turn",b.north+"deg");let qe=p(".cam-assignment");if(qe.hidden=!b.status,!qe.hidden){_(p(".cam-flight"),b.status);let Ue=p(".cam-requirement");Ue.hidden=!b.notice,b.notice&&(_(Ue,b.notice),Ue.dataset.mismatch=String(!!b.warn))}if(m.earth&&(m.earth.hidden=!b.canWide,_(p("[data-action=earth] span"),ve?"Target":"Wide"),m.earth.disabled=ve&&!b.targets),y.hidden=!!xe,xe||(_(p(".cam-empty h2"),b.emptyTitle||"No picture"),_(p(".cam-empty p"),b.emptyDetail||"")),m.switch.hidden=!!xe,_(p(".cam-clock small"),Q?Te<0?"Replay":"Live":"Paused"),_(p(".cam-clock time"),gr(ye)+" UTC"),_(p(".cam-time span"),Te+"\xD7"),fe!==Q){let Ue=Q?"Pause (P)":"Play (P)";m.toggle.title=Ue,m.toggle.setAttribute("aria-label",Ue),m.toggle.innerHTML=Rs(Q?"pause":"play")}_(p(".cam-subject small"),ve?"Wide view":b.targets===1?"1 target in reach":b.targets+" targets in reach"),_(p(".cam-subject strong"),b.target||(b.targets?"Select a target":"No target in reach")),_(p(".cam-count span"),b.shots===1?"1 exposure":b.shots+" exposures"),m.prev.disabled=m.next.disabled=b.targets<(ve?1:2),_(w,xe?ve?b.targets?"Select Target to look at a requirement":"No requirement in reach":b.canShoot?A?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Scroll to zoom \xB7 Space takes the exposure":b.why||"":""),(ve!==ue||Re!==!!xe)&&S.clear(),U(),O()}function H(X,ue,fe){if(b.wide){c?.(X);return}let Re=E,ye=P,Te=R;E=Number.isFinite(X)?sn(X,1,8):1;let Q=Math.min(.44,(E-1)/2);P=Number.isFinite(ue)?sn(ue,-Q,Q):0,R=Number.isFinite(fe)?sn(fe,-Q,Q):0,U(),!(E===Re&&P===ye&&R===Te)&&C===null&&(C=requestAnimationFrame(()=>{C=null,O()}))}function ge(X,ue=0,fe=0){if(b.wide){c?.(sn(X,1,16));return}let Re=sn(X,1,8)/E;Re!==1&&H(X,ue+(P-ue)*Re,fe+(R-fe)*Re)}function se(){m.shutter.disabled||(I.matches||p(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),r({zoom:E,x:P,y:R,width:v.width,height:v.height}))}let pe={exit:s,task:d,source:l,switch:l,earth:()=>c?.(),shutter:se,prev:()=>a(-1),next:()=>a(1),toggle:()=>o("toggle"),slower:()=>o("slower"),faster:()=>o("faster"),reset:()=>H(1,0,0),plus:()=>ge(Math.round((L()+(b.wide?1:.5))*10)/10),minus:()=>ge(Math.round((L()-(b.wide?1:.5))*10)/10),grid:()=>{g.hidden=!g.hidden,m.grid.setAttribute("aria-pressed",String(!g.hidden))}};f.addEventListener("click",X=>{let ue=X.target.closest("button");!ue||ue.hidden||ue.disabled||(X.detail&&f.focus({preventScroll:!0}),pe[ue.dataset.action]?.())}),u.addEventListener("input",()=>ge(u.valueAsNumber)),v.addEventListener("wheel",X=>{X.preventDefault();let ue=v.getBoundingClientRect(),fe=X.deltaY*(X.deltaMode===1?16:X.deltaMode===2?ue.height:1);ge(L()*Math.exp(-fe*.003),(X.clientX-ue.left)/ue.width-.5,(X.clientY-ue.top)/ue.height-.5)},{passive:!1}),v.addEventListener("pointerdown",X=>{X.button!==0||S.size>=2||(f.focus({preventScroll:!0}),v.setPointerCapture(X.pointerId),S.set(X.pointerId,X))});let Ce=()=>{let[X,ue=X]=S.values();return{cx:(X.clientX+ue.clientX)/2,cy:(X.clientY+ue.clientY)/2,d:Math.hypot(X.clientX-ue.clientX,X.clientY-ue.clientY)}};v.addEventListener("pointermove",X=>{if(!S.has(X.pointerId))return;let ue=Ce();S.set(X.pointerId,X);let fe=Ce(),Re=v.getBoundingClientRect();if(b.wide){ue.d>1&&ge((b.wideZoom||1)*fe.d/ue.d);return}let ye=ue.d>1?sn(E*fe.d/ue.d,1,8):E,Te=(ue.cx-Re.left)/Re.width-.5,Q=(ue.cy-Re.top)/Re.height-.5;H(ye,Te+(P-Te)*ye/E+(fe.cx-ue.cx)/Re.width,Q+(R-Q)*ye/E+(fe.cy-ue.cy)/Re.height)});for(let X of["pointerup","pointercancel","lostpointercapture"])v.addEventListener(X,ue=>S.delete(ue.pointerId));function J(X){if(X.target!==window&&X.target!==document.body&&X.target!==document&&!f.contains(X.target)||(X.stopPropagation(),X.metaKey||X.altKey||X.ctrlKey))return;if(X.key==="Tab"){let Re=[...f.querySelectorAll("button:enabled,input")].filter(Te=>Te.getClientRects().length),ye=Re.indexOf(document.activeElement);X.preventDefault(),Re[ye<0?X.shiftKey?Re.length-1:0:(ye+(X.shiftKey?-1:1)+Re.length)%Re.length]?.focus();return}if(X.key===" "&&X.target.tagName==="BUTTON"||X.target===u&&X.key.startsWith("Arrow"))return;if(X.shiftKey&&!b.wide&&b.frame&&X.key.startsWith("Arrow")){X.preventDefault(),H(E,P+(+(X.key==="ArrowLeft")-+(X.key==="ArrowRight"))*.03,R+(+(X.key==="ArrowUp")-+(X.key==="ArrowDown"))*.03);return}let ue={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[X.key.toLowerCase()];if(!ue)return;X.preventDefault();let fe=m[ue];!fe||fe.disabled||!fe.getClientRects().length||X.repeat&&!["plus","minus"].includes(ue)||pe[ue]()}let Z=new ResizeObserver(B);return Z.observe(f),B(),V({}),f.focus({preventScroll:!0}),window.addEventListener("keydown",J,!0),{update:V,framing:()=>({zoom:E,x:P,y:R,width:v.width,height:v.height}),reframe:()=>H(1,0,0),dispose(){if(M)return;M=!0,C!==null&&cancelAnimationFrame(C),Z.disconnect(),window.removeEventListener("keydown",J,!0),S.clear();let X=f.contains(document.activeElement);f.remove(),X&&h?.isConnected&&h.focus({preventScroll:!0})}}}var Wh=new Map;function j(n,e=.6,t=.5,i={}){let s=[n,e,t,JSON.stringify(i)].join();if(!Wh.has(s)){let{hide:r,...a}=i,o=new Hn({color:n,roughness:.82,metalness:0,...a});o.userData.tone={EO:n,SAR:e,IR:t,hide:r||{},opacity:a.opacity??1},Wh.set(s,o)}return Wh.get(s)}function Y1(n){for(let e of Wh.values()){let t=e.userData.tone;n==="EO"?e.color.setHex(t.EO):e.color.setScalar(n==="SAR"?t.SAR**1.6:.08+.8*t.IR),e.visible=!t.hide[n]}a5.value=n==="EO"?0:n==="SAR"?1:2}var a5={value:0},mA=new Je;var gA=new Tt,xA=new Wn,vA=new $(0,1,0),bA=new $,yA=new $;var ne={grey:8752533,deck:6975864,light:11120822,dark:3883078,white:15330538,black:1513756,red:11680304,rust:9063226,hatch:10722450,yellow:14264615,blue:3104138,green:4156239,orange:14248479,wood:8018490,camo:6124423,navy:2572894,concrete:10132375,tarmac:5593436,sand:14207395,olive:5988680,tarp:7304536,canvas:13617848},o5=new fs(1,1,1),l5=new or(1,1,1,20),c5=new sl(1,28),d5=new Ji(.78,1,28),fa=new wi(1,20,14);function Cs(n,e,t,i,s,r,a,o,l,c=!0){let d=new ot(e,t);return d.position.set(i,s,r),d.scale.set(a,o,l),d.castShadow=c,d.receiveShadow=!0,n.add(d),d}var ce=(n,e,t,i,s,r,a,o=0)=>Cs(n,o5,a,e,o+r/2,t,i,r,s),jt=(n,e,t,i,s,r,a=0)=>Cs(n,l5,r,e,a+s/2,t,i,s,i);function j1(n,e,t,i,s,r,a,o){let l=Cs(n,e,a,t,o,i,s,r,1,!1);return l.rotation.x=-Math.PI/2,l}var pa=(n,e,t,i,s,r)=>j1(n,c5,e,t,i,i,s,r),Ou=(n,e,t,i,s,r)=>j1(n,d5,e,t,i,i,s,r);function Sr(n,e,t,i,s,r,a,o=ne.yellow){jt(n,e,t,.9,s,j(o,.9,.5),i);let l=ce(n,0,0,r,1.2,1.2,j(o,.9,.5),0),c=a*Math.PI/180;l.position.set(e+Math.cos(c)*r/2,i+s,t+Math.sin(c)*r/2),l.rotation.y=-c}var qh={building(n,e,t,i,s,r,a=11907752,o=0){let l=ce(n,e,t,i,s,r,j(a,.7,.55));return l.rotation.y=o,l},pad(n,e,t,i,s){if(ce(n,e,t,i,i,.5,j(12170923,.35,.55)),s){let r=i/2+4,a=j(9207651,.5,.5);ce(n,e,t-r,i+16,8,4,a),ce(n,e-r,t,8,i+8,4,a),ce(n,e+r,t,8,i+8,4,a)}},dome(n,e,t){ce(n,e,t,8,8,9,j(12434096,.7,.55),.5),Cs(n,fa,j(ne.white,.35,.5),e,12.5,t,3.4,3.4,3.4)},plant(n,e,t){ce(n,e,t-10,34,12,6,j(11122104,.8,.6),.5);for(let i=0;i<4;i++)jt(n,e-15+i*10,t+10,4,7,j(ne.white,.9,.5),.5);ce(n,e,t+1,30,.8,.8,j(ne.light,.8,.5),.5)},staging(n,e,t,i,s){for(let r of[-s/2,s/2])ce(n,e+r,t,1.2,i,12,j(12165466,.8,.5),0);for(let r=0;r<6;r++)ce(n,e,t-i/2+r*i/5,s,1,1,j(12165466,.8,.5),12)}};var Gl={pontoon(n,e,t,i){let s=ce(n,e,t,12,4,1.4,j(ne.orange,.75,.5),0);s.rotation.y=i},pen(n,e,t){let i=new ot(new Wr(14,.7,6,28).rotateX(Math.PI/2),j(ne.black,.45,.5));i.position.set(e,.5,t),n.add(i),pa(n,e,t,13.4,j(2050642,.05,.3,{transparent:!0,opacity:.55}),.25)},pipeline(n,e){for(let t=1;t<e.length;t++){let[i,s]=e[t-1],[r,a]=e[t],o=Math.hypot(r-i,a-s),l=Math.max(1,Math.round(o/12));for(let c=0;c<l;c++){let d=(c+.5)/l,h=ce(n,i+(r-i)*d,s+(a-s)*d,10,1.6,1.2,j(c%2?ne.orange:ne.black,.7,.5),0);h.rotation.y=-Math.atan2(a-s,r-i)}}},patch(n,e,t,i,s,r,a,o=.12,l=.05){let c=pa(n,e,t,1,j(r,l,.3,{transparent:!0,opacity:a,depthWrite:!1}),o);return c.scale.set(i,s,1),c},platform(n,e,t){for(let[s,r]of[[-18,-18],[18,-18],[-18,18],[18,18]])jt(n,e+s,t+r,1.6,16,j(ne.yellow,.95,.5),-4);ce(n,e,t,44,44,2.4,j(9081240,.95,.55),12),ce(n,e-8,t-6,16,12,6,j(ne.white,.9,.6),14.4),ce(n,e+12,t+10,1.6,1.6,26,j(ne.light,.95,.5),14.4);let i=ce(n,e+12,t+10,8,.8,3,j(ne.white,1,.6),40);i.userData.spin=.5}};function Yh(n){let e=0;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619)>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var Fu;function h5(){if(Fu)return Fu;let n=256,e=Yh("sea"),t=new Float32Array(n*n);for(let o=0;o<5;o++){let l=4<<o,c=Float32Array.from({length:l*l},e),d=.5**o;for(let h=0;h<n;h++)for(let f=0;f<n;f++){let p=f/n*l,m=h/n*l,v=Math.floor(p),x=Math.floor(m),u=p-v,g=m-x,y=(w,_)=>c[_%l*l+w%l];t[h*n+f]+=d*((1-g)*((1-u)*y(v,x)+u*y(v+1,x))+g*((1-u)*y(v,x+1)+u*y(v+1,x+1)))}}let i=o=>{let l=document.createElement("canvas");l.width=l.height=n;let c=l.getContext("2d"),d=c.createImageData(n,n);for(let f=0;f<n*n;f++)d.data.set(o(f),f*4);c.putImageData(d,0,0);let h=new Jn(l);return h.wrapS=h.wrapT=ai,h},s=(o,l)=>t[(l+n)%n*n+(o+n)%n],r=i(o=>{let l=200+55*(t[o]-.95);return[l,l,l,255]});r.colorSpace=Jt;let a=i(o=>{let l=o%n,c=(o-l)/n,d=(s(l+1,c)-s(l-1,c))*2.2,h=(s(l,c+1)-s(l,c-1))*2.2;return[128+127*Math.max(-1,Math.min(1,-d)),128+127*Math.max(-1,Math.min(1,-h)),255,255]});return Fu={map:r,normal:a}}var Uu=new Map;function f5(n){if(Uu.has(n))return Uu.get(n);let e=256,t=document.createElement("canvas");t.width=t.height=e;let i=t.getContext("2d"),s=Yh("ground/"+n),r=i.createImageData(e,e),a=16,o=Float32Array.from({length:a*a},s),l=Float32Array.from({length:e*e},s);for(let h=0;h<e;h++)for(let f=0;f<e;f++){let p=f/e*a,m=h/e*a,v=Math.floor(p),x=Math.floor(m),u=p-v,g=m-x,y=(A,I)=>o[I%a*a+A%a],w=(1-g)*((1-u)*y(v,x)+u*y(v+1,x))+g*((1-u)*y(v,x+1)+u*y(v+1,x+1)),_=l[h*e+f],S=n==="scrub"?150+80*(w-.5)+60*(_-.5)-(_>.93?70:0):n==="concrete"?222+26*(w-.5)+14*(_-.5)-(f%64<1||h%64<1?26:0):n==="sand"?226+30*(w-.5)+10*(_-.5)+8*Math.sin((f+h*.4+w*30)*.5):205+36*(w-.5)+26*(_-.5);S=Math.max(0,Math.min(255,S)),r.data.set([S,S,S,255],4*(h*e+f))}i.putImageData(r,0,0);let c=new Jn(t);c.wrapS=c.wrapT=ai,c.colorSpace=Jt;let d={scrub:260,concrete:190,sand:220,tarmac:150}[n];return c.repeat.set(1/d,1/d),Uu.set(n,c),c}function Ci(n,e,t=1325653){let{map:i,normal:s}=h5(),r=e*4,a=r/420,o=j(t,.035,.12,{map:i,normalMap:s,roughness:.42,metalness:.05});o.normalScale=new Fe(.55,.55);let l=new ot(new li(r,r).rotateX(-Math.PI/2),o);l.receiveShadow=!0,l.userData.sea=a,l.name="sea",n.add(l)}function Ot(n,e,{h:t=3,color:i=ne.sand,sar:s=.28,ir:r=.56,y:a=0,kind:o,edge:l}={}){let c=new lr(e.map(([f,p])=>new Fe(f,-p)));o=(["scrub","concrete","sand","tarmac"].includes(o)?o:{grass:"scrub",fill:"sand",rock:"tarmac"}[o])??(i===ne.concrete?"concrete":i===ne.tarmac?"tarmac":[ne.sand,13483413,14866100,13617318,15722182].includes(i)?"sand":"scrub");let h=new ot(new $r(c,{depth:t,bevelEnabled:!1}).rotateX(-Math.PI/2),j(i,s,r,{roughness:.95,map:f5(o)}));h.position.y=a,h.receiveShadow=!0,h.castShadow=t>1.5,n.add(h)}var Un=(n,e,t,i)=>[[n,e],[t,e],[t,i],[n,i]];function Is(n,e,t,i,s,r,{trees:a=60,huts:o=8,y:l=3,keep:c=()=>!0}={}){let d=[j(3361071,.42,.42),j(4019509,.42,.42),j(2834218,.42,.42)];for(let h=0;h<a;h++){let f=t+e()*(s-t),p=i+e()*(r-i),m=6+e()*12;if(!c(f,p))continue;let v=jt(n,f,p,m,5+e()*7,d[h%3],l);v.scale.z=m*(.7+e()*.5)}for(let h=0;h<o;h++){let f=t+e()*(s-t),p=i+e()*(r-i);c(f,p)&&(qh.building(n,f,p,18+e()*30,12+e()*14,5+e()*6,[12170664,11117978,10133667,12035471][h%4],e()*.3).position.y+=l)}}var $l=(n,e)=>{let t=new wt;return t.position.y=e,n.add(t),t},jh=(n,e,t,i,s)=>Gl.patch(n,(e+i)/2,(t+s)/2,Math.abs(i-e)/2,Math.abs(s-t)/2,2847872,.38,.06,.05);function Ys(n,e,t,i,s,r=18,a=.18){return Array.from({length:r},(o,l)=>{let c=l/r*Math.PI*2,d=1+a*(s()-.5)*2;return[n+Math.cos(c)*t*d,e+Math.sin(c)*i*d]})}var ni=(n,e,t,i,s,r=3116950,a=.62)=>Gl.patch(n,e,t,i,s,r,a,.08,.05);function ua(n,e,t,i,s,r,a){for(let o=0;o<n;o++)a(t+o%e*s,i+Math.floor(o/e)*r,o)}var Xh;function Z1(n,{L:e,B:t},i){if(!Xh){let o=document.createElement("canvas");o.width=256,o.height=64;let l=o.getContext("2d"),c=l.createImageData(256,64);for(let d=0;d<64;d++)for(let h=0;h<256;h++){let f=h/255,p=Math.abs(d/31.5-1),m=.12+.88*f,v=Math.max(0,1-p/(m*.45))*(1-f)**1.4,x=Math.exp(-(((p-m)/.05)**2))*(1-f)**.7*.8,u=.75+.25*Math.sin(h*1.7+d*2.3)*Math.sin(h*.31),g=Math.min(1,(v+x)*u);c.data.set([235,243,244,255*g],4*(d*256+h))}l.putImageData(c,0,0),Xh=new Jn(o),Xh.colorSpace=Jt}let s=Math.max(4,i)*e*.22,r=t*(2.4+i*.2),a=new ot(new li(s,r).rotateX(-Math.PI/2),j(16777215,.38,.42,{map:Xh,transparent:!0,depthWrite:!1,roughness:1}));a.scale.x=-1,a.position.set(-e/2-s/2+e*.12,.35,0),a.renderOrder=2,n.add(a)}var Bu;function p5(){if(!Bu){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d"),t=e.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.45,"#aaa"),t.addColorStop(1,"#000"),e.fillStyle=t,e.fillRect(0,0,128,128),Bu=new Jn(n)}return Bu}var J1={vehicle(n,e,t,i){let s=ce(n,e,t,7,2.8,2.6,j(ne.olive,.9,.6));return s.rotation.y=i,s},bus(n,e,t,i){let s=ce(n,e,t,12,2.6,3,j([ne.white,ne.yellow,10469577][Math.abs(Math.round(e+t))%3],.9,.6));return s.rotation.y=i,s},crowd(n,e,t,i,s){for(let r=0;r<i;r++){let a=r*2.4,o=s*Math.sqrt((r+.5)/i);ce(n,e+Math.cos(a)*o,t+Math.sin(a)*o,.6,.6,1.7,j([13222578,9072478,5205898,11684410][r%4],.1,.8))}},mines(n,e,t,i,s){for(let r=0;r<i;r++){ce(n,e,t+r*5,s*2.6,1.6,.5,j(ne.dark,.8,.5));for(let a=0;a<s;a++){let o=jt(n,e-s*1.3+1.3+a*2.6,t+r*5,.55,2,j(ne.black,.9,.45),.5);o.rotation.x=Math.PI/2,o.position.y=1.1}}},mobileCrane(n,e,t,i,s=0){ce(n,e,t,12,3.2,3,j(ne.yellow,.9,.6),s),Sr(n,e,t,s+3,6,26,i)},truck(n,e,t,i,s=ne.olive){let r=new wt;ce(r,0,0,9,2.6,2.4,j(s,.9,.6)),ce(r,3.6,0,2.4,2.6,1,j(s,.9,.6),2.4),r.position.set(e,.5,t),r.rotation.y=i,n.add(r)},tel(n,e,t,i){let s=new wt;ce(s,0,0,12,3,2.2,j(ne.olive,.95,.6)),ce(s,4.4,0,3,3,1.4,j(ne.olive,.95,.6),2.2);let r=ce(s,-2.4,0,8,2.8,2.2,j(5001792,1,.55),2.4);r.rotation.z=-.5,r.position.y=5,s.position.set(e,.5,t),s.rotation.y=i,n.add(s)},radar(n,e,t,i=0){ce(n,e,t,12,6,4,j(ne.olive,.95,.65),.5);let s=ce(n,e,t,10,.9,5,j(13620176,1,.6),4.5);s.rotation.y=i,s.rotation.x=.2,s.userData.spin=.6,ce(n,e+22,t+14,7,4,3,j(9409930,.9,.8),.5);let r=ce(n,e+11,t+7,26,1.2,.2,j(5918010,.2,.45),.5);r.rotation.y=-.57},fighter(n,e,t,i,s=!1,r=!1){let a=new wt,o=s?j(9278619,.04,.5):j(8226189,.95,.62),l=s?.15:2.2,d=ce(a,0,0,21.5,2.4,s?.5:1.6,o,l);r&&(d.scale.x=15,d.rotation.y=.4);for(let h of[-1,1]){let f=ce(a,-2.5,h*4.4,8.5,7.4,s?.3:.45,o,l+.3);f.rotation.y=h*.62,r&&(f.scale.z=4.2);let p=ce(a,-9.4,h*2.6,3.4,3.2,.35,o,l+.3);if(p.rotation.y=h*.5,!s){let m=ce(a,-8.6,h*1.7,3.6,.35,3.6,o,l+1);m.rotation.x=h*.18}}if(!s)for(let[h,f]of[[6.5,0],[-2.5,2.2],[-2.5,-2.2]])ce(a,h,f,.7,.5,2.2,j(ne.black,.6,.5),0);a.position.set(e,.3,t),a.rotation.y=i,n.add(a)},uav(n,e,t,i){let s=new wt,r=j(12041408,.8,.55);ce(s,0,0,11,1.3,1.3,r,1.5),ce(s,-.5,0,1.7,20,.25,r,2.2);for(let a of[-1,1]){let o=ce(s,-5,a*1.4,1.4,3,.2,r,2.2);o.rotation.x=a*.6}ce(s,3,0,.4,.4,1.5,j(ne.black,.5,.5),0),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},van(n,e,t,i){let s=new wt;ce(s,0,0,8,2.6,3,j(10133647,.9,.7)),ce(s,5.2,0,2.4,2.6,2.2,j(10133647,.9,.7));let r=Cs(s,fa,j(ne.white,.9,.5),-1,4.6,0,1.8,.5,1.8);r.rotation.z=.5,s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},bowser(n,e,t,i){let s=new wt;jt(s,0,0,1.3,7,j(10988188,.9,.6)).rotation.z=Math.PI/2,s.children[0].position.y=1.9,ce(s,4.6,0,2.2,2.5,2.2,j(ne.olive,.9,.7)),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},trolley(n,e,t){ce(n,e,t,3,1.4,.9,j(ne.yellow,.8,.5),.3)},tarp(n,e,t,i,s){ce(n,e,t,i,s,3,j(ne.tarp,.15,.5,{hide:{SAR:!0}}),.5)},net(n,e,t,i,s,r=0){let a=ce(n,e,t,i,s,.6,j(5595466,0,.5,{hide:{SAR:!0}}),36);a.rotation.y=r;for(let o=0;o<7;o++){let l=ce(n,e+(o-3)*i*.13,t+(o*37%9-4)*s*.07,i*.12,s*.3,.4,j([4147767,7301708,5069381][o%3],0,.5,{hide:{SAR:!0}}),36.5);l.rotation.y=r+o}},smoke(n,e,t,i,s=9){for(let r=0;r<s*3;r++){let a=r*2.39,o=i*.85*Math.sqrt(r/(s*3)),l=i*(.26+.16*(r*7%5)/4),c=pa(n,e+Math.cos(a)*o+r*i*.012,t+Math.sin(a)*o*.7,l,j(14277849,0,.45,{transparent:!0,opacity:.5,depthWrite:!1,roughness:1,alphaMap:p5(),hide:{SAR:!0}}),22+r%6*9);c.renderOrder=5}},cover(n,e,t,i,s,r=0){let a=ce(n,e,t,i,s,5,j(10331034,.1,.5,{hide:{SAR:!0}}),0);a.rotation.y=r}};var zu=new Map;function Vu(n,e,t,i,s){let r=[n,e,t,i,s].join();if(!zu.has(r)){let a=new lr,o=e/2,l=-n/2,c=n/2;a.moveTo(l,-o*(1-s*2.5)),a.lineTo(l+n*s,-o),a.lineTo(c-n*i,-o),a.quadraticCurveTo(c-n*i*.35,-o*.72,c,0),a.quadraticCurveTo(c-n*i*.35,o*.72,c-n*i,o),a.lineTo(l+n*s,o),a.lineTo(l,o*(1-s*2.5)),a.closePath();let d=new $r(a,{depth:t,bevelEnabled:!1,curveSegments:8}).rotateX(-Math.PI/2);d.userData.shared=!0,zu.set(r,d)}return zu.get(r)}function vn(n,e,t,i,s,{bow:r=.2,stern:a=.05,deck:o=ne.deck,sar:l=.85,ir:c=.55}={}){let d=new ot(Vu(e,t,i,r,a),j(s,l,c));d.castShadow=d.receiveShadow=!0,n.add(d);let h=new ot(Vu(e-3,t-1.6,.25,r,a),j(o,l,c));return h.position.y=i,h.receiveShadow=!0,n.add(h),i+.25}function Hu(n,e,t,i,s){Ou(n,e,t,i,j(ne.white,.5,.5),s+.05),ce(n,e,t,i*.9,.5,.05,j(ne.white,.5,.5),s)}function u5(n,e,t,i){ce(n,e,t,11,2.6,2.6,j(5397074,.8,.7),i),ce(n,e-7,t,6,.8,1,j(5397074,.8,.7),i+1);let s=ce(n,e+1,t,15,.5,.15,j(ne.dark,.5,.5),i+3);s.rotation.y=.6}var Wl={lhd(n){let e=vn(n,237,36,14,ne.grey,{bow:.16,stern:.01,deck:6581106});ce(n,18,12.5,62,9,16,j(ne.light,.9,.6),e),ce(n,22,12.5,8,6,12,j(ne.grey,.9,.6),e+16),jt(n,4,12.5,2.2,6,j(ne.dark,.9,.95),e+16);for(let t=0;t<6;t++)Ou(n,-92+t*34,-7,8,j(ne.white,.5,.5),e+.06);return ce(n,0,-7,200,.7,.05,j(ne.white,.5,.5),e),ce(n,-117,0,4,24,9,j(ne.dark,.7,.4),3),ce(n,60,-1,14,14,.1,j(ne.dark,.6,.5),e),ce(n,-70,14,14,9,.1,j(ne.dark,.6,.5),e),{L:237,B:36}},roro(n){let e=vn(n,185,27,9,ne.white,{bow:.2,stern:.02,deck:ne.light});ce(n,-6,0,150,25,15,j(ne.white,.9,.55),e),ce(n,58,0,18,22,6,j(ne.white,.9,.55),e+15),ce(n,-60,0,9,7,9,j(ne.navy,.9,.95),e+15);let t=ce(n,-99,6,16,9,.8,j(ne.light,.8,.5),4);t.rotation.z=-.22;for(let i=0;i<6;i++)ce(n,-40+i*18,i%2?11.4:-11.4,8,2.4,2.4,j(ne.orange,.7,.5),e+15);return{L:185,B:27}},hospital(n){let e=vn(n,178,25,9,ne.white,{deck:ne.white});ce(n,0,0,118,21,12,j(ne.white,.9,.55),e),ce(n,30,0,26,18,5,j(ne.white,.9,.55),e+12),jt(n,-20,0,3.2,9,j(ne.light,.9,.95),e+12);for(let t of[-45,5,62])ce(n,t,0,14,4.2,.12,j(ne.red,.6,.5),e+(t===62?0:12)),ce(n,t,0,4.2,14,.12,j(ne.red,.6,.5),e+(t===62?0:12));return ce(n,0,12.6,150,.4,2.2,j(ne.green,.8,.5),4),ce(n,0,-12.6,150,.4,2.2,j(ne.green,.8,.5),4),{L:178,B:25}},minelayer(n){let e=vn(n,115,15,7,ne.grey);ce(n,22,0,30,12,9,j(ne.light,.9,.6),e),jt(n,6,0,1.6,7,j(ne.dark,.9,.95),e+4),ce(n,44,0,5,4,2.5,j(ne.grey,.9,.5),e),Sr(n,-8,0,e,9,14,180);for(let t of[-4,4]){ce(n,-34,t,44,1,.3,j(ne.dark,.8,.5),e);for(let i=0;i<12;i++)jt(n,-54+i*3.6,t,1,1.4,j(ne.black,.9,.5),e+.3)}return{L:115,B:15}},auxiliary(n){let e=vn(n,125,17,8,ne.grey);ce(n,-42,0,22,15,12,j(ne.light,.9,.6),e),jt(n,-50,0,1.8,6,j(ne.dark,.9,.95),e+12);for(let t of[-12,22])Sr(n,t,0,e,14,16,0,ne.light),ce(n,t+14,0,16,11,1.2,j(ne.hatch,.8,.5),e);return{L:125,B:17}},destroyer(n,{L:e=157,B:t=17,big:i=!1,helicopter:s=!1}={}){let r=vn(n,e,t,8,8357775,{bow:.26,stern:.03,deck:6449778}),a=e/157;return ce(n,60*a,0,6,5,3,j(ne.light,.9,.6),r),ce(n,66*a,0,9,.7,.7,j(ne.dark,.9,.5),r+1.5),ce(n,44*a,0,i?22:14,t*.55,.5,j(ne.dark,.95,.5),r),ce(n,22*a,0,26*a,t*.82,11,j(9410462,.95,.6),r),ce(n,16*a,0,8,7,14,j(ne.grey,.95,.6),r+11),ce(n,-10*a,0,12*a,t*.5,8,j(ne.grey,.95,.95),r),ce(n,-27*a,0,i?24:12,t*.55,.5,j(ne.dark,.95,.5),r),ce(n,-46*a,0,20*a,t*.8,7.5,j(9410462,.95,.6),r),Hu(n,-66*a,0,t*.33,r),s&&u5(n,-66*a,0,r),{L:e,B:t}},frigate:(n,e)=>Wl.destroyer(n,{L:134,B:16,...e}),cruiser:(n,e)=>Wl.destroyer(n,{L:180,B:20,big:!0,...e}),cable(n){let e=vn(n,140,21,9,ne.white,{deck:ne.navy});ce(n,38,0,24,19,13,j(ne.white,.9,.6),e),Hu(n,58,0,7,e+.3);for(let i of[-2,-24,-46])jt(n,i,0,7.5,3,j(ne.light,.9,.5),e);let t=jt(n,-70,0,6,2.4,j(ne.yellow,.95,.5),e);return t.rotation.x=Math.PI/2,t.position.y=e+4,ce(n,-64,0,8,5,6,j(ne.yellow,.9,.5),e),jt(n,20,0,2,6,j(ne.navy,.9,.95),e+13),{L:140,B:21}},tug(n){let e=vn(n,38,11,4,ne.black,{bow:.3,deck:ne.rust});return ce(n,4,0,13,8,6,j(ne.white,.9,.6),e),jt(n,-1,0,1.2,4,j(ne.orange,.9,.95),e+6),{L:38,B:11}},tender(n){let e=vn(n,150,20,9,ne.grey);return ce(n,48,0,26,17,12,j(ne.light,.9,.6),e),ce(n,-52,0,22,16,8,j(ne.light,.9,.6),e),jt(n,-52,0,2,6,j(ne.dark,.9,.95),e+8),Sr(n,14,0,e,16,26,200),Sr(n,-18,0,e,16,26,20),{L:150,B:20}},submarine(n,{L:e=76,B:t=8,boomer:i=!1}={}){let s=new ot(new il(t/2,e-t,6,14).rotateZ(Math.PI/2),j(1777186,.7,.35,{roughness:.5}));if(s.scale.y=.62,s.position.y=.2,s.castShadow=!0,n.add(s),ce(n,e*.14,0,e*.1,t*.34,5.5,j(2369581,.75,.35),1.6),ce(n,-e*.02,0,e*.7,t*.16,.2,j(3817285,.7,.35),3.9),i){ce(n,-e*.1,0,e*.3,t*.78,1.9,j(2106150,.75,.35),1.8);for(let r=0;r<6;r++)for(let a of[-1.9,1.9])pa(n,-e*.1-e*.12+r*e*.048,a,1.25,j(4869973,.7,.4),3.75)}return{L:e,B:t}},ssbn:n=>Wl.submarine(n,{L:135,B:12.5,boomer:!0}),ssn:n=>Wl.submarine(n,{L:110,B:11}),trawler(n,{cargo:e=!1,tint:t=0}={}){let i=vn(n,50,9,3.6,[ne.blue,2905462,3498636][t%3],{bow:.26,deck:8096399});return ce(n,-8,0,12,7,6,j(ne.white,.9,.6),i),jt(n,-10,0,.8,3,j(ne.dark,.9,.95),i+6),ce(n,6,0,.8,.8,9,j(ne.light,.9,.5),i),ce(n,-19,0,3,7,5,j(ne.light,.9,.5),i),e&&ce(n,14,0,14,6.4,2.6,j(ne.tarp,.8,.5),i),{L:50,B:9}},fishing(n,{tint:e=0,size:t=0}={}){let i=[24,30,38][t%3],s=[6,7,8][t%3],r=vn(n,i,s,2.6,[ne.wood,ne.green,10107698,3041923,9075285][e%5],{bow:.3,deck:9272158,sar:.4});ce(n,-i*.22,0,i*.22,s*.7,3.6,j([ne.white,14209720,10469577][e%3],.5,.55),r),ce(n,i*.16,0,i*.3,s*.66,1,j(4020810,.3,.5),r);for(let a=0;a<5;a++)Cs(n,fa,j(a%2?ne.orange:ne.yellow,.2,.5),i*.06+a*i*.05,r+1.3,(a%3-1)*s*.2,.9,.9,.9);return{L:i,B:s}},missileboat(n){for(let e of[-4.4,4.4]){let t=new ot(Vu(43,3.4,2.6,.3,.02),j(ne.camo,.9,.55));t.position.z=e,t.castShadow=!0,n.add(t)}ce(n,0,0,34,11.6,1.6,j(ne.camo,.9,.55),2.2),ce(n,6,0,10,7,3.4,j(7176854,.9,.6),3.8),ce(n,3,0,1,1,6,j(ne.dark,.9,.5),7.2);for(let e of[-3,3]){let t=ce(n,-11,e,9,2.6,2.4,j(5070962,.95,.5),3.9);t.rotation.z=.2}return{L:43,B:12}},fac(n){let e=vn(n,43,8,3,7897740,{bow:.34});return ce(n,2,0,12,6,3.6,j(ne.light,.9,.6),e),ce(n,14,0,3,2.4,1.8,j(ne.grey,.9,.5),e),ce(n,-12,0,8,5.4,1.8,j(ne.dark,.9,.5),e),{L:43,B:8}},bulk(n,{L:e=210}={}){let i=vn(n,e,32,12,ne.black,{bow:.12,stern:.03,deck:ne.rust}),s=Math.round((e-60)/27);ce(n,-e/2+17,0,18,27,20,j(ne.white,.9,.6),i),jt(n,-e/2+14,0,2.6,7,j(ne.navy,.9,.95),i+20);for(let r=0;r<s;r++){let a=-e/2+44+r*27;ce(n,a,0,19,24,1.6,j(ne.hatch,.85,.5),i),r<s-1&&r%2===0&&Sr(n,a+13.5,0,i,14,20,r%4?40:-140)}return{L:e,B:32}},tanker(n){let e=vn(n,180,30,11,ne.black,{bow:.12,stern:.03,deck:8205097});ce(n,-70,0,18,26,18,j(ne.white,.9,.6),e),jt(n,-76,0,2.6,6,j(ne.dark,.9,.95),e+18),ce(n,12,0,120,2.4,1.6,j(ne.light,.9,.5),e);for(let t of[-5,5])ce(n,12,t,120,.8,1,j(ne.light,.9,.5),e);ce(n,14,0,6,26,2.2,j(ne.light,.9,.5),e);for(let t=0;t<5;t++)ce(n,-34+t*24,0,1,24,.8,j(ne.light,.9,.5),e);return{L:180,B:30}},replenishment(n){let e=vn(n,178,25,10,ne.grey);ce(n,62,0,20,20,12,j(ne.light,.9,.6),e),ce(n,-52,0,26,21,10,j(ne.light,.9,.6),e),jt(n,-52,0,2.4,6,j(ne.dark,.9,.95),e+10);for(let t of[30,8,-14]){ce(n,t,0,3,23,1.2,j(ne.grey,.9,.5),e+12);for(let i of[-11,11])ce(n,t,i,1.4,1.4,14,j(ne.grey,.9,.5),e)}return Hu(n,-78,0,8,e),{L:178,B:25}},dredger(n){let e=vn(n,120,22,6,2764081,{bow:.02,stern:.02,deck:9190190});ce(n,-10,0,30,18,9,j(ne.white,.9,.6),e),ce(n,16,0,16,16,5,j(12172472,.9,.75),e);let t=ce(n,82,0,56,6,3,j(ne.yellow,.95,.5),e-1);t.rotation.z=-.14,ce(n,48,0,8,20,14,j(ne.yellow,.9,.5),e),ce(n,48,0,30,1.6,1.6,j(ne.yellow,.9,.5),e+14);for(let i of[-6,6])ce(n,-52,i,3,3,30,j(ne.dark,.95,.5),e-4);return ce(n,-52,0,10,18,4,j(ne.grey,.9,.5),e),{L:120,B:22}},cranebarge(n){let e=vn(n,80,28,4,3817285,{bow:.02,stern:.02,deck:8159623});ce(n,-22,0,14,12,8,j(ne.yellow,.9,.6),e);let t=ce(n,12,0,62,3,3,j(ne.yellow,.95,.5),e+8);return t.rotation.z=-.42,t.position.y=e+22,ce(n,26,8,12,8,4,j(ne.white,.9,.6),e),{L:80,B:28}},survey(n){let e=vn(n,70,14,5,ne.white,{deck:5013358});ce(n,10,0,22,11,8,j(ne.white,.9,.6),e),jt(n,4,0,1.4,5,j(ne.orange,.9,.95),e+8);for(let t of[-5,5]){let i=ce(n,-30,t,1.2,1.2,10,j(ne.yellow,.9,.5),e);i.rotation.z=-.3}return ce(n,-33,0,1.2,11,1.2,j(ne.yellow,.9,.5),e+9),{L:70,B:14}},heavylift(n,{cargo:e=!1}={}){let t=vn(n,170,40,8,3027768,{bow:.1,stern:.01,deck:6383469});ce(n,66,0,16,30,16,j(ne.white,.9,.6),t);for(let i of[-17,17])ce(n,-74,i,8,5,12,j(ne.orange,.9,.6),t);return e&&ce(n,-10,0,60,30,6,j(ne.yellow,.9,.5),t),{L:170,B:40}},barge(n){let e=vn(n,60,20,3,3356733,{bow:.02,stern:.02,deck:7304571});return ce(n,0,0,30,12,3,j(ne.rust,.85,.5),e),{L:60,B:20}},workboat(n,{spheres:e=!1}={}){let t=vn(n,30,8,2.6,3163740,{bow:.3,deck:8424080});if(ce(n,5,0,8,6,4,j(ne.white,.9,.6),t),e)for(let i=0;i<6;i++)Cs(n,fa,j(ne.black,.9,.4),-6-(i>>1)*2.8,t+1.3,i%2?1.6:-1.6,1.1,1.1,1.1);return{L:30,B:8}}};function ut(n,e,t,i,s={}){let r=new wt,a=Wl[n](r,s);return s.speed&&Z1(r,a,s.speed),s.awning&&ce(r,-a.L*.2,0,a.L*.3,a.B*.8,.3,j(ne.canvas,.3,.5),s.awning),r.position.set(e,0,t),r.rotation.y=(90-i)*Math.PI/180,r.userData={kind:n,...a,x:e,z:t,heading:i},r}var tt={...J1,...qh,...Gl};var K1={AMPHIB(n,e,t,i){Ci(n,2400),Ot(n,Un(-1400,-1300,1400,-210),{color:7042393}),jh(n,-1400,-260,1400,-90),Is(n,i,-1380,-1250,1380,-230,{trees:150,huts:26,keep:(l,c)=>!(l>-700&&l<700&&c>-720)&&Math.abs(c+555)>26}),Ot(n,Un(-640,-520,640,-196),{h:4.2,color:ne.concrete,sar:.22}),ce(n,0,-198,1280,3,.4,j(5593436,.3,.5),4.2);for(let l=0;l<17;l++)ce(n,-620+l*77.5,-200,1.6,1.6,1.2,j(ne.yellow,.8,.5),4.2);for(let l of[-560,560])tt.mobileCrane(n,l,-226,90,4.2);ua(36,12,420,-300,13,7,(l,c,d)=>ce(n,l,c,12,2.5,2.6*(1+(d%3===0?1:0)),j([10107698,3041923,9075285,4156239][d%4],.9,.55),4.2)),Ot(n,Un(700,-205,760,420),{h:3.5,color:7829103,sar:.5});for(let[l,c,d,h]of[[-430,-640,150,50],[-230,-640,150,50],[-20,-650,180,60],[240,-640,150,50],[470,-640,110,70]])tt.building(n,l,c,d,h,13,12170664).position.y+=3;Ot(n,Un(-1400,-565,1400,-545),{h:3.2,color:ne.tarmac,sar:.12});let s=[-405,-135,135,405],r=[];({true:["lhd","lhd","lhd","lhd"],benign:["roro","roro","hospital","roro"],different:["minelayer","auxiliary","minelayer","auxiliary"]})[e].forEach((l,c)=>{let d=ut(l,s[c],-187+{lhd:18,roro:13.5,hospital:12.5,minelayer:7.5,auxiliary:8.5}[l],90);n.add(d),r.push(d)});let o=$l(n,4.2);if(e==="true"&&(ua(108,27,-520,-470,9.5,14,(l,c)=>tt.vehicle(o,l,c,0)),ua(24,12,230,-470,12,16,(l,c)=>tt.truck(o,l,c,Math.PI/2))),e==="benign"){ua(12,6,-360,-440,22,20,(l,c)=>tt.bus(o,l,c,.12));for(let[l,c]of[[-60,-300],[120,-330],[-250,-290],[330,-300]])tt.crowd(o,l,c,70,34)}if(e==="different"&&(tt.mines(o,-300,-440,6,34),tt.mines(o,130,-440,6,34),tt.mobileCrane(o,-400,-240,80),tt.mobileCrane(o,140,-240,100),tt.mines(o,-390,-262,1,8)),t){for(let l of r)tt.net(n,l.userData.x,l.userData.z,262,60);tt.net(n,-200,-420,520,150),tt.smoke(n,60,-60,300,14),tt.smoke(n,-420,-160,220,9)}return[...s.map(l=>[l,-178,120]),[-100,-420,260]]},SORTIE(n,e,t,i){Ci(n,4200),Ot(n,Un(-2600,-2600,2600,-1210),{color:7042393}),jh(n,-2600,-1260,2600,-1060),Is(n,i,-2500,-2500,2500,-1240,{trees:220,huts:40,keep:(o,l)=>!(o>-720&&o<720&&l>-1640)}),Ot(n,Un(-640,-1420,640,-1196),{h:4.2,color:ne.concrete,sar:.22});for(let o of[-430,-150,130,400])tt.building(n,o,-1520,170,55,13).position.y+=3;Ot(n,[[-2600,120],[-320,60],[-260,130],[-2600,230]],{h:5,color:7236451,sar:.55}),Ot(n,[[2600,60],[320,20],[260,90],[2600,180]],{h:5,color:7236451,sar:.55});let s=[-405,-135,135,405],r=()=>s.map(o=>n.add(ut("lhd",o,-1168,90))),a=[];if(t){for(let o of s)ce(n,o,-1168,230,34,12,j(9080714,.06,.5)),tt.net(n,o,-1168,262,60);return tt.smoke(n,0,-600,520,16),tt.smoke(n,0,80,420,12),[...s.map(o=>[o,-1168,130]),[0,300,500]]}if(e==="true"&&([420,780,1140,1500].forEach((o,l)=>n.add(ut("lhd",30+l*14,o,180,{speed:15}))),a.push([40,900,700],[0,-1168,500])),e==="benign"&&([[-520,-520,70],[-170,-360,95],[230,-480,80],[560,-300,110]].forEach(([o,l,c])=>n.add(ut("lhd",o,l,c,{awning:14.4}))),a.push([0,-420,650],[0,-1168,500])),e==="different"){r();for(let o=0;o<8;o++)n.add(ut("fac",-30+o%2*22,-150+o*175,180,{speed:30}));a.push([0,480,700],[0,-1168,500])}return a},SUBS(n,e,t,i){Ci(n,2e3),Ot(n,Un(-1300,-1300,1300,-160),{color:6845274}),jh(n,-1300,-200,1300,-70),Is(n,i,-1250,-1250,1250,-440,{trees:130,huts:22}),Ot(n,Un(-700,-420,700,-150),{h:4,color:ne.concrete,sar:.22}),ni(n,-120,-40,760,150,3112845,.5),ni(n,-470,420,260,130,3112845,.5),Ot(n,Un(-1300,240,-520,900),{color:6845274}),Is(n,i,-1280,300,-720,880,{trees:50,huts:6});let s=[-450,-250,-50,150],r=[];for(let l of s)Ot(n,Un(l-9,-150,l+9,20),{h:3.6,color:9277066,sar:.5});Ot(n,Un(430,-150,440,110),{h:3.6,color:9277066,sar:.5});for(let l=0;l<5;l++)Ot(n,Un(412,-100+l*44,458,-92+l*44),{h:3.6,color:9277066,sar:.5});let a=e==="different"?[0,1,2,3]:[0,2];s.forEach((l,c)=>{a.includes(c)?n.add(ut("ssbn",l+17,-62,0)):t&&tt.cover(n,l+17,-62,138,14,Math.PI/2),r.push([l+17,-62,80])});for(let[l,c]of[[0,-330],[1,-130]]){let d=e==="benign";if(ce(n,c,-300,40,190,.4,j(d?8355970:1786456,d?.3:.04,d?.5:.15),4.2).receiveShadow=!0,ce(n,c,-204,40,5,d?7:.6,j(ne.dark,.8,.5),4.2),d){let h=ut("ssbn",c,-300,0);h.position.y=4.6,n.add(h),tt.staging(n,c,-300,150,20)}r.push([c,-300,110])}for(let l of[-560,330])tt.building(n,l,-330,130,60,16,11776164).position.y+=4;let o=[[-560,330],[-560,400],[-560,470]];for(let[l,c]of o)Ot(n,Un(l,c-7,l+150,c+7),{h:3.4,color:9277066,sar:.5});if(e!=="different")for(let[l,c]of o)n.add(ut("ssn",l+90,c+16,90));return n.add(ut("tender",e==="different"?-180:-330,e==="different"?610:545,e==="different"?118:90,e==="different"?{speed:3}:{})),e==="different"&&n.add(ut("tug",-60,560,140,{speed:3})),t&&tt.smoke(n,-430,420,190,8),r.push([-470,400,170]),r}};var Q1={RADARS(n,e,t,i){Ci(n,1400,1525854),ni(n,0,80,900,620,2985362,.5),ni(n,-40,60,640,420,5223341,.55),Ot(n,Ys(-20,60,520,300,i,26,.1),{h:2.6}),Ot(n,[[-700,250],[700,110],[700,170],[-700,310]],{h:2.9,color:ne.tarmac,sar:.1});for(let[a,o]of[[-300,150],[-200,135],[140,250],[260,240]])tt.building(n,a,o,60,26,8).position.y+=2.6;Is(n,i,-420,-40,420,100,{trees:26,huts:10,y:2.6}),Ot(n,Ys(10,-110,360,120,i,16,.12),{h:2.8,color:13483413});let s=[[-150,-120],[130,-110]],r=$l(n,2.8);for(let[a,o]of s)tt.pad(r,a,o,62,e!=="benign");if(t){for(let[a,o]of s)tt.tarp(r,a,o,50,44),tt.tarp(r,a+60,o+46,30,16);return s.map(([a,o])=>[a,o,55])}if(e==="true"&&s.forEach(([a,o],l)=>tt.radar(r,a,o,l*1.3)),e==="benign"&&(tt.dome(r,s[0][0],s[0][1]),tt.plant(r,s[1][0],s[1][1])),e==="different"){for(let[a,o]of s)tt.tel(r,a-14,o-6,.5),tt.tel(r,a+14,o+8,.5);tt.truck(r,0,-86,.2),tt.mobileCrane(r,14,-70,30)}return s.map(([a,o])=>[a,o,55])},FIGHTERS(n,e,t,i){Ci(n,1200,1525854),ni(n,0,0,1100,640,3841180,.5),Ot(n,Ys(0,0,760,400,i,24,.07),{h:2.6}),Ot(n,Un(-800,120,800,180),{h:2.9,color:ne.tarmac,sar:.1});for(let a=-7;a<=7;a++)ce(n,a*100,150,30,1.2,.05,j(ne.white,.1,.5),2.92);Ot(n,Un(-300,-150,300,60),{h:2.9,color:ne.concrete,sar:.16}),Ot(n,Un(-40,60,40,120),{h:2.9,color:ne.concrete,sar:.16});for(let a of[-250,-150,150,250])tt.building(n,a,-200,60,44,11,10264467).position.y+=2.6;tt.building(n,0,-215,90,30,14,12170664).position.y+=2.6,Is(n,i,-640,-330,640,-250,{trees:30,huts:8,y:2.6});for(let a=-5;a<=5;a++)ce(n,a*56,-45,1,190,.05,j(ne.yellow,.1,.5),2.92);let s=[],r=$l(n,2.9);ua(8,4,-150,-80,100,80,(a,o,l)=>s.push([a,o,l]));for(let[a,o,l]of s)e==="true"&&(tt.fighter(r,a,o,Math.PI/2+.04*(l%3-1)),tt.bowser(r,a+22,o+12,.3),tt.trolley(r,a-14,o+9),tt.trolley(r,a-14,o-9)),e==="benign"&&tt.fighter(r,a,o,Math.PI/2+.3*(i()-.5),!0,l===2||l===5),e==="different"&&tt.uav(r,a,o,Math.PI/2);if(e==="different")for(let a of[-210,0,210])tt.van(r,a,-128,0);return[[0,-40,230]]}};var ex={COMBATANTS(n,e){return Ci(n,3600,1061967),e==="true"?(n.add(ut("destroyer",-40,-420,184,{speed:16})),n.add(ut("destroyer",30,470,184,{speed:16,helicopter:!0})),[[0,20,700]]):e==="benign"?(n.add(ut("cable",0,-60,186,{speed:6})),n.add(ut("tug",150,120,186,{speed:6})),[[60,20,420]]):(n.add(ut("tender",-20,-260,184,{speed:9})),n.add(ut("submarine",40,240,184,{speed:9})),[[10,0,520]])},BARRIER(n,e,t,i){if(Ci(n,3200,1128271),Ot(n,Ys(-1750,-700,520,900,i,20,.2),{h:14,color:6254421}),Ot(n,Ys(1500,900,200,140,i,14,.25),{h:9,color:6254421}),ni(n,-1750,-700,640,1040,2847872,.4),ni(n,1500,900,290,220,2847872,.4),Is(n,i,-2100,-1400,-1380,0,{trees:90,huts:0,y:14}),e==="true"){for(let s=0;s<74;s++)tt.pontoon(n,-1250+s*16.4,-260+s*1.6,-.097);n.add(ut("workboat",-20,-150,96)),n.add(ut("workboat",40,-40,80));for(let s=0;s<5;s++)tt.pontoon(n,30+s*3,-24+s*5,1.2);return[[-640,-200,700]]}if(e==="benign"){for(let s=0;s<10;s++)tt.pen(n,-620+s*96,330-s*78),tt.patch(n,-660+s*96,362-s*78,26,9,15134703,.35,.1,.2).rotation.z=.68;return n.add(ut("workboat",400,-470,52,{speed:4})),n.add(ut("workboat",470,-400,52,{speed:4})),[[-180,-20,640]]}n.add(ut("workboat",-420,-210,92,{speed:5,spheres:!0})),n.add(ut("workboat",330,40,272,{speed:5,spheres:!0}));for(let s=0;s<4;s++)tt.patch(n,-900+s*330,-150+s%2*130,150,5,14017252,.22,.1,.12);return[[-40,-90,560]]},MILITIA(n,e,t,i){Ci(n,2200,1326936),ni(n,-300,-900,1500,560,2919056,.55),ni(n,-300,-980,1250,420,5617582,.6),Ot(n,Ys(-380,-820,210,46,i,16,.2),{h:1.4,color:14866100});let s=[],r=[[-520,-190],[60,-40],[560,-260]];if(e==="benign"||t){for(let a=0;a<40;a++){let o=-900+i()*1800,l=-520+i()*820,c=60+i()*40;if(n.add(t?ut("trawler",o,l,c,{tint:a,speed:a%3?0:3}):ut("fishing",o,l,c,{tint:a,size:a})),t){let d=(270-c)*Math.PI/180;for(let h=1;h<6;h++)tt.patch(n,o+Math.cos(d)*(34+h*13),l+Math.sin(d)*(34+h*13),1.6,1.6,ne.orange,.9,.5,.15)}}if(!t)for(let a=0;a<5;a++)n.add(ut("fishing",-470+a*44,-790+a%2*8,20+a*30,{tint:a+2,size:0}));return[[0,-160,900]]}return r.forEach(([a,o],l)=>{let c=[14,13,13][l];e==="different"&&n.add(ut("missileboat",a,o,70));for(let d=0;d<c;d++){let h=d%2?1:-1,f=Math.floor(d/2)-Math.floor(c/4),p=e==="different"&&Math.abs(f)<1?14*h:0;n.add(ut("trawler",a+h*29+d%3*2,o+f*10.6+p,70+h*2,{tint:d+l,cargo:e==="true"&&l===1&&(d===4||d===7)}))}s.push([a,o,130])}),s},SAG(n,e,t,i){if(Ci(n,5200,996176),e==="true"){n.add(ut("cruiser",0,0,120,{speed:12,helicopter:!0}));for(let[s,r,a]of[[-760,-560,!0],[-620,640,!1],[820,250,!0]])n.add(ut("frigate",s,r,120,{speed:12,helicopter:a}));return[[0,0,1100]]}if(e==="benign")return[[-700,-480,40,210],[420,-620,135,225],[-300,560,250,190],[900,380,10,200]].forEach(([s,r,a,o])=>n.add(ut("bulk",s,r,a,{L:o}))),[[60,-40,1100]];for(let[s,r,a]of[[-520,-220,80],[560,260,100]]){n.add(ut("replenishment",s,r,a)),n.add(ut("tanker",s+40,r+190,a));for(let o=0;o<3;o++)n.add(ut("trawler",s-60+o*62,r+30+(o%2,0),a,{tint:o})),ce(n,s-60+o*62,r+18,1,8,.5,j(ne.black,.5,.5),9);for(let o=0;o<2;o++)n.add(ut("trawler",s-30+o*70,r+222,a,{tint:o+1}))}return[[20,60,1e3]]},DREDGE(n,e,t,i){Ci(n,2400,1261656),ni(n,-500,-300,1700,1300,2787987,.55),ni(n,-700,-420,1300,950,5223853,.6),ni(n,-900,-520,900,640,8376512,.5),Ot(n,[[-200,420],[520,300],[960,-120],[1020,-700],[930,-700],[870,-160],[470,210],[-200,330]],{h:1.1,color:13617318,sar:.2}),Ot(n,[[-420,440],[-1500,380],[-1500,300],[-420,350]],{h:1.1,color:13617318,sar:.2});let s=[];if(t){for(let r=0;r<11;r++)n.add(ut("trawler",-410+r*21,395+r%2*5,4+r%3,{tint:r}));tt.smoke(n,-330,20,560,24),tt.smoke(n,520,190,380,14),tt.smoke(n,60,240,420,14)}if(e==="true"&&([[-560,120,60],[-330,-20,75],[-80,-150,55]].forEach(([r,a,o],l)=>{n.add(ut("dredger",r,a,o)),tt.pipeline(n,[[r-40,a+40],[r+120+l*60,a+190-l*20],[520+l*40,250-l*60]])}),Ot(n,Ys(640,150,170,110,i,14,.25),{h:1.6,color:15722182,sar:.4}),tt.patch(n,760,330,300,130,12175792,.55,.1,.08).rotation.z=-.5,s.push([-320,-20,330],[620,190,220])),e==="benign"){let r=ut("fishing",380,250,30,{size:2,tint:2});r.rotation.z=.16,r.position.y=1.4,n.add(r),n.add(ut("cranebarge",300,150,40)),n.add(ut("survey",170,20,110)),n.add(ut("survey",470,60,300,{speed:2})),tt.patch(n,420,110,90,40,12175792,.4,.1,.08),s.push([330,130,260])}return e==="different"&&(n.add(ut("heavylift",-250,130,70)),n.add(ut("barge",-60,250,80)),n.add(ut("barge",-330,300,70)),tt.platform(n,-110,360),s.push([-180,240,300])),s}};var tx={...K1,...Q1,...ex};function nx(n,e=!1){let t=new wt,i=Yh(n.key+"/"+n.variant);t.name=n.key;let s=tx[n.key](t,n.variant,e&&n.deceivable,i)||[[0,0,n.extent_m/4]];n.extent_m;let r=[];return t.traverse(a=>{a.userData.spin&&r.push(a)}),{group:t,extent:n.extent_m,evidence:s.map(([a,o,l])=>({x:a,z:o,r:l})),animate(a){for(let o of r)o.rotation.y=a*o.userData.spin;t.userData.animate?.(a)},dispose(){t.traverse(a=>{a.geometry&&!a.geometry.userData.shared&&a.geometry.type!=="BoxGeometry"&&a.geometry.type!=="CylinderGeometry"&&a.geometry.type!=="CircleGeometry"&&a.geometry.type!=="RingGeometry"&&a.geometry.type!=="SphereGeometry"&&a.geometry.dispose()})}}}var $6=Object.keys(tx);var Zh=1700,Bn=512,ql=1/5200,rs=Math.PI/180,Jh=n=>Math.max(0,Math.min(1,n)),Gu;function m5(){if(Gu)return Gu;let n=20261215,e=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),t=new Float32Array(Bn*Bn);for(let c=0;c<6;c++){let d=4<<c,h=Float32Array.from({length:d*d},e),f=.55**c;for(let p=0;p<Bn;p++)for(let m=0;m<Bn;m++){let v=m/Bn*d,x=p/Bn*d,u=Math.floor(v),g=Math.floor(x),y=v-u,w=x-g;y=y*y*(3-2*y),w=w*w*(3-2*w);let _=(S,A)=>h[A%d*d+S%d];t[p*Bn+m]+=f*((1-w)*((1-y)*_(u,g)+y*_(u+1,g))+w*((1-y)*_(u,g+1)+y*_(u+1,g+1)))}}let i=1/0,s=-1/0;for(let c of t)i=Math.min(i,c),s=Math.max(s,c);let r=new Uint8Array(Bn*Bn);for(let c=0;c<t.length;c++)t[c]=(t[c]-i)/(s-i),r[c]=Math.round(t[c]*255);let a=Float32Array.from(t).sort(),o=new oi(r,Bn,Bn,xs);return o.wrapS=o.wrapT=ai,o.magFilter=o.minFilter=Wt,o.needsUpdate=!0,Gu={texture:o,sample:(c,d)=>{let h=(c%1+1)%1*Bn,f=(d%1+1)%1*Bn,p=Math.floor(h)%Bn,m=Math.floor(f)%Bn,v=h-Math.floor(h),x=f-Math.floor(f),u=(g,y)=>t[y%Bn*Bn+g%Bn];return(1-x)*((1-v)*u(p,m)+v*u(p+1,m))+x*((1-v)*u(p,m+1)+v*u(p+1,m+1))},threshold:c=>a[Math.min(a.length-1,Math.floor((1-Jh(c))*a.length))]??2}}var g5="varying vec3 world; void main(){ vec4 w = modelMatrix * vec4(position,1.); world = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",x5=`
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
}`;function v5(n){return Gt(n.mode)?{azimuth:0,elevation:90,plan:!0,lean:0,bearing:0}:n.orbital?{azimuth:0,elevation:90,plan:!0,lean:1/Math.tan(Math.max(20,n.elevation)*rs),bearing:n.azimuth}:{azimuth:n.azimuth,elevation:Math.max(4,n.elevation),plan:!1,lean:0,bearing:n.azimuth}}var b5=30,ix=new Tt,sx=new Tt;function Wu(n,e,t){let i=v5(t),s=i.azimuth*rs,r=i.elevation*rs,a=e*b5;n.fov=2*Math.atan(e/2/(4/3)/a)/rs,n.aspect=4/3,n.near=a-e*6,n.far=a+e*9,n.position.set(Math.sin(s)*Math.cos(r)*a,Math.sin(r)*a,-Math.cos(s)*Math.cos(r)*a),n.up.set(0,i.plan?0:1,i.plan?-1:0),n.lookAt(0,0,0),n.userData.pose=i,n.updateMatrixWorld(),rx(n)}function rx(n){n.updateProjectionMatrix();let e=n.userData.pose;if(!e?.lean)return;let t=e.bearing*rs;ix.set(1,-e.lean*Math.sin(t),0,0,0,1,0,0,0,e.lean*Math.cos(t),1,0,0,0,0,1),sx.copy(n.matrixWorld).invert(),n.projectionMatrix.multiply(sx).multiply(ix).multiply(n.matrixWorld),n.projectionMatrixInverse.copy(n.projectionMatrix).invert()}function Xl(n,e){if(!e)n.clearViewOffset();else{let{zoom:t,x:i,y:s,width:r,height:a}=e,o=Math.min(4,3*r/a),l=Math.min(3,4*a/r);n.setViewOffset(4*t,3*t,2*t-o*(.5+i),1.5*t-l*(.5+s),o,l)}rx(n)}function qu(n,e){let t=Math.min(4,3*e.width/e.height);return n*t/(4*e.zoom)/e.width}function Xu(n,e,t){let i=new nn;Wu(i,n.extent,n),Xl(i,n.crop);let s=new $(e*2-1,1-t*2,-1).unproject(i),r=new $(e*2-1,1-t*2,1).unproject(i),a=s.y/(s.y-r.y);return{x:s.x+(r.x-s.x)*a,z:s.z+(r.z-s.z)*a}}var $u;function y5(){if($u)return $u;let n=document.createElement("canvas");n.width=n.height=256;let e=n.getContext("2d"),t=e.createImageData(256,256),i=77;for(let s=0;s<t.data.length;s+=4){i=Math.imul(i,1664525)+1013904223>>>0;let r=i>>>24;t.data.set([r,r,r,255],s)}return e.putImageData(t,0,0),$u=n}function ax(n){let e=new ys({antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});e.shadowMap.enabled=!0,e.shadowMap.type=hr,e.toneMapping=Qi,e.outputColorSpace=Jt;let t=new Fi,i=new nn,s=new Ui(16773852,3),r=new Vs(13624575,3756636,1);s.castShadow=!0,s.shadow.mapSize.setScalar(2048),s.shadow.bias=-4e-4,s.shadow.normalBias=.6,t.add(s,s.target,r);let a=m5(),o=(I,b)=>{let E=new ot(new li(1,1).rotateX(-Math.PI/2),new Qt({uniforms:{tile:{value:a.texture},drift:{value:new Fe},shift:{value:new Fe},threshold:{value:2},scale:{value:ql},tint:{value:new Je(1,1,1)},strength:{value:1},sun:{value:new Fe}},vertexShader:g5,fragmentShader:x5,transparent:!0,depthWrite:!1}));return E.position.y=I,E.renderOrder=b,E.frustumCulled=!1,t.add(E),E},l=o(6,8),c=o(Zh,10),d=new Map,h=null,f=null,p=null,m=Date.parse(n.epoch);function v(I,b){let E=I.id+(b?"/ccd":"");if(!d.has(E)){let R=nx(I,b);R.group.visible=!1,t.add(R.group),d.set(E,R)}let P=d.get(E);return h!==P&&(h&&(h.group.visible=!1),P.group.visible=!0,h=P),P}function x(I,b){let E=n.weather.flow,P=Math.cos(I.lat*rs),R=E.u*111200*P/3600,M=E.v*111200/3600;return{x:-R*b*ql,y:M*b*ql}}function u(I,b,E){let P=Gt(b.mode),R=h.extent,M,C,D,L=!0;if(P){let U=b.azimuth*rs,V=Math.max(9,Math.min(60,b.elevation))*rs;M=new $(Math.sin(U)*Math.cos(V),Math.sin(V),-Math.cos(U)*Math.cos(V)),C=3.4,D=.06}else if(b.mode==="IR")M=new $(.2,1,.1).normalize(),C=.7,D=2.1,L=!1;else{let U=fh(I.lat,I.lon,m+E*1e3),V=Jh((U.y+.02)/.22);M=new $(U.x,Math.max(.05,U.y),U.z).normalize(),C=3.3*V,D=.12+1.15*V,s.color.setHex(16773852).lerp(new Je(16753756),.8*(1-Jh(U.y/.35)))}b.mode!=="EO"&&s.color.setHex(16777215),s.position.copy(M).multiplyScalar(R*3),s.target.position.set(0,0,0),s.intensity=C,s.castShadow=L,r.intensity=D,r.color.setHex(b.mode==="EO"?13624575:16777215),r.groundColor.setHex(b.mode==="EO"?3756636:8947848);let O=s.shadow.camera,B=R*.62;return O.right!==B&&(Object.assign(O,{left:-B,right:B,top:B,bottom:-B,near:R*.5,far:R*6}),O.updateProjectionMatrix()),M}function g(I,b,E,P){let R=Gt(b.mode)?0:b.cloud??0,M=x(I,E),C=h.extent*14,D=R<.012?2:a.threshold(R);for(let O of[c,l])O.visible=R>=.012,O.scale.set(C,1,C),O.material.uniforms.threshold.value=D,O.material.uniforms.drift.value.set(M.x,M.y);let L=b.mode==="EO"?Jh((P.y-.05)/.2):1;return c.material.uniforms.tint.value.setScalar(b.mode==="IR"?.2:.25+.75*L),c.material.uniforms.sun.value.set(P.x,P.z),l.material.uniforms.tint.value.setScalar(0),l.material.uniforms.strength.value=b.mode==="EO"?.42*L:0,l.material.uniforms.shift.value.set(P.x/P.y*Zh,P.z/P.y*Zh),l.visible&&(l.visible=b.mode==="EO"),{threshold:D,d:M}}function y(I,b,E,P){let R=Math.max(64,Math.round(P.width)),M=Math.max(64,Math.round(P.height)),C=v(I,b.ccd);Y1(b.mode==="ISAR"?"SAR":b.mode),C.animate(E),Wu(i,C.extent,b);let D=u(I,b,E);g(I,b,E,D);let L=Gt(b.mode);t.background=new Je(L?0:b.mode==="IR"?1907997:8362928),e.toneMappingExposure=L?1.5:b.mode==="IR"?1.05:1.08;let O=qu(C.extent,{...P,width:R,height:M}),B=Math.max(1,b.gsd/O/(L?1:1.15)),U=Math.max(48,Math.round(R/B)),V=Math.max(36,Math.round(M/B));e.setPixelRatio(1),e.setSize(U,V,!1),Xl(i,{...P,width:R,height:M}),e.render(t,i),Xl(i,null),f??(f=document.createElement("canvas")),(f.width!==R||f.height!==M)&&(f.width=R,f.height=M);let H=f.getContext("2d",{alpha:!1});return H.save(),H.imageSmoothingEnabled=!0,H.imageSmoothingQuality=B>2.5?"low":"high",H.filter=L?"grayscale(1) contrast(1.35) brightness(1.1)":b.mode==="IR"?"grayscale(1) contrast(1.2)":"none",H.drawImage(e.domElement,0,0,U,V,0,0,R,M),H.filter="none",w(H,R,M,b,E,C,P,B),H.restore(),f}function w(I,b,E,P,R,M,C,D){let L=Gt(P.mode),O=y5(),B=I.createPattern(O,"repeat"),U=Math.floor(R*9)*37%256;if(!L&&P.mode==="EO"){let H=.03+.3*(1-Math.sin(Math.max(4,P.elevation)*rs))**1.5;I.fillStyle=`rgba(176,196,212,${H})`,I.fillRect(0,0,b,E)}if(I.save(),I.translate(-U,-(U*7%256)),I.fillStyle=B,L){let H=Math.max(1,Math.min(4,D*.8));I.scale(H,H),I.globalCompositeOperation="multiply",I.globalAlpha=P.mode==="ISAR"?.82:.7,I.fillRect(0,0,(b+512)/H,(E+512)/H),I.globalCompositeOperation="screen",I.globalAlpha=.1,I.fillRect(0,0,(b+512)/H,(E+512)/H)}else I.globalCompositeOperation="overlay",I.globalAlpha=P.mode==="IR"?.22:.09+.05*Math.min(3,D),I.fillRect(0,0,b+512,E+512);I.restore();let V=_(0,0,C,b,E);if(P.dazzle>0){let H=Math.hypot(b,E)*(.16+.5*P.dazzle)*Math.min(2.2,Math.sqrt(C.zoom)),ge=.92+.08*Math.sin(R*13);I.save(),I.globalCompositeOperation="screen";let se=I.createRadialGradient(V.x,V.y,0,V.x,V.y,H*ge);se.addColorStop(0,"#ffffff"),se.addColorStop(.34+.2*P.dazzle,"#fffffff2"),se.addColorStop(.62,"#d9ffe0aa"),se.addColorStop(.82,"#7dffa033"),se.addColorStop(1,"#3cff7a00"),I.fillStyle=se,I.fillRect(0,0,b,E),I.globalAlpha=.85*P.dazzle;let pe=I.createLinearGradient(V.x-H*.12,0,V.x+H*.12,0);pe.addColorStop(0,"#ffffff00"),pe.addColorStop(.5,"#ffffff"),pe.addColorStop(1,"#ffffff00"),I.fillStyle=pe,I.fillRect(V.x-H*.12,0,H*.24,E),I.restore()}if(P.jam>0){I.save();let H=911+Math.floor(R*6),ge=()=>(H=Math.imul(H,1664525)+1013904223>>>0,H/4294967296);I.fillStyle=B,I.globalCompositeOperation="screen";for(let se=0;se<26*P.jam;se++){let pe=ge()*E,Ce=E*(.012+.09*ge()*P.jam);I.globalAlpha=.45+.55*ge(),I.fillRect(0,pe,b,Ce),I.fillStyle="#ffffff",I.globalAlpha=.1+.3*ge(),I.fillRect(0,pe,b,Ce),I.fillStyle=B}I.globalAlpha=.5*P.jam,I.fillRect(0,0,b,E),I.restore()}P.dark&&(I.fillStyle="rgba(2,5,12,.93)",I.fillRect(0,0,b,E))}function _(I,b,E,P,R){Xl(i,{...E,width:P,height:R});let M=new $(I,0,b).project(i);return Xl(i,null),{x:(M.x+1)/2*P,y:(1-M.y)/2*R}}function S(I,b,E,P){let R=v(I,b.ccd),M=Gt(b.mode);Wu(i,R.extent,b);let C=P.width,D=P.height,L=b.azimuth*rs,O=Zh/Math.tan(Math.max(4,b.elevation)*rs),B=M?0:b.cloud??0,U=B<.012?2:a.threshold(B),V=x(I,E),H=_(0,0,P,C,D),ge=b.dazzle>0?Math.hypot(C,D)*(.16+.5*b.dazzle)*Math.min(2.2,Math.sqrt(P.zoom))*.62:0,se=0,pe=0;for(let Ce of R.evidence)for(let[J,Z]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){let X=Ce.x+J*Ce.r,ue=Ce.z+Z*Ce.r,fe=_(X,ue,P,C,D);if(pe++,fe.x<0||fe.x>C||fe.y<0||fe.y>D||ge&&Math.hypot(fe.x-H.x,fe.y-H.y)<ge)continue;let Re=X+Math.sin(L)*O,ye=ue-Math.cos(L)*O;a.sample(Re*ql+V.x,ye*ql+V.y)>U+.01||se++}return pe?se/pe:0}function A(){for(let I of d.values())I.dispose();for(let I of[c,l])I.geometry.dispose(),I.material.dispose();e.dispose(),e.forceContextLoss()}return{frame:y,visible:S,dispose:A,extentOf:I=>I.extent_m}}var w5="watchfloor.imagery",ju="shots",ox="image/jpeg",Kh=new Map,Yu=new Map,Zu=(n,e)=>JSON.stringify([n.id,n.seed,n.epoch,e]);function _5(){return new Promise((n,e)=>{if(!globalThis.indexedDB){e(new Error("no database"));return}let t=indexedDB.open(w5,1);t.onupgradeneeded=()=>t.result.createObjectStore(ju),t.onerror=t.onblocked=()=>e(t.error||new Error("blocked")),t.onsuccess=()=>n(t.result)})}async function lx(n,e){let t=await _5();try{return await new Promise((i,s)=>{let r=t.transaction(ju,n),a=e(r.objectStore(ju));r.oncomplete=()=>i(a?.result),r.onabort=r.onerror=()=>s(r.error)})}finally{t.close()}}function M5(n){let e=Math.min(1,360/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL(ox,.72)}async function cx(n,e,t){let i=Zu(n,e),s=M5(t),r=await new Promise(a=>t.toBlob(a,ox,.92));if(!r)return"failed";Kh.set(i,{image:r,thumb:s});try{return await lx("readwrite",a=>a.put({image:r,thumb:s},i)),"saved"}catch{return"session"}}async function dx(n,e){let t=Zu(n,e);if(Kh.has(t))return Kh.get(t);try{let i=await lx("readonly",s=>s.get(t));if(i?.image)return Kh.set(t,i),i}catch{}return null}async function Ju(n,e){let t=await dx(n,e),i=Zu(n,e);return t?(Yu.has(i)||Yu.set(i,URL.createObjectURL(t.image)),{url:Yu.get(i),thumb:t.thumb}):null}async function Yl(n,e){return(await dx(n,e))?.thumb||null}var vo={below:["No access","The satellite is below the elevation it needs to image any open requirement."],range:["Out of range","No open requirement is within this sensor's reach from here."],ground:["On the ground","Task the aircraft to launch it."],horizon:["Below the horizon","The target is beyond the sensor's line of sight."],weather:["Orbit untenable","Severe convection: the aircraft cannot hold a stable orbit here."],damaged:["Sensor lost","Battle damage: the sensor turret is gone. The aircraft is recovering to base."],lost:["Aircraft lost","This aircraft was shot down."],downlink:["No downlink","The downlink is jammed: there is no connection to the satellite."],offline:["Payload offline","The operator has taken the payload offline."],manoeuvre:["Unavailable","The satellite is manoeuvring to avoid debris and cannot image."],preempted:["Unavailable","Re-tasked to a higher-priority national requirement outside the theater."]},hx=1920;function fx(n,{world:e,game:t,clock:i},s,{preferred:r,renderEarth:a,onExit:o,onSource:l,onTask:c,onShutter:d,onNotice:h,onPlayback:f,canRecord:p}){let m=Kn(s),v=ax(e),x=r||null,u=!1,g=1,y,w=!1,_=-1/0,S="",A=null,I=!1,b=()=>is(t,i.t).filter(L=>L.asset===s.id).length,E=L=>L.commercial?{...L,gsd:Math.max(L.gsd*5,2.6)}:L,P=(L,O)=>({...L,orbital:m,cloud:L.cloud});function R(L){if(m){let U=ns(e,t.sim,s,L);return U.down?`${U.why} \xB7 until ${Ee(U.until)}`:A?.look.pass?`In access of ${A.pir.id} \xB7 ${Math.max(0,Math.ceil(A.look.pass.end-L))} s left`:"Automatic orbit"}let O=fn(t.sim,s.id,L);if(!O||O.lost)return"Aircraft lost";let B=O.pir?` \xB7 ${O.pir}`:"";return{parked:`Parked at ${s.home.name}`,turnaround:`Turning round until ${Ee(O.readyAt)}`,repair:`In repair until ${Ee(O.readyAt)}`,transit:`En route${B} \xB7 ETA ${O.eta?Ee(O.eta):""}`,station:`On station${B} \xB7 ${O.profile==="close"?"close orbit":"stand-off orbit"}`,hold:`Turned away${B} \xB7 holding outside the ring`,holding:`Holding \xB7 ${s.holding?.name||"on patrol"}`,rtb:O.damaged?"Mission-killed \xB7 recovering to base":"Returning to base"}[O.phase]||""}function M(L,O=!1){if(w)return;let B=i.t,U=xo(e,t.sim,s,B);U.some(Re=>Re.pir.id===x)||(x=U[0]?.pir.id||null);let V=U.find(Re=>Re.pir.id===x)||null,H=[Math.floor(B*(i.playing?4:1e6)),i.playing,i.rate,x,u,g,U.length,b()].join("/");if(!O&&(H===S||L-_<45))return;S=H,_=L,A=V;let ge={t:B,playing:i.playing,rate:i.rate,shots:b(),targets:U.length,status:R(B),canWide:!!a},se=m?null:fn(t.sim,s.id,B),pe=null;if(m){let Re=ns(e,t.sim,s,B);Re.down&&(pe=[vo[Re.code][0],`${Re.why}. Back at ${Ee(Re.until)}.`])}else!se||se.lost?pe=vo.lost:se.airborne?se.damaged&&(pe=vo.damaged):pe=[R(B),"Task the aircraft from the map to launch it."];if(pe){y.update({...ge,frame:null,emptyTitle:pe[0],emptyDetail:pe[1],wide:!1});return}if(!V||u){let Re=a?a(s,B,g,!m):null,ye=!V&&!m&&Du(e,t.sim,s,e.pirs[0],B).reason==="weather"?vo.weather:null;y.update({...ge,frame:Re,wide:!0,wideZoom:g,mode:m?s.sensor:"WIDE",data:"",north:null,metres:null,canShoot:!1,emptyTitle:(ye||vo[m?"below":"range"])[0],emptyDetail:(ye||vo[m?"below":"range"])[1],target:V?`${V.pir.id} \xB7 ${V.pir.title}`:"",condition:V?"":C(B)});return}let{pir:Ce,look:J}=V,Z=P(E(J),Ce),X=Gt(J.mode),ue=[`<b>${J.mode}</b> ${$s[J.mode]}`,`GSD <b>${Z.gsd.toFixed(2)} m</b> ${On[fi(Z.gsd)]}`,`NIIRS <b>${(5-3.32*Math.log10(Z.gsd/.63)).toFixed(1)}</b>`,`EL <b>${Math.round(J.elevation)}\xB0</b>`,`AZ <b>${String(Math.round(J.azimuth)).padStart(3,"0")}\xB0</b>`,`SLANT <b>${Math.round(J.slantKm)} km</b>`,X?"CLOUD <b>n/a</b>":`CLOUD <b>${tn(J.cloudField)}</b> \xB7 CFLOS <b>${tn(J.cflos)}</b>`,X?"":`SUN <b>${Math.round(J.sun)}\xB0</b>`].filter(Boolean).map(Re=>`<span>${Re}</span>`).join(""),fe=J.commercial?`Commercial order: browse preview only. Full resolution is delivered ${Math.round(J.latency/3600)} h after collection.`:J.dark?"No daylight at the target: an optical sensor has nothing to image.":J.dazzle?"Sensor dazzled: a ground laser is in the optics.":J.jam?"Radar jammed: noise in the receive band.":J.latency?"Exploitation backlog: this image is delivered six hours late.":"";y.update({...ge,wide:!1,mode:J.mode,target:`${Ce.id} \xB7 ${Ce.title}`,data:ue,notice:fe,warn:!!(J.dark||J.dazzle||J.jam),frame:Re=>v.frame(Ce,Z,B,Re),canShoot:!I,why:I?"Saving the exposure\u2026":"",north:X||m?0:-(J.azimuth+180),metres:X||m?Re=>qu(Ce.extent_m,Re):null,condition:`${Ce.id} \xB7 ${Ce.question}`})}function C(L){if(!m)return"";let O=null;for(let B of t.sim.pirs.filter(U=>U.issued<=L))for(let U of Ws(e,s,B))U.start>L&&(!O||U.start<O.pass.start)&&(O={pass:U,pir:B});return O?`Next access: ${O.pir.id} at ${Ee(O.pass.start)}, elevation ${Math.round(O.pass.maxElevation)}\xB0`:"No further access to an open requirement today"}async function D(L){if(!A||I||u)return;if(p&&!p()){h?.("You are reviewing the past. Return to the latest time to take an exposure.",!0);return}let O=i.t,{pir:B,look:U}=A,V=t.nextId("IMG"),H=!!U.commercial&&_s(e.seed,`bump:${s.id}:${B.key}:${U.pass?.start}`)<(s.bump_risk||0),ge=P(U,B),se={zoom:L.zoom,x:L.x,y:L.y,width:hx,height:Math.round(hx*L.height/L.width)},pe={id:V,t:O,asset:s.id,pir:B.id,mode:U.mode,gsd:U.gsd,elevation:U.elevation,azimuth:U.azimuth,slantKm:U.slantKm,sun:U.sun,cloud:U.cloud,cflos:U.cflos,dark:!!U.dark,orbital:m,extent:B.extent_m,crop:se,fx:{dazzle:U.dazzle||0,jam:U.jam||0,ccd:!!U.ccd},availableAt:O+(U.latency||0),commercial:!!U.commercial,bumped:H,visible:H?0:v.visible(B,ge,O,se)};if(H){t.addShot(pe),h?.(`${s.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`,!0),M(performance.now(),!0);return}I=!0,M(performance.now(),!0);let Ce=v.frame(B,ge,O,se),J=document.createElement("canvas");J.width=Ce.width,J.height=Ce.height,J.getContext("2d").drawImage(Ce,0,0);let Z=await cx(e,V,J);w||(t.addShot(pe),I=!1,d?.(pe,J,Z),M(performance.now(),!0))}return y=X1(n,{source:s.name,sourceType:s.roster?.type||s.type||"",mode:m?s.sensor:"EO",onExit:o,onTask:m?void 0:c,onSource:()=>l?.(x),onEarth:a?L=>{L==null?u=!u:g=sn(L,1,16),M(performance.now(),!0)}:void 0,onTime:L=>{uh(i,L),f?.(),M(performance.now(),!0)},onCycle:L=>{let O=xo(e,t.sim,s,i.t).map(B=>B.pir.id);u=!1,O.length&&(x=O[(Math.max(0,O.indexOf(x))+O.length+L)%O.length]),y.reframe(),M(performance.now(),!0)},onShutter:L=>{D(L)}}),M(performance.now(),!0),{update:M,target:()=>x,dispose(){w=!0,y.dispose(),v.dispose()}}}var jl="Not determinable from this image",Ku={AMPHIB:{place:"East pier and hardstand, Yulin Naval Base",observables:[{id:"count",level:"detect",prompt:"Large hulls alongside the east pier",options:["None","One or two","Three or four","Five or more"],truth:{true:2,benign:2,different:2}},{id:"type",level:"identify",prompt:"Hull type, by length and deck layout",options:["Amphibious assault ships","Roll-on/roll-off ferries and a hospital ship","Minelayers and ammunition auxiliaries","Destroyers or frigates"],truth:{true:0,benign:1,different:2}},{id:"activity",level:"classify",prompt:"Activity on the hardstand",options:["Military vehicles staged in rows","Buses and crowds on foot","Cylindrical objects on rail cradles being craned aboard","Hardstand empty"],truth:{true:0,benign:1,different:2}}],keys:[["Amphibious assault ship","230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate."],["Roll-on/roll-off ferry","170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft."],["Hospital ship","About 180 m. White hull, red crosses on the deck and sides."],["Minelayer","100 to 130 m. Grey. Mine rails running to the stern, a crane amidships."],["Ammunition auxiliary","110 to 130 m. Grey. Cargo kingposts and a clear working deck."]]},SORTIE:{place:"East pier, basin and harbour mouth, Yulin Naval Base",observables:[{id:"pier",level:"detect",prompt:"Large hulls alongside the east pier",options:["None: the pier is empty","One or two","Three or four"],truth:{true:0,benign:0,different:2}},{id:"where",level:"identify",prompt:"Where the large ships are",options:["At sea south of the harbour mouth, in column","On moorings inside the breakwater","Still alongside the pier"],truth:{true:0,benign:1,different:2}},{id:"sea",level:"identify",prompt:"Vessels under way outside the harbour mouth",options:["Four large ships, long wakes, heading south","None","A column of eight small fast craft"],truth:{true:0,benign:1,different:2}}],keys:[["Large ship under way","200 m and more. A long white wake; the bow wave shows the heading."],["Ship on a storm mooring","No wake. Lies to a buoy inside the breakwater, often with awnings rigged."],["Fast attack craft","About 43 m. A short hull with a wake several times its own length at speed."]]},SUBS:{place:"Ballistic-missile submarine piers, Yulin submarine base",observables:[{id:"berths",level:"detect",prompt:"Occupied berths at the four ballistic-missile submarine piers",options:["Two of four","Three of four","All four","None"],truth:{true:0,benign:0,different:2}},{id:"docks",level:"classify",prompt:"The dry docks on the north side",options:["Empty, gates open","Two hulls in dock, staging rigged, gates shut"],truth:{true:0,benign:1,different:0}},{id:"attack",level:"classify",prompt:"The attack-submarine piers to the south-west",options:["Three hulls alongside","Empty; a tender is leaving its berth"],truth:{true:0,benign:0,different:1}}],keys:[["Ballistic-missile submarine","About 135 m. A raised missile deck aft of the sail, with two rows of hatches."],["Nuclear attack submarine","About 110 m. Slender, no raised deck."],["Hull in dry dock","The dock floor is dry and grey, the gate is shut and staging surrounds the hull."]]},RADARS:{place:"North spit, Fiery Cross Reef",observables:[{id:"pads",level:"detect",prompt:"New construction on the north spit",options:["No new construction","Two new cleared pads with structures","Four or more new pads"],truth:{true:1,benign:1,different:1}},{id:"revet",level:"classify",prompt:"The pads",options:["Revetted: earth berms on three sides","Open, no revetment"],truth:{true:0,benign:1,different:0}},{id:"what",level:"target",prompt:"What stands on the pads",options:["Shelters carrying rotating flat-array antennas, with cable trenches","A radome on a mast, and a plant with storage tanks","Wheeled transporter-launchers with canisters elevated"],truth:{true:0,benign:1,different:2}}],keys:[["Air-search radar","A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut."],["Weather radar","A single white radome of about 6 m on a mast or small building. No revetment."],["Desalination plant","A long low building with a row of cylindrical storage tanks."],["Anti-ship missile launcher","A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by."]]},FIGHTERS:{place:"Airfield apron, Fiery Cross Reef",observables:[{id:"count",level:"detect",prompt:"Aircraft-sized objects on the apron",options:["None","One to four","Five to eight","More than eight"],truth:{true:2,benign:2,different:2}},{id:"type",level:"classify",prompt:"What the objects are",options:["Swept-wing fighters","Decoys: no undercarriage shadow, some collapsed","Large straight-wing uncrewed aircraft"],truth:{true:0,benign:1,different:2}},{id:"support",level:"classify",prompt:"Ground support on the apron",options:["Fuel bowsers and weapons trolleys alongside","None","Control vans with satellite dishes"],truth:{true:0,benign:1,different:2}}],keys:[["Fighter","About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage."],["Inflatable decoy","The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind."],["Strike drone","About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail."]]},COMBATANTS:{place:"Mid-strait, Bashi Channel",observables:[{id:"count",level:"detect",prompt:"Vessels in company, southbound",options:["None","Two","Three or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Two warships of 130 to 160 m","A ship of about 140 m with a small vessel of under 50 m","An auxiliary leading a low, narrow hull of about 75 m"],truth:{true:0,benign:1,different:2}},{id:"class",level:"classify",prompt:"Identifying features",options:["Gun forward, missile cells, mast, flight deck aft: destroyers","Large stern sheave and cable tanks: a cable ship, with a tug","Cranes and a surfaced submarine with a sail: a tender and a submarine"],truth:{true:0,benign:1,different:2}}],keys:[["Destroyer","About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft."],["Cable-laying ship","About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward."],["Tug","Under 40 m, broad for its length."],["Submarine tender","About 150 m. Grey auxiliary with heavy cranes amidships."],["Diesel submarine, surfaced","About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake."]]},BARRIER:{place:"Northern entrance, Bashi Channel",observables:[{id:"line",level:"detect",prompt:"A line of objects on the water",options:["A line of small objects with two vessels at one end","No line: two small craft working back and forth"],truth:{true:0,benign:0,different:1}},{id:"what",level:"classify",prompt:"What the objects are",options:["Rectangular pontoons, linked end to end","Circular pens, in a string under tow","No floating objects; spheres on the craft's stern racks"],truth:{true:0,benign:1,different:2}},{id:"across",level:"classify",prompt:"How it lies",options:["Across the entrance, anchored at the shore","Along the channel, moving with its tow","Nothing lies across the entrance"],truth:{true:0,benign:1,different:2}}],keys:[["Barrier pontoon","A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore."],["Aquaculture pen","A ring of about 28 m. Towed in a string by small tenders; each leaves a wake."],["Minelaying craft","About 18 m. A rack of spheres at the stern; a slow, regular track across the channel."]]},MILITIA:{place:"Lee of the bank, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Small vessels on the lee side of the bank",options:["Fewer than ten","About twenty","About forty","More than sixty"],truth:{true:2,benign:2,different:2}},{id:"pattern",level:"identify",prompt:"How they lie",options:["Rafted hull to hull in three tight clusters","Anchored singly, scattered"],truth:{true:0,benign:1,different:0}},{id:"what",level:"classify",prompt:"What they are",options:["Steel trawlers of one type, no nets, some with covered deck cargo","Mixed fishing boats with nets and floats on deck","Trawlers rafted round grey craft with canister launchers"],truth:{true:0,benign:1,different:2}}],keys:[["Militia trawler","About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters."],["Fishing boat","20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck."],["Missile boat","About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft."]]},SAG:{place:"East of Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels in the group",options:["One or two","Four","Six or more"],truth:{true:1,benign:1,different:1}},{id:"move",level:"identify",prompt:"What they are doing",options:["Under way in a loose formation, wakes","Drifting, no wakes, headings random","Stopped in pairs with small craft alongside"],truth:{true:0,benign:1,different:2}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["One warship of about 180 m and three of about 130 m","Four merchant ships of 190 to 225 m with deck cranes","Replenishment ships and tankers of about 180 m"],truth:{true:0,benign:1,different:2}}],keys:[["Cruiser","About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft."],["Frigate","About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft."],["Bulk carrier","190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft."],["Replenishment ship","About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft."],["Tanker","About 180 m. A deck of pipework along the centreline, the bridge aft."]]},DREDGE:{place:"Lagoon entrance, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels inside the lagoon entrance",options:["None","Three","Six or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers","A crane barge and two ships of 60 to 90 m","A heavy-lift ship of about 170 m and two barges"],truth:{true:0,benign:1,different:2}},{id:"works",level:"identify",prompt:"Works on the reef",options:["Floating pipelines onto the reef flat, fresh sand fill and a sediment plume","None: a vessel aground on the reef edge","A steel platform with a mast, set on piles"],truth:{true:0,benign:1,different:2}}],keys:[["Cutter-suction dredger","110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern."],["Crane barge","About 80 m by 28 m. A flat barge with one large crane."],["Survey ship","60 to 90 m. White, an A-frame aft."],["Heavy-lift ship","About 170 m, beam 40 m. A long open flat deck, bridge right forward."]]}},px={none:0,detect:1,identify:2,classify:3,target:4};function Qu(n,e){return Ku[n.key].observables.map(i=>{let s=!e.deceived&&px[e.level]>=px[i.level];return{id:i.id,prompt:i.prompt,determinable:s,answer:s?i.options[i.truth[n.variant]]:jl}})}function Qh(n,e,t){let i=Qu(n,e),s=new Map((t?.answers||[]).map(a=>[a.id,a.answer])),r=i.map(a=>{let o=s.get(a.id)??null,l=o===a.answer?1:a.determinable&&o===jl?.5:0;return{...a,given:o,credit:l}});return{rows:r,rate:r.length?r.reduce((a,o)=>a+o.credit,0)/r.length:0}}var as=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,an=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function ux(n,{world:e,game:t,shot:i,url:s,clock:r,readOnly:a=!1,compare:o=[],loadImage:l,onClose:c,onSaved:d,onReport:h,onPlayback:f}){let p=t.sim.pirs.find(ee=>ee.id===i.pir),m=Ku[p.key],v=Ms(e,i.asset),x=document.activeElement,u=document.createElement("section");u.className="wf-exploit",u.setAttribute("role","dialog"),u.setAttribute("aria-modal","true"),u.setAttribute("aria-label","Image exploitation");let g=Gt(i.mode),y=[[i.mode,$s[i.mode]],["GSD",i.gsd.toFixed(2)+" m \xB7 "+On[fi(i.gsd)]],["NIIRS",gh(i.gsd).toFixed(1)],["Elevation",Math.round(i.elevation)+"\xB0"],["Azimuth",String(Math.round(i.azimuth)).padStart(3,"0")+"\xB0"],["Slant",Math.round(i.slantKm)+" km"],g?["Cloud","not a factor"]:["Cloud",tn(i.cloud)],g?null:["Sun",Math.round(i.sun)+"\xB0"]].filter(Boolean),w=new Map((i.finding?.answers||[]).map(ee=>[ee.id,ee.answer]));u.innerHTML=`
    <header class="ex-top">
      ${r?`<div class="ex-watch" role="group" aria-label="Watch playback"><div><b></b><time></time></div>
        <button type="button" data-slower title="Slower playback" aria-label="Slower playback">${as("M11 6l-8 6 8 6zM21 6l-8 6 8 6z")}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster title="Faster playback" aria-label="Faster playback">${as("M3 6l8 6-8 6zM13 6l8 6-8 6z")}</button></div>`:""}
      <div class="ex-meta"><strong>${an(i.id)} \xB7 ${an(p.id)} \xB7 ${an(p.title)}</strong>
        <span>${an(v?.name||i.asset)} \xB7 ${an((v?.roster?.type||v?.type||"").split(" (")[0])} \xB7 collected ${Ee(i.t)}</span></div>
      <button type="button" data-save title="Save this image chip as a PNG">${as("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save chip</span></button>
      <button type="button" data-close title="Close (Esc)" aria-label="Close exploitation">${as("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="ex-work">
      <div class="ex-view"><div class="ex-stage"><img alt="Collected image of the target" draggable="false"><svg class="ex-overlay" aria-hidden="true"></svg></div>
        <div class="ex-banner">${an(e.meta.classification)} \xB7 COMPUTER-GENERATED</div>
        <div class="ex-status" role="status"></div></div>
      <div class="ex-tools" role="group" aria-label="Image tools">
        <div class="ex-zoom"><button type="button" data-out title="Zoom out (\u2212)" aria-label="Zoom out">${as("M5 12h14")}</button><output></output>
          <button type="button" data-in title="Zoom in (+)" aria-label="Zoom in">${as("M5 12h14M12 5v14")}</button>
          <button type="button" data-fit title="Fit (0)">${as("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button></div>
        <button type="button" data-measure aria-pressed="false" title="Measure a length on the ground (M)">${as("M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2")} Measure</button>
        <button type="button" data-clear hidden title="Clear measurements">Clear</button>
        ${o.length?`<select data-compare aria-label="Compare with another image"><option value="">Compare with\u2026</option>${o.map(ee=>`<option value="${an(ee.id)}">${an(ee.id)} \xB7 ${an(Ms(e,ee.asset)?.name||ee.asset)} \xB7 ${an(ee.mode)} \xB7 ${Ee(ee.t)}</option>`).join("")}</select>`:""}
        <label>Exposure <span data-ev></span><input type="range" data-exposure min="-2" max="2" step=".1" value="0" aria-label="Exposure"></label>
        <label>Contrast <span data-co></span><input type="range" data-contrast min="-80" max="120" value="0" aria-label="Contrast"></label>
        <button type="button" data-neutral title="Reset exposure and contrast">${as("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
      </div>
    </div>
    <aside class="ex-panel">
      <span class="ex-step">First-phase exploitation</span>
      <h2>${an(p.question)}</h2>
      <p class="ex-place">${an(m.place)} \xB7 requirement asks you to <b>${an(p.level)}</b> \xB7 needs ${an(On[p.min_res])} imagery</p>
      <dl class="ex-facts">${y.map(([ee,re])=>`<div><dt>${an(ee)}</dt><dd>${an(re)}</dd></div>`).join("")}</dl>
      <form class="ex-sheet">
        ${m.observables.map((ee,re)=>`<fieldset data-observable="${an(ee.id)}"><legend><b>${re+1}</b> ${an(ee.prompt)}</legend>
          ${[...ee.options,jl].map(N=>`<label><input type="radio" name="o-${an(ee.id)}" value="${an(N)}" ${w.get(ee.id)===N?"checked":""} ${a?"disabled":""}><span>${an(N)}</span></label>`).join("")}
        </fieldset>`).join("")}
        <label class="ex-note">Analyst note on this image<textarea rows="3" maxlength="600" placeholder="What else the image shows; what it does not." ${a?"disabled":""}>${an(i.finding?.note||"")}</textarea></label>
      </form>
      <details class="ex-keys"><summary>Recognition keys</summary>${m.keys.map(([ee,re])=>`<p><b>${an(ee)}</b> ${an(re)}</p>`).join("")}
        <p class="ex-rule">Measure a hull before you name it. Imaging radar shows size, outline and layout, never colour or markings.</p></details>
      <div class="ex-actions"><p role="status"></p>
        <button type="button" data-record ${a?"disabled":""}>Record findings</button>
        <button type="button" data-report class="wf-primary" ${a?"disabled":""}>Record and open the report ${as("M3 12h18m-6-6 6 6-6 6")}</button></div>
    </aside>`,n.append(u);let _=ee=>u.querySelector(ee),S=_(".ex-view"),A=_(".ex-stage"),I=_("img"),b=_(".ex-overlay"),E=_(".ex-status"),P=1,R=0,M=0,C=0,D=0,L={w:i.crop.width,h:i.crop.height},O=!1,B=!1,U=null,V=[],H=new Map;I.onload=()=>{L={w:I.naturalWidth,h:I.naturalHeight},b.setAttribute("viewBox",`0 0 ${L.w} ${L.h}`),se()},I.src=s,b.setAttribute("viewBox",`0 0 ${L.w} ${L.h}`);function ge(){let ee=Math.max(0,(C*P-S.clientWidth)/2),re=Math.max(0,(D*P-S.clientHeight)/2);R=sn(R,-ee,ee),M=sn(M,-re,re),A.style.width=C+"px",A.style.height=D+"px",A.style.transform=`translate(-50%,-50%) translate(${R}px,${M}px) scale(${P})`,_(".ex-zoom output").value=P.toFixed(1)+"\xD7",_("[data-out]").disabled=P<=1,_("[data-in]").disabled=P>=12,Z()}function se(){let ee=Math.min(S.clientWidth/L.w,S.clientHeight/L.h);ee&&(C=L.w*ee,D=L.h*ee,ge())}function pe(ee,re=0,N=0,k=0,q=0){let oe=sn(P*ee,1,12);R=re+(R-re)*oe/P+k,M=N+(M-N)*oe/P+q,P=oe,ge()}function Ce(ee){let re=A.getBoundingClientRect();return{u:sn((ee.clientX-re.left)/re.width,0,1),v:sn((ee.clientY-re.top)/re.height,0,1)}}let J=(ee,re)=>{let N=Xu(i,ee.u,ee.v),k=Xu(i,re.u,re.v);return Math.hypot(N.x-k.x,N.z-k.z)};function Z(){let ee=U?[...V,U]:V,re=L.w/(C*P||1);b.innerHTML=ee.map(N=>{let k=N.a.u*L.w,q=N.a.v*L.h,oe=N.b.u*L.w,_e=N.b.v*L.h,de=J(N.a,N.b),Ge=de>=1e3?(de/1e3).toFixed(2)+" km":de>=20?Math.round(de)+" m":de.toFixed(1)+" m";return`<g><line x1="${k}" y1="${q}" x2="${oe}" y2="${_e}" stroke="#000" stroke-width="${4*re}" opacity=".55"/>
        <line x1="${k}" y1="${q}" x2="${oe}" y2="${_e}" stroke="#ffe27a" stroke-width="${1.6*re}"/>
        <circle cx="${k}" cy="${q}" r="${3.5*re}" fill="#ffe27a"/><circle cx="${oe}" cy="${_e}" r="${3.5*re}" fill="#ffe27a"/>
        <text x="${(k+oe)/2}" y="${(q+_e)/2-9*re}" font-size="${14*re}" font-weight="600" text-anchor="middle" fill="#ffe27a" stroke="#000" stroke-opacity=".75" stroke-width="${2.4*re}" stroke-linejoin="round" paint-order="stroke"
          font-family="ui-monospace,monospace">${Ge}</text></g>`}).join(""),_("[data-clear]").hidden=!V.length}function X(ee){B=ee,_("[data-measure]").setAttribute("aria-pressed",String(ee)),S.classList.toggle("measuring",ee),E.textContent=ee?g||i.orbital?"Drag along a feature to measure it on the ground.":"Drag along a feature. An oblique view measures on the water or ground plane; heights stretch it.":""}S.addEventListener("wheel",ee=>{ee.preventDefault();let re=S.getBoundingClientRect(),N=ee.deltaY*(ee.deltaMode===1?16:ee.deltaMode===2?re.height:1);pe(Math.exp(-sn(N,-160,160)*.0042),ee.clientX-re.left-re.width/2,ee.clientY-re.top-re.height/2)},{passive:!1}),S.onpointerdown=ee=>{if(!(ee.button||H.size>=2)&&(S.setPointerCapture(ee.pointerId),H.set(ee.pointerId,ee),B&&H.size===1)){let re=Ce(ee);U={a:re,b:re}}},S.onpointermove=ee=>{if(!H.has(ee.pointerId))return;if(U&&H.size===1){U.b=Ce(ee),H.set(ee.pointerId,ee),Z();return}let re=()=>{let[Oe,Ye=Oe]=H.values();return[(Oe.clientX+Ye.clientX)/2,(Oe.clientY+Ye.clientY)/2,Math.max(1,Math.hypot(Oe.clientX-Ye.clientX,Oe.clientY-Ye.clientY))]},[N,k,q]=re();H.set(ee.pointerId,ee);let[oe,_e,de]=re(),Ge=S.getBoundingClientRect();pe(de/q,N-Ge.left-Ge.width/2,k-Ge.top-Ge.height/2,oe-N,_e-k)},S.onpointerup=S.onpointercancel=S.onlostpointercapture=ee=>{U&&H.has(ee.pointerId)&&(Math.hypot(U.a.u-U.b.u,U.a.v-U.b.v)>.004&&(V.push(U),V.length>8&&V.shift()),U=null,Z()),H.delete(ee.pointerId)},_("[data-in]").onclick=()=>pe(1.5),_("[data-out]").onclick=()=>pe(1/1.5),_("[data-fit]").onclick=()=>{P=1,R=M=0,ge()},_("[data-measure]").onclick=()=>X(!B),_("[data-clear]").onclick=()=>{V.length=0,Z()};let ue=_("[data-exposure]"),fe=_("[data-contrast]");function Re(){let ee=ue.valueAsNumber,re=fe.valueAsNumber;I.style.filter=ee||re?`brightness(${2**ee}) contrast(${1+re/100})`:"none",_("[data-ev]").textContent=(ee>0?"+":"")+ee.toFixed(1)+" EV",_("[data-co]").textContent=(re>0?"+":"")+re+"%",_("[data-neutral]").disabled=!ee&&!re}ue.oninput=fe.oninput=Re,_("[data-neutral]").onclick=()=>{ue.value=fe.value="0",Re()},Re();let ye=_("[data-compare]");ye&&(ye.onchange=async()=>{let ee=ye.value&&await l(ye.value);O||(I.src=ee?.url||s,V.length=0,U=null,Z(),S.classList.toggle("comparing",!!ee),E.textContent=ee?"Showing the comparison image. Measurements and the worksheet apply to "+i.id+" only.":"",ee&&X(!1),_("[data-measure]").disabled=!!ee)}),_("[data-save]").onclick=()=>{let ee=document.createElement("canvas"),re=46;ee.width=L.w,ee.height=L.h+re;let N=ee.getContext("2d");N.fillStyle="#05101a",N.fillRect(0,0,ee.width,ee.height),N.filter=I.style.filter||"none",N.drawImage(I,0,0,L.w,L.h),N.filter="none",N.fillStyle="#dfe9ee",N.font="600 16px ui-monospace,monospace",N.fillText(`${e.meta.classification} \xB7 COMPUTER-GENERATED`,14,L.h+19),N.fillStyle="#9fb4c0",N.font="14px ui-monospace,monospace",N.fillText(`${i.id} \xB7 ${p.id} ${p.title} \xB7 ${v?.name||i.asset} ${i.mode} \xB7 ${Ee(i.t)} \xB7 GSD ${i.gsd.toFixed(2)} m \xB7 EL ${Math.round(i.elevation)}\xB0`,14,L.h+38),ee.toBlob(k=>{if(!k)return;let q=document.createElement("a");q.href=URL.createObjectURL(k),q.download=`Watchfloor-${i.id}-${p.id}.png`,q.click(),setTimeout(()=>URL.revokeObjectURL(q.href),4e3)})};let Te=_(".ex-actions p");function Q(){let ee=m.observables.map(N=>({id:N.id,prompt:N.prompt,answer:u.querySelector(`input[name="o-${N.id}"]:checked`)?.value||null}));return ee.filter(N=>!N.answer).length?(Te.textContent=`Answer every line. Where the image cannot show it, say so: \u201C${jl}\u201D.`,null):{answers:ee,note:_("textarea").value.trim(),t:r?.t??i.t,measured:V.length}}function xe(ee){let re=Q();re&&(d?.(re),Te.textContent="Findings recorded with "+i.id+".",ee?.())}_("[data-record]").onclick=()=>xe(),_("[data-report]").onclick=()=>xe(()=>{De(),h?.()});function ve(){if(!r||O)return;let{playing:ee,rate:re,t:N}=r;_(".ex-watch b").textContent=(ee?re<0?"Replay":"Live":"Paused")+" \xB7 "+Math.abs(re)+"\xD7",_(".ex-watch time").textContent=gr(N)+"Z";let k=_("[data-playback]"),q=ee?"Pause (P)":"Play (P)";k.title!==q&&(k.title=q,k.setAttribute("aria-label",q),k.innerHTML=as(ee?"M8 5v14M16 5v14":"M7 4l12 8-12 8z"))}if(r){let ee=re=>{uh(r,re),ve(),f?.()};_("[data-playback]").onclick=()=>ee("toggle"),_("[data-slower]").onclick=()=>ee("slower"),_("[data-faster]").onclick=()=>ee("faster"),ve()}function De(){O||(O=!0,Ue.disconnect(),window.removeEventListener("keydown",qe,!0),u.remove(),x?.focus?.({preventScroll:!0}))}function z(){O||(De(),c?.())}function qe(ee){if(ee.altKey||ee.metaKey||ee.ctrlKey||(ee.stopPropagation(),/^(TEXTAREA|SELECT)$/.test(ee.target.tagName)&&ee.key!=="Escape")||ee.target.type==="radio"&&ee.key.startsWith("Arrow")||ee.target.type==="range"&&ee.key.startsWith("Arrow"))return;let re={Escape:z,"+":()=>pe(1.5),"=":()=>pe(1.5),"-":()=>pe(1/1.5),0:_("[data-fit]").onclick,m:()=>X(!B),p:()=>r&&_("[data-playback]").onclick(),ArrowLeft:()=>pe(1,0,0,60,0),ArrowRight:()=>pe(1,0,0,-60,0),ArrowUp:()=>pe(1,0,0,0,60),ArrowDown:()=>pe(1,0,0,0,-60)},N=re[ee.key]||re[ee.key.toLowerCase()];N&&(ee.preventDefault(),N())}let Ue=new ResizeObserver(se);return Ue.observe(S),se(),_("[data-close]").onclick=z,window.addEventListener("keydown",qe,!0),_("[data-in]").focus({preventScroll:!0}),Object.assign(De,{updateTime:ve})}var tf={POSSIBLE:{icd:"low confidence",means:"consistent with what the imagery shows, but not established"},PROBABLE:{icd:"moderate confidence",means:"the weight of the imagery supports it; some doubt remains"},CONFIRMED:{icd:"high confidence",means:"identified on imagery good enough to be sure"}},ma={CONFIRMED:{label:"Confirmed",summary:"The activity the requirement asks about is present."},CONSISTENT:{label:"Consistent, not identified",summary:"Activity consistent with the requirement is present, but what it is has not been identified."},NEGATIVE:{label:"Not a threat",summary:"Negative: the activity the requirement asks about is not present. What is there is not a threat."},OTHER_THREAT:{label:"A different threat",summary:"The activity the requirement asks about is not present. A different threat activity is."}},nf={DISSEMINATE:{label:"Report",help:"Send the report to the consumer."},QUALIFY:{label:"Report with caveats",help:"Send it, flagged with the limitations in paragraph 5."},WITHHOLD:{label:"Withhold",help:"Close the requirement without an answer. Honest when the imagery supports nothing."},ESCALATE:{label:"Request LTIOV extension",help:"Spend one of two escalations to move the deadline six hours."}},e0={cloud:"Cloud obscured part of the target at time over target",oblique:"Low elevation angle: features are foreshortened and partly masked",radar:"Imaging radar: identifies by size, outline and layout; cannot classify or target",infrared:"Infrared: no colour or markings; small detail is not resolved",coarse:"Resolution is below what the requirement needs",single:"Single source: no second sensor has looked at the target",ccd:"Camouflage, concealment and deception is assessed over the target",age:"Imagery is more than six hours old; the situation may have changed",degraded:"Sensor degraded by dazzle or jamming during the collection",pending:"Further imagery is ordered and not yet delivered"},mx=["FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the imagery interpretation report (IIR), carrying the IPIR and the SUPIR","ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from assumptions and judgments","ICD 206, Sourcing Requirements for Disseminated Analytic Products"];function gx(n,e,t,i=0){let s=new Set;for(let a of e)!Gt(a.mode)&&(a.cloud>.25||(a.visible??1)<.85)&&s.add("cloud"),a.elevation<25&&s.add("oblique"),Gt(a.mode)&&s.add("radar"),a.mode==="IR"&&s.add("infrared"),((a.fx?.dazzle||0)>.15||(a.fx?.jam||0)>.15)&&s.add("degraded"),a.fx?.ccd&&s.add("ccd"),t-a.t>6*3600&&s.add("age");let r={identify:1,classify:2,target:3}[n.level];return e.length&&!e.some(a=>!Gt(a.mode)&&["low","medium","high","very_high"].indexOf(fi(a.gsd))>=r)&&s.add("coarse"),new Set(e.map(a=>a.asset)).size===1&&s.add("single"),i&&s.add("pending"),s}function t0(n,e,t){let i=n.deadline-e<=t.meta.period_seconds;return i&&n.priority===1?"IMMEDIATE":i||n.priority===1?"PRIORITY":"ROUTINE"}function S5(n,e){let t=(i,s,r,a)=>{let o=Math.floor(Math.abs(i)),l=Math.round((Math.abs(i)-o)*60);return l===60&&(o++,l=0),String(o).padStart(a,"0")+String(l).padStart(2,"0")+(i>=0?s:r)};return t(n,"N","S",2)+" "+t(e,"E","W",3)}function sf(n){return n<=1?["IPIR","INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"]:["SUPIR","SUPPLEMENTAL INTERPRETATION REPORT"]}function n0(n,e,t){let i=Ms(n,e.asset),s=Math.max(0,t-e.t),r=Math.floor(s/3600);return`${e.id} // ${i?.name||e.asset} (${(i?.roster?.type||i?.type||"").split(" (")[0]}) // ${$s[e.mode].toLowerCase()} // collected ${Ee(e.t)}${r?", "+r+" h old":""} // GSD ${e.gsd.toFixed(2)} m (${On[fi(e.gsd)]}), elevation ${Math.round(e.elevation)}\xB0${Gt(e.mode)?"":", cloud "+Math.round(e.cloud*100)+"%"}`}function i0(n){let e=n.finding;return e?((e.answers||[]).map(i=>`${i.prompt}: ${i.answer}`).join(". ")+(e.note?". "+e.note:"")).trim()||"Nothing recorded.":"Not yet exploited."}function ef(n,e,t,i){let s=Yn(e.sim,t.pir,i),r=n.sectors[s.sector],a=t.version??As(e,i,s.id).filter(u=>u.action!=="ESCALATE"&&u.action!=="WITHHOLD").length+1,[,o]=sf(a),l=[n.meta.classification,t0(s,i,n),"DTG: "+Ee(i),"FM: FORWARD GEOINT CELL, LUZON","TO: INDOPACOM JIOC // J2"],c=`REF: ${s.id}. ${s.question} (LTIOV ${Ee(s.deadline)})`,d=`${r.name.toUpperCase()} ${S5(s.lat,s.lon)}`,h=(t.comment||"").trim()||"(not yet written)";if(t.action==="WITHHOLD")return[l[0],"NO REPORT SENT",c,`1. ${s.id} is closed without an answer to the consumer.`,`2. ANALYST'S RECORD. ${h}`].join(`
`);if(t.action==="ESCALATE")return[...l,`SUBJ: REQUEST TO EXTEND LTIOV // ${s.id} // ${d}`,c,"1. REQUEST. Extend the latest time information is of value by one reporting period (six hours).",`2. JUSTIFICATION. ${h}`,"3. COLLECTION. Collection against this requirement continues through the extension."].join(`
`);let f=e.log.shots.filter(u=>(t.cites||[]).includes(u.id)),p=tf[t.certainty],m=n.comms.channels[t.channel],v=[...(t.limits||[]).map(u=>e0[u]),(t.limitsText||"").trim()].filter(Boolean),x=[...l,"VIA: "+(m?.name||"(channel not chosen)"),`SUBJ: ${o} ${String(a).padStart(3,"0")} // ${s.id} // ${d}`,c];return x.push("1. SUMMARY. "+(p?t.certainty+". ":"(certainty not chosen) ")+(ma[t.reading]?.summary||"(interpretation not chosen)")+(t.action==="QUALIFY"?" Reported with the limitations in paragraph 5.":"")),x.push("2. IMAGERY AND SOURCES."),x.push(...f.length?f.map((u,g)=>`   ${String.fromCharCode(65+g)}. ${n0(n,u,i)}`):["   NONE CITED. This report rests on no source."]),x.push("3. OBSERVATION (what the imagery shows)."),x.push(...f.length?f.map((u,g)=>`   ${String.fromCharCode(65+g)}. ${i0(u)}`):["   Nothing observed."]),x.push("4. ANALYST COMMENT (judgment, not observation). "+(p?`Assessed with ${p.icd}. `:"")+h),x.push("5. LIMITATIONS AND GAPS. "+(v.length?v.join(". ")+".":"None stated.")),x.push("6. STATUS. "+(a<=1?"Initial report on this requirement.":`Supplements and supersedes report ${String(a-1).padStart(3,"0")} on this requirement.`)),x.join(`
`)}function s0(n,e,t,i){let s=Yn(e.sim,t.pir,i),r=[];if(!nf[t.action])return["Choose what to do with this requirement."];if((t.comment||"").trim()||r.push("Write the analyst comment: your reasoning, in your own words."),t.action==="ESCALATE"){let o=Vl(n,e,s.id,i);return o.ok||r.push(o.why),r}if(t.action==="WITHHOLD")return r;let a=e.log.shots.filter(o=>(t.cites||[]).includes(o.id));return a.length||r.push("Cite the imagery this report rests on."),a.some(o=>!Ri(o,i))&&r.push("A cited image has not been delivered yet."),a.some(o=>!o.finding)&&r.push("Exploit every cited image first: record what it shows."),ma[t.reading]||r.push("State what the imagery shows about the question."),tf[t.certainty]||r.push("State your certainty: possible, probable or confirmed."),n.comms.channels[t.channel]||r.push("Choose a dissemination channel."),t.action==="QUALIFY"&&!(t.limits||[]).length&&!(t.limitsText||"").trim()&&r.push("A report with caveats must state them."),r}function xx(n,e,t,i){let s=s0(n,e,t,i);if(s.length)return{ok:!1,problems:s};let r=Yn(e.sim,t.pir,i);if(t.action==="ESCALATE"){let d=ef(n,e,t,i);return e.escalate(r.id,i),{ok:!0,report:e.fileReport({id:e.nextId("RPT"),pir:r.id,t:i,action:"ESCALATE",comment:t.comment.trim(),text:d,delivery:{status:"delivered",at:i}}),deadline:Yn(e.sim,r.id,i).deadline}}let o=As(e,i,r.id).filter(d=>d.action==="DISSEMINATE"||d.action==="QUALIFY").length+1,[l]=sf(o),c={id:e.nextId("RPT"),pir:r.id,t:i,action:t.action,version:o,type:l,comment:t.comment.trim(),deadline:r.deadline};if(t.action==="WITHHOLD")Object.assign(c,{delivery:{status:"withheld",at:i}});else{let d=ha(n,e.sim,i).find(f=>f.id===t.channel),h=i+d.delay;Object.assign(c,{reading:t.reading,certainty:t.certainty,cites:[...t.cites],limits:[...t.limits||[]],limitsText:(t.limitsText||"").trim(),channel:t.channel,delivery:d.up?{status:"delivered",at:h,onTime:h<=r.deadline}:{status:"failed_channel_down",at:null,onTime:!1,cause:d.cause}})}return c.text=ef(n,e,{...t,version:o},i),{ok:!0,report:e.fileReport(c)}}var Ft=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),rf=new WeakMap;function E5(n,e){rf.has(n)||rf.set(n,new Map);let t=rf.get(n);return t.has(e)||t.set(e,{pir:e,action:"",reading:"",certainty:"",cites:[],limits:[],limitsText:"",comment:"",channel:""}),t.get(e)}function vx(n,{world:e,game:t,pirId:i,clock:s,isReplay:r,onFiled:a,onOpenShot:o,onClose:l,cite:c}){let d=E5(t,i);c&&!d.cites.includes(c)&&d.cites.push(c),n.classList.add("wf-desk");function h(){let f=s.t,p=r(),m=ss(e,t,i,f),v=m.pir,x=As(t,f,i),u=x.filter(C=>C.action==="DISSEMINATE"||C.action==="QUALIFY"),[g,y]=sf(u.length+1),w=m.held,_=ha(e,t.sim,f),S=Vl(e,t,i,f);d.cites=d.cites.filter(C=>w.some(D=>D.id===C));let A=d.action==="DISSEMINATE"||d.action==="QUALIFY",I=f>=v.deadline;n.innerHTML=`
      <div class="desk-head"><b>${g}</b><span>${Ft(y.toLowerCase())}</span><span>${Ft(v.id)} \xB7 ${Ft(v.sector_name)}</span>
        <span>precedence <b>${t0(v,f,e)}</b></span><span class="${I?"late":""}">LTIOV ${Ee(v.deadline)}${I?" \xB7 passed":""}</span></div>
      <p class="desk-question">${Ft(v.question)} <small>Asks you to ${Ft(v.level)}: needs ${Ft(On[v.min_res])} imagery, ${Ft(e.meta.res_tiers[v.min_res]||"")}.</small></p>
      ${p?'<p class="wf-notice">You are in replay. Return to the latest time to file a report.</p>':""}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(nf).map(([C,D])=>`<label title="${Ft(D.help)}${C==="ESCALATE"&&!S.ok?" "+Ft(S.why):""}"><input type="radio" name="action" value="${C}" ${d.action===C?"checked":""} ${C==="ESCALATE"&&!S.ok?"disabled":""}><span>${Ft(D.label)}</span></label>`).join("")}</div>
          <small>${d.action?Ft(nf[d.action].help):"Report, report with caveats, withhold, or ask for the deadline to move."}${d.action==="ESCALATE"&&S.ok?` ${S.left} of ${e.meta.escalations} escalations left.`:""}</small></fieldset>
        <fieldset ${A?"":"hidden"}><legend>1 \xB7 Imagery and sources</legend>
          ${w.length?`<div class="desk-sources">${w.map(C=>`<label class="${C.finding?"":"raw"}"><input type="checkbox" name="cite" value="${Ft(C.id)}" ${d.cites.includes(C.id)?"checked":""}>
            <img alt="" data-thumb="${Ft(C.id)}"><span><b>${Ft(n0(e,C,f))}</b><small>${C.finding?Ft(i0(C)):"Not yet exploited."}</small></span>
            <button type="button" data-open="${Ft(C.id)}">${C.finding?"Review":"Exploit"}</button></label>`).join("")}</div>`:'<p class="wf-empty">No imagery is held on this requirement.</p>'}
          ${m.pending.length?`<small>${m.pending.length} commercial order${m.pending.length>1?"s":""} not yet delivered (${m.pending.map(C=>Ee(C.availableAt)).join(", ")}).</small>`:""}</fieldset>
        <fieldset ${A?"":"hidden"}><legend>2 \xB7 What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(ma).map(([C,D])=>`<label><input type="radio" name="reading" value="${C}" ${d.reading===C?"checked":""}><span><b>${Ft(D.label)}</b><small>${Ft(D.summary)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${A?"":"hidden"}><legend>3 \xB7 Certainty and limitations</legend><div class="desk-choices">${Object.entries(tf).map(([C,D])=>`<label title="${Ft(D.means)}"><input type="radio" name="certainty" value="${C}" ${d.certainty===C?"checked":""}><span><b>${C[0]+C.slice(1).toLowerCase()}</b><small>${Ft(D.icd)}</small></span></label>`).join("")}</div>
          <div class="desk-limits">${Object.entries(e0).map(([C,D])=>`<label><input type="checkbox" name="limit" value="${C}" ${d.limits.includes(C)?"checked":""}><span>${Ft(D)}</span></label>`).join("")}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${Ft(d.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${A?"":"hidden"}><legend>4 \xB7 Dissemination</legend><div class="desk-choices tall">${_.map(C=>`<label class="${C.up?"":"down"}"><input type="radio" name="channel" value="${C.id}" ${d.channel===C.id?"checked":""}><span><b>${Ft(C.name)}</b>
            <small>${C.up?C.delay?`arrives ${Ee(f+C.delay)}${f+C.delay>v.deadline?", after the LTIOV":""}`:"arrives at once":`DOWN until ${Ee(C.until)}${C.cause?" \xB7 "+Ft(C.cause):""}`} \xB7 ${Ft(C.bearer)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${d.action?"":"hidden"}><legend>${A?"5 \xB7 Analyst comment":"Reason"} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${A?"Why you read it this way, and what would change your mind.":"Why this is the right call."}">${Ft(d.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${x.length?`<details class="desk-filed"><summary>${x.length} filed on this requirement</summary>${x.map(C=>`<article><header><b>${Ft(C.id)} \xB7 ${Ft(C.type||C.action)}</b>
          <span>${Ee(C.t)} \xB7 ${C.action==="WITHHOLD"?"withheld":C.action==="ESCALATE"?"LTIOV extension granted":C.delivery.status==="delivered"?C.delivery.at>f?"in transit, arrives "+Ee(C.delivery.at):"delivered "+Ee(C.delivery.at):"NOT DELIVERED: channel down"}</span></header><pre>${Ft(C.text)}</pre></article>`).join("")}</details>`:""}
        <details class="desk-refs"><summary>What this form follows</summary>${mx.map(C=>`<p>${Ft(C)}</p>`).join("")}</details></div></div>`;let b=n.querySelector("form"),E=n.querySelector(".desk-message"),P=n.querySelector(".desk-problems"),R=n.querySelector("[data-file]");function M(){let C=s.t,D=d.action?s0(e,t,d,C):["Choose what to do with this requirement."];E.textContent=d.action?ef(e,t,d,C):"The message is composed here as you fill in the form.",P.innerHTML=D.map(L=>`<li>${Ft(L)}</li>`).join(""),R.disabled=!!D.length||r(),R.textContent={DISSEMINATE:"File and send",QUALIFY:"File and send with caveats",WITHHOLD:"Record the decision to withhold",ESCALATE:"Send the request"}[d.action]||"File"}b.oninput=C=>{let{name:D,value:L,checked:O,type:B}=C.target;if(B==="checkbox"){let U=D==="cite"?"cites":"limits";d[U]=O?[...new Set([...d[U],L])]:d[U].filter(V=>V!==L)}else D&&(d[D]=L);if(D==="action"){h();return}M()};for(let C of n.querySelectorAll("[data-open]"))C.onclick=()=>o(C.dataset.open);for(let C of n.querySelectorAll("[data-thumb]"))Yl(e,C.dataset.thumb).then(D=>{D&&C.isConnected&&(C.src=D)});n.querySelector("[data-cancel]").onclick=l,R.onclick=()=>{let C=xx(e,t,d,s.t);if(!C.ok){M();return}rf.get(t).delete(i),a(C)},M()}return h(),{refresh:h}}var T5=[{key:"accuracy",group:"Analytic tradecraft",name:"Accuracy of judgments",weight:15,standard:"ICD 203, standard 9",measures:"Each report's reading against what its cited imagery supports, and each exploitation worksheet against what its image shows."},{key:"uncertainty",group:"Analytic tradecraft",name:"Expression of uncertainty",weight:15,standard:"ICD 203, standard 2",measures:"Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery."},{key:"sourcing",group:"Analytic tradecraft",name:"Sourcing",weight:10,standard:"ICD 206",measures:"Every cited image bears on the question, and the best image held was cited."},{key:"distinction",group:"Analytic tradecraft",name:"Evidence distinguished from assumption",weight:10,standard:"ICD 203, standard 3",measures:"The limitations stated are the ones that apply to the cited imagery, no more and no fewer."},{key:"timeliness",group:"Analytic tradecraft",name:"Timeliness and relevance",weight:10,standard:"ICD 203",measures:"A report delivered to the consumer before the latest time the information is of value."},{key:"satisfaction",group:"Collection management",name:"Requirements satisfied by collection",weight:15,standard:"JP 2-01",measures:"Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline."},{key:"matching",group:"Collection management",name:"Asset matched to requirement",weight:10,standard:"ATP 2-01",measures:"Share of exposures taken with a sensor, geometry and sky that could show the activity."},{key:"strategy",group:"Collection management",name:"Collection strategy",weight:10,standard:"JP 2-0",measures:"Priority one requirements served first, and answers corroborated by a second source or sensor."},{key:"preservation",group:"Collection management",name:"Preservation of collection capability",weight:5,standard:"JP 2-01",measures:"Aircraft still available at the end of the watch."}],A5={STRONG:["DISSEMINATE","QUALIFY"],MODERATE:["QUALIFY"],WEAK:["QUALIFY","WITHHOLD"],NONE:["WITHHOLD"]},bx=["POSSIBLE","PROBABLE","CONFIRMED"],R5=n=>n.priority===1?2:1;function r0(n,e){let t=e.map(o=>({shot:o,support:vr(n,o)})).filter(o=>o.support.level!=="none");if(!t.length)return{state:"NONE",best:null,level:"none",readings:[],certainty:null,rated:t};let i=t.reduce((o,l)=>Dt(l.support.level)>Dt(o.support.level)?l:o),s=t.filter(o=>Dt(o.support.level)>=Dt("identify")&&!o.support.deceived),r=i.support.certainty;return r==="PROBABLE"&&new Set(s.map(o=>Gt(o.shot.mode)?"radar":o.shot.mode)).size>=2&&(r="CONFIRMED"),{state:s.length?i.support.meets||r==="CONFIRMED"?"STRONG":"MODERATE":"WEAK",best:i,level:i.support.level,readings:s.length?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:r,rated:t,deceived:t.some(o=>o.support.deceived)}}function C5(n,e,t,i,s){let r=e.log.shots.filter(I=>(i.cites||[]).includes(I.id)),a=r0(t,r),o=r0(t,s),l=[];if(i.action==="WITHHOLD"){let I=o.state==="NONE"||o.state==="WEAK";return I?l.push(o.state==="NONE"?"No usable imagery was held: withholding was the honest call.":"Only weak imagery was held: withholding was defensible."):l.push("Avoidable silence: imagery that identified the activity was held and a report was withheld."),{report:i,ev:o,accuracy:I?1:o.state==="MODERATE"?.5:0,uncertainty:I?1:0,sourcing:1,distinction:1,notes:l}}let c=Dt(a.level)>=Dt("identify")&&a.readings.includes(t.reading),d;a.state==="NONE"?(d=0,l.push("The cited imagery shows nothing usable; the report rests on no evidence.")):c?(d=i.reading===t.reading?1:i.reading==="CONSISTENT"?.5:0,d===.5&&l.push("Under-read: the cited imagery identified what was there."),d||l.push("Misread: the cited imagery showed something else.")):(d=i.reading==="CONSISTENT"?1:i.reading===t.reading?.25:0,d===.25&&l.push("Right, but the cited imagery could not show it: a guess the evidence did not support."),d||l.push("The cited imagery could only show activity consistent with the question."));let h=r.filter(I=>I.finding).map(I=>Qh(t,vr(t,I),I.finding).rate),f=h.length?h.reduce((I,b)=>I+b,0)/h.length:0,p=a.certainty?bx.indexOf(a.certainty):-1,m=bx.indexOf(i.certainty),v=p<0?0:m===p?1:m<p?.6:0;m>p&&l.push(`Overstated: reported ${i.certainty} on imagery that supports ${a.certainty||"nothing"}.`),p>=0&&m<p&&l.push(`Understated: the imagery supported ${a.certainty}.`);let x=A5[a.state].includes(i.action)?1:a.state==="STRONG"?.5:0;x||l.push(`${i.action==="DISSEMINATE"?"Reported without caveat":"Reported"} on ${a.state.toLowerCase()} evidence.`);let u=r.length?a.rated.length/r.length:0,g=o.best&&!r.includes(o.best.shot)&&Dt(o.level)>Dt(a.level);g&&l.push(`A sharper image was held and not cited (${o.best.shot.id}).`),u<1&&r.length&&l.push("An image was cited that shows nothing of the activity.");let y=gx(t,r,i.t),w=new Set(i.limits||[]);a.deceived&&!w.has("ccd")&&l.push("Camouflage, concealment and deception was over the target and was not called out.");let _=new Set([...y,...w]),S=[...y].filter(I=>w.has(I)).length,A=_.size?S/_.size:1;return{report:i,ev:a,accuracy:.7*d+.3*f,uncertainty:.5*v+.5*x,sourcing:u*(g?.7:1),distinction:A,notes:l}}function yx(n,e,t){let i=e.sim,s=Ts(i,t),r=[];for(let b of s){let E=t>=b.deadline,P=is(e,t,b.id).filter(O=>Ri(O,t)),R=P.filter(O=>O.availableAt<=b.deadline),M=As(e,t,b.id).filter(O=>O.action!=="ESCALATE"),C=M[0],D=r0(b,R),L={pir:b,closed:E,shots:P,reports:M,latest:C,state:D,weight:R5(b),counted:!!C||E,satisfied:D.state==="STRONG"?1:D.state==="MODERATE"?.5:0};if(C){let O=M.map(U=>C5(n,e,b,U,is(e,U.t,b.id).filter(V=>Ri(V,U.t))));L.review=O[0],L.versions=O;let B=C.action==="WITHHOLD"?C.t<=b.deadline:C.delivery.status==="delivered"&&C.delivery.at<=b.deadline;L.timeliness=B?1:0,L.delivery=C.action==="WITHHOLD"?"Withheld":C.delivery.status!=="delivered"?"Not delivered: channel down":C.delivery.at>b.deadline?"Delivered after the LTIOV":"Delivered on time"}else E&&(L.review={accuracy:0,uncertainty:0,sourcing:0,distinction:0,notes:["No report was filed before the latest time of value."]},L.timeliness=0,L.delivery="No report");r.push(L)}let a=r.filter(b=>b.counted),o=a.reduce((b,E)=>b+E.weight,0)||1,l=b=>a.reduce((E,P)=>E+P.weight*b(P),0)/o,c=is(e,t),d=c.map(b=>{let E=i.pirs.find(P=>P.id===b.pir);return E?vr(E,b):{level:"none"}}),h=c.length?d.reduce((b,E)=>b+(Dt(E.level)>=Dt("identify")?1:E.level==="detect"?.5:0),0)/c.length:0,f=b=>{let E=a.filter(P=>P.pir.priority===b);return E.length?E.reduce((P,R)=>P+R.satisfied,0)/E.length:null},p=f(1),m=f(2),v=p!=null&&m!=null&&m>p+.01,x=a.filter(b=>b.latest&&b.latest.action!=="WITHHOLD"),u=x.length?x.filter(b=>new Set(b.shots.map(E=>E.asset)).size>=2).length/x.length:0,g=n.assets.filter(qt).map(b=>fn(i,b.id,t)),y=g.filter(b=>b.lost).length,w=g.filter(b=>!b.lost&&(b.damaged||b.phase==="repair")).length,_={accuracy:[l(b=>b.review.accuracy),`${a.filter(b=>b.review.accuracy>=.85).length} of ${a.length} requirements read as the imagery supported`],uncertainty:[l(b=>b.review.uncertainty),"Certainty and action against the strength of the cited imagery"],sourcing:[l(b=>b.review.sourcing),"Cited imagery that bears on the question"],distinction:[l(b=>b.review.distinction),"Limitations stated against limitations that applied"],timeliness:[l(b=>b.timeliness),`${a.filter(b=>b.timeliness).length} of ${a.length} answered before the LTIOV`],satisfaction:[l(b=>b.satisfied),`${a.filter(b=>b.satisfied===1).length} of ${a.length} requirements held imagery sharp enough to answer`],matching:[h,c.length?`${d.filter(b=>Dt(b.level)>=Dt("identify")).length} of ${c.length} exposures identified the activity`:"No imagery taken"],strategy:[a.length?.5*(v?0:1)+.5*u:0,(v?"A priority two requirement was served better than priority one. ":"Priority one served first. ")+`${Math.round(u*100)}% of answers had a second source`],preservation:[c.length||y||w?Math.max(0,1-(y+.5*w)/g.length):0,`${y} lost, ${w} mission-killed of ${g.length} aircraft`]},S=T5.map(b=>({...b,rate:_[b.key][0],points:Math.round(_[b.key][0]*b.weight*10)/10,detail:_[b.key][1]})),A=b=>Math.round(S.filter(E=>!b||E.group===b).reduce((E,P)=>E+P.points,0)*10)/10,I=Math.round(A());return{score:I,band:I>=85?"Highly defensible":I>=70?"Defensible":I>=50?"Partly defensible":"Needs work",tradecraft:A("Analytic tradecraft"),collection:A("Collection management"),components:S,requirements:r,pending:s.length-a.length,aircraft:{lost:y,damaged:w,total:g.length}}}function wx(n){return{reading:n.reading,variant:n.variant,truth:n.truth,label:n.truth_label||(n.variant==="true"?"As the requirement feared":""),finding:n.finding,twist:n.variant!=="true"}}var pt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),I5={STRONG:"Strong: identified at the level asked",MODERATE:"Moderate: identified, below the level asked",WEAK:"Weak: detected, not identified",NONE:"None"};function k5(n,e,t){let i=Ts(e.sim,t).map(s=>ss(n,e,s.id,t));return`<section class="ob-standing"><h3>Requirements at ${Ee(t)}</h3><table><thead><tr><th>Requirement</th><th>LTIOV</th><th>Imagery held</th><th>Report</th></tr></thead><tbody>${i.map(s=>`<tr><td><b>${pt(s.pir.id)}</b> P${s.pir.priority} \xB7 ${pt(s.pir.title)}</td><td>${Ee(s.pir.deadline)}</td><td>${s.held.length}${s.pending.length?" (+"+s.pending.length+" on order)":""}</td>
      <td>${pt(s.status)}${s.latest?" \xB7 "+pt(s.latest.id):""}</td></tr>`).join("")}</tbody></table>
    <p class="wf-explainer">The score, the ground truth and Red's decisions are revealed when the watch closes at ${Ee(n.duration)}. The simulation's rating of each image is not shown during play.</p></section>`}function a0(n,e,t){if(!(t>=n.duration))return k5(n,e,t);let s=yx(n,e,t),r=e.sim,a=[...new Set(s.components.map(f=>f.group))],o=`<section class="ob-score"><div class="ob-total"><strong>${s.score}</strong><span>/ 100</span><b>${pt(s.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${s.tradecraft} / 60</b></span><span>Collection management <b>${s.collection} / 40</b></span></div>
    ${a.map(f=>`<table><caption>${pt(f)}</caption><tbody>${s.components.filter(p=>p.group===f).map(p=>`<tr><td><b>${pt(p.name)}</b><small>${pt(p.standard)} \xB7 ${pt(p.measures)}</small></td><td><i style="--rate:${Math.round(p.rate*100)}%"></i></td><td>${p.points} / ${p.weight}</td><td>${pt(p.detail)}</td></tr>`).join("")}</tbody></table>`).join("")}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`,l=s.requirements.map(f=>{let p=wx(f.pir),m=f.latest,v=f.shots.map(g=>{let y=vr(f.pir,g),w=Ms(n,g.asset),_=g.finding?Qh(f.pir,y,g.finding):null;return`<tr><td>${pt(g.id)}</td><td>${pt(w?.name||g.asset)} \xB7 ${pt(g.mode)}</td><td>${Ee(g.t)}</td><td>${g.gsd.toFixed(2)} m \xB7 ${pt(On[fi(g.gsd)])}</td>
        <td><b>${pt(y.level)}</b>${y.why?" \xB7 "+pt(y.why):""}${g.fx?.ccd?" \xB7 CCD":""}${g.fx?.dazzle?" \xB7 dazzled":""}${g.fx?.jam?" \xB7 jammed":""}</td>
        <td>${_?Math.round(_.rate*100)+"% of worksheet":"not exploited"}</td></tr>`}).join(""),u=f.shots.map(g=>vr(f.pir,g)).sort((g,y)=>["none","detect","identify","classify","target"].indexOf(y.level)-["none","detect","identify","classify","target"].indexOf(g.level))[0]?Qu(f.pir,{level:"target",deceived:!1}):[];return`<article class="ob-req ${p.twist?"twist":""}"><header><span class="wf-priority p${f.pir.priority}">P${f.pir.priority}</span><b>${pt(f.pir.id)}</b><span>${pt(f.pir.title)}</span><time>LTIOV ${Ee(f.pir.deadline)}</time></header>
      <h4>${pt(f.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${p.twist?" \xB7 NOT WHAT THE QUESTION ASSUMED":""}</small><p>${pt(p.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${pt(p.finding)}</p>
        <p class="ob-key">${u.map(g=>`<span>${pt(g.prompt)}: <b>${pt(g.answer)}</b></span>`).join("")}</p></div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${m?(m.action==="WITHHOLD"?"Withheld.":`<b>${pt(ma[m.reading]?.label)}</b>, ${pt(m.certainty?.toLowerCase())}. `)+pt(f.delivery)+".":"No report filed."}
        ${m&&m.action!=="WITHHOLD"?m.reading===f.pir.reading?' <i class="ok">Matches the ground truth.</i>':' <i class="miss">The ground truth was: '+pt(ma[f.pir.reading].label)+".</i>":""}</p>
        <p>Imagery held by the deadline: <b>${pt(I5[f.state.state])}</b>.</p>
        ${(f.review?.notes||[]).length?`<ul>${f.review.notes.map(g=>`<li>${pt(g)}</li>`).join("")}</ul>`:""}</div>
      ${v?`<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${v}</tbody></table>`:'<p class="wf-empty">No imagery was collected.</p>'}
    </article>`}).join(""),c=`<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${pt(n.doctrine.commander.role)}. ${pt(n.doctrine.commander.objective)}</p>
    ${r.red.map(f=>`<article><header><b>Period ${f.period+1} \xB7 ${Ee(f.t)}</b><span>${pt(f.estimate.stageName)}</span></header><p>${pt(f.estimate.intent)}</p>
      ${f.estimate.lines.length?`<p class="ob-est">${f.estimate.lines.map(pt).join(" ")}</p>`:""}
      <ul>${f.moves.map(p=>`<li><b>${pt(p.label)}</b> \xB7 ${pt(String(p.target))}<small>${pt(p.rationale)}</small><i>${pt(p.effect)}</i></li>`).join("")||"<li>No move.</li>"}</ul></article>`).join("")}
    <p class="wf-explainer">Red reads only what it could observe: public orbits, its own forces, the aircraft its radars detected, and the channels reports moved on. Doctrine sources: ${n.doctrine.sources.map(pt).join("; ")}.</p></section>`,d=r.events.filter(f=>["aircraft_lost","aircraft_damaged","turned_away"].includes(f.kind)),h=d.length?`<section class="ob-air"><h3>Aircraft</h3><ul>${d.map(f=>`<li><time>${Ee(f.t)}</time> <b>${pt(f.title)}</b> ${pt(f.detail)}${f.risk?`<small>${pt(f.risk.why)}</small>`:""}</li>`).join("")}</ul></section>`:"";return o+`<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${l}</section>`+h+c}function _x(n,e,t){let i=As(e,t).reverse().map(a=>`<article><h4>${pt(a.id)} \xB7 ${pt(a.pir)} \xB7 ${Ee(a.t)}</h4><pre>${pt(a.text)}</pre></article>`).join(""),s=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Watchfloor outbrief \xB7 seed ${n.seed}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor \xB7 Operation CORAL SENTRY \xB7 outbrief</h1>
    <p>${pt(n.meta.classification)} \xB7 seed ${n.seed} \xB7 ${pt(n.meta.load)} load \xB7 weather: ${pt(n.meta.weather_pattern)} \xB7 through ${Ee(t)} \xB7 all imagery computer-generated</p>
    ${a0(n,e,t)}<h3>Reports as filed</h3>${i||"<p>None.</p>"}</html>`,r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"text/html"})),r.download=`Watchfloor-outbrief-seed${n.seed}.html`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),5e3)}var Ln=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Mx=["detect","identify","classify","target"];function Sx(n,e,t){if(Gt(e))return!(e==="ISAR"?n.isar_identifies:n.sar_identifies||n.level==="identify")||hi(t)<hi("medium")?{tone:"grey",text:"Radar: detects; cannot say what it is here"}:n.level==="identify"?{tone:"green",text:"Radar: can identify (probable at best)"}:{tone:"yellow",text:`Radar: identifies only; this asks you to ${n.level}`};let i=Mx[hi(t)],s=e==="IR"?Mx[Math.max(0,hi(t)-(hi(t)>1?1:0))]:i;return Dt(s)>=Dt(n.level)?{tone:"green",text:`${On[t]}: sharp enough to ${n.level}`}:Dt(s)>=Dt("identify")?{tone:"yellow",text:`${On[t]}: can ${s}, not ${n.level}`}:{tone:"red",text:`${On[t]}: too coarse to say what is there`}}function af(n,e,t,i,s=6){return vh(n,t,i,n.duration).slice(0,14).map(r=>{let a=n.satellites.find(d=>d.id===r.sat),o=ns(n,e.sim,a,Math.max(i,r.start)),l=Gt(r.mode)?null:la(oa(n.weather,t.lat,t.lon,r.tca/3600),r.maxElevation,n.weather.cloud_aspect),c=Lu(n,{satOutages:[]},a,t,r).risk;return{pass:r,sat:a,status:o,cloud:l,risk:c,late:r.start>=t.deadline,fit:Sx(t,r.mode,r.tier)}}).slice(0,s)}function o0(n,e,t,i,s){let r=Gi(n,i),a=n.sectors[t.sector],o=n.assets.filter(qt).filter(d=>!s||d.id===s).map(d=>{let h=fn(e.sim,d.id,i),f=$h(n,e.sim,d,t,i),p=h.pir===t.id&&["transit","station","hold"].includes(h.phase);return`<article class="tk-asset"><header><b>${Ln(d.name)}</b><span>${Ln(d.roster.type)}</span>
      <em>${h.lost?"Lost":p?h.phase==="station"?"On station here":h.phase==="hold"?"Turned away, holding":"En route here":Ln({parked:"Parked \xB7 "+d.home.name,turnaround:"Turning round until "+Ee(h.readyAt),repair:"In repair until "+Ee(h.readyAt),holding:"Holding \xB7 Philippine Sea",transit:"En route \xB7 "+(h.pir||""),station:"On station \xB7 "+(h.pir||""),hold:"Turned away \xB7 "+(h.pir||""),rtb:"Returning to base"}[h.phase]||"")}</em></header>
      ${f.map(m=>{let v=m.look,x=v.ok?Sx(t,v.mode,v.tier):{tone:"red",text:"No look from this station"},u=p&&h.profile===m.profile;return`<div class="tk-option ${x.tone}"><div><strong>${Ln(m.label)}</strong>
          <span>${Math.round(m.distanceKm)} km \xB7 on station <b>${Ee(m.eta)}</b>${m.late?' \xB7 <i class="late">after the LTIOV</i>':""}</span>
          <span>${v.ok?`${Ln($s[v.mode])}, GSD ${v.gsd.toFixed(2)} m \xB7 ${Ln(x.text)}`:Ln(x.text)}</span>
          ${m.cloud?`<span>CFLOS on arrival ${tn(m.cloud.first)} at ${Math.round(v.elevation)}\xB0 elevation; ${tn(m.cloud.fourHours)} for at least one clear look in four hours</span>`:v.ok?"<span>Radar: cloud and darkness are not a factor</span>":""}
          ${m.severe?'<span class="late">Severe convection over the station on arrival</span>':""}
          <span class="tk-risk">Engagement risk <b>${tn(m.risk.ingress)}</b> on arrival, <b>${tn(m.risk.p)}</b> over a six-hour orbit${m.risk.p?`; if hit, ${tn(m.risk.killShare)} shot down`:""}</span>
          <small>${Ln(m.risk.why)}${m.risk.warned?"; the defences were forewarned by UAS reconnaissance of "+Ln(d.home.name):""}${m.risk.alerts?`; alert state raised by ${m.risk.alerts} earlier detection(s)`:""}</small>
          ${m.denied?`<span class="late">OPFOR has closed the airspace over ${Ln(a.name)} until ${Ee(e.sim.periods[r].end)}: the aircraft will be turned away</span>`:""}</div>
          <button type="button" data-task="${Ln(d.id)}" data-profile="${Ln(m.profile)}" ${m.blocked||u?"disabled":""}>${u?"Tasked":m.blocked?Ln(m.blocked):h.airborne?"Retask":"Launch"}</button></div>`}).join("")}
      ${h.airborne&&!h.damaged&&h.phase!=="rtb"?`<button type="button" class="tk-rtb" data-rtb="${Ln(d.id)}">Return ${Ln(d.name)} to base</button>`:""}</article>`}).join(""),c=`<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>Sharpness</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${af(n,e,t,i,8).map(d=>`<tr class="${d.late?"late":""} ${d.fit.tone}"><td><b>${Ln(d.sat.name)}</b><small>${d.pass.mode}${d.sat.national?" \xB7 national":" \xB7 commercial order"}</small></td>
      <td>${Ee(d.pass.start)}<small>${Math.round(d.pass.end-d.pass.start)} s${d.late?" \xB7 after LTIOV":""}</small></td><td>${Math.round(d.pass.maxElevation)}\xB0</td>
      <td>${d.pass.gsd.toFixed(2)} m<small>${Ln(d.fit.text)}</small></td>
      <td>${d.pass.dark?"night":d.cloud==null?"n/a":tn(d.cloud)}</td>
      <td>${d.status.down?Ln(d.status.why):d.risk?.p?`${d.pass.mode==="EO"?"laser":"jammer"} ${tn(d.risk.p)}<small>${Ln(d.risk.parts[0].name)}</small>`:"\u2014"}</td></tr>`).join("")||'<tr><td colspan="6">No further satellite access today.</td></tr>'}</tbody></table>`;return{aircraft:o,sats:c}}var lf=window.CA=window.CA||{};lf.views=lf.views||{};var Ex={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',image:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',alert:'<path d="M12 3 2 20h20zM12 10v5M12 17.5v.5"/>',report:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>'};function zt(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Ex[n]||Ex.target}</svg>`}var Ae=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function lt(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function At(n,e,t,i=""){let s=lt("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var f0=(n,e=20)=>qt(n)?mr(n,e):zt("satellite",e),ga=n=>(n.roster?.type||n.type||"").split(" (")[0],T=null;function P5(n,e,t){let i=!!T?.pendingReset;!T||T.root!==n||T.payload.id!==e.id||i?(T&&Ux(),i&&Nu(e).reset(),T={root:n,payload:e,api:t,game:Nu(e),sound:p1(),clock:yg(e.duration),selected:null,tab:"requirements",view:"theatre",options:{coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,threats:!0,counterspace:!0,cinematic:!1,quality:"high"},hold:{passes:"all",events:!0},raf:0,lastUI:0,lastPanel:0,briefing:!e.meta?.briefed,modal:null,lastCheckpoint:performance.now(),highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),alert:null,raised:new Set},T.clock.seek(e.meta?.playback_time||0),T.clock.setRate(T.briefing?120:e.meta?.playback_rate||120),n.replaceChildren(),L5(),Zl(),T.world=I1(T.stage,T.display,{onSelect:c0,onSite:s=>xa(s),onCameraEarthChange:()=>T?.camera?.update(performance.now(),!0),onStatus:s=>{T&&(T.status.textContent=s)}}),T.briefing&&Fx(!0),T.keyHandler=$5,window.addEventListener("keydown",T.keyHandler),T.saveOnExit=()=>{T&&!T.firstBriefing&&An()},window.addEventListener("pagehide",T.saveOnExit),T.visibilityHandler=()=>{document.hidden&&T?.saveOnExit()},document.addEventListener("visibilitychange",T.visibilityHandler),T.briefing||(T.raf=requestAnimationFrame(x0))):(T.payload=e,T.api=t,T.game.world=e,T.highWater=Math.max(T.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),T.displayRevision=-1,Zl(),e.meta?.command_error&&yn(e.meta.command_error,!0),u0(!0)),t.setHeight(920),lf.test={view:"continuous",game:()=>T.game,world:()=>T.payload,state:()=>({t:T.clock.t,playing:T.clock.playing,rate:T.clock.rate,view:T.view,selected:T.selected,briefing:T.briefing,tab:T.tab,alert:T.alert?.title||null,camera:!!T.camera,exploit:!!T.exploit,shots:T.game.log.shots.length,reports:T.game.log.reports.length,...T.world.diagnostics()}),seek:s=>{T.clock.seek(s),T.highWater=Math.max(T.highWater,T.clock.t),bn(!0)},play:()=>T.clock.play(),pause:()=>T.clock.pause(),setRate:s=>T.clock.setRate(s),setView:df,select:c0,skip:d0,tab:bo,hold:s=>Object.assign(T.hold,s),openCamera:va,openRequirement:xa,openReport:wo,openExploit:yo,showOutbrief:m0,showSites:g0}}function Zl(){if(T.displayRevision===T.game.revision)return;T.displayRevision=T.game.revision;let n=T.game.sim;T.display={...T.payload,pirs:[],collections:[],assets:T.payload.assets.map(e=>{let t=n.aircraft.get(e.id);return t?{...e,route:t.route,lostAt:t.lostAt,groundAt:i=>!fn(n,e.id,i).airborne,profileAt:i=>fn(n,e.id,i).profile}:e})},T.world?.setPayload(T.display),T.cues=null,T.sitesKey=null}var Ht=()=>T.payload,Rt=()=>T.game.sim,Zs=()=>Zp(T.clock.t,T.highWater),Ar=n=>Ms(T.payload,n),cf=n=>Ts(Rt(),n).filter(e=>n<e.deadline);function L5(){let n=T.shell=lt("main","wf-shell");T.root.append(n);let e=lt("header","wf-header",`<div class="wf-brand">${zt("orbital",28)}<div><strong>WATCHFLOOR<span> / ISR</span></strong><small>OPERATION CORAL SENTRY</small></div></div>
    <nav class="wf-topnav" aria-label="Watch"><span class="active"><i></i> ON WATCH</span></nav>
    <div class="wf-header-right"><span class="wf-signal">${zt("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e);let t=e.querySelector("nav"),i=At("Toggle ambient audio","SOUND OFF",async()=>{try{await T.sound.enable(!T.audioOn),T.audioOn=!T.audioOn,i.textContent=T.audioOn?"SOUND ON":"SOUND OFF"}catch{yn("Audio is unavailable in this browser.",!0)}});t.append(At("Mission brief","MISSION BRIEF",()=>Fx()),At("Outbrief and score","OUTBRIEF",m0),At("Data and sources","DATA & SOURCES",Ax),i);let s=T.space=lt("div","wf-space");n.append(s),T.stage=lt("div","wf-stage"),s.append(T.stage),T.status=lt("div","wf-render-status","Loading Earth imagery\u2026"),s.append(T.status),T.overview=lt("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> <span data-period></span></div><h1>South China Sea</h1><p data-metoc></p>'),s.append(T.overview),T.alertBox=lt("aside","wf-alert"),T.alertBox.hidden=!0,T.alertBox.setAttribute("role","status"),s.append(T.alertBox);let r=lt("div","wf-dock");s.append(r);let a=At("Requirements",zt("list")+"<span>Requirements</span><b data-count></b>",()=>l0("requirements")),o=At("Collection",zt("satellite")+"<span>Collection</span>",()=>l0("collection")),l=At("Imagery library",zt("image")+"<span>Imagery</span><b data-count></b>",()=>l0("imagery"));T.pirCount=a.querySelector("b"),T.imageCount=l.querySelector("b"),r.append(a,o,l);let c=lt("div","wf-view-rail");s.append(c),T.viewButtons={};for(let[_,S]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let A=At(`${S} view`,`${zt(_,20)}<span>${S}</span>`,()=>df(_),"wf-view"+(_===T.view?" active":""));c.append(A),T.viewButtons[_]=A}let d=lt("div","wf-world-tools");s.append(d),d.append(At("Task an aircraft",zt("arrow",17)+"<span>TASK AIRCRAFT</span>",()=>Tr(),"wf-tool wf-dispatch-open"),At("Operate a sensor",zt("eye")+"<span>SENSORS</span>",()=>Ox(),"wf-tool wf-camera-open"),At("Blue hangar",mr({},22)+"<span>HANGAR</span>",H5,"wf-tool"),At("OPFOR sites",zt("target")+"<span>OPFOR SITES</span>",()=>g0(),"wf-tool"));let h=At("Director camera",zt("eye")+"<span>DIRECTOR</span>",()=>df("director"),"wf-tool");d.append(h),T.viewButtons.director=h,d.append(At("Map layers and holds",`${zt("layers")}<span>LAYERS</span>`,V5,"wf-tool")),dg(d,async()=>{let _=T;try{_.world.update(_.clock.t,Rx());let{width:S,height:A}=await _.world.saveStill();T===_&&yn(`PNG download started \xB7 ${S} \xD7 ${A}`)}catch(S){console.error("Cannot save this view",S),T===_&&yn("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(At("Hide map controls",zt("expand"),()=>{T.options.cinematic=!T.options.cinematic,n.classList.toggle("cinematic",T.options.cinematic)},"wf-tool")),T.selection=lt("div","wf-selected hidden"),s.append(T.selection);let f=T.panel=lt("aside","wf-panel");s.append(f),f.inert=!0;let p=lt("div","wf-panel-tabs");f.append(p),T.tabButtons={};for(let[_,S]of[["requirements","PIRs"],["collection","Collect"],["imagery","Imagery"],["threat","Threat"],["log","Log"]]){let A=At(S,S,()=>bo(_),_===T.tab?"active":"");p.append(A),T.tabButtons[_]=A}T.panelBody=lt("div","wf-panel-body"),f.append(T.panelBody),T.panelBody.addEventListener("click",O5);let m=lt("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${zt("info",16)}</button>`);f.append(m),m.querySelector("[data-dismiss]").onclick=Ii,m.lastElementChild.onclick=Ax,T.feed=lt("div","wf-live-feed"),s.append(T.feed),s.append(lt("div","wf-map-legend",'<span><i class="blue"></i>COLLECTOR</span><span><i class="neutral"></i>TARGET</span><span><i class="red"></i>OPFOR AIR DEFENCE</span><span><i class="laser"></i>LASER</span><span><i class="jam"></i>JAMMER</span>'));let v=lt("section","wf-timeline");n.append(v);let x=lt("div","wf-timeline-top",`<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div>
    <div class="wf-time-mode"><b data-mode>PAUSED</b><span></span></div>`);v.append(x),T.clockEl=x.querySelector("[data-clock]"),T.dateEl=x.querySelector("[data-date]"),T.modeEl=x.querySelector("[data-mode]"),T.latestButton=At("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{mh(T.clock,T.highWater),bn(!0),An(),T.playButton.focus({preventScroll:!0})},"wf-latest"),T.clockEl.before(T.latestButton);let u=x.querySelector(".wf-transport");u.append(At("Rewind",zt("back"),()=>{T.clock.setRate(-Math.abs(T.clock.rate)),T.clock.play(),bn(!0),An()},"wf-rewind")),T.playButton=At("Play",zt("play",23),h0,"wf-play"),u.append(T.playButton),u.append(At("Play forward",zt("forward"),()=>{T.clock.setRate(Math.abs(T.clock.rate)),T.clock.play(),bn(!0),An()})),u.append(At("Run the clock to the next event that needs you","NEXT EVENT "+zt("arrow",15),G5,"wf-next-hold"));let g=lt("div","wf-rates");u.append(g),T.rateButtons=[];for(let _ of ph){let S=At(`${_} times speed`,`${_}\xD7`,()=>{T.clock.setRate(_*(T.clock.rate<0?-1:1)),bn(!0),An()});g.append(S),T.rateButtons.push([_,S])}let y=lt("div","wf-scrub-wrap");v.append(y),T.periodBands=lt("div","wf-period-bands"),y.append(T.periodBands),T.eventTicks=lt("div","wf-event-ticks"),y.append(T.eventTicks),T.scrub=lt("input","wf-scrub"),Object.assign(T.scrub,{type:"range",min:0,max:Ht().duration||86400,step:1,value:0}),T.scrub.setAttribute("aria-label","Scrub exercise time"),y.append(T.scrub),T.scrub.addEventListener("change",An),T.scrub.addEventListener("input",()=>{T.clock.seek(Math.min(+T.scrub.value,T.highWater)),bn(!0)});let w=lt("div","wf-ruler");for(let _=0;_<=24;_+=3)w.append(At(`Review ${_}:00`,`${String(_).padStart(2,"0")}:00`,()=>{T.clock.seek(Math.min(_*3600,T.highWater)),bn(!0),An()}));v.append(w),n.append(lt("footer","wf-footer","<span>SELECT A TARGET OR COLLECTOR <i>\xB7</i> SPACE TO PAUSE <i>\xB7</i> SCROLL TO ZOOM</span><span>REAL PLACES AND ORBITS  \xB7  INVENTED CRISIS  \xB7  COMPUTER-GENERATED IMAGERY</span>")),T.toast=lt("div","wf-toast hidden"),T.toast.setAttribute("role","status"),n.append(T.toast),bn(!0)}function Rx(){let n=T.clock.t,e=[Math.floor(n/60),T.game.revision,T.options.threats,T.options.counterspace,T.game.log.reports.length].join();if(e!==T.sitesKey){T.sitesKey=e;let t=Ht(),i=Rt().periods[Gi(t,n)],s=[];for(let a of Ts(Rt(),n)){let o=ss(t,T.game,a.id,n);if(n>=a.deadline&&o.status!=="open"||n>=a.deadline+3600)continue;let l=Cx(a,n);s.push({id:a.id,kind:"target",lat:a.lat,lon:a.lon,label:`${a.id} \xB7 P${a.priority}`,alert:!!l.length,sub:l.length?l.map(c=>c.name).join(", ")+" in reach":n>=a.deadline?"LTIOV passed":o.status==="open"?"LTIOV "+Ee(a.deadline).slice(3):o.status})}if(T.options.threats){for(let a of t.threats)s.push({id:a.id,kind:"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,label:a.short||a.name,sub:`${a.range_km} km`});if(n>=i.start+120)for(let a of i.systems)s.push({id:a.id,kind:a.kind==="fighters"?"patrol":"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,dashed:!0,label:a.name,sub:"until "+Ee(a.until).slice(3),alert:!0});if(n>=i.start+300)for(let a of i.denied){let o=t.sectors[a];s.push({id:"closed-"+a,kind:"patrol",lat:o.lat+.35,lon:o.lon,label:"AIRSPACE CLOSED",sub:"until "+Ee(i.end).slice(3),alert:!0})}}if(T.options.counterspace)for(let a of t.asat)s.push({id:a.id,kind:a.kind==="asat_laser"?"laser":"jammer",lat:a.lat,lon:a.lon,ringKm:a.ring_km,faint:!0,dashed:!0,label:a.short,sub:a.name.split(",")[1]?.split("(")[0].trim()||""});let r=t.comms.geo?.cell;r&&s.push({id:"cell",kind:"comms",lat:r.lat,lon:r.lon,label:"GEOINT CELL",sub:ha(t,Rt(),n).filter(a=>!a.up).map(a=>a.name.split(" ")[0]+" down").join(" \xB7 ")}),T.sites=s}return{...T.options,sites:T.sites}}function Cx(n,e){let t=[];for(let i of Jp(Ht()))if(Kn(i))Ws(Ht(),i,n).some(s=>e>=s.start&&e<=s.end)&&!ns(Ht(),Rt(),i,e).down&&t.push(i);else{let s=fn(Rt(),i.id,e);s.phase==="station"&&s.pir===n.id&&!s.damaged&&t.push(i)}return t}function Ix(){if(T.cues&&T.cuesShots===T.game.log.shots.length)return T.cues;let n=Ht(),e=n.meta.period_seconds,t=[];for(let s of Rt().events)["on_station","aircraft_lost","aircraft_damaged","turned_away","sat_interrupted","comms_down","airspace_closed","threat","counter_recon","white_event","tip"].includes(s.kind)&&s.t>0&&t.push({t:s.t,kind:"event",event:s}),s.kind==="pir_issued"&&s.t>0&&t.push({t:s.t,kind:"pir",pir:s.pir,event:s});for(let s=1;s<n.meta.periods;s++)t.push({t:s*e,kind:"period",period:s});for(let s of Rt().pirs){for(let r of vh(n,s,s.issued,n.duration))t.push({t:r.start,kind:"pass",pass:r,pir:s.id});for(let r of[{t:s.baseDeadline},...s.changes.map(a=>({t:a.deadline}))])r.t-3600>s.issued&&t.push({t:r.t-3600,kind:"ltiov",pir:s.id})}for(let s of T.game.log.shots)!s.bumped&&s.availableAt>s.t&&t.push({t:s.availableAt,kind:"delivery",shot:s.id,pir:s.pir});let i={pir:0,event:1,ltiov:2,pass:3,delivery:4,period:5};for(let s of t)s.key=[s.kind,s.t,s.pir||"",s.pass?.sat||"",s.event?s.event.kind+(s.event.asset||"")+s.event.title:"",s.shot||""].join(":");return T.cues=t.sort((s,r)=>s.t-r.t||i[s.kind]-i[r.kind]),T.cuesShots=T.game.log.shots.length,T.cues}function kx(n){let e=Ht(),t=n.t;if(n.kind==="pass"){if(T.hold.passes==="off")return!1;let i=Yn(Rt(),n.pir,t),s=e.satellites.find(r=>r.id===n.pass.sat);return!i||t>=i.deadline||T.hold.passes==="p1"&&i.priority!==1||n.pass.dark||ns(e,Rt(),s,t+1).down?!1:ss(e,T.game,i.id,t).status==="open"}if(n.kind==="ltiov"){let i=Yn(Rt(),n.pir,t);return Math.abs(i.deadline-3600-t)<1&&ss(e,T.game,i.id,t).status==="open"}return T.hold.events||n.kind==="pir"||n.kind==="period"}function D5(n){let e=Ht(),t=n.t;if(n.kind==="pass"){let r=e.satellites.find(o=>o.id===n.pass.sat),a=Yn(Rt(),n.pir,t);return{tone:"blue",title:`${r.name} in access \xB7 ${a.id}`,detail:`${n.pass.mode} pass over ${a.title}: ${Math.round(n.pass.end-n.pass.start)} s, peak elevation ${Math.round(n.pass.maxElevation)}\xB0 at ${Ee(n.pass.tca).slice(3)}. The image is sharpest at the peak.`,until:n.pass.end,actions:[["Operate the sensor",()=>va(r.id,a.id)]]}}if(n.kind==="pir")return{tone:"amber",title:n.event.title,detail:n.event.detail,actions:[["Open the requirement",()=>xa(n.pir)]]};if(n.kind==="period"){let r=Hl(e,n.period);return{tone:"white",title:`Reporting period ${n.period+1} of ${e.meta.periods}`,detail:`${r.pattern}. New J2 and White Cell reporting is in the log.`,actions:[["Read the log",()=>bo("log")]]}}if(n.kind==="ltiov"){let r=Yn(Rt(),n.pir,t);return{tone:"amber",title:`${r.id}: one hour to the LTIOV`,detail:`No report is filed on ${r.id}. ${r.question}`,actions:[["Report",()=>wo(r.id)],["Open the requirement",()=>xa(r.id)]]}}if(n.kind==="delivery")return{tone:"blue",title:`${n.shot} delivered`,detail:`The commercial order on ${n.pir} has arrived in the imagery library.`,actions:[["Exploit the image",()=>yo(n.shot)]]};let i=n.event,s=[];return i.kind==="on_station"?s.push(["Operate the sensor",()=>va(i.asset,i.pir)]):i.kind==="threat"||i.kind==="airspace_closed"||i.kind==="comms_down"||i.kind==="sat_interrupted"?s.push(["Threat picture",()=>bo("threat")]):i.pir&&s.push(["Open the requirement",()=>xa(i.pir)]),{tone:i.severity==="critical"?"red":i.side==="blue"?"blue":i.severity==="major"?"amber":"white",title:i.title,detail:i.detail,actions:s}}function Px(n){let e=D5(n);T.raised.add(n.key),T.alert={...e,t:n.t,key:n.key},T.sound.airCue?.(e.tone==="red"?"cut":"pass"),(T.camera||T.exploit)&&yn(`${e.title}. The clock is paused.`),p0()}function p0(){let n=T.alert,e=T.alertBox;if(!n||n.until&&T.clock.t>n.until||T.clock.t<n.t-1){e.hidden=!0,T.alert=null,e.dataset.key="";return}if(e.hidden=!1,e.dataset.key!==n.key){e.dataset.key=n.key,e.dataset.tone=n.tone,e.innerHTML=`<div><small>${Ee(n.t)} \xB7 CLOCK HELD</small><strong>${Ae(n.title)}</strong><p>${Ae(n.detail)}</p><em></em></div><div class="wf-alert-actions"></div>`;let t=e.lastChild;for(let[i,s]of n.actions)t.append(At(i,Ae(i)+zt("arrow",14),()=>{of(),s()},"wf-primary"));t.append(At("Continue the watch","Continue",()=>{of(),T.clock.play(),bn(!0)}),At("Dismiss",zt("close",14),of))}e.querySelector("small").textContent=`${Ee(n.t)} \xB7 ${T.clock.playing?"CLOCK RUNNING":"CLOCK HELD"}`,e.querySelector("em").textContent=n.until?`Access closes in ${vg(Math.max(0,n.until-T.clock.t))}`:""}function of(){T.alert=null,p0()}function Ii(){T.space.classList.remove("board-open"),T.panel.inert=!0}function l0(n){T.tab===n&&T.space.classList.contains("board-open")?Ii():bo(n)}function bo(n){if(T.tabButtons[n]){T.panel.inert=!1,T.space.classList.add("board-open"),T.tab=n;for(let[e,t]of Object.entries(T.tabButtons))t.classList.toggle("active",e===n);u0(!0)}}function df(n){if(T.viewButtons[n]){T.view=n,n!=="surface"&&(T.selected=null,T.world?.focus(null),pf()),T.world?.setView(n);for(let[e,t]of Object.entries(T.viewButtons))t.classList.toggle("active",e===n)}}function c0(n){let e=Ar(n);!e||T.camera||T.exploit||T.briefing||qt(e)&&fn(Rt(),n,T.clock.t).lost||(T.selected=n,T.world?.focus(n,!1),T.cardId=null,pf())}function Jl(n,e){if(Kn(n)){let s=ns(Ht(),Rt(),n,e);if(s.down)return`${s.why} \xB7 until ${Ee(s.until).slice(3)}`;let r=xo(Ht(),Rt(),n,e);if(r.length)return`In access \xB7 ${r.map(o=>o.pir.id).join(", ")}`;let a=N5(n,e);return a?`Next access ${a.pir.id} at ${Ee(a.pass.start).slice(3)}`:"No further access to an open requirement"}let t=fn(Rt(),n.id,e),i=t.pir?" \xB7 "+t.pir:"";return t.lost?"Shot down":{parked:t.readyAt>e?`Not ready until ${Ee(t.readyAt).slice(3)}`:`Ready \xB7 ${n.home.name}`,turnaround:`Turning round until ${Ee(t.readyAt).slice(3)}`,repair:`In repair until ${Ee(t.readyAt).slice(3)}`,transit:`En route${i}${t.eta?" \xB7 ETA "+Ee(t.eta).slice(3):""}`,station:`On station${i} \xB7 ${t.profile==="close"?"close orbit":"stand-off"}`,hold:`Turned away${i} \xB7 holding`,holding:`Holding \xB7 ${n.holding?.name||"on patrol"}`,rtb:t.damaged?"Mission-killed \xB7 recovering":"Returning to base"}[t.phase]||""}function N5(n,e){let t=null;for(let i of cf(e))for(let s of Ws(Ht(),n,i))if(s.end>e&&s.start<i.deadline&&(!t||s.start<t.pass.start)){t={pass:s,pir:i};break}return t}function pf(){let n=Ar(T.selected),e=T.selection;if(!n){e.classList.add("hidden"),T.cardId=null;return}let t=T.clock.t;e.classList.remove("hidden"),T.cardId!==n.id&&(T.cardId=n.id,e.innerHTML=`<div class="wf-selection-icon blue">${f0(n,36)}</div><div class="wf-track-name"><small></small><strong>${Ae(n.name)} \xB7 ${Ae(ga(n))}</strong><span></span></div>`,e.append(At("Operate the sensor",zt("eye",16)+" Sensor",()=>va(n.id),"wf-snap")),qt(n)&&e.append(At("Task this aircraft","Task",()=>Tr(n.id),"wf-snap")),e.append(At("Clear selection",zt("close",16),()=>{T.selected=null,T.world?.focus(null),pf()}))),e.querySelector("small").textContent=Kn(n)?`${n.sensor} \xB7 ${n.national?"NATIONAL":"COMMERCIAL ORDER"} \xB7 AUTOMATIC ORBIT`:`${n.roster.class} \xB7 ${Object.values(n.profiles).map(i=>i.mode).join(" / ")}`,e.querySelector(".wf-track-name span").textContent=Jl(n,t)}function Lx(n){return n<=0?"LTIOV PASSED":n<3600?`${Math.ceil(n/60)} MIN LEFT`:`${(n/3600).toFixed(1)} H LEFT`}function Tx(n,e){let t=n.pir,i=Ht(),s=e>=t.deadline,r=i.assets.filter(qt).map(c=>[c,fn(Rt(),c.id,e)]).filter(([,c])=>c.pir===t.id&&["transit","station","hold"].includes(c.phase)).map(([c,d])=>`${c.name} ${d.phase==="station"?"on station":d.phase==="hold"?"turned away":"ETA "+Ee(d.eta).slice(3)}`),a=s?[]:af(i,T.game,t,e,3).filter(c=>!c.late&&!c.status.down).slice(0,2).map(c=>`${c.sat.name} ${Ee(c.pass.start).slice(3)} ${c.pass.mode}${c.pass.dark?" (night)":""}`),o=n.held.filter(c=>c.finding).length,l=[`Asks you to <b>${Ae(t.level)}</b> \xB7 needs ${Ae(On[t.min_res])} resolution`,`Imagery: <b>${n.held.length}</b> held${n.held.length?`, ${o} exploited`:""}${n.pending.length?` \xB7 ${n.pending.length} on order`:""}`,r.length?"Aircraft: "+r.map(Ae).join(", "):"",a.length?"Next access: "+a.map(Ae).join(" \xB7 "):""].filter(Boolean);return`<article class="wf-case ${s?"closed":""}" data-status="${Ae(n.status)}"><button class="wf-pir-card ${s?"expired":""}" data-pir="${Ae(t.id)}"><div><span class="wf-priority p${t.priority}">P${t.priority}</span><small>${Ae(t.id)} \xB7 ${Ae(t.sector_name)}</small>
    <time>${Lx(t.deadline-e)}</time></div><h3>${Ae(t.title)}</h3><p>${Ae(t.question)}</p><span class="wf-pir-flights">${l.join("<br>")}</span>
    <footer><span class="wf-status ${Ae(n.status.replace(" ","-"))}">${Ae(n.status.toUpperCase())}${n.latest?" \xB7 "+Ae(n.latest.id):""}</span><span>LTIOV ${Ee(t.deadline)} ${zt("arrow",13)}</span></footer></button>
    <div class="wf-case-actions"><button data-pir="${Ae(t.id)}">Collect</button><button data-report="${Ae(t.id)}">${n.latest?"Supplement":"Report"}</button></div></article>`}function Dx(n,e){let t=Ar(n.asset),i=n.bumped?["bumped","Not collected: the vendor gave the pass to another customer"]:Ri(n,e)?n.finding?["done","Exploited"]:["new","Not yet exploited"]:["pending",`On order \xB7 delivered ${Ee(n.availableAt)}`];return`<button class="wf-shot ${i[0]}" data-shot="${Ae(n.id)}" ${i[0]==="bumped"||i[0]==="pending"?"disabled":""}><img alt="" data-thumb="${Ae(n.id)}"><span><b>${Ae(n.id)} \xB7 ${Ae(n.pir)}</b>
    <small>${Ae(t?.name||n.asset)} \xB7 ${Ae(n.mode)} \xB7 ${Ee(n.t)}</small><small>GSD ${n.gsd.toFixed(2)} m \xB7 el ${Math.round(n.elevation)}\xB0${Gt(n.mode)?"":" \xB7 cloud "+tn(n.cloud)}</small><em>${Ae(i[1])}</em></span></button>`}function u0(n=!1){if(!T.space.classList.contains("board-open"))return;let e=performance.now(),t=T.clock.t,i=Ht(),s=[T.tab,Math.floor(t/60),T.game.revision,T.game.log.shots.length,T.game.log.shots.filter(c=>c.finding).length,T.selected].join();if(!n&&(s===T.panelSignature||e-T.lastPanel<700)||!n&&T.panelBody.contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;T.panelSignature=s,T.lastPanel=e;let r=T.panelBody.scrollTop,a=new Set([...T.panelBody.querySelectorAll("details[open]")].map(c=>c.dataset.key)),o=Ts(Rt(),t).map(c=>ss(i,T.game,c.id,t)),l="";if(T.tab==="requirements"){let c=o.filter(f=>t<f.pir.deadline).sort((f,p)=>f.pir.deadline-p.pir.deadline||f.pir.priority-p.pir.priority),d=o.filter(f=>t>=f.pir.deadline),h=i.meta.escalations-T.game.log.escalations.filter(f=>f.t<=t).length;l=`<div class="wf-section-head"><div><small>PRIORITY INTELLIGENCE REQUIREMENTS</small><h2>The Commander's questions</h2></div><span class="wf-count">${c.length}</span></div>
      <p class="wf-panel-intro">Collect imagery of each target, exploit it yourself, and report before the latest time information is of value (LTIOV). ${h} of ${i.meta.escalations} LTIOV extensions left.</p>
      <div class="wf-pir-list">${c.map(f=>Tx(f,t)).join("")||'<p class="wf-empty">No requirement is open.</p>'}</div>
      ${d.length?`<details class="wf-expired" data-key="done"><summary>${d.length} past the LTIOV</summary>${d.map(f=>Tx(f,t)).join("")}</details>`:""}`}else if(T.tab==="collection"){let c=i.assets.filter(qt),d=i.satellites.filter(Kn),h=cf(t).flatMap(f=>af(i,T.game,f,t,4).filter(p=>!p.late).map(p=>({...p,pir:f}))).sort((f,p)=>f.pass.start-p.pass.start).slice(0,10);l=`<div class="wf-section-head"><div><small>COLLECTION MANAGEMENT</small><h2>Your collectors</h2></div><span class="wf-count">${c.length+d.length}</span></div>
      <p class="wf-panel-intro">You task the aircraft. The satellites fly their orbits whether you ask or not: be on the sensor when one passes a target.</p>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${c.map(f=>{let p=fn(Rt(),f.id,t);return`<div class="wf-collector ${p.lost?"lost":""}"><button class="wf-asset-row" data-asset="${Ae(f.id)}"><span class="wf-asset-glyph blue">${f0(f,28)}</span><span><b>${Ae(f.name)} \xB7 ${Ae(ga(f))}</b><small>${Ae(Jl(f,t))}</small></span></button>
          <span class="wf-collector-actions"><button data-sensor="${Ae(f.id)}" ${p.airborne&&!p.damaged?"":"disabled"}>Sensor</button><button data-task="${Ae(f.id)}" ${p.lost?"disabled":""}>Task</button></span></div>`}).join("")}
      <h3 class="wf-group-label">Satellites \xB7 automatic orbits</h3>${d.map(f=>`<div class="wf-collector"><button class="wf-asset-row" data-asset="${Ae(f.id)}"><span class="wf-asset-glyph blue">${zt("satellite",20)}</span>
        <span><b>${Ae(f.name)} \xB7 ${Ae(f.sensor)}${f.national?"":" \xB7 commercial"}</b><small>${Ae(Jl(f,t))}</small></span></button><span class="wf-collector-actions"><button data-sensor="${Ae(f.id)}">Sensor</button></span></div>`).join("")}
      <h3 class="wf-group-label">Next satellite access to open requirements</h3><table class="wf-schedule"><tbody>${h.map(f=>`<tr class="${f.fit.tone}"><td>${Ee(f.pass.start).slice(3)}</td><td><b>${Ae(f.sat.name)}</b><small>${f.pass.mode} \xB7 ${Math.round(f.pass.maxElevation)}\xB0${f.pass.dark?" \xB7 night":""}${f.status.down?" \xB7 "+Ae(f.status.why):""}</small></td>
        <td><button data-pir="${Ae(f.pir.id)}">${Ae(f.pir.id)}</button><small>${Ae(f.fit.text)}</small></td></tr>`).join("")||"<tr><td>No access to an open requirement remains.</td></tr>"}</tbody></table>`}else if(T.tab==="imagery"){let c=is(T.game,t).slice().reverse();l=`<div class="wf-section-head"><div><small>IMAGERY LIBRARY</small><h2>Your exposures</h2></div><span class="wf-count">${c.filter(d=>Ri(d,t)).length}</span></div>
      <p class="wf-panel-intro">Every exposure you take is kept here. Open one to exploit it: magnify, measure, and record what it shows. A report can cite only exploited imagery.</p>
      <div class="wf-shots">${c.map(d=>Dx(d,t)).join("")||'<p class="wf-empty">No imagery yet. Operate a sensor while a collector has a target in reach.</p>'}</div>`}else if(T.tab==="threat"){let c=Gi(i,t),d=Rt().periods[c],h=Hl(i,c),f=i.assets.find(g=>qt(g)&&g.profiles.close&&!g.profiles.standoff),p=i.assets.find(g=>qt(g)&&g.profiles.standoff),m=cf(t).map(g=>{let y=(w,_)=>{let S=w&&$h(i,Rt(),w,g,t).find(A=>A.profile===_);return S?tn(S.risk.p):"\u2014"};return`<tr><td><b>${Ae(g.id)}</b><small>${Ae(g.sector_name)}</small></td><td>${y(f,"close")}</td><td>${y(p,"standoff")}</td></tr>`}).join(""),v=t>=d.start+120?d.systems:[],x=t>=d.start+300?[...d.denied]:[],u=i.satellites.filter(Kn).map(g=>[g,ns(i,Rt(),g,t)]).filter(([,g])=>g.down);l=`<div class="wf-section-head"><div><small>PERIOD ${c+1} OF ${i.meta.periods} \xB7 ${Ee(d.start)}\u2013${Ee(d.end).slice(3)}</small><h2>Threat and conditions</h2></div></div>
      <h3 class="wf-group-label">METOC \xB7 cloud-free line of sight at nadir</h3><p class="wf-panel-intro">${Ae(h.pattern)}. Winds aloft ${Ae(h.wind)}.</p>
      <table class="wf-metoc"><thead><tr><th>Sector</th>${h.hours.map(g=>`<th>${Ee(g*3600).slice(3)}</th>`).join("")}</tr></thead><tbody>${h.rows.map(g=>`<tr><td>${Ae(g.name)}${g.severe?' <i class="late">severe convection</i>':""}</td>${g.clear.map(y=>`<td class="${y>.6?"green":y>.3?"yellow":"red"}">${tn(y)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <h3 class="wf-group-label">Engagement risk this period, six-hour orbit</h3><table class="wf-metoc"><thead><tr><th>Requirement</th><th>${Ae(f?ga(f):"")} close</th><th>${Ae(p?ga(p):"")} stand-off</th></tr></thead><tbody>${m||'<tr><td colspan="3">No open requirement.</td></tr>'}</tbody></table>
      <h3 class="wf-group-label">OPFOR air defences</h3>${[...i.threats,...v].map(g=>`<article class="wf-ledger-entry red"><h3>${Ae(g.name)}</h3><p>${Ae(i.sectors[g.sector]?.name||"")} \xB7 reach ${g.range_km} km${g.event?" \xB7 until "+Ee(g.until):""}</p>${!g.event&&Bl(g)?`<button data-site="${Ae(g.id)}">View the site</button>`:""}</article>`).join("")}
      ${x.map(g=>`<article class="wf-ledger-entry red"><h3>Airspace closed \xB7 ${Ae(i.sectors[g].name)}</h3><p>ISR aircraft are turned away until ${Ee(d.end)}. Satellites are unaffected.</p></article>`).join("")}
      <h3 class="wf-group-label">Counter-space</h3>${u.map(([g,y])=>`<article class="wf-ledger-entry red"><h3>${Ae(g.name)} unavailable</h3><p>${Ae(y.why)} \xB7 until ${Ee(y.until)}</p></article>`).join("")}
      ${i.asat.map(g=>`<article class="wf-ledger-entry"><h3>${Ae(g.name)}</h3><p>${g.kind==="asat_laser"?"Dazzles optical satellites imaging nearby targets":"Jams radar satellites imaging nearby targets"} \xB7 base chance ${tn(g.risk)} a pass</p>${Bl(g)?`<button data-site="${Ae(g.id)}">View the site</button>`:""}</article>`).join("")}
      <h3 class="wf-group-label">Reporting channels</h3>${ha(i,Rt(),t).map(g=>`<article class="wf-ledger-entry ${g.up?"":"red"}"><h3>${Ae(g.name)} \xB7 ${g.up?"UP":"DOWN until "+Ee(g.until)}</h3><p>${Ae(g.up?g.desc:g.cause)}${g.delay?" Arrives "+g.delay/3600+" h after it leaves.":""}</p></article>`).join("")}`}else l=`<div class="wf-section-head"><div><small>WATCH LOG</small><h2>J2, White Cell and the cell's own traffic</h2></div></div>
      ${Rt().events.filter(d=>d.t<=t).slice(-60).reverse().map(d=>`<article class="wf-ledger-entry ${Ae(d.side||"white")} ${Ae(d.severity||"")}"><div><time>${Ee(d.t)}</time><span>${Ae(d.kind.replace(/_/g," "))}</span></div><h3>${Ae(d.title)}</h3><p>${Ae(d.detail)}</p>
        ${d.end?`<small>${t<d.end?"IN FORCE UNTIL":"ENDED"} ${Ee(d.end)}</small>`:""}${d.pir?`<button data-pir="${Ae(d.pir)}">${Ae(d.pir)}</button>`:""}</article>`).join("")||'<p class="wf-empty">Nothing yet.</p>'}`;T.panelBody.innerHTML=l;for(let c of T.panelBody.querySelectorAll("details"))a.has(c.dataset.key)&&(c.open=!0);for(let c of T.panelBody.querySelectorAll("[data-thumb]"))Yl(i,c.dataset.thumb).then(d=>{d&&c.isConnected&&(c.src=d)});T.panelBody.scrollTop=r}function O5(n){let e=n.target.closest("button");if(!e||e.disabled)return;let t=e.dataset;t.report?wo(t.report):t.pir?xa(t.pir):t.sensor?va(t.sensor):t.task?Tr(t.task):t.asset?c0(t.asset):t.shot?yo(t.shot):t.site&&g0(t.site)}function os(n,e,t=""){js(),T.modalTrigger=document.activeElement;let i=T.modal=lt("div","wf-modal-layer"),s=lt("section","wf-modal "+t);s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label",n),i.append(s),s.innerHTML=`<header><div><small>${Ae(e)}</small><h2>${Ae(n)}</h2></div><button aria-label="Close dialog">${zt("close")}</button></header>`;let r=s.querySelector("button");return r.onclick=js,i.addEventListener("click",a=>{a.target===i&&js()}),s.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.defaultPrevented)return;let o=[...s.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]')].filter(d=>d.getClientRects().length),l=o[0],c=o.at(-1);a.shiftKey&&document.activeElement===l&&(a.preventDefault(),c.focus()),!a.shiftKey&&document.activeElement===c&&(a.preventDefault(),l.focus())}),T.shell.append(i),r.focus(),s}function js(){T&&(T.disposeHangar?.(),T.disposeHangar=null,T.modal?.remove(),T.modal=null,T.refreshModal=null,T.modalTrigger?.isConnected&&T.modalTrigger.focus({preventScroll:!0}),T.modalTrigger=null)}function F5(n,e){n.append(lt("p","wf-notice","You are reviewing the past. Return to the latest time to task, collect or report.")),n.append(At("Return to the present","Return to "+Ee(T.highWater),()=>{mh(T.clock,T.highWater),bn(!0),e()},"wf-primary"))}function U5(n,e,t){if(Zs()){yn("Return to the latest time to task an aircraft.",!0);return}let i=Ar(n),s=T.game.order(n,e,t,T.clock.t);if(!s.ok){yn(`${i.name}: ${s.why}`,!0);return}Zl();let r=fn(Rt(),n,T.clock.t+61);yn(`${i.name} tasked to ${e}${r.eta?" \xB7 on station "+Ee(r.eta):""}`),T.selected=n,T.world?.focus(n,!1),T.cardId=null,An(),bn(!0)}function B5(n){if(Zs()){yn("Return to the latest time to recall an aircraft.",!0);return}T.game.recall(n,T.clock.t),Zl(),yn(`${Ar(n).name} is returning to base`),An(),bn(!0)}function Nx(n,e){n.addEventListener("click",t=>{let i=t.target.closest("button");!i||i.disabled||(i.dataset.task&&i.dataset.profile?(U5(i.dataset.task,n.dataset.pir||i.closest("[data-pir]")?.dataset.pir,i.dataset.profile),e()):i.dataset.rtb?(B5(i.dataset.rtb),e()):i.dataset.sensor?va(i.dataset.sensor,i.dataset.for):i.dataset.shot&&yo(i.dataset.shot,{back:e}))})}function xa(n){let e=T.clock.t,t=Ht(),i=Yn(Rt(),n,e);if(!i||i.issued>e||T.camera||T.exploit||T.briefing)return;Ii();let s=os(`${i.id} \xB7 ${i.title}`,`PRIORITY ${i.priority} \xB7 ${i.sector_name.toUpperCase()} \xB7 LTIOV ${Ee(i.deadline)}`,"wf-requirement"),r=lt("div","wf-req-body");s.append(r);let a=()=>{let l=T.clock.t,c=ss(t,T.game,n,l),d=c.pir,h=Cx(d,l),f=o0(t,T.game,d,l);r.dataset.pir=n,r.innerHTML=`<p class="wf-req-question">${Ae(d.question)}</p>
      <div class="wf-req-facts"><span>Asks you to <b>${Ae(d.level)}</b></span><span>Needs <b>${Ae(t.meta.res_tiers[d.min_res]||On[d.min_res])}</b></span><span class="${l>=d.deadline?"late":""}"><b>${Lx(d.deadline-l)}</b></span>
        <span>Status <b>${Ae(c.status)}</b></span></div>
      ${h.length?`<div class="wf-req-live">${h.map(p=>`<button class="wf-primary" data-sensor="${Ae(p.id)}" data-for="${Ae(d.id)}">${zt("eye",16)} ${Ae(p.name)} has the target in reach: operate the sensor</button>`).join("")}</div>`:""}
      <h3 class="wf-group-label">Imagery held</h3><div class="wf-shots row">${c.shots.slice().reverse().map(p=>Dx(p,l)).join("")||'<p class="wf-empty">None yet.</p>'}</div>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${Zs()?'<p class="wf-notice">You are reviewing the past. Return to the latest time to task an aircraft.</p>':""}<div class="tk-aircraft">${f.aircraft}</div>
      <h3 class="wf-group-label">Satellites \xB7 automatic: be on the sensor during the access</h3>${f.sats}
      <div class="wf-req-actions"><button class="wf-primary" data-open-report>${zt("report",16)} ${c.latest?"Supplement the report":"Report on this requirement"}</button></div>`,r.querySelector("[data-open-report]").onclick=()=>wo(n);for(let p of r.querySelectorAll("[data-thumb]"))Yl(t,p.dataset.thumb).then(m=>{m&&p.isConnected&&(p.src=m)});T.reqKey=[Math.floor(l/60),T.game.revision,T.game.log.shots.length].join()};Nx(r,()=>{T.modal?.contains(r)?a():xa(n)});let o=performance.now();T.refreshModal=()=>{let l=performance.now();T.clock.playing&&l-o>1500&&[Math.floor(T.clock.t/60),T.game.revision,T.game.log.shots.length].join()!==T.reqKey&&(o=l,a())},a()}function Tr(n){Ii();let e=Ht(),t=T.clock.t;if(!n){let o=os("Task an aircraft",Ee(t)+" \xB7 CHOOSE AN AIRCRAFT","wf-dispatch");o.append(lt("p","wf-explainer","Aircraft go where you send them and stay until you recall them, they are turned away, or OPFOR engages them. Satellites are not tasked: their orbits are automatic."));let l=lt("div","wf-flight-list");o.append(l);for(let c of e.assets.filter(qt)){let d=fn(Rt(),c.id,t),h=At("Task "+c.name,`${mr(c,48)}<div><strong>${Ae(c.name)}</strong> <span>${Ae(c.roster.class)}</span><small>${Ae(ga(c))} \xB7 ${Object.values(c.profiles).map(f=>f.label).join(" / ")}</small></div>
        <div><b>${Ae(Jl(c,t))}</b><small>${Ae(c.home.name)}</small></div><em><span>${d.airborne?"Retask":"Task"}</span>${zt("arrow",15)}</em>`,()=>Tr(c.id));h.disabled=d.lost,l.append(h)}return}let i=Ar(n),s=os(`${i.name} \xB7 ${ga(i)}`,"TASK THIS AIRCRAFT \xB7 "+Ee(t),"wf-requirement");if(s.append(lt("p","wf-explainer",Ae(i.quality_note||i.description||""))),Zs()){F5(s,()=>Tr(n));return}let r=lt("div","wf-req-body");s.append(r);let a=()=>{let o=T.clock.t,l=cf(o).sort((c,d)=>c.priority-d.priority||c.deadline-d.deadline);r.innerHTML=l.map(c=>`<section data-pir="${Ae(c.id)}"><h3 class="wf-group-label"><span class="wf-priority p${c.priority}">P${c.priority}</span> ${Ae(c.id)} \xB7 ${Ae(c.title)} \xB7 LTIOV ${Ee(c.deadline)}</h3>
      <p class="wf-req-question small">${Ae(c.question)}</p>${o0(e,T.game,c,o,n).aircraft}</section>`).join("")||'<p class="wf-empty">No requirement is open.</p>'};Nx(r,()=>{T.modal?.contains(r)&&a()}),a()}function Ox(n){Ii();let e=Ht(),t=T.clock.t,i=os("Operate a sensor",Ee(t)+" \xB7 COLLECTORS","wf-camera-menu");i.append(lt("p","wf-explainer","Open a collector to see what its sensor sees. A target is in reach while a satellite is in access or an aircraft is on station."));for(let[s,r]of[["Aircraft",e.assets.filter(qt)],["Satellites \xB7 automatic orbits",e.satellites.filter(Kn)]]){i.append(lt("h3","wf-group-label",s));let a=lt("div","wf-cams");i.append(a);for(let o of r){let l=xo(e,Rt(),o,t),c=qt(o)&&fn(Rt(),o.id,t).lost,d=lt("div","wf-camera-row"),h=At("Open "+o.name,`<div class="wf-cam-id">${f0(o,qt(o)?34:20)}<div><b>${Ae(o.name)}</b><small>${Ae(Jl(o,t))}</small></div></div>
        <div class="wf-cam-meta"><span>${Ae(ga(o))} \xB7 ${qt(o)?Object.values(o.profiles).map(f=>f.mode).join(" + "):o.sensor}</span><span class="${l.length?"in-range":""}">${l.length?l.map(f=>f.pir.id).join(", ")+" in reach":"Nothing in reach"}</span></div>`,()=>va(o.id,n));h.disabled=c,d.append(h),a.append(d)}}}function hf(n){for(let e of T.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function Er(){hf(!1),T.camera?.dispose(),T.camera=null,T.cameraId=null,bn(!0)}function va(n,e){let t=Ar(n);if(!t||T.camera||T.exploit||T.briefing)return;if(Zs()){yn("Return to the latest time to operate a sensor.",!0);return}if(qt(t)){let s=fn(Rt(),n,T.clock.t);if(s.lost){yn(`${t.name} was shot down.`,!0);return}if(!s.airborne){Tr(n);return}}js(),Ii(),T.selected=n,T.world?.focus(n,!1),T.cardId=null,hf(!0),T.cameraId=n,T.toast.classList.add("hidden");let i=T;try{T.camera=fx(T.shell,{world:Ht(),game:T.game,clock:T.clock},t,{preferred:e,renderEarth:i.world?.renderCameraEarth,onExit:Er,canRecord:()=>!Zs(),onTask:qt(t)?()=>{Er(),Tr(n)}:void 0,onSource:s=>{Er(),Ox(s)},onPlayback:An,onNotice:(s,r)=>yn(s,r),onShutter:s=>{T===i&&(i.sound.shutter?.(),T.cues=null,An(),Ri(s,T.clock.t)?yn(`${s.id} saved \xB7 ${s.pir}`,!1,["Exploit it now",()=>{Er(),yo(s.id)}]):yn(`${s.id} ordered \xB7 the vendor delivers it at ${Ee(s.availableAt)}`))}})}catch(s){console.error("Sensor unavailable",s),Er(),yn("The sensor view needs WebGL. Enable it to operate a sensor.",!0)}}async function yo(n,{back:e}={}){if(T.exploit||T.camera)return;let t=T,i=Ht(),s=T.game.log.shots.find(l=>l.id===n);if(!s||!Ri(s,T.clock.t)){yn("That image has not been delivered yet.",!0);return}let r=await Ju(i,n);if(T!==t||T.exploit)return;if(!r){yn(`The picture for ${n} is not in this browser's library. Its record and your findings are kept.`,!0);return}js(),Ii(),hf(!0),T.toast.classList.add("hidden");let a=()=>{hf(!1),T.exploit=null,bn(!0)},o=is(T.game,T.clock.t,s.pir).filter(l=>l.id!==n&&Ri(l,T.clock.t));T.exploit=ux(T.shell,{world:i,game:T.game,shot:s,url:r.url,clock:T.clock,readOnly:!1,compare:o,loadImage:l=>Ju(i,l),onPlayback:An,onSaved:l=>{T.game.updateShot(n,{finding:l}),T.panelSignature=null},onClose:()=>{a(),e?.()},onReport:()=>{a(),wo(s.pir,n)}})}function wo(n,e){if(T.camera||T.exploit)return;Ii();let t=Yn(Rt(),n,T.clock.t);if(!t)return;let i=os(`Report \xB7 ${t.id} \xB7 ${t.title}`,"IMAGERY INTERPRETATION REPORT","wf-report"),s=lt("div");i.append(s),vx(s,{world:Ht(),game:T.game,pirId:n,clock:T.clock,isReplay:Zs,cite:e,onOpenShot:r=>yo(r,{back:()=>wo(n)}),onClose:js,onFiled:r=>{Zl(),T.sitesKey=null,An(),js(),bn(!0);let a=r.report;yn(a.action==="ESCALATE"?`${n}: LTIOV extended to ${Ee(r.deadline)}`:a.action==="WITHHOLD"?`${n}: decision to withhold recorded`:a.delivery.status!=="delivered"?`${a.id} did NOT go out: the channel is down. File again on another channel.`:a.delivery.at>T.clock.t?`${a.id} is with the courier \xB7 arrives ${Ee(a.delivery.at)}`:`${a.id} delivered to the JIOC`,a.delivery?.status&&a.delivery.status!=="delivered"&&a.action!=="WITHHOLD")}})}function m0(){if(T.camera||T.exploit)return;An(),Ii();let n=T.highWater,e=Ht(),t=n>=e.duration,i=os(t?"End of watch \xB7 outbrief":"Watch summary",Ee(n)+(t?" \xB7 THE COMMANDER DECIDES":" \xB7 THE WATCH IS STILL RUNNING"),"wf-outbrief");i.append(lt("div","wf-outbrief-body",a0(e,T.game,n)));let s=lt("div","wf-req-actions");i.append(s),t&&s.append(At("Save the outbrief","Save the outbrief (HTML)",()=>_x(e,T.game,n),"wf-primary")),T.api.local&&s.append(At("Start a new exercise","NEW EXERCISE",z5))}function z5(){let n=Ht(),e=os("Start a new exercise?","NEW EXERCISE");if(T.api.fixed){e.append(lt("p","wf-panel-intro","This replaces the current watch and replays this exercise from D1 0000Z. This file carries one exercise; run the local application to draw a different seed.")),e.append(At("Replace this watch","START THE WATCH AGAIN",()=>{T.pendingReset=!0,T.api.setValue({type:"reset",nonce:zl()})},"wf-primary"));return}e.append(lt("p","wf-panel-intro","This replaces the current watch. A new seed draws different requirements, ground truth, weather and White Cell events."));let t=lt("div","wf-new",`<label>Seed <input type="number" min="1" max="2147483646" value="${(n.seed+1)%2147483647}"></label>
    <label class="wf-toggle"><span>Heavy requirement load: eight requirements, forcing triage</span><input type="checkbox" ${n.meta.load==="heavy"?"checked":""}></label>`);e.append(t,At("Replace this exercise","START THE NEW WATCH",()=>{T.pendingReset=!0,T.api.setValue({type:"reset",seed:sn(Math.round(+t.querySelector("input").value)||1,1,2147483646),load:t.querySelector("[type=checkbox]").checked?"heavy":"standard",nonce:zl()})},"wf-primary"))}function g0(n){if(T.camera||T.exploit||!mu(Ht()).length)return;Ii();let e=os("OPFOR sites","RECOGNITION AID  /  NOTIONAL PLACEMENT","wf-sites-modal");T.disposeHangar=o1(e,{world:Ht(),clock:T.clock,initial:n})}function H5(){Ii();let n=os("Blue hangar","AIRCRAFT  /  ARTWORK");T.disposeHangar=Eg(n,Ht())}function Ax(){let n=Ht(),e=os("About this exercise","DATA & SIMULATION"),t=lt("div","wf-source-body");if(e.append(t),t.innerHTML=`<p class="wf-panel-intro">Build 50046321 \xB7 seed ${n.seed} \xB7 ${Ae(n.meta.load)} load \xB7 weather pattern: ${Ae(n.meta.weather_pattern)}</p>
    <p>${Ae(n.meta.source)}</p>
    <h3>What is simulated</h3><p>The clock runs one 24-hour day in four six-hour reporting periods. Satellite paths replay public orbital elements with SGP4; a satellite can image a target only while it is above its minimum elevation, and its ground sample distance worsens off nadir.
      Aircraft fly great-circle routes at their cruise speeds and hold where you send them. Weather is one seeded cloud field: the map, the METOC table and every image look through the same clouds.
      Each image is rendered from a hidden scene of what is really at the target, at the sensor's resolution, look angle, sun and cloud, with any laser dazzle, radar jamming or camouflage OPFOR has applied. All imagery is computer-generated.</p>
    <h3>The Red Cell and the White Cell</h3><p>A rule-based OPFOR commander acts at the start of each period on what it could observe: public orbits, the aircraft its radars detected, the channels your reports moved on. The White Cell injects friction and support from a seeded draw. Neither sees your reports' content. Their decisions are revealed in the outbrief.</p>
    <h3>Scoring</h3><p>Reports are scored against ICD 203 and ICD 206 tradecraft and against collection-management doctrine: a report is judged against what the imagery it cites can support, not against ground truth you could not have seen.</p>
    <h3>Assumptions</h3><ul>${(n.meta.assumptions||[]).map(i=>`<li>${Ae(i)}</li>`).join("")}</ul>
    <h3>Orbital data</h3><p>${Ae(n.epoch?.slice(0,10))} UTC \xB7 ${n.satellites.length} satellites \xB7 ${Ae(n.meta.orbit_source||"Skyfield / SGP4")}</p>
    <div class="wf-provenance">${n.satellites.map(i=>`<article><b>${Ae(i.name)}</b><span>NORAD ${Ae(i.provenance?.catnr||i.provenance?.norad||"\u2014")} \xB7 ${Ae(i.sensor)} \xB7 ${i.national?"national tasking":"commercial order"}</span><small>${Ae(i.type||"")}<br>${Ae(i.quality_note||"")}</small></article>`).join("")}</div>
    <div class="wf-source-links"></div>`,document.getElementById("credits")){let i=lt("a","","Image credits and software licenses");i.href="#credits",t.querySelector(".wf-source-links").prepend(i)}}function V5(){let n=os("Map layers and clock holds","SETTINGS"),e=lt("div","wf-layer-settings");n.append(e);for(let[r,a]of[["threats","OPFOR air defences and closures"],["counterspace","Laser and jammer sites"],["coverage","Collector reach"],["weather","Weather"],["orbits","Satellite orbits"],["trails","Movement trails"],["labels","Labels"]]){let o=lt("label","wf-toggle",`<span>${a}</span><input type="checkbox" ${T.options[r]?"checked":""}>`);o.querySelector("input").onchange=l=>{T.options[r]=l.target.checked,T.sitesKey=null},e.append(o)}let t=lt("label","wf-quality",'<span>HOLD THE CLOCK WHEN A SATELLITE REACHES A TARGET</span><select><option value="all">Every open requirement</option><option value="p1">Priority one requirements only</option><option value="off">Never: I will watch the schedule</option></select>');t.querySelector("select").value=T.hold.passes,t.querySelector("select").onchange=r=>{T.hold.passes=r.target.value},e.append(t);let i=lt("label","wf-toggle",`<span>Hold the clock for J2, White Cell and aircraft events</span><input type="checkbox" ${T.hold.events?"checked":""}>`);i.querySelector("input").onchange=r=>{T.hold.events=r.target.checked},e.append(i);let s=lt("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');s.querySelector("select").value=T.options.quality,s.querySelector("select").onchange=r=>{T.options.quality=r.target.value},e.append(s)}function Fx(n=!1){T.camera||T.exploit||(n||An(),T.firstBriefing=n,T.disposeBriefing?.(),T.briefing=!0,Ii(),js(),T.disposeBriefing=f1(T.shell,{onLaunch:d0,onSkip:d0,world:Ht()}))}function d0(){T?.briefing&&(T.disposeBriefing?.(),T.disposeBriefing=null,T.briefing=!1,T.firstBriefing&&(T.firstBriefing=!1,T.raf=requestAnimationFrame(x0),df("theatre"),bo("requirements"),T.alert={tone:"amber",t:0,key:"start",title:"The watch is yours",detail:"The clock is held at D1 0000Z. Read the requirements, task your aircraft, then press play. The clock stops when a satellite reaches a target.",actions:[["Task an aircraft",()=>Tr()]]},T.api.setValue({type:"continuous_briefed",nonce:zl()}),bn(!0)))}function x0(n){if(!T)return;T.raf=requestAnimationFrame(x0);let e=T.clock.playing,t=T.clock.t,i=Ht().duration||86400,s=T.clock.tick(n);if(e&&T.clock.rate>0&&s>t&&s>T.highWater){let r=Ix().find(a=>a.t>=t&&a.t<=s&&!T.raised.has(a.key)&&kx(a));r&&(T.clock.seek(r.t),T.clock.pause(),s=r.t,Px(r),An())}if(T.highWater=Math.max(T.highWater,s),s<i?T.endPending=!1:e&&T.clock.rate>0&&(T.camera&&Er(),T.endPending=!0,An()),T.endPending&&!T.exploit&&!T.modal&&!T.briefing&&(T.endPending=!1,m0()),T.camera&&qt(Ar(T.cameraId))&&!fn(Rt(),T.cameraId,s).airborne&&(Er(),yn("The aircraft is no longer airborne.")),!T.briefing&&!T.exploit&&!T.disposeHangar)if(T.camera)try{T.camera.update(n)}catch(r){Er(),console.error(r),yn("Unable to render the sensor view.",!0)}else T.world?.update(s,Rx());n-T.lastUI>200&&(T.sound.update(s,Rt().events,["director","surface","focus"].includes(T.view),T.clock.playing),bn(),T.lastUI=n),n-T.lastCheckpoint>1e4&&!T.firstBriefing&&(An(),T.lastCheckpoint=n)}function An(){if(!T)return;T.highWater=Math.max(T.highWater,T.clock.t);let n=[T.clock.t,T.highWater,T.clock.rate,T.clock.playing].join();n!==T.saved&&(T.saved=n,T.api.setValue({type:"checkpoint",t:T.clock.t,high_water:T.highWater,rate:T.clock.rate,playing:!1,nonce:zl()}))}function bn(n=!1){if(T.refreshModal?.(),T.exploit?.updateTime?.(),!T.clockEl)return;let e=T.clock.t,t=Ht(),i=t.duration||86400,s=t.meta.period_seconds,r=Gi(t,e);T.clockEl.textContent=gr(e);let a=new Date(Date.parse(t.epoch)+e*1e3);T.dateEl.textContent=(Number.isFinite(+a)?a.toISOString().slice(0,10)+" \xB7 ":"")+Ee(e);let o=bg(T.clock,T.highWater,i),l=T.clock.playing?"Pause":"Play";T.playButton.innerHTML=zt(T.clock.playing?"pause":"play",23),T.playButton.title=l,T.playButton.setAttribute("aria-label",l),T.modeEl.textContent=o,T.modeEl.nextElementSibling.textContent=`Reporting period ${r+1} of ${t.meta.periods} \xB7 next at ${Ee(Math.min(i,(r+1)*s)).slice(3)}`,T.latestButton.hidden=!Zs(),T.rateButtons.forEach(([h,f])=>{let p=Math.abs(T.clock.rate)===h;f.classList.toggle("active",p),f.setAttribute("aria-pressed",String(p))}),T.scrub.value=Math.floor(e),T.scrub.setAttribute("aria-valuetext",gr(e)+" UTC \xB7 "+o),T.scrub.style.setProperty("--progress",`${100*e/i}%`),T.scrub.style.setProperty("--latest",`${100*T.highWater/i}%`);let c=Ts(Rt(),e).map(h=>ss(t,T.game,h.id,e));T.pirCount.textContent=c.filter(h=>h.status==="open").length,T.imageCount.textContent=is(T.game,e).filter(h=>Ri(h,e)&&!h.finding).length||"",T.overview.querySelector("[data-period]").textContent=`PERIOD ${r+1} OF ${t.meta.periods} \xB7 ${t.meta.weather_pattern.toUpperCase()}`;let d=Rt().events.filter(h=>h.t<=e);T.feed.innerHTML=d.slice(-2).reverse().map(h=>`<div class="wf-feed-item"><span class="wf-event-dot ${Ae(h.side||"white")}"></span><time>${Ee(h.t).slice(3)}</time><span>${Ae(h.title)}</span></div>`).join(""),(n||T.lastEventCount!==d.length)&&(T.lastEventCount=d.length,T.eventTicks.innerHTML=d.filter(h=>h.kind!=="metoc").map(h=>`<i title="${Ae(h.title)}" class="${Ae(h.side||"white")}" style="left:${sn(100*h.t/i,0,100)}%"></i>`).join(""),T.periodBands.innerHTML=Array.from({length:t.meta.periods},(h,f)=>`<i style="left:${100*f*s/i}%;width:${100*s/i}%"><b>P${f+1}</b></i>`).join("")),p0(),pf(),u0(n)}function G5(){if(T.camera||T.exploit||T.briefing)return;Zs()&&mh(T.clock,T.highWater);let n=Ht().duration||86400,e=T.highWater,t=Ix().find(i=>i.t>=e&&!T.raised.has(i.key)&&kx(i));T.clock.pause(),T.clock.seek(t?t.t:n),T.highWater=T.clock.t,t?Px(t):(T.alert=null,T.endPending=!0),An(),bn(!0)}function h0(){jp(T.clock),T.clock.playing&&T.alert&&!T.alert.until&&of(),bn(!0),An()}function yn(n,e=!1,t){T.toast.textContent=n,T.toast.className="wf-toast"+(e?" error":""),t&&T.toast.append(At(t[0],Ae(t[0]),()=>{T.toast.classList.add("hidden"),t[1]()})),clearTimeout(T.toastTimer),T.toastTimer=setTimeout(()=>{T&&T.toast.classList.add("hidden")},e?9e3:t?8e3:4500)}function $5(n){if(!T||T.camera||T.exploit||T.briefing||n.defaultPrevented)return;let e=/^(INPUT|TEXTAREA|SELECT)$/.test(n.target.tagName)||n.target.isContentEditable;if(n.key.toLowerCase()==="p"&&!n.altKey&&!n.metaKey&&!n.ctrlKey&&!e){n.preventDefault(),n.repeat||h0();return}if(n.key==="Escape"){T.modal?js():(Ii(),T.options.cinematic=!1,T.shell.classList.remove("cinematic"));return}T.modal||e||/^(BUTTON|SUMMARY)$/.test(n.target.tagName)||(n.code==="Space"&&(n.preventDefault(),n.repeat||h0()),n.key==="ArrowLeft"&&(T.clock.seek(T.clock.t-300),bn(!0)),n.key==="ArrowRight"&&(T.clock.seek(Math.min(T.clock.t+300,T.highWater)),bn(!0)))}function Ux(){T&&(cancelAnimationFrame(T.raf),clearTimeout(T.toastTimer),T.disposeBriefing?.(),T.disposeHangar?.(),T.camera?.dispose(),T.exploit?.(),window.removeEventListener("pagehide",T.saveOnExit),window.removeEventListener("keydown",T.keyHandler),document.removeEventListener("visibilitychange",T.visibilityHandler),T.sound.destroy(),T.world?.destroy(),T.root.replaceChildren(),T=null)}lf.views.continuous={render:P5,destroy:Ux};})();
/*! For license information please see continuous.js.LEGAL.txt */

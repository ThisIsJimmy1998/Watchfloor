(()=>{var Rm=0,kf=1,Cm=2;var sl=1,ir=2,Ba=3,Es=0,Dn=1,an=2,is=0,Ts=1,ss=2,Pf=3,Lf=4,Gc=5,Js=100,Im=101,km=102,Pm=103,Lm=104,Dm=200,Nm=201,Fm=202,Um=203,pc=204,uc=205,Om=206,Bm=207,zm=208,Hm=209,Vm=210,Gm=211,$m=212,$c=213,Wc=214,qc=0,Xc=1,Yc=2,Pr=3,jc=4,Zc=5,Jc=6,Kc=7,Df=0,Wm=1,qm=2,Vi=0,Nf=1,Ff=2,Uf=3,Gi=4,Of=5,Bf=6,zf=7;var Hf=300,sr=301,Br=302,Qc=303,ed=304,rl=306,qn=1e3,Si=1001,mc=1002,Rn=1003,Xm=1004;var al=1005;var Ut=1006,td=1007;var Hn=1008;var ei=1009,Vf=1010,Gf=1011,za=1012,nd=1013,$i=1014,Ci=1015,rs=1016,id=1017,sd=1018,Ha=1020,$f=35902,Wf=35899,qf=1021,Xf=1022,Ii=1023,Qi=1026,rr=1027,ar=1028,rd=1029,Cs=1030,ad=1031;var od=1033,ol=33776,ll=33777,cl=33778,dl=33779,ld=35840,cd=35841,dd=35842,hd=35843,fd=36196,pd=37492,ud=37496,md=37488,gd=37489,xd=37490,vd=37491,bd=37808,yd=37809,wd=37810,_d=37811,Md=37812,Sd=37813,Ed=37814,Td=37815,Ad=37816,Rd=37817,Cd=37818,Id=37819,kd=37820,Pd=37821,Ld=36492,Dd=36494,Nd=36495,Fd=36283,Ud=36284,Od=36285,Bd=36286;var Ro=2300,gc=2301,hc=2302,vf=2400,bf=2401,yf=2402;var Ym=3200;var Yf=0,jm=1,Is="",Xt="srgb",Lr="srgb-linear",Co="linear",Dt="srgb";var Ir=7680;var wf=519,Zm=512,Jm=513,Km=514,zd=515,Qm=516,e0=517,Hd=518,t0=519,_f=35044,hl=35048;var jf="300 es",zi=2e3,Io=2001;function Zf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function sx(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Ea(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function n0(){let n=Ea("canvas");return n.style.display="block",n}var Zu={},Ta=null;function Jf(...n){let e="THREE."+n.shift();Ta?Ta("log",e,...n):console.log(e,...n)}function ot(...n){let e="THREE."+n.shift();Ta?Ta("warn",e,...n):console.warn(e,...n)}function ct(...n){let e="THREE."+n.shift();Ta?Ta("error",e,...n):console.error(e,...n)}function Aa(...n){let e=n.join(" ");e in Zu||(Zu[e]=!0,ot(...n))}function i0(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var As=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Fn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ju=1234567,So=Math.PI/180,Ra=180/Math.PI;function zr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Fn[n&255]+Fn[n>>8&255]+Fn[n>>16&255]+Fn[n>>24&255]+"-"+Fn[e&255]+Fn[e>>8&255]+"-"+Fn[e>>16&15|64]+Fn[e>>24&255]+"-"+Fn[t&63|128]+Fn[t>>8&255]+"-"+Fn[t>>16&255]+Fn[t>>24&255]+Fn[i&255]+Fn[i>>8&255]+Fn[i>>16&255]+Fn[i>>24&255]).toLowerCase()}function yt(n,e,t){return Math.max(e,Math.min(t,n))}function Kf(n,e){return(n%e+e)%e}function rx(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function ax(n,e,t){return n!==e?(t-n)/(e-n):0}function Eo(n,e,t){return(1-t)*n+t*e}function ox(n,e,t,i){return Eo(n,e,1-Math.exp(-t*i))}function lx(n,e=1){return e-Math.abs(Kf(n,e*2)-e)}function cx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function dx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function hx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function fx(n,e){return n+Math.random()*(e-n)}function px(n){return n*(.5-Math.random())}function ux(n){n!==void 0&&(Ju=n);let e=Ju+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function mx(n){return n*So}function gx(n){return n*Ra}function xx(n){return(n&n-1)===0&&n!==0}function vx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function bx(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function yx(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),c=a(t/2),l=r((e+i)/2),d=a((e+i)/2),h=r((e-i)/2),f=a((e-i)/2),p=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*d,c*h,c*f,o*l);break;case"YZY":n.set(c*f,o*d,c*h,o*l);break;case"ZXZ":n.set(c*h,c*f,o*d,o*l);break;case"XZX":n.set(o*d,c*m,c*p,o*l);break;case"YXY":n.set(c*p,o*d,c*m,o*l);break;case"ZYZ":n.set(c*m,c*p,o*d,o*l);break;default:ot("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ma(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Wn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var en={DEG2RAD:So,RAD2DEG:Ra,generateUUID:zr,clamp:yt,euclideanModulo:Kf,mapLinear:rx,inverseLerp:ax,lerp:Eo,damp:ox,pingpong:lx,smoothstep:cx,smootherstep:dx,randInt:hx,randFloat:fx,randFloatSpread:px,seededRandom:ux,degToRad:mx,radToDeg:gx,isPowerOfTwo:xx,ceilPowerOfTwo:vx,floorPowerOfTwo:bx,setQuaternionFromProperEuler:yx,normalize:Wn,denormalize:Ma},Fe=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(yt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ei=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let c=i[s+0],l=i[s+1],d=i[s+2],h=i[s+3],f=r[a+0],p=r[a+1],m=r[a+2],x=r[a+3];if(o<=0){e[t+0]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h;return}if(o>=1){e[t+0]=f,e[t+1]=p,e[t+2]=m,e[t+3]=x;return}if(h!==x||c!==f||l!==p||d!==m){let g=c*f+l*p+d*m+h*x;g<0&&(f=-f,p=-p,m=-m,x=-x,g=-g);let u=1-o;if(g<.9995){let v=Math.acos(g),b=Math.sin(v);u=Math.sin(u*v)/b,o=Math.sin(o*v)/b,c=c*u+f*o,l=l*u+p*o,d=d*u+m*o,h=h*u+x*o}else{c=c*u+f*o,l=l*u+p*o,d=d*u+m*o,h=h*u+x*o;let v=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=v,l*=v,d*=v,h*=v}}e[t]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],c=i[s+1],l=i[s+2],d=i[s+3],h=r[a],f=r[a+1],p=r[a+2],m=r[a+3];return e[t]=o*m+d*h+c*p-l*f,e[t+1]=c*m+d*f+l*h-o*p,e[t+2]=l*m+d*p+o*f-c*h,e[t+3]=d*m-o*h-c*f-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(i/2),d=o(s/2),h=o(r/2),f=c(i/2),p=c(s/2),m=c(r/2);switch(a){case"XYZ":this._x=f*d*h+l*p*m,this._y=l*p*h-f*d*m,this._z=l*d*m+f*p*h,this._w=l*d*h-f*p*m;break;case"YXZ":this._x=f*d*h+l*p*m,this._y=l*p*h-f*d*m,this._z=l*d*m-f*p*h,this._w=l*d*h+f*p*m;break;case"ZXY":this._x=f*d*h-l*p*m,this._y=l*p*h+f*d*m,this._z=l*d*m+f*p*h,this._w=l*d*h-f*p*m;break;case"ZYX":this._x=f*d*h-l*p*m,this._y=l*p*h+f*d*m,this._z=l*d*m-f*p*h,this._w=l*d*h+f*p*m;break;case"YZX":this._x=f*d*h+l*p*m,this._y=l*p*h+f*d*m,this._z=l*d*m-f*p*h,this._w=l*d*h-f*p*m;break;case"XZY":this._x=f*d*h-l*p*m,this._y=l*p*h-f*d*m,this._z=l*d*m+f*p*h,this._w=l*d*h+f*p*m;break;default:ot("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],d=t[6],h=t[10],f=i+o+h;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(d-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(i>o&&i>h){let p=2*Math.sqrt(1+i-o-h);this._w=(d-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>h){let p=2*Math.sqrt(1+o-i-h);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+d)/p}else{let p=2*Math.sqrt(1+h-i-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(yt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,d=t._w;return this._x=i*d+a*o+s*l-r*c,this._y=s*d+a*c+r*o-i*l,this._z=r*d+a*l+i*c-s*o,this._w=a*d-i*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),d=Math.sin(l);c=Math.sin(c*l)/d,t=Math.sin(t*l)/d,this._x=this._x*c+i*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+i*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ku.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ku.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*i),d=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+c*l+a*h-o*d,this.y=i+c*d+o*l-r*h,this.z=s+c*h+r*d-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-i*c,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Wh.copy(this).projectOnVector(e),this.sub(Wh)}reflect(e){return this.sub(Wh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(yt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Wh=new G,Ku=new Ei,xt=class n{constructor(e,t,i,s,r,a,o,c,l){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,c,l)}set(e,t,i,s,r,a,o,c,l){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=c,d[6]=i,d[7]=a,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],d=i[4],h=i[7],f=i[2],p=i[5],m=i[8],x=s[0],g=s[3],u=s[6],v=s[1],b=s[4],y=s[7],_=s[2],M=s[5],R=s[8];return r[0]=a*x+o*v+c*_,r[3]=a*g+o*b+c*M,r[6]=a*u+o*y+c*R,r[1]=l*x+d*v+h*_,r[4]=l*g+d*b+h*M,r[7]=l*u+d*y+h*R,r[2]=f*x+p*v+m*_,r[5]=f*g+p*b+m*M,r[8]=f*u+p*y+m*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],d=e[8];return t*a*d-t*o*l-i*r*d+i*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],d=e[8],h=d*a-o*l,f=o*c-d*r,p=l*r-a*c,m=t*h+i*f+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return e[0]=h*x,e[1]=(s*l-d*i)*x,e[2]=(o*i-s*a)*x,e[3]=f*x,e[4]=(d*t-s*c)*x,e[5]=(s*r-o*t)*x,e[6]=p*x,e[7]=(i*c-l*t)*x,e[8]=(a*t-i*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(qh.makeScale(e,t)),this}rotate(e){return this.premultiply(qh.makeRotation(-e)),this}translate(e,t){return this.premultiply(qh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},qh=new xt,Qu=new xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),em=new xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function wx(){let n={enabled:!0,workingColorSpace:Lr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Dt&&(s.r=Ss(s.r),s.g=Ss(s.g),s.b=Ss(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Dt&&(s.r=Sa(s.r),s.g=Sa(s.g),s.b=Sa(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Is?Co:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Aa("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Aa("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Lr]:{primaries:e,whitePoint:i,transfer:Co,toXYZ:Qu,fromXYZ:em,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Xt},outputColorSpaceConfig:{drawingBufferColorSpace:Xt}},[Xt]:{primaries:e,whitePoint:i,transfer:Dt,toXYZ:Qu,fromXYZ:em,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Xt}}}),n}var At=wx();function Ss(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Sa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ca,xc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ca===void 0&&(ca=Ea("canvas")),ca.width=e.width,ca.height=e.height;let s=ca.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ca}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ea("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ss(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Ss(t[i]/255)*255):t[i]=Ss(t[i]);return{data:t,width:e.width,height:e.height}}else return ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},_x=0,Ca=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:_x++}),this.uuid=zr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Xh(s[a].image)):r.push(Xh(s[a]))}else r=Xh(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Xh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?xc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ot("Texture: Unable to serialize Texture."),{})}var Mx=0,Yh=new G,On=class n extends As{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Si,s=Si,r=Ut,a=Hn,o=Ii,c=ei,l=n.DEFAULT_ANISOTROPY,d=Is){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Mx++}),this.uuid=zr(),this.name="",this.source=new Ca(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Yh).x}get height(){return this.source.getSize(Yh).y}get depth(){return this.source.getSize(Yh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){ot(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ot(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Hf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case qn:e.x=e.x-Math.floor(e.x);break;case Si:e.x=e.x<0?0:1;break;case mc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case qn:e.y=e.y-Math.floor(e.y);break;case Si:e.y=e.y<0?0:1;break;case mc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};On.DEFAULT_IMAGE=null;On.DEFAULT_MAPPING=Hf;On.DEFAULT_ANISOTROPY=1;var It=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,c=e.elements,l=c[0],d=c[4],h=c[8],f=c[1],p=c[5],m=c[9],x=c[2],g=c[6],u=c[10];if(Math.abs(d-f)<.01&&Math.abs(h-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(d+f)<.1&&Math.abs(h+x)<.1&&Math.abs(m+g)<.1&&Math.abs(l+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(l+1)/2,y=(p+1)/2,_=(u+1)/2,M=(d+f)/4,R=(h+x)/4,k=(m+g)/4;return b>y&&b>_?b<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(b),s=M/i,r=R/i):y>_?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=M/s,r=k/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=R/r,s=k/r),this.set(i,s,r,t),this}let v=Math.sqrt((g-m)*(g-m)+(h-x)*(h-x)+(f-d)*(f-d));return Math.abs(v)<.001&&(v=1),this.x=(g-m)/v,this.y=(h-x)/v,this.z=(f-d)/v,this.w=Math.acos((l+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this.w=yt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this.w=yt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},vc=class extends As{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ut,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new It(0,0,e,t),this.scissorTest=!1,this.viewport=new It(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new On(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Ut,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ca(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},oi=class extends vc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},ko=class extends On{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Rn,this.minFilter=Rn,this.wrapR=Si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var bc=class extends On{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Rn,this.minFilter=Rn,this.wrapR=Si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var pn=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Ui.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Ui.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Ui.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Ui):Ui.fromBufferAttribute(r,a),Ui.applyMatrix4(e.matrixWorld),this.expandByPoint(Ui);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Bl.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Bl.copy(i.boundingBox)),Bl.applyMatrix4(e.matrixWorld),this.union(Bl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Ui),Ui.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(go),zl.subVectors(this.max,go),da.subVectors(e.a,go),ha.subVectors(e.b,go),fa.subVectors(e.c,go),$s.subVectors(ha,da),Ws.subVectors(fa,ha),Tr.subVectors(da,fa);let t=[0,-$s.z,$s.y,0,-Ws.z,Ws.y,0,-Tr.z,Tr.y,$s.z,0,-$s.x,Ws.z,0,-Ws.x,Tr.z,0,-Tr.x,-$s.y,$s.x,0,-Ws.y,Ws.x,0,-Tr.y,Tr.x,0];return!jh(t,da,ha,fa,zl)||(t=[1,0,0,0,1,0,0,0,1],!jh(t,da,ha,fa,zl))?!1:(Hl.crossVectors($s,Ws),t=[Hl.x,Hl.y,Hl.z],jh(t,da,ha,fa,zl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ui).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ui).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},bs=[new G,new G,new G,new G,new G,new G,new G,new G],Ui=new G,Bl=new pn,da=new G,ha=new G,fa=new G,$s=new G,Ws=new G,Tr=new G,go=new G,zl=new G,Hl=new G,Ar=new G;function jh(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Ar.fromArray(n,r);let o=s.x*Math.abs(Ar.x)+s.y*Math.abs(Ar.y)+s.z*Math.abs(Ar.z),c=e.dot(Ar),l=t.dot(Ar),d=i.dot(Ar);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>o)return!1}return!0}var Sx=new pn,xo=new G,Zh=new G,Ti=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Sx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;xo.subVectors(e,this.center);let t=xo.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(xo,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Zh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(xo.copy(e.center).add(Zh)),this.expandByPoint(xo.copy(e.center).sub(Zh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ys=new G,Jh=new G,Vl=new G,qs=new G,Kh=new G,Gl=new G,Qh=new G,Ia=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ys)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ys.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ys.copy(this.origin).addScaledVector(this.direction,t),ys.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Jh.copy(e).add(t).multiplyScalar(.5),Vl.copy(t).sub(e).normalize(),qs.copy(this.origin).sub(Jh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Vl),o=qs.dot(this.direction),c=-qs.dot(Vl),l=qs.lengthSq(),d=Math.abs(1-a*a),h,f,p,m;if(d>0)if(h=a*c-o,f=a*o-c,m=r*d,h>=0)if(f>=-m)if(f<=m){let x=1/d;h*=x,f*=x,p=h*(h+a*f+2*o)+f*(a*h+f+2*c)+l}else f=r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*c)+l;else f<=-m?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-c),r),p=-h*h+f*(f+2*c)+l):f<=m?(h=0,f=Math.min(Math.max(-r,-c),r),p=f*(f+2*c)+l):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-c),r),p=-h*h+f*(f+2*c)+l);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Jh).addScaledVector(Vl,f),p}intersectSphere(e,t){ys.subVectors(e.center,this.origin);let i=ys.dot(this.direction),s=ys.dot(ys)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,c,l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(i=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(i=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),d>=0?(r=(e.min.y-f.y)*d,a=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,a=(e.min.y-f.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,c=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,c=(e.min.z-f.z)*h),i>c||o>s)||((o>i||i!==i)&&(i=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ys)!==null}intersectTriangle(e,t,i,s,r){Kh.subVectors(t,e),Gl.subVectors(i,e),Qh.crossVectors(Kh,Gl);let a=this.direction.dot(Qh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;qs.subVectors(this.origin,e);let c=o*this.direction.dot(Gl.crossVectors(qs,Gl));if(c<0)return null;let l=o*this.direction.dot(Kh.cross(qs));if(l<0||c+l>a)return null;let d=-o*qs.dot(Qh);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tt=class n{constructor(e,t,i,s,r,a,o,c,l,d,h,f,p,m,x,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,c,l,d,h,f,p,m,x,g)}set(e,t,i,s,r,a,o,c,l,d,h,f,p,m,x,g){let u=this.elements;return u[0]=e,u[4]=t,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=c,u[2]=l,u[6]=d,u[10]=h,u[14]=f,u[3]=p,u[7]=m,u[11]=x,u[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/pa.setFromMatrixColumn(e,0).length(),r=1/pa.setFromMatrixColumn(e,1).length(),a=1/pa.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*d,p=a*h,m=o*d,x=o*h;t[0]=c*d,t[4]=-c*h,t[8]=l,t[1]=p+m*l,t[5]=f-x*l,t[9]=-o*c,t[2]=x-f*l,t[6]=m+p*l,t[10]=a*c}else if(e.order==="YXZ"){let f=c*d,p=c*h,m=l*d,x=l*h;t[0]=f+x*o,t[4]=m*o-p,t[8]=a*l,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=p*o-m,t[6]=x+f*o,t[10]=a*c}else if(e.order==="ZXY"){let f=c*d,p=c*h,m=l*d,x=l*h;t[0]=f-x*o,t[4]=-a*h,t[8]=m+p*o,t[1]=p+m*o,t[5]=a*d,t[9]=x-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let f=a*d,p=a*h,m=o*d,x=o*h;t[0]=c*d,t[4]=m*l-p,t[8]=f*l+x,t[1]=c*h,t[5]=x*l+f,t[9]=p*l-m,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let f=a*c,p=a*l,m=o*c,x=o*l;t[0]=c*d,t[4]=x-f*h,t[8]=m*h+p,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-l*d,t[6]=p*h+m,t[10]=f-x*h}else if(e.order==="XZY"){let f=a*c,p=a*l,m=o*c,x=o*l;t[0]=c*d,t[4]=-h,t[8]=l*d,t[1]=f*h+x,t[5]=a*d,t[9]=p*h-m,t[2]=m*h-p,t[6]=o*d,t[10]=x*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ex,e,Tx)}lookAt(e,t,i){let s=this.elements;return ri.subVectors(e,t),ri.lengthSq()===0&&(ri.z=1),ri.normalize(),Xs.crossVectors(i,ri),Xs.lengthSq()===0&&(Math.abs(i.z)===1?ri.x+=1e-4:ri.z+=1e-4,ri.normalize(),Xs.crossVectors(i,ri)),Xs.normalize(),$l.crossVectors(ri,Xs),s[0]=Xs.x,s[4]=$l.x,s[8]=ri.x,s[1]=Xs.y,s[5]=$l.y,s[9]=ri.y,s[2]=Xs.z,s[6]=$l.z,s[10]=ri.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],d=i[1],h=i[5],f=i[9],p=i[13],m=i[2],x=i[6],g=i[10],u=i[14],v=i[3],b=i[7],y=i[11],_=i[15],M=s[0],R=s[4],k=s[8],w=s[12],T=s[1],C=s[5],N=s[9],S=s[13],A=s[2],P=s[6],U=s[10],F=s[14],O=s[3],H=s[7],z=s[11],$=s[15];return r[0]=a*M+o*T+c*A+l*O,r[4]=a*R+o*C+c*P+l*H,r[8]=a*k+o*N+c*U+l*z,r[12]=a*w+o*S+c*F+l*$,r[1]=d*M+h*T+f*A+p*O,r[5]=d*R+h*C+f*P+p*H,r[9]=d*k+h*N+f*U+p*z,r[13]=d*w+h*S+f*F+p*$,r[2]=m*M+x*T+g*A+u*O,r[6]=m*R+x*C+g*P+u*H,r[10]=m*k+x*N+g*U+u*z,r[14]=m*w+x*S+g*F+u*$,r[3]=v*M+b*T+y*A+_*O,r[7]=v*R+b*C+y*P+_*H,r[11]=v*k+b*N+y*U+_*z,r[15]=v*w+b*S+y*F+_*$,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],d=e[2],h=e[6],f=e[10],p=e[14],m=e[3],x=e[7],g=e[11],u=e[15],v=c*p-l*f,b=o*p-l*h,y=o*f-c*h,_=a*p-l*d,M=a*f-c*d,R=a*h-o*d;return t*(x*v-g*b+u*y)-i*(m*v-g*_+u*M)+s*(m*b-x*_+u*R)-r*(m*y-x*M+g*R)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],d=e[8],h=e[9],f=e[10],p=e[11],m=e[12],x=e[13],g=e[14],u=e[15],v=h*g*l-x*f*l+x*c*p-o*g*p-h*c*u+o*f*u,b=m*f*l-d*g*l-m*c*p+a*g*p+d*c*u-a*f*u,y=d*x*l-m*h*l+m*o*p-a*x*p-d*o*u+a*h*u,_=m*h*c-d*x*c-m*o*f+a*x*f+d*o*g-a*h*g,M=t*v+i*b+s*y+r*_;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/M;return e[0]=v*R,e[1]=(x*f*r-h*g*r-x*s*p+i*g*p+h*s*u-i*f*u)*R,e[2]=(o*g*r-x*c*r+x*s*l-i*g*l-o*s*u+i*c*u)*R,e[3]=(h*c*r-o*f*r-h*s*l+i*f*l+o*s*p-i*c*p)*R,e[4]=b*R,e[5]=(d*g*r-m*f*r+m*s*p-t*g*p-d*s*u+t*f*u)*R,e[6]=(m*c*r-a*g*r-m*s*l+t*g*l+a*s*u-t*c*u)*R,e[7]=(a*f*r-d*c*r+d*s*l-t*f*l-a*s*p+t*c*p)*R,e[8]=y*R,e[9]=(m*h*r-d*x*r-m*i*p+t*x*p+d*i*u-t*h*u)*R,e[10]=(a*x*r-m*o*r+m*i*l-t*x*l-a*i*u+t*o*u)*R,e[11]=(d*o*r-a*h*r-d*i*l+t*h*l+a*i*p-t*o*p)*R,e[12]=_*R,e[13]=(d*x*s-m*h*s+m*i*f-t*x*f-d*i*g+t*h*g)*R,e[14]=(m*o*s-a*x*s-m*i*c+t*x*c+a*i*g-t*o*g)*R,e[15]=(a*h*s-d*o*s+d*i*c-t*h*c-a*i*f+t*o*f)*R,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,c=e.z,l=r*a,d=r*o;return this.set(l*a+i,l*o-s*c,l*c+s*o,0,l*o+s*c,d*o+i,d*c-s*a,0,l*c-s*o,d*c+s*a,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,d=a+a,h=o+o,f=r*l,p=r*d,m=r*h,x=a*d,g=a*h,u=o*h,v=c*l,b=c*d,y=c*h,_=i.x,M=i.y,R=i.z;return s[0]=(1-(x+u))*_,s[1]=(p+y)*_,s[2]=(m-b)*_,s[3]=0,s[4]=(p-y)*M,s[5]=(1-(f+u))*M,s[6]=(g+v)*M,s[7]=0,s[8]=(m+b)*R,s[9]=(g-v)*R,s[10]=(1-(f+x))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=pa.set(s[0],s[1],s[2]).length(),a=pa.set(s[4],s[5],s[6]).length(),o=pa.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),Oi.copy(this);let l=1/r,d=1/a,h=1/o;return Oi.elements[0]*=l,Oi.elements[1]*=l,Oi.elements[2]*=l,Oi.elements[4]*=d,Oi.elements[5]*=d,Oi.elements[6]*=d,Oi.elements[8]*=h,Oi.elements[9]*=h,Oi.elements[10]*=h,t.setFromRotationMatrix(Oi),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=zi,c=!1){let l=this.elements,d=2*r/(t-e),h=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),m,x;if(c)m=r/(a-r),x=a*r/(a-r);else if(o===zi)m=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Io)m=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=f,l[12]=0,l[1]=0,l[5]=h,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=zi,c=!1){let l=this.elements,d=2/(t-e),h=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),m,x;if(c)m=1/(a-r),x=a/(a-r);else if(o===zi)m=-2/(a-r),x=-(a+r)/(a-r);else if(o===Io)m=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=0,l[12]=f,l[1]=0,l[5]=h,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},pa=new G,Oi=new Tt,Ex=new G(0,0,0),Tx=new G(1,1,1),Xs=new G,$l=new G,ri=new G,tm=new Tt,nm=new Ei,li=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],d=s[9],h=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-yt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(yt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-yt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(yt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return tm.makeRotationFromQuaternion(e),this.setFromRotationMatrix(tm,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return nm.setFromEuler(this),this.setFromQuaternion(nm,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};li.DEFAULT_ORDER="XYZ";var Po=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Ax=0,im=new G,ua=new Ei,ws=new Tt,Wl=new G,vo=new G,Rx=new G,Cx=new Ei,sm=new G(1,0,0),rm=new G(0,1,0),am=new G(0,0,1),om={type:"added"},Ix={type:"removed"},ma={type:"childadded",child:null},ef={type:"childremoved",child:null},Cn=class n extends As{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ax++}),this.uuid=zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new G,t=new li,i=new Ei,s=new G(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Tt},normalMatrix:{value:new xt}}),this.matrix=new Tt,this.matrixWorld=new Tt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Po,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ua.setFromAxisAngle(e,t),this.quaternion.multiply(ua),this}rotateOnWorldAxis(e,t){return ua.setFromAxisAngle(e,t),this.quaternion.premultiply(ua),this}rotateX(e){return this.rotateOnAxis(sm,e)}rotateY(e){return this.rotateOnAxis(rm,e)}rotateZ(e){return this.rotateOnAxis(am,e)}translateOnAxis(e,t){return im.copy(e).applyQuaternion(this.quaternion),this.position.add(im.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(sm,e)}translateY(e){return this.translateOnAxis(rm,e)}translateZ(e){return this.translateOnAxis(am,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ws.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Wl.copy(e):Wl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),vo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ws.lookAt(vo,Wl,this.up):ws.lookAt(Wl,vo,this.up),this.quaternion.setFromRotationMatrix(ws),s&&(ws.extractRotation(s.matrixWorld),ua.setFromRotationMatrix(ws),this.quaternion.premultiply(ua.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ct("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(om),ma.child=e,this.dispatchEvent(ma),ma.child=null):ct("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ix),ef.child=e,this.dispatchEvent(ef),ef.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ws.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ws.multiply(e.parent.matrixWorld)),e.applyMatrix4(ws),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(om),ma.child=e,this.dispatchEvent(ma),ma.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vo,e,Rx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vo,Cx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),d=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let c=[];for(let l in o){let d=o[l];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Cn.DEFAULT_UP=new G(0,1,0);Cn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Bi=new G,_s=new G,tf=new G,Ms=new G,ga=new G,xa=new G,lm=new G,nf=new G,sf=new G,rf=new G,af=new It,of=new It,lf=new It,Zs=class n{constructor(e=new G,t=new G,i=new G){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Bi.subVectors(e,t),s.cross(Bi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Bi.subVectors(s,t),_s.subVectors(i,t),tf.subVectors(e,t);let a=Bi.dot(Bi),o=Bi.dot(_s),c=Bi.dot(tf),l=_s.dot(_s),d=_s.dot(tf),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,p=(l*c-o*d)*f,m=(a*d-o*c)*f;return r.set(1-p-m,m,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Ms)===null?!1:Ms.x>=0&&Ms.y>=0&&Ms.x+Ms.y<=1}static getInterpolation(e,t,i,s,r,a,o,c){return this.getBarycoord(e,t,i,s,Ms)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ms.x),c.addScaledVector(a,Ms.y),c.addScaledVector(o,Ms.z),c)}static getInterpolatedAttribute(e,t,i,s,r,a){return af.setScalar(0),of.setScalar(0),lf.setScalar(0),af.fromBufferAttribute(e,t),of.fromBufferAttribute(e,i),lf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(af,r.x),a.addScaledVector(of,r.y),a.addScaledVector(lf,r.z),a}static isFrontFacing(e,t,i,s){return Bi.subVectors(i,t),_s.subVectors(e,t),Bi.cross(_s).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Bi.subVectors(this.c,this.b),_s.subVectors(this.a,this.b),Bi.cross(_s).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;ga.subVectors(s,i),xa.subVectors(r,i),nf.subVectors(e,i);let c=ga.dot(nf),l=xa.dot(nf);if(c<=0&&l<=0)return t.copy(i);sf.subVectors(e,s);let d=ga.dot(sf),h=xa.dot(sf);if(d>=0&&h<=d)return t.copy(s);let f=c*h-d*l;if(f<=0&&c>=0&&d<=0)return a=c/(c-d),t.copy(i).addScaledVector(ga,a);rf.subVectors(e,r);let p=ga.dot(rf),m=xa.dot(rf);if(m>=0&&p<=m)return t.copy(r);let x=p*l-c*m;if(x<=0&&l>=0&&m<=0)return o=l/(l-m),t.copy(i).addScaledVector(xa,o);let g=d*m-p*h;if(g<=0&&h-d>=0&&p-m>=0)return lm.subVectors(r,s),o=(h-d)/(h-d+(p-m)),t.copy(s).addScaledVector(lm,o);let u=1/(g+x+f);return a=x*u,o=f*u,t.copy(i).addScaledVector(ga,a).addScaledVector(xa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},s0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ys={h:0,s:0,l:0},ql={h:0,s:0,l:0};function cf(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var tt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,At.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=At.workingColorSpace){return this.r=e,this.g=t,this.b=i,At.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=At.workingColorSpace){if(e=Kf(e,1),t=yt(t,0,1),i=yt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=cf(a,r,e+1/3),this.g=cf(a,r,e),this.b=cf(a,r,e-1/3)}return At.colorSpaceToWorking(this,s),this}setStyle(e,t=Xt){function i(r){r!==void 0&&parseFloat(r)<1&&ot("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ot("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ot("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xt){let i=s0[e.toLowerCase()];return i!==void 0?this.setHex(i,t):ot("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ss(e.r),this.g=Ss(e.g),this.b=Ss(e.b),this}copyLinearToSRGB(e){return this.r=Sa(e.r),this.g=Sa(e.g),this.b=Sa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xt){return At.workingToColorSpace(Un.copy(this),e),Math.round(yt(Un.r*255,0,255))*65536+Math.round(yt(Un.g*255,0,255))*256+Math.round(yt(Un.b*255,0,255))}getHexString(e=Xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=At.workingColorSpace){At.workingToColorSpace(Un.copy(this),t);let i=Un.r,s=Un.g,r=Un.b,a=Math.max(i,s,r),o=Math.min(i,s,r),c,l,d=(o+a)/2;if(o===a)c=0,l=0;else{let h=a-o;switch(l=d<=.5?h/(a+o):h/(2-a-o),a){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=d,e}getRGB(e,t=At.workingColorSpace){return At.workingToColorSpace(Un.copy(this),t),e.r=Un.r,e.g=Un.g,e.b=Un.b,e}getStyle(e=Xt){At.workingToColorSpace(Un.copy(this),e);let t=Un.r,i=Un.g,s=Un.b;return e!==Xt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Ys),this.setHSL(Ys.h+e,Ys.s+t,Ys.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Ys),e.getHSL(ql);let i=Eo(Ys.h,ql.h,t),s=Eo(Ys.s,ql.s,t),r=Eo(Ys.l,ql.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Un=new tt;tt.NAMES=s0;var kx=0,es=class extends As{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:kx++}),this.uuid=zr(),this.name="",this.type="Material",this.blending=Ts,this.side=Es,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=pc,this.blendDst=uc,this.blendEquation=Js,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new tt(0,0,0),this.blendAlpha=0,this.depthFunc=Pr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ir,this.stencilZFail=Ir,this.stencilZPass=Ir,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){ot(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ot(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ts&&(i.blending=this.blending),this.side!==Es&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==pc&&(i.blendSrc=this.blendSrc),this.blendDst!==uc&&(i.blendDst=this.blendDst),this.blendEquation!==Js&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Pr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==wf&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ir&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Ir&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Ir&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Xn=class extends es{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=Df,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var yn=new G,Xl=new Fe,Px=0,fn=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Px++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=_f,this.updateRanges=[],this.gpuType=Ci,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Xl.fromBufferAttribute(this,t),Xl.applyMatrix3(e),this.setXY(t,Xl.x,Xl.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.applyMatrix3(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.applyMatrix4(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.applyNormalMatrix(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)yn.fromBufferAttribute(this,t),yn.transformDirection(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Ma(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Wn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ma(t,this.array)),t}setX(e,t){return this.normalized&&(t=Wn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ma(t,this.array)),t}setY(e,t){return this.normalized&&(t=Wn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ma(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Wn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ma(t,this.array)),t}setW(e,t){return this.normalized&&(t=Wn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Wn(t,this.array),i=Wn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Wn(t,this.array),i=Wn(i,this.array),s=Wn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Wn(t,this.array),i=Wn(i,this.array),s=Wn(s,this.array),r=Wn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==_f&&(e.usage=this.usage),e}};var Lo=class extends fn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Do=class extends fn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var at=class extends fn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Lx=0,Mi=new Tt,df=new Cn,va=new G,ai=new pn,bo=new pn,An=new G,_t=class n extends As{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Lx++}),this.uuid=zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zf(e)?Do:Lo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new xt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Mi.makeRotationFromQuaternion(e),this.applyMatrix4(Mi),this}rotateX(e){return Mi.makeRotationX(e),this.applyMatrix4(Mi),this}rotateY(e){return Mi.makeRotationY(e),this.applyMatrix4(Mi),this}rotateZ(e){return Mi.makeRotationZ(e),this.applyMatrix4(Mi),this}translate(e,t,i){return Mi.makeTranslation(e,t,i),this.applyMatrix4(Mi),this}scale(e,t,i){return Mi.makeScale(e,t,i),this.applyMatrix4(Mi),this}lookAt(e){return df.lookAt(e),df.updateMatrix(),this.applyMatrix4(df.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(va).negate(),this.translate(va.x,va.y,va.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new at(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ct("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];ai.setFromBufferAttribute(r),this.morphTargetsRelative?(An.addVectors(this.boundingBox.min,ai.min),this.boundingBox.expandByPoint(An),An.addVectors(this.boundingBox.max,ai.max),this.boundingBox.expandByPoint(An)):(this.boundingBox.expandByPoint(ai.min),this.boundingBox.expandByPoint(ai.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ct('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ct("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){let i=this.boundingSphere.center;if(ai.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];bo.setFromBufferAttribute(o),this.morphTargetsRelative?(An.addVectors(ai.min,bo.min),ai.expandByPoint(An),An.addVectors(ai.max,bo.max),ai.expandByPoint(An)):(ai.expandByPoint(bo.min),ai.expandByPoint(bo.max))}ai.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)An.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(An));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,d=o.count;l<d;l++)An.fromBufferAttribute(o,l),c&&(va.fromBufferAttribute(e,l),An.add(va)),s=Math.max(s,i.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ct('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ct("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new fn(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let k=0;k<i.count;k++)o[k]=new G,c[k]=new G;let l=new G,d=new G,h=new G,f=new Fe,p=new Fe,m=new Fe,x=new G,g=new G;function u(k,w,T){l.fromBufferAttribute(i,k),d.fromBufferAttribute(i,w),h.fromBufferAttribute(i,T),f.fromBufferAttribute(r,k),p.fromBufferAttribute(r,w),m.fromBufferAttribute(r,T),d.sub(l),h.sub(l),p.sub(f),m.sub(f);let C=1/(p.x*m.y-m.x*p.y);isFinite(C)&&(x.copy(d).multiplyScalar(m.y).addScaledVector(h,-p.y).multiplyScalar(C),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-m.x).multiplyScalar(C),o[k].add(x),o[w].add(x),o[T].add(x),c[k].add(g),c[w].add(g),c[T].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let k=0,w=v.length;k<w;++k){let T=v[k],C=T.start,N=T.count;for(let S=C,A=C+N;S<A;S+=3)u(e.getX(S+0),e.getX(S+1),e.getX(S+2))}let b=new G,y=new G,_=new G,M=new G;function R(k){_.fromBufferAttribute(s,k),M.copy(_);let w=o[k];b.copy(w),b.sub(_.multiplyScalar(_.dot(w))).normalize(),y.crossVectors(M,w);let C=y.dot(c[k])<0?-1:1;a.setXYZW(k,b.x,b.y,b.z,C)}for(let k=0,w=v.length;k<w;++k){let T=v[k],C=T.start,N=T.count;for(let S=C,A=C+N;S<A;S+=3)R(e.getX(S+0)),R(e.getX(S+1)),R(e.getX(S+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new fn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new G,r=new G,a=new G,o=new G,c=new G,l=new G,d=new G,h=new G;if(e)for(let f=0,p=e.count;f<p;f+=3){let m=e.getX(f+0),x=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,g),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(i,m),c.fromBufferAttribute(i,x),l.fromBufferAttribute(i,g),o.add(d),c.add(d),l.add(d),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(x,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),i.setXYZ(f+0,d.x,d.y,d.z),i.setXYZ(f+1,d.x,d.y,d.z),i.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)An.fromBufferAttribute(e,t),An.normalize(),e.setXYZ(t,An.x,An.y,An.z)}toNonIndexed(){function e(o,c){let l=o.array,d=o.itemSize,h=o.normalized,f=new l.constructor(c.length*d),p=0,m=0;for(let x=0,g=c.length;x<g;x++){o.isInterleavedBufferAttribute?p=c[x]*o.data.stride+o.offset:p=c[x]*d;for(let u=0;u<d;u++)f[m++]=l[p++]}return new fn(f,d,h)}if(this.index===null)return ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,i);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let d=0,h=l.length;d<h;d++){let f=l[d],p=e(f,i);c.push(p)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let c in i){let l=i[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],d=[];for(let h=0,f=l.length;h<f;h++){let p=l[h];d.push(p.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let l in s){let d=s[l];this.setAttribute(l,d.clone(t))}let r=e.morphAttributes;for(let l in r){let d=[],h=r[l];for(let f=0,p=h.length;f<p;f++)d.push(h[f].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,d=a.length;l<d;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},cm=new Tt,Rr=new Ia,Yl=new Ti,dm=new G,jl=new G,Zl=new G,Jl=new G,hf=new G,Kl=new G,hm=new G,Ql=new G,ht=class extends Cn{constructor(e=new _t,t=new Xn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Kl.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let d=o[c],h=r[c];d!==0&&(hf.fromBufferAttribute(h,e),a?Kl.addScaledVector(hf,d):Kl.addScaledVector(hf.sub(t),d))}t.add(Kl)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Yl.copy(i.boundingSphere),Yl.applyMatrix4(r),Rr.copy(e.ray).recast(e.near),!(Yl.containsPoint(Rr.origin)===!1&&(Rr.intersectSphere(Yl,dm)===null||Rr.origin.distanceToSquared(dm)>(e.far-e.near)**2))&&(cm.copy(r).invert(),Rr.copy(e.ray).applyMatrix4(cm),!(i.boundingBox!==null&&Rr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Rr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,x=f.length;m<x;m++){let g=f[m],u=a[g.materialIndex],v=Math.max(g.start,p.start),b=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let y=v,_=b;y<_;y+=3){let M=o.getX(y),R=o.getX(y+1),k=o.getX(y+2);s=ec(this,u,e,i,l,d,h,M,R,k),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=m,u=x;g<u;g+=3){let v=o.getX(g),b=o.getX(g+1),y=o.getX(g+2);s=ec(this,a,e,i,l,d,h,v,b,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,x=f.length;m<x;m++){let g=f[m],u=a[g.materialIndex],v=Math.max(g.start,p.start),b=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let y=v,_=b;y<_;y+=3){let M=y,R=y+1,k=y+2;s=ec(this,u,e,i,l,d,h,M,R,k),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),x=Math.min(c.count,p.start+p.count);for(let g=m,u=x;g<u;g+=3){let v=g,b=g+1,y=g+2;s=ec(this,a,e,i,l,d,h,v,b,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Dx(n,e,t,i,s,r,a,o){let c;if(e.side===Dn?c=i.intersectTriangle(a,r,s,!0,o):c=i.intersectTriangle(s,r,a,e.side===Es,o),c===null)return null;Ql.copy(o),Ql.applyMatrix4(n.matrixWorld);let l=t.ray.origin.distanceTo(Ql);return l<t.near||l>t.far?null:{distance:l,point:Ql.clone(),object:n}}function ec(n,e,t,i,s,r,a,o,c,l){n.getVertexPosition(o,jl),n.getVertexPosition(c,Zl),n.getVertexPosition(l,Jl);let d=Dx(n,e,t,i,jl,Zl,Jl,hm);if(d){let h=new G;Zs.getBarycoord(hm,jl,Zl,Jl,h),s&&(d.uv=Zs.getInterpolatedAttribute(s,o,c,l,h,new Fe)),r&&(d.uv1=Zs.getInterpolatedAttribute(r,o,c,l,h,new Fe)),a&&(d.normal=Zs.getInterpolatedAttribute(a,o,c,l,h,new G),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new G,materialIndex:0};Zs.getNormal(jl,Zl,Jl,f.normal),d.face=f,d.barycoord=h}return d}var ts=class n extends _t{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],d=[],h=[],f=0,p=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new at(l,3)),this.setAttribute("normal",new at(d,3)),this.setAttribute("uv",new at(h,2));function m(x,g,u,v,b,y,_,M,R,k,w){let T=y/R,C=_/k,N=y/2,S=_/2,A=M/2,P=R+1,U=k+1,F=0,O=0,H=new G;for(let z=0;z<U;z++){let $=z*C-S;for(let xe=0;xe<P;xe++){let Y=xe*T-N;H[x]=Y*v,H[g]=$*b,H[u]=A,l.push(H.x,H.y,H.z),H[x]=0,H[g]=0,H[u]=M>0?1:-1,d.push(H.x,H.y,H.z),h.push(xe/R),h.push(1-z/k),F+=1}}for(let z=0;z<k;z++)for(let $=0;$<R;$++){let xe=f+$+P*z,Y=f+$+P*(z+1),re=f+($+1)+P*(z+1),Le=f+($+1)+P*z;c.push(xe,Y,Le),c.push(Y,re,Le),O+=6}o.addGroup(p,O,w),p+=O,f+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Hr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Vn(n){let e={};for(let t=0;t<n.length;t++){let i=Hr(n[t]);for(let s in i)e[s]=i[s]}return e}function Nx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Qf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:At.workingColorSpace}var Vd={clone:Hr,merge:Vn},Fx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ux=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Qt=class extends es{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Fx,this.fragmentShader=Ux,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Hr(e.uniforms),this.uniformsGroups=Nx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},No=class extends Cn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Tt,this.projectionMatrix=new Tt,this.projectionMatrixInverse=new Tt,this.coordinateSystem=zi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},js=new G,fm=new Fe,pm=new Fe,Kt=class extends No{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ra*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(So*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ra*2*Math.atan(Math.tan(So*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){js.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(js.x,js.y).multiplyScalar(-e/js.z),js.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(js.x,js.y).multiplyScalar(-e/js.z)}getViewSize(e,t){return this.getViewBounds(e,fm,pm),t.subVectors(pm,fm)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(So*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*i/l,s*=a.width/c,i*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ba=-90,ya=1,yc=class extends Cn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Kt(ba,ya,e,t);s.layers=this.layers,this.add(s);let r=new Kt(ba,ya,e,t);r.layers=this.layers,this.add(r);let a=new Kt(ba,ya,e,t);a.layers=this.layers,this.add(a);let o=new Kt(ba,ya,e,t);o.layers=this.layers,this.add(o);let c=new Kt(ba,ya,e,t);c.layers=this.layers,this.add(c);let l=new Kt(ba,ya,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===zi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Io)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,d]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,c),e.setRenderTarget(i,4,s),e.render(t,l),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,f,p),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},Fo=class extends On{constructor(e=[],t=sr,i,s,r,a,o,c,l,d){super(e,t,i,s,r,a,o,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Uo=class extends oi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Fo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ts(5,5,5),r=new Qt({name:"CubemapFromEquirect",uniforms:Hr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Dn,blending:is});r.uniforms.tEquirect.value=t;let a=new ht(s,r),o=t.minFilter;return t.minFilter===Hn&&(t.minFilter=Ut),new yc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},wt=class extends Cn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ox={type:"move"},ka=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new wt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new wt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new wt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,i),u=this._getHandJoint(l,x);g!==null&&(u.matrix.fromArray(g.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=g.radius),u.visible=g!==null}let d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=d.position.distanceTo(h.position),p=.02,m=.005;l.inputState.pinching&&f>p+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=p-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ox)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new wt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Oo=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new tt(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ai=class extends Cn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new li,this.environmentIntensity=1,this.environmentRotation=new li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Bn=class extends On{constructor(e=null,t=1,i=1,s,r,a,o,c,l=Rn,d=Rn,h,f){super(null,a,o,c,l,d,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Bo=class extends fn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},wa=new Tt,um=new Tt,tc=[],mm=new pn,Bx=new Tt,yo=new ht,wo=new Ti,zo=class extends ht{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Bo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Bx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new pn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,wa),mm.copy(e.boundingBox).applyMatrix4(wa),this.boundingBox.union(mm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ti),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,wa),wo.copy(e.boundingSphere).applyMatrix4(wa),this.boundingSphere.union(wo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(yo.geometry=this.geometry,yo.material=this.material,yo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),wo.copy(this.boundingSphere),wo.applyMatrix4(i),e.ray.intersectsSphere(wo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,wa),um.multiplyMatrices(i,wa),yo.matrixWorld=um,yo.raycast(e,tc);for(let a=0,o=tc.length;a<o;a++){let c=tc[a];c.instanceId=r,c.object=this,t.push(c)}tc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Bo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Bn(new Float32Array(s*this.count),s,this.count,ar,Ci));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<i.length;l++)a+=i[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;r[c]=o,r.set(i,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ff=new G,zx=new G,Hx=new xt,Ki=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=ff.subVectors(i,t).cross(zx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(ff),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Hx.getNormalMatrix(e),s=this.coplanarPoint(ff).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Cr=new Ti,Vx=new Fe(.5,.5),nc=new G,Pa=class{constructor(e=new Ki,t=new Ki,i=new Ki,s=new Ki,r=new Ki,a=new Ki){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=zi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],d=r[4],h=r[5],f=r[6],p=r[7],m=r[8],x=r[9],g=r[10],u=r[11],v=r[12],b=r[13],y=r[14],_=r[15];if(s[0].setComponents(l-a,p-d,u-m,_-v).normalize(),s[1].setComponents(l+a,p+d,u+m,_+v).normalize(),s[2].setComponents(l+o,p+h,u+x,_+b).normalize(),s[3].setComponents(l-o,p-h,u-x,_-b).normalize(),i)s[4].setComponents(c,f,g,y).normalize(),s[5].setComponents(l-c,p-f,u-g,_-y).normalize();else if(s[4].setComponents(l-c,p-f,u-g,_-y).normalize(),t===zi)s[5].setComponents(l+c,p+f,u+g,_+y).normalize();else if(t===Io)s[5].setComponents(c,f,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Cr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Cr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Cr)}intersectsSprite(e){Cr.center.set(0,0,0);let t=Vx.distanceTo(e.center);return Cr.radius=.7071067811865476+t,Cr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Cr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(nc.x=s.normal.x>0?e.max.x:e.min.x,nc.y=s.normal.y>0?e.max.y:e.min.y,nc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(nc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ci=class extends es{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new tt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},wc=new G,_c=new G,gm=new Tt,_o=new Ia,ic=new Ti,pf=new G,xm=new G,ns=class extends Cn{constructor(e=new _t,t=new ci){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)wc.fromBufferAttribute(t,s-1),_c.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=wc.distanceTo(_c);e.setAttribute("lineDistance",new at(i,1))}else ot("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ic.copy(i.boundingSphere),ic.applyMatrix4(s),ic.radius+=r,e.ray.intersectsSphere(ic)===!1)return;gm.copy(s).invert(),_o.copy(e.ray).applyMatrix4(gm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,d=i.index,f=i.attributes.position;if(d!==null){let p=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=l){let u=d.getX(x),v=d.getX(x+1),b=sc(this,e,_o,c,u,v,x);b&&t.push(b)}if(this.isLineLoop){let x=d.getX(m-1),g=d.getX(p),u=sc(this,e,_o,c,x,g,m-1);u&&t.push(u)}}else{let p=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=l){let u=sc(this,e,_o,c,x,x+1,x);u&&t.push(u)}if(this.isLineLoop){let x=sc(this,e,_o,c,m-1,p,m-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function sc(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(wc.fromBufferAttribute(o,s),_c.fromBufferAttribute(o,r),t.distanceSqToSegment(wc,_c,pf,xm)>i)return;pf.applyMatrix4(n.matrixWorld);let l=e.ray.origin.distanceTo(pf);if(!(l<e.near||l>e.far))return{distance:l,point:xm.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var vm=new G,bm=new G,Ho=class extends ns{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)vm.fromBufferAttribute(t,s),bm.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+vm.distanceTo(bm);e.setAttribute("lineDistance",new at(i,1))}else ot("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var La=class extends es{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new tt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ym=new Tt,Mf=new Ia,rc=new Ti,ac=new G,Vo=class extends Cn{constructor(e=new _t,t=new La){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),rc.copy(i.boundingSphere),rc.applyMatrix4(s),rc.radius+=r,e.ray.intersectsSphere(rc)===!1)return;ym.copy(s).invert(),Mf.copy(e.ray).applyMatrix4(ym);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,h=i.attributes.position;if(l!==null){let f=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let m=f,x=p;m<x;m++){let g=l.getX(m);ac.fromBufferAttribute(h,g),wm(ac,g,c,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let m=f,x=p;m<x;m++)ac.fromBufferAttribute(h,m),wm(ac,m,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function wm(n,e,t,i,s,r,a){let o=Mf.distanceSqToPoint(n);if(o<t){let c=new G;Mf.closestPointToPoint(n,c),c.applyMatrix4(i);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var zn=class extends On{constructor(e,t,i,s,r,a,o,c,l){super(e,t,i,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ks=class extends On{constructor(e,t,i=$i,s,r,a,o=Rn,c=Rn,l,d=Qi,h=1){if(d!==Qi&&d!==rr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,c,d,i,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ca(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Mc=class extends Ks{constructor(e,t=$i,i=sr,s,r,a=Rn,o=Rn,c,l=Qi){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,s,r,a,o,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Go=class extends On{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},$o=class n extends _t{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],d=t/2,h=Math.PI/2*e,f=t,p=2*h+f,m=i*2+r,x=s+1,g=new G,u=new G;for(let v=0;v<=m;v++){let b=0,y=0,_=0,M=0;if(v<=i){let w=v/i,T=w*Math.PI/2;y=-d-e*Math.cos(T),_=e*Math.sin(T),M=-e*Math.cos(T),b=w*h}else if(v<=i+r){let w=(v-i)/r;y=-d+w*t,_=e,M=0,b=h+w*f}else{let w=(v-i-r)/i,T=w*Math.PI/2;y=d+e*Math.sin(T),_=e*Math.cos(T),M=e*Math.sin(T),b=h+f+w*h}let R=Math.max(0,Math.min(1,b/p)),k=0;v===0?k=.5/s:v===m&&(k=-.5/s);for(let w=0;w<=s;w++){let T=w/s,C=T*Math.PI*2,N=Math.sin(C),S=Math.cos(C);u.x=-_*S,u.y=y,u.z=_*N,o.push(u.x,u.y,u.z),g.set(-_*S,M,_*N),g.normalize(),c.push(g.x,g.y,g.z),l.push(T+k,R)}if(v>0){let w=(v-1)*x;for(let T=0;T<s;T++){let C=w+T,N=w+T+1,S=v*x+T,A=v*x+T+1;a.push(C,N,S),a.push(N,A,S)}}}this.setIndex(a),this.setAttribute("position",new at(o,3)),this.setAttribute("normal",new at(c,3)),this.setAttribute("uv",new at(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Wo=class n extends _t{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],c=[],l=new G,d=new Fe;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let h=0,f=3;h<=t;h++,f+=3){let p=i+h/t*s;l.x=e*Math.cos(p),l.y=e*Math.sin(p),a.push(l.x,l.y,l.z),o.push(0,0,1),d.x=(a[f]/e+1)/2,d.y=(a[f+1]/e+1)/2,c.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new at(a,3)),this.setAttribute("normal",new at(o,3)),this.setAttribute("uv",new at(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Qs=class n extends _t{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],f=[],p=[],m=0,x=[],g=i/2,u=0;v(),a===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(d),this.setAttribute("position",new at(h,3)),this.setAttribute("normal",new at(f,3)),this.setAttribute("uv",new at(p,2));function v(){let y=new G,_=new G,M=0,R=(t-e)/i;for(let k=0;k<=r;k++){let w=[],T=k/r,C=T*(t-e)+e;for(let N=0;N<=s;N++){let S=N/s,A=S*c+o,P=Math.sin(A),U=Math.cos(A);_.x=C*P,_.y=-T*i+g,_.z=C*U,h.push(_.x,_.y,_.z),y.set(P,R,U).normalize(),f.push(y.x,y.y,y.z),p.push(S,1-T),w.push(m++)}x.push(w)}for(let k=0;k<s;k++)for(let w=0;w<r;w++){let T=x[w][k],C=x[w+1][k],N=x[w+1][k+1],S=x[w][k+1];(e>0||w!==0)&&(d.push(T,C,S),M+=3),(t>0||w!==r-1)&&(d.push(C,N,S),M+=3)}l.addGroup(u,M,0),u+=M}function b(y){let _=m,M=new Fe,R=new G,k=0,w=y===!0?e:t,T=y===!0?1:-1;for(let N=1;N<=s;N++)h.push(0,g*T,0),f.push(0,T,0),p.push(.5,.5),m++;let C=m;for(let N=0;N<=s;N++){let A=N/s*c+o,P=Math.cos(A),U=Math.sin(A);R.x=w*U,R.y=g*T,R.z=w*P,h.push(R.x,R.y,R.z),f.push(0,T,0),M.x=P*.5+.5,M.y=U*.5*T+.5,p.push(M.x,M.y),m++}for(let N=0;N<s;N++){let S=_+N,A=C+N;y===!0?d.push(A,A+1,S):d.push(A+1,A,S),k+=3}l.addGroup(u,k,y===!0?1:2),u+=k}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},qo=class n extends Qs{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var di=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ot("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=i[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===a)return s/(r-1);let d=i[s],f=i[s+1]-d,p=(a-d)/f;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Fe:new G);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new G,s=[],r=[],a=[],o=new G,c=new Tt;for(let p=0;p<=e;p++){let m=p/e;s[p]=this.getTangentAt(m,new G)}r[0]=new G,a[0]=new G;let l=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);d<=l&&(l=d,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),f<=l&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(yt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(c.makeRotationAxis(o,m))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(yt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let m=1;m<=e;m++)r[m].applyMatrix4(c.makeRotationAxis(s[m],p*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Da=class extends di{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new Fe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=c-this.aX,p=l-this.aY;c=f*d-p*h+this.aX,l=f*h+p*d+this.aY}return i.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Sc=class extends Da{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function ep(){let n=0,e=0,t=0,i=0;function s(r,a,o,c){n=r,e=o,t=-3*r+3*a-2*o-c,i=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,d,h){let f=(a-r)/l-(o-r)/(l+d)+(o-a)/d,p=(o-a)/d-(c-a)/(d+h)+(c-o)/h;f*=d,p*=d,s(a,o,f,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var oc=new G,uf=new ep,mf=new ep,gf=new ep,Ec=class extends di{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new G){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,d;this.closed||o>0?l=s[(o-1)%r]:(oc.subVectors(s[0],s[1]).add(s[0]),l=oc);let h=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(oc.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=oc),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(l.distanceToSquared(h),p),x=Math.pow(h.distanceToSquared(f),p),g=Math.pow(f.distanceToSquared(d),p);x<1e-4&&(x=1),m<1e-4&&(m=x),g<1e-4&&(g=x),uf.initNonuniformCatmullRom(l.x,h.x,f.x,d.x,m,x,g),mf.initNonuniformCatmullRom(l.y,h.y,f.y,d.y,m,x,g),gf.initNonuniformCatmullRom(l.z,h.z,f.z,d.z,m,x,g)}else this.curveType==="catmullrom"&&(uf.initCatmullRom(l.x,h.x,f.x,d.x,this.tension),mf.initCatmullRom(l.y,h.y,f.y,d.y,this.tension),gf.initCatmullRom(l.z,h.z,f.z,d.z,this.tension));return i.set(uf.calc(c),mf.calc(c),gf.calc(c)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new G().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function _m(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,c=n*o;return(2*t-2*i+r+a)*c+(-3*t+3*i-2*r-a)*o+r*n+t}function Gx(n,e){let t=1-n;return t*t*e}function $x(n,e){return 2*(1-n)*n*e}function Wx(n,e){return n*n*e}function To(n,e,t,i){return Gx(n,e)+$x(n,t)+Wx(n,i)}function qx(n,e){let t=1-n;return t*t*t*e}function Xx(n,e){let t=1-n;return 3*t*t*n*e}function Yx(n,e){return 3*(1-n)*n*n*e}function jx(n,e){return n*n*n*e}function Ao(n,e,t,i,s){return qx(n,e)+Xx(n,t)+Yx(n,i)+jx(n,s)}var Xo=class extends di{constructor(e=new Fe,t=new Fe,i=new Fe,s=new Fe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Fe){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Ao(e,s.x,r.x,a.x,o.x),Ao(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Tc=class extends di{constructor(e=new G,t=new G,i=new G,s=new G){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new G){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Ao(e,s.x,r.x,a.x,o.x),Ao(e,s.y,r.y,a.y,o.y),Ao(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Yo=class extends di{constructor(e=new Fe,t=new Fe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Fe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Fe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ac=class extends di{constructor(e=new G,t=new G){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new G){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},jo=class extends di{constructor(e=new Fe,t=new Fe,i=new Fe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Fe){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(To(e,s.x,r.x,a.x),To(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Rc=class extends di{constructor(e=new G,t=new G,i=new G){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new G){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(To(e,s.x,r.x,a.x),To(e,s.y,r.y,a.y),To(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Zo=class extends di{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Fe){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return i.set(_m(o,c.x,l.x,d.x,h.x),_m(o,c.y,l.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Fe().fromArray(s))}return this}},Sf=Object.freeze({__proto__:null,ArcCurve:Sc,CatmullRomCurve3:Ec,CubicBezierCurve:Xo,CubicBezierCurve3:Tc,EllipseCurve:Da,LineCurve:Yo,LineCurve3:Ac,QuadraticBezierCurve:jo,QuadraticBezierCurve3:Rc,SplineCurve:Zo}),Cc=class extends di{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Sf[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){let d=c[l];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new Sf[s.type]().fromJSON(s))}return this}},Jo=class extends Cc{constructor(e){super(),this.type="Path",this.currentPoint=new Fe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Yo(this.currentPoint.clone(),new Fe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new jo(this.currentPoint.clone(),new Fe(e,t),new Fe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new Xo(this.currentPoint.clone(),new Fe(e,t),new Fe(i,s),new Fe(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Zo(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+o,t+c,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,c){let l=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+l,t+d,i,s,r,a,o,c),this}absellipse(e,t,i,s,r,a,o,c){let l=new Da(e,t,i,s,r,a,o,c);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let d=l.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},er=class extends Jo{constructor(e){super(e),this.uuid=zr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new Jo().fromJSON(s))}return this}};function Zx(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=r0(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(i&&(r=tv(n,e,r,t)),n.length>80*t){o=n[0],c=n[1];let d=o,h=c;for(let f=t;f<s;f+=t){let p=n[f],m=n[f+1];p<o&&(o=p),m<c&&(c=m),p>d&&(d=p),m>h&&(h=m)}l=Math.max(d-o,h-c),l=l!==0?32767/l:0}return Ko(r,a,t,o,c,l,0),a}function r0(n,e,t,i,s){let r;if(s===fv(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=Mm(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=Mm(a/i|0,n[a],n[a+1],r);return r&&Na(r,r.next)&&(el(r),r=r.next),r}function Dr(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Na(t,t.next)||sn(t.prev,t,t.next)===0)){if(el(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Ko(n,e,t,i,s,r,a){if(!n)return;!a&&r&&av(n,i,s,r);let o=n;for(;n.prev!==n.next;){let c=n.prev,l=n.next;if(r?Kx(n,i,s,r):Jx(n)){e.push(c.i,n.i,l.i),el(n),n=l.next,o=l.next;continue}if(n=l,n===o){a?a===1?(n=Qx(Dr(n),e),Ko(n,e,t,i,s,r,2)):a===2&&ev(n,e,t,i,s,r):Ko(Dr(n),e,t,i,s,r,1);break}}}function Jx(n){let e=n.prev,t=n,i=n.next;if(sn(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,c=t.y,l=i.y,d=Math.min(s,r,a),h=Math.min(o,c,l),f=Math.max(s,r,a),p=Math.max(o,c,l),m=i.next;for(;m!==e;){if(m.x>=d&&m.x<=f&&m.y>=h&&m.y<=p&&Mo(s,o,r,c,a,l,m.x,m.y)&&sn(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Kx(n,e,t,i){let s=n.prev,r=n,a=n.next;if(sn(s,r,a)>=0)return!1;let o=s.x,c=r.x,l=a.x,d=s.y,h=r.y,f=a.y,p=Math.min(o,c,l),m=Math.min(d,h,f),x=Math.max(o,c,l),g=Math.max(d,h,f),u=Ef(p,m,e,t,i),v=Ef(x,g,e,t,i),b=n.prevZ,y=n.nextZ;for(;b&&b.z>=u&&y&&y.z<=v;){if(b.x>=p&&b.x<=x&&b.y>=m&&b.y<=g&&b!==s&&b!==a&&Mo(o,d,c,h,l,f,b.x,b.y)&&sn(b.prev,b,b.next)>=0||(b=b.prevZ,y.x>=p&&y.x<=x&&y.y>=m&&y.y<=g&&y!==s&&y!==a&&Mo(o,d,c,h,l,f,y.x,y.y)&&sn(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;b&&b.z>=u;){if(b.x>=p&&b.x<=x&&b.y>=m&&b.y<=g&&b!==s&&b!==a&&Mo(o,d,c,h,l,f,b.x,b.y)&&sn(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;y&&y.z<=v;){if(y.x>=p&&y.x<=x&&y.y>=m&&y.y<=g&&y!==s&&y!==a&&Mo(o,d,c,h,l,f,y.x,y.y)&&sn(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function Qx(n,e){let t=n;do{let i=t.prev,s=t.next.next;!Na(i,s)&&o0(i,t,t.next,s)&&Qo(i,s)&&Qo(s,i)&&(e.push(i.i,t.i,s.i),el(t),el(t.next),t=n=s),t=t.next}while(t!==n);return Dr(t)}function ev(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&cv(a,o)){let c=l0(a,o);a=Dr(a,a.next),c=Dr(c,c.next),Ko(a,e,t,i,s,r,0),Ko(c,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function tv(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,c=r<a-1?e[r+1]*i:n.length,l=r0(n,o,c,i,!1);l===l.next&&(l.steiner=!0),s.push(lv(l))}s.sort(nv);for(let r=0;r<s.length;r++)t=iv(s[r],t);return t}function nv(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function iv(n,e){let t=sv(n,e);if(!t)return e;let i=l0(t,n);return Dr(i,i.next),Dr(t,t.next)}function sv(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(Na(n,t))return t;do{if(Na(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let h=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,c=a.x,l=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=c&&i!==t.x&&a0(s<l?i:r,s,c,l,s<l?r:i,s,t.x,t.y)){let h=Math.abs(s-t.y)/(i-t.x);Qo(t,n)&&(h<d||h===d&&(t.x>a.x||t.x===a.x&&rv(a,t)))&&(a=t,d=h)}t=t.next}while(t!==o);return a}function rv(n,e){return sn(n.prev,n,e.prev)<0&&sn(e.next,n,n.next)<0}function av(n,e,t,i){let s=n;do s.z===0&&(s.z=Ef(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,ov(s)}function ov(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let l=0;l<t&&(o++,a=a.nextZ,!!a);l++);let c=t;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Ef(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function lv(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function a0(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function Mo(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&a0(n,e,t,i,s,r,a,o)}function cv(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!dv(n,e)&&(Qo(n,e)&&Qo(e,n)&&hv(n,e)&&(sn(n.prev,n,e.prev)||sn(n,e.prev,e))||Na(n,e)&&sn(n.prev,n,n.next)>0&&sn(e.prev,e,e.next)>0)}function sn(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Na(n,e){return n.x===e.x&&n.y===e.y}function o0(n,e,t,i){let s=cc(sn(n,e,t)),r=cc(sn(n,e,i)),a=cc(sn(t,i,n)),o=cc(sn(t,i,e));return!!(s!==r&&a!==o||s===0&&lc(n,t,e)||r===0&&lc(n,i,e)||a===0&&lc(t,n,i)||o===0&&lc(t,e,i))}function lc(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function cc(n){return n>0?1:n<0?-1:0}function dv(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&o0(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Qo(n,e){return sn(n.prev,n,n.next)<0?sn(n,e,n.next)>=0&&sn(n,n.prev,e)>=0:sn(n,e,n.prev)<0||sn(n,n.next,e)<0}function hv(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function l0(n,e){let t=Tf(n.i,n.x,n.y),i=Tf(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Mm(n,e,t,i){let s=Tf(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function el(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Tf(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function fv(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Af=class{static triangulate(e,t,i=2){return Zx(e,t,i)}},kr=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Sm(e),Em(i,e);let a=e.length;t.forEach(Sm);for(let c=0;c<t.length;c++)s.push(a),a+=t[c].length,Em(i,t[c]);let o=Af.triangulate(i,s);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function Sm(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Em(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var Nr=class n extends _t{constructor(e=new er([new Fe(.5,.5),new Fe(-.5,.5),new Fe(-.5,-.5),new Fe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,c=e.length;o<c;o++){let l=e[o];a(l)}this.setAttribute("position",new at(s,3)),this.setAttribute("uv",new at(r,2)),this.computeVertexNormals();function a(o){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:p-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,u=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:pv,b,y=!1,_,M,R,k;if(u){b=u.getSpacedPoints(d),y=!0,f=!1;let Q=u.isCatmullRomCurve3?u.closed:!1;_=u.computeFrenetFrames(d,Q),M=new G,R=new G,k=new G}f||(g=0,p=0,m=0,x=0);let w=o.extractPoints(l),T=w.shape,C=w.holes;if(!kr.isClockWise(T)){T=T.reverse();for(let Q=0,be=C.length;Q<be;Q++){let ge=C[Q];kr.isClockWise(ge)&&(C[Q]=ge.reverse())}}function S(Q){let ge=10000000000000001e-36,Ie=Q[0];for(let B=1;B<=Q.length;B++){let Ze=B%Q.length,Ce=Q[Ze],ee=Ce.x-Ie.x,ae=Ce.y-Ie.y,L=ee*ee+ae*ae,I=Math.max(Math.abs(Ce.x),Math.abs(Ce.y),Math.abs(Ie.x),Math.abs(Ie.y)),W=ge*I*I;if(L<=W){Q.splice(Ze,1),B--;continue}Ie=Ce}}S(T),C.forEach(S);let A=C.length,P=T;for(let Q=0;Q<A;Q++){let be=C[Q];T=T.concat(be)}function U(Q,be,ge){return be||ct("ExtrudeGeometry: vec does not exist"),Q.clone().addScaledVector(be,ge)}let F=T.length;function O(Q,be,ge){let Ie,B,Ze,Ce=Q.x-be.x,ee=Q.y-be.y,ae=ge.x-Q.x,L=ge.y-Q.y,I=Ce*Ce+ee*ee,W=Ce*L-ee*ae;if(Math.abs(W)>Number.EPSILON){let oe=Math.sqrt(I),we=Math.sqrt(ae*ae+L*L),de=be.x-ee/oe,Ge=be.y+Ce/oe,ke=ge.x-L/we,qe=ge.y+ae/we,st=((ke-de)*L-(qe-Ge)*ae)/(Ce*L-ee*ae);Ie=de+Ce*st-Q.x,B=Ge+ee*st-Q.y;let Ae=Ie*Ie+B*B;if(Ae<=2)return new Fe(Ie,B);Ze=Math.sqrt(Ae/2)}else{let oe=!1;Ce>Number.EPSILON?ae>Number.EPSILON&&(oe=!0):Ce<-Number.EPSILON?ae<-Number.EPSILON&&(oe=!0):Math.sign(ee)===Math.sign(L)&&(oe=!0),oe?(Ie=-ee,B=Ce,Ze=Math.sqrt(I)):(Ie=Ce,B=ee,Ze=Math.sqrt(I/2))}return new Fe(Ie/Ze,B/Ze)}let H=[];for(let Q=0,be=P.length,ge=be-1,Ie=Q+1;Q<be;Q++,ge++,Ie++)ge===be&&(ge=0),Ie===be&&(Ie=0),H[Q]=O(P[Q],P[ge],P[Ie]);let z=[],$,xe=H.concat();for(let Q=0,be=A;Q<be;Q++){let ge=C[Q];$=[];for(let Ie=0,B=ge.length,Ze=B-1,Ce=Ie+1;Ie<B;Ie++,Ze++,Ce++)Ze===B&&(Ze=0),Ce===B&&(Ce=0),$[Ie]=O(ge[Ie],ge[Ze],ge[Ce]);z.push($),xe=xe.concat($)}let Y;if(g===0)Y=kr.triangulateShape(P,C);else{let Q=[],be=[];for(let ge=0;ge<g;ge++){let Ie=ge/g,B=p*Math.cos(Ie*Math.PI/2),Ze=m*Math.sin(Ie*Math.PI/2)+x;for(let Ce=0,ee=P.length;Ce<ee;Ce++){let ae=U(P[Ce],H[Ce],Ze);ue(ae.x,ae.y,-B),Ie===0&&Q.push(ae)}for(let Ce=0,ee=A;Ce<ee;Ce++){let ae=C[Ce];$=z[Ce];let L=[];for(let I=0,W=ae.length;I<W;I++){let oe=U(ae[I],$[I],Ze);ue(oe.x,oe.y,-B),Ie===0&&L.push(oe)}Ie===0&&be.push(L)}}Y=kr.triangulateShape(Q,be)}let re=Y.length,Le=m+x;for(let Q=0;Q<F;Q++){let be=f?U(T[Q],xe[Q],Le):T[Q];y?(R.copy(_.normals[0]).multiplyScalar(be.x),M.copy(_.binormals[0]).multiplyScalar(be.y),k.copy(b[0]).add(R).add(M),ue(k.x,k.y,k.z)):ue(be.x,be.y,0)}for(let Q=1;Q<=d;Q++)for(let be=0;be<F;be++){let ge=f?U(T[be],xe[be],Le):T[be];y?(R.copy(_.normals[Q]).multiplyScalar(ge.x),M.copy(_.binormals[Q]).multiplyScalar(ge.y),k.copy(b[Q]).add(R).add(M),ue(k.x,k.y,k.z)):ue(ge.x,ge.y,h/d*Q)}for(let Q=g-1;Q>=0;Q--){let be=Q/g,ge=p*Math.cos(be*Math.PI/2),Ie=m*Math.sin(be*Math.PI/2)+x;for(let B=0,Ze=P.length;B<Ze;B++){let Ce=U(P[B],H[B],Ie);ue(Ce.x,Ce.y,h+ge)}for(let B=0,Ze=C.length;B<Ze;B++){let Ce=C[B];$=z[B];for(let ee=0,ae=Ce.length;ee<ae;ee++){let L=U(Ce[ee],$[ee],Ie);y?ue(L.x,L.y+b[d-1].y,b[d-1].x+ge):ue(L.x,L.y,h+ge)}}}j(),ie();function j(){let Q=s.length/3;if(f){let be=0,ge=F*be;for(let Ie=0;Ie<re;Ie++){let B=Y[Ie];Me(B[2]+ge,B[1]+ge,B[0]+ge)}be=d+g*2,ge=F*be;for(let Ie=0;Ie<re;Ie++){let B=Y[Ie];Me(B[0]+ge,B[1]+ge,B[2]+ge)}}else{for(let be=0;be<re;be++){let ge=Y[be];Me(ge[2],ge[1],ge[0])}for(let be=0;be<re;be++){let ge=Y[be];Me(ge[0]+F*d,ge[1]+F*d,ge[2]+F*d)}}i.addGroup(Q,s.length/3-Q,0)}function ie(){let Q=s.length/3,be=0;Z(P,be),be+=P.length;for(let ge=0,Ie=C.length;ge<Ie;ge++){let B=C[ge];Z(B,be),be+=B.length}i.addGroup(Q,s.length/3-Q,1)}function Z(Q,be){let ge=Q.length;for(;--ge>=0;){let Ie=ge,B=ge-1;B<0&&(B=Q.length-1);for(let Ze=0,Ce=d+g*2;Ze<Ce;Ze++){let ee=F*Ze,ae=F*(Ze+1),L=be+Ie+ee,I=be+B+ee,W=be+B+ae,oe=be+Ie+ae;Ue(L,I,W,oe)}}}function ue(Q,be,ge){c.push(Q),c.push(be),c.push(ge)}function Me(Q,be,ge){me(Q),me(be),me(ge);let Ie=s.length/3,B=v.generateTopUV(i,s,Ie-3,Ie-2,Ie-1);Te(B[0]),Te(B[1]),Te(B[2])}function Ue(Q,be,ge,Ie){me(Q),me(be),me(Ie),me(be),me(ge),me(Ie);let B=s.length/3,Ze=v.generateSideWallUV(i,s,B-6,B-3,B-2,B-1);Te(Ze[0]),Te(Ze[1]),Te(Ze[3]),Te(Ze[1]),Te(Ze[2]),Te(Ze[3])}function me(Q){s.push(c[Q*3+0]),s.push(c[Q*3+1]),s.push(c[Q*3+2])}function Te(Q){r.push(Q.x),r.push(Q.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return uv(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Sf[s.type]().fromJSON(s)),new n(i,e.options)}},pv={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],c=e[i*3+1],l=e[s*3],d=e[s*3+1];return[new Fe(r,a),new Fe(o,c),new Fe(l,d)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],c=e[t*3+2],l=e[i*3],d=e[i*3+1],h=e[i*3+2],f=e[s*3],p=e[s*3+1],m=e[s*3+2],x=e[r*3],g=e[r*3+1],u=e[r*3+2];return Math.abs(o-d)<Math.abs(a-l)?[new Fe(a,1-c),new Fe(l,1-h),new Fe(f,1-m),new Fe(x,1-u)]:[new Fe(o,1-c),new Fe(d,1-h),new Fe(p,1-m),new Fe(g,1-u)]}};function uv(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var hi=class n extends _t{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),c=Math.floor(s),l=o+1,d=c+1,h=e/o,f=t/c,p=[],m=[],x=[],g=[];for(let u=0;u<d;u++){let v=u*f-a;for(let b=0;b<l;b++){let y=b*h-r;m.push(y,-v,0),x.push(0,0,1),g.push(b/o),g.push(1-u/c)}}for(let u=0;u<c;u++)for(let v=0;v<o;v++){let b=v+l*u,y=v+l*(u+1),_=v+1+l*(u+1),M=v+1+l*u;p.push(b,y,M),p.push(y,_,M)}this.setIndex(p),this.setAttribute("position",new at(m,3)),this.setAttribute("normal",new at(x,3)),this.setAttribute("uv",new at(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Hi=class n extends _t{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],c=[],l=[],d=[],h=e,f=(t-e)/s,p=new G,m=new Fe;for(let x=0;x<=s;x++){for(let g=0;g<=i;g++){let u=r+g/i*a;p.x=h*Math.cos(u),p.y=h*Math.sin(u),c.push(p.x,p.y,p.z),l.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,d.push(m.x,m.y)}h+=f}for(let x=0;x<s;x++){let g=x*(i+1);for(let u=0;u<i;u++){let v=u+g,b=v,y=v+i+1,_=v+i+2,M=v+1;o.push(b,y,M),o.push(y,_,M)}}this.setIndex(o),this.setAttribute("position",new at(c,3)),this.setAttribute("normal",new at(l,3)),this.setAttribute("uv",new at(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var fi=class n extends _t{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let c=Math.min(a+o,Math.PI),l=0,d=[],h=new G,f=new G,p=[],m=[],x=[],g=[];for(let u=0;u<=i;u++){let v=[],b=u/i,y=0;u===0&&a===0?y=.5/t:u===i&&c===Math.PI&&(y=-.5/t);for(let _=0;_<=t;_++){let M=_/t;h.x=-e*Math.cos(s+M*r)*Math.sin(a+b*o),h.y=e*Math.cos(a+b*o),h.z=e*Math.sin(s+M*r)*Math.sin(a+b*o),m.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),g.push(M+y,1-b),v.push(l++)}d.push(v)}for(let u=0;u<i;u++)for(let v=0;v<t;v++){let b=d[u][v+1],y=d[u][v],_=d[u+1][v],M=d[u+1][v+1];(u!==0||a>0)&&p.push(b,y,M),(u!==i-1||c<Math.PI)&&p.push(y,_,M)}this.setIndex(p),this.setAttribute("position",new at(m,3)),this.setAttribute("normal",new at(x,3)),this.setAttribute("uv",new at(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Fr=class n extends _t{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],c=[],l=[],d=new G,h=new G,f=new G;for(let p=0;p<=i;p++)for(let m=0;m<=s;m++){let x=m/s*r,g=p/i*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(x),h.y=(e+t*Math.cos(g))*Math.sin(x),h.z=t*Math.sin(g),o.push(h.x,h.y,h.z),d.x=e*Math.cos(x),d.y=e*Math.sin(x),f.subVectors(h,d).normalize(),c.push(f.x,f.y,f.z),l.push(m/s),l.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=s;m++){let x=(s+1)*p+m-1,g=(s+1)*(p-1)+m-1,u=(s+1)*(p-1)+m,v=(s+1)*p+m;a.push(x,g,v),a.push(g,u,v)}this.setIndex(a),this.setAttribute("position",new at(o,3)),this.setAttribute("normal",new at(c,3)),this.setAttribute("uv",new at(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Ic=class extends Qt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},In=class extends es{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yf,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var kc=class extends es{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ym,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Pc=class extends es{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var Ur=class extends ci{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function dc(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var Or=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let c=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===c)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Lc=class extends Or{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:vf,endingEnd:vf}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case bf:r=e,o=2*t-i;break;case yf:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(c===void 0)switch(this.getSettings_().endingEnd){case bf:a=e,c=2*i-t;break;case yf:a=1,c=i+s[1]-s[0];break;default:a=e-1,c=t}let l=(i-t)*.5,d=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-i),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,d=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,m=(i-t)/(s-t),x=m*m,g=x*m,u=-f*g+2*f*x-f*m,v=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*m+1,b=(-1-p)*g+(1.5+p)*x+.5*m,y=p*g-p*x;for(let _=0;_!==o;++_)r[_]=u*a[d+_]+v*a[l+_]+b*a[c+_]+y*a[h+_];return r}},Dc=class extends Or{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,d=(i-t)/(s-t),h=1-d;for(let f=0;f!==o;++f)r[f]=a[l+f]*h+a[c+f]*d;return r}},Nc=class extends Or{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},pi=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=dc(t,this.TimeBufferType),this.values=dc(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:dc(e.times,Array),values:dc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Nc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Dc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Lc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ro:t=this.InterpolantFactoryMethodDiscrete;break;case gc:t=this.InterpolantFactoryMethodLinear;break;case hc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return ot("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ro;case this.InterpolantFactoryMethodLinear:return gc;case this.InterpolantFactoryMethodSmooth:return hc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ct("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ct("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=i[o];if(typeof c=="number"&&isNaN(c)){ct("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){ct("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&sx(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){ct("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===hc,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],d=e[o+1];if(l!==d&&(o!==1||l!==e[0]))if(s)c=!0;else{let h=o*i,f=h-i,p=h+i;for(let m=0;m!==i;++m){let x=t[h+m];if(x!==t[f+m]||x!==t[p+m]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,c=a*i,l=0;l!==i;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};pi.prototype.ValueTypeName="";pi.prototype.TimeBufferType=Float32Array;pi.prototype.ValueBufferType=Float32Array;pi.prototype.DefaultInterpolation=gc;var tr=class extends pi{constructor(e,t,i){super(e,t,i)}};tr.prototype.ValueTypeName="bool";tr.prototype.ValueBufferType=Array;tr.prototype.DefaultInterpolation=Ro;tr.prototype.InterpolantFactoryMethodLinear=void 0;tr.prototype.InterpolantFactoryMethodSmooth=void 0;var Fc=class extends pi{constructor(e,t,i,s){super(e,t,i,s)}};Fc.prototype.ValueTypeName="color";var Uc=class extends pi{constructor(e,t,i,s){super(e,t,i,s)}};Uc.prototype.ValueTypeName="number";var Oc=class extends Or{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(i-t)/(s-t),l=e*o;for(let d=l+o;l!==d;l+=4)Ei.slerpFlat(r,0,a,l-o,a,l,c);return r}},tl=class extends pi{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Oc(this.times,this.values,this.getValueSize(),e)}};tl.prototype.ValueTypeName="quaternion";tl.prototype.InterpolantFactoryMethodSmooth=void 0;var nr=class extends pi{constructor(e,t,i){super(e,t,i)}};nr.prototype.ValueTypeName="string";nr.prototype.ValueBufferType=Array;nr.prototype.DefaultInterpolation=Ro;nr.prototype.InterpolantFactoryMethodLinear=void 0;nr.prototype.InterpolantFactoryMethodSmooth=void 0;var Bc=class extends pi{constructor(e,t,i,s){super(e,t,i,s)}};Bc.prototype.ValueTypeName="vector";var fc={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},zc=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return c?c(d):d},this.setURLModifier=function(d){return c=d,this},this.addHandler=function(d,h){return l.push(d,h),this},this.removeHandler=function(d){let h=l.indexOf(d);return h!==-1&&l.splice(h,2),this},this.getHandler=function(d){for(let h=0,f=l.length;h<f;h+=2){let p=l[h],m=l[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},c0=new zc,Fa=class{constructor(e){this.manager=e!==void 0?e:c0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Fa.DEFAULT_MATERIAL_NAME="__DEFAULT";var _a=new WeakMap,Hc=class extends Fa{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=fc.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=_a.get(a);h===void 0&&(h=[],_a.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=Ea("img");function c(){d(),t&&t(this);let h=_a.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onLoad&&p.onLoad(this)}_a.delete(this),r.manager.itemEnd(e)}function l(h){d(),s&&s(h),fc.remove(`image:${e}`);let f=_a.get(this)||[];for(let p=0;p<f.length;p++){let m=f[p];m.onError&&m.onError(h)}_a.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),fc.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var nl=class extends Fa{constructor(e){super(e)}load(e,t,i,s){let r=new On,a=new Hc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},Ua=class extends Cn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new tt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Rs=class extends Ua{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Cn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new tt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},xf=new Tt,Tm=new G,Am=new G,Rf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.mapType=ei,this.map=null,this.mapPass=null,this.matrix=new Tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Pa,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new It(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Tm.setFromMatrixPosition(e.matrixWorld),t.position.copy(Tm),Am.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Am),t.updateMatrixWorld(),xf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xf,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(xf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Oa=class extends No{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=d*this.view.offsetY,c=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Cf=class extends Rf{constructor(){super(new Oa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ri=class extends Ua{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Cn.DEFAULT_UP),this.updateMatrix(),this.target=new Cn,this.shadow=new Cf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},il=class extends Ua{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Vc=class extends Kt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var tp="\\[\\]\\.:\\/",mv=new RegExp("["+tp+"]","g"),np="[^"+tp+"]",gv="[^"+tp.replace("\\.","")+"]",xv=/((?:WC+[\/:])*)/.source.replace("WC",np),vv=/(WCOD+)?/.source.replace("WCOD",gv),bv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",np),yv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",np),wv=new RegExp("^"+xv+vv+bv+yv+"$"),_v=["material","materials","bones","map"],If=class{constructor(e,t,i){let s=i||qt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},qt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(mv,"")}static parseTrackName(e){let t=wv.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);_v.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=i(o.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){ct("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ct("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ct("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===l){l=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ct("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ct("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ct("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){ct("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;ct("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ct("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ct("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};qt.Composite=If;qt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};qt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};qt.prototype.GetterByBindingType=[qt.prototype._getValue_direct,qt.prototype._getValue_array,qt.prototype._getValue_arrayElement,qt.prototype._getValue_toArray];qt.prototype.SetterByBindingTypeAndVersioning=[[qt.prototype._setValue_direct,qt.prototype._setValue_direct_setNeedsUpdate,qt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[qt.prototype._setValue_array,qt.prototype._setValue_array_setNeedsUpdate,qt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[qt.prototype._setValue_arrayElement,qt.prototype._setValue_arrayElement_setNeedsUpdate,qt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[qt.prototype._setValue_fromArray,qt.prototype._setValue_fromArray_setNeedsUpdate,qt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var GM=new Float32Array(1);function ip(n,e,t,i){let s=Mv(i);switch(t){case qf:return n*e;case ar:return n*e/s.components*s.byteLength;case rd:return n*e/s.components*s.byteLength;case Cs:return n*e*2/s.components*s.byteLength;case ad:return n*e*2/s.components*s.byteLength;case Xf:return n*e*3/s.components*s.byteLength;case Ii:return n*e*4/s.components*s.byteLength;case od:return n*e*4/s.components*s.byteLength;case ol:case ll:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case cl:case dl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case cd:case hd:return Math.max(n,16)*Math.max(e,8)/4;case ld:case dd:return Math.max(n,8)*Math.max(e,8)/2;case fd:case pd:case md:case gd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ud:case xd:case vd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case bd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case yd:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case wd:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case _d:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Md:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Sd:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Ed:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Td:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Ad:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Rd:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Cd:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Id:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case kd:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Pd:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Ld:case Dd:case Nd:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Fd:case Ud:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Od:case Bd:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Mv(n){switch(n){case ei:case Vf:return{byteLength:1,components:1};case za:case Gf:case rs:return{byteLength:2,components:1};case id:case sd:return{byteLength:2,components:4};case $i:case nd:case Ci:return{byteLength:4,components:1};case $f:case Wf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function P0(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Ev(n){let e=new WeakMap;function t(o,c){let l=o.array,d=o.usage,h=l.byteLength,f=n.createBuffer();n.bindBuffer(c,f),n.bufferData(c,l,d),o.onUploadCallback();let p;if(l instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=n.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=n.SHORT;else if(l instanceof Uint32Array)p=n.UNSIGNED_INT;else if(l instanceof Int32Array)p=n.INT;else if(l instanceof Int8Array)p=n.BYTE;else if(l instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,c,l){let d=c.array,h=c.updateRanges;if(n.bindBuffer(l,o),h.length===0)n.bufferSubData(l,0,d);else{h.sort((p,m)=>p.start-m.start);let f=0;for(let p=1;p<h.length;p++){let m=h[f],x=h[p];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++f,h[f]=x)}h.length=f+1;for(let p=0,m=h.length;p<m;p++){let x=h[p];n.bufferSubData(l,x.start*d.BYTES_PER_ELEMENT,d,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(n.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Tv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Av=`#ifdef USE_ALPHAHASH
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
#endif`,Rv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Iv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,kv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pv=`#ifdef USE_AOMAP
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
#endif`,Lv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Dv=`#ifdef USE_BATCHING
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
#endif`,Nv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Fv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Uv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ov=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Bv=`#ifdef USE_IRIDESCENCE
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
#endif`,zv=`#ifdef USE_BUMPMAP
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
#endif`,Hv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Gv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,$v=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,qv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Xv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yv=`#if defined( USE_COLOR_ALPHA )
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
#endif`,jv=`#define PI 3.141592653589793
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
} // validated`,Zv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Jv=`vec3 transformedNormal = objectNormal;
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
#endif`,Kv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,eb=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tb=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,nb="gl_FragColor = linearToOutputTexel( gl_FragColor );",ib=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sb=`#ifdef USE_ENVMAP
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
#endif`,rb=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,ab=`#ifdef USE_ENVMAP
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
#endif`,ob=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,lb=`#ifdef USE_ENVMAP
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
#endif`,cb=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,db=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hb=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,pb=`#ifdef USE_GRADIENTMAP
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
}`,ub=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mb=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xb=`uniform bool receiveShadow;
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
#endif`,vb=`#ifdef USE_ENVMAP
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
#endif`,bb=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_b=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mb=`PhysicalMaterial material;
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
#endif`,Sb=`uniform sampler2D dfgLUT;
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
}`,Eb=`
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
#endif`,Tb=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ab=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ib=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Pb=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Lb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Db=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Nb=`#if defined( USE_POINTS_UV )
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
#endif`,Fb=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ub=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ob=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Bb=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,zb=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hb=`#ifdef USE_MORPHTARGETS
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
#endif`,Vb=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gb=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,$b=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Wb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xb=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yb=`#ifdef USE_NORMALMAP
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
#endif`,jb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Kb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qb=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ey=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ty=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ny=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,iy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ry=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ay=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,oy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ly=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,cy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,dy=`float getShadowMask() {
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
}`,hy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fy=`#ifdef USE_SKINNING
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
#endif`,py=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,uy=`#ifdef USE_SKINNING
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
#endif`,my=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,gy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,vy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,by=`#ifdef USE_TRANSMISSION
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
#endif`,yy=`#ifdef USE_TRANSMISSION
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
#endif`,wy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_y=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,My=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Ey=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ty=`uniform sampler2D t2D;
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
}`,Ay=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ry=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Cy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Iy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ky=`#include <common>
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
}`,Py=`#if DEPTH_PACKING == 3200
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
}`,Ly=`#define DISTANCE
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
}`,Dy=`#define DISTANCE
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
}`,Ny=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Uy=`uniform float scale;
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
}`,Oy=`uniform vec3 diffuse;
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
}`,By=`#include <common>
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
}`,zy=`uniform vec3 diffuse;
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
}`,Hy=`#define LAMBERT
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
}`,Vy=`#define LAMBERT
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
}`,Gy=`#define MATCAP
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
}`,$y=`#define MATCAP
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
}`,Wy=`#define NORMAL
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
}`,qy=`#define NORMAL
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
}`,Xy=`#define PHONG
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
}`,Yy=`#define PHONG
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
}`,jy=`#define STANDARD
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
}`,Zy=`#define STANDARD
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
}`,Jy=`#define TOON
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
}`,Ky=`#define TOON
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
}`,Qy=`uniform float size;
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
}`,e2=`uniform vec3 diffuse;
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
}`,t2=`#include <common>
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
}`,n2=`uniform vec3 color;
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
}`,i2=`uniform float rotation;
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
}`,s2=`uniform vec3 diffuse;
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
}`,vt={alphahash_fragment:Tv,alphahash_pars_fragment:Av,alphamap_fragment:Rv,alphamap_pars_fragment:Cv,alphatest_fragment:Iv,alphatest_pars_fragment:kv,aomap_fragment:Pv,aomap_pars_fragment:Lv,batching_pars_vertex:Dv,batching_vertex:Nv,begin_vertex:Fv,beginnormal_vertex:Uv,bsdfs:Ov,iridescence_fragment:Bv,bumpmap_pars_fragment:zv,clipping_planes_fragment:Hv,clipping_planes_pars_fragment:Vv,clipping_planes_pars_vertex:Gv,clipping_planes_vertex:$v,color_fragment:Wv,color_pars_fragment:qv,color_pars_vertex:Xv,color_vertex:Yv,common:jv,cube_uv_reflection_fragment:Zv,defaultnormal_vertex:Jv,displacementmap_pars_vertex:Kv,displacementmap_vertex:Qv,emissivemap_fragment:eb,emissivemap_pars_fragment:tb,colorspace_fragment:nb,colorspace_pars_fragment:ib,envmap_fragment:sb,envmap_common_pars_fragment:rb,envmap_pars_fragment:ab,envmap_pars_vertex:ob,envmap_physical_pars_fragment:vb,envmap_vertex:lb,fog_vertex:cb,fog_pars_vertex:db,fog_fragment:hb,fog_pars_fragment:fb,gradientmap_pars_fragment:pb,lightmap_pars_fragment:ub,lights_lambert_fragment:mb,lights_lambert_pars_fragment:gb,lights_pars_begin:xb,lights_toon_fragment:bb,lights_toon_pars_fragment:yb,lights_phong_fragment:wb,lights_phong_pars_fragment:_b,lights_physical_fragment:Mb,lights_physical_pars_fragment:Sb,lights_fragment_begin:Eb,lights_fragment_maps:Tb,lights_fragment_end:Ab,logdepthbuf_fragment:Rb,logdepthbuf_pars_fragment:Cb,logdepthbuf_pars_vertex:Ib,logdepthbuf_vertex:kb,map_fragment:Pb,map_pars_fragment:Lb,map_particle_fragment:Db,map_particle_pars_fragment:Nb,metalnessmap_fragment:Fb,metalnessmap_pars_fragment:Ub,morphinstance_vertex:Ob,morphcolor_vertex:Bb,morphnormal_vertex:zb,morphtarget_pars_vertex:Hb,morphtarget_vertex:Vb,normal_fragment_begin:Gb,normal_fragment_maps:$b,normal_pars_fragment:Wb,normal_pars_vertex:qb,normal_vertex:Xb,normalmap_pars_fragment:Yb,clearcoat_normal_fragment_begin:jb,clearcoat_normal_fragment_maps:Zb,clearcoat_pars_fragment:Jb,iridescence_pars_fragment:Kb,opaque_fragment:Qb,packing:ey,premultiplied_alpha_fragment:ty,project_vertex:ny,dithering_fragment:iy,dithering_pars_fragment:sy,roughnessmap_fragment:ry,roughnessmap_pars_fragment:ay,shadowmap_pars_fragment:oy,shadowmap_pars_vertex:ly,shadowmap_vertex:cy,shadowmask_pars_fragment:dy,skinbase_vertex:hy,skinning_pars_vertex:fy,skinning_vertex:py,skinnormal_vertex:uy,specularmap_fragment:my,specularmap_pars_fragment:gy,tonemapping_fragment:xy,tonemapping_pars_fragment:vy,transmission_fragment:by,transmission_pars_fragment:yy,uv_pars_fragment:wy,uv_pars_vertex:_y,uv_vertex:My,worldpos_vertex:Sy,background_vert:Ey,background_frag:Ty,backgroundCube_vert:Ay,backgroundCube_frag:Ry,cube_vert:Cy,cube_frag:Iy,depth_vert:ky,depth_frag:Py,distance_vert:Ly,distance_frag:Dy,equirect_vert:Ny,equirect_frag:Fy,linedashed_vert:Uy,linedashed_frag:Oy,meshbasic_vert:By,meshbasic_frag:zy,meshlambert_vert:Hy,meshlambert_frag:Vy,meshmatcap_vert:Gy,meshmatcap_frag:$y,meshnormal_vert:Wy,meshnormal_frag:qy,meshphong_vert:Xy,meshphong_frag:Yy,meshphysical_vert:jy,meshphysical_frag:Zy,meshtoon_vert:Jy,meshtoon_frag:Ky,points_vert:Qy,points_frag:e2,shadow_vert:t2,shadow_frag:n2,sprite_vert:i2,sprite_frag:s2},Ve={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new xt},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xt}},envmap:{envMap:{value:null},envMapRotation:{value:new xt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xt},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0},uvTransform:{value:new xt}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xt},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0}}},os={basic:{uniforms:Vn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.fog]),vertexShader:vt.meshbasic_vert,fragmentShader:vt.meshbasic_frag},lambert:{uniforms:Vn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new tt(0)}}]),vertexShader:vt.meshlambert_vert,fragmentShader:vt.meshlambert_frag},phong:{uniforms:Vn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:vt.meshphong_vert,fragmentShader:vt.meshphong_frag},standard:{uniforms:Vn([Ve.common,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.roughnessmap,Ve.metalnessmap,Ve.fog,Ve.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:vt.meshphysical_vert,fragmentShader:vt.meshphysical_frag},toon:{uniforms:Vn([Ve.common,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.gradientmap,Ve.fog,Ve.lights,{emissive:{value:new tt(0)}}]),vertexShader:vt.meshtoon_vert,fragmentShader:vt.meshtoon_frag},matcap:{uniforms:Vn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,{matcap:{value:null}}]),vertexShader:vt.meshmatcap_vert,fragmentShader:vt.meshmatcap_frag},points:{uniforms:Vn([Ve.points,Ve.fog]),vertexShader:vt.points_vert,fragmentShader:vt.points_frag},dashed:{uniforms:Vn([Ve.common,Ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:vt.linedashed_vert,fragmentShader:vt.linedashed_frag},depth:{uniforms:Vn([Ve.common,Ve.displacementmap]),vertexShader:vt.depth_vert,fragmentShader:vt.depth_frag},normal:{uniforms:Vn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,{opacity:{value:1}}]),vertexShader:vt.meshnormal_vert,fragmentShader:vt.meshnormal_frag},sprite:{uniforms:Vn([Ve.sprite,Ve.fog]),vertexShader:vt.sprite_vert,fragmentShader:vt.sprite_frag},background:{uniforms:{uvTransform:{value:new xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:vt.background_vert,fragmentShader:vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xt}},vertexShader:vt.backgroundCube_vert,fragmentShader:vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:vt.cube_vert,fragmentShader:vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:vt.equirect_vert,fragmentShader:vt.equirect_frag},distance:{uniforms:Vn([Ve.common,Ve.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:vt.distance_vert,fragmentShader:vt.distance_frag},shadow:{uniforms:Vn([Ve.lights,Ve.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:vt.shadow_vert,fragmentShader:vt.shadow_frag}};os.physical={uniforms:Vn([os.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xt},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xt},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xt},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xt},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xt},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xt}}]),vertexShader:vt.meshphysical_vert,fragmentShader:vt.meshphysical_frag};var Gd={r:0,b:0,g:0},Vr=new li,r2=new Tt;function a2(n,e,t,i,s,r,a){let o=new tt(0),c=r===!0?0:1,l,d,h=null,f=0,p=null;function m(b){let y=b.isScene===!0?b.background:null;return y&&y.isTexture&&(y=(b.backgroundBlurriness>0?t:e).get(y)),y}function x(b){let y=!1,_=m(b);_===null?u(o,c):_&&_.isColor&&(u(_,1),y=!0);let M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,a):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(b,y){let _=m(y);_&&(_.isCubeTexture||_.mapping===rl)?(d===void 0&&(d=new ht(new ts(1,1,1),new Qt({name:"BackgroundCubeMaterial",uniforms:Hr(os.backgroundCube.uniforms),vertexShader:os.backgroundCube.vertexShader,fragmentShader:os.backgroundCube.fragmentShader,side:Dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(M,R,k){this.matrixWorld.copyPosition(k.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Vr.copy(y.backgroundRotation),Vr.x*=-1,Vr.y*=-1,Vr.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Vr.y*=-1,Vr.z*=-1),d.material.uniforms.envMap.value=_,d.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(r2.makeRotationFromEuler(Vr)),d.material.toneMapped=At.getTransfer(_.colorSpace)!==Dt,(h!==_||f!==_.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),d.layers.enableAll(),b.unshift(d,d.geometry,d.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new ht(new hi(2,2),new Qt({name:"BackgroundMaterial",uniforms:Hr(os.background.uniforms),vertexShader:os.background.vertexShader,fragmentShader:os.background.fragmentShader,side:Es,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=At.getTransfer(_.colorSpace)!==Dt,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function u(b,y){b.getRGB(Gd,Qf(n)),i.buffers.color.setClear(Gd.r,Gd.g,Gd.b,y,a)}function v(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(b,y=1){o.set(b),c=y,u(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(b){c=b,u(o,c)},render:x,addToRenderList:g,dispose:v}}function o2(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(T,C,N,S,A){let P=!1,U=h(S,N,C);r!==U&&(r=U,l(r.object)),P=p(T,S,N,A),P&&m(T,S,N,A),A!==null&&e.update(A,n.ELEMENT_ARRAY_BUFFER),(P||a)&&(a=!1,y(T,C,N,S),A!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(A).buffer))}function c(){return n.createVertexArray()}function l(T){return n.bindVertexArray(T)}function d(T){return n.deleteVertexArray(T)}function h(T,C,N){let S=N.wireframe===!0,A=i[T.id];A===void 0&&(A={},i[T.id]=A);let P=A[C.id];P===void 0&&(P={},A[C.id]=P);let U=P[S];return U===void 0&&(U=f(c()),P[S]=U),U}function f(T){let C=[],N=[],S=[];for(let A=0;A<t;A++)C[A]=0,N[A]=0,S[A]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:N,attributeDivisors:S,object:T,attributes:{},index:null}}function p(T,C,N,S){let A=r.attributes,P=C.attributes,U=0,F=N.getAttributes();for(let O in F)if(F[O].location>=0){let z=A[O],$=P[O];if($===void 0&&(O==="instanceMatrix"&&T.instanceMatrix&&($=T.instanceMatrix),O==="instanceColor"&&T.instanceColor&&($=T.instanceColor)),z===void 0||z.attribute!==$||$&&z.data!==$.data)return!0;U++}return r.attributesNum!==U||r.index!==S}function m(T,C,N,S){let A={},P=C.attributes,U=0,F=N.getAttributes();for(let O in F)if(F[O].location>=0){let z=P[O];z===void 0&&(O==="instanceMatrix"&&T.instanceMatrix&&(z=T.instanceMatrix),O==="instanceColor"&&T.instanceColor&&(z=T.instanceColor));let $={};$.attribute=z,z&&z.data&&($.data=z.data),A[O]=$,U++}r.attributes=A,r.attributesNum=U,r.index=S}function x(){let T=r.newAttributes;for(let C=0,N=T.length;C<N;C++)T[C]=0}function g(T){u(T,0)}function u(T,C){let N=r.newAttributes,S=r.enabledAttributes,A=r.attributeDivisors;N[T]=1,S[T]===0&&(n.enableVertexAttribArray(T),S[T]=1),A[T]!==C&&(n.vertexAttribDivisor(T,C),A[T]=C)}function v(){let T=r.newAttributes,C=r.enabledAttributes;for(let N=0,S=C.length;N<S;N++)C[N]!==T[N]&&(n.disableVertexAttribArray(N),C[N]=0)}function b(T,C,N,S,A,P,U){U===!0?n.vertexAttribIPointer(T,C,N,A,P):n.vertexAttribPointer(T,C,N,S,A,P)}function y(T,C,N,S){x();let A=S.attributes,P=N.getAttributes(),U=C.defaultAttributeValues;for(let F in P){let O=P[F];if(O.location>=0){let H=A[F];if(H===void 0&&(F==="instanceMatrix"&&T.instanceMatrix&&(H=T.instanceMatrix),F==="instanceColor"&&T.instanceColor&&(H=T.instanceColor)),H!==void 0){let z=H.normalized,$=H.itemSize,xe=e.get(H);if(xe===void 0)continue;let Y=xe.buffer,re=xe.type,Le=xe.bytesPerElement,j=re===n.INT||re===n.UNSIGNED_INT||H.gpuType===nd;if(H.isInterleavedBufferAttribute){let ie=H.data,Z=ie.stride,ue=H.offset;if(ie.isInstancedInterleavedBuffer){for(let Me=0;Me<O.locationSize;Me++)u(O.location+Me,ie.meshPerAttribute);T.isInstancedMesh!==!0&&S._maxInstanceCount===void 0&&(S._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let Me=0;Me<O.locationSize;Me++)g(O.location+Me);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let Me=0;Me<O.locationSize;Me++)b(O.location+Me,$/O.locationSize,re,z,Z*Le,(ue+$/O.locationSize*Me)*Le,j)}else{if(H.isInstancedBufferAttribute){for(let ie=0;ie<O.locationSize;ie++)u(O.location+ie,H.meshPerAttribute);T.isInstancedMesh!==!0&&S._maxInstanceCount===void 0&&(S._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let ie=0;ie<O.locationSize;ie++)g(O.location+ie);n.bindBuffer(n.ARRAY_BUFFER,Y);for(let ie=0;ie<O.locationSize;ie++)b(O.location+ie,$/O.locationSize,re,z,$*Le,$/O.locationSize*ie*Le,j)}}else if(U!==void 0){let z=U[F];if(z!==void 0)switch(z.length){case 2:n.vertexAttrib2fv(O.location,z);break;case 3:n.vertexAttrib3fv(O.location,z);break;case 4:n.vertexAttrib4fv(O.location,z);break;default:n.vertexAttrib1fv(O.location,z)}}}}v()}function _(){k();for(let T in i){let C=i[T];for(let N in C){let S=C[N];for(let A in S)d(S[A].object),delete S[A];delete C[N]}delete i[T]}}function M(T){if(i[T.id]===void 0)return;let C=i[T.id];for(let N in C){let S=C[N];for(let A in S)d(S[A].object),delete S[A];delete C[N]}delete i[T.id]}function R(T){for(let C in i){let N=i[C];if(N[T.id]===void 0)continue;let S=N[T.id];for(let A in S)d(S[A].object),delete S[A];delete N[T.id]}}function k(){w(),a=!0,r!==s&&(r=s,l(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:k,resetDefaultState:w,dispose:_,releaseStatesOfGeometry:M,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function l2(n,e,t){let i;function s(l){i=l}function r(l,d){n.drawArrays(i,l,d),t.update(d,i,1)}function a(l,d,h){h!==0&&(n.drawArraysInstanced(i,l,d,h),t.update(d,i,h))}function o(l,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,d,0,h);let p=0;for(let m=0;m<h;m++)p+=d[m];t.update(p,i,1)}function c(l,d,h,f){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<l.length;m++)a(l[m],d[m],f[m]);else{p.multiDrawArraysInstancedWEBGL(i,l,0,d,0,f,0,h);let m=0;for(let x=0;x<h;x++)m+=d[x]*f[x];t.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function c2(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==Ii&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let k=R===rs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==ei&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Ci&&!k)}function c(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",d=c(l);d!==l&&(ot("WebGLRenderer:",l,"not supported, using",d,"instead."),l=d);let h=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=n.getParameter(n.MAX_SAMPLES),M=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:u,maxVertexUniforms:v,maxVaryings:b,maxFragmentUniforms:y,maxSamples:_,samples:M}}function d2(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Ki,o=new xt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let p=h.length!==0||f||i!==0||s;return s=f,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=d(h,f,0)},this.setState=function(h,f,p){let m=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,u=n.get(h);if(!s||m===null||m.length===0||r&&!g)r?d(null):l();else{let v=r?0:i,b=v*4,y=u.clippingState||null;c.value=y,y=d(m,f,b,p);for(let _=0;_!==b;++_)y[_]=t[_];u.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,f,p,m){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=c.value,m!==!0||g===null){let u=p+x*4,v=f.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<u)&&(g=new Float32Array(u));for(let b=0,y=p;b!==x;++b,y+=4)a.copy(h[b]).applyMatrix4(v,o),a.normal.toArray(g,y),g[y+3]=a.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}function h2(n){let e=new WeakMap;function t(a,o){return o===Qc?a.mapping=sr:o===ed&&(a.mapping=Br),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===Qc||o===ed)if(e.has(a)){let c=e.get(a).texture;return t(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new Uo(c.height);return l.fromEquirectangularTexture(n,a),e.set(a,l),a.addEventListener("dispose",s),t(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var or=4,d0=[.125,.215,.35,.446,.526,.582],$r=20,f2=256,fl=new Oa,h0=new tt,sp=null,rp=0,ap=0,op=!1,p2=new G,Wd=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=p2}=r;sp=this._renderer.getRenderTarget(),rp=this._renderer.getActiveCubeFace(),ap=this._renderer.getActiveMipmapLevel(),op=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,i,s,c,o),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=u0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=p0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(sp,rp,ap),this._renderer.xr.enabled=op,e.scissorTest=!1,Va(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===sr||e.mapping===Br?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),sp=this._renderer.getRenderTarget(),rp=this._renderer.getActiveCubeFace(),ap=this._renderer.getActiveMipmapLevel(),op=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Ut,minFilter:Ut,generateMipmaps:!1,type:rs,format:Ii,colorSpace:Lr,depthBuffer:!1},s=f0(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=f0(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=u2(r)),this._blurMaterial=g2(r,e,t),this._ggxMaterial=m2(r,e,t)}return s}_compileMaterial(e){let t=new ht(new _t,e);this._renderer.compile(t,fl)}_sceneToCubeUV(e,t,i,s,r){let c=new Kt(90,1,t,i),l=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,p=h.toneMapping;h.getClearColor(h0),h.toneMapping=Vi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ht(new ts,new Xn({name:"PMREM.Background",side:Dn,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,u=!1,v=e.background;v?v.isColor&&(g.color.copy(v),e.background=null,u=!0):(g.color.copy(h0),u=!0);for(let b=0;b<6;b++){let y=b%3;y===0?(c.up.set(0,l[b],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+d[b],r.y,r.z)):y===1?(c.up.set(0,0,l[b]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+d[b],r.z)):(c.up.set(0,l[b],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+d[b]));let _=this._cubeSize;Va(s,y*_,b>2?_:0,_,_),h.setRenderTarget(s),u&&h.render(x,c),h.render(e,c)}h.toneMapping=p,h.autoClear=f,e.background=v}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===sr||e.mapping===Br;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=u0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=p0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let c=this._cubeSize;Va(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(a,fl)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let c=a.uniforms,l=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(l*l-d*d),f=0+l*1.25,p=h*f,{_lodMax:m}=this,x=this._sizeLods[i],g=3*x*(i>m-or?i-m+or:0),u=4*(this._cubeSize-x);c.envMap.value=e.texture,c.roughness.value=p,c.mipInt.value=m-t,Va(r,g,u,3*x,2*x),s.setRenderTarget(r),s.render(o,fl),c.envMap.value=r.texture,c.roughness.value=0,c.mipInt.value=m-i,Va(e,g,u,3*x,2*x),s.setRenderTarget(e),s.render(o,fl)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&ct("blur direction must be either latitudinal or longitudinal!");let d=3,h=this._lodMeshes[s];h.material=l;let f=l.uniforms,p=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*$r-1),x=r/m,g=isFinite(r)?1+Math.floor(d*x):$r;g>$r&&ot(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${$r}`);let u=[],v=0;for(let R=0;R<$r;++R){let k=R/x,w=Math.exp(-k*k/2);u.push(w),R===0?v+=w:R<g&&(v+=2*w)}for(let R=0;R<u.length;R++)u[R]=u[R]/v;f.envMap.value=e.texture,f.samples.value=g,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:b}=this;f.dTheta.value=m,f.mipInt.value=b-i;let y=this._sizeLods[s],_=3*y*(s>b-or?s-b+or:0),M=4*(this._cubeSize-y);Va(t,_,M,3*y,2*y),c.setRenderTarget(t),c.render(h,fl)}};function u2(n){let e=[],t=[],i=[],s=n,r=n-or+1+d0.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let c=1/o;a>n-or?c=d0[a-n+or-1]:a===0&&(c=0),t.push(c);let l=1/(o-2),d=-l,h=1+l,f=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,m=6,x=3,g=2,u=1,v=new Float32Array(x*m*p),b=new Float32Array(g*m*p),y=new Float32Array(u*m*p);for(let M=0;M<p;M++){let R=M%3*2/3-1,k=M>2?0:-1,w=[R,k,0,R+2/3,k,0,R+2/3,k+1,0,R,k,0,R+2/3,k+1,0,R,k+1,0];v.set(w,x*m*M),b.set(f,g*m*M);let T=[M,M,M,M,M,M];y.set(T,u*m*M)}let _=new _t;_.setAttribute("position",new fn(v,x)),_.setAttribute("uv",new fn(b,g)),_.setAttribute("faceIndex",new fn(y,u)),i.push(new ht(_,null)),s>or&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function f0(n,e,t){let i=new oi(n,e,t);return i.texture.mapping=rl,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Va(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function m2(n,e,t){return new Qt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:f2,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:qd(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function g2(n,e,t){let i=new Float32Array($r),s=new G(0,1,0);return new Qt({name:"SphericalGaussianBlur",defines:{n:$r,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:qd(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function p0(){return new Qt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:qd(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function u0(){return new Qt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:qd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:is,depthTest:!1,depthWrite:!1})}function qd(){return`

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
	`}function x2(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let c=o.mapping,l=c===Qc||c===ed,d=c===sr||c===Br;if(l||d){let h=e.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Wd(n)),h=l?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return l&&p&&p.height>0||d&&p&&s(p)?(t===null&&(t=new Wd(n)),h=l?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let c=0,l=6;for(let d=0;d<l;d++)o[d]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function v2(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Aa("WebGLRenderer: "+i+" extension not supported."),s}}}function b2(n,e,t,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let m in f.attributes)e.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function c(h){let f=h.attributes;for(let p in f)e.update(f[p],n.ARRAY_BUFFER)}function l(h){let f=[],p=h.index,m=h.attributes.position,x=0;if(p!==null){let v=p.array;x=p.version;for(let b=0,y=v.length;b<y;b+=3){let _=v[b+0],M=v[b+1],R=v[b+2];f.push(_,M,M,R,R,_)}}else if(m!==void 0){let v=m.array;x=m.version;for(let b=0,y=v.length/3-1;b<y;b+=3){let _=b+0,M=b+1,R=b+2;f.push(_,M,M,R,R,_)}}else return;let g=new(Zf(f)?Do:Lo)(f,1);g.version=x;let u=r.get(h);u&&e.remove(u),r.set(h,g)}function d(h){let f=r.get(h);if(f){let p=h.index;p!==null&&f.version<p.version&&l(h)}else l(h);return r.get(h)}return{get:o,update:c,getWireframeAttribute:d}}function y2(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,p){n.drawElements(i,p,r,f*a),t.update(p,i,1)}function l(f,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,f*a,m),t.update(p,i,m))}function d(f,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,m);let g=0;for(let u=0;u<m;u++)g+=p[u];t.update(g,i,1)}function h(f,p,m,x){if(m===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let u=0;u<f.length;u++)l(f[u]/a,p[u],x[u]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,x,0,m);let u=0;for(let v=0;v<m;v++)u+=p[v]*x[v];t.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function w2(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ct("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function _2(n,e,t){let i=new WeakMap,s=new It;function r(a,o,c){let l=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,f=i.get(o);if(f===void 0||f.count!==h){let w=function(){R.dispose(),i.delete(o),o.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],b=0;p===!0&&(b=1),m===!0&&(b=2),x===!0&&(b=3);let y=o.attributes.position.count*b,_=1;y>e.maxTextureSize&&(_=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let M=new Float32Array(y*_*4*h),R=new ko(M,y,_,h);R.type=Ci,R.needsUpdate=!0;let k=b*4;for(let T=0;T<h;T++){let C=g[T],N=u[T],S=v[T],A=y*_*4*T;for(let P=0;P<C.count;P++){let U=P*k;p===!0&&(s.fromBufferAttribute(C,P),M[A+U+0]=s.x,M[A+U+1]=s.y,M[A+U+2]=s.z,M[A+U+3]=0),m===!0&&(s.fromBufferAttribute(N,P),M[A+U+4]=s.x,M[A+U+5]=s.y,M[A+U+6]=s.z,M[A+U+7]=0),x===!0&&(s.fromBufferAttribute(S,P),M[A+U+8]=s.x,M[A+U+9]=s.y,M[A+U+10]=s.z,M[A+U+11]=S.itemSize===4?s.w:1)}}f={count:h,texture:R,size:new Fe(y,_)},i.set(o,f),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let x=0;x<l.length;x++)p+=l[x];let m=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(n,"morphTargetBaseInfluence",m),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function M2(n,e,t,i){let s=new WeakMap;function r(c){let l=i.render.frame,d=c.geometry,h=e.get(c,d);if(s.get(h)!==l&&(e.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return h}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:a}}var S2={[Nf]:"LINEAR_TONE_MAPPING",[Ff]:"REINHARD_TONE_MAPPING",[Uf]:"CINEON_TONE_MAPPING",[Gi]:"ACES_FILMIC_TONE_MAPPING",[Bf]:"AGX_TONE_MAPPING",[zf]:"NEUTRAL_TONE_MAPPING",[Of]:"CUSTOM_TONE_MAPPING"};function E2(n,e,t,i,s){let r=new oi(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new oi(e,t,{type:rs,depthBuffer:!1,stencilBuffer:!1}),o=new _t;o.setAttribute("position",new at([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new at([0,2,0,0,2,0],2));let c=new Ic({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),l=new ht(o,c),d=new Oa(-1,1,1,-1,0,1),h=null,f=null,p=!1,m,x=null,g=[],u=!1;this.setSize=function(v,b){r.setSize(v,b),a.setSize(v,b);for(let y=0;y<g.length;y++){let _=g[y];_.setSize&&_.setSize(v,b)}},this.setEffects=function(v){g=v,u=g.length>0&&g[0].isRenderPass===!0;let b=r.width,y=r.height;for(let _=0;_<g.length;_++){let M=g[_];M.setSize&&M.setSize(b,y)}},this.begin=function(v,b){if(p||v.toneMapping===Vi&&g.length===0)return!1;if(x=b,b!==null){let y=b.width,_=b.height;(r.width!==y||r.height!==_)&&this.setSize(y,_)}return u===!1&&v.setRenderTarget(r),m=v.toneMapping,v.toneMapping=Vi,!0},this.hasRenderPass=function(){return u},this.end=function(v,b){v.toneMapping=m,p=!0;let y=r,_=a;for(let M=0;M<g.length;M++){let R=g[M];if(R.enabled!==!1&&(R.render(v,_,y,b),R.needsSwap!==!1)){let k=y;y=_,_=k}}if(h!==v.outputColorSpace||f!==v.toneMapping){h=v.outputColorSpace,f=v.toneMapping,c.defines={},At.getTransfer(h)===Dt&&(c.defines.SRGB_TRANSFER="");let M=S2[f];M&&(c.defines[M]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=y.texture,v.setRenderTarget(x),v.render(l,d),x=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),c.dispose()}}var L0=new On,dp=new Ks(1,1),D0=new ko,N0=new bc,F0=new Fo,m0=[],g0=[],x0=new Float32Array(16),v0=new Float32Array(9),b0=new Float32Array(4);function $a(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=m0[s];if(r===void 0&&(r=new Float32Array(s),m0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function Sn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function En(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Xd(n,e){let t=g0[e];t===void 0&&(t=new Int32Array(e),g0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function T2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function A2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Sn(t,e))return;n.uniform2fv(this.addr,e),En(t,e)}}function R2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Sn(t,e))return;n.uniform3fv(this.addr,e),En(t,e)}}function C2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Sn(t,e))return;n.uniform4fv(this.addr,e),En(t,e)}}function I2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Sn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),En(t,e)}else{if(Sn(t,i))return;b0.set(i),n.uniformMatrix2fv(this.addr,!1,b0),En(t,i)}}function k2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Sn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),En(t,e)}else{if(Sn(t,i))return;v0.set(i),n.uniformMatrix3fv(this.addr,!1,v0),En(t,i)}}function P2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Sn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),En(t,e)}else{if(Sn(t,i))return;x0.set(i),n.uniformMatrix4fv(this.addr,!1,x0),En(t,i)}}function L2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function D2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Sn(t,e))return;n.uniform2iv(this.addr,e),En(t,e)}}function N2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Sn(t,e))return;n.uniform3iv(this.addr,e),En(t,e)}}function F2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Sn(t,e))return;n.uniform4iv(this.addr,e),En(t,e)}}function U2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function O2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Sn(t,e))return;n.uniform2uiv(this.addr,e),En(t,e)}}function B2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Sn(t,e))return;n.uniform3uiv(this.addr,e),En(t,e)}}function z2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Sn(t,e))return;n.uniform4uiv(this.addr,e),En(t,e)}}function H2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(dp.compareFunction=t.isReversedDepthBuffer()?Hd:zd,r=dp):r=L0,t.setTexture2D(e||r,s)}function V2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||N0,s)}function G2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||F0,s)}function $2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||D0,s)}function W2(n){switch(n){case 5126:return T2;case 35664:return A2;case 35665:return R2;case 35666:return C2;case 35674:return I2;case 35675:return k2;case 35676:return P2;case 5124:case 35670:return L2;case 35667:case 35671:return D2;case 35668:case 35672:return N2;case 35669:case 35673:return F2;case 5125:return U2;case 36294:return O2;case 36295:return B2;case 36296:return z2;case 35678:case 36198:case 36298:case 36306:case 35682:return H2;case 35679:case 36299:case 36307:return V2;case 35680:case 36300:case 36308:case 36293:return G2;case 36289:case 36303:case 36311:case 36292:return $2}}function q2(n,e){n.uniform1fv(this.addr,e)}function X2(n,e){let t=$a(e,this.size,2);n.uniform2fv(this.addr,t)}function Y2(n,e){let t=$a(e,this.size,3);n.uniform3fv(this.addr,t)}function j2(n,e){let t=$a(e,this.size,4);n.uniform4fv(this.addr,t)}function Z2(n,e){let t=$a(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function J2(n,e){let t=$a(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function K2(n,e){let t=$a(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Q2(n,e){n.uniform1iv(this.addr,e)}function ew(n,e){n.uniform2iv(this.addr,e)}function tw(n,e){n.uniform3iv(this.addr,e)}function nw(n,e){n.uniform4iv(this.addr,e)}function iw(n,e){n.uniform1uiv(this.addr,e)}function sw(n,e){n.uniform2uiv(this.addr,e)}function rw(n,e){n.uniform3uiv(this.addr,e)}function aw(n,e){n.uniform4uiv(this.addr,e)}function ow(n,e,t){let i=this.cache,s=e.length,r=Xd(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),En(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=dp:a=L0;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function lw(n,e,t){let i=this.cache,s=e.length,r=Xd(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),En(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||N0,r[a])}function cw(n,e,t){let i=this.cache,s=e.length,r=Xd(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),En(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||F0,r[a])}function dw(n,e,t){let i=this.cache,s=e.length,r=Xd(t,s);Sn(i,r)||(n.uniform1iv(this.addr,r),En(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||D0,r[a])}function hw(n){switch(n){case 5126:return q2;case 35664:return X2;case 35665:return Y2;case 35666:return j2;case 35674:return Z2;case 35675:return J2;case 35676:return K2;case 5124:case 35670:return Q2;case 35667:case 35671:return ew;case 35668:case 35672:return tw;case 35669:case 35673:return nw;case 5125:return iw;case 36294:return sw;case 36295:return rw;case 36296:return aw;case 35678:case 36198:case 36298:case 36306:case 35682:return ow;case 35679:case 36299:case 36307:return lw;case 35680:case 36300:case 36308:case 36293:return cw;case 36289:case 36303:case 36311:case 36292:return dw}}var hp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=W2(t.type)}},fp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=hw(t.type)}},pp=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},lp=/(\w+)(\])?(\[|\.)?/g;function y0(n,e){n.seq.push(e),n.map[e.id]=e}function fw(n,e,t){let i=n.name,s=i.length;for(lp.lastIndex=0;;){let r=lp.exec(i),a=lp.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){y0(t,l===void 0?new hp(o,n,e):new fp(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new pp(o),y0(t,h)),t=h}}}var Ga=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);fw(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=i[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function w0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var pw=37297,uw=0;function mw(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var _0=new xt;function gw(n){At._getMatrix(_0,At.workingColorSpace,n);let e=`mat3( ${_0.elements.map(t=>t.toFixed(4))} )`;switch(At.getTransfer(n)){case Co:return[e,"LinearTransferOETF"];case Dt:return[e,"sRGBTransferOETF"];default:return ot("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function M0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+mw(n.getShaderSource(e),o)}else return r}function xw(n,e){let t=gw(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var vw={[Nf]:"Linear",[Ff]:"Reinhard",[Uf]:"Cineon",[Gi]:"ACESFilmic",[Bf]:"AgX",[zf]:"Neutral",[Of]:"Custom"};function bw(n,e){let t=vw[e];return t===void 0?(ot("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var $d=new G;function yw(){At.getLuminanceCoefficients($d);let n=$d.x.toFixed(4),e=$d.y.toFixed(4),t=$d.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ww(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ul).join(`
`)}function _w(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function Mw(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ul(n){return n!==""}function S0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function E0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Sw=/^[ \t]*#include +<([\w\d./]+)>/gm;function up(n){return n.replace(Sw,Tw)}var Ew=new Map;function Tw(n,e){let t=vt[e];if(t===void 0){let i=Ew.get(e);if(i!==void 0)t=vt[i],ot('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return up(t)}var Aw=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function T0(n){return n.replace(Aw,Rw)}function Rw(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function A0(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var Cw={[sl]:"SHADOWMAP_TYPE_PCF",[Ba]:"SHADOWMAP_TYPE_VSM"};function Iw(n){return Cw[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var kw={[sr]:"ENVMAP_TYPE_CUBE",[Br]:"ENVMAP_TYPE_CUBE",[rl]:"ENVMAP_TYPE_CUBE_UV"};function Pw(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":kw[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var Lw={[Br]:"ENVMAP_MODE_REFRACTION"};function Dw(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":Lw[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Nw={[Df]:"ENVMAP_BLENDING_MULTIPLY",[Wm]:"ENVMAP_BLENDING_MIX",[qm]:"ENVMAP_BLENDING_ADD"};function Fw(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":Nw[n.combine]||"ENVMAP_BLENDING_NONE"}function Uw(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Ow(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Iw(t),l=Pw(t),d=Dw(t),h=Fw(t),f=Uw(t),p=ww(t),m=_w(r),x=s.createProgram(),g,u,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(ul).join(`
`),g.length>0&&(g+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(ul).join(`
`),u.length>0&&(u+=`
`)):(g=[A0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ul).join(`
`),u=[A0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Vi?"#define TONE_MAPPING":"",t.toneMapping!==Vi?vt.tonemapping_pars_fragment:"",t.toneMapping!==Vi?bw("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",vt.colorspace_pars_fragment,xw("linearToOutputTexel",t.outputColorSpace),yw(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ul).join(`
`)),a=up(a),a=S0(a,t),a=E0(a,t),o=up(o),o=S0(o,t),o=E0(o,t),a=T0(a),o=T0(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,u=["#define varying in",t.glslVersion===jf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===jf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let b=v+g+a,y=v+u+o,_=w0(s,s.VERTEX_SHADER,b),M=w0(s,s.FRAGMENT_SHADER,y);s.attachShader(x,_),s.attachShader(x,M),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function R(C){if(n.debug.checkShaderErrors){let N=s.getProgramInfoLog(x)||"",S=s.getShaderInfoLog(_)||"",A=s.getShaderInfoLog(M)||"",P=N.trim(),U=S.trim(),F=A.trim(),O=!0,H=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(O=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,_,M);else{let z=M0(s,_,"vertex"),$=M0(s,M,"fragment");ct("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+P+`
`+z+`
`+$)}else P!==""?ot("WebGLProgram: Program Info Log:",P):(U===""||F==="")&&(H=!1);H&&(C.diagnostics={runnable:O,programLog:P,vertexShader:{log:U,prefix:g},fragmentShader:{log:F,prefix:u}})}s.deleteShader(_),s.deleteShader(M),k=new Ga(s,x),w=Mw(s,x)}let k;this.getUniforms=function(){return k===void 0&&R(this),k};let w;this.getAttributes=function(){return w===void 0&&R(this),w};let T=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=s.getProgramParameter(x,pw)),T},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=uw++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=_,this.fragmentShader=M,this}var Bw=0,mp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new gp(e),t.set(e,i)),i}},gp=class{constructor(e){this.id=Bw++,this.code=e,this.usedTimes=0}};function zw(n,e,t,i,s,r,a){let o=new Po,c=new mp,l=new Set,d=[],h=new Map,f=s.logarithmicDepthBuffer,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return l.add(w),w===0?"uv":`uv${w}`}function g(w,T,C,N,S){let A=N.fog,P=S.geometry,U=w.isMeshStandardMaterial?N.environment:null,F=(w.isMeshStandardMaterial?t:e).get(w.envMap||U),O=F&&F.mapping===rl?F.image.height:null,H=m[w.type];w.precision!==null&&(p=s.getMaxPrecision(w.precision),p!==w.precision&&ot("WebGLProgram.getParameters:",w.precision,"not supported, using",p,"instead."));let z=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,$=z!==void 0?z.length:0,xe=0;P.morphAttributes.position!==void 0&&(xe=1),P.morphAttributes.normal!==void 0&&(xe=2),P.morphAttributes.color!==void 0&&(xe=3);let Y,re,Le,j;if(H){let gt=os[H];Y=gt.vertexShader,re=gt.fragmentShader}else Y=w.vertexShader,re=w.fragmentShader,c.update(w),Le=c.getVertexShaderID(w),j=c.getFragmentShaderID(w);let ie=n.getRenderTarget(),Z=n.state.buffers.depth.getReversed(),ue=S.isInstancedMesh===!0,Me=S.isBatchedMesh===!0,Ue=!!w.map,me=!!w.matcap,Te=!!F,Q=!!w.aoMap,be=!!w.lightMap,ge=!!w.bumpMap,Ie=!!w.normalMap,B=!!w.displacementMap,Ze=!!w.emissiveMap,Ce=!!w.metalnessMap,ee=!!w.roughnessMap,ae=w.anisotropy>0,L=w.clearcoat>0,I=w.dispersion>0,W=w.iridescence>0,oe=w.sheen>0,we=w.transmission>0,de=ae&&!!w.anisotropyMap,Ge=L&&!!w.clearcoatMap,ke=L&&!!w.clearcoatNormalMap,qe=L&&!!w.clearcoatRoughnessMap,st=W&&!!w.iridescenceMap,Ae=W&&!!w.iridescenceThicknessMap,Be=oe&&!!w.sheenColorMap,Je=oe&&!!w.sheenRoughnessMap,Qe=!!w.specularMap,De=!!w.specularColorMap,ut=!!w.specularIntensityMap,X=we&&!!w.transmissionMap,$e=we&&!!w.thicknessMap,Pe=!!w.gradientMap,ze=!!w.alphaMap,Re=w.alphaTest>0,he=!!w.alphaHash,ye=!!w.extensions,et=Vi;w.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(et=n.toneMapping);let bt={shaderID:H,shaderType:w.type,shaderName:w.name,vertexShader:Y,fragmentShader:re,defines:w.defines,customVertexShaderID:Le,customFragmentShaderID:j,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:p,batching:Me,batchingColor:Me&&S._colorsTexture!==null,instancing:ue,instancingColor:ue&&S.instanceColor!==null,instancingMorph:ue&&S.morphTexture!==null,outputColorSpace:ie===null?n.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:Lr,alphaToCoverage:!!w.alphaToCoverage,map:Ue,matcap:me,envMap:Te,envMapMode:Te&&F.mapping,envMapCubeUVHeight:O,aoMap:Q,lightMap:be,bumpMap:ge,normalMap:Ie,displacementMap:B,emissiveMap:Ze,normalMapObjectSpace:Ie&&w.normalMapType===jm,normalMapTangentSpace:Ie&&w.normalMapType===Yf,metalnessMap:Ce,roughnessMap:ee,anisotropy:ae,anisotropyMap:de,clearcoat:L,clearcoatMap:Ge,clearcoatNormalMap:ke,clearcoatRoughnessMap:qe,dispersion:I,iridescence:W,iridescenceMap:st,iridescenceThicknessMap:Ae,sheen:oe,sheenColorMap:Be,sheenRoughnessMap:Je,specularMap:Qe,specularColorMap:De,specularIntensityMap:ut,transmission:we,transmissionMap:X,thicknessMap:$e,gradientMap:Pe,opaque:w.transparent===!1&&w.blending===Ts&&w.alphaToCoverage===!1,alphaMap:ze,alphaTest:Re,alphaHash:he,combine:w.combine,mapUv:Ue&&x(w.map.channel),aoMapUv:Q&&x(w.aoMap.channel),lightMapUv:be&&x(w.lightMap.channel),bumpMapUv:ge&&x(w.bumpMap.channel),normalMapUv:Ie&&x(w.normalMap.channel),displacementMapUv:B&&x(w.displacementMap.channel),emissiveMapUv:Ze&&x(w.emissiveMap.channel),metalnessMapUv:Ce&&x(w.metalnessMap.channel),roughnessMapUv:ee&&x(w.roughnessMap.channel),anisotropyMapUv:de&&x(w.anisotropyMap.channel),clearcoatMapUv:Ge&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:ke&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:qe&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:st&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:Ae&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:Be&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Je&&x(w.sheenRoughnessMap.channel),specularMapUv:Qe&&x(w.specularMap.channel),specularColorMapUv:De&&x(w.specularColorMap.channel),specularIntensityMapUv:ut&&x(w.specularIntensityMap.channel),transmissionMapUv:X&&x(w.transmissionMap.channel),thicknessMapUv:$e&&x(w.thicknessMap.channel),alphaMapUv:ze&&x(w.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(Ie||ae),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!P.attributes.uv&&(Ue||ze),fog:!!A,useFog:w.fog===!0,fogExp2:!!A&&A.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Z,skinning:S.isSkinnedMesh===!0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:xe,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&C.length>0,shadowMapType:n.shadowMap.type,toneMapping:et,decodeVideoTexture:Ue&&w.map.isVideoTexture===!0&&At.getTransfer(w.map.colorSpace)===Dt,decodeVideoTextureEmissive:Ze&&w.emissiveMap.isVideoTexture===!0&&At.getTransfer(w.emissiveMap.colorSpace)===Dt,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===an,flipSided:w.side===Dn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:ye&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ye&&w.extensions.multiDraw===!0||Me)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return bt.vertexUv1s=l.has(1),bt.vertexUv2s=l.has(2),bt.vertexUv3s=l.has(3),l.clear(),bt}function u(w){let T=[];if(w.shaderID?T.push(w.shaderID):(T.push(w.customVertexShaderID),T.push(w.customFragmentShaderID)),w.defines!==void 0)for(let C in w.defines)T.push(C),T.push(w.defines[C]);return w.isRawShaderMaterial===!1&&(v(T,w),b(T,w),T.push(n.outputColorSpace)),T.push(w.customProgramCacheKey),T.join()}function v(w,T){w.push(T.precision),w.push(T.outputColorSpace),w.push(T.envMapMode),w.push(T.envMapCubeUVHeight),w.push(T.mapUv),w.push(T.alphaMapUv),w.push(T.lightMapUv),w.push(T.aoMapUv),w.push(T.bumpMapUv),w.push(T.normalMapUv),w.push(T.displacementMapUv),w.push(T.emissiveMapUv),w.push(T.metalnessMapUv),w.push(T.roughnessMapUv),w.push(T.anisotropyMapUv),w.push(T.clearcoatMapUv),w.push(T.clearcoatNormalMapUv),w.push(T.clearcoatRoughnessMapUv),w.push(T.iridescenceMapUv),w.push(T.iridescenceThicknessMapUv),w.push(T.sheenColorMapUv),w.push(T.sheenRoughnessMapUv),w.push(T.specularMapUv),w.push(T.specularColorMapUv),w.push(T.specularIntensityMapUv),w.push(T.transmissionMapUv),w.push(T.thicknessMapUv),w.push(T.combine),w.push(T.fogExp2),w.push(T.sizeAttenuation),w.push(T.morphTargetsCount),w.push(T.morphAttributeCount),w.push(T.numDirLights),w.push(T.numPointLights),w.push(T.numSpotLights),w.push(T.numSpotLightMaps),w.push(T.numHemiLights),w.push(T.numRectAreaLights),w.push(T.numDirLightShadows),w.push(T.numPointLightShadows),w.push(T.numSpotLightShadows),w.push(T.numSpotLightShadowsWithMaps),w.push(T.numLightProbes),w.push(T.shadowMapType),w.push(T.toneMapping),w.push(T.numClippingPlanes),w.push(T.numClipIntersection),w.push(T.depthPacking)}function b(w,T){o.disableAll(),T.instancing&&o.enable(0),T.instancingColor&&o.enable(1),T.instancingMorph&&o.enable(2),T.matcap&&o.enable(3),T.envMap&&o.enable(4),T.normalMapObjectSpace&&o.enable(5),T.normalMapTangentSpace&&o.enable(6),T.clearcoat&&o.enable(7),T.iridescence&&o.enable(8),T.alphaTest&&o.enable(9),T.vertexColors&&o.enable(10),T.vertexAlphas&&o.enable(11),T.vertexUv1s&&o.enable(12),T.vertexUv2s&&o.enable(13),T.vertexUv3s&&o.enable(14),T.vertexTangents&&o.enable(15),T.anisotropy&&o.enable(16),T.alphaHash&&o.enable(17),T.batching&&o.enable(18),T.dispersion&&o.enable(19),T.batchingColor&&o.enable(20),T.gradientMap&&o.enable(21),w.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.reversedDepthBuffer&&o.enable(4),T.skinning&&o.enable(5),T.morphTargets&&o.enable(6),T.morphNormals&&o.enable(7),T.morphColors&&o.enable(8),T.premultipliedAlpha&&o.enable(9),T.shadowMapEnabled&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),T.decodeVideoTextureEmissive&&o.enable(20),T.alphaToCoverage&&o.enable(21),w.push(o.mask)}function y(w){let T=m[w.type],C;if(T){let N=os[T];C=Vd.clone(N.uniforms)}else C=w.uniforms;return C}function _(w,T){let C=h.get(T);return C!==void 0?++C.usedTimes:(C=new Ow(n,T,w,r),d.push(C),h.set(T,C)),C}function M(w){if(--w.usedTimes===0){let T=d.indexOf(w);d[T]=d[d.length-1],d.pop(),h.delete(w.cacheKey),w.destroy()}}function R(w){c.remove(w)}function k(){c.dispose()}return{getParameters:g,getProgramCacheKey:u,getUniforms:y,acquireProgram:_,releaseProgram:M,releaseShaderCache:R,programs:d,dispose:k}}function Hw(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,c){n.get(a)[o]=c}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Vw(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function R0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function C0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,f,p,m,x,g){let u=n[e];return u===void 0?(u={id:h.id,object:h,geometry:f,material:p,groupOrder:m,renderOrder:h.renderOrder,z:x,group:g},n[e]=u):(u.id=h.id,u.object=h,u.geometry=f,u.material=p,u.groupOrder=m,u.renderOrder=h.renderOrder,u.z=x,u.group=g),e++,u}function o(h,f,p,m,x,g){let u=a(h,f,p,m,x,g);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):t.push(u)}function c(h,f,p,m,x,g){let u=a(h,f,p,m,x,g);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function l(h,f){t.length>1&&t.sort(h||Vw),i.length>1&&i.sort(f||R0),s.length>1&&s.sort(f||R0)}function d(){for(let h=e,f=n.length;h<f;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:c,finish:d,sort:l}}function Gw(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new C0,n.set(i,[a])):s>=r.length?(a=new C0,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function $w(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new G,color:new tt};break;case"SpotLight":t={position:new G,direction:new G,color:new tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new tt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new tt,groundColor:new tt};break;case"RectAreaLight":t={color:new tt,position:new G,halfWidth:new G,halfHeight:new G};break}return n[e.id]=t,t}}}function Ww(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var qw=0;function Xw(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Yw(n){let e=new $w,t=Ww(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new G);let s=new G,r=new Tt,a=new Tt;function o(l){let d=0,h=0,f=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let p=0,m=0,x=0,g=0,u=0,v=0,b=0,y=0,_=0,M=0,R=0;l.sort(Xw);for(let w=0,T=l.length;w<T;w++){let C=l[w],N=C.color,S=C.intensity,A=C.distance,P=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Cs?P=C.shadow.map.texture:P=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)d+=N.r*S,h+=N.g*S,f+=N.b*S;else if(C.isLightProbe){for(let U=0;U<9;U++)i.probe[U].addScaledVector(C.sh.coefficients[U],S);R++}else if(C.isDirectionalLight){let U=e.get(C);if(U.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let F=C.shadow,O=t.get(C);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize=F.mapSize,i.directionalShadow[p]=O,i.directionalShadowMap[p]=P,i.directionalShadowMatrix[p]=C.shadow.matrix,v++}i.directional[p]=U,p++}else if(C.isSpotLight){let U=e.get(C);U.position.setFromMatrixPosition(C.matrixWorld),U.color.copy(N).multiplyScalar(S),U.distance=A,U.coneCos=Math.cos(C.angle),U.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),U.decay=C.decay,i.spot[x]=U;let F=C.shadow;if(C.map&&(i.spotLightMap[_]=C.map,_++,F.updateMatrices(C),C.castShadow&&M++),i.spotLightMatrix[x]=F.matrix,C.castShadow){let O=t.get(C);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize=F.mapSize,i.spotShadow[x]=O,i.spotShadowMap[x]=P,y++}x++}else if(C.isRectAreaLight){let U=e.get(C);U.color.copy(N).multiplyScalar(S),U.halfWidth.set(C.width*.5,0,0),U.halfHeight.set(0,C.height*.5,0),i.rectArea[g]=U,g++}else if(C.isPointLight){let U=e.get(C);if(U.color.copy(C.color).multiplyScalar(C.intensity),U.distance=C.distance,U.decay=C.decay,C.castShadow){let F=C.shadow,O=t.get(C);O.shadowIntensity=F.intensity,O.shadowBias=F.bias,O.shadowNormalBias=F.normalBias,O.shadowRadius=F.radius,O.shadowMapSize=F.mapSize,O.shadowCameraNear=F.camera.near,O.shadowCameraFar=F.camera.far,i.pointShadow[m]=O,i.pointShadowMap[m]=P,i.pointShadowMatrix[m]=C.shadow.matrix,b++}i.point[m]=U,m++}else if(C.isHemisphereLight){let U=e.get(C);U.skyColor.copy(C.color).multiplyScalar(S),U.groundColor.copy(C.groundColor).multiplyScalar(S),i.hemi[u]=U,u++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ve.LTC_FLOAT_1,i.rectAreaLTC2=Ve.LTC_FLOAT_2):(i.rectAreaLTC1=Ve.LTC_HALF_1,i.rectAreaLTC2=Ve.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=f;let k=i.hash;(k.directionalLength!==p||k.pointLength!==m||k.spotLength!==x||k.rectAreaLength!==g||k.hemiLength!==u||k.numDirectionalShadows!==v||k.numPointShadows!==b||k.numSpotShadows!==y||k.numSpotMaps!==_||k.numLightProbes!==R)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=g,i.point.length=m,i.hemi.length=u,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=y,i.spotShadowMap.length=y,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=y+_-M,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=R,k.directionalLength=p,k.pointLength=m,k.spotLength=x,k.rectAreaLength=g,k.hemiLength=u,k.numDirectionalShadows=v,k.numPointShadows=b,k.numSpotShadows=y,k.numSpotMaps=_,k.numLightProbes=R,i.version=qw++)}function c(l,d){let h=0,f=0,p=0,m=0,x=0,g=d.matrixWorldInverse;for(let u=0,v=l.length;u<v;u++){let b=l[u];if(b.isDirectionalLight){let y=i.directional[h];y.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),h++}else if(b.isSpotLight){let y=i.spot[p];y.position.setFromMatrixPosition(b.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),p++}else if(b.isRectAreaLight){let y=i.rectArea[m];y.position.setFromMatrixPosition(b.matrixWorld),y.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),y.halfWidth.set(b.width*.5,0,0),y.halfHeight.set(0,b.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),m++}else if(b.isPointLight){let y=i.point[f];y.position.setFromMatrixPosition(b.matrixWorld),y.position.applyMatrix4(g),f++}else if(b.isHemisphereLight){let y=i.hemi[x];y.direction.setFromMatrixPosition(b.matrixWorld),y.direction.transformDirection(g),x++}}}return{setup:o,setupView:c,state:i}}function I0(n){let e=new Yw(n),t=[],i=[];function s(d){l.camera=d,t.length=0,i.length=0}function r(d){t.push(d)}function a(d){i.push(d)}function o(){e.setup(t)}function c(d){e.setupView(t,d)}let l={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function jw(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new I0(n),e.set(s,[o])):r>=a.length?(o=new I0(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Zw=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Jw=`uniform sampler2D shadow_pass;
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
}`,Kw=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],Qw=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],k0=new Tt,pl=new G,cp=new G;function e_(n,e,t){let i=new Pa,s=new Fe,r=new Fe,a=new It,o=new kc,c=new Pc,l={},d=t.maxTextureSize,h={[Es]:Dn,[Dn]:Es,[an]:an},f=new Qt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:Zw,fragmentShader:Jw}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new _t;m.setAttribute("position",new fn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ht(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=sl;let u=this.type;this.render=function(M,R,k){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;M.type===ir&&(ot("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),M.type=sl);let w=n.getRenderTarget(),T=n.getActiveCubeFace(),C=n.getActiveMipmapLevel(),N=n.state;N.setBlending(is),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let S=u!==this.type;S&&R.traverse(function(A){A.material&&(Array.isArray(A.material)?A.material.forEach(P=>P.needsUpdate=!0):A.material.needsUpdate=!0)});for(let A=0,P=M.length;A<P;A++){let U=M[A],F=U.shadow;if(F===void 0){ot("WebGLShadowMap:",U,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let O=F.getFrameExtents();if(s.multiply(O),r.copy(F.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/O.x),s.x=r.x*O.x,F.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/O.y),s.y=r.y*O.y,F.mapSize.y=r.y)),F.map===null||S===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===Ba){if(U.isPointLight){ot("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new oi(s.x,s.y,{format:Cs,type:rs,minFilter:Ut,magFilter:Ut,generateMipmaps:!1}),F.map.texture.name=U.name+".shadowMap",F.map.depthTexture=new Ks(s.x,s.y,Ci),F.map.depthTexture.name=U.name+".shadowMapDepth",F.map.depthTexture.format=Qi,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Rn,F.map.depthTexture.magFilter=Rn}else{U.isPointLight?(F.map=new Uo(s.x),F.map.depthTexture=new Mc(s.x,$i)):(F.map=new oi(s.x,s.y),F.map.depthTexture=new Ks(s.x,s.y,$i)),F.map.depthTexture.name=U.name+".shadowMap",F.map.depthTexture.format=Qi;let z=n.state.buffers.depth.getReversed();this.type===sl?(F.map.depthTexture.compareFunction=z?Hd:zd,F.map.depthTexture.minFilter=Ut,F.map.depthTexture.magFilter=Ut):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Rn,F.map.depthTexture.magFilter=Rn)}F.camera.updateProjectionMatrix()}let H=F.map.isWebGLCubeRenderTarget?6:1;for(let z=0;z<H;z++){if(F.map.isWebGLCubeRenderTarget)n.setRenderTarget(F.map,z),n.clear();else{z===0&&(n.setRenderTarget(F.map),n.clear());let $=F.getViewport(z);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),N.viewport(a)}if(U.isPointLight){let $=F.camera,xe=F.matrix,Y=U.distance||$.far;Y!==$.far&&($.far=Y,$.updateProjectionMatrix()),pl.setFromMatrixPosition(U.matrixWorld),$.position.copy(pl),cp.copy($.position),cp.add(Kw[z]),$.up.copy(Qw[z]),$.lookAt(cp),$.updateMatrixWorld(),xe.makeTranslation(-pl.x,-pl.y,-pl.z),k0.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),F._frustum.setFromProjectionMatrix(k0,$.coordinateSystem,$.reversedDepth)}else F.updateMatrices(U);i=F.getFrustum(),y(R,k,F.camera,U,this.type)}F.isPointLightShadow!==!0&&this.type===Ba&&v(F,k),F.needsUpdate=!1}u=this.type,g.needsUpdate=!1,n.setRenderTarget(w,T,C)};function v(M,R){let k=e.update(x);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,p.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new oi(s.x,s.y,{format:Cs,type:rs})),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(R,null,k,f,x,null),p.uniforms.shadow_pass.value=M.mapPass.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(R,null,k,p,x,null)}function b(M,R,k,w){let T=null,C=k.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)T=C;else if(T=k.isPointLight===!0?c:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let N=T.uuid,S=R.uuid,A=l[N];A===void 0&&(A={},l[N]=A);let P=A[S];P===void 0&&(P=T.clone(),A[S]=P,R.addEventListener("dispose",_)),T=P}if(T.visible=R.visible,T.wireframe=R.wireframe,w===Ba?T.side=R.shadowSide!==null?R.shadowSide:R.side:T.side=R.shadowSide!==null?R.shadowSide:h[R.side],T.alphaMap=R.alphaMap,T.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,T.map=R.map,T.clipShadows=R.clipShadows,T.clippingPlanes=R.clippingPlanes,T.clipIntersection=R.clipIntersection,T.displacementMap=R.displacementMap,T.displacementScale=R.displacementScale,T.displacementBias=R.displacementBias,T.wireframeLinewidth=R.wireframeLinewidth,T.linewidth=R.linewidth,k.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let N=n.properties.get(T);N.light=k}return T}function y(M,R,k,w,T){if(M.visible===!1)return;if(M.layers.test(R.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&T===Ba)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,M.matrixWorld);let S=e.update(M),A=M.material;if(Array.isArray(A)){let P=S.groups;for(let U=0,F=P.length;U<F;U++){let O=P[U],H=A[O.materialIndex];if(H&&H.visible){let z=b(M,H,w,T);M.onBeforeShadow(n,M,R,k,S,z,O),n.renderBufferDirect(k,null,S,z,M,O),M.onAfterShadow(n,M,R,k,S,z,O)}}}else if(A.visible){let P=b(M,A,w,T);M.onBeforeShadow(n,M,R,k,S,P,null),n.renderBufferDirect(k,null,S,P,M,null),M.onAfterShadow(n,M,R,k,S,P,null)}}let N=M.children;for(let S=0,A=N.length;S<A;S++)y(N[S],R,k,w,T)}function _(M){M.target.removeEventListener("dispose",_);for(let k in l){let w=l[k],T=M.target.uuid;T in w&&(w[T].dispose(),delete w[T])}}}var t_={[qc]:Xc,[Yc]:Jc,[jc]:Kc,[Pr]:Zc,[Xc]:qc,[Jc]:Yc,[Kc]:jc,[Zc]:Pr};function n_(n,e){function t(){let X=!1,$e=new It,Pe=null,ze=new It(0,0,0,0);return{setMask:function(Re){Pe!==Re&&!X&&(n.colorMask(Re,Re,Re,Re),Pe=Re)},setLocked:function(Re){X=Re},setClear:function(Re,he,ye,et,bt){bt===!0&&(Re*=et,he*=et,ye*=et),$e.set(Re,he,ye,et),ze.equals($e)===!1&&(n.clearColor(Re,he,ye,et),ze.copy($e))},reset:function(){X=!1,Pe=null,ze.set(-1,0,0,0)}}}function i(){let X=!1,$e=!1,Pe=null,ze=null,Re=null;return{setReversed:function(he){if($e!==he){let ye=e.get("EXT_clip_control");he?ye.clipControlEXT(ye.LOWER_LEFT_EXT,ye.ZERO_TO_ONE_EXT):ye.clipControlEXT(ye.LOWER_LEFT_EXT,ye.NEGATIVE_ONE_TO_ONE_EXT),$e=he;let et=Re;Re=null,this.setClear(et)}},getReversed:function(){return $e},setTest:function(he){he?ie(n.DEPTH_TEST):Z(n.DEPTH_TEST)},setMask:function(he){Pe!==he&&!X&&(n.depthMask(he),Pe=he)},setFunc:function(he){if($e&&(he=t_[he]),ze!==he){switch(he){case qc:n.depthFunc(n.NEVER);break;case Xc:n.depthFunc(n.ALWAYS);break;case Yc:n.depthFunc(n.LESS);break;case Pr:n.depthFunc(n.LEQUAL);break;case jc:n.depthFunc(n.EQUAL);break;case Zc:n.depthFunc(n.GEQUAL);break;case Jc:n.depthFunc(n.GREATER);break;case Kc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ze=he}},setLocked:function(he){X=he},setClear:function(he){Re!==he&&($e&&(he=1-he),n.clearDepth(he),Re=he)},reset:function(){X=!1,Pe=null,ze=null,Re=null,$e=!1}}}function s(){let X=!1,$e=null,Pe=null,ze=null,Re=null,he=null,ye=null,et=null,bt=null;return{setTest:function(gt){X||(gt?ie(n.STENCIL_TEST):Z(n.STENCIL_TEST))},setMask:function(gt){$e!==gt&&!X&&(n.stencilMask(gt),$e=gt)},setFunc:function(gt,Ht,Nn){(Pe!==gt||ze!==Ht||Re!==Nn)&&(n.stencilFunc(gt,Ht,Nn),Pe=gt,ze=Ht,Re=Nn)},setOp:function(gt,Ht,Nn){(he!==gt||ye!==Ht||et!==Nn)&&(n.stencilOp(gt,Ht,Nn),he=gt,ye=Ht,et=Nn)},setLocked:function(gt){X=gt},setClear:function(gt){bt!==gt&&(n.clearStencil(gt),bt=gt)},reset:function(){X=!1,$e=null,Pe=null,ze=null,Re=null,he=null,ye=null,et=null,bt=null}}}let r=new t,a=new i,o=new s,c=new WeakMap,l=new WeakMap,d={},h={},f=new WeakMap,p=[],m=null,x=!1,g=null,u=null,v=null,b=null,y=null,_=null,M=null,R=new tt(0,0,0),k=0,w=!1,T=null,C=null,N=null,S=null,A=null,P=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,F=0,O=n.getParameter(n.VERSION);O.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(O)[1]),U=F>=1):O.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),U=F>=2);let H=null,z={},$=n.getParameter(n.SCISSOR_BOX),xe=n.getParameter(n.VIEWPORT),Y=new It().fromArray($),re=new It().fromArray(xe);function Le(X,$e,Pe,ze){let Re=new Uint8Array(4),he=n.createTexture();n.bindTexture(X,he),n.texParameteri(X,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(X,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ye=0;ye<Pe;ye++)X===n.TEXTURE_3D||X===n.TEXTURE_2D_ARRAY?n.texImage3D($e,0,n.RGBA,1,1,ze,0,n.RGBA,n.UNSIGNED_BYTE,Re):n.texImage2D($e+ye,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Re);return he}let j={};j[n.TEXTURE_2D]=Le(n.TEXTURE_2D,n.TEXTURE_2D,1),j[n.TEXTURE_CUBE_MAP]=Le(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[n.TEXTURE_2D_ARRAY]=Le(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),j[n.TEXTURE_3D]=Le(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ie(n.DEPTH_TEST),a.setFunc(Pr),ge(!1),Ie(kf),ie(n.CULL_FACE),Q(is);function ie(X){d[X]!==!0&&(n.enable(X),d[X]=!0)}function Z(X){d[X]!==!1&&(n.disable(X),d[X]=!1)}function ue(X,$e){return h[X]!==$e?(n.bindFramebuffer(X,$e),h[X]=$e,X===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=$e),X===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=$e),!0):!1}function Me(X,$e){let Pe=p,ze=!1;if(X){Pe=f.get($e),Pe===void 0&&(Pe=[],f.set($e,Pe));let Re=X.textures;if(Pe.length!==Re.length||Pe[0]!==n.COLOR_ATTACHMENT0){for(let he=0,ye=Re.length;he<ye;he++)Pe[he]=n.COLOR_ATTACHMENT0+he;Pe.length=Re.length,ze=!0}}else Pe[0]!==n.BACK&&(Pe[0]=n.BACK,ze=!0);ze&&n.drawBuffers(Pe)}function Ue(X){return m!==X?(n.useProgram(X),m=X,!0):!1}let me={[Js]:n.FUNC_ADD,[Im]:n.FUNC_SUBTRACT,[km]:n.FUNC_REVERSE_SUBTRACT};me[Pm]=n.MIN,me[Lm]=n.MAX;let Te={[Dm]:n.ZERO,[Nm]:n.ONE,[Fm]:n.SRC_COLOR,[pc]:n.SRC_ALPHA,[Vm]:n.SRC_ALPHA_SATURATE,[zm]:n.DST_COLOR,[Om]:n.DST_ALPHA,[Um]:n.ONE_MINUS_SRC_COLOR,[uc]:n.ONE_MINUS_SRC_ALPHA,[Hm]:n.ONE_MINUS_DST_COLOR,[Bm]:n.ONE_MINUS_DST_ALPHA,[Gm]:n.CONSTANT_COLOR,[$m]:n.ONE_MINUS_CONSTANT_COLOR,[$c]:n.CONSTANT_ALPHA,[Wc]:n.ONE_MINUS_CONSTANT_ALPHA};function Q(X,$e,Pe,ze,Re,he,ye,et,bt,gt){if(X===is){x===!0&&(Z(n.BLEND),x=!1);return}if(x===!1&&(ie(n.BLEND),x=!0),X!==Gc){if(X!==g||gt!==w){if((u!==Js||y!==Js)&&(n.blendEquation(n.FUNC_ADD),u=Js,y=Js),gt)switch(X){case Ts:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ss:n.blendFunc(n.ONE,n.ONE);break;case Pf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Lf:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ct("WebGLState: Invalid blending: ",X);break}else switch(X){case Ts:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ss:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Pf:ct("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Lf:ct("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ct("WebGLState: Invalid blending: ",X);break}v=null,b=null,_=null,M=null,R.set(0,0,0),k=0,g=X,w=gt}return}Re=Re||$e,he=he||Pe,ye=ye||ze,($e!==u||Re!==y)&&(n.blendEquationSeparate(me[$e],me[Re]),u=$e,y=Re),(Pe!==v||ze!==b||he!==_||ye!==M)&&(n.blendFuncSeparate(Te[Pe],Te[ze],Te[he],Te[ye]),v=Pe,b=ze,_=he,M=ye),(et.equals(R)===!1||bt!==k)&&(n.blendColor(et.r,et.g,et.b,bt),R.copy(et),k=bt),g=X,w=!1}function be(X,$e){X.side===an?Z(n.CULL_FACE):ie(n.CULL_FACE);let Pe=X.side===Dn;$e&&(Pe=!Pe),ge(Pe),X.blending===Ts&&X.transparent===!1?Q(is):Q(X.blending,X.blendEquation,X.blendSrc,X.blendDst,X.blendEquationAlpha,X.blendSrcAlpha,X.blendDstAlpha,X.blendColor,X.blendAlpha,X.premultipliedAlpha),a.setFunc(X.depthFunc),a.setTest(X.depthTest),a.setMask(X.depthWrite),r.setMask(X.colorWrite);let ze=X.stencilWrite;o.setTest(ze),ze&&(o.setMask(X.stencilWriteMask),o.setFunc(X.stencilFunc,X.stencilRef,X.stencilFuncMask),o.setOp(X.stencilFail,X.stencilZFail,X.stencilZPass)),Ze(X.polygonOffset,X.polygonOffsetFactor,X.polygonOffsetUnits),X.alphaToCoverage===!0?ie(n.SAMPLE_ALPHA_TO_COVERAGE):Z(n.SAMPLE_ALPHA_TO_COVERAGE)}function ge(X){T!==X&&(X?n.frontFace(n.CW):n.frontFace(n.CCW),T=X)}function Ie(X){X!==Rm?(ie(n.CULL_FACE),X!==C&&(X===kf?n.cullFace(n.BACK):X===Cm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Z(n.CULL_FACE),C=X}function B(X){X!==N&&(U&&n.lineWidth(X),N=X)}function Ze(X,$e,Pe){X?(ie(n.POLYGON_OFFSET_FILL),(S!==$e||A!==Pe)&&(n.polygonOffset($e,Pe),S=$e,A=Pe)):Z(n.POLYGON_OFFSET_FILL)}function Ce(X){X?ie(n.SCISSOR_TEST):Z(n.SCISSOR_TEST)}function ee(X){X===void 0&&(X=n.TEXTURE0+P-1),H!==X&&(n.activeTexture(X),H=X)}function ae(X,$e,Pe){Pe===void 0&&(H===null?Pe=n.TEXTURE0+P-1:Pe=H);let ze=z[Pe];ze===void 0&&(ze={type:void 0,texture:void 0},z[Pe]=ze),(ze.type!==X||ze.texture!==$e)&&(H!==Pe&&(n.activeTexture(Pe),H=Pe),n.bindTexture(X,$e||j[X]),ze.type=X,ze.texture=$e)}function L(){let X=z[H];X!==void 0&&X.type!==void 0&&(n.bindTexture(X.type,null),X.type=void 0,X.texture=void 0)}function I(){try{n.compressedTexImage2D(...arguments)}catch(X){ct("WebGLState:",X)}}function W(){try{n.compressedTexImage3D(...arguments)}catch(X){ct("WebGLState:",X)}}function oe(){try{n.texSubImage2D(...arguments)}catch(X){ct("WebGLState:",X)}}function we(){try{n.texSubImage3D(...arguments)}catch(X){ct("WebGLState:",X)}}function de(){try{n.compressedTexSubImage2D(...arguments)}catch(X){ct("WebGLState:",X)}}function Ge(){try{n.compressedTexSubImage3D(...arguments)}catch(X){ct("WebGLState:",X)}}function ke(){try{n.texStorage2D(...arguments)}catch(X){ct("WebGLState:",X)}}function qe(){try{n.texStorage3D(...arguments)}catch(X){ct("WebGLState:",X)}}function st(){try{n.texImage2D(...arguments)}catch(X){ct("WebGLState:",X)}}function Ae(){try{n.texImage3D(...arguments)}catch(X){ct("WebGLState:",X)}}function Be(X){Y.equals(X)===!1&&(n.scissor(X.x,X.y,X.z,X.w),Y.copy(X))}function Je(X){re.equals(X)===!1&&(n.viewport(X.x,X.y,X.z,X.w),re.copy(X))}function Qe(X,$e){let Pe=l.get($e);Pe===void 0&&(Pe=new WeakMap,l.set($e,Pe));let ze=Pe.get(X);ze===void 0&&(ze=n.getUniformBlockIndex($e,X.name),Pe.set(X,ze))}function De(X,$e){let ze=l.get($e).get(X);c.get($e)!==ze&&(n.uniformBlockBinding($e,ze,X.__bindingPointIndex),c.set($e,ze))}function ut(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},H=null,z={},h={},f=new WeakMap,p=[],m=null,x=!1,g=null,u=null,v=null,b=null,y=null,_=null,M=null,R=new tt(0,0,0),k=0,w=!1,T=null,C=null,N=null,S=null,A=null,Y.set(0,0,n.canvas.width,n.canvas.height),re.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ie,disable:Z,bindFramebuffer:ue,drawBuffers:Me,useProgram:Ue,setBlending:Q,setMaterial:be,setFlipSided:ge,setCullFace:Ie,setLineWidth:B,setPolygonOffset:Ze,setScissorTest:Ce,activeTexture:ee,bindTexture:ae,unbindTexture:L,compressedTexImage2D:I,compressedTexImage3D:W,texImage2D:st,texImage3D:Ae,updateUBOMapping:Qe,uniformBlockBinding:De,texStorage2D:ke,texStorage3D:qe,texSubImage2D:oe,texSubImage3D:we,compressedTexSubImage2D:de,compressedTexSubImage3D:Ge,scissor:Be,viewport:Je,reset:ut}}function i_(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Fe,d=new WeakMap,h,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(L,I){return p?new OffscreenCanvas(L,I):Ea("canvas")}function x(L,I,W){let oe=1,we=ae(L);if((we.width>W||we.height>W)&&(oe=W/Math.max(we.width,we.height)),oe<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){let de=Math.floor(oe*we.width),Ge=Math.floor(oe*we.height);h===void 0&&(h=m(de,Ge));let ke=I?m(de,Ge):h;return ke.width=de,ke.height=Ge,ke.getContext("2d").drawImage(L,0,0,de,Ge),ot("WebGLRenderer: Texture has been resized from ("+we.width+"x"+we.height+") to ("+de+"x"+Ge+")."),ke}else return"data"in L&&ot("WebGLRenderer: Image in DataTexture is too big ("+we.width+"x"+we.height+")."),L;return L}function g(L){return L.generateMipmaps}function u(L){n.generateMipmap(L)}function v(L){return L.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?n.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(L,I,W,oe,we=!1){if(L!==null){if(n[L]!==void 0)return n[L];ot("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let de=I;if(I===n.RED&&(W===n.FLOAT&&(de=n.R32F),W===n.HALF_FLOAT&&(de=n.R16F),W===n.UNSIGNED_BYTE&&(de=n.R8)),I===n.RED_INTEGER&&(W===n.UNSIGNED_BYTE&&(de=n.R8UI),W===n.UNSIGNED_SHORT&&(de=n.R16UI),W===n.UNSIGNED_INT&&(de=n.R32UI),W===n.BYTE&&(de=n.R8I),W===n.SHORT&&(de=n.R16I),W===n.INT&&(de=n.R32I)),I===n.RG&&(W===n.FLOAT&&(de=n.RG32F),W===n.HALF_FLOAT&&(de=n.RG16F),W===n.UNSIGNED_BYTE&&(de=n.RG8)),I===n.RG_INTEGER&&(W===n.UNSIGNED_BYTE&&(de=n.RG8UI),W===n.UNSIGNED_SHORT&&(de=n.RG16UI),W===n.UNSIGNED_INT&&(de=n.RG32UI),W===n.BYTE&&(de=n.RG8I),W===n.SHORT&&(de=n.RG16I),W===n.INT&&(de=n.RG32I)),I===n.RGB_INTEGER&&(W===n.UNSIGNED_BYTE&&(de=n.RGB8UI),W===n.UNSIGNED_SHORT&&(de=n.RGB16UI),W===n.UNSIGNED_INT&&(de=n.RGB32UI),W===n.BYTE&&(de=n.RGB8I),W===n.SHORT&&(de=n.RGB16I),W===n.INT&&(de=n.RGB32I)),I===n.RGBA_INTEGER&&(W===n.UNSIGNED_BYTE&&(de=n.RGBA8UI),W===n.UNSIGNED_SHORT&&(de=n.RGBA16UI),W===n.UNSIGNED_INT&&(de=n.RGBA32UI),W===n.BYTE&&(de=n.RGBA8I),W===n.SHORT&&(de=n.RGBA16I),W===n.INT&&(de=n.RGBA32I)),I===n.RGB&&(W===n.UNSIGNED_INT_5_9_9_9_REV&&(de=n.RGB9_E5),W===n.UNSIGNED_INT_10F_11F_11F_REV&&(de=n.R11F_G11F_B10F)),I===n.RGBA){let Ge=we?Co:At.getTransfer(oe);W===n.FLOAT&&(de=n.RGBA32F),W===n.HALF_FLOAT&&(de=n.RGBA16F),W===n.UNSIGNED_BYTE&&(de=Ge===Dt?n.SRGB8_ALPHA8:n.RGBA8),W===n.UNSIGNED_SHORT_4_4_4_4&&(de=n.RGBA4),W===n.UNSIGNED_SHORT_5_5_5_1&&(de=n.RGB5_A1)}return(de===n.R16F||de===n.R32F||de===n.RG16F||de===n.RG32F||de===n.RGBA16F||de===n.RGBA32F)&&e.get("EXT_color_buffer_float"),de}function y(L,I){let W;return L?I===null||I===$i||I===Ha?W=n.DEPTH24_STENCIL8:I===Ci?W=n.DEPTH32F_STENCIL8:I===za&&(W=n.DEPTH24_STENCIL8,ot("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):I===null||I===$i||I===Ha?W=n.DEPTH_COMPONENT24:I===Ci?W=n.DEPTH_COMPONENT32F:I===za&&(W=n.DEPTH_COMPONENT16),W}function _(L,I){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==Rn&&L.minFilter!==Ut?Math.log2(Math.max(I.width,I.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?I.mipmaps.length:1}function M(L){let I=L.target;I.removeEventListener("dispose",M),k(I),I.isVideoTexture&&d.delete(I)}function R(L){let I=L.target;I.removeEventListener("dispose",R),T(I)}function k(L){let I=i.get(L);if(I.__webglInit===void 0)return;let W=L.source,oe=f.get(W);if(oe){let we=oe[I.__cacheKey];we.usedTimes--,we.usedTimes===0&&w(L),Object.keys(oe).length===0&&f.delete(W)}i.remove(L)}function w(L){let I=i.get(L);n.deleteTexture(I.__webglTexture);let W=L.source,oe=f.get(W);delete oe[I.__cacheKey],a.memory.textures--}function T(L){let I=i.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),i.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let oe=0;oe<6;oe++){if(Array.isArray(I.__webglFramebuffer[oe]))for(let we=0;we<I.__webglFramebuffer[oe].length;we++)n.deleteFramebuffer(I.__webglFramebuffer[oe][we]);else n.deleteFramebuffer(I.__webglFramebuffer[oe]);I.__webglDepthbuffer&&n.deleteRenderbuffer(I.__webglDepthbuffer[oe])}else{if(Array.isArray(I.__webglFramebuffer))for(let oe=0;oe<I.__webglFramebuffer.length;oe++)n.deleteFramebuffer(I.__webglFramebuffer[oe]);else n.deleteFramebuffer(I.__webglFramebuffer);if(I.__webglDepthbuffer&&n.deleteRenderbuffer(I.__webglDepthbuffer),I.__webglMultisampledFramebuffer&&n.deleteFramebuffer(I.__webglMultisampledFramebuffer),I.__webglColorRenderbuffer)for(let oe=0;oe<I.__webglColorRenderbuffer.length;oe++)I.__webglColorRenderbuffer[oe]&&n.deleteRenderbuffer(I.__webglColorRenderbuffer[oe]);I.__webglDepthRenderbuffer&&n.deleteRenderbuffer(I.__webglDepthRenderbuffer)}let W=L.textures;for(let oe=0,we=W.length;oe<we;oe++){let de=i.get(W[oe]);de.__webglTexture&&(n.deleteTexture(de.__webglTexture),a.memory.textures--),i.remove(W[oe])}i.remove(L)}let C=0;function N(){C=0}function S(){let L=C;return L>=s.maxTextures&&ot("WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+s.maxTextures),C+=1,L}function A(L){let I=[];return I.push(L.wrapS),I.push(L.wrapT),I.push(L.wrapR||0),I.push(L.magFilter),I.push(L.minFilter),I.push(L.anisotropy),I.push(L.internalFormat),I.push(L.format),I.push(L.type),I.push(L.generateMipmaps),I.push(L.premultiplyAlpha),I.push(L.flipY),I.push(L.unpackAlignment),I.push(L.colorSpace),I.join()}function P(L,I){let W=i.get(L);if(L.isVideoTexture&&Ce(L),L.isRenderTargetTexture===!1&&L.isExternalTexture!==!0&&L.version>0&&W.__version!==L.version){let oe=L.image;if(oe===null)ot("WebGLRenderer: Texture marked for update but no image data found.");else if(oe.complete===!1)ot("WebGLRenderer: Texture marked for update but image is incomplete");else{j(W,L,I);return}}else L.isExternalTexture&&(W.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,W.__webglTexture,n.TEXTURE0+I)}function U(L,I){let W=i.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&W.__version!==L.version){j(W,L,I);return}else L.isExternalTexture&&(W.__webglTexture=L.sourceTexture?L.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,W.__webglTexture,n.TEXTURE0+I)}function F(L,I){let W=i.get(L);if(L.isRenderTargetTexture===!1&&L.version>0&&W.__version!==L.version){j(W,L,I);return}t.bindTexture(n.TEXTURE_3D,W.__webglTexture,n.TEXTURE0+I)}function O(L,I){let W=i.get(L);if(L.isCubeDepthTexture!==!0&&L.version>0&&W.__version!==L.version){ie(W,L,I);return}t.bindTexture(n.TEXTURE_CUBE_MAP,W.__webglTexture,n.TEXTURE0+I)}let H={[qn]:n.REPEAT,[Si]:n.CLAMP_TO_EDGE,[mc]:n.MIRRORED_REPEAT},z={[Rn]:n.NEAREST,[Xm]:n.NEAREST_MIPMAP_NEAREST,[al]:n.NEAREST_MIPMAP_LINEAR,[Ut]:n.LINEAR,[td]:n.LINEAR_MIPMAP_NEAREST,[Hn]:n.LINEAR_MIPMAP_LINEAR},$={[Zm]:n.NEVER,[t0]:n.ALWAYS,[Jm]:n.LESS,[zd]:n.LEQUAL,[Km]:n.EQUAL,[Hd]:n.GEQUAL,[Qm]:n.GREATER,[e0]:n.NOTEQUAL};function xe(L,I){if(I.type===Ci&&e.has("OES_texture_float_linear")===!1&&(I.magFilter===Ut||I.magFilter===td||I.magFilter===al||I.magFilter===Hn||I.minFilter===Ut||I.minFilter===td||I.minFilter===al||I.minFilter===Hn)&&ot("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(L,n.TEXTURE_WRAP_S,H[I.wrapS]),n.texParameteri(L,n.TEXTURE_WRAP_T,H[I.wrapT]),(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)&&n.texParameteri(L,n.TEXTURE_WRAP_R,H[I.wrapR]),n.texParameteri(L,n.TEXTURE_MAG_FILTER,z[I.magFilter]),n.texParameteri(L,n.TEXTURE_MIN_FILTER,z[I.minFilter]),I.compareFunction&&(n.texParameteri(L,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(L,n.TEXTURE_COMPARE_FUNC,$[I.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(I.magFilter===Rn||I.minFilter!==al&&I.minFilter!==Hn||I.type===Ci&&e.has("OES_texture_float_linear")===!1)return;if(I.anisotropy>1||i.get(I).__currentAnisotropy){let W=e.get("EXT_texture_filter_anisotropic");n.texParameterf(L,W.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(I.anisotropy,s.getMaxAnisotropy())),i.get(I).__currentAnisotropy=I.anisotropy}}}function Y(L,I){let W=!1;L.__webglInit===void 0&&(L.__webglInit=!0,I.addEventListener("dispose",M));let oe=I.source,we=f.get(oe);we===void 0&&(we={},f.set(oe,we));let de=A(I);if(de!==L.__cacheKey){we[de]===void 0&&(we[de]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,W=!0),we[de].usedTimes++;let Ge=we[L.__cacheKey];Ge!==void 0&&(we[L.__cacheKey].usedTimes--,Ge.usedTimes===0&&w(I)),L.__cacheKey=de,L.__webglTexture=we[de].texture}return W}function re(L,I,W){return Math.floor(Math.floor(L/W)/I)}function Le(L,I,W,oe){let de=L.updateRanges;if(de.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,I.width,I.height,W,oe,I.data);else{de.sort((Ae,Be)=>Ae.start-Be.start);let Ge=0;for(let Ae=1;Ae<de.length;Ae++){let Be=de[Ge],Je=de[Ae],Qe=Be.start+Be.count,De=re(Je.start,I.width,4),ut=re(Be.start,I.width,4);Je.start<=Qe+1&&De===ut&&re(Je.start+Je.count-1,I.width,4)===De?Be.count=Math.max(Be.count,Je.start+Je.count-Be.start):(++Ge,de[Ge]=Je)}de.length=Ge+1;let ke=n.getParameter(n.UNPACK_ROW_LENGTH),qe=n.getParameter(n.UNPACK_SKIP_PIXELS),st=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,I.width);for(let Ae=0,Be=de.length;Ae<Be;Ae++){let Je=de[Ae],Qe=Math.floor(Je.start/4),De=Math.ceil(Je.count/4),ut=Qe%I.width,X=Math.floor(Qe/I.width),$e=De,Pe=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,ut),n.pixelStorei(n.UNPACK_SKIP_ROWS,X),t.texSubImage2D(n.TEXTURE_2D,0,ut,X,$e,Pe,W,oe,I.data)}L.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,ke),n.pixelStorei(n.UNPACK_SKIP_PIXELS,qe),n.pixelStorei(n.UNPACK_SKIP_ROWS,st)}}function j(L,I,W){let oe=n.TEXTURE_2D;(I.isDataArrayTexture||I.isCompressedArrayTexture)&&(oe=n.TEXTURE_2D_ARRAY),I.isData3DTexture&&(oe=n.TEXTURE_3D);let we=Y(L,I),de=I.source;t.bindTexture(oe,L.__webglTexture,n.TEXTURE0+W);let Ge=i.get(de);if(de.version!==Ge.__version||we===!0){t.activeTexture(n.TEXTURE0+W);let ke=At.getPrimaries(At.workingColorSpace),qe=I.colorSpace===Is?null:At.getPrimaries(I.colorSpace),st=I.colorSpace===Is||ke===qe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,I.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,I.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let Ae=x(I.image,!1,s.maxTextureSize);Ae=ee(I,Ae);let Be=r.convert(I.format,I.colorSpace),Je=r.convert(I.type),Qe=b(I.internalFormat,Be,Je,I.colorSpace,I.isVideoTexture);xe(oe,I);let De,ut=I.mipmaps,X=I.isVideoTexture!==!0,$e=Ge.__version===void 0||we===!0,Pe=de.dataReady,ze=_(I,Ae);if(I.isDepthTexture)Qe=y(I.format===rr,I.type),$e&&(X?t.texStorage2D(n.TEXTURE_2D,1,Qe,Ae.width,Ae.height):t.texImage2D(n.TEXTURE_2D,0,Qe,Ae.width,Ae.height,0,Be,Je,null));else if(I.isDataTexture)if(ut.length>0){X&&$e&&t.texStorage2D(n.TEXTURE_2D,ze,Qe,ut[0].width,ut[0].height);for(let Re=0,he=ut.length;Re<he;Re++)De=ut[Re],X?Pe&&t.texSubImage2D(n.TEXTURE_2D,Re,0,0,De.width,De.height,Be,Je,De.data):t.texImage2D(n.TEXTURE_2D,Re,Qe,De.width,De.height,0,Be,Je,De.data);I.generateMipmaps=!1}else X?($e&&t.texStorage2D(n.TEXTURE_2D,ze,Qe,Ae.width,Ae.height),Pe&&Le(I,Ae,Be,Je)):t.texImage2D(n.TEXTURE_2D,0,Qe,Ae.width,Ae.height,0,Be,Je,Ae.data);else if(I.isCompressedTexture)if(I.isCompressedArrayTexture){X&&$e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ze,Qe,ut[0].width,ut[0].height,Ae.depth);for(let Re=0,he=ut.length;Re<he;Re++)if(De=ut[Re],I.format!==Ii)if(Be!==null)if(X){if(Pe)if(I.layerUpdates.size>0){let ye=ip(De.width,De.height,I.format,I.type);for(let et of I.layerUpdates){let bt=De.data.subarray(et*ye/De.data.BYTES_PER_ELEMENT,(et+1)*ye/De.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Re,0,0,et,De.width,De.height,1,Be,bt)}I.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Re,0,0,0,De.width,De.height,Ae.depth,Be,De.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Re,Qe,De.width,De.height,Ae.depth,0,De.data,0,0);else ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else X?Pe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,Re,0,0,0,De.width,De.height,Ae.depth,Be,Je,De.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Re,Qe,De.width,De.height,Ae.depth,0,Be,Je,De.data)}else{X&&$e&&t.texStorage2D(n.TEXTURE_2D,ze,Qe,ut[0].width,ut[0].height);for(let Re=0,he=ut.length;Re<he;Re++)De=ut[Re],I.format!==Ii?Be!==null?X?Pe&&t.compressedTexSubImage2D(n.TEXTURE_2D,Re,0,0,De.width,De.height,Be,De.data):t.compressedTexImage2D(n.TEXTURE_2D,Re,Qe,De.width,De.height,0,De.data):ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):X?Pe&&t.texSubImage2D(n.TEXTURE_2D,Re,0,0,De.width,De.height,Be,Je,De.data):t.texImage2D(n.TEXTURE_2D,Re,Qe,De.width,De.height,0,Be,Je,De.data)}else if(I.isDataArrayTexture)if(X){if($e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ze,Qe,Ae.width,Ae.height,Ae.depth),Pe)if(I.layerUpdates.size>0){let Re=ip(Ae.width,Ae.height,I.format,I.type);for(let he of I.layerUpdates){let ye=Ae.data.subarray(he*Re/Ae.data.BYTES_PER_ELEMENT,(he+1)*Re/Ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,he,Ae.width,Ae.height,1,Be,Je,ye)}I.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Ae.width,Ae.height,Ae.depth,Be,Je,Ae.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Qe,Ae.width,Ae.height,Ae.depth,0,Be,Je,Ae.data);else if(I.isData3DTexture)X?($e&&t.texStorage3D(n.TEXTURE_3D,ze,Qe,Ae.width,Ae.height,Ae.depth),Pe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Ae.width,Ae.height,Ae.depth,Be,Je,Ae.data)):t.texImage3D(n.TEXTURE_3D,0,Qe,Ae.width,Ae.height,Ae.depth,0,Be,Je,Ae.data);else if(I.isFramebufferTexture){if($e)if(X)t.texStorage2D(n.TEXTURE_2D,ze,Qe,Ae.width,Ae.height);else{let Re=Ae.width,he=Ae.height;for(let ye=0;ye<ze;ye++)t.texImage2D(n.TEXTURE_2D,ye,Qe,Re,he,0,Be,Je,null),Re>>=1,he>>=1}}else if(ut.length>0){if(X&&$e){let Re=ae(ut[0]);t.texStorage2D(n.TEXTURE_2D,ze,Qe,Re.width,Re.height)}for(let Re=0,he=ut.length;Re<he;Re++)De=ut[Re],X?Pe&&t.texSubImage2D(n.TEXTURE_2D,Re,0,0,Be,Je,De):t.texImage2D(n.TEXTURE_2D,Re,Qe,Be,Je,De);I.generateMipmaps=!1}else if(X){if($e){let Re=ae(Ae);t.texStorage2D(n.TEXTURE_2D,ze,Qe,Re.width,Re.height)}Pe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Be,Je,Ae)}else t.texImage2D(n.TEXTURE_2D,0,Qe,Be,Je,Ae);g(I)&&u(oe),Ge.__version=de.version,I.onUpdate&&I.onUpdate(I)}L.__version=I.version}function ie(L,I,W){if(I.image.length!==6)return;let oe=Y(L,I),we=I.source;t.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+W);let de=i.get(we);if(we.version!==de.__version||oe===!0){t.activeTexture(n.TEXTURE0+W);let Ge=At.getPrimaries(At.workingColorSpace),ke=I.colorSpace===Is?null:At.getPrimaries(I.colorSpace),qe=I.colorSpace===Is||Ge===ke?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,I.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,I.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,qe);let st=I.isCompressedTexture||I.image[0].isCompressedTexture,Ae=I.image[0]&&I.image[0].isDataTexture,Be=[];for(let he=0;he<6;he++)!st&&!Ae?Be[he]=x(I.image[he],!0,s.maxCubemapSize):Be[he]=Ae?I.image[he].image:I.image[he],Be[he]=ee(I,Be[he]);let Je=Be[0],Qe=r.convert(I.format,I.colorSpace),De=r.convert(I.type),ut=b(I.internalFormat,Qe,De,I.colorSpace),X=I.isVideoTexture!==!0,$e=de.__version===void 0||oe===!0,Pe=we.dataReady,ze=_(I,Je);xe(n.TEXTURE_CUBE_MAP,I);let Re;if(st){X&&$e&&t.texStorage2D(n.TEXTURE_CUBE_MAP,ze,ut,Je.width,Je.height);for(let he=0;he<6;he++){Re=Be[he].mipmaps;for(let ye=0;ye<Re.length;ye++){let et=Re[ye];I.format!==Ii?Qe!==null?X?Pe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye,0,0,et.width,et.height,Qe,et.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye,ut,et.width,et.height,0,et.data):ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):X?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye,0,0,et.width,et.height,Qe,De,et.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye,ut,et.width,et.height,0,Qe,De,et.data)}}}else{if(Re=I.mipmaps,X&&$e){Re.length>0&&ze++;let he=ae(Be[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,ze,ut,he.width,he.height)}for(let he=0;he<6;he++)if(Ae){X?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,Be[he].width,Be[he].height,Qe,De,Be[he].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,ut,Be[he].width,Be[he].height,0,Qe,De,Be[he].data);for(let ye=0;ye<Re.length;ye++){let bt=Re[ye].image[he].image;X?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye+1,0,0,bt.width,bt.height,Qe,De,bt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye+1,ut,bt.width,bt.height,0,Qe,De,bt.data)}}else{X?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,0,0,Qe,De,Be[he]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,0,ut,Qe,De,Be[he]);for(let ye=0;ye<Re.length;ye++){let et=Re[ye];X?Pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye+1,0,0,Qe,De,et.image[he]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+he,ye+1,ut,Qe,De,et.image[he])}}}g(I)&&u(n.TEXTURE_CUBE_MAP),de.__version=we.version,I.onUpdate&&I.onUpdate(I)}L.__version=I.version}function Z(L,I,W,oe,we,de){let Ge=r.convert(W.format,W.colorSpace),ke=r.convert(W.type),qe=b(W.internalFormat,Ge,ke,W.colorSpace),st=i.get(I),Ae=i.get(W);if(Ae.__renderTarget=I,!st.__hasExternalTextures){let Be=Math.max(1,I.width>>de),Je=Math.max(1,I.height>>de);we===n.TEXTURE_3D||we===n.TEXTURE_2D_ARRAY?t.texImage3D(we,de,qe,Be,Je,I.depth,0,Ge,ke,null):t.texImage2D(we,de,qe,Be,Je,0,Ge,ke,null)}t.bindFramebuffer(n.FRAMEBUFFER,L),Ze(I)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,oe,we,Ae.__webglTexture,0,B(I)):(we===n.TEXTURE_2D||we>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&we<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,oe,we,Ae.__webglTexture,de),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ue(L,I,W){if(n.bindRenderbuffer(n.RENDERBUFFER,L),I.depthBuffer){let oe=I.depthTexture,we=oe&&oe.isDepthTexture?oe.type:null,de=y(I.stencilBuffer,we),Ge=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Ze(I)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,B(I),de,I.width,I.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,B(I),de,I.width,I.height):n.renderbufferStorage(n.RENDERBUFFER,de,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ge,n.RENDERBUFFER,L)}else{let oe=I.textures;for(let we=0;we<oe.length;we++){let de=oe[we],Ge=r.convert(de.format,de.colorSpace),ke=r.convert(de.type),qe=b(de.internalFormat,Ge,ke,de.colorSpace);Ze(I)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,B(I),qe,I.width,I.height):W?n.renderbufferStorageMultisample(n.RENDERBUFFER,B(I),qe,I.width,I.height):n.renderbufferStorage(n.RENDERBUFFER,qe,I.width,I.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Me(L,I,W){let oe=I.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,L),!(I.depthTexture&&I.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let we=i.get(I.depthTexture);if(we.__renderTarget=I,(!we.__webglTexture||I.depthTexture.image.width!==I.width||I.depthTexture.image.height!==I.height)&&(I.depthTexture.image.width=I.width,I.depthTexture.image.height=I.height,I.depthTexture.needsUpdate=!0),oe){if(we.__webglInit===void 0&&(we.__webglInit=!0,I.depthTexture.addEventListener("dispose",M)),we.__webglTexture===void 0){we.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,we.__webglTexture),xe(n.TEXTURE_CUBE_MAP,I.depthTexture);let st=r.convert(I.depthTexture.format),Ae=r.convert(I.depthTexture.type),Be;I.depthTexture.format===Qi?Be=n.DEPTH_COMPONENT24:I.depthTexture.format===rr&&(Be=n.DEPTH24_STENCIL8);for(let Je=0;Je<6;Je++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Je,0,Be,I.width,I.height,0,st,Ae,null)}}else P(I.depthTexture,0);let de=we.__webglTexture,Ge=B(I),ke=oe?n.TEXTURE_CUBE_MAP_POSITIVE_X+W:n.TEXTURE_2D,qe=I.depthTexture.format===rr?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(I.depthTexture.format===Qi)Ze(I)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,qe,ke,de,0,Ge):n.framebufferTexture2D(n.FRAMEBUFFER,qe,ke,de,0);else if(I.depthTexture.format===rr)Ze(I)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,qe,ke,de,0,Ge):n.framebufferTexture2D(n.FRAMEBUFFER,qe,ke,de,0);else throw new Error("Unknown depthTexture format")}function Ue(L){let I=i.get(L),W=L.isWebGLCubeRenderTarget===!0;if(I.__boundDepthTexture!==L.depthTexture){let oe=L.depthTexture;if(I.__depthDisposeCallback&&I.__depthDisposeCallback(),oe){let we=()=>{delete I.__boundDepthTexture,delete I.__depthDisposeCallback,oe.removeEventListener("dispose",we)};oe.addEventListener("dispose",we),I.__depthDisposeCallback=we}I.__boundDepthTexture=oe}if(L.depthTexture&&!I.__autoAllocateDepthBuffer)if(W)for(let oe=0;oe<6;oe++)Me(I.__webglFramebuffer[oe],L,oe);else{let oe=L.texture.mipmaps;oe&&oe.length>0?Me(I.__webglFramebuffer[0],L,0):Me(I.__webglFramebuffer,L,0)}else if(W){I.__webglDepthbuffer=[];for(let oe=0;oe<6;oe++)if(t.bindFramebuffer(n.FRAMEBUFFER,I.__webglFramebuffer[oe]),I.__webglDepthbuffer[oe]===void 0)I.__webglDepthbuffer[oe]=n.createRenderbuffer(),ue(I.__webglDepthbuffer[oe],L,!1);else{let we=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=I.__webglDepthbuffer[oe];n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,de)}}else{let oe=L.texture.mipmaps;if(oe&&oe.length>0?t.bindFramebuffer(n.FRAMEBUFFER,I.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,I.__webglFramebuffer),I.__webglDepthbuffer===void 0)I.__webglDepthbuffer=n.createRenderbuffer(),ue(I.__webglDepthbuffer,L,!1);else{let we=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=I.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,de),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,de)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function me(L,I,W){let oe=i.get(L);I!==void 0&&Z(oe.__webglFramebuffer,L,L.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),W!==void 0&&Ue(L)}function Te(L){let I=L.texture,W=i.get(L),oe=i.get(I);L.addEventListener("dispose",R);let we=L.textures,de=L.isWebGLCubeRenderTarget===!0,Ge=we.length>1;if(Ge||(oe.__webglTexture===void 0&&(oe.__webglTexture=n.createTexture()),oe.__version=I.version,a.memory.textures++),de){W.__webglFramebuffer=[];for(let ke=0;ke<6;ke++)if(I.mipmaps&&I.mipmaps.length>0){W.__webglFramebuffer[ke]=[];for(let qe=0;qe<I.mipmaps.length;qe++)W.__webglFramebuffer[ke][qe]=n.createFramebuffer()}else W.__webglFramebuffer[ke]=n.createFramebuffer()}else{if(I.mipmaps&&I.mipmaps.length>0){W.__webglFramebuffer=[];for(let ke=0;ke<I.mipmaps.length;ke++)W.__webglFramebuffer[ke]=n.createFramebuffer()}else W.__webglFramebuffer=n.createFramebuffer();if(Ge)for(let ke=0,qe=we.length;ke<qe;ke++){let st=i.get(we[ke]);st.__webglTexture===void 0&&(st.__webglTexture=n.createTexture(),a.memory.textures++)}if(L.samples>0&&Ze(L)===!1){W.__webglMultisampledFramebuffer=n.createFramebuffer(),W.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,W.__webglMultisampledFramebuffer);for(let ke=0;ke<we.length;ke++){let qe=we[ke];W.__webglColorRenderbuffer[ke]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,W.__webglColorRenderbuffer[ke]);let st=r.convert(qe.format,qe.colorSpace),Ae=r.convert(qe.type),Be=b(qe.internalFormat,st,Ae,qe.colorSpace,L.isXRRenderTarget===!0),Je=B(L);n.renderbufferStorageMultisample(n.RENDERBUFFER,Je,Be,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ke,n.RENDERBUFFER,W.__webglColorRenderbuffer[ke])}n.bindRenderbuffer(n.RENDERBUFFER,null),L.depthBuffer&&(W.__webglDepthRenderbuffer=n.createRenderbuffer(),ue(W.__webglDepthRenderbuffer,L,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(de){t.bindTexture(n.TEXTURE_CUBE_MAP,oe.__webglTexture),xe(n.TEXTURE_CUBE_MAP,I);for(let ke=0;ke<6;ke++)if(I.mipmaps&&I.mipmaps.length>0)for(let qe=0;qe<I.mipmaps.length;qe++)Z(W.__webglFramebuffer[ke][qe],L,I,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ke,qe);else Z(W.__webglFramebuffer[ke],L,I,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ke,0);g(I)&&u(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ge){for(let ke=0,qe=we.length;ke<qe;ke++){let st=we[ke],Ae=i.get(st),Be=n.TEXTURE_2D;(L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(Be=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Be,Ae.__webglTexture),xe(Be,st),Z(W.__webglFramebuffer,L,st,n.COLOR_ATTACHMENT0+ke,Be,0),g(st)&&u(Be)}t.unbindTexture()}else{let ke=n.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(ke=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ke,oe.__webglTexture),xe(ke,I),I.mipmaps&&I.mipmaps.length>0)for(let qe=0;qe<I.mipmaps.length;qe++)Z(W.__webglFramebuffer[qe],L,I,n.COLOR_ATTACHMENT0,ke,qe);else Z(W.__webglFramebuffer,L,I,n.COLOR_ATTACHMENT0,ke,0);g(I)&&u(ke),t.unbindTexture()}L.depthBuffer&&Ue(L)}function Q(L){let I=L.textures;for(let W=0,oe=I.length;W<oe;W++){let we=I[W];if(g(we)){let de=v(L),Ge=i.get(we).__webglTexture;t.bindTexture(de,Ge),u(de),t.unbindTexture()}}}let be=[],ge=[];function Ie(L){if(L.samples>0){if(Ze(L)===!1){let I=L.textures,W=L.width,oe=L.height,we=n.COLOR_BUFFER_BIT,de=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ge=i.get(L),ke=I.length>1;if(ke)for(let st=0;st<I.length;st++)t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ge.__webglMultisampledFramebuffer);let qe=L.texture.mipmaps;qe&&qe.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer);for(let st=0;st<I.length;st++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(we|=n.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(we|=n.STENCIL_BUFFER_BIT)),ke){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ge.__webglColorRenderbuffer[st]);let Ae=i.get(I[st]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ae,0)}n.blitFramebuffer(0,0,W,oe,0,0,W,oe,we,n.NEAREST),c===!0&&(be.length=0,ge.length=0,be.push(n.COLOR_ATTACHMENT0+st),L.depthBuffer&&L.resolveDepthBuffer===!1&&(be.push(de),ge.push(de),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ge)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,be))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ke)for(let st=0;st<I.length;st++){t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.RENDERBUFFER,Ge.__webglColorRenderbuffer[st]);let Ae=i.get(I[st]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.TEXTURE_2D,Ae,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&c){let I=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[I])}}}function B(L){return Math.min(s.maxSamples,L.samples)}function Ze(L){let I=i.get(L);return L.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&I.__useRenderToTexture!==!1}function Ce(L){let I=a.render.frame;d.get(L)!==I&&(d.set(L,I),L.update())}function ee(L,I){let W=L.colorSpace,oe=L.format,we=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||W!==Lr&&W!==Is&&(At.getTransfer(W)===Dt?(oe!==Ii||we!==ei)&&ot("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ct("WebGLTextures: Unsupported texture color space:",W)),I}function ae(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=S,this.resetTextureUnits=N,this.setTexture2D=P,this.setTexture2DArray=U,this.setTexture3D=F,this.setTextureCube=O,this.rebindTextures=me,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=Q,this.updateMultisampleRenderTarget=Ie,this.setupDepthRenderbuffer=Ue,this.setupFrameBufferTexture=Z,this.useMultisampledRTT=Ze,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function s_(n,e){function t(i,s=Is){let r,a=At.getTransfer(s);if(i===ei)return n.UNSIGNED_BYTE;if(i===id)return n.UNSIGNED_SHORT_4_4_4_4;if(i===sd)return n.UNSIGNED_SHORT_5_5_5_1;if(i===$f)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Wf)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Vf)return n.BYTE;if(i===Gf)return n.SHORT;if(i===za)return n.UNSIGNED_SHORT;if(i===nd)return n.INT;if(i===$i)return n.UNSIGNED_INT;if(i===Ci)return n.FLOAT;if(i===rs)return n.HALF_FLOAT;if(i===qf)return n.ALPHA;if(i===Xf)return n.RGB;if(i===Ii)return n.RGBA;if(i===Qi)return n.DEPTH_COMPONENT;if(i===rr)return n.DEPTH_STENCIL;if(i===ar)return n.RED;if(i===rd)return n.RED_INTEGER;if(i===Cs)return n.RG;if(i===ad)return n.RG_INTEGER;if(i===od)return n.RGBA_INTEGER;if(i===ol||i===ll||i===cl||i===dl)if(a===Dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ol)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ll)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===cl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===dl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ol)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ll)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===cl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===dl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ld||i===cd||i===dd||i===hd)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===ld)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===cd)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===dd)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===hd)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===fd||i===pd||i===ud||i===md||i===gd||i===xd||i===vd)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===fd||i===pd)return a===Dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ud)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===md)return r.COMPRESSED_R11_EAC;if(i===gd)return r.COMPRESSED_SIGNED_R11_EAC;if(i===xd)return r.COMPRESSED_RG11_EAC;if(i===vd)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===bd||i===yd||i===wd||i===_d||i===Md||i===Sd||i===Ed||i===Td||i===Ad||i===Rd||i===Cd||i===Id||i===kd||i===Pd)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===bd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===yd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===wd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===_d)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Md)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Sd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ed)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Td)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ad)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Rd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Cd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Id)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===kd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Pd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ld||i===Dd||i===Nd)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Ld)return a===Dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Dd)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Nd)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Fd||i===Ud||i===Od||i===Bd)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Fd)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Ud)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Od)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Bd)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ha?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var r_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,a_=`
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

}`,xp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Go(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Qt({vertexShader:r_,fragmentShader:a_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ht(new hi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},vp=class extends As{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,d=null,h=null,f=null,p=null,m=null,x=typeof XRWebGLBinding<"u",g=new xp,u={},v=t.getContextAttributes(),b=null,y=null,_=[],M=[],R=new Fe,k=null,w=new Kt;w.viewport=new It;let T=new Kt;T.viewport=new It;let C=[w,T],N=new Vc,S=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let ie=_[j];return ie===void 0&&(ie=new ka,_[j]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(j){let ie=_[j];return ie===void 0&&(ie=new ka,_[j]=ie),ie.getGripSpace()},this.getHand=function(j){let ie=_[j];return ie===void 0&&(ie=new ka,_[j]=ie),ie.getHandSpace()};function P(j){let ie=M.indexOf(j.inputSource);if(ie===-1)return;let Z=_[ie];Z!==void 0&&(Z.update(j.inputSource,j.frame,l||a),Z.dispatchEvent({type:j.type,data:j.inputSource}))}function U(){s.removeEventListener("select",P),s.removeEventListener("selectstart",P),s.removeEventListener("selectend",P),s.removeEventListener("squeeze",P),s.removeEventListener("squeezestart",P),s.removeEventListener("squeezeend",P),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",F);for(let j=0;j<_.length;j++){let ie=M[j];ie!==null&&(M[j]=null,_[j].disconnect(ie))}S=null,A=null,g.reset();for(let j in u)delete u[j];e.setRenderTarget(b),p=null,f=null,h=null,s=null,y=null,Le.stop(),i.isPresenting=!1,e.setPixelRatio(k),e.setSize(R.width,R.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&ot("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,i.isPresenting===!0&&ot("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",P),s.addEventListener("selectstart",P),s.addEventListener("selectend",P),s.addEventListener("squeeze",P),s.addEventListener("squeezestart",P),s.addEventListener("squeezeend",P),s.addEventListener("end",U),s.addEventListener("inputsourceschange",F),v.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(R),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Z=null,ue=null,Me=null;v.depth&&(Me=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=v.stencil?rr:Qi,ue=v.stencil?Ha:$i);let Ue={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Ue),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new oi(f.textureWidth,f.textureHeight,{format:Ii,type:ei,depthTexture:new Ks(f.textureWidth,f.textureHeight,ue,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Z={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Z),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),y=new oi(p.framebufferWidth,p.framebufferHeight,{format:Ii,type:ei,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Le.setContext(s),Le.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function F(j){for(let ie=0;ie<j.removed.length;ie++){let Z=j.removed[ie],ue=M.indexOf(Z);ue>=0&&(M[ue]=null,_[ue].disconnect(Z))}for(let ie=0;ie<j.added.length;ie++){let Z=j.added[ie],ue=M.indexOf(Z);if(ue===-1){for(let Ue=0;Ue<_.length;Ue++)if(Ue>=M.length){M.push(Z),ue=Ue;break}else if(M[Ue]===null){M[Ue]=Z,ue=Ue;break}if(ue===-1)break}let Me=_[ue];Me&&Me.connect(Z)}}let O=new G,H=new G;function z(j,ie,Z){O.setFromMatrixPosition(ie.matrixWorld),H.setFromMatrixPosition(Z.matrixWorld);let ue=O.distanceTo(H),Me=ie.projectionMatrix.elements,Ue=Z.projectionMatrix.elements,me=Me[14]/(Me[10]-1),Te=Me[14]/(Me[10]+1),Q=(Me[9]+1)/Me[5],be=(Me[9]-1)/Me[5],ge=(Me[8]-1)/Me[0],Ie=(Ue[8]+1)/Ue[0],B=me*ge,Ze=me*Ie,Ce=ue/(-ge+Ie),ee=Ce*-ge;if(ie.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(ee),j.translateZ(Ce),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),Me[10]===-1)j.projectionMatrix.copy(ie.projectionMatrix),j.projectionMatrixInverse.copy(ie.projectionMatrixInverse);else{let ae=me+Ce,L=Te+Ce,I=B-ee,W=Ze+(ue-ee),oe=Q*Te/L*ae,we=be*Te/L*ae;j.projectionMatrix.makePerspective(I,W,oe,we,ae,L),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function $(j,ie){ie===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(ie.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let ie=j.near,Z=j.far;g.texture!==null&&(g.depthNear>0&&(ie=g.depthNear),g.depthFar>0&&(Z=g.depthFar)),N.near=T.near=w.near=ie,N.far=T.far=w.far=Z,(S!==N.near||A!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),S=N.near,A=N.far),N.layers.mask=j.layers.mask|6,w.layers.mask=N.layers.mask&3,T.layers.mask=N.layers.mask&5;let ue=j.parent,Me=N.cameras;$(N,ue);for(let Ue=0;Ue<Me.length;Ue++)$(Me[Ue],ue);Me.length===2?z(N,w,T):N.projectionMatrix.copy(w.projectionMatrix),xe(j,N,ue)};function xe(j,ie,Z){Z===null?j.matrix.copy(ie.matrixWorld):(j.matrix.copy(Z.matrixWorld),j.matrix.invert(),j.matrix.multiply(ie.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(ie.projectionMatrix),j.projectionMatrixInverse.copy(ie.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Ra*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(f===null&&p===null))return c},this.setFoveation=function(j){c=j,f!==null&&(f.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(N)},this.getCameraTexture=function(j){return u[j]};let Y=null;function re(j,ie){if(d=ie.getViewerPose(l||a),m=ie,d!==null){let Z=d.views;p!==null&&(e.setRenderTargetFramebuffer(y,p.framebuffer),e.setRenderTarget(y));let ue=!1;Z.length!==N.cameras.length&&(N.cameras.length=0,ue=!0);for(let Te=0;Te<Z.length;Te++){let Q=Z[Te],be=null;if(p!==null)be=p.getViewport(Q);else{let Ie=h.getViewSubImage(f,Q);be=Ie.viewport,Te===0&&(e.setRenderTargetTextures(y,Ie.colorTexture,Ie.depthStencilTexture),e.setRenderTarget(y))}let ge=C[Te];ge===void 0&&(ge=new Kt,ge.layers.enable(Te),ge.viewport=new It,C[Te]=ge),ge.matrix.fromArray(Q.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(Q.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(be.x,be.y,be.width,be.height),Te===0&&(N.matrix.copy(ge.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),ue===!0&&N.cameras.push(ge)}let Me=s.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=i.getBinding();let Te=h.getDepthInformation(Z[0]);Te&&Te.isValid&&Te.texture&&g.init(Te,s.renderState)}if(Me&&Me.includes("camera-access")&&x){e.state.unbindTexture(),h=i.getBinding();for(let Te=0;Te<Z.length;Te++){let Q=Z[Te].camera;if(Q){let be=u[Q];be||(be=new Go,u[Q]=be);let ge=h.getCameraImage(Q);be.sourceTexture=ge}}}}for(let Z=0;Z<_.length;Z++){let ue=M[Z],Me=_[Z];ue!==null&&Me!==void 0&&Me.update(ue,ie,l||a)}Y&&Y(j,ie),ie.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ie}),m=null}let Le=new P0;Le.setAnimationLoop(re),this.setAnimationLoop=function(j){Y=j},this.dispose=function(){}}},Gr=new li,o_=new Tt;function l_(n,e){function t(g,u){g.matrixAutoUpdate===!0&&g.updateMatrix(),u.value.copy(g.matrix)}function i(g,u){u.color.getRGB(g.fogColor.value,Qf(n)),u.isFog?(g.fogNear.value=u.near,g.fogFar.value=u.far):u.isFogExp2&&(g.fogDensity.value=u.density)}function s(g,u,v,b,y){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(g,u):u.isMeshToonMaterial?(r(g,u),h(g,u)):u.isMeshPhongMaterial?(r(g,u),d(g,u)):u.isMeshStandardMaterial?(r(g,u),f(g,u),u.isMeshPhysicalMaterial&&p(g,u,y)):u.isMeshMatcapMaterial?(r(g,u),m(g,u)):u.isMeshDepthMaterial?r(g,u):u.isMeshDistanceMaterial?(r(g,u),x(g,u)):u.isMeshNormalMaterial?r(g,u):u.isLineBasicMaterial?(a(g,u),u.isLineDashedMaterial&&o(g,u)):u.isPointsMaterial?c(g,u,v,b):u.isSpriteMaterial?l(g,u):u.isShadowMaterial?(g.color.value.copy(u.color),g.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(g,u){g.opacity.value=u.opacity,u.color&&g.diffuse.value.copy(u.color),u.emissive&&g.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.bumpMap&&(g.bumpMap.value=u.bumpMap,t(u.bumpMap,g.bumpMapTransform),g.bumpScale.value=u.bumpScale,u.side===Dn&&(g.bumpScale.value*=-1)),u.normalMap&&(g.normalMap.value=u.normalMap,t(u.normalMap,g.normalMapTransform),g.normalScale.value.copy(u.normalScale),u.side===Dn&&g.normalScale.value.negate()),u.displacementMap&&(g.displacementMap.value=u.displacementMap,t(u.displacementMap,g.displacementMapTransform),g.displacementScale.value=u.displacementScale,g.displacementBias.value=u.displacementBias),u.emissiveMap&&(g.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,g.emissiveMapTransform)),u.specularMap&&(g.specularMap.value=u.specularMap,t(u.specularMap,g.specularMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest);let v=e.get(u),b=v.envMap,y=v.envMapRotation;b&&(g.envMap.value=b,Gr.copy(y),Gr.x*=-1,Gr.y*=-1,Gr.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Gr.y*=-1,Gr.z*=-1),g.envMapRotation.value.setFromMatrix4(o_.makeRotationFromEuler(Gr)),g.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=u.reflectivity,g.ior.value=u.ior,g.refractionRatio.value=u.refractionRatio),u.lightMap&&(g.lightMap.value=u.lightMap,g.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,g.lightMapTransform)),u.aoMap&&(g.aoMap.value=u.aoMap,g.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,g.aoMapTransform))}function a(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform))}function o(g,u){g.dashSize.value=u.dashSize,g.totalSize.value=u.dashSize+u.gapSize,g.scale.value=u.scale}function c(g,u,v,b){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.size.value=u.size*v,g.scale.value=b*.5,u.map&&(g.map.value=u.map,t(u.map,g.uvTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function l(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.rotation.value=u.rotation,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function d(g,u){g.specular.value.copy(u.specular),g.shininess.value=Math.max(u.shininess,1e-4)}function h(g,u){u.gradientMap&&(g.gradientMap.value=u.gradientMap)}function f(g,u){g.metalness.value=u.metalness,u.metalnessMap&&(g.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,g.metalnessMapTransform)),g.roughness.value=u.roughness,u.roughnessMap&&(g.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,g.roughnessMapTransform)),u.envMap&&(g.envMapIntensity.value=u.envMapIntensity)}function p(g,u,v){g.ior.value=u.ior,u.sheen>0&&(g.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),g.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(g.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,g.sheenColorMapTransform)),u.sheenRoughnessMap&&(g.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,g.sheenRoughnessMapTransform))),u.clearcoat>0&&(g.clearcoat.value=u.clearcoat,g.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(g.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,g.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(g.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Dn&&g.clearcoatNormalScale.value.negate())),u.dispersion>0&&(g.dispersion.value=u.dispersion),u.iridescence>0&&(g.iridescence.value=u.iridescence,g.iridescenceIOR.value=u.iridescenceIOR,g.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(g.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,g.iridescenceMapTransform)),u.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),u.transmission>0&&(g.transmission.value=u.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),u.transmissionMap&&(g.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,g.transmissionMapTransform)),g.thickness.value=u.thickness,u.thicknessMap&&(g.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=u.attenuationDistance,g.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(g.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(g.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=u.specularIntensity,g.specularColor.value.copy(u.specularColor),u.specularColorMap&&(g.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,g.specularColorMapTransform)),u.specularIntensityMap&&(g.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,u){u.matcap&&(g.matcap.value=u.matcap)}function x(g,u){let v=e.get(u).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function c_(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(v,b){let y=b.program;i.uniformBlockBinding(v,y)}function l(v,b){let y=s[v.id];y===void 0&&(m(v),y=d(v),s[v.id]=y,v.addEventListener("dispose",g));let _=b.program;i.updateUBOMapping(v,_);let M=e.render.frame;r[v.id]!==M&&(f(v),r[v.id]=M)}function d(v){let b=h();v.__bindingPointIndex=b;let y=n.createBuffer(),_=v.__size,M=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,_,M),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,y),y}function h(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return ct("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let b=s[v.id],y=v.uniforms,_=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let M=0,R=y.length;M<R;M++){let k=Array.isArray(y[M])?y[M]:[y[M]];for(let w=0,T=k.length;w<T;w++){let C=k[w];if(p(C,M,w,_)===!0){let N=C.__offset,S=Array.isArray(C.value)?C.value:[C.value],A=0;for(let P=0;P<S.length;P++){let U=S[P],F=x(U);typeof U=="number"||typeof U=="boolean"?(C.__data[0]=U,n.bufferSubData(n.UNIFORM_BUFFER,N+A,C.__data)):U.isMatrix3?(C.__data[0]=U.elements[0],C.__data[1]=U.elements[1],C.__data[2]=U.elements[2],C.__data[3]=0,C.__data[4]=U.elements[3],C.__data[5]=U.elements[4],C.__data[6]=U.elements[5],C.__data[7]=0,C.__data[8]=U.elements[6],C.__data[9]=U.elements[7],C.__data[10]=U.elements[8],C.__data[11]=0):(U.toArray(C.__data,A),A+=F.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,N,C.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,b,y,_){let M=v.value,R=b+"_"+y;if(_[R]===void 0)return typeof M=="number"||typeof M=="boolean"?_[R]=M:_[R]=M.clone(),!0;{let k=_[R];if(typeof M=="number"||typeof M=="boolean"){if(k!==M)return _[R]=M,!0}else if(k.equals(M)===!1)return k.copy(M),!0}return!1}function m(v){let b=v.uniforms,y=0,_=16;for(let R=0,k=b.length;R<k;R++){let w=Array.isArray(b[R])?b[R]:[b[R]];for(let T=0,C=w.length;T<C;T++){let N=w[T],S=Array.isArray(N.value)?N.value:[N.value];for(let A=0,P=S.length;A<P;A++){let U=S[A],F=x(U),O=y%_,H=O%F.boundary,z=O+H;y+=H,z!==0&&_-z<F.storage&&(y+=_-z),N.__data=new Float32Array(F.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=y,y+=F.storage}}}let M=y%_;return M>0&&(y+=_-M),v.__size=y,v.__cache={},this}function x(v){let b={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(b.boundary=4,b.storage=4):v.isVector2?(b.boundary=8,b.storage=8):v.isVector3||v.isColor?(b.boundary=16,b.storage=12):v.isVector4?(b.boundary=16,b.storage=16):v.isMatrix3?(b.boundary=48,b.storage=48):v.isMatrix4?(b.boundary=64,b.storage=64):v.isTexture?ot("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ot("WebGLRenderer: Unsupported uniform value type.",v),b}function g(v){let b=v.target;b.removeEventListener("dispose",g);let y=a.indexOf(b.__bindingPointIndex);a.splice(y,1),n.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function u(){for(let v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:c,update:l,dispose:u}}var d_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),as=null;function h_(){return as===null&&(as=new Bn(d_,16,16,Cs,rs),as.name="DFG_LUT",as.minFilter=Ut,as.magFilter=Ut,as.wrapS=Si,as.wrapT=Si,as.generateMipmaps=!1,as.needsUpdate=!0),as}var ls=class{constructor(e={}){let{canvas:t=n0(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:p=ei}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let x=p,g=new Set([od,ad,rd]),u=new Set([ei,$i,za,Ha,id,sd]),v=new Uint32Array(4),b=new Int32Array(4),y=null,_=null,M=[],R=[],k=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Vi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,T=!1;this._outputColorSpace=Xt;let C=0,N=0,S=null,A=-1,P=null,U=new It,F=new It,O=null,H=new tt(0),z=0,$=t.width,xe=t.height,Y=1,re=null,Le=null,j=new It(0,0,$,xe),ie=new It(0,0,$,xe),Z=!1,ue=new Pa,Me=!1,Ue=!1,me=new Tt,Te=new G,Q=new It,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ge=!1;function Ie(){return S===null?Y:1}let B=i;function Ze(D,J){return t.getContext(D,J)}try{let D={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",et,!1),t.addEventListener("webglcontextrestored",bt,!1),t.addEventListener("webglcontextcreationerror",gt,!1),B===null){let J="webgl2";if(B=Ze(J,D),B===null)throw Ze(J)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw ct("WebGLRenderer: "+D.message),D}let Ce,ee,ae,L,I,W,oe,we,de,Ge,ke,qe,st,Ae,Be,Je,Qe,De,ut,X,$e,Pe,ze,Re;function he(){Ce=new v2(B),Ce.init(),Pe=new s_(B,Ce),ee=new c2(B,Ce,e,Pe),ae=new n_(B,Ce),ee.reversedDepthBuffer&&f&&ae.buffers.depth.setReversed(!0),L=new w2(B),I=new Hw,W=new i_(B,Ce,ae,I,ee,Pe,L),oe=new h2(w),we=new x2(w),de=new Ev(B),ze=new o2(B,de),Ge=new b2(B,de,L,ze),ke=new M2(B,Ge,de,L),ut=new _2(B,ee,W),Je=new d2(I),qe=new zw(w,oe,we,Ce,ee,ze,Je),st=new l_(w,I),Ae=new Gw,Be=new jw(Ce),De=new a2(w,oe,we,ae,ke,m,c),Qe=new e_(w,ke,ee),Re=new c_(B,L,ee,ae),X=new l2(B,Ce,L),$e=new y2(B,Ce,L),L.programs=qe.programs,w.capabilities=ee,w.extensions=Ce,w.properties=I,w.renderLists=Ae,w.shadowMap=Qe,w.state=ae,w.info=L}he(),x!==ei&&(k=new E2(x,t.width,t.height,s,r));let ye=new vp(w,B);this.xr=ye,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let D=Ce.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=Ce.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(D){D!==void 0&&(Y=D,this.setSize($,xe,!1))},this.getSize=function(D){return D.set($,xe)},this.setSize=function(D,J,pe=!0){if(ye.isPresenting){ot("WebGLRenderer: Can't change size while VR device is presenting.");return}$=D,xe=J,t.width=Math.floor(D*Y),t.height=Math.floor(J*Y),pe===!0&&(t.style.width=D+"px",t.style.height=J+"px"),k!==null&&k.setSize(t.width,t.height),this.setViewport(0,0,D,J)},this.getDrawingBufferSize=function(D){return D.set($*Y,xe*Y).floor()},this.setDrawingBufferSize=function(D,J,pe){$=D,xe=J,Y=pe,t.width=Math.floor(D*pe),t.height=Math.floor(J*pe),this.setViewport(0,0,D,J)},this.setEffects=function(D){if(x===ei){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(D){for(let J=0;J<D.length;J++)if(D[J].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}k.setEffects(D||[])},this.getCurrentViewport=function(D){return D.copy(U)},this.getViewport=function(D){return D.copy(j)},this.setViewport=function(D,J,pe,le){D.isVector4?j.set(D.x,D.y,D.z,D.w):j.set(D,J,pe,le),ae.viewport(U.copy(j).multiplyScalar(Y).round())},this.getScissor=function(D){return D.copy(ie)},this.setScissor=function(D,J,pe,le){D.isVector4?ie.set(D.x,D.y,D.z,D.w):ie.set(D,J,pe,le),ae.scissor(F.copy(ie).multiplyScalar(Y).round())},this.getScissorTest=function(){return Z},this.setScissorTest=function(D){ae.setScissorTest(Z=D)},this.setOpaqueSort=function(D){re=D},this.setTransparentSort=function(D){Le=D},this.getClearColor=function(D){return D.copy(De.getClearColor())},this.setClearColor=function(){De.setClearColor(...arguments)},this.getClearAlpha=function(){return De.getClearAlpha()},this.setClearAlpha=function(){De.setClearAlpha(...arguments)},this.clear=function(D=!0,J=!0,pe=!0){let le=0;if(D){let se=!1;if(S!==null){let He=S.texture.format;se=g.has(He)}if(se){let He=S.texture.type,je=u.has(He),V=De.getClearColor(),q=De.getClearAlpha(),te=V.r,ce=V.g,ve=V.b;je?(v[0]=te,v[1]=ce,v[2]=ve,v[3]=q,B.clearBufferuiv(B.COLOR,0,v)):(b[0]=te,b[1]=ce,b[2]=ve,b[3]=q,B.clearBufferiv(B.COLOR,0,b))}else le|=B.COLOR_BUFFER_BIT}J&&(le|=B.DEPTH_BUFFER_BIT),pe&&(le|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(le)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",et,!1),t.removeEventListener("webglcontextrestored",bt,!1),t.removeEventListener("webglcontextcreationerror",gt,!1),De.dispose(),Ae.dispose(),Be.dispose(),I.dispose(),oe.dispose(),we.dispose(),ke.dispose(),ze.dispose(),Re.dispose(),qe.dispose(),ye.dispose(),ye.removeEventListener("sessionstart",rn),ye.removeEventListener("sessionend",Di),yi.stop()};function et(D){D.preventDefault(),Jf("WebGLRenderer: Context Lost."),T=!0}function bt(){Jf("WebGLRenderer: Context Restored."),T=!1;let D=L.autoReset,J=Qe.enabled,pe=Qe.autoUpdate,le=Qe.needsUpdate,se=Qe.type;he(),L.autoReset=D,Qe.enabled=J,Qe.autoUpdate=pe,Qe.needsUpdate=le,Qe.type=se}function gt(D){ct("WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function Ht(D){let J=D.target;J.removeEventListener("dispose",Ht),Nn(J)}function Nn(D){oa(D),I.remove(D)}function oa(D){let J=I.get(D).programs;J!==void 0&&(J.forEach(function(pe){qe.releaseProgram(pe)}),D.isShaderMaterial&&qe.releaseShaderCache(D))}this.renderBufferDirect=function(D,J,pe,le,se,He){J===null&&(J=be);let je=se.isMesh&&se.matrixWorld.determinant()<0,V=Ul(D,J,pe,le,se);ae.setMaterial(le,je);let q=pe.index,te=1;if(le.wireframe===!0){if(q=Ge.getWireframeAttribute(pe),q===void 0)return;te=2}let ce=pe.drawRange,ve=pe.attributes.position,Oe=ce.start*te,Xe=(ce.start+ce.count)*te;He!==null&&(Oe=Math.max(Oe,He.start*te),Xe=Math.min(Xe,(He.start+He.count)*te)),q!==null?(Oe=Math.max(Oe,0),Xe=Math.min(Xe,q.count)):ve!=null&&(Oe=Math.max(Oe,0),Xe=Math.min(Xe,ve.count));let lt=Xe-Oe;if(lt<0||lt===1/0)return;ze.setup(se,le,V,pe,q);let nt,We=X;if(q!==null&&(nt=de.get(q),We=$e,We.setIndex(nt)),se.isMesh)le.wireframe===!0?(ae.setLineWidth(le.wireframeLinewidth*Ie()),We.setMode(B.LINES)):We.setMode(B.TRIANGLES);else if(se.isLine){let Ne=le.linewidth;Ne===void 0&&(Ne=1),ae.setLineWidth(Ne*Ie()),se.isLineSegments?We.setMode(B.LINES):se.isLineLoop?We.setMode(B.LINE_LOOP):We.setMode(B.LINE_STRIP)}else se.isPoints?We.setMode(B.POINTS):se.isSprite&&We.setMode(B.TRIANGLES);if(se.isBatchedMesh)if(se._multiDrawInstances!==null)Aa("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),We.renderMultiDrawInstances(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount,se._multiDrawInstances);else if(Ce.get("WEBGL_multi_draw"))We.renderMultiDraw(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount);else{let Ne=se._multiDrawStarts,Ye=se._multiDrawCounts,dt=se._multiDrawCount,Vt=q?de.get(q).bytesPerElement:1,Kn=I.get(le).currentProgram.getUniforms();for(let hn=0;hn<dt;hn++)Kn.setValue(B,"_gl_DrawID",hn),We.render(Ne[hn]/Vt,Ye[hn])}else if(se.isInstancedMesh)We.renderInstances(Oe,lt,se.count);else if(pe.isInstancedBufferGeometry){let Ne=pe._maxInstanceCount!==void 0?pe._maxInstanceCount:1/0,Ye=Math.min(pe.instanceCount,Ne);We.renderInstances(Oe,lt,Ye)}else We.render(Oe,lt)};function ao(D,J,pe){D.transparent===!0&&D.side===an&&D.forceSinglePass===!1?(D.side=Dn,D.needsUpdate=!0,_r(D,J,pe),D.side=Es,D.needsUpdate=!0,_r(D,J,pe),D.side=an):_r(D,J,pe)}this.compile=function(D,J,pe=null){pe===null&&(pe=D),_=Be.get(pe),_.init(J),R.push(_),pe.traverseVisible(function(se){se.isLight&&se.layers.test(J.layers)&&(_.pushLight(se),se.castShadow&&_.pushShadow(se))}),D!==pe&&D.traverseVisible(function(se){se.isLight&&se.layers.test(J.layers)&&(_.pushLight(se),se.castShadow&&_.pushShadow(se))}),_.setupLights();let le=new Set;return D.traverse(function(se){if(!(se.isMesh||se.isPoints||se.isLine||se.isSprite))return;let He=se.material;if(He)if(Array.isArray(He))for(let je=0;je<He.length;je++){let V=He[je];ao(V,pe,se),le.add(V)}else ao(He,pe,se),le.add(He)}),_=R.pop(),le},this.compileAsync=function(D,J,pe=null){let le=this.compile(D,J,pe);return new Promise(se=>{function He(){if(le.forEach(function(je){I.get(je).currentProgram.isReady()&&le.delete(je)}),le.size===0){se(D);return}setTimeout(He,10)}Ce.get("KHR_parallel_shader_compile")!==null?He():setTimeout(He,10)})};let Hs=null;function Fl(D){Hs&&Hs(D)}function rn(){yi.stop()}function Di(){yi.start()}let yi=new P0;yi.setAnimationLoop(Fl),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(D){Hs=D,ye.setAnimationLoop(D),D===null?yi.stop():yi.start()},ye.addEventListener("sessionstart",rn),ye.addEventListener("sessionend",Di),this.render=function(D,J){if(J!==void 0&&J.isCamera!==!0){ct("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;let pe=ye.enabled===!0&&ye.isPresenting===!0,le=k!==null&&(S===null||pe)&&k.begin(w,S);if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),ye.enabled===!0&&ye.isPresenting===!0&&(k===null||k.isCompositing()===!1)&&(ye.cameraAutoUpdate===!0&&ye.updateCamera(J),J=ye.getCamera()),D.isScene===!0&&D.onBeforeRender(w,D,J,S),_=Be.get(D,R.length),_.init(J),R.push(_),me.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),ue.setFromProjectionMatrix(me,zi,J.reversedDepth),Ue=this.localClippingEnabled,Me=Je.init(this.clippingPlanes,Ue),y=Ae.get(D,M.length),y.init(),M.push(y),ye.enabled===!0&&ye.isPresenting===!0){let je=w.xr.getDepthSensingMesh();je!==null&&Vs(je,J,-1/0,w.sortObjects)}Vs(D,J,0,w.sortObjects),y.finish(),w.sortObjects===!0&&y.sort(re,Le),ge=ye.enabled===!1||ye.isPresenting===!1||ye.hasDepthSensing()===!1,ge&&De.addToRenderList(y,D),this.info.render.frame++,Me===!0&&Je.beginShadows();let se=_.state.shadowsArray;if(Qe.render(se,D,J),Me===!0&&Je.endShadows(),this.info.autoReset===!0&&this.info.reset(),(le&&k.hasRenderPass())===!1){let je=y.opaque,V=y.transmissive;if(_.setupLights(),J.isArrayCamera){let q=J.cameras;if(V.length>0)for(let te=0,ce=q.length;te<ce;te++){let ve=q[te];lo(je,V,D,ve)}ge&&De.render(D);for(let te=0,ce=q.length;te<ce;te++){let ve=q[te];oo(y,D,ve,ve.viewport)}}else V.length>0&&lo(je,V,D,J),ge&&De.render(D),oo(y,D,J)}S!==null&&N===0&&(W.updateMultisampleRenderTarget(S),W.updateRenderTargetMipmap(S)),le&&k.end(w),D.isScene===!0&&D.onAfterRender(w,D,J),ze.resetDefaultState(),A=-1,P=null,R.pop(),R.length>0?(_=R[R.length-1],Me===!0&&Je.setGlobalState(w.clippingPlanes,_.state.camera)):_=null,M.pop(),M.length>0?y=M[M.length-1]:y=null};function Vs(D,J,pe,le){if(D.visible===!1)return;if(D.layers.test(J.layers)){if(D.isGroup)pe=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(J);else if(D.isLight)_.pushLight(D),D.castShadow&&_.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||ue.intersectsSprite(D)){le&&Q.setFromMatrixPosition(D.matrixWorld).applyMatrix4(me);let je=ke.update(D),V=D.material;V.visible&&y.push(D,je,V,pe,Q.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||ue.intersectsObject(D))){let je=ke.update(D),V=D.material;if(le&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),Q.copy(D.boundingSphere.center)):(je.boundingSphere===null&&je.computeBoundingSphere(),Q.copy(je.boundingSphere.center)),Q.applyMatrix4(D.matrixWorld).applyMatrix4(me)),Array.isArray(V)){let q=je.groups;for(let te=0,ce=q.length;te<ce;te++){let ve=q[te],Oe=V[ve.materialIndex];Oe&&Oe.visible&&y.push(D,je,Oe,pe,Q.z,ve)}}else V.visible&&y.push(D,je,V,pe,Q.z,null)}}let He=D.children;for(let je=0,V=He.length;je<V;je++)Vs(He[je],J,pe,le)}function oo(D,J,pe,le){let{opaque:se,transmissive:He,transparent:je}=D;_.setupLightsView(pe),Me===!0&&Je.setGlobalState(w.clippingPlanes,pe),le&&ae.viewport(U.copy(le)),se.length>0&&Ni(se,J,pe),He.length>0&&Ni(He,J,pe),je.length>0&&Ni(je,J,pe),ae.buffers.depth.setTest(!0),ae.buffers.depth.setMask(!0),ae.buffers.color.setMask(!0),ae.setPolygonOffset(!1)}function lo(D,J,pe,le){if((pe.isScene===!0?pe.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[le.id]===void 0){let Oe=Ce.has("EXT_color_buffer_half_float")||Ce.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[le.id]=new oi(1,1,{generateMipmaps:!0,type:Oe?rs:ei,minFilter:Hn,samples:ee.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:At.workingColorSpace})}let He=_.state.transmissionRenderTarget[le.id],je=le.viewport||U;He.setSize(je.z*w.transmissionResolutionScale,je.w*w.transmissionResolutionScale);let V=w.getRenderTarget(),q=w.getActiveCubeFace(),te=w.getActiveMipmapLevel();w.setRenderTarget(He),w.getClearColor(H),z=w.getClearAlpha(),z<1&&w.setClearColor(16777215,.5),w.clear(),ge&&De.render(pe);let ce=w.toneMapping;w.toneMapping=Vi;let ve=le.viewport;if(le.viewport!==void 0&&(le.viewport=void 0),_.setupLightsView(le),Me===!0&&Je.setGlobalState(w.clippingPlanes,le),Ni(D,pe,le),W.updateMultisampleRenderTarget(He),W.updateRenderTargetMipmap(He),Ce.has("WEBGL_multisampled_render_to_texture")===!1){let Oe=!1;for(let Xe=0,lt=J.length;Xe<lt;Xe++){let nt=J[Xe],{object:We,geometry:Ne,material:Ye,group:dt}=nt;if(Ye.side===an&&We.layers.test(le.layers)){let Vt=Ye.side;Ye.side=Dn,Ye.needsUpdate=!0,co(We,pe,le,Ne,Ye,dt),Ye.side=Vt,Ye.needsUpdate=!0,Oe=!0}}Oe===!0&&(W.updateMultisampleRenderTarget(He),W.updateRenderTargetMipmap(He))}w.setRenderTarget(V,q,te),w.setClearColor(H,z),ve!==void 0&&(le.viewport=ve),w.toneMapping=ce}function Ni(D,J,pe){let le=J.isScene===!0?J.overrideMaterial:null;for(let se=0,He=D.length;se<He;se++){let je=D[se],{object:V,geometry:q,group:te}=je,ce=je.material;ce.allowOverride===!0&&le!==null&&(ce=le),V.layers.test(pe.layers)&&co(V,J,pe,q,ce,te)}}function co(D,J,pe,le,se,He){D.onBeforeRender(w,J,pe,le,se,He),D.modelViewMatrix.multiplyMatrices(pe.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),se.onBeforeRender(w,J,pe,le,D,He),se.transparent===!0&&se.side===an&&se.forceSinglePass===!1?(se.side=Dn,se.needsUpdate=!0,w.renderBufferDirect(pe,J,le,se,D,He),se.side=Es,se.needsUpdate=!0,w.renderBufferDirect(pe,J,le,se,D,He),se.side=an):w.renderBufferDirect(pe,J,le,se,D,He),D.onAfterRender(w,J,pe,le,se,He)}function _r(D,J,pe){J.isScene!==!0&&(J=be);let le=I.get(D),se=_.state.lights,He=_.state.shadowsArray,je=se.state.version,V=qe.getParameters(D,se.state,He,J,pe),q=qe.getProgramCacheKey(V),te=le.programs;le.environment=D.isMeshStandardMaterial?J.environment:null,le.fog=J.fog,le.envMap=(D.isMeshStandardMaterial?we:oe).get(D.envMap||le.environment),le.envMapRotation=le.environment!==null&&D.envMap===null?J.environmentRotation:D.envMapRotation,te===void 0&&(D.addEventListener("dispose",Ht),te=new Map,le.programs=te);let ce=te.get(q);if(ce!==void 0){if(le.currentProgram===ce&&le.lightsStateVersion===je)return fo(D,V),ce}else V.uniforms=qe.getUniforms(D),D.onBeforeCompile(V,w),ce=qe.acquireProgram(V,q),te.set(q,ce),le.uniforms=V.uniforms;let ve=le.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(ve.clippingPlanes=Je.uniform),fo(D,V),le.needsLights=la(D),le.lightsStateVersion=je,le.needsLights&&(ve.ambientLightColor.value=se.state.ambient,ve.lightProbe.value=se.state.probe,ve.directionalLights.value=se.state.directional,ve.directionalLightShadows.value=se.state.directionalShadow,ve.spotLights.value=se.state.spot,ve.spotLightShadows.value=se.state.spotShadow,ve.rectAreaLights.value=se.state.rectArea,ve.ltc_1.value=se.state.rectAreaLTC1,ve.ltc_2.value=se.state.rectAreaLTC2,ve.pointLights.value=se.state.point,ve.pointLightShadows.value=se.state.pointShadow,ve.hemisphereLights.value=se.state.hemi,ve.directionalShadowMap.value=se.state.directionalShadowMap,ve.directionalShadowMatrix.value=se.state.directionalShadowMatrix,ve.spotShadowMap.value=se.state.spotShadowMap,ve.spotLightMatrix.value=se.state.spotLightMatrix,ve.spotLightMap.value=se.state.spotLightMap,ve.pointShadowMap.value=se.state.pointShadowMap,ve.pointShadowMatrix.value=se.state.pointShadowMatrix),le.currentProgram=ce,le.uniformsList=null,ce}function ho(D){if(D.uniformsList===null){let J=D.currentProgram.getUniforms();D.uniformsList=Ga.seqWithValue(J.seq,D.uniforms)}return D.uniformsList}function fo(D,J){let pe=I.get(D);pe.outputColorSpace=J.outputColorSpace,pe.batching=J.batching,pe.batchingColor=J.batchingColor,pe.instancing=J.instancing,pe.instancingColor=J.instancingColor,pe.instancingMorph=J.instancingMorph,pe.skinning=J.skinning,pe.morphTargets=J.morphTargets,pe.morphNormals=J.morphNormals,pe.morphColors=J.morphColors,pe.morphTargetsCount=J.morphTargetsCount,pe.numClippingPlanes=J.numClippingPlanes,pe.numIntersection=J.numClipIntersection,pe.vertexAlphas=J.vertexAlphas,pe.vertexTangents=J.vertexTangents,pe.toneMapping=J.toneMapping}function Ul(D,J,pe,le,se){J.isScene!==!0&&(J=be),W.resetTextureUnits();let He=J.fog,je=le.isMeshStandardMaterial?J.environment:null,V=S===null?w.outputColorSpace:S.isXRRenderTarget===!0?S.texture.colorSpace:Lr,q=(le.isMeshStandardMaterial?we:oe).get(le.envMap||je),te=le.vertexColors===!0&&!!pe.attributes.color&&pe.attributes.color.itemSize===4,ce=!!pe.attributes.tangent&&(!!le.normalMap||le.anisotropy>0),ve=!!pe.morphAttributes.position,Oe=!!pe.morphAttributes.normal,Xe=!!pe.morphAttributes.color,lt=Vi;le.toneMapped&&(S===null||S.isXRRenderTarget===!0)&&(lt=w.toneMapping);let nt=pe.morphAttributes.position||pe.morphAttributes.normal||pe.morphAttributes.color,We=nt!==void 0?nt.length:0,Ne=I.get(le),Ye=_.state.lights;if(Me===!0&&(Ue===!0||D!==P)){let Et=D===P&&le.id===A;Je.setState(le,D,Et)}let dt=!1;le.version===Ne.__version?(Ne.needsLights&&Ne.lightsStateVersion!==Ye.state.version||Ne.outputColorSpace!==V||se.isBatchedMesh&&Ne.batching===!1||!se.isBatchedMesh&&Ne.batching===!0||se.isBatchedMesh&&Ne.batchingColor===!0&&se.colorTexture===null||se.isBatchedMesh&&Ne.batchingColor===!1&&se.colorTexture!==null||se.isInstancedMesh&&Ne.instancing===!1||!se.isInstancedMesh&&Ne.instancing===!0||se.isSkinnedMesh&&Ne.skinning===!1||!se.isSkinnedMesh&&Ne.skinning===!0||se.isInstancedMesh&&Ne.instancingColor===!0&&se.instanceColor===null||se.isInstancedMesh&&Ne.instancingColor===!1&&se.instanceColor!==null||se.isInstancedMesh&&Ne.instancingMorph===!0&&se.morphTexture===null||se.isInstancedMesh&&Ne.instancingMorph===!1&&se.morphTexture!==null||Ne.envMap!==q||le.fog===!0&&Ne.fog!==He||Ne.numClippingPlanes!==void 0&&(Ne.numClippingPlanes!==Je.numPlanes||Ne.numIntersection!==Je.numIntersection)||Ne.vertexAlphas!==te||Ne.vertexTangents!==ce||Ne.morphTargets!==ve||Ne.morphNormals!==Oe||Ne.morphColors!==Xe||Ne.toneMapping!==lt||Ne.morphTargetsCount!==We)&&(dt=!0):(dt=!0,Ne.__version=le.version);let Vt=Ne.currentProgram;dt===!0&&(Vt=_r(le,J,se));let Kn=!1,hn=!1,ii=!1,Ct=Vt.getUniforms(),bn=Ne.uniforms;if(ae.useProgram(Vt.program)&&(Kn=!0,hn=!0,ii=!0),le.id!==A&&(A=le.id,hn=!0),Kn||P!==D){ae.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),Ct.setValue(B,"projectionMatrix",D.projectionMatrix),Ct.setValue(B,"viewMatrix",D.matrixWorldInverse);let _e=Ct.map.cameraPosition;_e!==void 0&&_e.setValue(B,Te.setFromMatrixPosition(D.matrixWorld)),ee.logarithmicDepthBuffer&&Ct.setValue(B,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(le.isMeshPhongMaterial||le.isMeshToonMaterial||le.isMeshLambertMaterial||le.isMeshBasicMaterial||le.isMeshStandardMaterial||le.isShaderMaterial)&&Ct.setValue(B,"isOrthographic",D.isOrthographicCamera===!0),P!==D&&(P=D,hn=!0,ii=!0)}if(Ne.needsLights&&(Ye.state.directionalShadowMap.length>0&&Ct.setValue(B,"directionalShadowMap",Ye.state.directionalShadowMap,W),Ye.state.spotShadowMap.length>0&&Ct.setValue(B,"spotShadowMap",Ye.state.spotShadowMap,W),Ye.state.pointShadowMap.length>0&&Ct.setValue(B,"pointShadowMap",Ye.state.pointShadowMap,W)),se.isSkinnedMesh){Ct.setOptional(B,se,"bindMatrix"),Ct.setOptional(B,se,"bindMatrixInverse");let Et=se.skeleton;Et&&(Et.boneTexture===null&&Et.computeBoneTexture(),Ct.setValue(B,"boneTexture",Et.boneTexture,W))}se.isBatchedMesh&&(Ct.setOptional(B,se,"batchingTexture"),Ct.setValue(B,"batchingTexture",se._matricesTexture,W),Ct.setOptional(B,se,"batchingIdTexture"),Ct.setValue(B,"batchingIdTexture",se._indirectTexture,W),Ct.setOptional(B,se,"batchingColorTexture"),se._colorsTexture!==null&&Ct.setValue(B,"batchingColorTexture",se._colorsTexture,W));let zt=pe.morphAttributes;if((zt.position!==void 0||zt.normal!==void 0||zt.color!==void 0)&&ut.update(se,pe,Vt),(hn||Ne.receiveShadow!==se.receiveShadow)&&(Ne.receiveShadow=se.receiveShadow,Ct.setValue(B,"receiveShadow",se.receiveShadow)),le.isMeshGouraudMaterial&&le.envMap!==null&&(bn.envMap.value=q,bn.flipEnvMap.value=q.isCubeTexture&&q.isRenderTargetTexture===!1?-1:1),le.isMeshStandardMaterial&&le.envMap===null&&J.environment!==null&&(bn.envMapIntensity.value=J.environmentIntensity),bn.dfgLUT!==void 0&&(bn.dfgLUT.value=h_()),hn&&(Ct.setValue(B,"toneMappingExposure",w.toneMappingExposure),Ne.needsLights&&po(bn,ii),He&&le.fog===!0&&st.refreshFogUniforms(bn,He),st.refreshMaterialUniforms(bn,le,Y,xe,_.state.transmissionRenderTarget[D.id]),Ga.upload(B,ho(Ne),bn,W)),le.isShaderMaterial&&le.uniformsNeedUpdate===!0&&(Ga.upload(B,ho(Ne),bn,W),le.uniformsNeedUpdate=!1),le.isSpriteMaterial&&Ct.setValue(B,"center",se.center),Ct.setValue(B,"modelViewMatrix",se.modelViewMatrix),Ct.setValue(B,"normalMatrix",se.normalMatrix),Ct.setValue(B,"modelMatrix",se.matrixWorld),le.isShaderMaterial||le.isRawShaderMaterial){let Et=le.uniformsGroups;for(let _e=0,pt=Et.length;_e<pt;_e++){let Rt=Et[_e];Re.update(Rt,Vt),Re.bind(Rt,Vt)}}return Vt}function po(D,J){D.ambientLightColor.needsUpdate=J,D.lightProbe.needsUpdate=J,D.directionalLights.needsUpdate=J,D.directionalLightShadows.needsUpdate=J,D.pointLights.needsUpdate=J,D.pointLightShadows.needsUpdate=J,D.spotLights.needsUpdate=J,D.spotLightShadows.needsUpdate=J,D.rectAreaLights.needsUpdate=J,D.hemisphereLights.needsUpdate=J}function la(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return S},this.setRenderTargetTextures=function(D,J,pe){let le=I.get(D);le.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,le.__autoAllocateDepthBuffer===!1&&(le.__useRenderToTexture=!1),I.get(D.texture).__webglTexture=J,I.get(D.depthTexture).__webglTexture=le.__autoAllocateDepthBuffer?void 0:pe,le.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,J){let pe=I.get(D);pe.__webglFramebuffer=J,pe.__useDefaultFramebuffer=J===void 0};let Ol=B.createFramebuffer();this.setRenderTarget=function(D,J=0,pe=0){S=D,C=J,N=pe;let le=null,se=!1,He=!1;if(D){let V=I.get(D);if(V.__useDefaultFramebuffer!==void 0){ae.bindFramebuffer(B.FRAMEBUFFER,V.__webglFramebuffer),U.copy(D.viewport),F.copy(D.scissor),O=D.scissorTest,ae.viewport(U),ae.scissor(F),ae.setScissorTest(O),A=-1;return}else if(V.__webglFramebuffer===void 0)W.setupRenderTarget(D);else if(V.__hasExternalTextures)W.rebindTextures(D,I.get(D.texture).__webglTexture,I.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let ce=D.depthTexture;if(V.__boundDepthTexture!==ce){if(ce!==null&&I.has(ce)&&(D.width!==ce.image.width||D.height!==ce.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");W.setupDepthRenderbuffer(D)}}let q=D.texture;(q.isData3DTexture||q.isDataArrayTexture||q.isCompressedArrayTexture)&&(He=!0);let te=I.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(te[J])?le=te[J][pe]:le=te[J],se=!0):D.samples>0&&W.useMultisampledRTT(D)===!1?le=I.get(D).__webglMultisampledFramebuffer:Array.isArray(te)?le=te[pe]:le=te,U.copy(D.viewport),F.copy(D.scissor),O=D.scissorTest}else U.copy(j).multiplyScalar(Y).floor(),F.copy(ie).multiplyScalar(Y).floor(),O=Z;if(pe!==0&&(le=Ol),ae.bindFramebuffer(B.FRAMEBUFFER,le)&&ae.drawBuffers(D,le),ae.viewport(U),ae.scissor(F),ae.setScissorTest(O),se){let V=I.get(D.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+J,V.__webglTexture,pe)}else if(He){let V=J;for(let q=0;q<D.textures.length;q++){let te=I.get(D.textures[q]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+q,te.__webglTexture,pe,V)}}else if(D!==null&&pe!==0){let V=I.get(D.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,V.__webglTexture,pe)}A=-1},this.readRenderTargetPixels=function(D,J,pe,le,se,He,je,V=0){if(!(D&&D.isWebGLRenderTarget)){ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let q=I.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&je!==void 0&&(q=q[je]),q){ae.bindFramebuffer(B.FRAMEBUFFER,q);try{let te=D.textures[V],ce=te.format,ve=te.type;if(!ee.textureFormatReadable(ce)){ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(ve)){ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=D.width-le&&pe>=0&&pe<=D.height-se&&(D.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+V),B.readPixels(J,pe,le,se,Pe.convert(ce),Pe.convert(ve),He))}finally{let te=S!==null?I.get(S).__webglFramebuffer:null;ae.bindFramebuffer(B.FRAMEBUFFER,te)}}},this.readRenderTargetPixelsAsync=async function(D,J,pe,le,se,He,je,V=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let q=I.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&je!==void 0&&(q=q[je]),q)if(J>=0&&J<=D.width-le&&pe>=0&&pe<=D.height-se){ae.bindFramebuffer(B.FRAMEBUFFER,q);let te=D.textures[V],ce=te.format,ve=te.type;if(!ee.textureFormatReadable(ce))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(ve))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Oe=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Oe),B.bufferData(B.PIXEL_PACK_BUFFER,He.byteLength,B.STREAM_READ),D.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+V),B.readPixels(J,pe,le,se,Pe.convert(ce),Pe.convert(ve),0);let Xe=S!==null?I.get(S).__webglFramebuffer:null;ae.bindFramebuffer(B.FRAMEBUFFER,Xe);let lt=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await i0(B,lt,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Oe),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,He),B.deleteBuffer(Oe),B.deleteSync(lt),He}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,J=null,pe=0){let le=Math.pow(2,-pe),se=Math.floor(D.image.width*le),He=Math.floor(D.image.height*le),je=J!==null?J.x:0,V=J!==null?J.y:0;W.setTexture2D(D,0),B.copyTexSubImage2D(B.TEXTURE_2D,pe,0,0,je,V,se,He),ae.unbindTexture()};let $h=B.createFramebuffer(),Gs=B.createFramebuffer();this.copyTextureToTexture=function(D,J,pe=null,le=null,se=0,He=null){He===null&&(se!==0?(Aa("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),He=se,se=0):He=0);let je,V,q,te,ce,ve,Oe,Xe,lt,nt=D.isCompressedTexture?D.mipmaps[He]:D.image;if(pe!==null)je=pe.max.x-pe.min.x,V=pe.max.y-pe.min.y,q=pe.isBox3?pe.max.z-pe.min.z:1,te=pe.min.x,ce=pe.min.y,ve=pe.isBox3?pe.min.z:0;else{let zt=Math.pow(2,-se);je=Math.floor(nt.width*zt),V=Math.floor(nt.height*zt),D.isDataArrayTexture?q=nt.depth:D.isData3DTexture?q=Math.floor(nt.depth*zt):q=1,te=0,ce=0,ve=0}le!==null?(Oe=le.x,Xe=le.y,lt=le.z):(Oe=0,Xe=0,lt=0);let We=Pe.convert(J.format),Ne=Pe.convert(J.type),Ye;J.isData3DTexture?(W.setTexture3D(J,0),Ye=B.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(W.setTexture2DArray(J,0),Ye=B.TEXTURE_2D_ARRAY):(W.setTexture2D(J,0),Ye=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,J.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,J.unpackAlignment);let dt=B.getParameter(B.UNPACK_ROW_LENGTH),Vt=B.getParameter(B.UNPACK_IMAGE_HEIGHT),Kn=B.getParameter(B.UNPACK_SKIP_PIXELS),hn=B.getParameter(B.UNPACK_SKIP_ROWS),ii=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,nt.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,nt.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,te),B.pixelStorei(B.UNPACK_SKIP_ROWS,ce),B.pixelStorei(B.UNPACK_SKIP_IMAGES,ve);let Ct=D.isDataArrayTexture||D.isData3DTexture,bn=J.isDataArrayTexture||J.isData3DTexture;if(D.isDepthTexture){let zt=I.get(D),Et=I.get(J),_e=I.get(zt.__renderTarget),pt=I.get(Et.__renderTarget);ae.bindFramebuffer(B.READ_FRAMEBUFFER,_e.__webglFramebuffer),ae.bindFramebuffer(B.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let Rt=0;Rt<q;Rt++)Ct&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,I.get(D).__webglTexture,se,ve+Rt),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,I.get(J).__webglTexture,He,lt+Rt)),B.blitFramebuffer(te,ce,je,V,Oe,Xe,je,V,B.DEPTH_BUFFER_BIT,B.NEAREST);ae.bindFramebuffer(B.READ_FRAMEBUFFER,null),ae.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(se!==0||D.isRenderTargetTexture||I.has(D)){let zt=I.get(D),Et=I.get(J);ae.bindFramebuffer(B.READ_FRAMEBUFFER,$h),ae.bindFramebuffer(B.DRAW_FRAMEBUFFER,Gs);for(let _e=0;_e<q;_e++)Ct?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,zt.__webglTexture,se,ve+_e):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,zt.__webglTexture,se),bn?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Et.__webglTexture,He,lt+_e):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Et.__webglTexture,He),se!==0?B.blitFramebuffer(te,ce,je,V,Oe,Xe,je,V,B.COLOR_BUFFER_BIT,B.NEAREST):bn?B.copyTexSubImage3D(Ye,He,Oe,Xe,lt+_e,te,ce,je,V):B.copyTexSubImage2D(Ye,He,Oe,Xe,te,ce,je,V);ae.bindFramebuffer(B.READ_FRAMEBUFFER,null),ae.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else bn?D.isDataTexture||D.isData3DTexture?B.texSubImage3D(Ye,He,Oe,Xe,lt,je,V,q,We,Ne,nt.data):J.isCompressedArrayTexture?B.compressedTexSubImage3D(Ye,He,Oe,Xe,lt,je,V,q,We,nt.data):B.texSubImage3D(Ye,He,Oe,Xe,lt,je,V,q,We,Ne,nt):D.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,He,Oe,Xe,je,V,We,Ne,nt.data):D.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,He,Oe,Xe,nt.width,nt.height,We,nt.data):B.texSubImage2D(B.TEXTURE_2D,He,Oe,Xe,je,V,We,Ne,nt);B.pixelStorei(B.UNPACK_ROW_LENGTH,dt),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Vt),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Kn),B.pixelStorei(B.UNPACK_SKIP_ROWS,hn),B.pixelStorei(B.UNPACK_SKIP_IMAGES,ii),He===0&&J.generateMipmaps&&B.generateMipmap(Ye),ae.unbindTexture()},this.initRenderTarget=function(D){I.get(D).__webglFramebuffer===void 0&&W.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?W.setTextureCube(D,0):D.isData3DTexture?W.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?W.setTexture2DArray(D,0):W.setTexture2D(D,0),ae.unbindTexture()},this.resetState=function(){C=0,N=0,S=null,ae.reset(),ze.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return zi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=At._getDrawingBufferColorSpace(e),t.unpackColorSpace=At._getUnpackColorSpace()}};async function U0(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Fe),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let c=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),l=r.getParameter(r.MAX_VIEWPORT_DIMS),d=(g,u)=>{let v=Math.min(g/a.x,u/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*v)),Math.max(1,Math.floor(a.y*v))]},[h,f]=d(Math.min(c,l?.[0]??c),Math.min(c,l?.[1]??c)),p=document.createElement("canvas"),m=p.getContext("2d",{alpha:!1});if(!m)throw new Error("Could not create the image canvas.");let x=s.filter(g=>g?.visible);try{for(let g of x)g.visible=!1;if(n.setDrawingBufferSize(h,f,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<h||r.drawingBufferHeight<f)&&([h,f]=d(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(h,f,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==h||r.drawingBufferHeight!==f)throw new Error("Could not render the full image.");p.width=h,p.height=f,m.drawImage(n.domElement,0,0)}finally{for(let g of x)g.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await f_(p,i),{width:h,height:f}}async function f_(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function O0(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var B0=`varying vec3 lacquerPosition;
`,p_=`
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
`,u_=`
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
`;function z0(n){return n.onBeforeCompile=e=>{e.vertexShader=B0+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),e.fragmentShader=B0+p_+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+u_)},n.customProgramCacheKey=()=>"lacquer-v1",n.needsUpdate=!0,n}var yp=2*Math.PI,H0=[-1,1],$0=en.lerp,m_=14804197,g_=13224650,V0=10265771,ml=6449778,G0=3160131,x_=4412774,bp=12502730,gl=1647662,v_=2369063;function xl(){let n=[],e=[],t=[],i=[],s=new tt;function r(h,f,p=1){return n.push(...h),s.set(f).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(h,f,p,m=!1){let x=n.length/3;h.forEach((g,u)=>{for(let v=0;v<f;v++){let[b,y,_]=p(g,yp*v/f,u,v);if(r(b,y,_),!u)continue;let M=x+f*(u-1)+v,R=x+f*(u-1)+(v+1)%f;m?t.push(M,M+f,R,R,M+f,R+f):t.push(M,R,M+f,R,R+f,M+f)}})}function o(h,f,p,m,x){let g=n.length/3;x&&h.scale(...x),m&&h.applyQuaternion(m),h.translate(...p);let{position:u,normal:v}=h.attributes;i.push([g,v.array]);for(let b=0;b<u.count;b++)r([u.getX(b),u.getY(b),u.getZ(b)],f);for(let b of h.index.array)t.push(g+b);h.dispose()}function c(h,f,p){o(new fi(1,24,13),h,f,null,p)}function l(h,f,p,m,x=m){let g=new G(...f),u=new G(...p),v=u.clone().sub(g),b=new Ei().setFromUnitVectors(new G(0,1,0),v.clone().normalize());o(new Qs(x,m,v.length(),m>.014?32:14),h,g.lerp(u,.5).toArray(),b)}function d(h,f,p=16777215){let m=new _t;m.setAttribute("position",new at(n,3)),m.setAttribute("color",new at(e,3)),m.setIndex(t),m.computeVertexNormals();for(let[v,b]of i)m.attributes.normal.array.set(b,v*3);let x=f==="trim-inlays",g=new In({color:p,metalness:x?.18:.045,roughness:x?.48:.62,vertexColors:!0,side:an});z0(g);let u=new ht(m,g);return u.name=f,u.castShadow=u.receiveShadow=!0,h.add(u),u}return{lathe:a,ball:c,rod:l,render:d,add:o}}function Yd(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let c=n[i+1][o],l=a-(n[i-1]?.[o]??a),d=c-a,h=(n[i+2]?.[o]??c)-c,f=(p,m)=>p*m<=0?0:2*p*m/(p+m);return $0(a,c,r*r*(3-2*r))+r*(1-r)*((1-r)*f(l,d)-r*f(d,h))}))}return t.push(n.at(-1)),t}function wp(n,e){let t=n==="dusk",i=n==="mist"||t,s=new wt;s.name="blue-miniature";let r=xl(),a=xl(),o=xl(),c=t?12042696:i?m_:g_,l=t?7701390:i?x_:9344667;function d(p,m,x){let g=Yd(p,5);r.lathe(g,64,([u,v,b,y,_],M)=>{let R=Math.sin(M),k=[v*Math.cos(M),b+R*(R<0?_:y),u],w=R<-.01?x:m;return[k,w,1-.045*Math.exp(-Math.abs(R)*7)]})}if(i)if(d(t?[[-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],[-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],[.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],[.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],[1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]]:[[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],[-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],[.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],[1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],c,l),d(t?[[-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],[-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]]:[[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],[-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],t?10201781:13883352,V0),o.ball(gl,[0,.153,-.184],[.095,.085,.014]),o.ball(G0,[0,.155,-.172],[.078,.066,.009]),t){for(let[p,m,x]of[[-.18,.153,.097],[-1.055,.155,.069]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([g,u],v,b)=>[[x*u*Math.cos(v),m+.88*x*u*Math.sin(v),p+g*Math.sign(p+.6)],b===0?ml:b===3?gl:bp]);o.ball(gl,[0,.155,-1.056],[.063,.054,.007])}else o.ball(4674399,[0,.153,-1.012],[.067,.061,.018]),o.ball(gl,[0,.15,-1.022],[.052,.05,.011]);else d([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],c,l),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(gl,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016);let h=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function f(p,m,x,g){let u=Math.cos(x),v=Math.sin(x);a.lathe(p,h.length,([b,y,_,M,R],k,w,T)=>{let[C,N]=h[T],S=(T===5||T===21)&&w>2,A=(w<2?.9:1)*(S?.73:T<5?.94:1);return[[m*(b*u-R*N*v),y+b*v+R*N*u,$0(_,M,C)],g,A]},m<0)}for(let p of H0){f(Yd(t?[[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],[1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],[2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:i?[[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],[1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:[[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],[1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]],5),p,0,c),f(Yd(t?[[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],[.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:i?[[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],[.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:[[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],[.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]],4),p,t?.829:i?.91:.82,c),o.ball(i?3754324:5988964,[.121*p,i?-.043:.013,-.092],i?[.077,.058,.323]:[.053,.041,.255]);let g=p>0?5400932:7821141;if(t||o.ball(g,[p*(i?2.225:2.082),i?.06:.093,i?-.269:.015],[.014,.009,.022]),t)o.ball(g,[p*2.246,.034,-.199],[.009,.007,.015]);else if(i)for(let u of[-.96,-.83])o.rod(ml,[p*.047,.235,u],[p*.065,.253,u-.042],.007,.005)}if(!i){f(Yd([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,ml);let p=xl();for(let x=0;x<3;x++){let g=yp*x/3,u=(v,b,y)=>[Math.cos(g)*v-Math.sin(g)*b,Math.sin(g)*v+Math.cos(g)*b,y];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([v,b,y],_)=>[u(v,y+b*Math.cos(_),.38*b*Math.sin(_)),v>.26?ml:2567734])}let m=p.render(s,"spinning-art");if(m.position.set(0,.027,-1.137),m.material.transparent=!0,m.material.opacity=e==="studio"?.92:.62,m.material.depthWrite=!1,m.castShadow=!1,e==="studio"){let x=xl(),g=new Ei().setFromAxisAngle(new G(0,1,0),Math.PI/2);for(let u of[0,-1,1]){let v=u*.296,b=u?-.129:.612,y=u?-.351:-.345,_=u?.051:.042,M=[.066*u,-.054,u?-.095:.534],R=[v*.83,y+.118,b-.025];x.rod(ml,M,R,.016,.013),x.rod(bp,R,[v,y+.031,b],.013,.009),x.rod(G0,[v,y+.031,b],[v,y,b],.012,.011),x.rod(6712172,[v,y+.122,b-.025],[u*.052,-.063,u?.039:.577],.005),x.add(new Fr(_,.015,16,48),v_,[v,y,b],g),x.rod(8750468,[v-.014,y,b],[v+.014,y,b],_-.012),x.rod(3948610,[v-.015,y,b],[v+.015,y,b],_*.52),x.rod(V0,[v-.016,y,b],[v+.016,y,b],_*.28);for(let k of H0)for(let w=0;w<6;w++){let T=yp*w/6;x.ball(bp,[v+k*.015,y+_*.4*Math.sin(T),b+_*.4*Math.cos(T)],[.0015,.002,.002])}}x.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var b_=4343892,y_=14211027,_p={graphite:{paint:b_,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:y_,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function jd(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function w_(n,e){let{sweep:t,depth:i}=_p[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function W0(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return wp(n,e);if(!Object.hasOwn(_p,n))return wp("cloud",e);let t=_p[n],i=new wt;i.name="blue-miniature";let s=new In({color:t.paint,metalness:.27,roughness:.51,side:an}),r=new In({color:t.edge,metalness:.43,roughness:.55}),a=new In({color:t.crest,metalness:.27,roughness:.63}),o=[],c=[],l=[],d=(v,b,y=1)=>{let _=Math.abs(v),M=w_(n,_),R=Math.pow(Math.max(0,Math.sin(b*Math.PI)),.72),k=Math.exp(-Math.pow(v*9,2))*(1-.52*b);return[v*(2.1-.055*b),M.rise+y*M.thick*R+.085*k*R,M.front+(M.back-M.front)*b]};for(let v of[1,-1]){let b=o.length/3;for(let y=0;y<=20;y++)for(let _=0;_<=80;_++)if(o.push(...d(_/40-1,y/20,v)),_&&y){let M=b+y*81+_;v>0?c.push(M-82,M-81,M,M-82,M,M-1):c.push(M-82,M,M-81,M-82,M-1,M)}}let h=new _t;h.setAttribute("position",new at(o,3)),h.setIndex(c),h.computeVertexNormals();let f=new ht(h,s);f.name="sculpted-wing",i.add(f);function p(v,b,y,_){let R=k=>{let w=d(v+(y-v)*k/24,b+(_-b)*k/24);return w[1]+=.006,w};for(let k=0;k<24;k++)l.push(...R(k),...R(k+1))}function m(v,b,y,_,M=[0,0,0]){let R=new ht(v,b);R.position.set(...y),R.scale.set(..._),R.rotation.set(...M),i.add(R)}let x=new fi(1,32,18),g=new ts;m(x,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),m(x,r,[0,.245,.2],[.068,.007,.14]);for(let v of[-1,1]){for(let y of[.135,.36,.75,.92])p(y*v,.07,y*v,.93);p(.14*v,.78,.99*v,.78),p(.14*v,.92,.99*v,.92),p(.39*v,.09,.95*v,.09);let b=d(v*.956,.55);m(g,r,b,[.11,.009,.11],[0,.49*v,.11*v])}let u=new _t;return u.setAttribute("position",new at(l,3)),i.add(new Ho(u,new ci({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(v=>{v.userData.assetId=e,v.isMesh&&(v.castShadow=v.receiveShadow=!0)}),i}var __={cloud:{outline:"M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z",trim:"M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z"},dusk:{outline:"M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z",trim:"M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function lr(n,e=24){let t=jd(n),{outline:i,enamel:s,trim:r,prop:a=""}=__[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function Mp(n){return Math.round(en.clamp(32*(42/n)**.32,22,38))}function q0(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function M_(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(c=>e(r,c[0])||e(r,c[c.length-1]));if(a<0){let c=s[0];if(t.some(l=>e(c,l[0])||e(c,l[l.length-1]))){s.reverse();continue}Math.abs(r[0]-c[0])===360&&c[1]<-60&&s.push([r[0],-90],[c[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function X0(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of M_(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new zn(n)}var Y0=`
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
}`;var Wr=6371.0088,Yt=Math.PI/180,S_=n=>Math.max(0,Math.min(1,n));function ui(n,e){let t=Math.sin((e.lat-n.lat)*Yt/2)**2+Math.cos(n.lat*Yt)*Math.cos(e.lat*Yt)*Math.sin((e.lon-n.lon)*Yt/2)**2;return 2*Wr*Math.asin(Math.sqrt(S_(t)))}function Zd(n,e){let t=(e.lon-n.lon)*Yt,i=n.lat*Yt,s=e.lat*Yt,r=Math.sin(t)*Math.cos(s),a=Math.cos(i)*Math.sin(s)-Math.sin(i)*Math.cos(s)*Math.cos(t);return(Math.atan2(r,a)/Yt+360)%360}function Wa(n,e,t){let i=t/Wr,s=e*Yt,r=n.lat*Yt,a=Math.asin(Math.sin(r)*Math.cos(i)+Math.cos(r)*Math.sin(i)*Math.cos(s)),o=n.lon*Yt+Math.atan2(Math.sin(s)*Math.sin(i)*Math.cos(r),Math.cos(i)-Math.sin(r)*Math.sin(a));return{lat:a/Yt,lon:(o/Yt+540)%360-180}}function qa(n,e,t){let i=ui(n,e);return i<1e-6?{lat:n.lat,lon:n.lon}:Wa(n,Zd(n,e),Math.min(t,i))}function cs(n,e){let t=ui(n,e),i=t/Wr,s=Wr+(e.alt||0),r=Math.sqrt(Wr**2+s**2-2*Wr*s*Math.cos(i)),a=r<1e-9?1:(s*Math.cos(i)-Wr)/r;return{elevation:Math.asin(Math.max(-1,Math.min(1,a)))/Yt,azimuth:Zd(n,e),slantKm:r,groundKm:t}}function Sp(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*Yt,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*Yt,o=(23.439-4e-7*i)*Yt,c=Math.asin(Math.sin(o)*Math.sin(a)),l=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*Yt-l,f=n*Yt;return Math.asin(Math.sin(f)*Math.sin(c)+Math.cos(f)*Math.cos(c)*Math.cos(h))/Yt}function Jd(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*Yt,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*Yt,o=(23.439-4e-7*i)*Yt,c=Math.asin(Math.sin(o)*Math.sin(a)),l=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*Yt-l,f=n*Yt,p=Math.sin(f)*Math.sin(c)+Math.cos(f)*Math.cos(c)*Math.cos(h),m=-Math.cos(c)*Math.sin(h),x=Math.cos(f)*Math.sin(c)-Math.sin(f)*Math.cos(c)*Math.cos(h);return{x:m,y:p,z:-x}}function on(n,e){let t=(n|0)^2654435769;for(let i=0;i<e.length;i++)t=Math.imul(t^e.charCodeAt(i),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function Se(n){let e=Math.max(0,Math.floor(n)),t=1+Math.floor(e/86400),i=e%86400;return"D"+t+" "+String(Math.floor(i/3600)).padStart(2,"0")+String(Math.floor(i/60)%60).padStart(2,"0")+"Z"}var jt=n=>Math.round(n*100)+"%";var Kd=[1,30,120,600,3600],tn=(n,e,t)=>Math.max(e,Math.min(t,n));function cr(n){let e=Math.floor(tn(Number(n)||0,0,86400));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function j0(n){let e=Math.ceil(n),t=cr(e);return e>=3600?t:t.slice(3)}function Ep(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function Qd(n,e){if(e==="toggle")return Ep(n);let t=Math.abs(n.rate),i=e==="faster"?Kd.find(s=>s>t):e==="slower"?Kd.filter(s=>s<t).at(-1):void 0;i!=null&&n.setRate(Math.sign(n.rate)*i)}function Tp(n,e){return n<e-.01}function Z0(n,e,t=86400){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":Tp(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function eh(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function J0(n=86400){let e=0,t=1,i=!1,s=null,r,a,o=()=>t>0?e>=n:e<=0;return{get t(){return e},get rate(){return t},get playing(){return i},seek(c){let l=Number(c);if(!Number.isFinite(l))return e;let d=tn(l,0,n);return e!==d&&(e=d,s=null),e},setRate(c){if(!Number.isFinite(c)||!c)return;let l=tn(c,-3600,3600);t!==l&&(t=l,s=null)},play(){i||o()||(i=!0,s=null)},pause(){i=!1,s=null},tick(c){if(!i||!Number.isFinite(c)||s!=null&&c<=s)return e;if(s==null)r=c,a=e;else{let l=a+(c-r)*t/1e3,d=Math.round(l);e=tn(Math.abs(l-d)<1e-9?d:l,0,n)}return s=c,o()&&(i=!1),e}}}function dr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let m=t+i>>1;n[m].t<=e?t=m:i=m}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,c=m=>[Math.cos(m.lat*o)*Math.cos(m.lon*o),Math.cos(m.lat*o)*Math.sin(m.lon*o),Math.sin(m.lat*o)],l=c(s),d=c(r),h=Math.acos(tn(l.reduce((m,x,g)=>m+x*d[g],0),-1,1)),f=Math.sin(h),p=h<1e-7||Math.abs(f)<1e-7?l.map((m,x)=>m+(d[x]-m)*a):l.map((m,x)=>(m*Math.sin((1-a)*h)+d[x]*Math.sin(a*h))/f);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}var E_=["low","medium","high","very_high"],Q0=["none","detect","identify","classify","target"],Pn={low:"low",medium:"medium",high:"high",very_high:"very high"},ti=n=>E_.indexOf(n),kt=n=>Q0.indexOf(n);function ni(n){return n<.4?"very_high":n<=1?"high":n<=2.5?"medium":"low"}function th(n){return Math.max(1,Math.min(8.5,5-3.32*Math.log10(n/.63)))}var ks={EO:"Electro-optical",IR:"Infrared",SAR:"Synthetic aperture radar",ISAR:"Inverse synthetic aperture radar"},Ot=n=>n==="SAR"||n==="ISAR";function Yn(n){return n?.kind==="satellite"&&n.side==="blue"&&!!n.route?.length}function Gt(n){return n?.kind==="aircraft"&&n.side==="blue"&&!!n.profiles}function Ap(n){return[...n.assets.filter(Gt),...n.satellites.filter(Yn)]}function ds(n,e){return Ap(n).find(t=>t.id===e)}var Rp=n=>n.meta.rules||{},eg=(n,e)=>Rp(n).satellite_min_elevation?.[e.sensor]??25,tg=n=>Date.parse(n.epoch);function nh(n,e,t,i){let s=cs(t,dr(e.route,i));if(s.elevation<eg(n,e))return{ok:!1,reason:"below"};let r=Sp(t.lat,t.lon,tg(n)+i*1e3),a=e.sensor,o=Math.sin(s.elevation*Math.PI/180),c=a==="EO"?e.gsd/o**1.3:e.gsd,l=a==="EO"&&r<(Rp(n).eo_min_sun_degrees??10);return{ok:!0,mode:a,gsd:c,tier:ni(c),...s,sun:r,dark:l}}var K0=new WeakMap;function Ps(n,e,t){let i=K0.get(e.route);i||K0.set(e.route,i=new Map);let s=t.lat+","+t.lon;if(i.has(s))return i.get(s);let r=eg(n,e),a=h=>cs(t,dr(e.route,h)).elevation,o=(h,f,p)=>{for(let m=0;m<8;m++){let x=(h+f)/2;a(x)>=r===p?f=x:h=x}return Math.round(f)},c=[],l=null,d=null;for(let h of e.route){let f=cs(t,h).elevation;if(f>=r)l||(l={start:h.t>0?o(h.t-60,h.t,!0):0},d={t:h.t,e:f}),f>d.e&&(d={t:h.t,e:f});else if(l){let p=o(h.t,h.t-60,!1);c.push({sat:e.id,start:l.start,end:p,tca:d.t,maxElevation:d.e}),l=null}}return l&&c.push({sat:e.id,start:l.start,end:n.duration,tca:d.t,maxElevation:d.e}),i.set(s,c),c}function ih(n,e,t=0,i=n.duration){let s=[];for(let r of n.satellites.filter(Yn))for(let a of Ps(n,r,e)){if(a.end<=t||a.start>=i)continue;let o=nh(n,r,e,a.tca);s.push({...a,mode:r.sensor,national:!!r.national,dark:!!o.dark,gsd:o.gsd,tier:o.tier})}return s.sort((r,a)=>r.start-a.start)}function Cp(n,e,t,i,s,r){let a=e.profiles[i];if(!a||!(t.alt>.05))return{ok:!1,reason:"ground"};let o=cs(s,t);if(o.elevation<1)return{ok:!1,reason:"horizon"};let c=Sp(s.lat,s.lon,tg(n)+r*1e3);if(a.mode==="EO"){if(o.slantKm>a.ref_km*1.7)return{ok:!1,reason:"range",...o};let d=c<(Rp(n).eo_min_sun_degrees??10),h=(d?a.night_gsd:a.gsd)*Math.max(.6,o.slantKm/a.ref_km);return{ok:!0,mode:d?a.night_mode:"EO",gsd:h,tier:ni(h),...o,sun:c,dark:!1}}if(o.slantKm>a.range_km)return{ok:!1,reason:"range",...o};let l=a.mode==="ISAR"&&!s.isar_target?a.land_gsd:a.gsd;return{ok:!0,mode:a.mode,gsd:l,tier:ni(l),...o,sun:c,dark:!1}}var T_={identify:"medium",classify:"high",target:"very_high"};function hr(n,e){let t={level:"none",meets:!1,readings:[],deceived:!1,why:""};if(!e||e.bumped)return{...t,why:"not collected"};let i=e.fx||{};if(e.dark)return{...t,why:"no daylight at the target"};if((i.dazzle||0)>=.5)return{...t,why:"sensor dazzled"};if((i.jam||0)>=.5)return{...t,why:"radar jammed"};let s=e.visible??0;if(s<.25)return{...t,why:"target obscured or out of frame"};let r=ni(e.gsd),a=Ot(e.mode),o;if(a){let d=e.mode==="ISAR"?n.isar_identifies:n.sar_identifies;o=ti(r)>=ti("medium")&&(d||n.level==="identify"&&e.mode==="SAR")?"identify":ti(r)>=ti(n.detect_res==="medium"?"medium":"low")?"detect":"none"}else{o="none",ti(r)>=ti(n.detect_res)&&(o="detect");for(let[d,h]of Object.entries(T_))ti(r)>=ti(h)&&(o=d);e.mode==="IR"&&kt(o)>kt("identify")&&(o=Q0[kt(o)-1])}s<.6&&kt(o)>kt("detect")&&(o="detect");let c=!!i.ccd&&!a;if(c&&(o=kt(o)>=kt("detect")?"detect":"none"),o==="none")return{...t,why:"too coarse to show the activity"};let l=kt(o)>=kt("identify");return{level:o,deceived:c,meets:!c&&kt(o)>=kt(n.level),readings:l?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:l?a||e.mode==="IR"||kt(o)<kt(n.level)?"PROBABLE":"CONFIRMED":"POSSIBLE",why:c?"camouflage, concealment and deception over the target":""}}var A_=n=>n.name,R_=n=>n.roster?.class||"";function C_(n){let e=new Map;for(let t of n.assets){if(!Gt(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:jd(t),level:R_(t),ids:[],names:[]};r.ids.push(s),r.names.push(A_(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function ng(n,e){let t=C_(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),c;try{c=new ls({antialias:!0,alpha:!0})}catch{}let l=new Kt(25,1,.01,70),d=new Ai,h=new Map,f=new Rs(14084607,9076869,1.55),p=new Ri(16770763,3.8);p.position.set(-3,3,-2);let m=new Ri(10081791,2.6);m.position.set(3,.6,1),d.add(f,p,m);let x=i.querySelector(".hangar-caption"),g=i.querySelector(".hangar-controls"),u=new pn,v=new G,b=new Tt,y,_,M,R,k,w,T,C,N,S,A=matchMedia("(prefers-reduced-motion: reduce)"),P=!1,U=-1/0;function F(){return["cloud","mist","dusk"].includes(S?.style)}function O(me){!N||!c||A.matches||(!document.hidden&&me-U>=1e3/30&&(U=me,N.rotation.z=me*.018,c.render(d,l)),C=requestAnimationFrame(O))}function H(){cancelAnimationFrame(C),N&&!A.matches&&(C=requestAnimationFrame(O))}A.addEventListener("change",H);function z(){if(!y||!c)return;let me=F()?8.7:5;l.position.set(0,Math.sin(R)*me,Math.cos(R)*me),l.lookAt(0,0,0),F()&&!P&&l.rotateZ(S.style==="mist"?-.18:-.092),y.rotation.y=M,l.zoom=1,l.clearViewOffset(),l.updateMatrixWorld(),y.updateMatrixWorld(),u.makeEmpty(),y.traverse(ae=>{let L=ae.geometry?.attributes.position;if(!(!L||ae===N||!ae.visible)){b.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse).multiply(ae.matrixWorld);for(let I=0;I<L.count;I++)u.expandByPoint(v.fromBufferAttribute(L,I).applyMatrix4(b))}});let{min:Te,max:Q}=u,be=w<660||l.aspect<1.6,ge=be?x.offsetTop+x.offsetHeight+8:T*.1,Ie=be?g.offsetTop-8:T*.9,B=be?.9:en.clamp(1.05-.155*l.aspect,.66,.8),Ze=Math.min(2*B/(Q.x-Te.x),2*Math.max(.25,(Ie-ge)/T)/(Q.y-Te.y));l.zoom=Ze*_*(F()?1.055:1);let Ce=(Te.x+Q.x)*l.zoom/4-(be?0:.055),ee=-(Te.y+Q.y)*l.zoom/4;l.setViewOffset(w,T,w*Ce,T*ee+(T-ge-Ie)/2,w,T),c.render(d,l)}function $(){P=!1;let me=y?.userData.style==="pearl";M=me?.19:.52,R=me?1.47:.76,F()&&(M=S.style==="cloud"?.74:S.style==="dusk"?.54:.63,R=S.style==="cloud"?.57:.48),_=1,z()}function xe(me){y&&d.remove(y),S=me,re.textContent="Drag to rotate \xB7 Scroll to zoom",c&&(c.shadowMap.enabled=F(),c.shadowMap.type=ir,p.castShadow=F(),F()?(p.position.set(2.8,4,-.8),f.intensity=1.7,p.intensity=3.45,m.intensity=1.28,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),f.intensity=1.55,p.intensity=3.8,m.intensity=2.6)),h.has(me.style)||h.set(me.style,W0(me.style)),y=h.get(me.style),y.userData.style=me.style,N=y.getObjectByName("spinning-art"),H(),d.add(y);let Te=y.getObjectByName("display-wheels");Z.hidden=!Te,Te&&(Z.setAttribute("aria-pressed",String(Te.visible)),Z.onclick=()=>{Te.visible=!Te.visible,Z.setAttribute("aria-pressed",String(Te.visible)),z()}),i.dataset.finish=me.style,r.textContent=me.ids.length?me.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=me.title,o.textContent=me.ids.length?me.names.join("   \xB7   "):"Unavailable for photo assignments";for(let Q of s.children)Q.setAttribute("aria-pressed",String(Q.dataset.style===me.style));$()}for(let me of t){let Te=document.createElement("button");Te.type="button",Te.dataset.style=me.style;let Q=document.createElement("span");Q.textContent=me.title.replace(" (Block 40)","");let be=document.createElement("small");if(be.textContent=me.ids.length?me.level+" \xD7 "+me.ids.length:"Art only",me.ids.length||Te.classList.add("hangar-concept"),me.ids.length){let ge=document.createElement("i");ge.innerHTML=lr({roster:{id:me.ids[0],type:me.title}},32),Te.append(ge)}Te.append(Q,be),Te.onclick=()=>xe(me),s.append(Te)}let Y=i.querySelector(".hangar-controls"),re=Y.querySelector("span");re.setAttribute("role","status");let Le=Y.querySelector("button");Le.onclick=$;let j=document.createElement("button");j.type="button",j.textContent="Side view",j.onclick=()=>{P=!0,M=1.51,R=.032,_=1,z()};let ie=document.createElement("button");ie.type="button",ie.textContent="Save still \u2193",ie.setAttribute("aria-label","Save aircraft still");let Z=document.createElement("button");Z.type="button",Z.textContent="Wheels",Z.hidden=!0,Y.insertBefore(Z,Le),Y.insertBefore(j,Le),Y.insertBefore(ie,Le);let ue=new Image;ue.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,ie.onclick=async()=>{if(!c||ie.disabled)return;ie.disabled=!0;let me=document.createElement("canvas"),Te=c.domElement,Q=c.getPixelRatio(),be=S.style,ge=S.title.replace(/[^a-z0-9]+/gi,"-");try{c.setPixelRatio(Math.min(3,Math.max(Q,2080/w))),z(),me.width=Te.width,me.height=Te.height;let Ie=me.getContext("2d");Ie.drawImage(Te,0,0),c.setPixelRatio(Q),z(),await ue.decode();let B=me.width,Ze=me.height,Ce=Math.max(B/ue.width,Ze/ue.height),ee=ue.width*Ce,ae=ue.height*Ce;Ie.globalCompositeOperation="destination-over",be==="pearl"&&(Ie.filter="sepia(.44) brightness(.83)"),Ie.drawImage(ue,(B-ee)/2,(Ze-ae)/2,ee,ae);let L=await new Promise(oe=>me.toBlob(oe,"image/png"));if(!L)throw new Error("PNG unavailable");if(!i.isConnected)return;let I=document.createElement("a"),W=URL.createObjectURL(L);I.href=W,I.download="Coral-Horizon-"+ge+".png",I.click(),setTimeout(()=>URL.revokeObjectURL(W),3e4),re.textContent="PNG download started"}catch{i.isConnected&&(c.setPixelRatio(Q),z(),re.textContent="Could not save still")}finally{ie.disabled=!1}};function Me(){c&&(w=Math.max(1,i.clientWidth),T=Math.max(1,i.clientHeight),c.setSize(w,T,!1),l.aspect=w/T,z())}if(c){c.setPixelRatio(Math.min(devicePixelRatio,2)),c.toneMapping=Gi,c.toneMappingExposure=1.02;let me=c.domElement;me.tabIndex=0,me.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(me);let Te=en.clamp;me.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),me.onpointerdown=Q=>{me.setPointerCapture(Q.pointerId),k=[Q.clientX,Q.clientY]},me.onpointermove=Q=>{if(Q.pointerType==="mouse"&&!A.matches){let be=Te(.5-Q.offsetX/w,-.5,.5),ge=Te(.5-Q.offsetY/T,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${be*24}px,${ge*14}px)`)}k&&(M+=(Q.clientX-k[0])*.009,R=Te(R+(Q.clientY-k[1])*.009,-1.54,1.54),k=[Q.clientX,Q.clientY],z())},me.onpointerup=me.onpointercancel=me.onlostpointercapture=()=>{k=null},me.onwheel=Q=>{Q.preventDefault(),_=Te(_*Math.exp(-Q.deltaY*.0017),.58,2.8),z()},me.onkeydown=Q=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(Q.key)&&(Q.preventDefault(),Q.stopPropagation(),Q.key.startsWith("Arrow")?(M+=Q.key==="ArrowLeft"?-.15:Q.key==="ArrowRight"?.15:0,R=Te(R+(Q.key==="ArrowDown"?-.15:Q.key==="ArrowUp"?.15:0),-1.54,1.54)):_=Te(_*(Q.key==="-"?.9:1.1),.58,2.8),z())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let Ue=new ResizeObserver(Me);return Ue.observe(i),Me(),xe(t[0]),()=>{Ue.disconnect(),cancelAnimationFrame(C),A.removeEventListener("change",H),p.shadow.dispose();let me=new Set,Te=new Set;for(let Q of h.values())Q.traverse(be=>{be.geometry&&Te.add(be.geometry),be.material&&me.add(be.material)});for(let Q of Te)Q.dispose();for(let Q of me)Q.dispose();c?.dispose(),c?.forceContextLoss()}}var Ls=[-1,1],I_=.24,Wi=2106664,un=3160896,wn=6648694,fr=11449774,qr=15656655,ig=9974085,sh=15637286,k_=13732644,Ip=2179922,kp=3235188,Pp=11026474;function Xa(n,e,t,i){let s=Math.cos(i),r=Math.sin(i),a=([p,m,x])=>[e+s*p+r*x,I_+m,t+s*x-r*p],o=p=>(m,x,g,u,v,b,y,_=0)=>p.box(m,...a([x,g,u]),v,b,y,_,i),c=o(n),l=o(n.lamps),d=(p,...m)=>n.face(p,...m.map(a)),h=(p,m,x,g,u=g,v=8)=>n.rod(p,a(m),a(x),g,u,v);function f(p,m,x,g,u){let[v,,b]=a([p,0,m]);n.shade(v,b,Math.hypot(x*s,g*r),Math.hypot(g*s,x*r),u)}return{box:c,light:l,face:d,rod:h,shade:f}}function pr({rod:n,shade:e},t,i,s,r){for(let a of Ls){let o=c=>[a*(i-c),s,t];n(Wi,o(r),o(.007),s,s,12),n(3620157,o(.007),o(0),s,s*.86,12),n(fr,o(0),o(-.003),s*.55,s*.49,10),n(wn,o(-.003),o(-.007),s*.26,s*.23,6),e(a*(i-r/2),t,r,s*1.4,.82)}}function vl({box:n,face:e,light:t},i,s,r,a,o,c,l){let d=i-.035,h=a-.036,f=s-.012,p=(u,v,b)=>[[-v+.025,u,b],[v-.025,u,b],[v,u,b-.03],[v,u,o],[-v,u,o],[-v,u,b-.03]],m=p(r,f,d),x=p(h,f-.012,d-c);for(let u=0;u<6;u++){let v=(u+1)%6;e([Ip,l,3626341,Ip,3494756,l][u],m[u],m[v],x[v],x[u])}n(l,0,r-.046,(d+o)/2,s*2,.093,d-o+.01),n(un,0,h+.003,(o+d-c)/2,s*2,.012,d-c-o+.02),n(l,0,a-.014,(o+d-c)/2,s*2+.004,.028,d-c-o+.024);let g=-Math.atan2(c,h-r);n(un,0,(r+h)/2,d-c/2+.002,.009,Math.hypot(h-r,c),.007,g),n(Wi,0,r-.048,d+.007,s*1.03,.069,.011);for(let u=-1;u<=1;u++)n(wn,0,r-.047+u*.018,d+.014,s*.98,.006,.004);n(un,0,r-.112,i-.023,s*2,.043,.046),n(qr,0,r-.109,i+.001,.077,.019,.005);for(let u of Ls)n(l,u*(f-.009),(r+h)/2,o+.008,.024,h-r,.022),n(Wi,u*s,r-.03,o+.047,.007,.012,.042),n(un,u*s,r+.039,d-.071,.066,.009,.014),n(wn,u*(s+.025),r+.052,d-.071,.021,.056,.023),t(16768160,u*s*.733,r-.051,d+.011,s*.305,.03,.016),n(sh,u*s*.942,r-.051,d+.01,.014,.031,.017)}function P_(n){let{box:e,shade:t}=n;t(0,0,.292,.657,.85),pr(n,-.274,.18,.076,.051),pr(n,.255,.18,.076,.051),e(Wi,0,.11,0,.246,.065,.762),e(qr,0,.281,-.158,.354,.27,.507),e(ig,0,.307,-.158,.358,.104,.515),e(ig,0,.422,-.159,.351,.016,.51),e(qr,-.065,.433,-.159,.043,.007,.51),e(qr,0,.209,.093,.35,.118,.048),vl(n,.417,.176,.257,.416,.092,.092,qr),e(un,0,.265,-.417,.006,.284,.007),e(un,0,.119,-.392,.36,.048,.055);for(let i of Ls)e(Wi,i*.087,.314,-.417,.124,.099,.006),e(Ip,i*.087,.314,-.422,.111,.085,.005),e(Pp,i*.157,.212,-.417,.025,.088,.013),e(qr,i*.156,.226,-.425,.023,.021,.004),e(wn,i*.18,.214,-.118,.006,.009,.345),e(un,i*.175,.279,.066,.011,.249,.006),e(wn,i*.177,.251,.028,.01,.011,.037),e(un,i*.16,.122,-.009,.02,.028,.31)}function L_(n,e,t){let{box:i,shade:s,rod:r}=n,a=e?.82:.695,o=-a;s(0,0,.344,a*1.44,.81);for(let l of[.165,.381])pr(n,o+l,.218,.092,.075);pr(n,a-.19,.217,.092,.066),i(un,0,.14,0,.262,.079,a*1.93),i(wn,0,.197,0,.431,.027,a*1.91),vl(n,a,.207,.338,.522,a-.379,.039,t),i(t,0,.219,a-.211,.404,.062,.346),i(qr,0,.537,a-.257,.228,.028,.15);for(let l=-2;l<=2;l++)i(wn,0,.553,a-.254+l*.023,.137,.006,.011);i(wn,0,.113,o+.027,.439,.039,.044);for(let l of Ls)i(wn,l*.169,.127,.108,.054,.079,.266),i(fr,l*.198,.111,.108,.016,.013,.285),i(Wi,l*.168,.1,o+.061,.095,.137,.011),i(Pp,l*.161,.119,o+.004,.073,.028,.011),i(sh,l*.2,.119,o+.002,.015,.028,.012),i(un,l*.197,.263,a-.313,.036,.01,.115),i(fr,l*.205,.21,a-.313,.03,.013,.115);if(!e){i(13882052,0,.389,-.2,.44,.358,.95);for(let l=-6;l<=6;l++){let d=-.2+l*.069;i(fr,0,.57,d,.439,.006,.011);for(let h of Ls)i(11252908,h*.22,.396,d,.009,.314,.011)}for(let l of Ls){i(t,l*.226,.284,-.2,.007,.049,.94),i(wn,l*.223,.219,-.2,.01,.017,.953),i(wn,l*.098,.383,-.683,.012,.326,.012),i(un,l*.098,.301,-.69,.085,.009,.007);for(let d of[.251,.513])i(fr,l*.194,d,-.68,.06,.028,.01)}i(un,0,.389,-.678,.007,.356,.01);return}let c=l=>[0,.353,l];r(14080972,c(-.727),c(.318),.177,.177,20);for(let[l,d]of[[-.727,-1],[.318,1]])r(fr,c(l),c(l+d*.043),.177,.144,20),r(13028288,c(l+d*.043),c(l+d*.057),.144,.089,20);for(let l of[-.621,-.277,.079,.249])r(wn,c(l),c(l+.019),.181,.181,20);for(let l of Ls)i(kp,l*.178,.355,-.201,.013,.042,1.044),i(wn,l*.191,.215,-.211,.018,.044,1.093),i(wn,l*.062,.354,-.795,.011,.392,.014);for(let l=0;l<6;l++)i(fr,0,.191+.061*l,-.801,.136,.011,.011);r(kp,[0,.504,-.448],[0,.552,-.448],.075,.075,12),i(wn,0,.542,-.659,.14,.019,.281)}function D_(n,e,t){let{box:i,rod:s,shade:r,light:a}=n,o=e?.274:.169,c=e?-.567:-.393,l=e?.44:.167,d=e?.633:.462,h=e?.224:.16;r(0,(c+l)/2,o*1.66,(l-c)*.78,.89),pr(n,c+o*.72,o,e?.113:.066,o*.4),pr(n,l-o*.71,o,e?.128:.083,o*.4),i(un,0,h*.64,(c+l)/2,1.12*o,h*.82,l-c),i(t,0,h+.026,(c+l)/2,o*1.86,.063,l-c),i(t,0,h+.082,c+o*.55,o*1.82,.087,o*1.09),i(Wi,0,h+.081,c,o*1.18,.064,.009);for(let p=-1;p<=1;p++)i(wn,0,h+.081+p*.016,c-.005,o*1.06,.006,.006);if(e){vl(n,.166,.196,.377,.572,-.19,.043,t),i(un,0,.275,-.016,.402,.056,.341);for(let p=0;p<6;p++)i(wn,0,.354,c+.046+p*.033,.311,.012,.016)}else{for(let p of Ls){for(let m of[-.204,.079])i(un,p*.117,.315,m,.017,.227,.017);i(un,p*.117,.422,-.063,.019,.023,.314)}for(let p=0;p<6;p++)i(wn,0,.432,-.193+.052*p,.246,.014,.026);i(Wi,0,.241,-.099,.147,.041,.127),i(Wi,0,.289,-.161,.153,.117,.032,-.17),s(un,[0,.213,.051],[0,.298,.018],.014),s(Wi,[0,.298,.018],[0,.309,.014],.038)}let f=e?.57:.289;for(let p of Ls)i(un,p*o*.573,(d+.038)/2,l,.026,d-.038,.04),i(fr,p*o*.573,d/2,l+.02,.011,d-.117,.009),i(Wi,p*o*.282,d*.536,l-.013,.013,d*.806,.018),a(16764808,p*o*.513,d-.023,l+.026,.028,.025,.013),e?(i(un,p*.245,.419,.494,.034,.133,.087),i(sh,p*.245,.479,.532,.052,.033,.074)):(i(wn,p*.087,.108,.21,.036,.146,.025),i(wn,p*.087,.047,.302,.036,.019,.196));i(un,0,d-.011,l,o*1.385,.023,.043),i(t,0,e?.485:.13,l+.051,f,.069,.054),i(un,0,e?.459:.103,l+.081,f,.015,.009),a(sh,0,e?.592:.454,e?-.125:-.157,.031,.04,.031)}function mi(n,e,t,i,s=0){let r=Xa(n,t,i,s),a=Math.abs(Math.round(29*t+19*i))%3;if(e==="van")return P_(r);if(e==="truck"||e==="tanker")return L_(r,e==="tanker",[kp,Pp,4290164][a]);if(e==="forklift"||e==="handler")return D_(r,e==="handler",[k_,12999973,15249721][a]);throw new RangeError("Unknown yard vehicle "+e)}var N_=[-1,1];function sg(n,e,t){let i=(u,v,b)=>[e+u,v,t+b],s=(u,v,b,y,..._)=>n.box(u,e+v,b,t+y,..._),r=(u,v,b,y,_=y,M=6)=>n.rod(u,i(...v),i(...b),y,_,M),{face:a,smoothFace:o,bridge:c}=n,l=[[0,1],[-.7,.96],[-.93,.77],[-1,.08],[-1,-.11],[-.86,-.64],[-.5,-.92],[0,-1]];l.push(...l.slice(1,-1).reverse().map(([u,v])=>[-u,v]));let d;for(let[u,v,b,y,_,M]of[[-1.103,.473,.017,.022,16157476],[-.945,.468,.043,.056,16157476],[-.84,.461,.055,.069,1335925],[-.789,.456,.06,.071,15984845],[-.365,.431,.128,.153,15984845],[-.19,.427,.151,.171,15984845,!0],[-.167,.426,.154,.173,15984845],[.018,.418,.161,.18,15984845,!0],[.045,.418,.161,.18,15984845],[.295,.416,.161,.18,15984845,!0],[.316,.415,.161,.181,15984845],[.493,.385,.15,.091,15984845,"front"],[.525,.38,.143,.091,15984845],[.557,.38,.139,.091,1335925],[.801,.381,.116,.086,16157476],[.84,.381,.092,.065,16760387]]){let R=l.map(([k,w])=>i(b*k,v+y*w,u));d&&R.forEach((k,w)=>{let T=(w+1)%R.length,C=Math.min(w,R.length-1-w),N=M&&(C===2||M==="front"&&C<2);(N?a:o)(N?C===0?3561578:2113360:C===3?1335925:C===4?16157476:_,d[w],d[T],R[T],k)}),d=R}r(15984845,[0,.596,.316],[0,.476,.493],.009),r(2700347,[0,.381,.837],[0,.381,.89],.095,.043,12),r(16157476,[0,.381,.882],[0,.381,.958],.061,.012,12);function h(u,v){let b;for(let[y,_,M,R,k,w]of v){let T=[[.5,0],[.445,.62],[.236,1],[-.294,.51],[-.5,.09],[-.5,-.08],[-.3,-.2],[.29,-.39],[.46,-.36]].map(([C,N])=>i(u*y,_+N*k,M+C*R));b&&c(w,b,T),b=T}}for(let u of N_){h(u,[[0,.589,.117,.469,.051],[.19,.589,.117,.469,.051,15984845],[.95,.622,.114,.437,.044,15984845],[1.215,.633,.094,.388,.042,15984845],[1.283,.636,.088,.376,.04,1335925],[1.316,.637,.084,.369,.039,15984845],[1.463,.652,.073,.319,.032,16157476],[1.512,.659,.069,.249,.027,16760387],[1.544,.669,.064,.115,.016,16157476],[1.548,.676,.064,.018,.003,16157476]]),h(u,[[0,.493,-.894,.299,.024],[.322,.503,-.954,.212,.018,15984845],[.372,.505,-.97,.19,.014,1335925],[.479,.509,-1.005,.147,.012,16157476],[.516,.511,-1.014,.073,.009,16157476],[.52,.511,-1.013,.013,.002,16760387]]),r(10133140,[u*.21,.617,-.02],[u*1.21,.655,-.026],.004),r(11253943,[u*.135,.316,.211],[u*.923,.611,.224],.013,.009),r(15984845,[u*.135,.316,.211],[u*.825,.614,-.036],.012,.009),r(15984845,[u*.158,.417,.317],[u*.14,.47,.487],.011),s(11253943,u*.16,.378,.088,.013,.012,.046),s(16157476,u*.56,.649,.17,.074,.01,.08);for(let y=0;y<3;y++)s(2700347,u*(.137-y*.004),.388,.586+y*.039,.009,.053,.017);let v=u*.315,b;for(let[y,_,M,R]of[[-.765,.045,.028,.043],[-.56,.027,.064,.063],[-.01,.031,.083,.076],[.004,.016,.083,.093],[.53,.029,.081,.081],[.692,.058,.064,.066],[.795,.101,.027,.04],[.839,.13,.007,.013]]){let k=[[.75,1],[-.75,1],[-1,.66],[-1,.23],[-.86,-.47],[0,-1],[.86,-.47],[1,.23],[1,.66]].map(([w,T])=>i(v+M*w,_+R*T,y));b&&k.forEach((w,T)=>{let C=(T+1)%k.length;a(T===0?11253943:T===2||T===7?1335925:T===4||T===5?2700347:15984845,b[T],b[C],k[C],w)}),b=k}s(2700347,v,.113,.072,.095,.009,.729);for(let y=0;y<4;y++)s(11253943,v,.119,-.229+y*.18,.064,.004,.012);for(let y of[-.23,.369])r(15984845,[v,.11,y],[u*.106,.301,y*.79],.016),r(11253943,[v,.11,y],[-u*.098,.303,y*.79],.005),s(1335925,v,.122,y,.103,.025,.055);r(11253943,[v,.127,-.203],[v,.142,.303],.007),s(2700347,v,.042,-.781,.019,.142,.092,.17)}for(let u of[-.23,.369])r(11253943,[-.315,.123,u],[.315,.123,u],.013);let f;for(let[u,v,b,y]of[[.475,-1.137,-.62],[.593,-1.149,-.82,15984845],[.643,-1.152,-.852,1335925],[.665,-1.157,-.87,15984845],[.773,-1.146,-.94,16157476],[.796,-1.101,-.974,16760387]]){let _=[i(-.013,u,v),i(-.013,u,b),i(.013,u,b),i(.013,u,v)];f&&c(y,f,_),f=_}a(16760387,...f);for(let u=0;u<3;u++){let v=.22+u*2*Math.PI/3,b=Math.sin(v),y=Math.cos(v),_;for(let[M,R,k,w]of[[.042,0,.01],[.137,.011,.026,2700347],[.209,.014,.021,2700347],[.231,.011,.018,15984845],[.245,.005,.009,16157476]]){let T=(N,S)=>i(b*M+y*S,.381+y*M-b*S,N),C=[T(.87,R-k),T(.87,R+k),T(.879,R+k),T(.879,R-k)];_&&c(w,_,C),_=C}a(16157476,..._)}let p=1.68,m=1.51,x=-3.34,g=[9988164,11699809,10055248,12028513,8874069];s(2700347,p,.061,(x+m)/2,.335,.149,m-x);for(let u=0;u<49;u++)s(g[u%5],p,.139,x+(u+.5)*(m-x)/49,.388,.042,.094);s(11253943,p,.193,x+.349,.395,.043,.823,.12);for(let u=0;u<9;u++)s(2700347,p,.259-u*.011,x+.002+u*.09,.361,.009,.021,.12);for(let u of[x+.12,-1.76,-.81,.916,m-.13])r(2700347,[p+.157,-.12,u],[p+.157,.294,u],.036),r(15984845,[p+.157,.29,u],[p+.157,.314,u],.038);s(2700347,.991,.062,.988,1.01,.127,.327);for(let u=0;u<10;u++)s(g[(u+2)%5],.54+u*.1,.139,.988,.095,.042,.362);s(2700347,.594,.062,.086,.242,.127,1.452);for(let u=0;u<15;u++)s(g[u%5],.594,.139,-.591+u*.096,.281,.042,.092);for(let u of[-.512,.606]){r(11253943,[.559,.16,u],[.559,.199,u],.014),r(11253943,[.559,.2,u-.052],[.559,.2,u+.052],.011);let v=u*.814;r(11253943,[.315,.081,v],[.315,.125,v],.011),r(14072445,[.315,.111,v],[.448,.105,u*.93],.006),r(14072445,[.448,.105,u*.93],[.559,.198,u],.006)}}var Pt=[-1,1];function bl({box:n,face:e,rod:t,shade:i,lamps:s,glow:r},a,o,c,l,d,h,f,p=!1){let m=.24+d,x=m+.21*l,g=o+l/2;i(a,o,c*.84,l*.93,.79),n(h,a,.24+d/2,o,c,d,l),n(3753290,a,.24+.05,o,c+.03,.1,l+.03);let u=Math.atan(.42);for(let v of Pt){let b=a+v*c/2;e(h,[b,m,o-l/2],[b,x,o],[b,m,o+l/2]);for(let M=0;M<12;M++)n(10003618,b,m-d*.48,o-l/2+l*M/12,.023,d*.93,.012);n(f,a,m+l*.105,o+v*l/4,c+.13,.041,l*.55+.05,v*u),p&&(n(9974085,a+c*.225,m+l*.105+.025,o+v*l/4,c*.25,.008,l*.55+.05,v*u),n(15854038,a+c*.175,m+l*.105+.031,o+v*l/4,c*.05,.006,l*.55+.05,v*u));for(let M=0;M<=20;M++){let R=a-c/2+c*M/20,k=p&&M>=12&&M<=17?9974085:f;n(k,R,m+l*.105+.024,o+v*l/4,.017,.018,l*.55+.05,v*u)}t(10003618,[a-c/2-.08,m-.02,o+v*(l/2+.04)],[a+c/2+.08,m-.02,o+v*(l/2+.04)],.024),t(10003618,[b,.24,g],[b,m,g],.024);let y=Math.min(.194,d*.209),_=m-y*.64;n(3753290,a,_,o+v*(l/2+.005),c*.94,y,.022);for(let M=0;M<10;M++){let R=a+c*(M-4.5)*.092,k=o+v*(l/2+.018);p&&(M===2||M===3||M===7)?s.box(12687459,R,_,k,c*.083,y*.72,.01):n(M%3===0?5403003:2377045,R,_,k,c*.083,y*.72,.01)}for(let M of Pt)n(10003618,b+v*.061,m+l*.105,o+M*l/4,.028,.062,l*.55+.06,M*u);n(3753290,b+v*.015,m+l*.052,o,.034,l*.116,l*.249);for(let M=0;M<4;M++)n(10003618,b+v*.036,m+M*l*.029,o,.04,l*.013,l*.232,0,0,-v*.34)}n(10003618,a,x+.034,o,c+.16,.032,.09),n(3753290,a-c*.11,.24+d*.35,g+.015,c*.53,d*.7,.03);for(let v=0;v<10;v++)n(6386809,a-c*.11,.24+d*(.035+v*.067),g+.034,c*.49,d*.058,.02);n(p?9974085:3753290,a+c*.316,.24+d*.316,g+.02,c*.155,d*.63,.04),n(2377045,a+c*.316,.24+d*.45,g+.046,c*.117,d*.19,.012),s.box(16764290,a+c*.316,.24+d*.68,g+.061,.135,.035,.047),n(3753290,a+c*.316,.24+d*.713,g+.052,.164,.026,.088),r(a+c*.316,g+.115,c*.224,.403,.23),t(3753290,[a-c*.34,m,o-l*.24],[a-c*.34,x+.18,o-l*.24],.052),t(10003618,[a-c*.34,x+.16,o-l*.24],[a-c*.34,x+.2,o-l*.24],.078)}function Lp({box:n,rod:e,shade:t,lamps:i,face:s,glow:r,strip:a},o,c,l,d,h){let f=.24+d,p=c+.91,m=l/h,x=7768201,g=4743015,u=9543838;t(o,c,l*.76,1.46,.91),n(x,o,.24+d/2,c-.88,l,d,.06),n(4541257,o,.24+.009,c,l,.018,1.82),n(x,o,f-.165,p-.036,l,.33,.072);for(let v=0;v<=h;v++){let b=v===0?1:v===h?-1:0,y=o-l/2+(v+b*.054)*m,_=m*(b?.108:.216);n(x,y,.24+d*.5,p-.059,_,d,.114);for(let M of Pt)n(u,y+M*_*.25,.24+d*.5,p+.013,.018,d,.028);n(6841953,y,.24+.091,p-.067,_+.012,.182,.189)}for(let v=0;v<=h*12;v++){let b=o-l/2+l*v/(h*12);n(v%4?6649723:g,b,.24+d*.5,c-.914,.024,d,.013)}for(let v of Pt){let b=o+v*l/2;n(x,b-v*.035,.24+d*.5,c,.07,d,1.82),n(6841953,b,.24+.091,c,.05,.182,1.86),s(x,[b,f,c-.91],[b,f+.186,c],[b,f,c+.91]);for(let M=-10;M<=10;M++){let R=.185*(1-Math.abs(M)/11);n(M%4?u:g,b,.24+(d+R)/2,c+M*.085,.024,d+R,.019)}let y=v*Math.atan(.205),_=c+v*.48;n(g,o,f+.088,_,l+.112,.041,.984,y);for(let M=0;M<=h*14;M++){let R=o-l/2+l*M/(h*14);n(M%7?6584705:10003618,R,f+.114,_,.014,.022,.982,y)}for(let M=0;M<h;M++){let R=o-l/2+m*(M+.5);n(3753290,R,f+.129,_,m*.69,.042,.427,y);for(let k=-2;k<=2;k++)n(k===1?7837597:10270393,R+k*m*.131,f+.155,_,m*.115,.018,.391,y)}n(3753290,o,f-.02,c+v*.963,l+.122,.075,.063),e(10003618,[b,.24,p+.04],[b,f,p+.04],.028)}n(10003618,o,f+.208,c,l+.143,.046,.105);for(let v=0;v<h;v++){let b=o-l/2+m*(v+.5),y=d-.358,_=v===1?y*.64:.01;if(n(1846320,b,.24+(y+_)/2,p+.014,m*.79,y-_,.042),v===1){for(let R of Pt){let k=b+R*m*.316;n(3753290,k,.24+.477,c,.05,.954,1.74),a(14194738,k,.24+.02,c,.034,1.655),n(3753290,b+R*.277,.24+.161,p-.349,.044,.322,.275)}n(10845010,b,.24+.321,p-.346,.71,.048,.297),n(12877368,b+.171,.24+.417,p-.326,.224,.148,.186),n(8934707,b+.171,.24+.473,p-.326,.236,.027,.197),i.box(16766623,b,.24+.605,p-.613,.526,.022,.035),r(b,p-.137,.55,.544,.3,.24+.023)}for(let R=0;R<12;R++)n(R%3?6845561:8358539,b,.24+_+(y-_)*(R+.5)/12,p+.044,m*.734,(y-_)/13,.016);n(3753290,b,.24+_+.019,p+.056,m*.739,.04,.021),a(9867910,b,.24+.02,p+.108,m*.77,.212);for(let R of Pt)a(14194738,b+R*m*.357,.24+.022,p+.108,.028,.212);for(let R of Pt){let k=b+R*m*.4;n(g,k,.24+y/2,p+.053,.056,y,.079),n(14194738,k,.24+.125,p+.104,.079,.25,.055)}n(9980214,b,f-.342,p+.042,m*.88,.104,.15),n(3753290,b,f-.157,p+.014,m*.949,.194,.036);for(let R=0;R<6;R++)n(R%3?2377045:6520967,b+m*(R-2.5)*.155,f-.155,p+.036,m*.142,.149,.016);i.box(16765322,b,f-.359,p+.125,.242,.033,.02),r(b,p+.175,m*.545,.435,.292,.24+.024),n(3753290,b,f-.324,p+.135,.28,.032,.083);let M=b-.363*m;e(3753290,[M,f,c-.72],[M,f+.246,c-.72],.067),e(10003618,[M,f+.217,c-.72],[M,f+.301,c-.72],.108,.078,12),n(3753290,b,f+.285,c,m*.548,.136,.161);for(let R of Pt)for(let k=0;k<3;k++)n(u,b,f+.244+k*.04,c+R*.095,m*.54,.015,.057,R*.34);n(g,b,f+.363,c,m*.59,.035,.266),n(u,b,f+.389,c,m*.603,.018,.267)}}function rg({shade:n,box:e,lamps:t,strip:i,glow:s,face:r},a,o,c,l,d){let h=o+l/2,f=d+.23;n(a,o,c*.787,l*.932,.8,.243),e(7371129,a,.23+d/2,o,c,d,l);let p=Math.max(1,Math.round(c/1.51)),m=c/p;for(let x=0;x<p;x++){let g=a-c/2+(x+.5)*m;for(let u of Pt){let v=o+u*l/2;r(9016213,[g-m/2,f,v],[g,f+.158,v],[g+m/2,f,v]),e(x%3?5464426:6516076,g+u*m*.25,f+.078,o,m*.525,.062,l+.147,0,0,-u*.204),e(8426904,g+u*.229,f+.157,o,.133,.037,l*.79,0,0,-u*.204);for(let b=-2;b<=2;b++)e(3753290,g+u*.229,f+.177,o+b*l*.158,.139,.018,.017,0,0,-u*.204)}e(10003618,g,f+.175,o,.057,.029,l+.172),e(3753290,g-m*.5,.829,h+.044,.044,1.192,.064),e(3753290,g,.68,h+.021,m*.744,.912,.048),e(x%4?5463649:2699829,g,.668,h+.055,m*.69,.876,.026),e(4409419,g,1.166,h+.163,m*.989,.082,.371),t.box(15119997,g,1.124,h+.278,.286,.021,.046),i(9801080,g,.236,h+.272,m*.829,.53),s(g,h+.339,m*.55,.514,.241,.24)}}function Dp({box:n,rod:e,shade:t,lamps:i},s,r){t(s,r,1.33,.92,.8,.241);for(let l of Pt)for(let d of Pt)n(3753290,s+l*.56,.367,r+d*.394,.266,.257,.279),e(10376247,[s+l*.56,.475,r+d*.394],[s+l*.273,1.79,r+d*.248],.112,.081,5);n(10376247,s,1.794,r,1.239,.226,.934),e(3753290,[s,1.904,r],[s,2.094,r],.414,.391,16),n(8159351,s,2.281,r-.276,.866,.482,1.128),n(3753290,s,2.233,r-.782,.956,.612,.391);let c=s+.456;n(12236201,c,2.502,r+.235,.373,.495,.517),n(2377045,c,2.56,r+.245,.389,.246,.535),n(10266017,c,2.756,r+.296,.437,.058,.694),n(3753290,c,2.421,r+.251,.411,.044,.581);for(let l of Pt)for(let d of[-.015,.236,.506])n(13026745,c+l*.188,2.562,r+d,.026,.246,.022);n(13026745,c,2.562,r+.514,.018,.246,.019),n(3753290,s,2.068,r-.368,1.318,.071,1.419);for(let l of Pt){let d=s+l*.631,h=l===1?-.096:.29;for(let f=0;f<5;f++)n(12745030,d,2.215,r-1.037+f*(h+1.037)/4,.018,.244,.018);for(let f of[2.23,2.335])n(12745030,d,f,r+(h-1.037)/2,.018,.018,h+1.037);for(let f=0;f<6;f++)n(3753290,s+l*.445,2.291,r-.498+f*.067,.027,.243,.031)}for(let l=-4;l<=4;l++)n(6254956,s+l*.079,2.552,r-.783,.044,.031,.277);for(let l of Pt){let d=s+l*.186;e(12745030,[d,2.37,r-.48],[d,3.632,r-.242],.046),e(10376247,[d,3.632,r-.242],[d,2.21,r+.311],.044),e(2304814,[d,3.632,r-.242],[d,3.917,r+2.81],.012),e(2304814,[d,3.632,r-.242],[d,2.479,r-.912],.016);let h=(f,p)=>[d,2.284+f*.18+p*.123,r+.318+f*.277-p*.077];for(let f of Pt)e(12745030,h(0,f),h(9,f),.033);for(let f=0;f<9;f++){let p=f%2?1:-1;e(10376247,h(f,p),h(f+1,-p),.024,.024,5),l===1&&e(10376247,h(f,p),[s-.186,...h(f,p).slice(1)],.025)}e(2304814,[d,3.903,r+2.812],[s+l*.057,1.56,r+2.812],.01)}n(10376247,s,3.933,r+2.811,.446,.226,.209);for(let l of Pt){let d=s+l*.227,h=s+l*.268;e(3753290,[d,3.921,r+2.811],[h,3.921,r+2.811],.116,.116,16),e(14194738,[h,3.921,r+2.811],[h+l*.017,3.921,r+2.811],.053,.053,12)}i.box(16749637,s,4.083,r+2.811,.073,.085,.079),n(3753290,s,1.558,r+2.812,.194,.207,.146),e(14194738,[s,1.448,r+2.812],[s,1.299,r+2.812],.049,.033)}function F_({box:n,rod:e},t,i,s){for(let a of Pt){for(let o of Pt)e(2699830,[t+.105*a,2.985,i+.147*o],[t+.045*a,s,i+.072*o],.007,.007,5);e(3753290,[t-.052,s,i+a*.063],[t+.052,s,i+a*.063],.058,.058,12),n(14194738,t+a*.063,s-.012,i,.027,.147,.253);for(let o of Pt)e(2304814,[t+a*.074,s,i+o*.065],[t+a*.086,s,i+o*.065],.022)}n(3753290,t,s-.102,i,.142,.048,.166),e(10003618,[t,s-.122,i],[t,s-.179,i],.029);let r=[t,s-.169,i];for(let a=0;a<=12;a++){let o=Math.PI*(.38+a*.146),c=[t,s-.254+.069*Math.sin(o),i+.069*Math.cos(o)];e(3753290,r,c,.023,a>10?.009:.024),r=c}}function ag(n,e){let{box:t,rod:i,shade:s,face:r,lamps:a}=n,o=13855279,c=15967048,l=9977123;for(let h of Pt){let f=h*1.465;s(e,f,.87,.276,.89),t(3753290,e,.415,f,1.198,.133,.194),t(o,e,.496,f,1.127,.088,.21);for(let m of Pt){let x=e+m*.439,g=e+m*.148,u=m*Math.atan(.291/2.313);for(let b of Pt){let y=x+b*.087;i(2304814,[y,.378,f-.113],[y,.378,f+.113],.076,.076,12),i(10003618,[y,.378,f+h*.112],[y,.378,f+h*.124],.038)}let v=(x+g)/2;t(o,v,1.685,f,.125,2.334,.139,0,0,u);for(let b of Pt)t(b===h?c:l,v,1.685,f+b*.079,.166,2.334,.026,0,0,u);t(l,x,.567,f,.222,.095,.219),i(o,[x,.657,f],[e-m*.26,1.876,f],.026,.026,5),i(c,[e+m*.26,1.876,f],[e-m*.148,2.823,f],.023,.023,5),i(o,[e+m*.202,2.344,f],[g,2.84,f-h*.421],.047,.047,6)}t(l,e,1.883,f,.69,.105,.163),t(3753290,e,2.813,f,.646,.089,.307),t(o,e,2.892,f,.501,.119,.336);let p=e+h*.185;t(l,p,2.902,0,.124,.066,3.633),t(o,p,3.176,0,.115,.079,3.633),t(c,p,3.222,0,.138,.025,3.664);for(let m=0;m<16;m++){let x=-1.792+m*.224,g=m%2?3.157:2.921,u=m%2?2.921:3.157;i(o,[p,g,x],[p,u,x+.224],.029,.029,5),m%4===0&&t(l,p,3.04,x,.083,.253,.04)}t(3753290,e+h*.281,2.871,0,.193,.037,3.635);for(let m=-5;m<=5;m++)t(c,e+h*.374,2.983,m*.353,.016,.219,.016);for(let m of[2.987,3.088])t(c,e+h*.374,m,0,.016,.018,3.552);t(o,e,3.035,h*1.794,.511,.339,.054),t(l,e,3.035,h*1.827,.397,.224,.016);for(let m=-1;m<=1;m++){let x=h*1.839,g=e+m*.114;r(16368981,[g-.078,2.947,x],[g-.016,2.947,x],[g+.081,3.122,x],[g+.019,3.122,x])}a.box(16768409,e,2.845,h*1.753,.124,.044,.079)}let d=e+.352;t(o,d,2.557,-1.09,.343,.146,.421),t(2377045,d,2.721,-1.09,.319,.196,.402);for(let h of Pt)for(let f of Pt)t(c,d+h*.156,2.72,-1.09+f*.197,.028,.21,.028);t(15523782,d,2.831,-1.09,.397,.052,.469);for(let h of Pt)t(10003618,e+h*.076,1.715,-1.595,.024,2.61,.024);for(let h=0;h<20;h++)t(10003618,e,.51+h*.13,-1.595,.166,.012,.018);for(let[h,f]of[[.79,1.686],[-.33,2.185]]){t(3753290,e,3.266,h,.562,.092,.481),t(o,e,3.376,h-.098,.419,.149,.205),i(3753290,[e-.182,3.381,h+.118],[e+.182,3.381,h+.118],.084,.084,12);for(let p=-5;p<=5;p++){let m=e+p*.031;i(10003618,[m-.011,3.381,h+.118],[m+.011,3.381,h+.118],.088,.088,12)}for(let p=-2;p<=2;p++)t(l,e+p*.067,3.455,h-.098,.038,.014,.126);for(let p of Pt)t(l,e+p*.203,3.379,h+.118,.046,.19,.183);F_(n,e,h,f)}}function yl({box:n,rod:e,shade:t,lamps:i,strip:s},r,a,o){let c=.48*o+.114;t(r,a,c*.78,.615,.9),n(10395024,r,.285,a,c,.09,.748),n(3753290,r,.355,a,c-.048,.052,.595);for(let l=0;l<o;l++){let d=r+(l-(o-1)/2)*.48;n(5795954,d,.68,a,.465,.61,.55),n(11647668,d,.995,a,.484,.046,.582);for(let h of Pt)n(10990507,d+h*.11,.674,a+.283,.207,.558,.022),n(3753290,d+h*.027,.655,a+.305,.014,.111,.02),n(8688526,d+h*.207,.625,a-.295,.031,.475,.054);for(let h=0;h<7;h++)n(3754829,d-.11,.46+h*.034,a+.295,.158,.017,.009),n(9411993,d-.11,.47+h*.034,a+.305,.172,.016,.04,.27);n(3753290,d+.098,.812,a+.3,.162,.086,.019),i.box(9295267,d+.062,.814,a+.314,.024,.025,.012),n(14194738,d+.124,.814,a+.314,.046,.024,.012),e(6649715,[d,1.017,a],[d,1.041,a],.203,.198,20),e(1846063,[d,1.04,a],[d,1.043,a],.179,.179,20);for(let h=0;h<6;h++){let f=h*Math.PI/3;n(5860203,d+.103*Math.sin(f),1.05,a+.103*Math.cos(f),.062,.011,.131,0,f+.23)}e(10003618,[d,1.041,a],[d,1.069,a],.052,.037,10);for(let h=-4;h<=4;h++){let f=h*.039;n(9083030,d+f,1.076,a,.008,.009,2*Math.sqrt(.184**2-f*f))}for(let h of Pt)n(3753290,d,1.073,a+h*.061,.358,.011,.013);s(12822358,d,.331,a+.333,.431,.025)}for(let l of Pt){let d=r+l*(c/2-.048);e(14194738,[d,.327,a+.328],[d,.601,a+.328],.036,.033),e(3753290,[d,.491,a+.328],[d,.548,a+.328],.037)}}function og({box:n,rod:e,shade:t,lamps:i},s,r){let l=(d,h,f)=>[s+Math.cos(d*Math.PI/8)*h,f,r+Math.sin(d*Math.PI/8)*h];t(s,r,1.367,1.24,.86,.24),e(9210494,[s,.23,r],[s,.31,r],.895,.875,28),e(5861489,[s,.31,r],[s,1.559,r],.095,.095,12);for(let d=0;d<16;d++){let h=l(d,.781,1.848);if(e(5861489,h,l(d+1,.781,1.848),.053,.053,5),e(10003618,h,l(d,.781,2.044),.014,.014,5),e(14194738,l(d,.781,2.044),l(d+1,.781,2.044),.015,.015,5),d%2)continue;let f=l(d,.619,.307),p=l(d,.518,1.849);e(5861489,f,p,.058,.045,6),e(3753290,f,l(d,.619,.396),.097,.097,6),e(10003618,f,l(d+2,.518,1.849),.019,.019,5),e(5861489,p,l(d+2,.619,.307),.017,.017,5),e(5861489,p,h,.043,.043,6)}for(let[d,h,f,p,m]of[[1.405,.466,.119,.661,12174784],[1.871,.836,.661,.661,12174784],[2.707,.036,.704,.704,4356219],[2.743,.206,.704,.094,7704716],[2.949,.069,.094,.094,5861489],[3.018,.029,.142,.123,10003618],[2.293,.161,.664,.664,4356219],[2.48,.036,.664,.664,4356219]])e(m,[s,d,r],[s,d+h,r],f,p,32);for(let d=0;d<16;d++)e(10003618,l(d,.683,2.75),l(d,.111,2.951),.014,.014,5);for(let d of Pt)n(5861489,s+d*.083,1.175,r+.839,.018,1.757,.024);for(let d=0;d<14;d++)n(10003618,s,.367+d*.123,r+.843,.183,.016,.017);i.box(16741170,s,3.084,r,.051,.077,.051)}function Ds({box:n,rod:e,shade:t,lamps:i,glow:s},r,a,o=1){let c=a+o*.38;t(r,a,.181,.177,.74),e(8947320,[r,.235,a],[r,.393,a],.087,.073),e(6781307,[r,.39,a],[r,1.892,a],.031,.02),e(10003618,[r,1.845,a],[r,1.994,c],.018),n(3753290,r,1.994,c,.226,.059,.285,-o*.168),i.box(16768920,r,1.961,c,.189,.023,.244,-o*.168),s(r,c+o*.243,.818,.742,.26,.247)}function lg({face:n,box:e,rod:t,lamps:i,shade:s}){let p=[-1,1],m=[[-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],[-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],[.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],[1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],[2.035,.014,-.285,.218]],x=[[.48,.48,1,6959145],[.54,.72,.85,8467498],[.66,.89,.63,9911857],[.805,.967,.42,11553846],[.884,.989,.31,2503479],[.934,1,.25,5399145],[1.095,1,.12,6386041],[1.242,1,0,2503479],[1.286,1.015,0,10069410]],g=m.map(([C,N,S,A])=>x.map(([P,U,F])=>[C+S*F,P+A*(1-F),N*U])),u=([C,N,S])=>[C,N,-S],v=(C,N,S)=>C.map((A,P)=>A+(N[P]-A)*S);for(let C of p){let N=C===1?g:g.map(P=>P.map(u)),S=(P,U,F,O,H)=>C===1?n(P,U,F,O,H):n(P,F,U,H,O);for(let P=1;P<N.length;P++){let U=N[P-1],F=N[P];for(let z=1;z<x.length;z++){let xe=function(Y,re,Le,j,ie,Z=.002){function ue(Me,Ue){let me=v(v(U[z-1],F[z-1],Me),v(U[z],F[z],Me),Ue);return me[2]+=C*Z,me}S(Y,ue(re,Le),ue(re+j,Le),ue(re+j,Le+ie),ue(re,Le+ie))},$=x[z-1][3];if(S($+P%3*131586,U[z-1],F[z-1],F[z],U[z]),!(z<3||z===5||z===8)&&(xe(4341048,0,0,.018,1),xe(z<5?7484201:4412508,0,0,1,.045),(P+3*z+C)%7===0&&P<11&&(xe(4538172,.13,.1,.72,.78,.005),xe(z<5?12279876:9016466,.15,.14,.68,.7,.008),xe(10858412,.15,.81,.68,.035,.01)),z===7&&P<12)){let Y=.13+P*7%11*.058;xe(8671549,Y,.35,.04,.65,.005),xe(9921611,Y+.05,.71,.028,.29,.005),xe(2503479,.29,.67,.31,.18,.009)}}let O=U.at(-1),H=F.at(-1);t(2503479,O,H,.022,.022,6),(P%2||P>8)&&t(10858412,O,[O[0],O[1]+.139,O[2]],.009,.009,5);for(let z of[.075,.14])t(z>.1?14211530:10858412,[O[0],O[1]+z,O[2]],[H[0],H[1]+z,H[2]],.007,.007,5);C===1&&(n(6911607,u(O),O,H,u(H)),n(2503479,U[0],u(U[0]),u(F[0]),F[0]))}let A=C===1?N.at(-1):N[0];for(let P=1;P<A.length;P++)n(x[P-1][3],A[P-1],u(A[P-1]),u(A[P]),A[P])}e(14211530,.32,1.475,0,1.22,.38,.802),e(5399145,.32,1.325,0,1.24,.078,.817),e(2503479,.39,1.665,0,1.24,.048,.974),e(14211530,.39,1.7,0,1.25,.041,.982);function b(C,N,S,A){return[[N,C,-S+.119],[N,C,S-.119],[N-.119,C,S],[A+.071,C,S],[A,C,S-.071],[A,C,-S+.071],[A+.071,C,-S],[N-.119,C,-S]]}let y=b(1.718,.884,.361,-.026),_=b(1.803,.884,.361,-.026),M=b(1.974,.956,.397,-.048),R=b(1.974,1.017,.449,-.094),k=b(2.014,1.017,.449,-.094),w=b(2.029,1.008,.44,-.085),T=[4,1,5,1,4,1,5,1];for(let C=0;C<8;C++){let N=(C+1)%8;for(let[A,P,U]of[[y,_,14211530],[M,R,2503479],[R,k,14211530],[k,w,10858412]])n(U,A[C],P[C],P[N],A[N]);n(7832705,[.45,2.029,0],w[N],w[C]),t(14211530,w[C],w[N],.011,.011,5);let S=(A,P)=>v(v(_[C],_[N],A),v(M[C],M[N],A),P);for(let A=0;A<T[C];A++){let P=(U,F)=>S((A+U)/T[C],F);if(n([2638672,3166300,2178377][(C+A)%3],P(0,0),P(0,1),P(1,1),P(1,0)),t(14211530,P(0,0),P(0,1),.011,.011,5),t(2503479,P(.083,0),P(.083,1),.005,.005,4),C===0){let U=(F,O)=>{let H=P(F,O);return H[0]+=.006,H};t(2503479,U(.3,.98),U(.62,.42),.005,.005,4),t(2503479,U(.43,.12),U(.78,.7),.006,.006,4)}}t(5399145,_[C],_[N],.012,.012,5),t(2503479,M[C],M[N],.014,.014,5)}e(5266521,.171,2.033,0,.425,.006,.176);for(let C=0;C<6;C++)e(9145726,.012+C*.048,2.038,0,.012,.005,.16);e(2503479,.654,2.046,0,.308,.036,.256),e(11646377,.654,2.07,0,.294,.021,.239);for(let C of p){e(5399145,.654+C*.112,2.087,.114,.047,.016,.033),e(10858412,.654+C*.038,2.095,-.065,.013,.032,.016);let N=C>0?.106:.236,S=C*.35;t(5399145,[N,2.029,S],[N,2.066,S],.034,.027),t(14211530,[N,2.066,S],[N-.025,2.323+C*.058,S],.009,.003,5),t(2503479,[N,2.04,S],[.364,2.04,C*.154],.007,.007,5),t(10858412,[.364,2.04,C*.154],[.364,2.235,0],.01,.01,5);let A=C>0?.58:.73;t(2503479,[A,2.027,C*.266],[A,2.09,C*.266],.052,.049,10),t(14211530,[A,2.086,C*.266],[A,2.11,C*.266],.073,.048,10);for(let P of[.1,.53,.886])t(10858412,[P,1.72,C*.479],[P,1.854,C*.479],.008,.008,5);t(10858412,[.1,1.854,C*.479],[.886,1.854,C*.479],.009,.009,5),e(5399145,.326,2.05,C*.302,.131,.04,.112);for(let P=-2;P<=2;P++)e(10858412,.326+P*.023,2.077,C*.302,.013,.016,.105);e(5399145,-.094,1.478,C*.407,.186,.292,.019),e(10858412,-.094,1.477,C*.42,.152,.26,.014),e(2111301,-.094,1.532,C*.43,.101,.089,.01),e(15181109,-.04,1.444,C*.438,.044,.012,.019),i.box(16763526,-.092,1.613,C*.438,.083,.025,.038);for(let P of[.21,.43,.65])t(10858412,[P,1.51,C*.4],[P,1.51,C*.42],.07,.07,10),t(2111301,[P,1.51,C*.418],[P,1.51,C*.43],.052,.052,10);e(15181109,-.414,1.599,C*.257,.21,.62,.205);for(let P=0;P<5;P++)e(5399145,-.414,1.695+P*.035,C*.363,.168,.017,.012);t(2503479,[-.414,1.903,C*.257],[-.443,2.042,C*.257],.079,.072,10);for(let P of[-1.64,-.83,.74,1.38]){let U=P>1?1.366:1.29,F=C*(P>1?.324:.462);e(5399145,P,U,F,.198,.032,.125);for(let O of[-.054,.054])t(2503479,[P+O,U,F],[P+O,U+.088,F],.031),t(5399145,[P+O,U+.083,F],[P+O,U+.101,F],.044)}}t(10858412,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);for(let C of p)t(10858412,[-.137,1.721,C*.081],[-.092,2.06,C*.081],.01,.01,5);for(let C=0;C<5;C++){let N=-.129+C*.009,S=1.78+C*.064;t(5399145,[N,S,-.081],[N,S,.081],.008,.008,5)}e(2503479,1.34,1.367,0,.38,.082,.367,0,0,.133);for(let C of p){let N=C*.103;t(5399145,[1.336,1.38,N],[1.336,1.444,N],.088,.088,10);for(let S=0;S<4;S++){let A=1.444+S*.018;t(9929829,[1.336,A,N],[1.336,A+.015,N],.071,.071,10)}t(15181109,[1.336,1.513,N],[1.336,1.531,N],.087,.087,12),t(5399145,[1.336,1.531,N],[1.336,1.549,N],.033)}e(2503479,-1.467,1.307,0,.625,.06,.686),e(10858412,-1.467,1.349,0,.596,.04,.647);for(let C=-3;C<=3;C++)e(5399145,-1.467+C*.073,1.375,0,.027,.022,.598);for(let C of p)e(5399145,-.891,1.373,C*.211,.27,.167,.048),t(15181109,[-.891,1.462,C*.144],[-.891,1.462,C*.185],.161,.161,16);t(2503479,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);for(let C=-4;C<=4;C++)t(7695189,[-.891,1.462,C*.03-.01],[-.891,1.462,C*.03+.01],.121,.121,12);t(10858412,[.364,2.029,0],[.364,2.318,0],.024,.016),t(5399145,[.364,2.029,0],[.364,2.087,0],.05,.039),t(14211530,[.364,2.318,-.178],[.364,2.318,.178],.023),i.box(16755781,.364,2.367,0,.044,.061,.044);for(let C of p){let N=C>0?-1.54:-1.18,S=C*.93,A=.65;s(N+.975,S,1.36,.272,.48),e(5399145,N+.975,.752,S,2.03,.048,.289),e(15181109,N+.975,.794,S+C*.144,2.03,.062,.017);for(let P=0;P<4;P++){let U=N+A*P;for(let O of p){let H=S+O*.132;e(2503479,U,.264,H,.099,.048,.093),t(10858412,[U,.265,H],[U,O===C?1.131:.804,H],.015,.015,6)}let F=S+C*.132;if(P<3)for(let O of[.298,.727])t(10858412,[U,O,F],[U+A,1.025-O,F],.01,.01,5)}for(let P of[.96,1.113])t(15181109,[N,P,S+C*.132],[N+1.95,P,S+C*.132],.013,.013,6);for(let P of[-.078,.078])t(10858412,[N-.24,.25,S+P],[N,.82,S+P],.013);for(let P=1;P<=5;P++)t(10858412,[N-.24+P*.04,.25+P*.095,S-.078],[N-.24+P*.04,.25+P*.095,S+.078],.011);e(12210478,N+.35,.862,S,.23,.17,.162),e(2503479,N+.35,.914,S,.234,.018,.168)}}var oh=2*Math.PI,hs=[-1,1],ur=6648140,ki=4871737,U_=5793087,O_=3884333,B_=11774600,z_=11050096,jn=3160896,Ya=6648694,_l=10003618,wl=3753290,cg=12104609,rh=9407357,H_=15198434,V_=14080726,G_=1054492,lh=n=>new G(...n),ch=n=>(n=Math.min(1,Math.max(0,n)),n*n*(3-2*n));function Np(n,e,t,[i,s,r]){let a=Math.cos(t),o=Math.sin(t);return[n+a*i+o*r,.24+s,e+a*r-o*i]}function ah(n,e,t,i=[e-.32,e-.6,-e+.58,-e+.3]){let{box:s,shade:r}=n,a=-e;r(0,0,.39,e*1.5,.84);for(let o of i)pr(n,o,.232,.1,.072);s(jn,0,.15,0,.27,.085,e*1.95),s(t,0,.218,-.12,.462,.03,e*1.62),vl(n,e,.224,.35,.535,e-.34,.05,t),s(t,0,.226,e-.2,.44,.07,.36),s(ki,0,.36,e-.5,.43,.25,.2);for(let o=-2;o<=2;o++)s(jn,0,.488,e-.5+o*.032,.3,.008,.012);for(let o of hs)for(let c of[e-.46,a+.44])s(ki,o*.212,.238,c,.058,.014,.52);return a}function Fp({box:n,rod:e},t){for(let i of t)for(let s of hs)e(Ya,[s*.252,.02,i],[s*.252,.215,i],.016),n(jn,s*.252,.012,i,.078,.02,.078)}function $_(n,e){let t=n(),i=.069,s=1.08,r=.262,a=[-(.035+i),-(.043+3*i)];for(let o of a)for(let c of hs){let l=c*(i+.004);t.rod(U_,[l,.02-r,o],[l,s-r,o],i,i,12);for(let d of[.13,.52,.92])t.rod(O_,[l,d-r,o],[l,d-r+.03,o],i+.007,i+.007,12);t.rod(B_,[l,s-r,o],[l,s-r+.008,o],i*.86,i*.86,12)}return t.box(ki,0,s*.42-r+.08,-.02,.29,s*.8,.026),t.box(jn,0,.012-r,(a[0]+a[1])/2,.31,.022,.31),t.mesh("Launch canisters",e)}function W_(n,e){let t=n(),i=.46,s=.51,r=.38,a=Math.sin(r),o=Math.cos(r),c=[.31,.17],l=(d,h,f)=>[d,c[0]+h*o+f*a,c[1]-h*a+f*o];t.box(ur,0,.15,0,.44,.3,.42),t.box(ki,0,.306,0,.38,.012,.36),t.box(ki,...l(0,s/2,0),i,s,.05,-r);for(let d=0;d<5;d++)for(let h=0;h<5;h++)t.box((d+h)%2?9477244:8161386,...l((d-2)*.086,.045+h*.105,.028),.08,.098,.008,-r);t.box(9477244,...l(0,s+.03,.005),i*.82,.04,.03,-r);for(let d of hs)t.rod(jn,[d*.15,.3,-.17],l(d*.15,s*.78,-.03),.011);return t.rod(jn,[0,.32,.2],[0,.36,.37],.009),t.box(ki,0,.365,.385,.07,.05,.05),t.mesh("Engagement radar",e)}function q_(n,e){let t=n();t.rod(Ya,[0,0,0],[0,.3,0],.03,.024),t.box(jn,0,.31,0,.12,.05,.1),t.box(ki,0,.5,.03,.92,.34,.022,-.17);for(let i=0;i<7;i++)t.box(9148280,0,.37+i*.043,.052-i*.0074,.9,.012,.012,-.17);for(let i of hs)t.box(jn,i*.455,.5,.03,.014,.36,.04,-.17);return t.rod(jn,[0,.33,-.02],[0,.6,-.06],.012),t.mesh("Acquisition radar",e)}function X_({box:n,shade:e,rand:t},i,s,r,a){let o=Math.hypot(r-i,a-s),c=Math.max(1,Math.round(o/.19));e((i+r)/2,(s+a)/2,Math.abs(r-i)/2+.2,Math.abs(a-s)/2+.2,.6);for(let l=0;l<c;l++){let d=(l+.5)/c,h=i+(r-i)*d,f=s+(a-s)*d,p=.19+.03*t();n(new tt(z_).multiplyScalar(.9+.18*t()),h,.24+p/2,f,.175,p,.175),n(_l,h,.24+p-.004,f,.182,.008,.182)}}function hg(n){let{box:e,rod:t,shade:i,strip:s,group:r,batch:a,finish:o,surface:c}=n,l=Math.PI,d=[[-1.6,.95],[1.6,.95],[-2.3,-1.25],[2.3,-1.25]],h=$_(a,o),f=[];for(let[A,P]of d){let U=Xa(n,A,P,l),F=ah(U,.845,ur);for(let z of hs)U.box(ki,z*.1,.262,-.05,.04,.06,1.02),U.box(ki,z*.2,.165,-.02,.06,.09,.42),U.box(jn,z*.17,.262,F+.13,.05,.085,.07);Fp(U,[F+.1,.12]);let O=h.clone();O.position.set(...Np(A,P,l,[0,.262,F+.13])),O.rotation.order="YXZ",O.rotation.y=l,f.push(O),r.add(O);let H=Math.sign(A)*.5;X_(n,A+H,P-.8,A+H,P+.95)}let p=Math.PI/2,m=0,x=-.75,g=Xa(n,m,x,p),u=ah(g,.845,ur);g.box(ur,0,.362,.02,.44,.258,.62),g.box(ki,0,.497,.02,.36,.012,.5);for(let A of hs)g.box(jn,A*.222,.36,.02,.006,.19,.2);g.rod(jn,[0,.232,u+.33],[0,.262,u+.33],.205,.205,16),Fp(g,[u+.08,.36]);let v=W_(a,o);v.position.set(...Np(m,x,p,[0,.262,u+.33])),r.add(v);let b=-Math.PI/2,y=.1,_=1.1,M=Xa(n,y,_,b),R=ah(M,.72,ur,[.4,-.2,-.42]);M.box(ur,0,.33,-.02,.44,.2,.5),M.rod(jn,[0,.232,R+.24],[0,.3,R+.24],.12,.1,12),Fp(M,[R+.08,.2]);let k=q_(a,o);k.position.set(...Np(y,_,b,[0,.3,R+.24])),r.add(k);let w=Xa(n,.45,-2.3,p),T=ah(w,.72,ur,[.4,-.2,-.42]);w.box(ur,0,.4,-.2,.45,.34,.86),w.box(ki,0,.576,-.2,.4,.012,.78),w.box(jn,.228,.37,-.38,.006,.24,.14);for(let A of[-.16,.16])w.rod(_l,[A,.57,T+.12],[A,1.02,T+.12],.006,.003,5);i(-1.35,-2.3,.42,.3,.8),e(ki,-1.35,.24+.2,-2.3,.62,.26,.36),e(jn,-1.35,.24+.34,-2.3,.5,.02,.28),t(Ya,[-1.6,.24+.33,-2.3],[-1.6,.24+.47,-2.3],.022);for(let A of hs)t(2106664,[-1.35,.24+.07,-2.3+A*.2],[-1.35,.24+.07,-2.3+A*.16],.07,.07,10);let C=1909542;s(C,-.45,.24+.006,-2.3,1.5,.02,c.marking),s(C,.2,.24+.006,-1.5,.02,1.2,c.marking),s(C,0,.24+.006,-.2,4.4,.02,c.marking);for(let[A,P]of d)s(C,A,.24+.006,(P-.2)/2,.02,Math.abs(P+.2)+.02,c.marking);Ds(n,-3.05,-2.9,1),Ds(n,3.05,-2.9,1),n.pennant(2.78,1.93,1.12,.5);let N=150,S=A=>{let P=(A%N+N)%N/N;return(P<.55?0:P<.65?ch((P-.55)/.1):P<.85?1:P<.95?1-ch((P-.85)/.1):0)*Math.PI/2};return r.userData.animate=A=>{f[0].rotation.x=S(A),f[3].rotation.x=S(A+N/2),v.rotation.y=p+.2+.8*Math.sin(A*.21),k.rotation.y=b+A*.63},new pn(lh([-2.86,.24,-2.62]),lh([2.86,1.42,2.12]))}function Y_(n,e,t,i,s,r){let a=[];for(let c=0;c<=t;c++){let l=Math.PI/2*c/t,d=[];for(let h=0;h<i;h++){let f=oh*h/i;d.push([e*Math.cos(l)*Math.sin(f),e*Math.sin(l),e*Math.cos(l)*Math.cos(f)])}a.push(d)}let o=[0,e,0];for(let c=0;c<t;c++)for(let l=0;l<i;l++){let d=(l+1)%i,h=oh*(l+.5)/i,f=Math.min(h,oh-h);if(Math.PI/2*(c+.5)/t>r&&(f<s/2||c===t-1&&f>Math.PI-s))continue;let m=l%2?H_:V_;c===t-1?n.smoothFace(m,a[c][l],a[c][d],o):n.smoothFace(m,a[c][l],a[c][d],a[c+1][d],a[c+1][l])}}function dg({batch:n,finish:e,group:t,rod:i},[s,r,a],o,c){let d=oh*3/28;i(G_,[s,r-.01,a],[s,r+o*.8,a],o*.9,o*.42,16);let h=new wt;h.position.set(s,r,a);let f=n();Y_(f,o,6,28,d,.2);for(let g of hs){f.box(Ya,g*o*.34,o*.3,0,o*.07,o*.6,o*.3);let u=d/2;f.box(_l,g*o*Math.sin(u),o*.62,o*.7,o*.035,o*.75,o*.035,-.72)}h.add(f.mesh("Dome",e));let p=n();p.rod(13883090,[0,0,-o*.3],[0,0,o*1.04],o*.21,o*.21,14),p.rod(9344658,[0,0,o*1.04],[0,0,o*1.07],o*.23,o*.23,14),p.rod(1451052,[0,0,o*1.07],[0,0,o*1.075],o*.18,o*.18,14),p.box(Ya,0,0,0,o*.62,o*.2,o*.2);let m=p.mesh("Beam director",e);h.add(m);let x=null;if(c){let g=n();g.rod(16767392,[0,0,o*1.08],[0,0,13],.007,.005,6),g.rod(11883036,[0,0,o*1.08],[0,0,13],.024,.016,8),x=g.mesh("Laser beam",new Xn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:ss,toneMapped:!1})),x.frustumCulled=!1,m.add(x)}return t.add(h),{mount:h,scope:m,light:x}}function fg(n){let{box:e,rod:t,shade:i,strip:s,lamps:r,glow:a,surface:o}=n,c=-.6,l=-.9,d=2.6,h=1.3,f=.62,p=.24+f,m=l+h/2;i(c,l,d*.6,h*.82,.82),e(cg,c,.24+f/2,l,d,f,h),e(rh,c,p+.022,l,d+.05,.044,h+.05),e(7172458,c,p+.047,l,d-.12,.008,h-.12),e(wl,c,.24+.04,l,d+.02,.08,h+.02),e(9974085,c-d*.36,.24+.22,m+.012,.2,.4,.024),r.box(16764290,c-d*.36,.24+.47,m+.03,.16,.03,.04),a(c-d*.36,m+.14,.3,.36,.22);for(let y=0;y<5;y++){let _=c-d*.2+y*.31;e(wl,_,.24+.36,m+.008,.2,.17,.016),y%2?r.box(12687459,_,.24+.36,m+.018,.17,.14,.008):e(2377045,_,.24+.36,m+.018,.17,.14,.008)}for(let y=0;y<2;y++){let _=c-.95+y*.42;e(8227464,_,p+.11,l-.25,.3,.13,.26),t(1846063,[_,p+.175,l-.25],[_,p+.18,l-.25],.09,.09,12)}for(let y=0;y<7;y++)e(_l,c-d/2-.012,.24+.07+y*.085,l+.3,.02,.012,.13);for(let y of hs)e(wl,c-d/2-.014,.24+f/2,l+.3+y*.07,.012,f,.012);let x=[c+.72,p+.24,l],g=.46;t(rh,[x[0],p+.04,l],[x[0],x[1],l],g+.025,g+.025,28),t(7828843,[x[0],x[1]-.02,l],[x[0],x[1],l],g+.04,g+.04,28);let u=dg(n,x,g,!0),v=[1.95,.24+.52,.55];i(v[0],v[2],.5,.5,.8),e(cg,v[0],.24+.24,v[2],.5,.48,.5),e(rh,v[0],.24+.5,v[2],.56,.04,.56);for(let y=0;y<5;y++)e(_l,v[0]+.26,.24+.06+y*.085,v[2],.012,.012,.12);t(rh,[v[0],.24+.5,v[2]],[v[0],v[1],v[2]],.245,.245,20);let b=dg(n,v,.23,!1);yl(n,-.95,-2.5,3);for(let y of[-1.4,-.5])t(8227464,[y,.24+.06,-2.2],[y,.24+.06,l-h/2],.03,.03,8),t(8227464,[y,.24+.06,l-h/2+.01],[y,.24+.3,l-h/2+.01],.03,.03,8);i(1.75,-2.4,.8,.36,.84),e(6122322,1.75,.24+.2,-2.4,1.1,.4,.42);for(let y=-6;y<=6;y++)e(5069381,1.75+y*.08,.24+.2,-2.188,.012,.36,.008);e(wl,1.75,.24+.41,-2.4,1.02,.02,.36),t(Ya,[2.1,.24+.4,-2.4],[2.1,.24+.6,-2.4],.03,.026),i(1.75,-1.6,.62,.24,.8),t(13225410,[1.3,.24+.2,-1.6],[2.2,.24+.2,-1.6],.13,.13,16);for(let y of[1.45,2.05])e(wl,y,.24+.06,-1.6,.06,.12,.24);s(1909542,1.75,.24+.006,-2,.02,.5,o.marking),s(1909542,.95,.24+.006,-1.75,1.6,.02,o.marking);for(let y=0;y<9;y++)s(14004810,c-.96+y*.24,.24+.006,.15,.1,.5,o.marking);for(let y of[-.12,.42])s(14004810,c,.24+.006,y,2.06,.03,o.marking);return mi(n,"van",-2.5,.75),Ds(n,2.75,-2.9,1),Ds(n,-2.9,-2.9,1),n.pennant(2.62,1.9,1.1,.5),n.group.userData.animate=(y,_)=>{let M=.35+1.05*Math.sin(y*.045)+.25*Math.sin(y*.017),R=1+.3*Math.sin(y*.071+.6);for(let{mount:T,scope:C}of[u,b])T.rotation.y=M,C.rotation.x=-R;let k=(y%200+200)%200,w=ch((k-20)/5)*(1-ch((k-110)/5));u.light.material.opacity=w*(.32+.68*_),u.light.visible=w>.01},new pn(lh([-2.72,.24,-2.86]),lh([2.72,1.58,1.2]))}var Ns=2*Math.PI,$t=3753290,dh=2304814,fs=10003618,j_=14867390,mg=9858374,Za=14194738,gg=10044978,Up=9974085,xg=15854038,Jt=[-1,1],Pi=n=>new G(...n),Zt={slab:1,grass:2,road:3,lane:4,marking:5,concrete:6};function pg(){let n=new In({vertexColors:!0,side:an,roughness:.74});return n.onBeforeCompile=e=>{let t=`varying vec3 shoreUV;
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
        if(kind==${Zt.grass}) {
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
        } else if(kind==${Zt.road} || kind==${Zt.lane}) {
          // Paired wheel paths follow the two coastal lanes or the single
          // drive to the quay. Abrasion fades along each stretch of road.
          bool mainRoad=kind==${Zt.road};
          float across=mainRoad ? abs(uvShore.y+4.85)-.293 : abs(uvShore.x)-2.945;
          float gap=abs(abs(across+.032*broad+.013*mid)-.133);
          float tracks=1.-smoothstep(.011,.082,gap+.015*stone);
          float shoulder=smoothstep(.231,.317,abs(across)+.018*stone);
          wear+=.11*broad+.19*shoulder-(.21+.32*field)*tracks;
          wet+=.08*tracks;
        } else if(kind==${Zt.marking}) {
          float bare=smoothstep(.08,.38,.38*mid+.59*stone+.36*grit+.21*patches);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.093,.087),.13+.77*bare);
        } else if(kind==${Zt.slab}) {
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
    `)},n}function ja(){let n=[],e=[],t=[],i=[],s=new tt,r=new Map;function a(p,m,x,g,u){let v=n.length/3;s.set(p);for(let b of u?[m,x,g,u]:[m,x,g])n.push(...b),e.push(s.r,s.g,s.b);t.push(v,v+1,v+2),u&&t.push(v,v+2,v+3)}function o(p,...m){let x=n.length/3;a(p,...m),m.forEach((g,u)=>{r.has(g)||r.set(g,[]),r.get(g).push(x+u)})}function c(p,m,x){m.forEach((g,u)=>{let v=(u+1)%m.length;a(p,g,m[v],x[v],x[u])})}function l(p,m,x,g,u,v,b,y=0,_=0,M=0){let R=y||_||M?new li(y,_,M,"YXZ"):null;function k(C,N,S){let A=new G(C*u/2,N*v/2,S*b/2);return R&&A.applyEuler(R),[m+A.x,x+A.y,g+A.z]}let[w,T]=Jt.map(C=>[k(-1,C,-1),k(-1,C,1),k(1,C,1),k(1,C,-1)]);c(p,w,T),a(p,...w.reverse()),a(p,...T)}function d(p,m,x,g,u=g,v=8){let b=Pi(x).sub(Pi(m)).normalize(),y=Pi(Math.abs(b.y)>.9?[1,0,0]:[0,1,0]).cross(b).normalize(),_=b.clone().cross(y),M=[],R=[];for(let k=0;k<v;k++){let w=k*Ns/v,T=y.clone().multiplyScalar(Math.cos(w)).addScaledVector(_,Math.sin(w));M.push(Pi(m).addScaledVector(T,g).toArray()),R.push(Pi(x).addScaledVector(T,u).toArray())}c(p,M,R);for(let k=2;k<v;k++)a(p,M[0],M[k],M[k-1]),a(p,R[0],R[k-1],R[k])}function h(p,m){let x=new _t;if(x.setAttribute("position",new at(n,3)),x.setAttribute("color",new at(e,3)),i.length){let y=new Uint8Array(n.length/3);for(let[_,M]of i)y.fill(M,_,_+4);x.setAttribute("shoreKind",new fn(y,1))}x.setIndex(t),x.computeVertexNormals();let g=x.attributes.normal,u=new G,v=new G;for(let y of r.values()){u.set(0,0,0);for(let _ of y)u.add(v.fromBufferAttribute(g,_));u.normalize();for(let _ of y)g.setXYZ(_,u.x,u.y,u.z)}let b=new ht(x,m);return b.name=p,b.castShadow=b.receiveShadow=!m.isMeshBasicMaterial,b}function f(p,m,x,g,u,v,b=0){b&&i.push([n.length/3,b]),a(p,[m-u/2,x,g-v/2],[m-u/2,x,g+v/2],[m+u/2,x,g+v/2],[m+u/2,x,g-v/2])}return{face:a,smoothFace:o,bridge:c,box:l,rod:d,mesh:h,strip:f}}function ug(n=!1){let e=[],t=[],i=[],s=n?[1,.61,.28]:[.008,.015,.021];function r(o,c,l,d,h=.5,f=.24+.004){let p=e.length/3;e.push(o,f,c),t.push(...s,h);for(let m=0;m<20;m++)e.push(o+l*Math.cos(Ns*m/20),f,c+d*Math.sin(Ns*m/20)),t.push(...s,0),i.push(p,p+1+(m+1)%20,p+1+m)}function a(){let o=new _t;o.setAttribute("position",new at(e,3)),o.setAttribute("color",new at(t,4)),o.setIndex(i);let c=new ht(o,new Xn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:n?ss:Ts}));return c.name=n?"Apron light":"Contact shadows",n&&(c.renderOrder=1),c}return{shade:r,mesh:a}}function fh({group:n,rod:e,shade:t},i,s,r,a){let o=.24+r;t(i,s,.143,.143),e($t,[i,.24,s],[i,.24+.085,s],.075,.042),e(fs,[i,.24+.07,s],[i,o,s],.019,.011),e(Za,[i,o,s],[i,o+.033,s],.022,.017);let c=ja();for(let h=0;h<14;h++){let f=h/14,p=(h+1)/14;c.face(h===3||h===4?xg:Up,[f,0,0],[p,0,0],[p,1,0],[f,1,0])}let l=c.mesh("Relief pennant",new In({side:an,vertexColors:!0,roughness:1}));l.position.set(i,o-.024,s),l.scale.setScalar(a);let d=l.geometry;d.setAttribute("pattern",d.attributes.position.clone()),d.attributes.position.setUsage(hl),d.boundingSphere=new Ti(Pi([.5,-.25,.15]),.73),n.add(l)}function Z_(n,e){let{position:t,pattern:i}=n.attributes;for(let s=0;s<t.count;s++){let r=i.getX(s),a=i.getY(s),o=r*9-e*4+.55*a;t.setXYZ(s,.91*r,-a*(.52-.21*r)-.08*r+.045*r*Math.cos(o),r*(.27+.12*Math.sin(o)+.06*Math.sin(o*1.8)))}t.needsUpdate=!0,n.computeVertexNormals()}function hh({box:n,shade:e},t,i){e(t,i,.42,.35,.69);for(let s of Jt)n(mg,t+s*.136,.24+.029,i,.056,.055,.37);for(let s=0;s<5;s++)n(12292457,t,.24+.064,i+(s-2)*.077,.461,.021,.067);for(let s of Jt)for(let r of Jt)for(let a=0;a<2;a++)n(a?xg:13089171,t+s*.109,.24+.132+a*.119,i+r*.087,.211,.115,.169);for(let s of Jt)n(Up,t+s*.123,.24+.192,i,.035,.249,.352);n(Za,t,.24+.317,i,.105,.005,.062)}function J_(n){let{box:e,rod:t,face:i,shade:s,rand:r,strip:a}=n,o=[7880242,5465701,4413796,9327419,7764338,2969933,10525058];function c(d,h,f){s(d,h,1.12,.451,.8,.241);for(let p=0;p<f;p++){let m=.443+p*.409,x=o[Math.floor(r()*o.length)],g=new tt(x).multiplyScalar(.61);e(x,d,m,h,1.777,.397,.37);for(let u=-7;u<=7;u++){let v=d+u*.111;p===f-1&&a(g,v,m+.202,h,.023,.325);for(let b of Jt){let y=h+b*.188;i(g,[v,m-.177,y],[v+.025,m-.177,y],[v+.025,m+.177,y],[v,m+.177,y])}}for(let u of Jt){let v=d+u*.889;e(g,v,m,h,.013,.41,.391);for(let b of Jt)e(fs,v+u*.013,m,h+b*.054,.012,.343,.012);e(g,d,m+.194,h+u*.191,1.788,.021,.014)}e(12629659,d+.642,m+.082,h+.193,.157,.083,.007)}}function l(d,h,f,p){for(let m=0;m<f;m++)for(let x=0;x<p;x++)c(d+m*1.882,h-x*.457,1+Math.floor(r()*3))}for(let[d,h,f]of[[-13.8,-4.89,1.67],[6.18,17.64,3.46]]){let p=h-d,m=(d+h)/2;e(5593429,m,-.131,(f-4)/2,p,.714,f+4),a(8421238,m,.234,(f-4)/2,p,f+4,Zt.concrete);for(let x of Jt){let g=m+x*(p/2-.109);e(10065803,g,.238,(f-4)/2,.218,.109,f+4);for(let u=f-.4;u>-4;u-=.868)e(dh,g+x*.126,.111,u,.099,.372,.171),e($t,g,.302,u,.172,.078,.159);a(11971205,g-x*.513,.239,(f-4)/2,.032,f+3.88,Zt.marking)}for(let x=0;x<p-.2;x+=.68){let g=d+x+.305;e(10525580,g,.216,f,.671,.096,.225),e(dh,g,.097,f+.129,.17,.314,.096),x%2<.68&&t($t,[g,.26,f],[g,.398,f],.052,.091)}for(let x=0;x<4;x++){let g=d+1.04+x*1.881;a(10786162,g,.238,-1.46,.024,4.41,Zt.marking),s(g,-3.64,.294,.28,.68,.241)}}l(-11.83,-.074,3,3),l(-11.83,-2.023,3,3),l(8.25,1.598,4,4),l(8.25,-1.931,4,3);for(let[d,h,f,p,m]of[[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],[11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]])rg(n,d,h,f,p,m);a(5264467,0,.233,-11.04,37,1.381,Zt.concrete);for(let d=-17;d<=17;d++)a(13023634,d,.236,-11.04,.472,.024,Zt.marking);for(let d=0;d<3;d++)for(let h=0;h<2;h++){let f=2.774+d*1.353,p=-7.115-h*1.499,m=h?3.276:2.799;s(f,p,1.12,.941,.79,.239),t(6974308,[f,.23,p],[f,.414,p],.658,.655,20),t(h?9672592:11710371,[f,.411,p],[f,m,p],.586,.586,24);for(let x=0;x<6;x++){let g=.468+(m-.517)*x/5;t(7436147,[f,g,p],[f,g+.034,p],.601,.601,24)}t(8554113,[f,m,p],[f,m+.231,p],.613,.126,24),t($t,[f,m+.227,p],[f,m+.349,p],.119,.106,12);for(let x of Jt)e($t,f+x*.085,m/2+.218,p+.593,.019,m-.145,.026);for(let x=.401;x<m;x+=.162)e(fs,f,x,p+.599,.195,.023,.028);if(d===1){e($t,f,m+.389,p,3.53,.082,.259);for(let x of Jt)e(11571287,f,m+.581,p+x*.124,3.54,.026,.022);for(let x=-4;x<=4;x++)for(let g of Jt)e($t,f+x*.411,m+.489,p+g*.124,.016,.209,.019)}}Dp(n,-5.921,.467),Dp(n,15.855,2.379),mi(n,"handler",-6.592,-1.32,-.29),mi(n,"truck",8.74,-.914,-Math.PI/2),mi(n,"tanker",3.948,-5.143,Math.PI/2),Ds(n,-5.65,-3.698,-1),Ds(n,6.688,-3.735,-1)}function K_(n,e){let{box:t,rod:i,shade:s,face:r,strip:a,bridge:o,rand:c}=n;t(7566698,0,-.15,-12.5,40,.76,17),t(7368034,0,-.15,-.75,6.8,.77,6.5);let l=e==="wind";for(let p=0;p<8;p++)for(let m=0;m<8;m++){let x=.963+c()*.074,g=l?6845522:new tt(9473412).multiplyScalar(x);a(g,(p-3.5)*.85,.24,2.5-(m+.5)*.8125,.85,.8125,l?Zt.grass:Zt.slab)}for(let p of Jt){for(let m=0;m<12;m++){let x=2.23-m*.54;e==="yard"&&p===1&&Math.abs(x)<.83||(t(11643543,p*3.35,.24,x,.14,.075,.532),t($t,p*3.403,.069,x,.044,.29,.125))}a(5856862,p*2.945,.24+.003,-1.045,.61,5.9,Zt.lane);for(let m=0;m<13;m++)a(13154184,p*2.95,.24+.007,1.48-m*.42,.021,.184,Zt.marking)}for(let p=0;p<16;p++){let m=(p-7.5)*.425;if(t(12037526,m,.233,2.47,.418,.091,.142),t(p%2?$t:Za,m,.282,2.506,.421,.012,.067),p%3!==0)continue;t($t,m,.12,2.557,.156,.31,.071),i($t,[m,.248,2.245],[m,.344,2.245],.049),i(Za,[m,.335,2.245],[m,.374,2.245],.077),s(m,2.245,.18,.16);for(let u of Jt)i(fs,[m+u*.068,.199,2.608],[m+u*.103,.265,2.537],.011,.011,5);let x=(u,v)=>Array.from({length:16},(b,y)=>[m+u*Math.cos(Ns*y/16),.123+u*Math.sin(Ns*y/16),v]),g=[x(.068,2.564),x(.117,2.564),x(.135,2.582),x(.135,2.636),x(.117,2.654),x(.068,2.654)];g.forEach((u,v)=>o(v===2?1580833:dh,u,g[(v+1)%g.length]))}a(8881529,0,.232,-4.85,35,1.51,Zt.concrete),a(5593431,0,.235,-4.85,35,1.21,Zt.road);for(let p of Jt)a(12433571,p*10.45,.238,-4.31,14.1,.025,Zt.marking),a(5856862,p*2.945,.239,-4.12,.61,.26,Zt.lane);for(let p=-17;p<=17;p++)a(j_,p,.238,-4.85,.39,.027,Zt.marking);for(let p of Jt)Ds(n,p*2.827,-3.939,-1);if(e==="yard"){J_(n);return}mi(n,"truck",e==="solar"?-2.65:3.38,-4.567,-Math.PI/2);for(let p=-3;p<=3;p++){let m=p*3.99,x=-7-c(),g=2.3+c(),u=x+.8,v=.65+c()*.45;if(l&&p===-1){og(n,m,x),mi(n,"tanker",m,-5.987,Math.PI/2);continue}a(9013117,m-g*.11,.234,(u-5.45)/2,g*.76,-5.45-u,Zt.concrete);for(let b of Jt)a(12433571,m+b*1.46,.238,-5.39,.92,.025,Zt.marking);bl(n,m,x,g,1.6,v,p%2?8877930:10657415,p%3?5596009:9326916)}let d=7231,h=()=>(d=Math.imul(d,1664525)+1013904223>>>0)/4294967296,f=[3164477,4216127,3558978,5267527,4414800];for(let p=0;p<150;p++){let m=c()*32-16,x=-9-c()*6,g=.45+c()*1.67,u=g*(h()*.15-.044),v=.22+h()*.12;i(5522994,[m,.19,x],[m,.45+g*.26,x],.023+g*.012,.02,4),s(m,x,g*v*1.4,g*v,.65,.233);let b=new tt(f[p%f.length]);for(let y=0;y<3;y++){let _=y*.239,M=g*v*(1-y*.216),R=[m+u*(_+.52),.39+g*(_+.52),x],k=[m+u*_,.39+g*(_+.065),x],w=Array.from({length:8},(C,N)=>{let S=Ns*(N/8+y*.19+p*.37),A=M*(N%2?.57:.87+h()*.31);return[k[0]+A*Math.cos(S),k[1]-g*h()*.15,x+A*Math.sin(S)]}),T=b.clone().multiplyScalar(.54);for(let C=0;C<8;C++){let N=w[C],S=w[(C+1)%8];r(b,S,N,R),r(T,N,S,k)}b.multiplyScalar(1.18)}}for(let p of Jt)for(let m=0;m<130;m++){let x=p*(3.44+c()*9),g=-4.01+c()*.43,u=.08+c()*.29,v=c()*Ns,b=c()-.5,y=u*(.53+c()*.37),_=[],M=[];for(let k=0;k<5;k++){let w=v+Ns*k/5,T=u*Math.cos(w),C=u*Math.sin(w);_.push([x+T*.7,-.08,g+C*.77]),M.push([x+T*.45+u*b*.3,y*.76+T*b*.36,g+C*.54])}let R=m%2?7959912:5988445;o(R,M,_);for(let k=0;k<5;k++)r(R,M[(k+1)%5],M[k],[x,y,g])}}function vg({box:n,rod:e,shade:t},i,s){t(i,s,.65,.46,.65);for(let r=0;r<6;r++)n(mg,i-.173,.305,s+(r-2.5)*.071,.422,.13,.062);n(12094291,i-.173,.462,s,.394,.205,.357);for(let r of Jt)n($t,i-.173+r*.13,.465,s,.021,.213,.37);for(let r=0;r<3;r++){let a=i+.142+r%2*.18,o=s+(r>1?.089:-.09);e(r===0?Za:gg,[a,.24,o],[a,.492,o],.083);for(let c of[.293,.43,.491])e($t,[a,c,o],[a,c+.01,o],.087);e(fs,[a+.048,.493,o],[a+.048,.505,o],.015)}}function Q_({box:n,rod:e,shade:t,face:i}){n(5659996,.4,.251,0,5.96,.018,1.49),t(0,0,2.54,.74,.93,.265);for(let s of Jt){let r=s*1.465;n(6909545,.072,.251,r,5.46,.021,.327),n($t,.072,.27,r,5.46,.025,.112),n(11121070,.072,.292,r,5.46,.024,.051);for(let a=0;a<29;a++){let o=-2.51+a*.184;n(4672329,o,.268,r,.068,.019,.247),n(fs,o,.282,r+s*.084,.033,.019,.03)}for(let a of[-2.615,2.715])n(gg,a,.344,r,.092,.152,.158);for(let a=0;a<15;a++){let o=-2.355+a*.376;n(a%3?9211009:9803401,o,.336,s*1.212,.37,.19,.174),n(11645095,o,.445,s*1.212,.372,.038,.183),n($t,o,.332,s*1.118,.067,.087,.016);for(let c=0;c<2;c++){let l=o+c*.178-.136;i(15053892,[l,.466,s*1.13],[l+.071,.466,s*1.13],[l+.143,.466,s*1.29],[l+.072,.466,s*1.29])}}n($t,.425,.289,s*.457,5.816,.058,.111),n(fs,.425,.328,s*.457,5.816,.022,.055),n(7829876,3.936,.098,s*.405,1.32,.058,.796,0,0,-.207),n($t,3.965,.176,s*.457,1.316,.088,.099,0,0,-.207),n(fs,3.973,.225,s*.457,1.316,.022,.064,0,0,-.207);for(let a=0;a<7;a++)n(6710626,3.43+a*.178,.213-a*.037,s*.401,.053,.063,.798,0,0,-.207)}for(let s of[-1.46,-.889,-.318,.253,.824,1.395]){n($t,s,.381,0,.144,.082,1.405),n(11359279,s,.429,0,.167,.025,1.411),n(dh,s,.461,0,.195,.043,.479);for(let r of Jt)e(5727079,[s,.433,r*.633],[s,.69,r*(s>1?.392:.528)],.052,.036),n(Za,s,.673,r*(s>1?.39:.518),.168,.121,.053,r*.42)}}function e3(n){let{box:e,rod:t,shade:i}=n;Lp(n,-.581,-2.91,3.997,1.467,3),Lp(n,2.09,-2.91,1.103,1.046,1),mi(n,"van",-2.949,-2.23),mi(n,"forklift",2.935,-2.264,-.042),fh(n,2.48,1.955,1.154,.493),Q_(n),ag(n,-2.04),lg(n);for(let[s,r]of[[-1.57,1.93],[1.942,-1.812]]){i(s,r,.803,.257,.66);for(let a of Jt)e($t,s+a*.412,.292,r,.09,.093,.291);for(let a=0;a<5;a++){let o=s+.028*(a%3);e([4675163,10179393,7831940][a%3],o,.359+a*.039,r,1.206,.033,.257)}}for(let s=0;s<3;s++)for(let r=0;r<4-s;r++){let a=.306+s*.094,o=1.743+s*.056+r*.112;t(r%2?6976887:8671297,[-.576,a,o],[.774,a,o],.054,.054,12);for(let c of[-.577,.775])t(1844261,[c-.001,a,o],[c+.001,a,o],.041,.041,12)}for(let s of[-.432,.633])for(let r of Jt)e($t,s,.318,1.911+r*.239,.044,.156,.028);return vg(n,1.557,1.934),new pn(Pi([-2.04,.24,-1.22]),Pi([2.11,2.62,1.22]))}function t3(n){let{box:e,rod:t,shade:i,rand:s}=n;sg(n,-5.53,-.66),bl(n,1.3,-2.991,1.884,1.116,.657,13090461,6714741,!0),bl(n,-1.17,-3.116,1.67,1.25,.54,12831162,4808805),mi(n,"van",2.81,-.238),mi(n,"forklift",-2.945,-2.015,0),yl(n,-.008,-3.024,1),fh(n,-2.508,1.927,1.176,.542),hh(n,-1.196,-2.155),hh(n,-.696,-2.155),vg(n,-2.024,-2.17);let r=ja(),a=.41,o=Math.sin(a),c=Math.cos(a);for(let d=-1;d<=1;d++)for(let h of Jt){let f=h*1.23,p=d*1.31;i(f,p,1.669,.904,.68);for(let m of Jt){let x=f+m*.84;e(11512219,x,.302,p,.253,.124,.287),t(fs,[x,.35,p],[x,.712,p],.034),t($t,[x,.376,p],[x,.84,p-.337],.016),e($t,x,.702,p,.05,.056,1.03,a),e($t,f,.74-m*.315*o,p+m*.315*c,2.24,.061,.058,a)}for(let m=0;m<5;m++){let x=f+(m-2)*.449;e(10924721,x,.791,p,.44,.044,.985,a);let g=new tt(2115717).multiplyScalar(.81+s()*.41);r.box(g,x,.791+.027*c,p+.027*o,.419,.012,.964,a)}}let l=new In({vertexColors:!0,metalness:.26,roughness:.24});return l.onBeforeCompile=d=>{d.vertexShader=`varying vec2 cell;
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
    `)},n.group.add(r.mesh("Photovoltaic glass",l)),new pn(Pi([-2.36,.24,-1.79]),Pi([2.36,1.033,1.79]))}function n3(n){let{box:e,rod:t,shade:i,group:s,strip:r}=n;bl(n,1.2,-3.29,1.35,.969,.506,10395276,4412247,!0),mi(n,"van",0,-.274),yl(n,-1.505,-3.024,3),fh(n,-1.452,1.639,1.014,.462),hh(n,.719,-2.427),hh(n,1.212,-2.427),r(9670269,0,.2435,-.747,.472,6.18,Zt.concrete),r(9670269,0,.2445,-1.139,4.239,.457,Zt.concrete);let a=14934222,o=ja();for(let d=0;d<3;d++){let h=d*Ns/3,f;for(let[p,m,x,g]of[[.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],[.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]]){let u=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([v,b])=>{let y=x+m*v;return[y*Math.cos(h)-p*Math.sin(h),y*Math.sin(h)+p*Math.cos(h),g*(b-v*.69)+p*.026]});f&&o.bridge(p>1.14?12538944:a,f,u),f=u}}o.rod(a,[0,0,-.07],[0,0,.078],.117,.105,16),o.rod(a,[0,0,.078],[0,0,.17],.105,.032,16);let c=o.mesh("Rotor",new In({vertexColors:!0,side:an,roughness:.42})),l=s.userData.rotors=[];for(let[d,h]of[[-1.93,-1.139],[1.93,-1.139],[0,1.06]]){i(d,h,.65,.62,.76),t(11644313,[d,.238,h],[d,.304,h],.373,.325,18),t($t,[d,.303,h],[d,.356,h],.15,.14,16),t(a,[d,.35,h],[d,2.522,h],.123,.063,20),t(Up,[d,.35,h],[d,.52,h],.127,.122,20),e($t,d,.44,h+.122,.083,.18,.018);for(let m=0;m<3;m++)e(fs,d,.319+m*.019,h+.225-m*.028,.139,.019,.055);e(a,d,2.522,h-.043,.213,.187,.462),e(5406076,d,2.522+.03,h-.276,.183,.048,.008);for(let m=0;m<5;m++)e($t,d,2.522+.095,h-.211+m*.024,.137,.006,.012);let p=c.clone();p.position.set(d,2.522,h+.236),l.push(p),s.add(p)}return new pn(Pi([-3.19,.24,-1.43]),Pi([3.19,3.79,1.48]))}function bg(n){let e=new wt;e.name="Shore \xB7 "+n;let t=5649,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=ja(),r=ja(),a=ug(),o=ug(!0),c={...s,shade:a.shade,glow:o.shade,lamps:r,group:e,rand:i,batch:ja,finish:pg(),surface:Zt};c.pennant=(h,f,p,m)=>fh(c,h,f,p,m),K_(c,n);let l={wind:n3,solar:t3,sam:hg,laser:fg}[n]??e3;e.userData.photoBounds=l(c);let d=r.mesh("Workshop lights",new Xn({vertexColors:!0,toneMapped:!1}));return e.add(s.mesh("Waterfront",pg()),a.mesh(),d,o.mesh()),Op(e,0,0),e}function Op(n,e,t=0){Z_(n.getObjectByName("Relief pennant").geometry,e),n.userData.rotors?.forEach((s,r)=>{s.rotation.z=.54+r*1.12-e*(.43+r*.019)}),n.userData.animate?.(e,t),n.getObjectByName("Workshop lights").material.color.setScalar(.29+t*.93);let i=n.getObjectByName("Apron light");i.visible=t>0,i.material.opacity=t}var i3={sam:{kind:"HQ-9B surface-to-air missile battery",look:[["Launchers","Four 8x8 transporter-erector-launchers, each raising four canisters at the rear. Erected canisters mean the battery is ready to fire."],["Engagement radar","One HT-233 phased-array radar on its own truck, at the centre of the site: a flat face leaning back, slewing toward its sector."],["Acquisition radar","A wide antenna turning continuously on a mast. It is what detects an aircraft before the battery engages."],["Layout","Launchers spread round the radar behind blast walls, tied to a command post and generator by cable."]]},laser:{kind:"Laser dazzling site",look:[["Beam director","A slit dome on the operations building. The slit opens toward the satellite it is tracking."],["Tracking dome","A second, smaller dome: the optical tracker that holds the beam on a passing satellite."],["Cooling plant","Chillers and tanks beside the building. A laser of this power needs them; a ground station does not."],["The beam","It fires for part of each tracking cycle: faint by day, bright after dark. Between firings the site could pass for an observatory."]]}};function Ml(n){return n.kind==="asat_laser"?"laser":n.kind==="sam"&&/HQ-9/.test(n.name||"")?"sam":null}function Bp(n){return[...n.threats,...n.asat].filter(Ml).map(e=>({site:e,scene:Ml(e)}))}function yg(n,{world:e,clock:t,initial:i}){let s=Bp(e),r=Y=>String(Y??"").replace(/[&<>"']/g,re=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[re]);n.classList.add("wf-sites");let a=document.createElement("div");a.className="sites-scene",a.innerHTML='<div class="sites-caption"><small></small><h3></h3><p></p></div><div class="sites-controls"><span>Drag to turn \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let o=document.createElement("div");o.className="sites-notes";let c=document.createElement("nav");c.setAttribute("aria-label","OPFOR sites"),n.append(a,o,c);let l;try{l=new ls({antialias:!0})}catch{}l||(a.querySelector(".sites-controls span").textContent="The 3D view needs WebGL.");let d=new Ai,h=new Kt(30,1,.05,200),f=new Rs(13624565,7170652,1),p=new Ri(16772304,3);p.castShadow=!0,p.shadow.mapSize.set(2048,2048),p.shadow.bias=-15e-5,p.shadow.normalBias=.004,Object.assign(p.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:40}),p.shadow.camera.updateProjectionMatrix();let m=new ht(new hi(400,400),new In({color:2908026,roughness:.55,metalness:.1}));m.rotation.x=-Math.PI/2,m.position.y=-.02,m.receiveShadow=!0,d.add(f,p,p.target,m),d.fog=new Oo(10470360,30,120),l&&(l.shadowMap.enabled=!0,l.shadowMap.type=ir,l.toneMapping=Gi,l.outputColorSpace=Xt,l.domElement.setAttribute("aria-label","Three-dimensional view of the site. Drag to turn, scroll to zoom."),l.domElement.tabIndex=0,a.prepend(l.domElement));let x=new Map,g=new G,u=new tt(10470360),v=new tt(462102),b=new tt,y=new tt(10470360);d.background=y;let _=performance.now(),M=matchMedia("(prefers-reduced-motion: reduce)"),R=null,k=null,w=.7,T=.42,C=1,N=9,S=0,A=-1/0,P=null,U=!1;function F(Y){if(U||(S=requestAnimationFrame(F),!l||!k||document.hidden||Y-A<1e3/30))return;A=Y;let re=Jd(R.site.lat,R.site.lon,Date.parse(e.epoch)+t.t*1e3),Le=re.y,j=en.smoothstep(Le,-.09,.12),ie=1-en.smoothstep(Le,.02,.4),Z=M.matches?0:(Y-_)/1e3;Op(k,t.t+Z,1-j),p.position.set(re.x,Math.max(.12,re.y),re.z).normalize().multiplyScalar(18).add(g),p.target.position.copy(g),p.color.setHex(16772304).lerp(b.setHex(16750421),.8*ie),p.intensity=.12+3.1*j,f.intensity=.22+1.25*j,y.copy(v).lerp(u,j),d.fog.color.copy(y),m.material.color.setHex(728106).lerp(b.setHex(2908026),j),l.toneMappingExposure=1+.35*(1-j);let ue=N/C;h.position.set(g.x+Math.sin(w)*Math.cos(T)*ue,g.y+Math.sin(T)*ue,g.z+Math.cos(w)*Math.cos(T)*ue),h.lookAt(g),l.render(d,h);let Me=a.querySelector(".sites-caption p"),Ue=`${Se(t.t)} \xB7 ${j>.6?"daylight":j>.05?"twilight":"night"}`;Me.textContent!==Ue&&(Me.textContent=Ue)}function O(){let Y=a.clientWidth,re=a.clientHeight;!l||!Y||!re||(l.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),l.setSize(Y,re,!1),h.aspect=Y/re,h.updateProjectionMatrix())}function H(){w=.7,T=.42,C=1}function z(Y){R=Y,k&&(k.visible=!1),k=x.get(Y.scene),k||(k=bg(Y.scene),k.traverse(j=>{j.isMesh&&(j.castShadow=!j.material.transparent,j.receiveShadow=!0)}),x.set(Y.scene,k),d.add(k)),k.visible=!0;let re=k.userData.photoBounds;re.getCenter(g),g.y=(re.min.y+re.max.y)*.35,N=re.getSize(new G).length()*1.55,H();let Le=i3[Y.scene];a.querySelector("small").textContent=Le.kind.toUpperCase(),a.querySelector("h3").textContent=Y.site.name,o.innerHTML=`<p>${r(Y.site.text||(Y.site.range_km?`Engagement reach ${Y.site.range_km} km. An aircraft inside it is at risk; the risk is shown before you task.`:""))}</p>
      <dl>${Le.look.map(([j,ie])=>`<div><dt>${r(j)}</dt><dd>${r(ie)}</dd></div>`).join("")}</dl>
      <p class="sites-rule">Recognition aid. The models follow published dimensions; their placement at this site is notional.</p>`;for(let j of c.children)j.setAttribute("aria-pressed",String(j.dataset.id===Y.site.id))}for(let Y of s){let re=document.createElement("button");re.type="button",re.dataset.id=Y.site.id,re.innerHTML=`<span>${r(Y.site.short||Y.site.name.split(",")[0])}</span><small>${r((Y.site.name.split(",")[1]||Y.site.name).split("(")[0].trim())}</small>`,re.onclick=()=>z(Y),c.append(re)}a.querySelector("button").onclick=H;let $=l?.domElement;if($){$.addEventListener("pointerdown",Y=>{P={x:Y.clientX,y:Y.clientY,yaw:w,tilt:T},$.setPointerCapture(Y.pointerId)}),$.addEventListener("pointermove",Y=>{P&&(w=P.yaw-(Y.clientX-P.x)*.008,T=en.clamp(P.tilt+(Y.clientY-P.y)*.006,.08,1.45))});for(let Y of["pointerup","pointercancel","lostpointercapture"])$.addEventListener(Y,()=>{P=null});$.addEventListener("wheel",Y=>{Y.preventDefault(),C=en.clamp(C*Math.exp(-Y.deltaY*.0015),.6,4.5)},{passive:!1}),$.addEventListener("keydown",Y=>{let re={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[Y.key];re&&(Y.preventDefault(),Y.stopPropagation(),w+=re[0],T=en.clamp(T+re[1],.08,1.45)),(Y.key==="+"||Y.key==="=")&&(C=Math.min(4.5,C*1.2)),Y.key==="-"&&(C=Math.max(.6,C/1.2))})}let xe=new ResizeObserver(O);return xe.observe(a),s.length&&z(s.find(Y=>Y.site.id===i)||s[0]),O(),S=requestAnimationFrame(F),function(){if(U)return;U=!0,cancelAnimationFrame(S),xe.disconnect();let re=new Set,Le=new Set;d.traverse(j=>{j.geometry&&re.add(j.geometry);for(let ie of[].concat(j.material||[]))Le.add(ie)});for(let j of re)j.dispose();for(let j of Le)j.map?.dispose(),j.dispose();p.shadow.map?.dispose(),l?.dispose(),l?.forceContextLoss(),l?.domElement.remove()}}var s3=0,r3=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),Sl=()=>globalThis.crypto?.randomUUID?.()??r3+"-"+ ++s3;var wg=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],ph=n=>Math.max(0,Math.min(n,1));function _n(n){let e=ph(n);return e*e*(3-2*e)}function a3(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,_n(a/.079)*(1-_n((a-.104)/.129)))}let s=(r,a)=>_n((t-r)/.082)-_n((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function _g(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,c=a.data;function l(h,f,p,m=1,x=1){let g=Math.max(0,Math.min(i-1.001,f-e)),u=Math.max(0,Math.min(s-1.001,p-t)),v=Math.floor(g),b=Math.floor(u),y=(b*i+v)*4,_=g-v,M=u-b;for(let R=0;R<3;R++){let k=y+R,w=k+i*4;c[h+R]=o[h+R]*(1-x)+x*m*((1-M)*(o[k]*(1-_)+o[k+4]*_)+M*(o[w]*(1-_)+o[w+4]*_))}}let d=!1;return h=>{if(!h){d&&n.putImageData(r,e,t),d=!1;return}c.set(o),h(e,t,i,s,c,l),n.putImageData(a,e,t),d=!0}}function o3(n,[e,t,i,s,r]){let a=_g(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:c})=>a((o||c)&&((l,d,h,f,p,m)=>{for(let x=e-i;x<=e+i;x++){let g=(x-e)/i,u=1-g*g,v=t+g*r+Math.abs(g)*s*.42,b=v-u*s,y=v+u*s,_=b+u*s*(Math.sin((o-.5)*Math.PI)+1);for(let M=Math.floor(b-s*.63);M<=y;M++){let R=((M-d)*h+x-l)*4;if(o&&M<=_){let k=_-M,w=Math.exp(-((k/(s*.17))**2)),T=Math.sin(Math.PI*ph(k/(2.36*s))),C=_n((M-b+s*.63)/(s*.63))*_n(u*4)*_n(o*4),N=t+1.62*s+k*.44;m(R,x,N,(.56+.32*T-.38*w)*(1-.24*g*g),C)}else if(c&&M>b){let k=_n((1.28-Math.hypot(x-e,M-t)/s)*2.7);m(R,x-c*s*.115*k,M+.36*k*Math.abs(c))}}}}))}function l3(n,[e,t,i]){let s=i[5],r=_g(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((c,l,d,h,f,p)=>{let m=a*.116,x=2.27*t;for(let g=c;g<c+d;g++){let u=(g-e)/t,v=Math.abs(u),b=ph((1+u)/2)*(i.length-1),y=Math.floor(b),_=i[y]+(b-y)*((i[y+1]??i[y])-i[y]),M=ph(1-(u/(.84+o*.14))**2),R=x*Math.sin(m)*M,k=_-R*.22,w=_+R*.78;for(let T=l;T<l+h;T++){let C=((T-l)*d+g-c)*4;if(T>k&&T<w){let O=(T-k)/t,H=Math.abs(Math.sin(u*14.5)),z=_n((.048+.027*o+.021*H-(T-s)/t)*58)*_n(O*42)*_n((.69-v)*4)*_n(R/(t*.13)),$=M*(.76+.22*H)*(1-.23*u),xe=_n((T-k)/R-.47)*M;f[C]=26+$*z*113+27*xe,f[C+1]=10+$*z*105+11*xe,f[C+2]=12+$*z*89+9*xe;continue}let N=(T-_)/t,S=_n(1-Math.abs(N)*1.7)*_n((1.25-v)*2.6),A=(g-e)*a*(.047-o*.096)*S,P=_n(N/.68)*_n((2-N)/.94)*_n((1.9-v)/1.25),U=x*Math.sin(m*.59)+t*N*(Math.cos(m)-1),F=T<=k?-.22*R*_n((N+.65)*2):R*.78*(1-_n(N/.68))+U*P;(A||F)&&p(C,g+A,T-F)}}}))}function Mg(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,c,l,d,h=0,f=0,p;function m(g){r=requestAnimationFrame(m);let u=g-d;if(u<23)return;d=g;let v=p?.(g),b=v?.open>h?32:24;h=v?h+(v.open-h)*(1-Math.exp(-b*u/1e3)):0,f+=((v?.spread||0)-f)*(1-Math.exp(-17*u/1e3)),e.style.setProperty("--level",(v?.level||0).toFixed(2)),c?.(a3((g-l)/1e3,a),{open:h,spread:f})}function x(){if(cancelAnimationFrame(r),i.hidden=!0,c=null,h=f=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let g=a===2,u=i.width=g?1024:512,v=i.height=g?1536:1024;s.drawImage(o,g?0:a*u,0,u,v,0,0,u,v);try{let b=wg[a].eyes.map(_=>o3(s,_)),y=l3(s,wg[a].mouth);c=(_,M)=>{for(let R of b)R(_);y(M)}}catch{return}i.hidden=!1,l=d=performance.now(),r=requestAnimationFrame(m)}return t.addEventListener("change",x),{show(g){a=g,o&&(o.onload=null),o=new Image,x();let u=g===2?"forecaster.png":"cast.png";o.onload=x,o.src=window.CA_EMBEDDED?.[u]||new URL("./assets/"+u,document.baseURI).href},listen(g){p=g},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",x),o&&(o.onload=null),i.remove(),c=o=p=null}}}function c3(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var mr=[],uh=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,Sg=uh("M3 12h18m-7-7 7 7-7 7"),d3=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function Eg(n,{onLaunch:e,onSkip:t=e,world:i}){mr=i.briefing.speakers;let s=H=>String(H??"").replace(/[&<>"']/g,z=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[z]),r=document.activeElement,a=document.createElement("section");a.className="wf-cast",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Operation Coral Sentry mission briefing"),a.setAttribute("aria-describedby","wf-fiction-notice"),a.innerHTML=`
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
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${uh("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${uh("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${d3}</div>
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
          ${mr.map((H,z)=>`<button type="button" data-chapter="${z}" title="${s(H.name)} \xB7 ${s(H.role)}" style="--pos:${50*z}%">
            <i></i><span>${s(H.name)}<small>${s(H.role)}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${Sg}</button>
        <button type="button" data-next><span></span>${Sg}</button>
      </div>
    </div>`,n.append(a);let o=H=>a.querySelector(H),c=[...a.querySelectorAll("[data-chapter]")],l=o("[data-voice]"),d=Mg(o(".cast-face"),o(".cast-wave")),h=window.speechSynthesis,f=0,p=!1,m=!1,x=!1,g;function u(){d.listen(null),g&&(g=null,h.cancel())}function v(H=!1){let z=H?"Voice unavailable":m?"Stop briefing":x?"Replay briefing":"Play briefing";l.disabled=H,l.title=z,l.setAttribute("aria-label",z),l.innerHTML=uh(m?"M6 6h12v12H6z":x?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+z,a.dataset.playing=String(m)}function b(H=!1){m=!1,u(),v(H)}function y(){m&&!p&&b()}function _(){document.hidden&&y()}function M(){p||!m||(f<mr.length-1?w(f+1):(x=!0,b()))}function R(){if(u(),!h||!window.SpeechSynthesisUtterance){b(!0);return}let H=f===0?o(".cast-disclosure span").textContent+" ":"",z=g=new window.SpeechSynthesisUtterance(H+mr[f].line);z.lang="en-US",z.rate=.97,z.pitch=[1,.86,1.08][f];let $;z.onstart=()=>{g===z&&($=performance.now(),d.listen(xe=>c3((xe-$)/1e3)))},z.onboundary=()=>{$=performance.now()},z.onend=()=>{g===z&&(g=null,M())},z.onerror=()=>{g===z&&(g=null,b(!0))};try{h.speak(z)}catch{b(!0)}}function k(){u(),v(),m&&R()}function w(H){f=H,x=!1,d.show(H);let z=mr[H];a.style.setProperty("--pos",H*50+"%"),a.dataset.channel=H,o(".cast-live b").textContent="CH 0"+(H+1),o(".cast-role span").textContent=z.role,o(".cast-role b").textContent="0"+(H+1)+" / 0"+mr.length,o("h2").textContent=z.name,o("p").textContent="\u201C"+z.line+"\u201D",o(".cast-label").textContent=z.label,o(".cast-still strong").textContent=z.still,o(".cast-still span").textContent=z.note,o("[data-back]").disabled=!H,o("[data-next] span").textContent=H===mr.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",c.forEach(($,xe)=>$.setAttribute("aria-pressed",String(H===xe))),k()}function T(){p||(p=!0,window.removeEventListener("keydown",A,!0),document.removeEventListener("visibilitychange",_),u(),d.dispose(),a.remove(),r?.focus?.({preventScroll:!0}))}function C(H){p||(T(),H())}function N(){f<mr.length-1?w(f+1):C(e)}function S(){f&&w(f-1)}function A(H){if(H.altKey||H.ctrlKey||H.metaKey)return;if(H.key==="Tab"){let $=[...a.querySelectorAll("button:enabled")],xe=$.indexOf(document.activeElement);if(xe>=0&&xe!==(H.shiftKey?0:$.length-1))return;H.preventDefault(),$[H.shiftKey?$.length-1:0].focus();return}let z=H.key==="Escape"?()=>C(t):H.key==="ArrowLeft"?S:H.key==="ArrowRight"||["Enter"," "].includes(H.key)&&!a.contains(H.target)?N:null;z&&(H.preventDefault(),H.stopPropagation(),H.repeat||z())}c.forEach((H,z)=>H.onclick=()=>w(z)),o("[data-next]").onclick=N,o("[data-back]").onclick=S,o("[data-skip]").onclick=()=>C(t),l.onclick=()=>{if(m){b();return}m=!0,x?w(0):k()},w(0),window.addEventListener("keydown",A,!0),document.addEventListener("visibilitychange",_);let P=a.getBoundingClientRect(),U=H=>{if(H.disabled||H.hidden||window.getComputedStyle(H).visibility!=="visible")return!1;let z=H.getBoundingClientRect();return z.width>0&&z.height>0&&z.top>=Math.max(0,P.top)&&z.bottom<=Math.min(window.innerHeight,P.bottom)&&z.left>=Math.max(0,P.left)&&z.right<=Math.min(window.innerWidth,P.right)},F=o("[data-next]"),O=[F,l,o("[data-skip]")].find(U);return O?O.focus({preventScroll:!0}):F.focus(),T}function Tg(){let n,e,t,i,s,r,a,o,c,l,d=-10,h=!1,f=!1;function p(y,_=0){let M=n.createGain();return M.gain.value=_,M.connect(y),M}function m(y,_,M,R=1){let k=n.createBufferSource(),w=n.createBiquadFilter();return k.buffer=t,k.playbackRate.value=R,w.type=y,w.frequency.value=_,w.Q.value=.65,k.connect(w).connect(M),{source:k,filter:w}}function x(y,_,M,R){let k=p(e),w=k;n.createStereoPanner&&(w=n.createStereoPanner(),w.pan.value=R,w.connect(k));let{source:T,filter:C}=m(y,_,w,M);return T.loop=!0,T.start(0,Math.random()*t.duration),(N,S,A)=>{C.frequency.setTargetAtTime(S,N,.45),k.gain.setTargetAtTime(A,N,.55)}}function g(){let y=globalThis.AudioContext||globalThis.webkitAudioContext;if(!y)throw new Error("Web Audio unavailable");n=new y,e=p(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let _=t.getChannelData(0);for(let M=0;M<_.length;M++)_[M]=Math.random()*2-1;i=x("lowpass",240,.831,-.22),s=x("bandpass",1200,1.013,.32),r=x("bandpass",470,.967,-.37),a=x("bandpass",3200,1.117,.14),o=x("lowpass",110,.728,.12),c=p(e);for(let[M,R]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let k=n.createOscillator();k.frequency.value=M,k.connect(p(c,R)),k.start()}}function u(y,_,M,R){let k=p(e);return k.gain.setValueAtTime(0,y),k.gain.linearRampToValueAtTime(_,y+M),k.gain.exponentialRampToValueAtTime(1e-4,y+R),k}function v(y){let _=n.currentTime;for(let[M,R,k]of[[1,.15,1.4],[2.002,.035,.68]]){let w=n.createOscillator();w.frequency.value=y*M,w.connect(u(_,R,.018,k)),w.start(_),w.stop(_+k)}}function b(){h=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=o=c=null}return{async enable(y){if(!(f||h===y)){if(!y){h=!1,await n.suspend();return}try{if(n||g(),await n.resume(),f)return;h=!0,l=void 0,v(330)}catch(_){throw b(),_}}},update(y,_,M,R,k){if(!h||n.state!=="running")return;let w=n.currentTime,T=w*.73+.43*Math.sin(w*.21),C=.5+.5*Math.sin(T),N=(.5+.5*Math.sin(T-.65))**3,S=.5+.28*Math.sin(w*.39)+.22*Math.sin(w*.93),A=k?Math.min(1,k.wind.speed/20):0,P=k?.rain||0,U=R&&y>l&&y-l<1;if(a(w,2400+1700*P,.14*P),o(w,90+70*C,U?.69*(k?.thunder||0):0),i(w,M?260+270*C:200,M?.31+.25*C:.085+.19*A),s(w,980+650*N,M?.023+.105*N:.084*A*N),r(w,380+360*S+240*A,(M?.075+.115*S:.018)+A*(.075+.08*S)),c.gain.setTargetAtTime((M?.46:.88)+.09*Math.sin(w*.17),w,1.2),R&&l!=null&&y>l&&y-l<900&&w-d>1.2){let F=_.find(O=>O.t>l&&O.t<=y&&["collection_result","white_inject"].includes(O.kind));F&&(v(F.kind==="white_inject"?247:494),d=w)}l=y},airCue(y){if(!h||n.state!=="running")return;let _=n.currentTime,M=y==="cut",R=u(_,M?.57:.72,M?.013:.16,M?.71:.92),{source:k,filter:w}=m(M?"lowpass":"bandpass",M?210:230,R);if(w.frequency.exponentialRampToValueAtTime(M?38:1420,_+(M?.5:.19)),M||w.frequency.exponentialRampToValueAtTime(115,_+.78),k.start(_),k.stop(_+1),M){let T=n.createOscillator();T.frequency.setValueAtTime(100,_),T.frequency.exponentialRampToValueAtTime(33,_+.8),T.connect(u(_,.81,.008,1.4)),T.start(_),T.stop(_+1.5)}},shutter(){if(!h||n.state!=="running")return;let y=n.currentTime;for(let[_,M,R]of[[0,2800,.74],[.064,1250,.58]]){let k=y+_,{source:w}=m("bandpass",M,u(k,R,.002,.055));w.start(k,Math.random()*(t.duration-.1)),w.stop(k+.055)}},destroy(){f=!0,b()}}}function Ag(n,e){if(n.kind==="satellite"){let i=(e?.meta?.rules?.satellite_min_elevation?.[n.sensor]??25)*Math.PI/180,s=n.route?.[0]?.alt||550;return 6371.0088*(Math.acos(6371.0088/(6371.0088+s)*Math.cos(i))-i)}if(!n.profiles)return 0;let t=n.profiles[n.profileAt?.(0)||Object.keys(n.profiles)[0]];return t.range_km||t.ref_km*1.7}var h3=(n,e)=>!!n.groundAt?.(e),f3=()=>!1,p3=(n,e)=>new Set((n.assets||[]).filter(t=>t.lostAt!=null&&e>=t.lostAt).map(t=>t.id)),u3=`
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
}`,m3=`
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
}`;function Rg(n,e,t){let i=e.filter(l=>l.side==="blue"&&l.route?.length&&Ag(l)>0);if(!i.length)return()=>{};let s=new zo(new Hi(.82,1.18,96,3),new Qt({vertexShader:u3,fragmentShader:m3,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage(hl),n.add(s);let r=new G,a=new G,o=new G,c=new Tt;return function(d,h,f,p){if(s.visible=h,!h)return;let m=p?p3(p,d):new Set;for(let x=0;x<i.length;x++){let g=f?.get(i[x].id)?.asset??i[x];if(h3(g,d)||f3(g,d)||m.has(g.id)){s.setMatrixAt(x,c.makeScale(0,0,0));continue}let{lat:u,lon:v}=dr(g.route,d);t(u,v,2,r);let b=g.profiles?g.profiles[g.profileAt?.(d)]||Object.values(g.profiles)[0]:null,y=r.length()*Math.sin((b?b.range_km||b.ref_km*1.7:Ag(g,p))/6371.0088);t(0,v+90,0,a).setLength(y),o.crossVectors(r,a).setLength(y),c.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(x,c)}s.instanceMatrix.needsUpdate=!0}}var Cg={target:15848096,sam:16739157,patrol:16751189,laser:10354554,jammer:13081599,base:7724287,comms:9418697},g3={target:"\u25CE",sam:"\u25B2",patrol:"\u2708",laser:"\u2726",jammer:"\u224B",base:"\u2302",comms:"\u21C4"};function Ig(n,e,t,i){let s=new wt;s.name="Sites",n.add(s);let r=new Map;function a(l){let d=document.createElement(l.kind==="target"?"button":"div");d.className="wf-site "+l.kind,l.kind==="target"&&(d.type="button",d.onclick=()=>i?.(l.id)),d.style.cssText="position:absolute;left:0;top:0;display:none;pointer-events:"+(l.kind==="target"?"auto":"none"),d.innerHTML="<i></i><span><b></b><small></small></span>",d.firstChild.textContent=g3[l.kind]||"\u2022",e.appendChild(d);let h=null;if(l.ringKm>0){let f=Array.from({length:97},(p,m)=>{let x=Wa(l,m*3.75,l.ringKm);return t(x.lat,x.lon,3)});h=new ns(new _t().setFromPoints(f),l.dashed?new Ur({color:Cg[l.kind],transparent:!0,opacity:.55,dashSize:.35,gapSize:.28,depthWrite:!1}):new ci({color:Cg[l.kind],transparent:!0,opacity:.6,depthWrite:!1})),l.dashed&&h.computeLineDistances(),h.frustumCulled=!1,s.add(h)}return{el:d,ring:h,anchor:t(l.lat,l.lon,2),key:o(l)}}let o=l=>[l.kind,l.lat,l.lon,l.ringKm||0,!!l.dashed].join();function c(l){l.el.remove(),l.ring&&(s.remove(l.ring),l.ring.geometry.dispose(),l.ring.material.dispose())}return function(d=[],{project:h,visibleFromCamera:f,width:p,height:m,hidden:x,occupied:g=[],labels:u=!0}){let v=new Map(d.map(_=>[_.id,_]));for(let[_,M]of r)(!v.has(_)||M.key!==o(v.get(_)))&&(c(M),r.delete(_));s.visible=!x;let b=[],y=(_,M,R)=>b.some(k=>_<k.x+k.w&&_+R>k.x&&Math.abs(M-k.y)<26);for(let _ of[...d].sort((M,R)=>(R.kind==="target")-(M.kind==="target")||!!R.alert-!!M.alert)){let M=r.get(_.id);M||r.set(_.id,M=a(_)),M.ring&&(M.ring.visible=_.rings!==!1,M.ring.material.opacity=_.faint?.22:_.dashed?.5:.62);let R=h(M.anchor),k=!x&&R.z>-1&&R.z<1&&R.x>0&&R.x<p&&R.y>0&&R.y<m&&f(M.anchor);if(M.el.style.display=k?"flex":"none",!k)continue;let[w,T]=[M.el.querySelector("b"),M.el.querySelector("small")];w.textContent!==_.label&&(w.textContent=_.label),T.textContent!==(_.sub||"")&&(T.textContent=_.sub||""),M.el.classList.toggle("alert",!!_.alert);let C=34+6.6*Math.max(_.label.length,(_.sub||"").length*.9),N=_.kind!=="target"&&(!u||y(R.x-12,R.y,C));M.el.classList.toggle("bare",N),b.push({x:R.x-12,y:R.y,w:N?24:C}),M.el.style.transform=`translate(${Math.round(R.x)}px,${Math.round(R.y)}px)`,_.kind==="target"&&g.push({left:R.x-8,right:R.x+150,cy:R.y})}}}var xh=n=>Math.max(0,Math.min(1,n));function mh(n,e,t){let i=Math.imul(n,374761393)+Math.imul(e,668265263)+Math.imul(t,2147483647)>>>0;return i=Math.imul(i^i>>>13,1274126177)>>>0,i=(i^i>>>16)>>>0,(i&16777215)/16777216}function zp(n,e,t){let i=Math.floor(n),s=Math.floor(e),r=n-i,a=e-s;r=r*r*(3-2*r),a=a*a*(3-2*a);let o=mh(i,s,t),c=mh(i+1,s,t),l=mh(i,s+1,t),d=mh(i+1,s+1,t);return(o+(c-o)*r)*(1-a)+(l+(d-l)*r)*a}function gh(n,e,t,i=4){let s=0,r=1,a=0;for(let o=0;o<i;o++)s+=r*zp(n*2**o,e*2**o,t+101*o),a+=r,r*=.5;return s/a}function x3(n,e){if(n.kind==="typhoon")return 1;let t=(e-n.t0)/(n.t1-n.t0);return t<=0||t>=1?0:Math.min(1,t/.3,(1-t)/.3)}function gr(n,e,t,i){let s=n.noise_seed,r=n.flow,a=i,o=(t-r.u*a)/3.2,c=(e-r.v*a)/3.2,l=(t-1.1*r.u*a)/1.3+40,d=(e-1.1*r.v*a)/1.3+40,h=zp(o*.7+9,c*.7+9,s+7)-.5,f=.62*gh(o+h,c-h,s,4)+.38*gh(l,d,s+31,3),p=.05*Math.exp(-(((e-8)/6)**2))-.05*Math.exp(-(((e-22)/5)**2)),m=gh((t-r.u*a)/9+5,(e-r.v*a)/9+5,s+77,2),x=xh((f+p+.55*(m-.5)-(n.base??.37))*(n.gain??2.3))*.84,g=.55+.45*gh((t-r.u*a)/.9+3,(e-r.v*a)/.9,s+55,3),u=Math.cos(e*Math.PI/180);for(let v of n.systems||[]){let b=x3(v,a);if(b<=0)continue;let y=(t-(v.lon0+v.dlon*a))*111.2*u,_=(e-(v.lat0+v.dlat*a))*111.2,M;if(v.kind==="typhoon"){let R=Math.hypot(y,_)+1e-6,k=Math.atan2(_,y),w=v.r_km,T=Math.exp(-((R/(.42*w))**2)),C=1-Math.exp(-((R/26)**2)),N=.5+.5*Math.cos(2*(k+2.3*Math.log(R/45+1)-v.spin*a-v.phase));M=xh(1.05*T*C+.9*Math.exp(-((R/(1.7*w))**2))*N**1.3*(.5+.5*g))}else if(v.kind==="front"){let R=Math.cos(v.rot),k=Math.sin(v.rot),w=y*R+_*k,T=-y*k+_*R+(v.bend||0)*w*w/v.len_km,C=v.wid_km*(.7+.6*zp(w/180+3,v.len_km,s+5));M=Math.exp(-((T/C)**2))*Math.exp(-((w/v.len_km)**4))*(.4+.6*g)}else M=Math.exp(-((Math.hypot(y,_)/v.r_km)**2))*(.35+.65*g);x=Math.max(x,xh(M*b*v.peak))}return x}var kg=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function Fs(n,e,t,i,s=.25){let r=0;for(let[a,o]of kg){let c=xh((gr(n,e+o*s,t+a*s,i)-.12)/.68);r+=c*c*(3-2*c)}return r/kg.length}function Xr(n,e=90,t=.5){let i=Math.max(10,Math.min(90,e));return(1-Math.min(Math.max(n,0),.995))**(1+t*Math.tan((90-i)*Math.PI/180))}function vh(n,e,t,i){return gr(n,e,t,i)>=(n.severe??.86)}function El(n,e){let t=[0,3,5.5].map(r=>e*6+r),i=n.weather,s=Object.values(n.sectors).sort((r,a)=>r.id<a.id?-1:1).map(r=>({sector:r.id,name:r.name,clear:t.map(a=>Xr(Fs(i,r.lat,r.lon,a),90,i.cloud_aspect)),severe:t.some(a=>vh(i,r.lat,r.lon,a))}));return{hours:t,rows:s,pattern:i.pattern_text,wind:String(i.flow.from_deg).padStart(3,"0")+"\xB0 at "+i.flow.knots+" kt ("+Math.round(i.flow.speed_kmh)+" km/h)"}}var Hp=600,Ja=6,Pg=7;function Lg(n){let[e,t]=n?.box?.lon??[360,361],[i,s]=n?.box?.lat??[0,1],r=new It(e-Ja,i-Ja,t-e+2*Ja,s-i+2*Ja),a=Math.ceil(r.z*Pg),o=Math.ceil(r.w*Pg),c=new Uint8Array(a*o*2),l=new Bn(c,a,o,Cs);l.magFilter=Ut,l.minFilter=Hn,l.generateMipmaps=l.needsUpdate=!0;let d=n?.flow,h=n?.systems?.find(g=>g.kind==="typhoon"),f={wxField:{value:l},wxBox:{value:r},wxBlend:{value:0},wxFlashes:{value:!1},wxVortex:{value:new It(0,0,0,0)},wxWind:{value:new It((d?.u??0)/3600,(d?.v??0)/3600,Math.min(1,(d?.knots??0)/30),((n?.noise_seed??0)>>>0)%65521/65521)}},p=[];function m(g){let u=g&1;if(p[u]===g)return;let v=g*Hp/3600;for(let b=0;b<o;b++){let y=r.y+(b+.5)*r.w/o;for(let _=0;_<a;_++){let M=r.x+(_+.5)*r.z/a;c[2*(b*a+_)+u]=Math.round(255*gr(n,y,M,v))}}p[u]=g,l.needsUpdate=!0}function x(g,u){if(!n?.box)return;let v=Math.floor(g/Hp),b=g/Hp-v;if(m(v),m(v+1),f.wxBlend.value=v&1?1-b:b,f.wxFlashes.value=!u,h){let y=g/3600;f.wxVortex.value.set(h.lon0+h.dlon*y,h.lat0+h.dlat*y,h.r_km/111.2,h.spin*y)}}return{uniforms:f,update:x}}var Vp=`
uniform vec4 wxWind;
#ifdef CAMERA_EARTH
uniform sampler2D wxField;
uniform vec4 wxBox;
uniform vec4 wxVortex;
uniform float wxBlend;
uniform bool wxFlashes;

vec2 weatherDegrees(vec2 uv) {
  return (vec2(fract(uv.x),uv.y) - .5) * vec2(360.,180.);
}
// Return opacity, cloud-top height, storm intensity and regional blend weight.
vec4 bankAt(vec2 uv, out vec2 slope) {
  vec2 ll = weatherDegrees(uv), offset = ll - wxBox.xy;
  vec2 outside = max(vec2(0.), vec2(${Ja}.0) - min(offset, wxBox.zw - offset));
  float weight = 1. - smoothstep(0., ${Ja}.0, length(outside));
  slope = vec2(0.);
  if (weight <= 0.) return vec4(0.);
  vec2 samples = texture2D(wxField, offset / wxBox.zw).rg;
  float storm = mix(samples.r, samples.g, wxBlend);
  float cover = smoothstep(.12, .80, storm);

  // Broad banks divide into turrets and fine wind-sheared filaments.
  // The noise drifts, but never moves the underlying weather systems twice.
  vec2 p = ll - wxWind.xy * time + wxWind.w * vec2(11.,17.);
  vec2 spun = p;
  // Carry detail around the moving eye with the field's logarithmic arms.
  // Only the fine structure winds up. The seed still sets the footprint.
  if (wxVortex.z > 0.) {
    vec2 d = ll - wxVortex.xy;
    float r = length(d);
    float turnAngle = (1.16*log((r+.405)/(1.5*wxVortex.z+.405)) - .16*wxVortex.w)
                    * (1.-smoothstep(.52,1.75,r/wxVortex.z));
    float sn = sin(turnAngle), cs = cos(turnAngle);
    spun += mat2(cs, sn, -sn, cs)*d - d;
  }
  mat2 turn = mat2(.8,.6,-.6,.8);
  vec4 bank = texture2D(reliefMap, .32*spun) - .5;
  vec4 cell = texture2D(reliefMap, turn*spun + .13*bank.ba) - .5;
  vec4 crown = texture2D(reliefMap, 4.3*p + .11*cell.ba) - .5;
  vec4 tuft = texture2D(reliefMap, 17.*turn*p + .16*crown.ba) - .5;
  vec4 mist = texture2D(reliefMap, 74.*p + .15*tuft.ba) - .5;
  float billow = .60*bank.b + .55*cell.a + .32*crown.a + .20*tuft.a + .12*mist.a + .055;
  slope = .72*bank.rg + .84*cell.rg*turn + .61*crown.rg + .38*tuft.rg*turn + .20*mist.rg;
  float alpha = smoothstep(.12, .88, cover + 6.4*cover*(1.-cover)*billow);
  float height = clamp(.21*cover + .45*storm + 1.14*billow, 0., 1.);
  // Break up the transition beyond the forecast area along cloud edges.
  weight += weight * (1.-weight) * clamp(4.*billow,-1.,1.);
  return vec4(alpha, height, storm, weight);
}

// Diffuse intracloud light, localized to strong cells. The pulse falls to
// zero before its slot changes, so neither replay nor seeking needs a timer.
float stormLight(vec2 uv, float storm, vec2 slope) {
  if (!wxFlashes || storm <= .72) return 0.;
  vec2 p = weatherDegrees(uv) * 2.3 + wxWind.w;
  vec2 cell = floor(p);
  float seed = fract(dot(cell, vec2(.2317,.7371)) + wxWind.w);
  float phase = fract(seed * (seed + 19.31) + time/(13. + 21.*seed));
  vec2 delta = fract(p) - .5 + .22*slope;
  float pulse = smoothstep(0.,.004,phase) * (1.-smoothstep(.004,.027,phase));
  return pulse * smoothstep(.72,.92,storm) * exp(-23.*dot(delta,delta));
}
#endif
`;var Ka=[106,4,42,24],$p=[-161,18,7,5],Dg=Ka[2],Gp=Ka[3]+$p[3],Yr=72;function Ng(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=Dg*Yr,e.height=Gp*Yr;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],c){t.save(),t.setTransform(Yr,0,0,-Yr,-s*Yr,(Gp+r-c)*Yr),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let l of n){t.moveTo(...l[0]);for(let d=1;d<l.length;d++)t.lineTo(...l[d]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(Ka,0),i($p,Ka[3]),new zn(e)}var Fg=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${$p.join(",")}) : vec4(${Ka.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${Ka[3]}.;
  vec2 st = xy / vec2(${Dg}., ${Gp}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${Yr}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function Ug(){let n=new _t;return n.setAttribute("position",new at([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var Og=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,Wp=`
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
`;var Qa=n=>n.name,qp=(n,e)=>!!n.groundAt?.(e),v3=()=>!1,b3=(n,e,t)=>{let i=(n.assets||[]).find(s=>s.id===e);return i?.lostAt!=null&&t>=i.lostAt},Bg=()=>new Map,y3=(n,e)=>e,w3=()=>null,_3=()=>"",M3=()=>0,S3=()=>()=>{},E3=()=>()=>{},T3=()=>()=>null,A3=()=>null,gi=100,Gg=7,jp=gi/6371.0088,jr=Math.PI/180,R3=new G(0,1,0),zg={blue:7724287,red:16742749,neutral:15321480},Us=new G,mn=en.clamp;function C3(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function ln(n,e,t=0,i=new G){let s=n*jr,r=e*jr,a=gi+t*jp;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function xr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let h=t+i>>>1;n[h].t<=e?t=h:i=h}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=ln(s.lat,s.lon).normalize(),c=ln(r.lat,r.lon).normalize(),l=Math.acos(mn(o.dot(c),-1,1)),d=Math.sin(l);return Math.abs(d)>1e-6?o.multiplyScalar(Math.sin((1-a)*l)/d).addScaledVector(c,Math.sin(a*l)/d):o.lerp(c,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/jr,lon:Math.atan2(-o.z,o.x)/jr,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function bh(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),c=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),l=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return ln(c/jr,180-a*15-l/4).normalize()}var Xp=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function I3(){let t=$g(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(c,l,d){let h=Math.floor(c),f=Math.floor(l),p=d-1,m=h&p,x=h+1&p,g=(f&p)*256,u=(f+1&p)*256;return c-=h,l-=f,c*=c*(3-2*c),l*=l*(3-2*l),(i[m+g]*(1-c)+i[x+g]*c)*(1-l)+(i[m+u]*(1-c)+i[x+u]*c)*l}for(let c=0;c<256;c++)for(let l=0;l<256;l++){let d=c*256+l,h=10*a(l/32,c/32,8)+3*a(l/8,c/8,32),f=10*a(c/32+3,l/32,8)+3*a(c/8+5,l/8,32),p=0;for(let m=8;m<=128;m*=2){let x=m/256,g=1-Math.abs(a((l+h)*x,(c+f)*x,m));p+=g*g*(4/m)}s[d]=p,r[d*4+2]=128+10*h,r[d*4+3]=255*p}for(let c=0;c<256;c++)for(let l=0;l<256;l++){let d=c*256+l;r[d*4]=128+560*(s[c*256+(l-1&255)]-s[c*256+(l+1&255)]),r[d*4+1]=128+560*(s[(c-1&255)*256+l]-s[(c+1&255)*256+l])}let o=new Bn(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=qn,o.magFilter=Ut,o.minFilter=Hn,o.generateMipmaps=o.needsUpdate=!0,o}var k3=`
${Fg}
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
${Wp}
${Vp}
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
   // Elongate broad crests across the wind. The shorter crossing sea
   // travels more slowly. Both phases use the watch clock in seconds.
   vec2 wind = normalize(wxWind.xy + vec2(1.e-9,0.));
   mat2 basis = mat2(wind, vec2(-wind.y,wind.x));
   vec2 drift = wxWind.xy * time / 360.;
   vec4 wave = texture2D(reliefMap, ((p - drift)*basis)*vec2(1120.,407.) + .22*shoal.ba) - .5;
   vec4 chop = texture2D(reliefMap, mat2(1540.,651.,-774.,1150.)*(p - .57*drift) + .13*wave.ba) - .5;
   vec2 slope = basis*wave.rg + .68*chop.gr;
   float crest = dot(slope,wind);
   waterNormal = normalize(n + (.066+.14*wxWind.z)*(east*slope.x + cross(n,east)*slope.y));
   float surf = coast.g * (1.-smoothstep(.012,.092,abs(coast.b-.44+.065*banks)));
   sparkle = ocean * ((.09+.52*wxWind.z)*smoothstep(.31,.72,crest)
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
   vec2 breeze = wxWind.xy * time / 360.;
   vec4 wavelets = texture2D(reliefMap,mat2(2987.,1415.,-3565.,6384.)*(p - .41*breeze)
                    + .18*folds.ba) - .5;
   vec4 spray = texture2D(reliefMap,mat2(17159.,-8529.,9461.,33243.)*(p - .23*breeze)
                    + .1*wavelets.ba) - .5;
   float chop = wavelets.g + .74*spray.r + .36*scrub.g;
   float comb = smoothstep(.3,.72,chop+.34*folds.a);
   waterNormal = normalize(waterNormal + closeView * .083 *
                 (east*wavelets.r + cross(n,east)*chop));
   sparkle *= mix(1.,smoothstep(-.21,.5,chop+.52*spray.b),closeView);
   sea *= 1. + closeView*(.24*chop + .18*wavelets.a + .1*folds.b);
   sea += closeView*vec3(.034,.067,.084)*comb*(.24+1.4*wxWind.z);
 }
 #endif
 vec3 day = mix(land, sea, ocean);

 // Intersect the ray toward the sun with the cloud shell (radius 1.0012
 // in Earth radii). Rotate the tangent displacement into map coordinates.
 float path = .00240144 / (sqrt(sun*sun + .00240144) + sun);
 vec2 cloudUv = vUv + light * path / vec2(6.283185 * max(.12, length(n.xz)), 3.141593);
 vec4 cloud = texture2D(cloudMap, cloudUv + vec2(time * .00000015, 0.));
 float shadow = cloudShadow * smoothstep(.016, .84, pow(cloud.r * cloud.a,.69));
 #ifdef CAMERA_EARTH
 vec2 unusedSlope;
 vec4 bank = bankAt(cloudUv, unusedSlope);
 shadow = mix(shadow, bank.x * (.64 + .36*bank.y), bank.w);
 #endif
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
 #ifdef CAMERA_EARTH
 // The Wide camera looks down, so first and last light travel across
 // terrain and water instead of adding a sun disc to the picture.
 float grazing = exp(-abs(ndl-.045)*11.);
 lit *= mix(vec3(1.),vec3(1.65,.73,.44),grazing);
 lit += vec3(.066,.021,.005)*grazing*(.36 + ocean*.48 + glint)*(1.-.7*shadow);
 #endif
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
}`,P3=`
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
}`,L3=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${Wp}
${Vp}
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
 #ifdef CAMERA_EARTH
 vec2 slope;
 vec4 bank = bankAt(vUv, slope);
 if (bank.w > 0.) {
   // Compare heights along the projected sunlight. Low light makes the
   // lee side of a tall turret fall into the shadow of the next one.
   vec2 towardSun = light * mix(.078,.018,smoothstep(.02,.72,ndl)) / vec2(360.,180.);
   vec2 unusedSlope;
   vec4 neighbour = bankAt(vUv + towardSun, unusedSlope);
   float lee = smoothstep(.03,.4,neighbour.y - bank.y) * neighbour.x;
   float lit = clamp(.23 + .86*bank.y + 1.32*dot(slope,light) - .83*lee, .03, 1.35);
   float twilight = exp(-abs(ndl-.015)*11.);
   float highSun = smoothstep(-.10,.18,ndl + .045*bank.y);
   vec3 skylight = mix(vec3(.012,.021,.046), vec3(.072,.124,.21), highSun);
   vec3 beam = mix(vec3(1.18,1.2,1.23),vec3(1.74,.43,.09),twilight);
   vec3 top = skylight * (.64+.42*bank.y) + beam*lit*highSun*(.33+.67*sqrt(max(ndl,0.)));
   top += vec3(.39,.46,.77) * stormLight(vUv,bank.z,slope);
   col = mix(col, top, bank.w);
   coverage = mix(coverage, bank.x, bank.w);
 }
 #endif
 gl_FragColor = vec4(col, coverage * min(1., 1.23*opacity));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function $g(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function Hg(n,e,t){let i=new Bn(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function Vg(n,e,t=.35,i=!1){let s=new _t().setFromPoints(n),r=i?new Ur({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new ci({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new ns(s,r);return i&&a.computeLineDistances(),a}function Yp(n){return{lat:13,lon:125,range:mn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var Zp=n=>382/Math.min(1,n);function D3(n,e,t){return mn(n*e,Gg,Math.max(520,Zp(t)-gi,n))}function yh(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function N3(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],c=new Map,l=new Map;for(let{x:d,y:h,stand:f}of n)for(let[p,m]of f.entries()){let x=h+(p-(f.length-1)*.5)*r;for(let g of[0,1,-1,2,-2,3,-3,4,-4]){let u=mn(x+g*r,a,t-a);if(!yh(o,d-a,d+a,u,2)){o.push({left:d-a,right:d+a,cy:u}),c.set(m,u);break}}}if(s)for(let{x:d,stand:h,tag:f}of n){if(!f)continue;let p=h.map(v=>c.get(v)).filter(Number.isFinite),m=Math.min(...p)-r/2-13,x=Math.max(...p)+r/2+13,g=Math.min(e-8,32+Math.ceil(f.textContent.length*6.7)),u=[d,d-g,d-g/2].map(v=>mn(v,4,e-g-4));for(let v of[m,x,m-26,x+26,m-52,x+52]){if(v<11||v>t-11)continue;let b=u.find(y=>!yh(o,y,y+g,v));if(b!==void 0){o.push({left:b,right:b+g,cy:v}),l.set(f,{left:b,top:v-10});break}}}return{occupied:o,slots:c,tags:l}}function F3(n,e=!0){return e?1-en.smoothstep(n,12,25):1}function U3(n,e,t,i=!1){let s=ln(e.lat,e.lon).normalize();n.zoom=mn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(gi+r);let a=ln(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function O3(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Fe),{width:c,height:l}=e.canvas,d=n.getPixelRatio(),h=Math.min(1,Math.floor(a*d)/c,Math.floor(o*d)/l),f=h>=.6,p=Math.floor(c*h),m=Math.floor(l*h);try{return f?n.setViewport(0,0,p/d,m/d):n.setDrawingBufferSize(c,l,1),n.render(t,i),f?e.drawImage(n.domElement,0,n.domElement.height-m,p,m,0,0,c,l):e.drawImage(n.domElement,0,0),e.canvas}finally{f?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,d),n.getContext().isContextLost()||n.render(s,r)}}function B3(n,e,t,i){let s=new Map;return function(a,o,c,l=c){let d=Array.isArray(a);if(!d&&!s.size)return!1;for(let[f,p]of s)(!d||!a.some(m=>m.id===f))&&(p.remove(),s.delete(f));if(!d)return!1;let h=[];for(let{id:f,name:p,lat:m,lon:x,suggested:g}of a){let u=s.get(f);u||(u=n.ownerDocument.createElement("button"),u.type="button",u.className="wf-map-stop"+(g?" suggested":""),u.style.position="absolute",u.style.pointerEvents="auto",u.onclick=()=>{!u.disabled&&s.get(f)===u&&i?.(f)},s.set(f,u),n.appendChild(u)),u.textContent!==p&&(u.textContent=p);let v=ln(m,x,1),{x:b,y,z:_}=e(v),M=_>-1&&_<1&&b>=0&&b<=o&&y>=0&&y<=c&&t(v);if(u.disabled=!M,u.style.visibility=M?"visible":"hidden",M){let R=o<140?b:mn(b,66,o-66),k=Math.min(c,l)-21,w=mn(y,21,k),T=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(N=>Math.round(w+N)).find(N=>N>=21&&N<=k&&!h.some(S=>Math.abs(R-S.x)<129&&Math.abs(N-S.y)<41));if(T==null){u.disabled=!0,u.style.visibility="hidden";continue}h.push({x:R,y:T}),u.style.left=Math.round(R)+"px",u.style.top=T+"px";let C=T-y;u.style.setProperty?.("--stop-distance",Math.hypot(b-R,C)+"px"),u.style.setProperty?.("--stop-angle",Math.atan2(-C,b-R)+"rad")}}return!0}}function z3(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function Wg(n,e,t={}){let i=z3(),s;try{s=new ls({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(V){let q=document.createElement("div");return q.className="world-fallback",q.setAttribute("role","status"),q.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",q.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild(q),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(V)}),destroy(){q.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=Xt,s.toneMapping=Gi,s.toneMappingExposure=1.22;let a=new Ai,o=new Ai,c=new Kt(43,16/9,.1,500),l=S3(o),d=E3(o),h,f=new wt;a.add(f);let p=T3(f),m=new Kt(43,1,.002,1800),x=document.createElement("div");x.className="world-labels",x.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(x);let g=!1,u=!1,v=0,b=null,y=null,_=performance.now(),M=60,R=Date.parse(e.epoch),k=Number.isFinite(R)?R:Date.UTC(2026,0,1),w={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},T=new Set,C=Hg(8,28,47),N=Hg(0,0,0);T.add(C),T.add(N);let S={dayMap:{value:C},nightMap:{value:N},cloudMap:{value:N},sunDir:{value:bh(k,0)},time:{value:0},transit:{value:!1}},A=Lg(e.weather),P=window.matchMedia("(prefers-reduced-motion: reduce)");Object.assign(S,A.uniforms),T.add(A.uniforms.wxField.value),S.pacificMap={value:C},S.pacificReady={value:0},S.reliefMap={value:I3()},T.add(S.reliefMap.value),S.coastMap={value:Ng()||N},T.add(S.coastMap.value);let U=new nl,F=new URL("./assets/",document.baseURI);function O(V,q,te,ce=!1){U.load(window.CA_EMBEDDED?.[V]||new URL(V,F).href,ve=>{if(g){ve.dispose();return}ce&&(ve.colorSpace=Xt),q==="night"&&(ve.format=ar),ve.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),ve.wrapS=q==="pacific"?Si:qn,q==="pacific"&&(S.pacificReady.value=1),T.add(ve),te.value=ve,w[q]="ready",i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.(w.day==="ready"?"Select an aircraft to task it \xB7 Select a satellite or an airborne aircraft to open its sensor":"Loading Earth imagery")},void 0,()=>{if(!g){if(V==="earth-lights.jpg"){O("earth-lights-small.jpg",q,te);return}w[q]="unavailable",t.onStatus?.(q==="night"?"Night lights unavailable":`${q==="day"?"Earth":q} imagery unavailable \u2014 procedural fallback`)}})}O("earth-day.jpg","day",S.dayMap,!0),O("earth-pacific.jpg","pacific",S.pacificMap,!0);let H=C3(s.capabilities.maxTextureSize,navigator.deviceMemory);O(H,"night",S.nightMap),O("earth-clouds.png","clouds",S.cloudMap);let z=Ug(),$=new fi(gi,192,128),xe=new fi(gi+.12,144,96),Y=[[100.3,.4],[101.3,.13]].map(([V,q])=>({geometry:new fi(V,128,80),strength:q}));function re(V,q,te){q.tracking={value:te},q.cloudShadow={value:1};let ce=new wt;ce.name=te?"Blue Marble globe":"Earth photography",ce.renderOrder=-3;let ve=te?{vertexShader:Xp}:{vertexShader:Og,defines:{CAMERA_EARTH:1}};q.centerU={value:.5};let Oe=new ht(te?$:z,new Qt({...ve,uniforms:q,fragmentShader:k3}));Oe.frustumCulled=te,ce.add(Oe);let Xe=new wt,lt={value:1};Xe.renderOrder=-3;for(let{geometry:Ne,strength:Ye}of Y)Xe.add(new ht(Ne,new Qt({uniforms:{sunDir:q.sunDir,strength:{value:te?Ye*1.34:Ye},atmosphereFade:lt},vertexShader:Xp,fragmentShader:P3,transparent:!0,side:Dn,depthWrite:!1,blending:ss})));let nt={centerU:q.centerU,cloudMap:q.cloudMap,reliefMap:q.reliefMap,sunDir:q.sunDir,time:q.time,opacity:{value:.76}};te||Object.assign(nt,A.uniforms);let We=new ht(te?xe:z,new Qt({...ve,uniforms:nt,fragmentShader:L3,transparent:!0,depthWrite:!1}));return We.frustumCulled=te,te||(We.renderOrder=1),ce.add(Xe,We),V.add(ce),{group:ce,clouds:We,atmosphere:Xe,atmosphereFade:lt,opacity:nt.opacity}}let{atmosphere:Le}=re(o,S,!1),j={...S,time:{value:0},sunDir:{value:bh(k,0)},transit:{value:!1}},ie=re(a,j,!0);function Z(V,q=v,te=1,ce=!1,ve=null){if(g||u||!V||!Number.isFinite(q))return null;let Oe=V.route?.length?xr(V.route,q):V;if(!Number.isFinite(Oe.lat)||!Number.isFinite(Oe.lon))return null;h||(h=document.createElement("canvas"),h.width=1440,h.height=810);let Xe=h.getContext("2d",{alpha:!1});return Xe?(U3(c,Oe,te,ce),S.transit.value=ce,S.centerU.value=Oe.lon/360+.5,Le.visible=!ce,A.update(q,P.matches),S.time.value=q,S.sunDir.value.copy(bh(k,q)),ce&&d(c,S.sunDir.value),l(c,ce?ve:null,1.4),i.invalidate(),O3(s,Xe,o,c,a,m)):null}let ue=X0();T.add(ue);let Me={atlas:{value:ue},sunDir:j.sunDir,spacing:{value:1}},Ue=new ht($,new Qt({uniforms:Me,vertexShader:Xp,fragmentShader:Y0,transparent:!0,blending:Gc,blendSrc:$c,blendDst:Wc}));Ue.renderOrder=-2,a.add(Ue);let me=new Ri(16773335,2.8);a.add(me,new il(7575484,.7));let Te=$g(e.seed||42),Q=[],be=[];for(let V=0;V<3400;V++){let q=Te()*2-1,te=Te()*Math.PI*2,ce=650+Te()*300;Q.push(Math.sqrt(1-q*q)*Math.cos(te)*ce,q*ce,Math.sqrt(1-q*q)*Math.sin(te)*ce);let ve=.2+Te()*.65;be.push(ve*.75,ve*.84,ve)}let ge=new _t;ge.setAttribute("position",new at(Q,3)),ge.setAttribute("color",new at(be,3));let Ie=new Vo(ge,new La({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(Ie);let B=[],Ze=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[V,q,te,ce]of Ze){let ve=document.createElement("div");ve.textContent=V,ve.style.cssText=`position:absolute;left:0;top:0;color:${ce?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${ce?12:10}px system-ui;letter-spacing:${ce?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,x.appendChild(ve),B.push({el:ve,pos:ln(q,te,4),large:ce})}let Ce=!1,ee=B3(x,D,Gs,t.onPickStop),ae=[...e.assets||[],...e.satellites||[]].filter((V,q,te)=>V.route?.length&&te.findIndex(ce=>ce.id===V.id)===q),L=new wt;a.add(L);let I=Rg(L,ae,ln),W=new Map,oe=new Map,we=new wt;a.add(we);for(let V of ae){let q=zg[V.side]||zg.neutral,te=document.createElement("div");te.textContent=V.side==="red"?y3(e,V.id):Qa(V),V.side==="blue"&&(te.className="wf-source-tag",te.setAttribute("aria-label",Qa(V)),te.title=(V.roster?.type||Qa(V))+" \xB7 Open live camera"),te.role="button",te.tabIndex=0;let ce=()=>{!Ce&&ze(V)&&t.onSelect?.(V.id)};te.onclick=ce,te.onkeydown=Ye=>{(Ye.key==="Enter"||Ye.key===" ")&&(Ye.preventDefault(),Ye.stopPropagation(),ce())},te.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new tt(q).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,x.appendChild(te);let ve=document.createElement("span"),Oe=V.side==="blue"&&["aircraft","drone"].includes(V.kind),Xe=!!w3(V);if(Oe||Xe){if(Oe&&V.home&&!oe.has(V.home.id)){let Ye=document.createElement("span");Ye.className="wf-airfield",Ye.textContent=V.home.name.split(" (")[0],Ye.hidden=!0,x.appendChild(Ye),oe.set(V.home.id,Ye)}ve.className=Xe?"wf-aircraft-pin red":"wf-aircraft-pin blue",ve.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",ve.innerHTML=Xe?_3("100%"):lr(V,"100%"),ve.firstElementChild.style.display="block"}else ve.className="wf-position "+V.side;ve.setAttribute("aria-hidden","true"),ve.style.display="none",x.appendChild(ve);let lt=new _t;lt.setAttribute("position",new fn(new Float32Array(291),3));let nt=new ns(lt,new ci({color:q,opacity:.5,transparent:!0,depthWrite:!1}));nt.frustumCulled=!1,we.add(nt);let We=new _t;We.setAttribute("position",new fn(new Float32Array(543),3));let Ne=new ns(We,new ci({color:q,opacity:.16,transparent:!0,depthWrite:!1}));Ne.frustumCulled=!1,Ne.visible=!1,we.add(Ne),W.set(V.id,{asset:V,label:te,pin:ve,aircraft:Oe,fighter:Xe,trail:nt,orbit:Ne,p:new G,lastTrailTime:-1/0,screen:null})}let de,Ge=document.createElement("span");Ge.className="wf-pair-tag",Ge.textContent="OPFOR  \xD7 2",Ge.hidden=!0,x.appendChild(Ge);let ke=new wt;a.add(ke);let qe=e.weather?.box?e.weather:null,st=()=>{};if(qe){let[V,q]=qe.box.lon,[te,ce]=qe.box.lat,ve=138,Oe=126,Xe=document.createElement("canvas");Xe.width=ve,Xe.height=Oe;let lt=Xe.getContext("2d"),nt=lt.createImageData(ve,Oe),We=new zn(Xe);We.colorSpace=Xt,We.minFilter=We.magFilter=Ut,T.add(We);let Ne=46,Ye=42,dt=[],Vt=[],Kn=[];for(let zt=0;zt<=Ye;zt++)for(let Et=0;Et<=Ne;Et++){let _e=ln(ce+(te-ce)*zt/Ye,V+(q-V)*Et/Ne,9);dt.push(_e.x,_e.y,_e.z),Vt.push(Et/Ne,1-zt/Ye)}for(let zt=0;zt<Ye;zt++)for(let Et=0;Et<Ne;Et++){let _e=zt*(Ne+1)+Et,pt=_e+Ne+1;Kn.push(_e,pt,_e+1,_e+1,pt,pt+1)}let hn=new _t;hn.setAttribute("position",new at(dt,3)),hn.setAttribute("uv",new at(Vt,2)),hn.setIndex(Kn);let ii=new ht(hn,new Xn({map:We,transparent:!0,depthWrite:!1,opacity:.9}));ii.renderOrder=-1,ke.add(ii);let Ct=[[te,V],[te,q],[ce,q],[ce,V],[te,V]].flatMap(([zt,Et],_e,pt)=>{if(!_e)return[];let[Rt,Wt]=pt[_e-1];return Array.from({length:24},(wi,Qn)=>ln(Rt+(zt-Rt)*Qn/23,Wt+(Et-Wt)*Qn/23,9))});ke.add(Vg(Ct,12575978,.22,!0));let bn=-1;st=zt=>{let Et=Math.floor(zt/600);if(Et===bn)return;bn=Et;let _e=Et/6;for(let pt=0;pt<Oe;pt++)for(let Rt=0;Rt<ve;Rt++){let Wt=gr(qe,ce+(te-ce)*(pt+.5)/Oe,V+(q-V)*(Rt+.5)/ve,_e),wi=4*(pt*ve+Rt),Qn=236,Fi=241,si=243,Mr=255*mn((Wt-.12)/.5,0,1)*.8;if(Wt>.62){let _i=mn((Wt-.62)/.2,0,1);Qn=120+115*_i,Fi=205+20*_i,si=110-50*_i,Mr=215}if(Wt>.86){let _i=mn((Wt-.86)/.1,0,1);Qn=235,Fi=70-30*_i,si=60+130*_i,Mr=235}Mr*=mn(Math.min(Rt,ve-1-Rt,pt,Oe-1-pt)/7,0,1),nt.data[wi]=Qn,nt.data[wi+1]=Fi,nt.data[wi+2]=si,nt.data[wi+3]=Mr}lt.putImageData(nt,0,0),We.needsUpdate=!0,i.invalidate()}}let Ae=[],Be=Ig(a,x,ln,t.onSite),Je=new wt;a.add(Je);let Qe=(e.pirs||[]).map(V=>{let q=new wt;q.position.copy(ln(V.lat,V.lon,4)),q.quaternion.setFromUnitVectors(new G(0,0,1),q.position.clone().normalize());let te=.65,ce=new ht(new Hi(te,te+.018,80),new Xn({color:15848096,transparent:!0,opacity:.5,side:an,depthWrite:!1}));q.add(ce);let ve=new ht(new Hi(.06,.09,32),ce.material.clone());return q.add(ve),Je.add(q),{pir:V,group:q,ring:ce}}),De=new ht(new Hi(.85,.9,80),new Xn({color:16777215,transparent:!0,opacity:.7,side:an,depthWrite:!1}));De.visible=!1,a.add(De);let ut=new wt;a.add(ut);let X=[];function $e(){let V=e.collections||[];if(!(X.length<=V.length&&X.every((te,ce)=>te.collection.id===V[ce]?.id))){for(let te of X)for(let ce of[te.mesh,te.line])ut.remove(ce),ce.geometry.dispose(),ce.material.dispose();X.length=0}for(let te=0;te<X.length;te++)X[te].collection=V[te];if(X.length!==V.length)for(;X.length<V.length;){let te=V[X.length],ce=new Xn({color:9431279,transparent:!0,opacity:.075,side:an,depthWrite:!1,blending:ss}),ve=new ht(new qo(1,1,48,1,!0),ce);ve.visible=!1,ut.add(ve);let Oe=Vg([new G,new G],10809343,.5);Oe.visible=!1,ut.add(Oe),X.push({collection:te,mesh:ve,line:Oe})}}$e();let Pe=Bg(e,v),ze=V=>V&&(V.side==="red"?Pe.has(V.id):!b3(e,V.id,v));function Re(){let V=ae.filter(q=>q.side==="red"&&ze(q));return V.length?V:ae.filter(ze)}let he=Yp(m.aspect),ye={...he},et="theatre",bt=1,gt=1,Ht=null,Nn=performance.now();m.position.copy(ln(23,118,3900)),m.lookAt(ln(13,115));function oa(V){et=["theatre","orbital","surface","globe","director"].includes(V)?V:"theatre",Nn=performance.now(),Ht=et==="surface"?ze(W.get(b)?.asset)?b:Re()[0]?.id:null,et==="globe"&&Object.assign(ye,{lat:18,lon:115,range:Zp(m.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),et==="orbital"&&Object.assign(ye,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),et==="theatre"&&Object.assign(ye,Yp(m.aspect)),et==="surface"&&Object.assign(ye,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function ao(V,q=!0){if(V==null){b=null,Ht=null;return}if(!ze(W.get(V)?.asset))return;if(b=V,!q){Ht!==V&&(Ht=null);return}Ht=V;let te=W.get(V),ce=xr(te.asset.route,v);Object.assign(ye,{lat:ce.lat,lon:ce.lon,targetAlt:ce.alt||0,origin:0,range:9,tilt:.43}),et="focus",Nn=performance.now()}oa("theatre");function Hs(){i.invalidate(),bt=Math.max(1,n.clientWidth),gt=Math.max(1,n.clientHeight),s.setSize(bt,gt,!1),m.aspect=bt/gt,m.updateProjectionMatrix(),et==="theatre"&&ye.lon===125&&(ye.range=Yp(m.aspect).range),et==="globe"&&ye.origin===1&&(ye.range=Zp(m.aspect))}let Fl=new ResizeObserver(Hs);Fl.observe(n),Hs(),Object.assign(he,ye);let rn=null,Di=null,yi=!1;function Vs(V){et==="director"&&(et="focus"),Nn=performance.now();let q=Math.max(Gg,ye.range-ye.origin*gi);if(ye.origin=0,ye.range=D3(q,V,m.aspect),Ht&&ye.range>q){let te=Math.max(0,1.4-.25*Math.log(Math.max(1,ye.range)));ye.tilt=Math.min(ye.tilt,te)}}function oo(V){if(V.button!==0||Di||rn?.id===V.pointerId)return;let q={x:V.clientX,y:V.clientY,startX:V.clientX,startY:V.clientY,id:V.pointerId};yi=!!rn,rn?Di=q:rn=q,r.setPointerCapture(V.pointerId)}function lo(V){if(!rn)return;if(Di){let ce=V.pointerId===rn.id?rn:Di;if(ce.id!==V.pointerId)return;let ve=ce===rn?Di:rn,Oe=Math.max(12,Math.hypot(ce.x-ve.x,ce.y-ve.y));ce.x=V.clientX,ce.y=V.clientY;let Xe=Math.max(12,Math.hypot(ce.x-ve.x,ce.y-ve.y));Oe!==Xe&&Vs(Oe/Xe);return}if(rn.id!==V.pointerId)return;let q=V.clientX-rn.x,te=V.clientY-rn.y;if(Math.hypot(V.clientX-rn.startX,V.clientY-rn.startY)>4&&(yi=!0),yi)if(Nn=performance.now(),et==="director"&&(et="focus"),V.shiftKey||Ht&&ye.range<12)ye.heading-=q*.006,ye.tilt=mn(ye.tilt+te*.006,0,1.4);else{Ht=null;let ce=mn(ye.range/320,.001,.25);ye.lon-=q*ce,ye.lat=mn(ye.lat+te*ce,-85,85)}rn.x=V.clientX,rn.y=V.clientY}function Ni(V){if(rn?.id===V.pointerId)rn=Di;else if(Di?.id!==V.pointerId)return;if(Di=null,r.hasPointerCapture(V.pointerId)&&r.releasePointerCapture(V.pointerId),!Ce&&!yi&&V.type==="pointerup"){let q=r.getBoundingClientRect(),te=V.clientX-q.left,ce=V.clientY-q.top,ve=null,Oe=24;for(let Xe of W.values())if(Xe.screen&&ze(Xe.asset)){let lt=Math.hypot(Xe.screen.x-te,Xe.screen.y-ce);lt<Oe&&(ve=Xe,Oe=lt)}ve&&(b=ve.asset.id,t.onSelect?.(b))}}function co(V){V.preventDefault();let q=V.deltaMode===1?16:V.deltaMode===2?gt:1;V.deltaY&&Vs(Math.exp(mn(V.deltaY*q*(V.ctrlKey?.01:.0025),-.28,.28)))}function _r(){!Ce&&b&&ao(b)}function ho(V){if(V.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(V.key)&&(V.preventDefault(),Nn=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(V.key)&&V.stopPropagation();let q=mn(ye.range/50,.02,4);V.key==="ArrowLeft"&&(ye.lon-=q),V.key==="ArrowRight"&&(ye.lon+=q),V.key==="ArrowUp"&&(ye.lat=mn(ye.lat+q,-85,85)),V.key==="ArrowDown"&&(ye.lat=mn(ye.lat-q,-85,85)),V.key==="+"&&Vs(.8),V.key==="-"&&Vs(1.25),V.key==="Escape"&&oa("theatre")}function fo(V){V.preventDefault(),u=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function Ul(){u=!1,i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",oo),r.addEventListener("pointermove",lo),r.addEventListener("pointerup",Ni),r.addEventListener("pointercancel",Ni),r.addEventListener("lostpointercapture",Ni),r.addEventListener("wheel",co,{passive:!1}),r.addEventListener("dblclick",_r),r.addEventListener("keydown",ho),r.addEventListener("webglcontextlost",fo),r.addEventListener("webglcontextrestored",Ul);let po=new G,la=new G,Ol=new G;function $h(V,q){let te=et==="director"?Re():[],ce=te.length>0;if(ce){let Ye=v/1800,dt=Ye%1;Ht=te[Math.floor(Ye)%te.length].id,Object.assign(ye,{origin:0,range:13+4*Math.cos(dt*Math.PI),heading:.52+1.9*dt+Math.floor(Ye)*2.4,tilt:.74-.27*Math.sin(dt*Math.PI)})}if(Ht&&W.has(Ht)){let Ye=xr(W.get(Ht).asset.route,v);ye.lat=Ye.lat,ye.lon=Ye.lon,ye.targetAlt=Math.max(.25,Ye.alt||0),(ce||he.range<12)&&(he.lat=Ye.lat,he.lon=Ye.lon,he.targetAlt=ye.targetAlt)}!ce&&q.cinematic&&!rn&&performance.now()-Nn>5e3&&(ye.heading+=V*.025);let ve=ce?1:1-Math.exp(-V*5.4);for(let Ye of["lat","range","tilt","targetAlt","origin"])he[Ye]+=(ye[Ye]-he[Ye])*ve;let Oe=ye.heading-he.heading;he.heading+=Math.atan2(Math.sin(Oe),Math.cos(Oe))*ve;let Xe=((ye.lon-he.lon+180)%360+360)%360-180;he.lon+=Xe*ve;let lt=ln(he.lat,he.lon).normalize(),nt=new G(-Math.sin(he.lon*jr),0,-Math.cos(he.lon*jr)),Ne=new G().crossVectors(lt,nt).normalize().clone().multiplyScalar(Math.cos(he.heading)).addScaledVector(nt,Math.sin(he.heading));po.copy(lt).multiplyScalar((gi+he.targetAlt*jp)*(1-he.origin)),la.copy(po).addScaledVector(lt,he.range*Math.cos(he.tilt)).addScaledVector(Ne,-he.range*Math.sin(he.tilt)),la.length()<gi+.025&&la.setLength(gi+.025),m.position.copy(la),Ol.copy(lt).multiplyScalar(Math.sin(he.tilt)).addScaledVector(Ne,Math.cos(he.tilt)).normalize(),m.up.copy(Ol),m.lookAt(po),m.updateMatrixWorld(),m.near=.1,m.updateProjectionMatrix()}function Gs(V){let q=V.clone().sub(m.position),te=q.length();q.divideScalar(te||1);let ce=m.position.dot(q),ve=m.position.lengthSq()-gi*gi,Oe=ce*ce-ve;if(Oe<0)return!0;let Xe=-ce-Math.sqrt(Oe);return Xe<0||Xe>te-.06}function D(V){let q=V.clone().project(m);return{x:(q.x+1)*bt/2,y:(-q.y+1)*gt/2,z:q.z}}function J(V,q,te,ce){let ve=V.asset.kind==="satellite",Oe=ve&&ce&&!V.orbit.visible;if(V.trail.visible=te,V.orbit.visible=ve&&ce,!(te||V.orbit.visible))return;if(!Oe&&Math.abs(q-V.lastTrailTime)<(ve?3:15)){if(ve&&te){let nt=V.trail.geometry.attributes.position,We=nt.count-1,{x:Ne,y:Ye,z:dt}=V.p;(nt.getX(We)!==Math.fround(Ne)||nt.getY(We)!==Math.fround(Ye)||nt.getZ(We)!==Math.fround(dt))&&(nt.setXYZ(We,Ne,Ye,dt),nt.needsUpdate=!0)}return}V.lastTrailTime=q;let Xe=ve?1800:V.asset.kind==="aircraft"?3600:18e3,lt=V.trail.geometry.attributes.position;for(let nt=0;nt<=96;nt++){let We=xr(V.asset.route,Math.max(0,q-Xe*(1-nt/96)));ln(We.lat,We.lon,Math.max(1.5,We.alt||0),Us),lt.setXYZ(nt,Us.x,Us.y,Us.z)}if(lt.needsUpdate=!0,V.orbit.visible){let nt=V.orbit.geometry.attributes.position;for(let We=0;We<=180;We++){let Ne=xr(V.asset.route,mn(q-2800+We/180*5600,0,e.duration||86400));ln(Ne.lat,Ne.lon,Ne.alt||0,Us),nt.setXYZ(We,Us.x,Us.y,Us.z)}nt.needsUpdate=!0}}function pe(V){$e();for(let q of X){let te=q.collection,ce=te.start??te.t??te.requested??0,ve=W.get(te.asset||te.asset_id)?.asset.sensor,Oe=te.scan_end??Math.min(te.completed_at??te.end??ce+40,ce+(ve==="EO"?20:ve==="SAR"?25:40)),Xe=W.get(te.asset||te.asset_id),lt=(e.pirs||[]).find(Kn=>Kn.id===(te.pir||te.pir_id)),nt=!!Xe&&!!lt&&ze(Xe.asset)&&!qp(Xe.asset,V)&&!v3(Xe.asset,V)&&V>=ce&&V<=Oe;if(q.mesh.visible=q.line.visible=nt,!nt)continue;let We=Xe.p,Ne=ln(lt.lat,lt.lon,1),Ye=We.clone().sub(Ne),dt=Ye.length();q.mesh.position.copy(We).add(Ne).multiplyScalar(.5),q.mesh.quaternion.setFromUnitVectors(R3,Ye.normalize()),q.mesh.scale.set(.6,dt,.6);let Vt=q.line.geometry.attributes.position;Vt.setXYZ(0,We.x,We.y,We.z),Vt.setXYZ(1,Ne.x,Ne.y,Ne.z),Vt.needsUpdate=!0,q.line.geometry.computeBoundingSphere(),q.mesh.material.opacity=.045+.035*Math.sin((V-ce)*.1)**2}}function le(V,q={}){if(g||u)return;v=mn(Number.isFinite(V)?V:0,0,e.duration||86400);let te=performance.now(),ce=Math.min(.1,Math.max(.001,(te-_)/1e3));_=te,M+=(1/ce-M)*.035;let ve=q.quality||"high";if(y!==ve&&(y=ve,s.setPixelRatio(Math.min(window.devicePixelRatio||1,y==="low"?1:y==="medium"||y==="balanced"?1.4:1.8)),Hs()),Me.sunDir.value.copy(bh(k,v)),me.position.copy(Me.sunDir.value).multiplyScalar(400),j.time.value=v,Pe=q.contacts||Bg(e,v),b&&!ze(W.get(b)?.asset)&&(b=null),Ht&&!ze(W.get(Ht)?.asset)&&(Ht=null,et!=="director"&&oa("theatre")),$h(ce,q),!i.changed(v,he,b,q))return;let Oe=F3(he.range,w.day==="ready");Ue.visible=Oe>0,Ue.material.blendAlpha=Oe,ie.group.visible=Oe<1,ie.atmosphereFade.value=1-Oe,ie.clouds.visible=q.weather!==!1&&!qe,ie.opacity.value=.54+.24*en.smoothstep(he.range,54,195),j.cloudShadow.value=ie.clouds.visible?ie.opacity.value/.78:0,ke.visible=q.weather!==!1&&!q.cinematic,ke.visible&&st(v),Ce=ee(q.stops,bt,gt,q.stopPanel?.offsetTop),Me.spacing.value=Math.log(he.range*.078)/Math.log(5),we.visible=ut.visible=!q.cinematic;let Xe=!Ce&&q.encounters!==!1?A3(e,null,v):null,lt=Xe?.event.asset,nt=0,We=W.get(lt),Ne=We?xr(We.asset.route,v):null,Ye=Ne&&ln(Ne.lat,Ne.lon,Math.max(.25,Ne.alt||0)),dt=p(Ye,Xe,he.range),Vt;if(dt&&q.labels!==!1&&!q.cinematic&&Gs(dt)){let _e=D(dt);_e.z>-1&&_e.z<1&&_e.x>0&&_e.x<bt&&_e.y>0&&_e.y<gt&&(Vt=_e,Ge.style.left=Math.round(_e.x)+"px",Ge.style.top=Math.round(_e.y)+"px")}Ge.hidden=!Vt;let Kn=({asset:_e})=>_e.id===lt?0:_e.side==="blue"?_e.kind==="satellite"?2:1:_e.id===b?3:_e.side==="red"?4:5,hn=Array.from(W.values()).sort((_e,pt)=>Kn(_e)-Kn(pt)||_e.asset.id.localeCompare(pt.asset.id)),ii=new Map;for(let _e of oe.values())_e.hidden=!0;for(let _e of hn)if(qp(_e.asset,v)){let pt=_e.asset.home.id;ii.has(pt)||ii.set(pt,[]),ii.get(pt).push(_e)}let Ct=[];for(let[_e,pt]of ii){let{lat:Rt,lon:Wt}=pt[0].asset.home,wi=ln(Rt,Wt,.25),{x:Qn,y:Fi,z:si}=D(wi);si>-1&&si<1&&Qn>0&&Qn<bt&&Fi>0&&Fi<gt&&Gs(wi)&&Ct.push({x:Qn,y:Fi,stand:pt,tag:oe.get(_e)})}let{slots:bn,tags:zt,occupied:Et}=N3(Ct,bt,gt,Mp(he.range),!Ce&&q.labels!==!1&&!q.cinematic);for(let[_e,{left:pt,top:Rt}]of zt)_e.hidden=!1,_e.style.left=Math.round(pt)+"px",_e.style.top=Math.round(Rt)+"px";for(let _e of hn){if(!ze(_e.asset)){_e.trail.visible=_e.orbit.visible=!1,_e.pin.style.display=_e.label.style.display="none",_e.screen=null;continue}let pt=qp(_e.asset,v);_e.aircraft&&pt!==_e.parked&&(_e.parked=pt,_e.label.classList.toggle("wf-parked",pt),_e.label.title=(_e.asset.roster?.type||Qa(_e.asset))+" \xB7 "+(pt?"Parked at "+_e.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Rt=xr(_e.asset.route,v);ln(Rt.lat,Rt.lon,Math.max(.25,Rt.alt||0),_e.p),J(_e,v,!pt&&_e.asset.side!=="red"&&q.trails!==!1,q.orbits!==!1);let Wt=D(_e.p),wi=Wt.z>-1&&Wt.z<1&&Wt.x>0&&Wt.x<bt&&Wt.y>0&&Wt.y<gt&&Gs(_e.p);if(pt&&bn.has(_e)&&(Wt.y=bn.get(_e)),_e.screen=wi?Wt:null,_e.pin.style.display=wi?"block":"none",_e.label.style.display="none",!wi)continue;let Qn=Math.round(Wt.x),Fi=Math.round(Wt.y),si=12;if(_e.aircraft||_e.fighter){let Sr=(_e.fighter?M3:Mp)(he.range),mo=Er=>{let ju=xr(_e.asset.route,Er);return D(ln(ju.lat,ju.lon,Math.max(.25,Rt.alt||0),Us))},vs=pt?-35:q0(mo(v-.5),mo(v+.5));_e.pin.style.width=_e.pin.style.height=Sr+"px",_e.pin.style.transform=`translate(${Qn-Sr/2}px,${Fi-Sr/2}px) rotate(${vs}deg)`,si=Sr/2+4}else _e.pin.style.transform=`translate(${Qn-4}px,${Fi-4}px) rotate(45deg)`;if(Ce||q.cinematic||q.labels===!1||nt>=20)continue;let Mr=_e.asset.side==="blue",_i=(pt&&bt>550?71:20)+Math.ceil(_e.label.textContent.length*7.5),tx=Mr?[0,-26,26,-52,52,-78,78]:[0,26,-26],uo;for(let Sr of tx){for(let mo of[1,-1]){let vs=Qn+(mo===1?si:-si-_i),Er=Fi+Sr;if(!(vs<0||vs+_i>bt||Er<12||Er>gt-12)&&!(Vt&&!Mr&&Math.abs(vs+_i/2-Vt.x)<94&&Math.abs(Er-(Vt.y-14))<75)&&!yh(Et,vs,vs+_i,Er,2)){uo={left:vs,cy:Er,right:vs+_i,side:mo,dy:Sr};break}}if(uo)break}if(!uo)continue;let{left:nx,cy:ix,dy:Xu,side:Yu}=uo;_e.label.style.display="block",_e.label.style.transform="translate("+nx+"px,"+(ix-10)+"px)",_e.label.style.setProperty("--pin-side",Yu===1?"0%":"100%"),_e.label.style.setProperty("--pin-line",Math.hypot(si,Xu)-(_e.aircraft||_e.fighter?si-4:4)+"px"),_e.label.style.setProperty("--pin-angle",Math.atan2(-Xu,-Yu*si)+"rad"),Et.push(uo),nt++,_e.label.style.opacity=_e.asset.side==="red"||b===_e.asset.id?"1":".91"}de&&de!==We&&(de.label.classList.remove("wf-airborne"),de.label.textContent=Qa(de.asset)),de=We?.asset.side==="blue"?We:null,lt&&We?.asset.side==="blue"&&!We.label.classList.contains("wf-airborne")&&(We.label.classList.add("wf-airborne"),We.label.textContent=Qa(We.asset)),I(v,q.coverage!==!1&&!q.cinematic,W,e),Be(q.sites,{project:D,visibleFromCamera:Gs,width:bt,height:gt,hidden:!!q.cinematic||Ce,occupied:Et,labels:q.labels!==!1});for(let _e of B){let pt=D(_e.pos),Rt=!q.cinematic&&q.labels!==!1&&he.range>9&&he.range<178&&pt.z<1&&Gs(_e.pos),Wt=_e.el.textContent.length*(_e.large?6:4.5);_e.el.style.display=Rt&&!yh(Et,pt.x-Wt,pt.x+Wt,pt.y)?"block":"none",Rt&&(_e.el.style.left=`${pt.x}px`,_e.el.style.top=`${pt.y}px`)}for(let{pir:_e,group:pt,ring:Rt}of Qe)pt.visible=!q.cinematic&&v>=(_e.issued||0)&&v<=(_e.deadline||e.duration||86400),Rt.material.opacity=.23+.1*Math.sin(v*.04);if(De.visible=!q.cinematic&&!!W.get(b)?.screen,De.visible){let _e=W.get(b);De.position.copy(_e.p),De.quaternion.copy(m.quaternion),De.scale.setScalar(_e.p.distanceTo(m.position)*12/gt),De.material.opacity=.55+.2*Math.sin(v*.4)}pe(v),s.render(a,m)}function se(V){if(g||!V||V.id!==e.id)return!1;e=V,i.invalidate();let q=new Map([...e.assets||[],...e.satellites||[]].map(te=>[te.id,te]));for(let[te,ce]of W)q.has(te)&&(ce.asset=q.get(te));for(let te of Qe)te.pir=(e.pirs||[]).find(ce=>ce.id===te.pir.id)||te.pir;return $e(),!0}function He(){if(g)return;g=!0,Fl.disconnect(),r.removeEventListener("lostpointercapture",Ni);for(let[te,ce]of[["pointerdown",oo],["pointermove",lo],["pointerup",Ni],["pointercancel",Ni],["wheel",co],["dblclick",_r],["keydown",ho],["webglcontextlost",fo],["webglcontextrestored",Ul]])r.removeEventListener(te,ce);let V=new Set,q=new Set;for(let te of[a,o])te.traverse(ce=>{ce.geometry&&V.add(ce.geometry);for(let ve of Array.isArray(ce.material)?ce.material:[ce.material])ve&&q.add(ve)});for(let te of V)te.dispose();for(let te of q)te.dispose();for(let te of T)te.dispose();s.dispose(),s.forceContextLoss(),r.remove(),x.remove()}function je(){let V=[L,we,ut,Je,De,ke,f],q="Coral-Sentry-"+et+"-"+Math.floor(v)+"s.png";return U0(s,a,m,q,V)}return{update:le,resize:Hs,setView:oa,focus:ao,setPayload:se,destroy:He,saveStill:je,renderCameraEarth:Z,diagnostics:()=>({webgl:!0,contextLost:u,textures:{...w},assets:W.size,collections:X.length,activeBeams:X.filter(V=>V.mesh.visible).length,view:et,selected:b,fps:Math.round(M),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((m.position.length()-gi)/jp),chartWeight:Ue.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var qg=35,H3=.6,V3=.08,G3=.95,$3=25,Xg=15,W3=35,Jp=n=>Math.max(0,Math.min(1,n)),Zn=(n,e=4)=>Math.round(n*10**e)/10**e;function Kp(n){let e=1;for(let t of n)e*=1-Jp(t);return 1-e}function wh(n,e,t,i=1,s=0){let r=[];for(let a of n){let o=ui(e,a),c=a.range_km,l=Jp((c-o+qg)/(2*qg));if(l<=0)continue;let d=Math.min(G3,(a.readiness??.7)+V3*s*(a.event?0:1)),h=1-H3*Math.min(1,o/c)**2,f=a.pk??.7,p=d*t*l*f*h*i;r.push({id:a.id,name:a.name,kind:a.kind||"sam",p:Zn(p),readiness:Zn(d,2),willingness:Zn(t,2),geometry:Zn(l,2),pk:f,rangeFactor:Zn(h,2),susceptibility:i,distanceKm:Math.round(o),rangeKm:Math.round(c),event:!!a.event})}return r.sort((a,o)=>o.p-a.p),{p:Zn(Math.min(.97,Kp(r.map(a=>a.p)))),parts:r}}function Yg(n){return n.parts.length?n.parts.map(t=>`${t.name} ${jt(t.p)} (ready ${t.readiness.toFixed(2)} \xD7 fire ${t.willingness.toFixed(2)} \xD7 in-envelope ${t.geometry.toFixed(2)} \xD7 pk ${t.pk.toFixed(2)} \xD7 range ${t.rangeFactor.toFixed(2)}`+(t.susceptibility!==1?` \xD7 aircraft ${t.susceptibility.toFixed(2)}`:"")+")").join("; ")+(n.parts.length>1?`; combined 1 \u2212 \u03A0(1 \u2212 p) = ${jt(n.p)}`:""):"outside every air-defence envelope"}var jg=n=>1-(1-n)**.5,Zg=n=>1-(1-n)**(1/12);function Jg(n,e,t){let i=[];for(let s of n){if(s.kind!=="asat_laser")continue;let r=cs(s,t).elevation,a=cs(e,t),o=cs(s,t),c=ui(e,s),l=(a.slantKm**2+o.slantKm**2-(2*6371.0088*Math.sin(c/6371.0088/2))**2)/(2*a.slantKm*o.slantKm),d=Math.acos(Math.max(-1,Math.min(1,l)))*180/Math.PI,h=Jp((r-Xg)/(W3-Xg)),f=Math.exp(-((d/$3)**2)),p=(s.risk??.3)*h*f;p>=.005&&i.push({id:s.id,name:s.name,p:Zn(p),siteP:s.risk??.3,elevation:Zn(r,1),mask:Zn(h,2),offAxis:Zn(d,1),falloff:Zn(f,3),distanceKm:Math.round(c)})}return i.sort((s,r)=>r.p-s.p),{p:Zn(Kp(i.map(s=>s.p))),parts:i}}function Kg(n,e){let t=[];for(let i of n){if(i.kind!=="asat_jammer")continue;let s=ui(i,e),r=i.reach_km||400,a=Math.exp(-((s/r)**2)),o=(i.risk??.2)*a;o>=.01&&t.push({id:i.id,name:i.name,p:Zn(o),siteP:i.risk??.2,distanceKm:Math.round(s),reachKm:Math.round(r),falloff:Zn(a,3)})}return t.sort((i,s)=>s.p-i.p),{p:Zn(Kp(t.map(i=>i.p))),parts:t}}function Qg(n,e){let t=Math.round(n*100),i=Math.round(e*100);if(t===i)return`unchanged at ${i}%`;if(t<=0)return`from 0% to ${i}%`;let s=Math.round((e-n)/n*100);return`from ${t}% to ${i}% (${s>0?"increased":"reduced"} by ${Math.abs(s)}%)`}var _h={};function e1(n,e,t=4){let i=n.stages;return e<=1?i[0]:e<=Math.max(2,Math.floor((t+1)/2))?i[1]:i[2]}function Qp(n,e){let t=e.observations,i=e1(n,e.turn,e.max_turn),s=x=>t.filter(g=>g.kind===x),r=s("own_activity"),a=x=>[...x].sort(),o=a(new Set(r.filter(x=>x.sensitivity==="high").map(x=>x.sector)));o.length||(o=a(new Set(r.map(x=>x.sector))));let c=a(new Set(r.map(x=>x.sector).filter(x=>!o.includes(x)))),l={};for(let x of s("aircraft_detection"))l[x.sector]=(l[x.sector]||0)+1;let d=s("base_recon"),h=a(new Set(d.flatMap(x=>x.reach||[]))),f=[];o.length&&f.push(`Main effort to protect: sector(s) ${o.join(", ")}.`+(c.length?` Lesser activity in ${c.join(", ")}.`:"")),Object.keys(l).length&&f.push("Adversary ISR aircraft were detected over "+Object.entries(l).sort().map(([x,g])=>`${x} (${g} time${g>1?"s":""})`).join(", ")+".");for(let x of d)f.push(`Reconnaissance of ${x.name}: ${(x.ready||[]).join(", ")||"nothing"} ready to fly; within reach of sector(s) ${(x.reach||[]).join(", ")||"none"}.`);let p=a(new Set(s("comms_observed").map(x=>x.channel)));p.length&&f.push(`His reports have been observed moving on: ${p.join(", ")}.`);let m=s("public_pass").length;return m&&f.push(`${m} satellite pass(es) over the area this period are predictable from public orbits.`),{stage:i.key,stageName:i.name,intent:i.intent,mainEffort:o,otherActivity:c,detections:l,threatened:h,lines:f}}function q3(n,e){let{observations:t,turn:i}=e,s=Qp(n,e),r=e1(n,i,e.max_turn),a=new Set(s.mainEffort),o=new Set(s.otherActivity),c=s.detections,l=(u,v=1,b=.7,y=.45)=>a.has(u)?v:o.has(u)?b:y,d=Object.fromEntries(t.filter(u=>u.kind==="own_sector").map(u=>[u.sector,u])),h=Object.fromEntries(t.filter(u=>u.kind==="own_activity").map(u=>[u.sector,u])),f=t.filter(u=>u.kind==="own_history"),p=(u,v)=>Math.max(-9,...f.filter(b=>b.action===u&&b.target===v).map(b=>b.turn_used)),m=i>=(e.max_turn??4),x=[];function g(u,v,b,y,_){let M=n.moves[u];if(!M||y<=0)return;let R=M.family==="posture"?r.posture:r[M.family];if(n.delayed.includes(u)&&m)return;let k=p(u,v)===i-1?.55:1;x.push({type:u,target:v,provenance:b,score:Math.round(y*R*k*1e3)/1e3,principle:M.principle,rationale:n.principles[M.principle].title.split(":")[0]+": "+_})}for(let u of t)if(u.kind==="public_pass"){let v=u.sector,b=(u.sensor||"EO")==="EO",y=l(v),_=u.national?1.15:1;b&&d[v]&&g("DECEPTION",v,(h[v]||d[v]).obs_id,.95*y,`an optical satellite (${u.asset}) passes over sector ${v} at ${u.time||"a known time"}; cover the activity there`),b||g("DOWNLINK_DEGRADATION",u.asset,u.obs_id,.8*y*_,`radar sees through camouflage, so delay what ${u.asset} collects over sector ${v}`),g("SAT_INTERRUPTION",u.asset,u.obs_id,.7*y*_,`${u.asset} is a key sensor node over sector ${v}; take it out of the system`)}else if(u.kind==="aircraft_detection"){let v=u.sector,b=l(v,1,.8,.6)*(1+.2*((c[v]||1)-1));g("AIRBORNE_DENIAL",v,u.obs_id,.9*b,`ISR aircraft have worked sector ${v}; close the airspace over it`),g("FIGHTER_CAP",v,u.obs_id,.75*b,`his aircraft return to sector ${v}; have a patrol waiting next period`),d[v]&&(c[v]||0)>=2&&g("SAM_REDEPLOY",v,u.obs_id,.95*b,`repeated ISR flights over sector ${v}; bring a second battery forward`)}else if(u.kind==="own_activity"){let v=u.sector;d[v]||(g("SURFACE_PICKET",v,u.obs_id,.8,`the activity in sector ${v} has no air defence of its own; station a destroyer there`),g("FIGHTER_CAP",v,u.obs_id,.55,`cover the undefended activity in sector ${v} with a patrol`))}else if(u.kind==="base_recon")for(let v of u.reach||[])(u.ready||[]).length&&g("FIGHTER_CAP",v,u.obs_id,.85*(a.has(v)?1:.5),`reconnaissance shows ${u.ready.length} aircraft ready at ${u.name}, within reach of sector ${v}`);else u.kind==="known_airfield"?g("UAS_RECON",u.base,u.obs_id,p("UAS_RECON",u.base)<0?.9:.5,`watch the flight line at ${u.name} to learn what will fly next`):u.kind==="comms_observed"?g("COMMS_DISRUPTION",u.channel,u.obs_id,1,`his reports move on ${u.channel}; cut the link and the report does not arrive`):u.kind==="known_infrastructure"&&g("COMMS_DISRUPTION",u.channel,u.obs_id,.5,`${u.channel} is fixed infrastructure and his first choice for reporting`);for(let u of s.threatened.filter(v=>d[v]).sort())g("AIRBORNE_DENIAL",u,d[u].obs_id,.5*(a.has(u)?1:.6),`aircraft seen readying within reach of sector ${u}`);return x}function t1(n,e){if(!Object.keys(_h).length)for(let[c,l]of Object.entries(n.lines))for(let d of l.moves)_h[d]=c;let t=(c,l)=>l.score-c.score||(c.type<l.type?-1:c.type>l.type?1:0)||(String(c.target)<String(l.target)?-1:String(c.target)>String(l.target)?1:0),i=q3(n,e).sort(t),s=[],r={},a=c=>s.some(l=>l.target===c.target)||(r[c.type]||0)>=2?!1:(r[c.type]=(r[c.type]||0)+1,s.push({type:c.type,target:c.target,provenance:c.provenance,rationale:c.rationale,principle:c.principle,line:_h[c.type],score:c.score}),!0),o=Object.keys(n.lines).map(c=>i.find(l=>_h[l.type]===c)).filter(Boolean);for(let c of o.sort(t))s.length<e.budget&&a(c);for(let c of i){if(s.length>=e.budget)break;a(c)}return s}var eu=60,r1=18,vr=(n,e)=>(n||[]).find(e),n1=(n,e)=>n.replace(/\{(\w+)\}/g,(t,i)=>e[i]??"");function Li(n,e){return Math.min(n.meta.periods-1,Math.max(0,Math.floor(e/n.meta.period_seconds)))}function iu(n,e,t,i,s){let r=e.profiles[s];if(s==="close")return{centre:{lat:i.lat,lon:i.lon},radius:r.orbit_km,profile:s};let a=n.sectors[i.sector],o=e.holding||e.home,c=a.ring_km?Math.min(a.ring_km+40,Math.max(0,ui(a,o)-20)):70,l=qa(a,o,c);return ui(l,i)>r.range_km*.9&&(l=qa(i,o,r.range_km*.88)),{centre:l,radius:r1,profile:s}}function su(n,e){return[...n.threats,...e?.systems||[]]}function a1(n,e,t){let i=n.meta.posture;return Math.min(.95,n.sectors[e.sector].willingness*i[Math.min(t,i.length-1)])}function o1(n,e,t,i,s,r,a=s.profile){let o=e.periods[r],c=new Set(e.detections.filter(d=>d.sector===i.sector&&d.period<r).map(d=>d.period)).size+(o?.recon.has(t.home.id)?1:0),l=wh(su(n,o),s.centre,a1(n,i,r),t.susceptibility,c);return{...l,alerts:c,warned:!!o?.recon.has(t.home.id),why:Yg(l),ingress:jg(l.p),hourly:Zg(l.p),killShare:a==="close"?t.close_kill_share??t.kill_share:t.kill_share}}function X3(n,e,t){return{index:n,start:e,end:t,ccd:new Set,denied:new Set,closeDenied:new Set,satDown:new Map,downlink:new Set,comms:new Map,systems:[],baseClosed:new Set,nmc:new Set,ped:!1,surge:new Set,recon:new Set,red:null,white:[]}}function Y3(n,e={}){let t=n.seed,i=n.duration,s=n.meta.period_seconds,r=n.meta.periods,a=[...e.orders||[]].sort((S,A)=>S.t-A.t),o=[...e.reports||[]].sort((S,A)=>S.t-A.t),c=[...e.escalations||[]].sort((S,A)=>S.t-A.t),l=n.pirs.map(S=>({...S,baseDeadline:S.deadline,changes:[]})),d=new Map(l.map(S=>[S.id,S])),h={periods:[],events:[],red:[],detections:[],satOutages:[],aircraft:new Map,pirs:l,tips:[],rejected:[]},f=(S,A,P,U,F={})=>h.events.push({id:A+"-"+h.events.length,t:S,side:"white",kind:A,title:P,detail:U,severity:"info",...F}),p=new Map;for(let S of n.assets.filter(Gt)){let A=S.route[0],P=A.alt>0;p.set(S.id,{asset:S,phase:P?"holding":"parked",lat:A.lat,lon:A.lon,alt:A.alt,centre:P?{lat:A.lat,lon:A.lon}:null,radius:r1,angle:0,profile:P?"standoff":"close",readyAt:0,order:null,pir:null,route:[],timeline:[],checks:0,nextCheck:1/0,sorties:0,detected:new Set})}let m=[],x=[],g=0,u=0,v=null,b=(S,A)=>{let P=S.timeline.at(-1),U={t:A,phase:S.phase,pir:S.pir?.id||null,profile:S.profile,order:S.order?.id||null,readyAt:S.readyAt,eta:S.eta??null,damaged:!!S.damaged};(!P||["phase","pir","profile","order","readyAt","damaged"].some(F=>P[F]!==U[F]))&&S.timeline.push(U)},y=(S,A)=>{let P=S.route.at(-1);P&&P.t===A?Object.assign(P,{lat:S.lat,lon:S.lon,alt:S.alt}):S.route.push({t:A,lat:S.lat,lon:S.lon,alt:S.alt})},_=(S,A)=>{let P=n.pirs.find(re=>re.sector===S)||{sector:S,...n.sectors[S]},U=n.assets.find(re=>re.profiles.close&&!re.profiles.standoff),F=n.assets.find(re=>re.profiles.standoff),O=v.index,H=a1(n,P,O),z=(re,Le)=>iu(n,re,re.holding||re.home,{...P,lat:n.sectors[S].lat,lon:n.sectors[S].lon},Le).centre,$=su(n,{systems:v.systems.filter(re=>re!==A)}),xe=su(n,v),Y=(re,Le)=>re?Qg(wh($,z(re,Le),H,re.susceptibility).p,wh(xe,z(re,Le),H,re.susceptibility).p):"not applicable";return{risk_change:Y(U,"close"),standoff_change:Y(F,"standoff")}};function M(S,A){let P=[],U=($,xe)=>P.push({obs_id:`OBS-${S+1}-${String(P.length+1).padStart(2,"0")}`,kind:$,...xe}),F=Object.values(n.sectors).sort(($,xe)=>$.id<xe.id?-1:1);for(let $ of F)$.defended&&U("own_sector",{sector:$.id,name:$.name});let O={};for(let $ of n.pirs)O[$.sector]=Math.min(O[$.sector]??9,$.priority);for(let $ of Object.keys(O).sort())U("own_activity",{sector:$,name:n.sectors[$].name,sensitivity:O[$]===1?"high":"routine",note:"own force activity that higher command wants concealed"});let H=[...new Set(n.assets.filter(Gt).map($=>$.home.id))].sort();for(let $ of H)U("known_airfield",{base:$,name:n.bases[$].name});for(let $ of[...v.recon].sort()){let xe=[...p.values()].filter(re=>re.asset.home.id===$&&re.phase==="parked"&&re.readyAt<=A),Y=F.filter(re=>xe.some(Le=>ui(Le.asset.home,re)<=Le.asset.speed_kmh*5)).map(re=>re.id);U("base_recon",{base:$,name:n.bases[$].name,ready:xe.map(re=>re.asset.roster.type.split(" (")[0]).sort(),reach:Y})}let z=[];for(let $ of n.satellites.filter(Yn))for(let xe of F){let Y=Ps(n,$,xe).find(re=>re.start>=A&&re.start<A+s&&!($.sensor==="EO"&&nh(n,$,xe,re.tca).dark));Y&&z.push({asset:$.id,asset_type:$.type,sector:xe.id,time:Se(Y.start),sensor:$.sensor,national:!!$.national,start:Y.start,end:Y.end,note:"public orbital geometry; tasking unknown"})}for(let $ of z.sort((xe,Y)=>xe.start-Y.start||(xe.asset<Y.asset?-1:1)))U("public_pass",$);for(let $ of h.detections)$.period<S&&n.sectors[$.sector].defended&&U("aircraft_detection",{asset_type:$.type,sector:$.sector,turn_detected:$.period+1});U("known_infrastructure",{channel:"PRIMARY"});for(let $ of[...new Set(o.filter(xe=>xe.t<A&&xe.channel&&xe.action!=="WITHHOLD").map(xe=>xe.channel))].sort())U("comms_observed",{channel:$});for(let $ of x)U("own_history",$);return{turn:S+1,max_turn:r,budget:n.meta.red_budget,observations:P}}function R(S,A,P,U){let F={period:S,t:A,estimate:Qp(n.doctrine,P),moves:[],observations:P.observations.length};for(let O of U){let H=P.observations.find($=>$.obs_id===O.provenance),z={...O,label:n.doctrine.moves[O.type].label,effect:""};if(O.type==="DECEPTION")v.ccd.add(O.target),z.effect=`Camouflage, concealment and deception over ${n.sectors[O.target].name} until ${Se(A+s)}.`;else if(O.type==="DOWNLINK_DEGRADATION")v.downlink.add(O.target),z.effect=`${O.target} downlink jammed until ${Se(A+s)}.`;else if(O.type==="SAT_INTERRUPTION"){let $=n.satellites.find(re=>re.id===O.target),xe=Math.min(i,H.start+n.meta.sat_disable_hours*3600);h.satOutages.push({sat:O.target,kind:$.sensor==="EO"?"dazzle":"jam",from:H.start,passEnd:H.end,until:xe,sector:H.sector}),z.effect=`${O.target} ${$.sensor==="EO"?"dazzled":"jammed"} on its ${Se(H.start)} pass; payload offline until ${Se(xe)}.`;let Y=vr(n.narratives.SAT_INTERRUPTION?.[$.sensor],re=>re.fx===($.sensor==="EO"?"dazzle":"jam"));f(H.end,"sat_interrupted",`${$.name}: payload offline`,`${Y?.text||""} ${$.name} is unavailable until ${Se(xe)}.`.trim(),{severity:"major",asset:$.id,end:xe})}else if(O.type==="COMMS_DISRUPTION"){let $=n.comms.channels[O.target],xe=$.disruptions||[],Y=xe[Math.floor(on(t,`comms:${S}:${O.target}`)*xe.length)]||{title:"Channel disrupted",how:"",effect:"",restore:""};v.comms.set(O.target,{...Y,source:"red"}),z.effect=`${$.name} down until ${Se(A+s)}: ${Y.title}.`,f(A+600,"comms_down",`J6: ${$.name} down`,`${Y.title}. ${Y.how} ${Y.effect} The ${$.name.toLowerCase()} is down until ${Se(A+s)}.`,{severity:"major",channel:O.target,end:A+s})}else if(O.type==="AIRBORNE_DENIAL"){v.denied.add(O.target);let $=n.narratives.AIRBORNE_DENIAL||[],xe=$[Math.floor(on(t,`deny:${S}:${O.target}`)*$.length)];z.effect=`Airspace over ${n.sectors[O.target].name} closed to ISR aircraft until ${Se(A+s)}.`,f(A+300,"airspace_closed",`J2: air-defence closure over ${n.sectors[O.target].name}`,`${xe?.text||""} Any aircraft holding an orbit for ${n.sectors[O.target].name} will be turned away until ${Se(A+s)}. Satellites are unaffected.`.trim(),{severity:"major",sector:O.target,end:A+s})}else m.push({type:O.type,target:O.target,period:S+1}),z.effect="Ordered now; in force next period.";x.push({action:O.type,target:O.target,turn_used:S+1}),F.moves.push(z)}v.red=F,h.red.push(F)}function k(S,A){v=X3(S,A,A+s),h.periods.push(v);for(let F of m.filter(O=>O.period===S)){if(F.type==="UAS_RECON"){v.recon.add(F.target),f(A+120,"counter_recon","J2: OPFOR reconnaissance UAS off your airfield",`A PLA WZ-7 high-altitude, long-endurance (HALE) reconnaissance UAS held an orbit off ${n.bases[F.target].name} last period with line of sight to the flight line. Assess that OPFOR has observed aircraft readiness at that base: air defences facing sorties from there are at a raised alert state this period.`,{severity:"moderate",base:F.target,end:A+s});continue}let O={FIGHTER_CAP:"CAP",SAM_REDEPLOY:"SAM_MOVE",SURFACE_PICKET:"PICKET"}[F.type],H=n.event_systems[O];if(!H)continue;let z=n.sectors[F.target],$={id:`${O}-${F.target}-${S+1}`,name:H.name,kind:H.kind,range_km:H.range_km,pk:H.pk,readiness:H.readiness,lat:z.lat+(H.dlat||0),lon:z.lon+(H.dlon||0),event:!0,sector:F.target,until:A+s};v.systems.push($),f(A+120,"threat",H.title,`${Se(A)}. `+i1(n1(H.text,{sector:z.name,..._(F.target,$)})),{severity:"major",sector:F.target,end:A+s})}for(let F of n.white_events.filter(O=>O.period===S)){let O=F.effect,H=F.candidates,z={},$=!0;if(O.comms_down){let Y=n.comms.channels[O.comms_down];v.comms.set(O.comms_down,{title:F.title,how:"",effect:"",restore:"",source:"white",cause:O.cause}),z.channel=Y.name.toLowerCase()}else if(O.asset_down?.kind==="sat"){let Y=vr(H.assets,Le=>!v.satDown.has(Le)&&!h.satOutages.some(j=>j.sat===Le&&j.until>A)),re=n.satellites.find(Le=>Le.id===Y);re&&(v.satDown.set(Y,{why:O.asset_down.why,until:A+s}),Object.assign(z,{asset:re.name,asset_type:re.type})),$=!!re}else if(O.asset_down?.kind==="air"){let Y=vr(H.assets,re=>p.get(re)?.phase==="parked"&&p.get(re).readyAt<=A);if(Y){let re=p.get(Y);v.nmc.add(Y),re.readyAt=A+s,Object.assign(z,{asset:re.asset.name,asset_type:re.asset.roster.type})}$=!!Y}else if(O.base_closed){let Y=vr(H.bases,re=>[...p.values()].some(Le=>Le.asset.home.id===re&&Le.phase!=="lost"));Y&&(v.baseClosed.add(Y),z.base=n.bases[Y].name),$=!!Y}else if(O.latency?.vendor_pick){let Y=n.satellites.find(re=>re.id===vr(H.assets,Le=>n.satellites.some(j=>j.id===Le)));Y&&(v.surge.add(Y.id),Object.assign(z,{asset:Y.name,asset_type:Y.type,latency:"two hours"})),$=!!Y}else if(O.latency)v.ped=!0;else if("deadline_shift"in O){let Y=d.get(vr(H.pirs,re=>{let Le=d.get(re);return Le.issued<=A&&Le.deadline-s>A&&!o.some(j=>j.pir===re&&j.t<A&&j.action!=="ESCALATE")}));Y&&(Y.deadline-=s,Y.changes.push({t:A,deadline:Y.deadline,why:"brief"}),Object.assign(z,{pir:Y.id,deadline:Se(Y.deadline)})),$=!!Y}else if(O.close_denied){let Y=vr(H.sectors,re=>n.sectors[re]);v.closeDenied.add(Y),z.sector=n.sectors[Y].name}else if(O.partner_report){let Y=d.get(vr(H.pirs,re=>d.get(re).issued<=A&&d.get(re).deadline>A));Y&&(h.tips.push({t:A+180,pir:Y.id,text:O.partner_report}),Object.assign(z,{pir:Y.id,sector:n.sectors[Y.sector].name})),$=!!Y}if(!$)continue;let xe=n1(F.text.replace("turn {deadline}","{deadline}").replace("{latency} period after collection instead of two","{latency} after collection instead of six hours").replace(/this period/g,`until ${Se(A+s)}`).replace(/one period late/g,"six hours late"),z);v.white.push({...F,values:z}),f(A+180,"white_event",F.title,`${Se(A)}. `+i1(xe),{severity:F.kind==="support"?"info":"moderate",key:F.key,end:A+s,tag:F.tag})}let P=M(S,A);R(S,A,P,t1(n.doctrine,P));let U=El(n,S);f(A,"metoc",`METOC: period ${S+1}`,`${U.pattern}. Winds aloft ${U.wind}.`,{brief:U,period:S}),S===0&&f(0,"inject","J2: Operation CORAL SENTRY",`${Se(0)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues ${l.filter(F=>F.issued===0).map(F=>F.id).join(", ")}. Report by each requirement's latest time information is of value (LTIOV).`,{severity:"major"}),S===r-1&&f(A,"inject","J2: final reporting period",`${Se(A)}. Final reporting period. At ${Se(i)} the Commander decides whether to move U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report.`,{severity:"major"})}function w(S,A,P){let U=d.get(A.pir),F=S.asset;if(!U||!F.profiles[A.profile]||U.issued>A.t)return"unknown requirement";if(v.closeDenied.has(U.sector)&&A.profile==="close")return"stand-off restriction";if(S.phase==="parked"){if(P<S.readyAt)return"not ready";if(v.baseClosed.has(F.home.id))return"airfield closed";S.sorties++,f(P,"launch",`${F.name} airborne`,`${F.roster.type} launched from ${F.home.name} for ${U.id}, ${U.title}.`,{side:"blue",asset:F.id,pir:U.id})}else if(!["transit","station","hold","holding","rtb"].includes(S.phase)||S.damaged)return"unavailable";let O=iu(n,F,S,U,A.profile);return Object.assign(S,{phase:"transit",order:A,pir:U,profile:A.profile,centre:O.centre,radius:O.radius,entry:qa(O.centre,S,O.radius),checks:0,nextCheck:1/0}),S.eta=P+ui(S,S.entry)/F.speed_kmh*3600,null}function T(S,A,P,U){let F=S.asset,O=on(t,`kill:${S.order.id}:${U}`)<P.killShare,H=n.sectors[S.pir.sector].name,z=P.parts[0];if(O){let $=n.narratives.ENGAGED?.[0]?.text||"";Object.assign(S,{phase:"lost",lostAt:A,alt:0,nextCheck:1/0}),f(A,"aircraft_lost",`${F.name} shot down`,`${F.roster.type} shot down by OPFOR air defences over ${H} (${z.name}; period risk ${jt(P.p)}). Airframe lost for the rest of the exercise. ${$}`,{severity:"critical",side:"blue",asset:F.id,pir:S.pir.id,risk:P})}else{let $=n.narratives.DAMAGED?.[0]?.text||"";Object.assign(S,{phase:"rtb",damaged:!0,nextCheck:1/0}),f(A,"aircraft_damaged",`${F.name} mission-killed`,`${F.roster.type} damaged by OPFOR air defences over ${H} (${z.name}; period risk ${jt(P.p)}). ${$} It will be in repair for ${n.meta.repair_hours} hours after it lands.`,{severity:"critical",side:"blue",asset:F.id,pir:S.pir.id,risk:P})}}function C(S,A){let P=S.asset,U=P.speed_kmh*eu/3600;if(S.phase==="lost"||((S.phase==="turnaround"||S.phase==="repair")&&A>=S.readyAt&&(S.phase="parked",S.damaged=!1),!["transit","station","hold","holding","rtb"].includes(S.phase)))return;let O=S.pir&&n.sectors[S.pir.sector],H=S.pir&&(v.denied.has(S.pir.sector)||v.closeDenied.has(S.pir.sector)&&S.profile==="close");if(S.phase==="station"&&H?(S.phase="hold",S.nextCheck=1/0,S.holdAt=qa(O,P.holding||P.home,O.ring_km+90),f(A,"turned_away",`${P.name} turned away`,v.denied.has(S.pir.sector)?`${P.roster.type} orbit for ${S.pir.id} denied by the OPFOR air-defence closure over ${O.name}; holding outside the ring until ${Se(v.end)}.`:`${P.roster.type} withdrew from its close orbit over ${O.name} under the J3 stand-off restriction; holding until ${Se(v.end)}.`,{severity:"major",side:"blue",asset:P.id,pir:S.pir.id}),O.defended&&N(S,v.index)):S.phase==="hold"&&!H&&(S.phase="transit"),S.alt=Math.min(P.cruise_alt_km,S.alt+P.cruise_alt_km*eu/600),S.phase==="transit"||S.phase==="hold"||S.phase==="rtb"){let z=S.phase==="rtb"?P.home:S.phase==="hold"?S.holdAt:S.entry;if(ui(S,z)>U)Object.assign(S,qa(S,z,U));else if(Object.assign(S,{lat:z.lat,lon:z.lon}),S.phase==="rtb"){let xe=S.damaged;Object.assign(S,{phase:xe?"repair":"turnaround",alt:0,pir:null,order:null,readyAt:A+(xe?n.meta.repair_hours:P.turnaround_hours)*3600}),f(A,"landed",`${P.name} recovered`,`${P.roster.type} landed at ${P.home.name}; ${xe?"in repair":"turning round"} until ${Se(S.readyAt)}.`,{side:"blue",asset:P.id})}else if(S.phase==="transit"){if(H)return S.phase="station",C(S,A);S.phase="station",S.arrivedAt=A,S.angle=Zd(S.centre,S),S.eta=null,S.ingress=!0,S.nextCheck=A+120+Math.floor(600*on(t,`delay:${S.order.id}:${S.checks}`)),f(A,"on_station",`${P.name} on station`,`${P.roster.type} established its ${S.profile==="close"?"close":"stand-off"} orbit for ${S.pir.id}, ${S.pir.title}.`,{side:"blue",asset:P.id,pir:S.pir.id})}}else S.angle=(S.angle+U/S.radius*180/Math.PI)%360,Object.assign(S,Wa(S.centre,S.angle,S.radius));if(S.phase==="station"&&(O.defended&&N(S,v.index),A>=S.nextCheck)){let z={centre:S.centre,profile:S.profile},$=o1(n,h,P,S.pir,z,v.index),xe=S.checks++,Y=S.ingress?$.ingress:$.hourly;S.nextCheck=(S.ingress?S.arrivedAt:S.nextCheck)+3600,S.ingress=!1,$.p>0&&on(t,`engage:${S.order.id}:${xe}`)<Y&&T(S,A,$,xe)}}function N(S,A){let P=S.pir.sector+":"+A;S.detected.has(P)||(S.detected.add(P),h.detections.push({sector:S.pir.sector,period:A,asset:S.asset.id,type:S.asset.roster.type}))}for(let S=0;S<=i;S+=eu){for(S%s===0&&S<i&&k(S/s,S);u<c.length&&c[u].t<=S;){let A=c[u++],P=d.get(A.pir);P&&P.deadline+s<=i&&(P.deadline+=s,P.escalated=A.t,P.changes.push({t:A.t,deadline:P.deadline,why:"escalated"}))}for(;g<a.length&&a[g].t<=S;){let A=a[g++],P=p.get(A.asset);if(!P||P.phase==="lost")continue;if(A.rtb){["transit","station","hold","holding"].includes(P.phase)&&(P.phase="rtb",P.nextCheck=1/0,f(S,"rtb",`${P.asset.name} returning to base`,`${P.asset.roster.type} is recovering to ${P.asset.home.name}.`,{side:"blue",asset:P.asset.id}));continue}let U=w(P,A,S);U&&h.rejected.push({order:A.id,why:U})}for(let A of p.values())C(A,S),b(A,S),y(A,S)}for(let S of l)f(S.issued,"pir_issued",`New requirement \xB7 ${S.id}`,S.inject_text||`${S.id}: ${S.question} LTIOV: ${Se(S.baseDeadline)}.`,{pir:S.id,severity:S.priority===1?"major":"info"}),f(S.deadline,"pir_deadline",`LTIOV \xB7 ${S.id}`,`The latest time information is of value for ${S.id} has passed.`,{pir:S.id,severity:"moderate"});for(let S of h.tips)f(S.t,"tip",`Tipper \xB7 ${S.pir}`,`${S.text}. Low confidence, single source: a tipper, not imagery.`,{pir:S.pir});h.events.sort((S,A)=>S.t-A.t);for(let S of p.values())h.aircraft.set(S.asset.id,{asset:S.asset,route:S.route,timeline:S.timeline,lostAt:S.lostAt??null,sorties:S.sorties});return h}var i1=n=>n.charAt(0).toUpperCase()+n.slice(1);function cn(n,e,t){let i=n.aircraft.get(e);if(!i)return null;let s=i.timeline[0];for(let a of i.timeline){if(a.t>t)break;s=a}let r=i.lostAt!=null&&t>=i.lostAt;return{...s,...dr(i.route,t),lost:r,airborne:!r&&["transit","station","hold","holding","rtb"].includes(s.phase)}}function Gn(n,e,t){let i=n.pirs.find(r=>r.id===e);if(!i)return null;let s=i.baseDeadline;for(let r of i.changes)r.t<=t&&(s=r.deadline);return{...i,deadline:s,escalated:i.escalated!=null&&i.escalated<=t}}function ps(n,e){return n.pirs.filter(t=>t.issued<=e).map(t=>Gn(n,t.id,e))}function qi(n,e,t,i){let s=e.periods[Li(n,i)],r=e.satOutages.find(o=>o.sat===t.id&&i>o.passEnd&&i<o.until);if(r)return{down:!0,why:r.kind==="dazzle"?"Focal plane safed after laser dazzle":"Radar payload offline after jamming",until:r.until,code:"offline"};let a=s.satDown.get(t.id);return a?{down:!0,why:a.why==="manoeuvre"?"Collision-avoidance manoeuvre":"Re-tasked to a national requirement outside the theater",until:a.until,code:a.why}:s.downlink.has(t.id)?{down:!0,why:"Downlink jammed: no connection to the satellite",until:s.end,code:"downlink"}:{down:!1}}function ru(n,e,t,i,s){let r=e.satOutages.find(c=>c.sat===t.id&&s.end>=c.from&&s.start<=c.passEnd);if(r)return{[r.kind]:1,source:"OPFOR counter-space action"};let a=`asat:${t.id}:${i.key}:${s.start}`;if(t.sensor==="EO"){let c=Jg(n.asat,i,dr(t.route,s.tca));return c.p>0&&on(n.seed,a)<c.p?{dazzle:.55+.45*Math.max(...c.parts.map(l=>l.falloff)),source:c.parts[0].name,risk:c}:{risk:c}}let o=Kg(n.asat,i);return o.p>0&&on(n.seed,a)<o.p?{jam:.6+.4*Math.max(...o.parts.map(c=>c.falloff)),source:o.parts[0].name,risk:o}:{risk:o}}function au(n,e,t,i,s){let r=e.periods[Li(n,s)],a=s/3600,o,c={};if(Yn(t)){let h=qi(n,e,t,s);if(h.down)return{ok:!1,reason:h.code,detail:h.why,until:h.until};if(o=nh(n,t,i,s),!o.ok)return o;let f=Ps(n,t,i).find(m=>s>=m.start&&s<=m.end),p=f?ru(n,e,t,i,f):{};c={pass:f,dazzle:p.dazzle||0,jam:p.jam||0,source:p.source,commercial:!t.national,latency:t.national?r.ped&&t.sensor==="SAR"?n.meta.period_seconds:0:(r.surge.has(t.id)?2:n.meta.commercial_latency_hours)*3600}}else{let h=cn(e,t.id,s);if(!h||h.lost)return{ok:!1,reason:"lost"};if(!h.airborne)return{ok:!1,reason:"ground"};if(h.damaged)return{ok:!1,reason:"damaged",detail:"Sensor turret lost to battle damage"};if(vh(n.weather,h.lat,h.lon,a))return{ok:!1,reason:"weather",detail:"Severe convection: the aircraft cannot hold a stable orbit here"};if(o=Cp(n,t,h,h.profile,{...i,isar_target:i.isar_identifies},s),!o.ok)return o;c={dazzle:0,jam:0,latency:0,phase:h.phase}}let l=Fs(n.weather,i.lat,i.lon,a),d=Ot(o.mode);return{...o,...c,niirs:th(o.gsd),cloud:d?0:l,cloudField:l,cflos:d?1:Xr(l,o.elevation,n.weather.cloud_aspect),ccd:!d&&r.ccd.has(i.sector)&&i.deceivable}}function eo(n,e,t,i){let s=[];for(let r of ps(e,i)){let a=au(n,e,t,r,i);a.ok&&s.push({pir:r,look:a})}return s}var s1=["PRIMARY","ALTERNATE","COURIER"];function Zr(n,e,t){let i=e.periods[Li(n,t)],s=r=>{let a=s1.indexOf(r);return a<0?s1.length:a};return Object.entries(n.comms.channels).sort(([r],[a])=>s(r)-s(a)||(r<a?-1:1)).map(([r,a])=>{let o=i.comms.get(r);return{id:r,name:a.name,bearer:a.bearer,desc:a.desc,delay:(a.delay||0)*n.meta.period_seconds,up:!o,until:o?i.end:null,cause:o?.title||""}})}function Mh(n,e,t,i,s){let r=cn(e,t.id,s),a=Li(n,s),o=e.periods[a];return Object.entries(t.profiles).sort(([c],[l])=>c<l?1:-1).map(([c,l])=>{let d=iu(n,t,r,i,c),h=Math.max(0,ui(r,d.centre)-d.radius),f=s+h/t.speed_kmh*3600,p=Li(n,Math.min(f,n.duration-1)),m=o1(n,e,t,i,d,a,c),x=c==="close"?Wa(d.centre,0,d.radius):d.centre,g=Cp(n,t,{...x,alt:t.cruise_alt_km},c,{...i,isar_target:i.isar_identifies},Math.min(f,n.duration)),u=null;r.lost?u="Aircraft lost":r.damaged?u="Mission-killed: recovering for repair":r.phase==="turnaround"||r.phase==="repair"||r.phase==="parked"&&r.readyAt>s?u=`Not ready until ${Se(r.readyAt)}`:r.phase==="parked"&&o.baseClosed.has(t.home.id)?u=`${t.home.name} is closed until ${Se(o.end)}`:o.closeDenied.has(i.sector)&&c==="close"?u=`J3 stand-off restriction over ${n.sectors[i.sector].name} until ${Se(o.end)}`:g.ok||(u=g.reason==="horizon"?"Target below the horizon from this orbit":"Target out of sensor range from this orbit");let v=null;if(g.ok&&!Ot(g.mode)){let b=1;for(let y=0;y<4;y++)b*=1-Xr(Fs(n.weather,i.lat,i.lon,Math.min(24,f/3600+y)),g.elevation,n.weather.cloud_aspect);v={first:Xr(Fs(n.weather,i.lat,i.lon,f/3600),g.elevation,n.weather.cloud_aspect),fourHours:1-b}}return{profile:c,label:l.label,station:d,distanceKm:h,eta:f,late:f>=i.deadline,risk:m,look:g,blocked:u,denied:e.periods[p]?.denied.has(i.sector)&&p===a,cloud:v,severe:vh(n.weather,x.lat,x.lon,f/3600)}})}var tu=()=>({v:1,orders:[],shots:[],reports:[],escalations:[],seq:0}),j3=n=>"watchfloor.sentry.v1."+JSON.stringify([n.id,n.seed,n.epoch]),nu=new Map;function ou(n,e=globalThis.localStorage){let t=j3(n);if(nu.has(t)){let r=nu.get(t);return r.world=n,r}let i=tu();try{let r=JSON.parse(e?.getItem(t));r?.v===1&&Array.isArray(r.orders)&&(i={...tu(),...r})}catch{}let s={world:n,log:i,revision:0,persistent:!0,_sim:null,_simRevision:-1,get sim(){return this._simRevision!==this.revision&&(this._sim=Y3(this.world,this.log),this._simRevision=this.revision),this._sim},save(r=!0){r&&this.revision++;try{e?.setItem(t,JSON.stringify(this.log)),this.persistent=!!e}catch{this.persistent=!1}},nextId(r){return r+"-"+String(++this.log.seq).padStart(3,"0")},order(r,a,o,c){let l={id:this.nextId("ORD"),t:c,asset:r,pir:a,profile:o};this.log.orders.push(l),this.save();let d=this.sim.rejected.find(h=>h.order===l.id);return d?(this.log.orders.pop(),this.save(),{ok:!1,why:d.why}):{ok:!0,order:l}},recall(r,a){this.log.orders.push({id:this.nextId("ORD"),t:a,asset:r,rtb:!0}),this.save()},escalate(r,a){let o=Tl(this.world,this,r,a);return o.ok?(this.log.escalations.push({pir:r,t:a}),this.save(),{ok:!0}):o},addShot(r){return this.log.shots.push(r),this.save(!1),r},updateShot(r,a){let o=this.log.shots.find(c=>c.id===r);return o&&(Object.assign(o,a),this.save(!1)),o},fileReport(r){return this.log.reports.push(r),this.save(),r},reset(){this.log=tu(),this.save()}};return nu.set(t,s),s}function Xi(n,e,t){return n.log.shots.filter(i=>i.t<=e&&(!t||i.pir===t))}var xi=(n,e)=>!n.bumped&&n.availableAt<=e;function us(n,e,t){return n.log.reports.map((i,s)=>[i,s]).filter(([i])=>i.t<=e&&(!t||i.pir===t)).sort((i,s)=>s[0].t-i[0].t||s[1]-i[1]).map(([i])=>i)}function Tl(n,e,t,i){let s=Gn(e.sim,t,i),r=n.meta.period_seconds,a=e.log.escalations.filter(o=>o.t<=i).length;return s?a>=n.meta.escalations?{ok:!1,why:"No escalations left this exercise"}:e.log.escalations.some(o=>o.pir===t)?{ok:!1,why:`${t} has already been escalated once`}:i>=s.deadline?{ok:!1,why:"The latest time of value has passed"}:i<s.deadline-r?{ok:!1,why:"Escalation answers a deadline you cannot meet: it opens in the requirement's final reporting period"}:s.deadline+r>n.duration?{ok:!1,why:"No reporting period remains, so an extension cannot be granted"}:{ok:!0,left:n.meta.escalations-a}:{ok:!1,why:"Unknown requirement"}}function Yi(n,e,t,i){let s=Gn(e.sim,t,i),r=Xi(e,i,t),a=us(e,i,t).filter(l=>l.action!=="ESCALATE"),o=a[0],c=o?o.action==="WITHHOLD"?"withheld":o.delivery.status==="delivered"&&o.delivery.at<=i?"reported":o.delivery.status==="delivered"?"in transit":"not delivered":i>=s.deadline?"expired":"open";return{pir:s,shots:r,held:r.filter(l=>xi(l,i)),pending:r.filter(l=>!l.bumped&&l.availableAt>i),reports:a,latest:o,status:c}}var Z3={task:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},ms=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${Z3[n]}"/></svg>`,Jn=(n,e,t=ms(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function l1(n,{source:e,sourceType:t,mode:i,onExit:s,onShutter:r,onCycle:a,onTime:o,onSource:c,onEarth:l,onTask:d}){let h=document.activeElement,f=document.createElement("section");f.className="wf-camera",f.tabIndex=-1,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","Sensor console"),f.innerHTML=`
    <canvas aria-label="Sensor picture. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-bar">
      ${Jn("exit","Back to the map (Esc)",ms("exit")+"<span>Map</span>")}
      ${Jn("source","Choose another collector","<b></b><span></span>"+ms("source"))}
      ${l?Jn("earth","Wide view from the collector",ms("earth")+"<span>Wide</span>"):""}
      ${d?Jn("task","Task this aircraft",ms("task")+"<span>Task</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-data" aria-live="off"></div>
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${Jn("slower","Slower playback")}${Jn("toggle","Play (P)",ms("play"))}${Jn("faster","Faster playback")}<span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${Jn("plus","Zoom in (+)")}
      <div class="cam-scale-track cam-scale"><input type="range" min="1" max="8" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${Jn("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${Jn("prev","Previous target (\u2190)")}${Jn("next","Next target (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${Jn("grid","Grid (G)")}${Jn("shutter","Take the exposure (Space)","<i></i>")}${Jn("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${ms("film")}<span></span></div>
    <div class="cam-empty" hidden>${ms("iris")}<h2></h2><p></p>${Jn("switch","Choose another collector","Choose another collector"+ms("source"))}</div>
    <div class="cam-flash"></div>`;let p=Z=>f.querySelector(Z),m=Object.fromEntries([...f.querySelectorAll("button")].map(Z=>[Z.dataset.action,Z])),x=p("canvas"),g=x.getContext("2d",{alpha:!1}),u=p("input"),v=p(".cam-grid"),b=p(".cam-empty"),y=p(".cam-hint"),_=(Z,ue)=>{Z.textContent!==ue&&(Z.textContent=ue)};_(p("[data-action=source] b"),i),_(p("[data-action=source] span"),e),m.source.title=`${e} \xB7 ${t} \xB7 Choose another collector`,m.grid.setAttribute("aria-pressed","false"),n.append(f);let M=new Map,R=window.matchMedia("(pointer:coarse)").matches,k=window.matchMedia("(prefers-reduced-motion: reduce)"),w={frame:null,t:0,playing:!1,rate:1,shots:0,targets:0},T=1,C=0,N=0,S=!1,A=null,P=()=>w.wide?16:8,U=()=>w.wide?w.wideZoom||1:T;function F(){if(A!==null&&(cancelAnimationFrame(A),A=null),S||!w.frame)return;let Z={zoom:T,x:C,y:N,width:x.width,height:x.height},ue=typeof w.frame=="function"?w.frame(Z):w.frame;if(!ue)return;if(typeof w.frame=="function")g.drawImage(ue,0,0,x.width,x.height);else{let me=Math.max(x.width/ue.width,x.height/ue.height);g.drawImage(ue,(x.width-ue.width*me)/2,(x.height-ue.height*me)/2,ue.width*me,ue.height*me)}let Me=p(".cam-ruler"),Ue=w.metres?.(Z);if(Me.hidden=!Ue,Ue){let me=Ue*x.width*.18,Te=[5,10,20,50,100,200,500,1e3,2e3].findLast(Q=>Q<=me)||5;Me.firstChild.style.width=Te/Ue/x.width*100+"%",_(Me.lastChild,Te>=1e3?Te/1e3+" km":Te+" m")}}function O(){let Z=f.clientWidth,ue=f.clientHeight;if(!Z||!ue)return;let Me=Math.min(window.devicePixelRatio||1,Math.sqrt(1920*1200/(Z*ue))),Ue=Math.max(1,Math.round(Z*Me)),me=Math.max(1,Math.round(ue*Me));x.width!==Ue&&(x.width=Ue),x.height!==me&&(x.height=me),F()}function H(){let Z=U();m.minus.disabled=Z<=1,m.plus.disabled=Z>=P(),_(p(".cam-zoom span"),Z.toFixed(1)+"\xD7"),u.max=String(P()),u.value=Z.toFixed(1),p(".cam-scale-track").style.setProperty("--level",(Z-1)/(P()-1)*100+"%"),x.classList.toggle("can-pan",!w.wide&&T>1),m.shutter.disabled=!w.frame||!!w.wide||!w.canShoot}function z(Z){if(S)return;let ue=w.wide,Me=w.playing,Ue=!!w.frame;w={...w,...Z};let{t:me,rate:Te,playing:Q,frame:be,wide:ge}=w;f.classList.toggle("is-wide",!!ge),f.classList.toggle("is-waiting",!be),f.classList.toggle("is-playing",!!Q),f.dataset.mode=w.mode||i,_(p("[data-action=source] b"),w.mode||i),_(p(".cam-condition"),be&&w.condition||"");let Ie=p(".cam-data");Ie.dataset.text!==(w.data||"")&&(Ie.dataset.text=w.data||"",Ie.innerHTML=w.data||""),Ie.hidden=!be||!w.data;let B=p(".cam-north");B.hidden=!be||ge||w.north==null,B.hidden||B.style.setProperty("--turn",w.north+"deg");let Ze=p(".cam-assignment");if(Ze.hidden=!w.status,!Ze.hidden){_(p(".cam-flight"),w.status);let Ce=p(".cam-requirement");Ce.hidden=!w.notice,w.notice&&(_(Ce,w.notice),Ce.dataset.mismatch=String(!!w.warn))}if(m.earth&&(m.earth.hidden=!w.canWide,_(p("[data-action=earth] span"),ge?"Target":"Wide"),m.earth.disabled=ge&&!w.targets),b.hidden=!!be,be||(_(p(".cam-empty h2"),w.emptyTitle||"No picture"),_(p(".cam-empty p"),w.emptyDetail||"")),m.switch.hidden=!!be,_(p(".cam-clock small"),Q?Te<0?"Replay":"Live":"Paused"),_(p(".cam-clock time"),cr(me)+" UTC"),_(p(".cam-time span"),Te+"\xD7"),Me!==Q){let Ce=Q?"Pause (P)":"Play (P)";m.toggle.title=Ce,m.toggle.setAttribute("aria-label",Ce),m.toggle.innerHTML=ms(Q?"pause":"play")}_(p(".cam-subject small"),ge?"Wide view":w.targets===1?"1 target in reach":w.targets+" targets in reach"),_(p(".cam-subject strong"),w.target||(w.targets?"Select a target":"No target in reach")),_(p(".cam-count span"),w.shots===1?"1 exposure":w.shots+" exposures"),m.prev.disabled=m.next.disabled=w.targets<(ge?1:2),_(y,be?ge?w.targets?"Select Target to look at a requirement":"No requirement in reach":w.canShoot?R?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Scroll to zoom \xB7 Space takes the exposure":w.why||"":""),(ge!==ue||Ue!==!!be)&&M.clear(),H(),F()}function $(Z,ue,Me){if(w.wide){l?.(Z);return}let Ue=T,me=C,Te=N;T=Number.isFinite(Z)?tn(Z,1,8):1;let Q=Math.min(.44,(T-1)/2);C=Number.isFinite(ue)?tn(ue,-Q,Q):0,N=Number.isFinite(Me)?tn(Me,-Q,Q):0,H(),!(T===Ue&&C===me&&N===Te)&&A===null&&(A=requestAnimationFrame(()=>{A=null,F()}))}function xe(Z,ue=0,Me=0){if(w.wide){l?.(tn(Z,1,16));return}let Ue=tn(Z,1,8)/T;Ue!==1&&$(Z,ue+(C-ue)*Ue,Me+(N-Me)*Ue)}function Y(){m.shutter.disabled||(k.matches||p(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),r({zoom:T,x:C,y:N,width:x.width,height:x.height}))}let re={exit:s,task:d,source:c,switch:c,earth:()=>l?.(),shutter:Y,prev:()=>a(-1),next:()=>a(1),toggle:()=>o("toggle"),slower:()=>o("slower"),faster:()=>o("faster"),reset:()=>$(1,0,0),plus:()=>xe(Math.round((U()+(w.wide?1:.5))*10)/10),minus:()=>xe(Math.round((U()-(w.wide?1:.5))*10)/10),grid:()=>{v.hidden=!v.hidden,m.grid.setAttribute("aria-pressed",String(!v.hidden))}};f.addEventListener("click",Z=>{let ue=Z.target.closest("button");!ue||ue.hidden||ue.disabled||(Z.detail&&f.focus({preventScroll:!0}),re[ue.dataset.action]?.())}),u.addEventListener("input",()=>xe(u.valueAsNumber)),x.addEventListener("wheel",Z=>{Z.preventDefault();let ue=x.getBoundingClientRect(),Me=Z.deltaY*(Z.deltaMode===1?16:Z.deltaMode===2?ue.height:1);xe(U()*Math.exp(-Me*.003),(Z.clientX-ue.left)/ue.width-.5,(Z.clientY-ue.top)/ue.height-.5)},{passive:!1}),x.addEventListener("pointerdown",Z=>{Z.button!==0||M.size>=2||(f.focus({preventScroll:!0}),x.setPointerCapture(Z.pointerId),M.set(Z.pointerId,Z))});let Le=()=>{let[Z,ue=Z]=M.values();return{cx:(Z.clientX+ue.clientX)/2,cy:(Z.clientY+ue.clientY)/2,d:Math.hypot(Z.clientX-ue.clientX,Z.clientY-ue.clientY)}};x.addEventListener("pointermove",Z=>{if(!M.has(Z.pointerId))return;let ue=Le();M.set(Z.pointerId,Z);let Me=Le(),Ue=x.getBoundingClientRect();if(w.wide){ue.d>1&&xe((w.wideZoom||1)*Me.d/ue.d);return}let me=ue.d>1?tn(T*Me.d/ue.d,1,8):T,Te=(ue.cx-Ue.left)/Ue.width-.5,Q=(ue.cy-Ue.top)/Ue.height-.5;$(me,Te+(C-Te)*me/T+(Me.cx-ue.cx)/Ue.width,Q+(N-Q)*me/T+(Me.cy-ue.cy)/Ue.height)});for(let Z of["pointerup","pointercancel","lostpointercapture"])x.addEventListener(Z,ue=>M.delete(ue.pointerId));function j(Z){if(Z.target!==window&&Z.target!==document.body&&Z.target!==document&&!f.contains(Z.target)||(Z.stopPropagation(),Z.metaKey||Z.altKey||Z.ctrlKey))return;if(Z.key==="Tab"){let Ue=[...f.querySelectorAll("button:enabled,input")].filter(Te=>Te.getClientRects().length),me=Ue.indexOf(document.activeElement);Z.preventDefault(),Ue[me<0?Z.shiftKey?Ue.length-1:0:(me+(Z.shiftKey?-1:1)+Ue.length)%Ue.length]?.focus();return}if(Z.key===" "&&Z.target.tagName==="BUTTON"||Z.target===u&&Z.key.startsWith("Arrow"))return;if(Z.shiftKey&&!w.wide&&w.frame&&Z.key.startsWith("Arrow")){Z.preventDefault(),$(T,C+(+(Z.key==="ArrowLeft")-+(Z.key==="ArrowRight"))*.03,N+(+(Z.key==="ArrowUp")-+(Z.key==="ArrowDown"))*.03);return}let ue={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[Z.key.toLowerCase()];if(!ue)return;Z.preventDefault();let Me=m[ue];!Me||Me.disabled||!Me.getClientRects().length||Z.repeat&&!["plus","minus"].includes(ue)||re[ue]()}let ie=new ResizeObserver(O);return ie.observe(f),O(),z({}),f.focus({preventScroll:!0}),window.addEventListener("keydown",j,!0),{update:z,framing:()=>({zoom:T,x:C,y:N,width:x.width,height:x.height}),reframe:()=>$(1,0,0),dispose(){if(S)return;S=!0,A!==null&&cancelAnimationFrame(A),ie.disconnect(),window.removeEventListener("keydown",j,!0),M.clear();let Z=f.contains(document.activeElement);f.remove(),Z&&h?.isConnected&&h.focus({preventScroll:!0})}}}var Jr=2*Math.PI,Al=Math.PI/180;function J3({lat:n=0,lon:e=0},t,i){let s=Jr*on(t,"tide")+e*Al,r=a=>Jr*i/(3600*a);return .5+.27*Math.sin(r(12.4206)+2*s)+.1*Math.sin(r(12)+2*e*Al)+.08*Math.sin(r(23.934)+s+n*Al)}var gs;function K3(){if(gs)return gs;let n=256,e=new Float32Array(n*n*4),t=new Uint8Array(e.length),i=Float32Array.from({length:n},(s,r)=>Math.sin(r*Jr/n));for(let s=0;s<32;s++){let r=7+Math.floor(14*on(s,"wave")),a=Math.round(19*(on(s,"spread")-.5)),o=Math.floor(n*on(s,"phase"));for(let c=0,l=0;c<n;c++)for(let d=0;d<n;d++,l+=4){let h=r*d+a*c+o,f=i[h+64&255];e[l]+=f,e[l+1]+=f*a/r,e[l+2]+=i[h&255]*12/r}}for(let s=0;s<e.length;s++)t[s]=s%4===3?255*on(s,"spray"):en.clamp(128+11*e[s],0,255);return gs=new Bn(t,n,n),gs.wrapS=gs.wrapT=qn,gs.minFilter=Hn,gs.magFilter=Ut,gs.generateMipmaps=gs.needsUpdate=!0,gs}var c1=`
uniform vec4 waves[3]; // wave vector, phase, amplitude
varying vec2 seaPoint;
varying vec2 coastUV;
uniform float span;
vec3 longWaves(vec2 p) {
  vec3 result = vec3(0.);
  for(int i=0; i<3; i++){
    vec4 wave = waves[i];
    float a = dot(p, wave.xy) + wave.z;
    result += wave.w * vec3(wave.xy * cos(a), sin(a));
  }
  return result;
}`,Q3=`
#include <common>
#include <shadowmap_pars_vertex>
${c1}
uniform sampler2D coast;
attribute float heave;
void main(){
  seaPoint = position.xz;
  coastUV = seaPoint / span + .5;
  vec3 transformed = position;
  float deep = 1. - smoothstep(.05,.23,texture2D(coast,coastUV).r);
  transformed.y += heave * deep * longWaves(seaPoint).z;
  vec3 transformedNormal = normalMatrix * normal;
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
}`,eM=`
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${c1}
uniform sampler2D ripples, coast;
uniform vec3 deep, sun, eye, sediment;
uniform vec4 plume;
uniform vec2 heading;
uniform vec4 travel, shelves[3], shelfTint[3];
uniform float windSea, rain, daylight, cloud, flash, level;
uniform int band;

void main(){
  // Four scales moving at different phase velocities. Hardware mip levels integrate the
  // unresolved slopes as the field of view or ground sample distance increases.
  vec2 p = vec2(dot(seaPoint, heading), dot(seaPoint, vec2(-heading.y,heading.x)));
  vec3 swell = longWaves(seaPoint);
  vec4 a = texture2D(ripples, p / 1129. - vec2(travel.x, .27)) * 2. - 1.;
  vec4 b = texture2D(ripples, p / 369. - vec2(travel.y, .65) + .018 * a.yz) * 2. - 1.;
  vec4 c = texture2D(ripples, p / 117. - vec2(travel.z, .14) + .018 * b.yz) * 2. - 1.;
  vec4 d = texture2D(ripples, p / 32. - vec2(travel.w, .52) + .016 * c.yz) * 2. - 1.;
  vec2 uv = abs(coastUV-.5);
  float shore = texture2D(coast, coastUV).r * (1.-smoothstep(.48,.5,max(uv.x,uv.y)));
  float rough = .12 + .88 * windSea;
  vec2 chop = (.10*a.xy + .16*b.xy + .19*c.xy + .16*d.xy) * rough;
  vec2 slope = swell.xy + mat2(heading, vec2(-heading.y,heading.x)) * chop;
  vec3 n = normalize(vec3(-slope.x, 1., -slope.y));
  float crest = .24*swell.z + .55*a.z + .68*b.z + .52*c.z + .35*d.z;
  float foam = smoothstep(1.10 - .58*windSea, 1.63 - .58*windSea, crest + .21*c.w + .21*d.z);
  foam *= windSea * (.68 + .27*d.w + .18*b.w);
  float wash = smoothstep(.27, .91, shore + .18*crest + .10*b.w + .16*(.5-level));
  foam = max(foam, wash * (.25 + .60*rough) * (.77 + .23*c.z));
  // The silt plume shares the wave field and never clips through the undulating surface.
  float silt = 0.;
  if(sediment.z > 0.){
    vec2 offset = mat2(sediment.x, sediment.y, -sediment.y, sediment.x) * (seaPoint - plume.xy);
    float r = length(offset * plume.zw) + .21*a.z + .10*b.y + .05*c.z;
    silt = sediment.z * (1.-smoothstep(.53,1.08,r)) * (.91 + .21*b.z);
  }
  float shadow = getShadowMask();
  vec3 color;
  if(band == 2){
    // Rougher seas break up the dark radar background. Never add optical reflections.
    float clutter = clamp(.45 + .24*crest + 1.8*dot(eye.xz, slope), .0, 1.);
    color = vec3((.0018 + .018 * rough * clutter + .033*foam + .005*silt) * shadow);
  }else if(band == 1){
    color = vec3(.107 + .011*crest + .022*foam - .008*rain + .055*silt);
  }else{
    vec3 body = deep;
    for(int i=0; i<3; i++){
      vec4 shelf = shelves[i];
      float r = length((seaPoint - shelf.xy) * shelf.zw);
      float depth = r + .08*a.z + .035*b.z + .018*c.z + .09*(level-.5);
      body = mix(body, shelfTint[i].rgb, shelfTint[i].a * (1.-smoothstep(.62,1.09,depth)));
    }
    body = mix(body, vec3(.39,.47,.34), silt);
    float direct = shadow * (1.-.82*cloud) * smoothstep(.0,.16,sun.y);
    float low = 1.-smoothstep(.02,.47,sun.y);
    vec3 warmth = mix(vec3(1.,.97,.87), vec3(1.,.44,.16), low);
    float grazing = 1. - clamp(dot(eye,n), 0., 1.);
    float fresnel = .021 + .979 * pow(grazing,5.);
    vec3 sky = mix(vec3(.13,.32,.58), vec3(.45,.52,.58), cloud);
    sky = mix(sky, warmth, .75*low*direct*grazing);
    // Wind-roughened sun glitter. Broaden the lobe where the pixel covers many facets.
    float footprint = length(fwidth(seaPoint));
    float width = .0007 + .0016*rough + .0038*smoothstep(.7,8.,footprint) + .003*rain;
    float mismatch = 1. - clamp(dot(reflect(-sun,n), eye), 0., 1.);
    float glitter = .0011/width * exp(-mismatch/width);
    float wet = rain * (.012 + .016*c.w + .012*b.w);
    vec3 lit = body * (.53 + .26*crest + .64*direct*max(0.,dot(n,sun)));
    lit += sky * (fresnel + wet) + warmth*glitter*direct;
    lit = mix(lit, vec3(.65,.76,.79) * (.42 + .50*direct), foam);
    color = lit * (.06 + .94*daylight) + flash * (lit + vec3(.05,.07,.09));
  }
  gl_FragColor = vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function tM(n,{ripples:e,travel:t,windSea:i}){let s=n.clone();return s.color=n.color,s.onBeforeCompile=r=>{Object.assign(r.uniforms,{ripples:e,travel:t,windSea:i}),r.vertexShader=`varying vec2 waterXZ;
`+r.vertexShader.replace("#include <worldpos_vertex>",`
      #include <worldpos_vertex>
      waterXZ = (modelMatrix * vec4(transformed, 1.)).xz;`),r.fragmentShader=`
      varying vec2 waterXZ;
      uniform sampler2D ripples;
      uniform vec4 travel;
      uniform float windSea;
    `+r.fragmentShader.replace("#include <map_fragment>",`
      vec4 chop = texture2D(ripples, waterXZ / 73. - vec2(travel.z,0.)) * 2. - 1.;
      vec4 froth = texture2D(ripples, vMapUv * vec2(2.2,.8) - vec2(travel.w,0.) + .04*chop.xy) * 2. - 1.;
      vec2 trail = vMapUv + (.016 + .035*windSea) * (chop.xy + froth.yz);
      vec4 spray = texture2D(map, trail);
      spray.a *= clamp(.85 + .65*chop.z + .82*froth.x + .26*froth.w, .07, 1.5);
      diffuseColor *= spray;`)},s}function nM(){let n=new hi(2,2,160,160).rotateX(-Math.PI/2),e=n.attributes.position,t=new fn(new Float32Array(e.count),1),i=s=>s*1750+56e3*s**17;for(let s=0;s<e.count;s++){let r=e.getX(s),a=e.getZ(s);t.setX(s,1-en.smoothstep(Math.max(Math.abs(r),Math.abs(a)),.53,.72)),e.setXYZ(s,i(r),0,i(a))}return n.setAttribute("heave",t),n}function ji(n,e,t=1325653){let i=e*1.75,s=Vd.clone(Ve.lights),r=()=>Array.from({length:3},()=>new It(0,0,0,0)),a={span:i,deep:new tt(t),ripples:K3(),coast:null,waves:r(),shelves:r(),shelfTint:r(),plume:new It,sediment:new G,heading:new Fe,sun:new G,eye:new G,travel:new It,windSea:0,rain:0,daylight:1,cloud:0,flash:0,level:0,band:0};for(let[h,f]of Object.entries(a))s[h]={value:f};let o=new ht(nM(),new Qt({lights:!0,uniforms:s,vertexShader:Q3,fragmentShader:eM}));o.name="sea",o.receiveShadow=!0,n.add(o);let c,l,d=0;return o.shore=h=>{if(!c){let f=document.createElement("canvas");f.width=f.height=768,c=f.getContext("2d",{alpha:!1}),c.translate(384,384),c.scale(768/i,768/i),c.lineJoin="round",c.strokeStyle="rgba(255,255,255,.2)",s.coast.value=new zn(f),s.coast.value.flipY=!1}c.beginPath();for(let[f,p]of h)c.lineTo(f,p);c.closePath();for(let f of[76,41,24,15,9,6,3])c.lineWidth=f,c.stroke()},o.shallows=(h,f,p,m,x,g)=>{let u=new tt(x);a.shelves[d].set(h,f,1/p,1/m),a.shelfTint[d++].set(u.r,u.g,u.b,g)},o.silt=(h,f,p,m,x,g=0)=>{a.plume.set(h,f,1/p,1/m),a.sediment.set(Math.cos(g),Math.sin(g),x)},o.moor=()=>{for(let p of[...n.children])p.userData.L&&p.position.y===0&&o.add(p);let{position:h,heave:f}=o.geometry.attributes;for(let p of o.children){for(let g of p.children)g.userData.wake&&(l??(l=tM(g.material,s)),g.material=l);let{min:m,max:x}=new pn().setFromObject(p);for(let g=0;g<h.count;g++){let u=h.getX(g),v=h.getZ(g),b=Math.max(m.x-u,u-x.x,m.z-v,v-x.z);b<120&&f.setX(g,Math.min(f.getX(g),en.smoothstep(b,72,120)))}}},o.updateSea=(h,f,p,m)=>{let{seed:x,wind:g,sun:u,rain:v,cover:b,daylight:y,flash:_}=p;o.position.y=s.level.value=J3(h,x,f),s.band.value=Ot(m.mode)?2:m.mode==="IR"?1:0;let M=m.azimuth*Al,R=m.elevation*Al;a.eye.set(Math.sin(M)*Math.cos(R),Math.sin(R),-Math.cos(M)*Math.cos(R)),a.sun.copy(u),s.rain.value=v,s.cloud.value=b,s.daylight.value=y,s.flash.value=_,s.windSea.value=en.smoothstep(g.speed,1,17);let k=Math.atan2(g.z,g.x);a.heading.set(Math.cos(k),Math.sin(k));let w=.1+.9*en.smoothstep(g.baseSpeed??g.speed,1,16);for(let T=0;T<3;T++){let C=Jr/[207,143,109][T],N=k+.95*(on(x,"swell"+T)-.5),S=Jr*on(x,"sea"+T)-f*Math.sqrt(9.81*C);a.waves[T].set(C*Math.cos(N),C*Math.sin(N),S%Jr,[.58,.35,.23][T]*w)}for(let T=0;T<4;T++){let C=[1129,369,117,32][T],N=Math.sqrt(9.81*C/(13*Jr));a.travel.setComponent(T,(on(x,"chop"+T)+f*N/C)%1)}},o.disposeSea=()=>{s.coast.value?.dispose(),l?.dispose(),o.material.dispose()},o}var Eh=new Map;function K(n,e=.6,t=.5,i={}){let s=[n,e,t,JSON.stringify(i)].join();if(!Eh.has(s)){let{hide:r,...a}=i,o=new In({color:n,roughness:.82,metalness:0,...a});o.userData.tone={EO:n,SAR:e,IR:t,hide:r||{},opacity:a.opacity??1},Eh.set(s,o)}return Eh.get(s)}function d1(n){for(let e of Eh.values()){let t=e.userData.tone;n==="EO"?e.color.setHex(t.EO):e.color.setScalar(n==="SAR"?t.SAR**1.6:.08+.8*t.IR),e.visible=!t.hide[n]}}var ne={grey:8752533,deck:6975864,light:11120822,dark:3883078,white:15330538,black:1513756,red:11680304,rust:9063226,hatch:10722450,yellow:14264615,blue:3104138,green:4156239,orange:14248479,wood:8018490,camo:6124423,navy:2572894,concrete:10132375,tarmac:5593436,sand:14207395,olive:5988680,tarp:7304536,canvas:13617848},iM=new ts(1,1,1),sM=new Qs(1,1,1,20),rM=new Wo(1,28),aM=new Hi(.78,1,28),Ah=new fi(1,20,14);function Kr(n,e,t,i,s,r,a,o,c,l=!0){let d=new ht(e,t);return d.position.set(i,s,r),d.scale.set(a,o,c),d.castShadow=l,d.receiveShadow=!0,n.add(d),d}var fe=(n,e,t,i,s,r,a,o=0)=>Kr(n,iM,a,e,o+r/2,t,i,r,s),dn=(n,e,t,i,s,r,a=0)=>Kr(n,sM,r,e,a+s/2,t,i,s,i);function h1(n,e,t,i,s,r,a,o){let c=Kr(n,e,a,t,o,i,s,r,1,!1);return c.rotation.x=-Math.PI/2,c}var Th=(n,e,t,i,s,r)=>h1(n,rM,e,t,i,i,s,r),f1=(n,e,t,i,s,r)=>h1(n,aM,e,t,i,i,s,r),lu=new Map;function hu(n,e,t,i,s){let r=[n,e,t,i,s].join();if(!lu.has(r)){let a=new er,o=e/2,c=-n/2,l=n/2;a.moveTo(c,-o*(1-s*2.5)),a.lineTo(c+n*s,-o),a.lineTo(l-n*i,-o),a.quadraticCurveTo(l-n*i*.35,-o*.72,l,0),a.quadraticCurveTo(l-n*i*.35,o*.72,l-n*i,o),a.lineTo(c+n*s,o),a.lineTo(c,o*(1-s*2.5)),a.closePath();let d=new Nr(a,{depth:t,bevelEnabled:!1,curveSegments:8}).rotateX(-Math.PI/2);d.userData.shared=!0,lu.set(r,d)}return lu.get(r)}function gn(n,e,t,i,s,{bow:r=.2,stern:a=.05,deck:o=ne.deck,sar:c=.85,ir:l=.55}={}){let d=new ht(hu(e,t,i,r,a),K(s,c,l));d.castShadow=d.receiveShadow=!0,n.add(d);let h=new ht(hu(e-3,t-1.6,.25,r,a),K(o,c,l));return h.position.y=i,h.receiveShadow=!0,n.add(h),i+.25}function to(n,e,t,i,s,r,a,o=ne.yellow){dn(n,e,t,.9,s,K(o,.9,.5),i);let c=fe(n,0,0,r,1.2,1.2,K(o,.9,.5),0),l=a*Math.PI/180;c.position.set(e+Math.cos(l)*r/2,i+s,t+Math.sin(l)*r/2),c.rotation.y=-l}function cu(n,e,t,i,s){f1(n,e,t,i,K(ne.white,.5,.5),s+.05),fe(n,e,t,i*.9,.5,.05,K(ne.white,.5,.5),s)}function oM(n,e,t,i){fe(n,e,t,11,2.6,2.6,K(5397074,.8,.7),i),fe(n,e-7,t,6,.8,1,K(5397074,.8,.7),i+1);let s=fe(n,e+1,t,15,.5,.15,K(ne.dark,.5,.5),i+3);s.rotation.y=.6}var Rl={lhd(n){let e=gn(n,237,36,14,ne.grey,{bow:.16,stern:.01,deck:6581106});fe(n,18,12.5,62,9,16,K(ne.light,.9,.6),e),fe(n,22,12.5,8,6,12,K(ne.grey,.9,.6),e+16),dn(n,4,12.5,2.2,6,K(ne.dark,.9,.95),e+16);for(let t=0;t<6;t++)f1(n,-92+t*34,-7,8,K(ne.white,.5,.5),e+.06);return fe(n,0,-7,200,.7,.05,K(ne.white,.5,.5),e),fe(n,-117,0,4,24,9,K(ne.dark,.7,.4),3),fe(n,60,-1,14,14,.1,K(ne.dark,.6,.5),e),fe(n,-70,14,14,9,.1,K(ne.dark,.6,.5),e),{L:237,B:36}},roro(n){let e=gn(n,185,27,9,ne.white,{bow:.2,stern:.02,deck:ne.light});fe(n,-6,0,150,25,15,K(ne.white,.9,.55),e),fe(n,58,0,18,22,6,K(ne.white,.9,.55),e+15),fe(n,-60,0,9,7,9,K(ne.navy,.9,.95),e+15);let t=fe(n,-99,6,16,9,.8,K(ne.light,.8,.5),4);t.rotation.z=-.22;for(let i=0;i<6;i++)fe(n,-40+i*18,i%2?11.4:-11.4,8,2.4,2.4,K(ne.orange,.7,.5),e+15);return{L:185,B:27}},hospital(n){let e=gn(n,178,25,9,ne.white,{deck:ne.white});fe(n,0,0,118,21,12,K(ne.white,.9,.55),e),fe(n,30,0,26,18,5,K(ne.white,.9,.55),e+12),dn(n,-20,0,3.2,9,K(ne.light,.9,.95),e+12);for(let t of[-45,5,62])fe(n,t,0,14,4.2,.12,K(ne.red,.6,.5),e+(t===62?0:12)),fe(n,t,0,4.2,14,.12,K(ne.red,.6,.5),e+(t===62?0:12));return fe(n,0,12.6,150,.4,2.2,K(ne.green,.8,.5),4),fe(n,0,-12.6,150,.4,2.2,K(ne.green,.8,.5),4),{L:178,B:25}},minelayer(n){let e=gn(n,115,15,7,ne.grey);fe(n,22,0,30,12,9,K(ne.light,.9,.6),e),dn(n,6,0,1.6,7,K(ne.dark,.9,.95),e+4),fe(n,44,0,5,4,2.5,K(ne.grey,.9,.5),e),to(n,-8,0,e,9,14,180);for(let t of[-4,4]){fe(n,-34,t,44,1,.3,K(ne.dark,.8,.5),e);for(let i=0;i<12;i++)dn(n,-54+i*3.6,t,1,1.4,K(ne.black,.9,.5),e+.3)}return{L:115,B:15}},auxiliary(n){let e=gn(n,125,17,8,ne.grey);fe(n,-42,0,22,15,12,K(ne.light,.9,.6),e),dn(n,-50,0,1.8,6,K(ne.dark,.9,.95),e+12);for(let t of[-12,22])to(n,t,0,e,14,16,0,ne.light),fe(n,t+14,0,16,11,1.2,K(ne.hatch,.8,.5),e);return{L:125,B:17}},destroyer(n,{L:e=157,B:t=17,big:i=!1,helicopter:s=!1}={}){let r=gn(n,e,t,8,8357775,{bow:.26,stern:.03,deck:6449778}),a=e/157;return fe(n,60*a,0,6,5,3,K(ne.light,.9,.6),r),fe(n,66*a,0,9,.7,.7,K(ne.dark,.9,.5),r+1.5),fe(n,44*a,0,i?22:14,t*.55,.5,K(ne.dark,.95,.5),r),fe(n,22*a,0,26*a,t*.82,11,K(9410462,.95,.6),r),fe(n,16*a,0,8,7,14,K(ne.grey,.95,.6),r+11),fe(n,-10*a,0,12*a,t*.5,8,K(ne.grey,.95,.95),r),fe(n,-27*a,0,i?24:12,t*.55,.5,K(ne.dark,.95,.5),r),fe(n,-46*a,0,20*a,t*.8,7.5,K(9410462,.95,.6),r),cu(n,-66*a,0,t*.33,r),s&&oM(n,-66*a,0,r),{L:e,B:t}},frigate:(n,e)=>Rl.destroyer(n,{L:134,B:16,...e}),cruiser:(n,e)=>Rl.destroyer(n,{L:180,B:20,big:!0,...e}),cable(n){let e=gn(n,140,21,9,ne.white,{deck:ne.navy});fe(n,38,0,24,19,13,K(ne.white,.9,.6),e),cu(n,58,0,7,e+.3);for(let i of[-2,-24,-46])dn(n,i,0,7.5,3,K(ne.light,.9,.5),e);let t=dn(n,-70,0,6,2.4,K(ne.yellow,.95,.5),e);return t.rotation.x=Math.PI/2,t.position.y=e+4,fe(n,-64,0,8,5,6,K(ne.yellow,.9,.5),e),dn(n,20,0,2,6,K(ne.navy,.9,.95),e+13),{L:140,B:21}},tug(n){let e=gn(n,38,11,4,ne.black,{bow:.3,deck:ne.rust});return fe(n,4,0,13,8,6,K(ne.white,.9,.6),e),dn(n,-1,0,1.2,4,K(ne.orange,.9,.95),e+6),{L:38,B:11}},tender(n){let e=gn(n,150,20,9,ne.grey);return fe(n,48,0,26,17,12,K(ne.light,.9,.6),e),fe(n,-52,0,22,16,8,K(ne.light,.9,.6),e),dn(n,-52,0,2,6,K(ne.dark,.9,.95),e+8),to(n,14,0,e,16,26,200),to(n,-18,0,e,16,26,20),{L:150,B:20}},submarine(n,{L:e=76,B:t=8,boomer:i=!1}={}){let s=new ht(new $o(t/2,e-t,6,14).rotateZ(Math.PI/2),K(1777186,.7,.35,{roughness:.5}));if(s.scale.y=.62,s.position.y=.2,s.castShadow=!0,n.add(s),fe(n,e*.14,0,e*.1,t*.34,5.5,K(2369581,.75,.35),1.6),fe(n,-e*.02,0,e*.7,t*.16,.2,K(3817285,.7,.35),3.9),i){fe(n,-e*.1,0,e*.3,t*.78,1.9,K(2106150,.75,.35),1.8);for(let r=0;r<6;r++)for(let a of[-1.9,1.9])Th(n,-e*.1-e*.12+r*e*.048,a,1.25,K(4869973,.7,.4),3.75)}return{L:e,B:t}},ssbn:n=>Rl.submarine(n,{L:135,B:12.5,boomer:!0}),ssn:n=>Rl.submarine(n,{L:110,B:11}),trawler(n,{cargo:e=!1,tint:t=0}={}){let i=gn(n,50,9,3.6,[ne.blue,2905462,3498636][t%3],{bow:.26,deck:8096399});return fe(n,-8,0,12,7,6,K(ne.white,.9,.6),i),dn(n,-10,0,.8,3,K(ne.dark,.9,.95),i+6),fe(n,6,0,.8,.8,9,K(ne.light,.9,.5),i),fe(n,-19,0,3,7,5,K(ne.light,.9,.5),i),e&&fe(n,14,0,14,6.4,2.6,K(ne.tarp,.8,.5),i),{L:50,B:9}},fishing(n,{tint:e=0,size:t=0}={}){let i=[24,30,38][t%3],s=[6,7,8][t%3],r=gn(n,i,s,2.6,[ne.wood,ne.green,10107698,3041923,9075285][e%5],{bow:.3,deck:9272158,sar:.4});fe(n,-i*.22,0,i*.22,s*.7,3.6,K([ne.white,14209720,10469577][e%3],.5,.55),r),fe(n,i*.16,0,i*.3,s*.66,1,K(4020810,.3,.5),r);for(let a=0;a<5;a++)Kr(n,Ah,K(a%2?ne.orange:ne.yellow,.2,.5),i*.06+a*i*.05,r+1.3,(a%3-1)*s*.2,.9,.9,.9);return{L:i,B:s}},missileboat(n){for(let e of[-4.4,4.4]){let t=new ht(hu(43,3.4,2.6,.3,.02),K(ne.camo,.9,.55));t.position.z=e,t.castShadow=!0,n.add(t)}fe(n,0,0,34,11.6,1.6,K(ne.camo,.9,.55),2.2),fe(n,6,0,10,7,3.4,K(7176854,.9,.6),3.8),fe(n,3,0,1,1,6,K(ne.dark,.9,.5),7.2);for(let e of[-3,3]){let t=fe(n,-11,e,9,2.6,2.4,K(5070962,.95,.5),3.9);t.rotation.z=.2}return{L:43,B:12}},fac(n){let e=gn(n,43,8,3,7897740,{bow:.34});return fe(n,2,0,12,6,3.6,K(ne.light,.9,.6),e),fe(n,14,0,3,2.4,1.8,K(ne.grey,.9,.5),e),fe(n,-12,0,8,5.4,1.8,K(ne.dark,.9,.5),e),{L:43,B:8}},bulk(n,{L:e=210}={}){let i=gn(n,e,32,12,ne.black,{bow:.12,stern:.03,deck:ne.rust}),s=Math.round((e-60)/27);fe(n,-e/2+17,0,18,27,20,K(ne.white,.9,.6),i),dn(n,-e/2+14,0,2.6,7,K(ne.navy,.9,.95),i+20);for(let r=0;r<s;r++){let a=-e/2+44+r*27;fe(n,a,0,19,24,1.6,K(ne.hatch,.85,.5),i),r<s-1&&r%2===0&&to(n,a+13.5,0,i,14,20,r%4?40:-140)}return{L:e,B:32}},tanker(n){let e=gn(n,180,30,11,ne.black,{bow:.12,stern:.03,deck:8205097});fe(n,-70,0,18,26,18,K(ne.white,.9,.6),e),dn(n,-76,0,2.6,6,K(ne.dark,.9,.95),e+18),fe(n,12,0,120,2.4,1.6,K(ne.light,.9,.5),e);for(let t of[-5,5])fe(n,12,t,120,.8,1,K(ne.light,.9,.5),e);fe(n,14,0,6,26,2.2,K(ne.light,.9,.5),e);for(let t=0;t<5;t++)fe(n,-34+t*24,0,1,24,.8,K(ne.light,.9,.5),e);return{L:180,B:30}},replenishment(n){let e=gn(n,178,25,10,ne.grey);fe(n,62,0,20,20,12,K(ne.light,.9,.6),e),fe(n,-52,0,26,21,10,K(ne.light,.9,.6),e),dn(n,-52,0,2.4,6,K(ne.dark,.9,.95),e+10);for(let t of[30,8,-14]){fe(n,t,0,3,23,1.2,K(ne.grey,.9,.5),e+12);for(let i of[-11,11])fe(n,t,i,1.4,1.4,14,K(ne.grey,.9,.5),e)}return cu(n,-78,0,8,e),{L:178,B:25}},dredger(n){let e=gn(n,120,22,6,2764081,{bow:.02,stern:.02,deck:9190190});fe(n,-10,0,30,18,9,K(ne.white,.9,.6),e),fe(n,16,0,16,16,5,K(12172472,.9,.75),e);let t=fe(n,82,0,56,6,3,K(ne.yellow,.95,.5),e-1);t.rotation.z=-.14,fe(n,48,0,8,20,14,K(ne.yellow,.9,.5),e),fe(n,48,0,30,1.6,1.6,K(ne.yellow,.9,.5),e+14);for(let i of[-6,6])fe(n,-52,i,3,3,30,K(ne.dark,.95,.5),e-4);return fe(n,-52,0,10,18,4,K(ne.grey,.9,.5),e),{L:120,B:22}},cranebarge(n){let e=gn(n,80,28,4,3817285,{bow:.02,stern:.02,deck:8159623});fe(n,-22,0,14,12,8,K(ne.yellow,.9,.6),e);let t=fe(n,12,0,62,3,3,K(ne.yellow,.95,.5),e+8);return t.rotation.z=-.42,t.position.y=e+22,fe(n,26,8,12,8,4,K(ne.white,.9,.6),e),{L:80,B:28}},survey(n){let e=gn(n,70,14,5,ne.white,{deck:5013358});fe(n,10,0,22,11,8,K(ne.white,.9,.6),e),dn(n,4,0,1.4,5,K(ne.orange,.9,.95),e+8);for(let t of[-5,5]){let i=fe(n,-30,t,1.2,1.2,10,K(ne.yellow,.9,.5),e);i.rotation.z=-.3}return fe(n,-33,0,1.2,11,1.2,K(ne.yellow,.9,.5),e+9),{L:70,B:14}},heavylift(n,{cargo:e=!1}={}){let t=gn(n,170,40,8,3027768,{bow:.1,stern:.01,deck:6383469});fe(n,66,0,16,30,16,K(ne.white,.9,.6),t);for(let i of[-17,17])fe(n,-74,i,8,5,12,K(ne.orange,.9,.6),t);return e&&fe(n,-10,0,60,30,6,K(ne.yellow,.9,.5),t),{L:170,B:40}},barge(n){let e=gn(n,60,20,3,3356733,{bow:.02,stern:.02,deck:7304571});return fe(n,0,0,30,12,3,K(ne.rust,.85,.5),e),{L:60,B:20}},workboat(n,{spheres:e=!1}={}){let t=gn(n,30,8,2.6,3163740,{bow:.3,deck:8424080});if(fe(n,5,0,8,6,4,K(ne.white,.9,.6),t),e)for(let i=0;i<6;i++)Kr(n,Ah,K(ne.black,.9,.4),-6-(i>>1)*2.8,t+1.3,i%2?1.6:-1.6,1.1,1.1,1.1);return{L:30,B:8}}};function mt(n,e,t,i,s={}){let r=new wt,a=Rl[n](r,s);return s.speed&&cM(r,a,s.speed),s.awning&&fe(r,-a.L*.2,0,a.L*.3,a.B*.8,.3,K(ne.canvas,.3,.5),s.awning),r.position.set(e,0,t),r.rotation.y=(90-i)*Math.PI/180,r.userData={kind:n,...a,x:e,z:t,heading:i},r}var du;function lM(){if(!du){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d"),t=e.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.45,"#aaa"),t.addColorStop(1,"#000"),e.fillStyle=t,e.fillRect(0,0,128,128),du=new zn(n)}return du}var Sh;function cM(n,{L:e,B:t},i){if(!Sh){let o=document.createElement("canvas");o.width=256,o.height=64;let c=o.getContext("2d"),l=c.createImageData(256,64);for(let d=0;d<64;d++)for(let h=0;h<256;h++){let f=h/255,p=Math.abs(d/31.5-1),m=.12+.88*f,x=Math.max(0,1-p/(m*.45))*(1-f)**1.4,g=Math.exp(-(((p-m)/.05)**2))*(1-f)**.7*.8,u=.75+.25*Math.sin(h*1.7+d*2.3)*Math.sin(h*.31),v=Math.min(1,(x+g)*u);l.data.set([235,243,244,255*v],4*(d*256+h))}c.putImageData(l,0,0),Sh=new zn(o),Sh.colorSpace=Xt}let s=Math.max(4,i)*e*.22,r=t*(2.4+i*.2),a=new ht(new hi(s,r).rotateX(-Math.PI/2),K(16777215,.38,.42,{map:Sh,transparent:!0,depthWrite:!1,roughness:1}));a.scale.x=-1,a.position.set(-e/2-s/2+e*.12,.35,0),a.renderOrder=2,a.userData.wake=!0,n.add(a)}var it={vehicle(n,e,t,i){let s=fe(n,e,t,7,2.8,2.6,K(ne.olive,.9,.6));return s.rotation.y=i,s},bus(n,e,t,i){let s=fe(n,e,t,12,2.6,3,K([ne.white,ne.yellow,10469577][Math.abs(Math.round(e+t))%3],.9,.6));return s.rotation.y=i,s},crowd(n,e,t,i,s){for(let r=0;r<i;r++){let a=r*2.4,o=s*Math.sqrt((r+.5)/i);fe(n,e+Math.cos(a)*o,t+Math.sin(a)*o,.6,.6,1.7,K([13222578,9072478,5205898,11684410][r%4],.1,.8))}},mines(n,e,t,i,s){for(let r=0;r<i;r++){fe(n,e,t+r*5,s*2.6,1.6,.5,K(ne.dark,.8,.5));for(let a=0;a<s;a++){let o=dn(n,e-s*1.3+1.3+a*2.6,t+r*5,.55,2,K(ne.black,.9,.45),.5);o.rotation.x=Math.PI/2,o.position.y=1.1}}},mobileCrane(n,e,t,i,s=0){fe(n,e,t,12,3.2,3,K(ne.yellow,.9,.6),s),to(n,e,t,s+3,6,26,i)},building(n,e,t,i,s,r,a=11907752,o=0){let c=fe(n,e,t,i,s,r,K(a,.7,.55));return c.rotation.y=o,c},pad(n,e,t,i,s){if(fe(n,e,t,i,i,.5,K(12170923,.35,.55)),s){let r=i/2+4,a=K(9207651,.5,.5);fe(n,e,t-r,i+16,8,4,a),fe(n,e-r,t,8,i+8,4,a),fe(n,e+r,t,8,i+8,4,a)}},radar(n,e,t,i=0){fe(n,e,t,12,6,4,K(ne.olive,.95,.65),.5);let s=fe(n,e,t,10,.9,5,K(13620176,1,.6),4.5);s.rotation.y=i,s.rotation.x=.2,s.userData.spin=.6,fe(n,e+22,t+14,7,4,3,K(9409930,.9,.8),.5);let r=fe(n,e+11,t+7,26,1.2,.2,K(5918010,.2,.45),.5);r.rotation.y=-.57},dome(n,e,t){fe(n,e,t,8,8,9,K(12434096,.7,.55),.5),Kr(n,Ah,K(ne.white,.35,.5),e,12.5,t,3.4,3.4,3.4)},plant(n,e,t){fe(n,e,t-10,34,12,6,K(11122104,.8,.6),.5);for(let i=0;i<4;i++)dn(n,e-15+i*10,t+10,4,7,K(ne.white,.9,.5),.5);fe(n,e,t+1,30,.8,.8,K(ne.light,.8,.5),.5)},tel(n,e,t,i){let s=new wt;fe(s,0,0,12,3,2.2,K(ne.olive,.95,.6)),fe(s,4.4,0,3,3,1.4,K(ne.olive,.95,.6),2.2);let r=fe(s,-2.4,0,8,2.8,2.2,K(5001792,1,.55),2.4);r.rotation.z=-.5,r.position.y=5,s.position.set(e,.5,t),s.rotation.y=i,n.add(s)},truck(n,e,t,i,s=ne.olive){let r=new wt;fe(r,0,0,9,2.6,2.4,K(s,.9,.6)),fe(r,3.6,0,2.4,2.6,1,K(s,.9,.6),2.4),r.position.set(e,.5,t),r.rotation.y=i,n.add(r)},tarp(n,e,t,i,s){fe(n,e,t,i,s,3,K(ne.tarp,.15,.5,{hide:{SAR:!0}}),.5)},fighter(n,e,t,i,s=!1,r=!1){let a=new wt,o=s?K(9278619,.04,.5):K(8226189,.95,.62),c=s?.15:2.2,d=fe(a,0,0,21.5,2.4,s?.5:1.6,o,c);r&&(d.scale.x=15,d.rotation.y=.4);for(let h of[-1,1]){let f=fe(a,-2.5,h*4.4,8.5,7.4,s?.3:.45,o,c+.3);f.rotation.y=h*.62,r&&(f.scale.z=4.2);let p=fe(a,-9.4,h*2.6,3.4,3.2,.35,o,c+.3);if(p.rotation.y=h*.5,!s){let m=fe(a,-8.6,h*1.7,3.6,.35,3.6,o,c+1);m.rotation.x=h*.18}}if(!s)for(let[h,f]of[[6.5,0],[-2.5,2.2],[-2.5,-2.2]])fe(a,h,f,.7,.5,2.2,K(ne.black,.6,.5),0);a.position.set(e,.3,t),a.rotation.y=i,n.add(a)},uav(n,e,t,i){let s=new wt,r=K(12041408,.8,.55);fe(s,0,0,11,1.3,1.3,r,1.5),fe(s,-.5,0,1.7,20,.25,r,2.2);for(let a of[-1,1]){let o=fe(s,-5,a*1.4,1.4,3,.2,r,2.2);o.rotation.x=a*.6}fe(s,3,0,.4,.4,1.5,K(ne.black,.5,.5),0),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},van(n,e,t,i){let s=new wt;fe(s,0,0,8,2.6,3,K(10133647,.9,.7)),fe(s,5.2,0,2.4,2.6,2.2,K(10133647,.9,.7));let r=Kr(s,Ah,K(ne.white,.9,.5),-1,4.6,0,1.8,.5,1.8);r.rotation.z=.5,s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},bowser(n,e,t,i){let s=new wt;dn(s,0,0,1.3,7,K(10988188,.9,.6)).rotation.z=Math.PI/2,s.children[0].position.y=1.9,fe(s,4.6,0,2.2,2.5,2.2,K(ne.olive,.9,.7)),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},trolley(n,e,t){fe(n,e,t,3,1.4,.9,K(ne.yellow,.8,.5),.3)},pontoon(n,e,t,i){let s=fe(n,e,t,12,4,1.4,K(ne.orange,.75,.5),0);s.rotation.y=i},pen(n,e,t){let i=new ht(new Fr(14,.7,6,28).rotateX(Math.PI/2),K(ne.black,.45,.5));i.position.set(e,.5,t),n.add(i),Th(n,e,t,13.4,K(2050642,.05,.3,{transparent:!0,opacity:.55}),.25)},pipeline(n,e){for(let t=1;t<e.length;t++){let[i,s]=e[t-1],[r,a]=e[t],o=Math.hypot(r-i,a-s),c=Math.max(1,Math.round(o/12));for(let l=0;l<c;l++){let d=(l+.5)/c,h=fe(n,i+(r-i)*d,s+(a-s)*d,10,1.6,1.2,K(l%2?ne.orange:ne.black,.7,.5),0);h.rotation.y=-Math.atan2(a-s,r-i)}}},patch(n,e,t,i,s,r,a,o=.12,c=.05){let l=Th(n,e,t,1,K(r,c,.3,{transparent:!0,opacity:a,depthWrite:!1}),o);return l.scale.set(i,s,1),l},net(n,e,t,i,s,r=0){let a=fe(n,e,t,i,s,.6,K(5595466,0,.5,{hide:{SAR:!0}}),36);a.rotation.y=r;for(let o=0;o<7;o++){let c=fe(n,e+(o-3)*i*.13,t+(o*37%9-4)*s*.07,i*.12,s*.3,.4,K([4147767,7301708,5069381][o%3],0,.5,{hide:{SAR:!0}}),36.5);c.rotation.y=r+o}},smoke(n,e,t,i,s=9){for(let r=0;r<s*3;r++){let a=r*2.39,o=i*.85*Math.sqrt(r/(s*3)),c=i*(.26+.16*(r*7%5)/4),l=Th(n,e+Math.cos(a)*o+r*i*.012,t+Math.sin(a)*o*.7,c,K(14277849,0,.45,{transparent:!0,opacity:.5,depthWrite:!1,roughness:1,alphaMap:lM(),hide:{SAR:!0}}),22+r%6*9);l.renderOrder=5}},cover(n,e,t,i,s,r=0){let a=fe(n,e,t,i,s,5,K(10331034,.1,.5,{hide:{SAR:!0}}),0);a.rotation.y=r},staging(n,e,t,i,s){for(let r of[-s/2,s/2])fe(n,e+r,t,1.2,i,12,K(12165466,.8,.5),0);for(let r=0;r<6;r++)fe(n,e,t-i/2+r*i/5,s,1,1,K(12165466,.8,.5),12)},platform(n,e,t){for(let[s,r]of[[-18,-18],[18,-18],[-18,18],[18,18]])dn(n,e+s,t+r,1.6,16,K(ne.yellow,.95,.5),-4);fe(n,e,t,44,44,2.4,K(9081240,.95,.55),12),fe(n,e-8,t-6,16,12,6,K(ne.white,.9,.6),14.4),fe(n,e+12,t+10,1.6,1.6,26,K(ne.light,.95,.5),14.4);let i=fe(n,e+12,t+10,8,.8,3,K(ne.white,1,.6),40);i.userData.spin=.5}};function p1(n){let e=0;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619)>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var fu=new Map;function dM(n){if(fu.has(n))return fu.get(n);let e=256,t=document.createElement("canvas");t.width=t.height=e;let i=t.getContext("2d"),s=p1("ground/"+n),r=i.createImageData(e,e),a=16,o=Float32Array.from({length:a*a},s),c=Float32Array.from({length:e*e},s);for(let h=0;h<e;h++)for(let f=0;f<e;f++){let p=f/e*a,m=h/e*a,x=Math.floor(p),g=Math.floor(m),u=p-x,v=m-g,b=(R,k)=>o[k%a*a+R%a],y=(1-v)*((1-u)*b(x,g)+u*b(x+1,g))+v*((1-u)*b(x,g+1)+u*b(x+1,g+1)),_=c[h*e+f],M=n==="scrub"?150+80*(y-.5)+60*(_-.5)-(_>.93?70:0):n==="concrete"?222+26*(y-.5)+14*(_-.5)-(f%64<1||h%64<1?26:0):n==="sand"?226+30*(y-.5)+10*(_-.5)+8*Math.sin((f+h*.4+y*30)*.5):205+36*(y-.5)+26*(_-.5);M=Math.max(0,Math.min(255,M)),r.data.set([M,M,M,255],4*(h*e+f))}i.putImageData(r,0,0);let l=new zn(t);l.wrapS=l.wrapT=qn,l.colorSpace=Xt;let d={scrub:260,concrete:190,sand:220,tarmac:150}[n];return l.repeat.set(1/d,1/d),fu.set(n,l),l}function Bt(n,e,{h:t=3,color:i=ne.sand,sar:s=.28,ir:r=.56,y:a=0,kind:o}={}){n.getObjectByName("sea").shore(e);let c=new er(e.map(([d,h])=>new Fe(d,-h)));o??(o=i===ne.concrete?"concrete":i===ne.tarmac?"tarmac":[ne.sand,13483413,14866100,13617318,15722182].includes(i)?"sand":"scrub");let l=new ht(new Nr(c,{depth:t,bevelEnabled:!1}).rotateX(-Math.PI/2),K(i,s,r,{roughness:.95,map:dM(o)}));l.position.y=a,l.receiveShadow=!0,l.castShadow=t>1.5,n.add(l)}var $n=(n,e,t,i)=>[[n,e],[t,e],[t,i],[n,i]];function Qr(n,e,t,i,s,r,{trees:a=60,huts:o=8,y:c=3,keep:l=()=>!0}={}){let d=[K(3361071,.42,.42),K(4019509,.42,.42),K(2834218,.42,.42)];for(let h=0;h<a;h++){let f=t+e()*(s-t),p=i+e()*(r-i),m=6+e()*12;if(!l(f,p))continue;let x=dn(n,f,p,m,5+e()*7,d[h%3],c);x.scale.z=m*(.7+e()*.5)}for(let h=0;h<o;h++){let f=t+e()*(s-t),p=i+e()*(r-i);l(f,p)&&(it.building(n,f,p,18+e()*30,12+e()*14,5+e()*6,[12170664,11117978,10133667,12035471][h%4],e()*.3).position.y+=c)}}var pu=(n,e)=>{let t=new wt;return t.position.y=e,n.add(t),t},uu=(n,e,t,i,s)=>vi(n,(e+i)/2,(t+s)/2,Math.abs(i-e)/2,Math.abs(s-t)/2,2847872,.38);function ea(n,e,t,i,s,r=18,a=.18){return Array.from({length:r},(o,c)=>{let l=c/r*Math.PI*2,d=1+a*(s()-.5)*2;return[n+Math.cos(l)*t*d,e+Math.sin(l)*i*d]})}var vi=(n,e,t,i,s,r=3116950,a=.62)=>n.getObjectByName("sea").shallows(e,t,i,s,r,a);function Cl(n,e,t,i,s,r,a){for(let o=0;o<n;o++)a(t+o%e*s,i+Math.floor(o/e)*r,o)}var u1={AMPHIB(n,e,t,i){ji(n,2400),Bt(n,$n(-1400,-1300,1400,-210),{color:7042393}),uu(n,-1400,-260,1400,-90),Qr(n,i,-1380,-1250,1380,-230,{trees:150,huts:26,keep:(c,l)=>!(c>-700&&c<700&&l>-720)&&Math.abs(l+555)>26}),Bt(n,$n(-640,-520,640,-196),{h:4.2,color:ne.concrete,sar:.22}),fe(n,0,-198,1280,3,.4,K(5593436,.3,.5),4.2);for(let c=0;c<17;c++)fe(n,-620+c*77.5,-200,1.6,1.6,1.2,K(ne.yellow,.8,.5),4.2);for(let c of[-560,560])it.mobileCrane(n,c,-226,90,4.2);Cl(36,12,420,-300,13,7,(c,l,d)=>fe(n,c,l,12,2.5,2.6*(1+(d%3===0?1:0)),K([10107698,3041923,9075285,4156239][d%4],.9,.55),4.2)),Bt(n,$n(700,-205,760,420),{h:3.5,color:7829103,sar:.5});for(let[c,l,d,h]of[[-430,-640,150,50],[-230,-640,150,50],[-20,-650,180,60],[240,-640,150,50],[470,-640,110,70]])it.building(n,c,l,d,h,13,12170664).position.y+=3;Bt(n,$n(-1400,-565,1400,-545),{h:3.2,color:ne.tarmac,sar:.12});let s=[-405,-135,135,405],r=[];({true:["lhd","lhd","lhd","lhd"],benign:["roro","roro","hospital","roro"],different:["minelayer","auxiliary","minelayer","auxiliary"]})[e].forEach((c,l)=>{let d=mt(c,s[l],-187+{lhd:18,roro:13.5,hospital:12.5,minelayer:7.5,auxiliary:8.5}[c],90);n.add(d),r.push(d)});let o=pu(n,4.2);if(e==="true"&&(Cl(108,27,-520,-470,9.5,14,(c,l)=>it.vehicle(o,c,l,0)),Cl(24,12,230,-470,12,16,(c,l)=>it.truck(o,c,l,Math.PI/2))),e==="benign"){Cl(12,6,-360,-440,22,20,(c,l)=>it.bus(o,c,l,.12));for(let[c,l]of[[-60,-300],[120,-330],[-250,-290],[330,-300]])it.crowd(o,c,l,70,34)}if(e==="different"&&(it.mines(o,-300,-440,6,34),it.mines(o,130,-440,6,34),it.mobileCrane(o,-400,-240,80),it.mobileCrane(o,140,-240,100),it.mines(o,-390,-262,1,8)),t){for(let c of r)it.net(n,c.userData.x,c.userData.z,262,60);it.net(n,-200,-420,520,150),it.smoke(n,60,-60,300,14),it.smoke(n,-420,-160,220,9)}return[...s.map(c=>[c,-178,120]),[-100,-420,260]]},SORTIE(n,e,t,i){ji(n,4200),Bt(n,$n(-2600,-2600,2600,-1210),{color:7042393}),uu(n,-2600,-1260,2600,-1060),Qr(n,i,-2500,-2500,2500,-1240,{trees:220,huts:40,keep:(o,c)=>!(o>-720&&o<720&&c>-1640)}),Bt(n,$n(-640,-1420,640,-1196),{h:4.2,color:ne.concrete,sar:.22});for(let o of[-430,-150,130,400])it.building(n,o,-1520,170,55,13).position.y+=3;Bt(n,[[-2600,120],[-320,60],[-260,130],[-2600,230]],{h:5,color:7236451,sar:.55}),Bt(n,[[2600,60],[320,20],[260,90],[2600,180]],{h:5,color:7236451,sar:.55});let s=[-405,-135,135,405],r=()=>s.map(o=>n.add(mt("lhd",o,-1168,90))),a=[];if(t){for(let o of s)fe(n,o,-1168,230,34,12,K(9080714,.06,.5)),it.net(n,o,-1168,262,60);return it.smoke(n,0,-600,520,16),it.smoke(n,0,80,420,12),[...s.map(o=>[o,-1168,130]),[0,300,500]]}if(e==="true"&&([420,780,1140,1500].forEach((o,c)=>n.add(mt("lhd",30+c*14,o,180,{speed:15}))),a.push([40,900,700],[0,-1168,500])),e==="benign"&&([[-520,-520,70],[-170,-360,95],[230,-480,80],[560,-300,110]].forEach(([o,c,l])=>n.add(mt("lhd",o,c,l,{awning:14.4}))),a.push([0,-420,650],[0,-1168,500])),e==="different"){r();for(let o=0;o<8;o++)n.add(mt("fac",-30+o%2*22,-150+o*175,180,{speed:30}));a.push([0,480,700],[0,-1168,500])}return a},SUBS(n,e,t,i){ji(n,2e3),Bt(n,$n(-1300,-1300,1300,-160),{color:6845274}),uu(n,-1300,-200,1300,-70),Qr(n,i,-1250,-1250,1250,-440,{trees:130,huts:22}),Bt(n,$n(-700,-420,700,-150),{h:4,color:ne.concrete,sar:.22}),vi(n,-120,-40,760,150,3112845,.5),vi(n,-470,420,260,130,3112845,.5),Bt(n,$n(-1300,240,-520,900),{color:6845274}),Qr(n,i,-1280,300,-720,880,{trees:50,huts:6});let s=[-450,-250,-50,150],r=[];for(let c of s)Bt(n,$n(c-9,-150,c+9,20),{h:3.6,color:9277066,sar:.5});Bt(n,$n(430,-150,440,110),{h:3.6,color:9277066,sar:.5});for(let c=0;c<5;c++)Bt(n,$n(412,-100+c*44,458,-92+c*44),{h:3.6,color:9277066,sar:.5});let a=e==="different"?[0,1,2,3]:[0,2];s.forEach((c,l)=>{a.includes(l)?n.add(mt("ssbn",c+17,-62,0)):t&&it.cover(n,c+17,-62,138,14,Math.PI/2),r.push([c+17,-62,80])});for(let[c,l]of[[0,-330],[1,-130]]){let d=e==="benign";if(fe(n,l,-300,40,190,.4,K(d?8355970:1786456,d?.3:.04,d?.5:.15),4.2).receiveShadow=!0,fe(n,l,-204,40,5,d?7:.6,K(ne.dark,.8,.5),4.2),d){let h=mt("ssbn",l,-300,0);h.position.y=4.6,n.add(h),it.staging(n,l,-300,150,20)}r.push([l,-300,110])}for(let c of[-560,330])it.building(n,c,-330,130,60,16,11776164).position.y+=4;let o=[[-560,330],[-560,400],[-560,470]];for(let[c,l]of o)Bt(n,$n(c,l-7,c+150,l+7),{h:3.4,color:9277066,sar:.5});if(e!=="different")for(let[c,l]of o)n.add(mt("ssn",c+90,l+16,90));return n.add(mt("tender",e==="different"?-180:-330,e==="different"?610:545,e==="different"?118:90,e==="different"?{speed:3}:{})),e==="different"&&n.add(mt("tug",-60,560,140,{speed:3})),t&&it.smoke(n,-430,420,190,8),r.push([-470,400,170]),r},RADARS(n,e,t,i){ji(n,1400,1525854),vi(n,0,80,900,620,2985362,.5),vi(n,-40,60,640,420,5223341,.55),Bt(n,ea(-20,60,520,300,i,26,.1),{h:2.6}),Bt(n,[[-700,250],[700,110],[700,170],[-700,310]],{h:2.9,color:ne.tarmac,sar:.1});for(let[a,o]of[[-300,150],[-200,135],[140,250],[260,240]])it.building(n,a,o,60,26,8).position.y+=2.6;Qr(n,i,-420,-40,420,100,{trees:26,huts:10,y:2.6}),Bt(n,ea(10,-110,360,120,i,16,.12),{h:2.8,color:13483413});let s=[[-150,-120],[130,-110]],r=pu(n,2.8);for(let[a,o]of s)it.pad(r,a,o,62,e!=="benign");if(t){for(let[a,o]of s)it.tarp(r,a,o,50,44),it.tarp(r,a+60,o+46,30,16);return s.map(([a,o])=>[a,o,55])}if(e==="true"&&s.forEach(([a,o],c)=>it.radar(r,a,o,c*1.3)),e==="benign"&&(it.dome(r,s[0][0],s[0][1]),it.plant(r,s[1][0],s[1][1])),e==="different"){for(let[a,o]of s)it.tel(r,a-14,o-6,.5),it.tel(r,a+14,o+8,.5);it.truck(r,0,-86,.2),it.mobileCrane(r,14,-70,30)}return s.map(([a,o])=>[a,o,55])},FIGHTERS(n,e,t,i){ji(n,1200,1525854),vi(n,0,0,1100,640,3841180,.5),Bt(n,ea(0,0,760,400,i,24,.07),{h:2.6}),Bt(n,$n(-800,120,800,180),{h:2.9,color:ne.tarmac,sar:.1});for(let a=-7;a<=7;a++)fe(n,a*100,150,30,1.2,.05,K(ne.white,.1,.5),2.92);Bt(n,$n(-300,-150,300,60),{h:2.9,color:ne.concrete,sar:.16}),Bt(n,$n(-40,60,40,120),{h:2.9,color:ne.concrete,sar:.16});for(let a of[-250,-150,150,250])it.building(n,a,-200,60,44,11,10264467).position.y+=2.6;it.building(n,0,-215,90,30,14,12170664).position.y+=2.6,Qr(n,i,-640,-330,640,-250,{trees:30,huts:8,y:2.6});for(let a=-5;a<=5;a++)fe(n,a*56,-45,1,190,.05,K(ne.yellow,.1,.5),2.92);let s=[],r=pu(n,2.9);Cl(8,4,-150,-80,100,80,(a,o,c)=>s.push([a,o,c]));for(let[a,o,c]of s)e==="true"&&(it.fighter(r,a,o,Math.PI/2+.04*(c%3-1)),it.bowser(r,a+22,o+12,.3),it.trolley(r,a-14,o+9),it.trolley(r,a-14,o-9)),e==="benign"&&it.fighter(r,a,o,Math.PI/2+.3*(i()-.5),!0,c===2||c===5),e==="different"&&it.uav(r,a,o,Math.PI/2);if(e==="different")for(let a of[-210,0,210])it.van(r,a,-128,0);return[[0,-40,230]]},COMBATANTS(n,e){return ji(n,3600,1061967),e==="true"?(n.add(mt("destroyer",-40,-420,184,{speed:16})),n.add(mt("destroyer",30,470,184,{speed:16,helicopter:!0})),[[0,20,700]]):e==="benign"?(n.add(mt("cable",0,-60,186,{speed:6})),n.add(mt("tug",150,120,186,{speed:6})),[[60,20,420]]):(n.add(mt("tender",-20,-260,184,{speed:9})),n.add(mt("submarine",40,240,184,{speed:9})),[[10,0,520]])},BARRIER(n,e,t,i){let s=ji(n,3200,1128271);if(Bt(n,ea(-1750,-700,520,900,i,20,.2),{h:14,color:6254421}),Bt(n,ea(1500,900,200,140,i,14,.25),{h:9,color:6254421}),vi(n,-1750,-700,640,1040,2847872,.4),vi(n,1500,900,290,220,2847872,.4),Qr(n,i,-2100,-1400,-1380,0,{trees:90,huts:0,y:14}),e==="true"){for(let r=0;r<74;r++)it.pontoon(s,-1250+r*16.4,-260+r*1.6,-.097);n.add(mt("workboat",-20,-150,96)),n.add(mt("workboat",40,-40,80));for(let r=0;r<5;r++)it.pontoon(s,30+r*3,-24+r*5,1.2);return[[-640,-200,700]]}if(e==="benign"){for(let r=0;r<10;r++)it.pen(s,-620+r*96,330-r*78),it.patch(s,-660+r*96,362-r*78,26,9,15134703,.35,.1,.2).rotation.z=.68;return n.add(mt("workboat",400,-470,52,{speed:4})),n.add(mt("workboat",470,-400,52,{speed:4})),[[-180,-20,640]]}n.add(mt("workboat",-420,-210,92,{speed:5,spheres:!0})),n.add(mt("workboat",330,40,272,{speed:5,spheres:!0}));for(let r=0;r<4;r++)it.patch(s,-900+r*330,-150+r%2*130,150,5,14017252,.22,.1,.12);return[[-40,-90,560]]},MILITIA(n,e,t,i){let s=ji(n,2200,1326936);vi(n,-300,-900,1500,560,2919056,.55),vi(n,-300,-980,1250,420,5617582,.6),Bt(n,ea(-380,-820,210,46,i,16,.2),{h:1.4,color:14866100});let r=[],a=[[-520,-190],[60,-40],[560,-260]];if(e==="benign"||t){for(let o=0;o<40;o++){let c=-900+i()*1800,l=-520+i()*820,d=60+i()*40;if(n.add(t?mt("trawler",c,l,d,{tint:o,speed:o%3?0:3}):mt("fishing",c,l,d,{tint:o,size:o})),t){let h=(270-d)*Math.PI/180;for(let f=1;f<6;f++)it.patch(s,c+Math.cos(h)*(34+f*13),l+Math.sin(h)*(34+f*13),1.6,1.6,ne.orange,.9,.5,.15)}}if(!t)for(let o=0;o<5;o++)n.add(mt("fishing",-470+o*44,-790+o%2*8,20+o*30,{tint:o+2,size:0}));return[[0,-160,900]]}return a.forEach(([o,c],l)=>{let d=[14,13,13][l];e==="different"&&n.add(mt("missileboat",o,c,70));for(let h=0;h<d;h++){let f=h%2?1:-1,p=Math.floor(h/2)-Math.floor(d/4),m=e==="different"&&Math.abs(p)<1?14*f:0;n.add(mt("trawler",o+f*29+h%3*2,c+p*10.6+m,70+f*2,{tint:h+l,cargo:e==="true"&&l===1&&(h===4||h===7)}))}r.push([o,c,130])}),r},SAG(n,e,t,i){if(ji(n,5200,996176),e==="true"){n.add(mt("cruiser",0,0,120,{speed:12,helicopter:!0}));for(let[s,r,a]of[[-760,-560,!0],[-620,640,!1],[820,250,!0]])n.add(mt("frigate",s,r,120,{speed:12,helicopter:a}));return[[0,0,1100]]}if(e==="benign")return[[-700,-480,40,210],[420,-620,135,225],[-300,560,250,190],[900,380,10,200]].forEach(([s,r,a,o])=>n.add(mt("bulk",s,r,a,{L:o}))),[[60,-40,1100]];for(let[s,r,a]of[[-520,-220,80],[560,260,100]]){n.add(mt("replenishment",s,r,a)),n.add(mt("tanker",s+40,r+190,a));for(let o=0;o<3;o++)n.add(mt("trawler",s-60+o*62,r+30+(o%2,0),a,{tint:o})),fe(n,s-60+o*62,r+18,1,8,.5,K(ne.black,.5,.5),9);for(let o=0;o<2;o++)n.add(mt("trawler",s-30+o*70,r+222,a,{tint:o+1}))}return[[20,60,1e3]]},DREDGE(n,e,t,i){let s=ji(n,2400,1261656);vi(n,-500,-300,1700,1300,2787987,.55),vi(n,-700,-420,1300,950,5223853,.6),vi(n,-900,-520,900,640,8376512,.5),Bt(n,[[-200,420],[520,300],[960,-120],[1020,-700],[930,-700],[870,-160],[470,210],[-200,330]],{h:1.1,color:13617318,sar:.2}),Bt(n,[[-420,440],[-1500,380],[-1500,300],[-420,350]],{h:1.1,color:13617318,sar:.2});let r=[];if(t){for(let a=0;a<11;a++)n.add(mt("trawler",-410+a*21,395+a%2*5,4+a%3,{tint:a}));it.smoke(n,-330,20,560,24),it.smoke(n,520,190,380,14),it.smoke(n,60,240,420,14)}if(e==="true"&&([[-560,120,60],[-330,-20,75],[-80,-150,55]].forEach(([a,o,c],l)=>{n.add(mt("dredger",a,o,c)),it.pipeline(s,[[a-40,o+40],[a+120+l*60,o+190-l*20],[520+l*40,250-l*60]])}),Bt(n,ea(640,150,170,110,i,14,.25),{h:1.6,color:15722182,sar:.4}),s.silt(760,330,300,130,.55,-.5),r.push([-320,-20,330],[620,190,220])),e==="benign"){let a=mt("fishing",380,250,30,{size:2,tint:2});a.rotation.z=.16,a.position.y=1.4,n.add(a),n.add(mt("cranebarge",300,150,40)),n.add(mt("survey",170,20,110)),n.add(mt("survey",470,60,300,{speed:2})),s.silt(420,110,90,40,.4),r.push([330,130,260])}return e==="different"&&(n.add(mt("heavylift",-250,130,70)),n.add(mt("barge",-60,250,80)),n.add(mt("barge",-330,300,70)),it.platform(n,-110,360),r.push([-180,240,300])),r}};function m1(n,e=!1){let t=new wt,i=p1(n.key+"/"+n.variant);t.name=n.key;let s=u1[n.key](t,n.variant,e&&n.deceivable,i)||[[0,0,n.extent_m/4]],r=t.getObjectByName("sea"),a=[];return r.moor(),t.traverse(o=>{o.userData.spin&&a.push(o)}),{group:t,extent:n.extent_m,evidence:s.map(([o,c,l])=>({x:o,z:c,r:l})),animate(o,c,l){c&&l&&r.updateSea(n,o,c,l);for(let d of a)d.rotation.y=o*d.userData.spin},dispose(){r.disposeSea(),t.traverse(o=>{o.geometry&&!o.geometry.userData.shared&&o.geometry.type!=="BoxGeometry"&&o.geometry.type!=="CylinderGeometry"&&o.geometry.type!=="CircleGeometry"&&o.geometry.type!=="RingGeometry"&&o.geometry.type!=="SphereGeometry"&&o.geometry.dispose()})}}}var _4=Object.keys(u1);var Os=(n,e,t)=>{let i=Math.max(0,Math.min(1,(t-n)/(e-n)));return i*i*(3-2*i)};function mu(n,e){let t=n.flow.u*111200*Math.cos(e*Math.PI/180)/3600,i=-n.flow.v*111200/3600;return{x:t,z:i,baseSpeed:Math.hypot(t,i)}}function hM(n,e,t){let i=Math.floor(e/17),s=h=>on(n,"lightning/"+i+"/"+h),r=e-(17*i+2+9*s("time")),a=s("chance")<t,o={x:s("east")-.5,z:s("south")-.5},c=a&&r>=0&&r<1.4?t*(.74*Math.exp(-r*4.4)+.52*Math.exp(-(((r-.26)/.095)**2))):0,l=r-1.25-2*Math.hypot(o.x,o.z),d=a&&l>=0?t*Os(0,.22,l)*(1-Os(.22,3.25,l)):0;return{flash:c,strike:o,thunder:d}}function Rh(n,{lat:e,lon:t},i,s){let r=n.weather,a=i/3600,o=r.noise_seed??n.seed,c=gr(r,e,t,a);s??(s=Fs(r,e,t,a));let l=Jd(e,t,Date.parse(n.epoch)+i*1e3),d=Os(-.105,.24,l.y),h=mu(r,e),f=2*Math.PI*on(o,"gust")+e*.7+t*.3,p=.075*Math.sin(i*.33+f)+.11*Math.sin(i*.093-f),m=Os(.62,.88,c),x=Os(.72,r.severe??.86,c);h.speed=h.baseSpeed*(1+p)+m*(4+10*x);let g=(1-Os(6,12,h.speed))*Os(.12,.55,c)*(1-Os(.02,.32,l.y))*(.5+.5*Os(-.22,.02,l.y)),u=Math.min(1,g+.62*m+.13*s),v=o^Math.imul(Math.floor(e*2),73856093)^Math.imul(Math.floor(t*2),19349663);return{seed:o,sun:l,wind:h,cover:s,daylight:d,rain:m,fog:u,...hM(v,i,x)}}var Il=1700,ta=1/5200,gu=Math.PI/180;function xu(n,e,t,i,s,r){let a=i.azimuth*gu,o=Il/Math.tan(Math.max(4,i.elevation)*gu),c=mu(e,t);return{threshold:r<.012?2:n.threshold(r),east:Math.sin(a)*o,south:-Math.cos(a)*o,u:-c.x*s*ta,v:-c.z*s*ta}}function g1(n,e,t,i){return n.sample((t+e.east)*ta+e.u,(i+e.south)*ta+e.v)>e.threshold+.01}var xs;function fM(){if(xs)return xs;let n=256,e=8,t=new Float32Array(n*n),i=new Uint8ClampedArray(4*n*n),s=64327,r=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296,a=Array.from({length:e*e},()=>[r(),r(),.55+.45*r()]);for(let c=0;c<n;c++)for(let l=0;l<n;l++){let d=l*e/n,h=c*e/n,f=Math.floor(d),p=Math.floor(h),m=0;for(let x=p-1;x<=p+1;x++)for(let g=f-1;g<=f+1;g++){let[u,v,b]=a[(x+e)%e*e+(g+e)%e];m=Math.max(m,b-(d-g-u)**2-(h-x-v)**2)}t[c*n+l]=Math.sqrt(m)}let o=(c,l)=>t[(l+n)%n*n+(c+n)%n];for(let c=0;c<n;c++)for(let l=0;l<n;l++){let d=4*(c*n+l);i[d]=255*o(l,c),i[d+1]=128+1500*(o(l-1,c)-o(l+1,c)),i[d+2]=128+1500*(o(l,c-1)-o(l,c+1)),i[d+3]=r()*255}return xs=new Bn(new Uint8Array(i.buffer),n,n),xs.wrapS=xs.wrapT=qn,xs.magFilter=Ut,xs.minFilter=Hn,xs.generateMipmaps=xs.needsUpdate=!0,xs}var pM=`
varying vec2 ground;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  ground = w.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,uM=`
varying vec2 ground;
uniform sampler2D tile, lobes;
uniform vec2 drift, offset, shadow, phase, fall, strike;
uniform float threshold, rain, fog, flash, daylight, elevation, extent, seconds;
uniform vec3 sun;
uniform bool thermal, orbital;
const float scale = ${ta};
const mat2 turn = mat2(.8,.6,-.6,.8);

// Sample centres in WebGL are half a texel past the integer indices in tile.sample().
float base(vec2 uv) { return texture2D(tile, uv + .5 / vec2(textureSize(tile, 0))).r; }

// The gap between sunward samples gives the cloud bank a soft self-shadow
// at three different scales. The illuminated rim rolls off into cool skylight.
vec3 cloudLight(vec2 uv, float d, float edge, vec3 volume, float curl) {
  float height = smoothstep(-.05,.34,edge);
  float body = clamp(.43 * d + .25 * volume.x + .24 * height + .08 * curl, 0., 1.);
  if (thermal) return vec3(.39 - .24 * body - .06 * rain);
  vec2 toward = sun.xz;
  float slope = 3.6 * (base(uv - toward * .009) - base(uv + toward * .009));
  float lee = max(0., base(uv + toward * .034) - d - sun.y * .05)
            + max(0., base(uv + toward * .085) - d - sun.y * .13) * .63;
  vec3 normal = normalize(vec3(volume.y, .72, volume.z));
  float lit = clamp(.28 + dot(normal,sun) * .6 + .42 * slope - 1.85 * lee, 0., 1.);
  float rim = (1. - smoothstep(.0,.13,edge)) * smoothstep(.0,.4,slope);
  float warmth = 1. - smoothstep(.12,.49,sun.y);
  vec3 direct = mix(vec3(1.,.983,.938), vec3(1.,.57,.29), warmth);
  vec3 sky = mix(vec3(.415,.50,.60),vec3(.42,.37,.44),warmth);
  vec3 color = sky * (.82 + .27*body) + direct * (.52*lit + .09*body + .25*rim);
  color *= 1. - rain * (.22 + .14 * (1. - height));
  return mix(vec3(.10,.135,.21) * (.55 + body), color, daylight);
}

// Rain is a set of wind-sheared shafts below the deck. From orbit only the
// diffuse curtain is resolved. At slant angles it breaks into finer streamers.
float showers(vec2 p) {
  vec2 along = normalize(fall + vec2(.0001));
  vec2 q = vec2(dot(p,vec2(-along.y,along.x)),dot(p,along));
  float bands = texture2D(tile,q / vec2(1700.,4300.) + phase).r;
  if (orbital) return .15 + .32 * bands;
  // Only fall speed supplies vertical motion. The horizontal storm
  // advection is already included in the coordinate passed by the caller.
  q.y -= 7. * length(offset) / (${Il}. * scale) * seconds;
  float streak = texture2D(lobes,q / vec2(940.,24000.)).a;
  float sheet = texture2D(lobes,q / vec2(3100.,62000.) + phase).a;
  return .12 + .36 * bands + .34 * sheet + .26 * smoothstep(.46,.91,streak);
}

void main() {
  vec2 uv = ground * scale + drift;
  vec2 cloud = uv + offset;
  float d = base(cloud), edge = d - threshold;
  // Use the existing quantile for visibility. Only the transition around
  // its boundary is feathered. The fine texture cannot open a new gap.
  // The far end of a shallow frame has a longer path through the surface layer.
  float distanceFactor = clamp(-dot(ground, offset) / extent, -.6,.8);
  float haze = .025 + .24 * pow(1. - elevation, 1.5);
  float mist = texture2D(tile,ground * .00052 + drift * .58 + phase).r;
  float air = haze + fog * (.20 + .27 * mist) * (1.2 - .65 * elevation);
  if (rain > 0.) air += .41 * rain * showers(ground + drift / scale);
  air = min(.66,air * (1. + .62 * distanceFactor));
  vec3 airColor = mix(vec3(.68,.775,.855),vec3(.92,.70,.55),1. - smoothstep(.02,.38,sun.y));
  airColor = mix(vec3(.066,.10,.16),airColor,daylight) * (1. - .22 * rain);
  if (thermal) { air *= .31; airColor = vec3(.39); }
  float shade = 0.;
  if (!thermal && threshold < 1.) {
    float occlusion = base(uv + shadow);
    shade = .38 * daylight * smoothstep(-.075,.10,occlusion - threshold);
  }
  // Compose ground shadow, then marine haze, then opaque tops, in premultiplied colour.
  vec4 result = vec4(airColor * air, air + shade * (1. - air));
  if (edge > -.07) {
    // Follow the slanted ray through the rising contours of the top. Keep
    // the footprint fixed at the deck datum so the projected gaps agree
    // with the sampling path, including for a sheared orbital crop.
    vec2 stepUV = offset * (.018 * elevation);
    vec2 top = cloud;
    for (int i = 1; i <= 5; ++i) {
      vec2 sampleUV = cloud + float(i) * stepUV;
      float h = base(sampleUV) - threshold + .046 * (base(sampleUV * 6. + phase) - .5);
      float weight = smoothstep(-.08,.08,h - .058 * float(i)) * smoothstep(0.,.16,edge);
      top = mix(top,sampleUV,weight);
    }
    vec2 p = top * 2.7 + phase;
    vec2 warp = vec2(base(p * 1.35),base(p.yx * 1.71)) - .5;
    // Deflect successive lobes with fine turbulence, avoiding flat
    // facets where two neighbouring towers merge.
    p += .095 * warp + .019 * (vec2(base(p * 4.),base(turn*p * 5.)) - .5);
    vec3 a = texture2D(lobes,p).rgb - .5;
    vec3 b = texture2D(lobes,turn * p * 3.16 + warp.yx * .19 + a.gb * .013).rgb - .5;
    vec3 c = texture2D(lobes,p * 10.3 + .05 * b.gb + .13 * warp).rgb - .5;
    float curl = base(turn * p * 6.2 + warp * .11);
    float tuft = .46 * a.r + .33 * b.r + .21 * c.r;
    vec3 volume = vec3(tuft + .5, .74 * a.gb + .68 * (b.gb * turn) + .47 * c.gb);
    float boundary = edge - .01;
    float erosion = clamp(1.55 * tuft + 1.9 * (curl - .5),-.65,.65) * min(.044,abs(boundary));
    float opacity = smoothstep(-.052,.052,boundary + erosion);
    vec3 color = cloudLight(top,base(top),edge,volume,curl);
    // From above a discharge lights the inside of the storm, with a narrow
    // branching channel diffused through the tops and a much broader halo.
    if (flash > 0.) {
      vec2 q = (ground - strike) / extent;
      float bend = base(vec2(q.y * 2.,strike.x * .001)) - .5;
      bend += .23 * (base(vec2(q.y * 11.,strike.y * .002)) - .5);
      float x = q.x + bend * .14 + q.y * (strike.x / extent * 2.);
      float fork = abs(x + .74 * (q.y - .035) + .015 * sin(q.y * 135.));
      float line = min(abs(x),fork + max(0.,.035 - q.y));
      float halo = exp(-dot(q,q) * 11.);
      float arc = exp(-line * 208.) * exp(-q.y*q.y * 41.);
      color += flash * vec3(.58,.72,1.) * (halo * (.34 + .65 * tuft) + 1.45 * arc);
    }
    result = mix(result,vec4(color,1.),opacity);
  }
  gl_FragColor = result;
}`;function x1(n){let e={};for(let r of["drift","offset","shadow","phase","fall","strike"])e[r]={value:new Fe};for(let r of["threshold","rain","fog","flash","daylight","elevation","extent","seconds","thermal","orbital"])e[r]={value:0};e.sun={value:new G},e.tile={value:n.texture},e.lobes={value:fM()};let t=new Qt({vertexShader:pM,fragmentShader:uM,uniforms:e,transparent:!0,premultipliedAlpha:!0,depthTest:!1,depthWrite:!1}),i=new ht(new hi(1,1).rotateX(-Math.PI/2),t);i.renderOrder=10,i.frustumCulled=!1;function s(r,a,o,c,l){let{sun:d,cover:h,seed:f,rain:p,fog:m,flash:x,daylight:g,wind:u,strike:v}=a,b=e;i.scale.set(l*24,1,l*24),b.sun.value.copy(d),b.drift.value.set(r.u,r.v),b.offset.value.set(r.east,r.south).multiplyScalar(ta),b.shadow.value.set(d.x,d.z).multiplyScalar(Il*ta/Math.max(.05,d.y)),b.phase.value.set(f%317/317,f%241/241),b.fall.value.set(u.x+7*r.east/Il,u.z+7*r.south/Il),b.strike.value.set(v.x,v.z).multiplyScalar(l*.72),b.threshold.value=r.threshold,b.rain.value=p,b.fog.value=m,b.flash.value=o.mode==="EO"&&h>0?x:0,b.daylight.value=g,b.elevation.value=Math.sin(Math.max(4,o.elevation)*gu),b.extent.value=l,b.seconds.value=c,b.thermal.value=o.mode==="IR",b.orbital.value=!!o.orbital}return{mesh:i,update:s,dispose(){i.geometry.dispose(),t.dispose()}}}var Ln=512,na=Math.PI/180,y1=n=>Math.max(0,Math.min(1,n)),vu;function mM(){if(vu)return vu;let n=20261215,e=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),t=new Float32Array(Ln*Ln);for(let l=0;l<6;l++){let d=4<<l,h=Float32Array.from({length:d*d},e),f=.55**l;for(let p=0;p<Ln;p++)for(let m=0;m<Ln;m++){let x=m/Ln*d,g=p/Ln*d,u=Math.floor(x),v=Math.floor(g),b=x-u,y=g-v;b=b*b*(3-2*b),y=y*y*(3-2*y);let _=(M,R)=>h[R%d*d+M%d];t[p*Ln+m]+=f*((1-y)*((1-b)*_(u,v)+b*_(u+1,v))+y*((1-b)*_(u,v+1)+b*_(u+1,v+1)))}}let i=1/0,s=-1/0;for(let l of t)i=Math.min(i,l),s=Math.max(s,l);let r=new Uint8Array(Ln*Ln);for(let l=0;l<t.length;l++)t[l]=(t[l]-i)/(s-i),r[l]=Math.round(t[l]*255);let a=Float32Array.from(t).sort(),o=new Bn(r,Ln,Ln,ar);return o.wrapS=o.wrapT=qn,o.magFilter=o.minFilter=Ut,o.needsUpdate=!0,vu={texture:o,sample:(l,d)=>{let h=(l%1+1)%1*Ln,f=(d%1+1)%1*Ln,p=Math.floor(h)%Ln,m=Math.floor(f)%Ln,x=h-Math.floor(h),g=f-Math.floor(f),u=(v,b)=>t[b%Ln*Ln+v%Ln];return(1-g)*((1-x)*u(p,m)+x*u(p+1,m))+g*((1-x)*u(p,m+1)+x*u(p+1,m+1))},threshold:l=>a[Math.min(a.length-1,Math.floor((1-y1(l))*a.length))]??2}}function gM(n){return Ot(n.mode)?{azimuth:0,elevation:90,plan:!0,lean:0,bearing:0}:n.orbital?{azimuth:0,elevation:90,plan:!0,lean:1/Math.tan(Math.max(20,n.elevation)*na),bearing:n.azimuth}:{azimuth:n.azimuth,elevation:Math.max(4,n.elevation),plan:!1,lean:0,bearing:n.azimuth}}var xM=30,v1=new Tt,b1=new Tt;function yu(n,e,t){let i=gM(t),s=i.azimuth*na,r=i.elevation*na,a=e*xM;n.fov=2*Math.atan(e/2/(4/3)/a)/na,n.aspect=4/3,n.near=a-e*6,n.far=a+e*9,n.position.set(Math.sin(s)*Math.cos(r)*a,Math.sin(r)*a,-Math.cos(s)*Math.cos(r)*a),n.up.set(0,i.plan?0:1,i.plan?-1:0),n.lookAt(0,0,0),n.userData.pose=i,n.updateMatrixWorld(),w1(n)}function w1(n){n.updateProjectionMatrix();let e=n.userData.pose;if(!e?.lean)return;let t=e.bearing*na;v1.set(1,-e.lean*Math.sin(t),0,0,0,1,0,0,0,e.lean*Math.cos(t),1,0,0,0,0,1),b1.copy(n.matrixWorld).invert(),n.projectionMatrix.multiply(b1).multiply(v1).multiply(n.matrixWorld),n.projectionMatrixInverse.copy(n.projectionMatrix).invert()}function kl(n,e){if(!e)n.clearViewOffset();else{let{zoom:t,x:i,y:s,width:r,height:a}=e,o=Math.min(4,3*r/a),c=Math.min(3,4*a/r);n.setViewOffset(4*t,3*t,2*t-o*(.5+i),1.5*t-c*(.5+s),o,c)}w1(n)}function wu(n,e){let t=Math.min(4,3*e.width/e.height);return n*t/(4*e.zoom)/e.width}function _u(n,e,t){let i=new Kt;yu(i,n.extent,n),kl(i,n.crop);let s=new G(e*2-1,1-t*2,-1).unproject(i),r=new G(e*2-1,1-t*2,1).unproject(i),a=s.y/(s.y-r.y);return{x:s.x+(r.x-s.x)*a,z:s.z+(r.z-s.z)*a}}var bu;function vM(){if(bu)return bu;let n=document.createElement("canvas");n.width=n.height=256;let e=n.getContext("2d"),t=e.createImageData(256,256),i=77;for(let s=0;s<t.data.length;s+=4){i=Math.imul(i,1664525)+1013904223>>>0;let r=i>>>24;t.data.set([r,r,r,255],s)}return e.putImageData(t,0,0),bu=n}function _1(n){let e=new ls({antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});e.shadowMap.enabled=!0,e.shadowMap.type=ir,e.toneMapping=Gi,e.outputColorSpace=Xt;let t=new Ai,i=new Kt,s=new Ri(16773852,3),r=new Rs(13624575,3756636,1);s.castShadow=!0,s.shadow.mapSize.setScalar(2048),s.shadow.bias=-4e-4,s.shadow.normalBias=.6,t.add(s,s.target,r);let a=mM(),o=x1(a);t.add(o.mesh);let c=window.matchMedia("(prefers-reduced-motion: reduce)"),l=new Map,d=null,h=null;function f(b,y){let _=b.id+(y?"/ccd":"");if(!l.has(_)){let R=m1(b,y);R.group.visible=!1,t.add(R.group),l.set(_,R)}let M=l.get(_);return d!==M&&(d&&(d.group.visible=!1),M.group.visible=!0,d=M),M}function p(b,y){let _=Ot(b.mode),M=d.extent,R,k,w,T=!0;if(_){let S=b.azimuth*na,A=Math.max(9,Math.min(60,b.elevation))*na;R=new G(Math.sin(S)*Math.cos(A),Math.sin(A),-Math.cos(S)*Math.cos(A)),k=3.4,w=.06}else if(b.mode==="IR")R=new G(.2,1,.1).normalize(),k=.7,w=2.1,T=!1;else{let{sun:S,daylight:A,rain:P,cover:U}=y;R=new G(S.x,Math.max(.05,S.y),S.z).normalize(),k=3.3*A*(1-.46*U**2)*(1-.65*P),w=.12+A*(1.15+.28*U-.3*P)+.22*y.flash,s.color.setHex(16773852).lerp(new tt(16746552),.9*(1-y1(S.y/.46)))}b.mode!=="EO"&&s.color.setHex(16777215),s.position.copy(R).multiplyScalar(M*3),s.target.position.set(0,0,0),s.intensity=k,s.castShadow=T,r.intensity=w,r.color.setHex(b.mode==="EO"?13624575:16777215),r.groundColor.setHex(b.mode==="EO"?3756636:8947848);let C=s.shadow.camera,N=M*.62;C.right!==N&&(Object.assign(C,{left:-N,right:N,top:N,bottom:-N,near:M*.5,far:M*6}),C.updateProjectionMatrix())}function m(b,y,_,M){let R=Math.max(64,Math.round(M.width)),k=Math.max(64,Math.round(M.height)),w=f(b,y.ccd);d1(y.mode==="ISAR"?"SAR":y.mode);let T=Ot(y.mode),C=Rh(n,b,_,y.cloudField??y.cloud);if((c.matches||y.mode!=="EO")&&(C.flash=0),w.animate(_,C,y),yu(i,w.extent,y),p(y,C),o.mesh.visible=!T,!T){let F=xu(a,n.weather,b.lat,y,_,y.cloud??0);o.update(F,C,y,_,w.extent)}t.background=new tt(T?0:y.mode==="IR"?1907997:8362928),e.toneMappingExposure=T?1.5:y.mode==="IR"?1.05:1.08;let N=wu(w.extent,{...M,width:R,height:k}),S=Math.max(1,y.gsd/N/(T?1:1.15)),A=Math.max(48,Math.round(R/S)),P=Math.max(36,Math.round(k/S));(e.domElement.width!==A||e.domElement.height!==P)&&e.setSize(A,P,!1),kl(i,{...M,width:R,height:k}),e.render(t,i),kl(i,null),h??(h=document.createElement("canvas")),(h.width!==R||h.height!==k)&&(h.width=R,h.height=k);let U=h.getContext("2d",{alpha:!1});return U.save(),U.imageSmoothingEnabled=!0,U.imageSmoothingQuality=S>2.5?"low":"high",U.filter=T?"grayscale(1) contrast(1.35) brightness(1.1)":y.mode==="IR"?"grayscale(1) contrast(1.2)":"none",U.drawImage(e.domElement,0,0,A,P,0,0,R,k),U.filter="none",x(U,R,k,y,_,M,S),U.restore(),h}function x(b,y,_,M,R,k,w){let T=Ot(M.mode),C=vM(),N=b.createPattern(C,"repeat"),S=Math.floor(R*9)*37%256;if(b.save(),b.translate(-S,-(S*7%256)),b.fillStyle=N,T){let P=Math.max(1,Math.min(4,w*.8));b.scale(P,P),b.globalCompositeOperation="multiply",b.globalAlpha=M.mode==="ISAR"?.82:.7,b.fillRect(0,0,(y+512)/P,(_+512)/P),b.globalCompositeOperation="screen",b.globalAlpha=.1,b.fillRect(0,0,(y+512)/P,(_+512)/P)}else b.globalCompositeOperation="overlay",b.globalAlpha=M.mode==="IR"?.16:.043+.027*Math.min(3,w),b.fillRect(0,0,y+512,_+512);b.restore();let A=g(0,0,k,y,_);if(M.dazzle>0){let P=Math.hypot(y,_)*(.16+.5*M.dazzle)*Math.min(2.2,Math.sqrt(k.zoom)),U=.92+.08*Math.sin(R*13);b.save(),b.globalCompositeOperation="screen";let F=b.createRadialGradient(A.x,A.y,0,A.x,A.y,P*U);F.addColorStop(0,"#ffffff"),F.addColorStop(.34+.2*M.dazzle,"#fffffff2"),F.addColorStop(.62,"#d9ffe0aa"),F.addColorStop(.82,"#7dffa033"),F.addColorStop(1,"#3cff7a00"),b.fillStyle=F,b.fillRect(0,0,y,_),b.globalAlpha=.85*M.dazzle;let O=b.createLinearGradient(A.x-P*.12,0,A.x+P*.12,0);O.addColorStop(0,"#ffffff00"),O.addColorStop(.5,"#ffffff"),O.addColorStop(1,"#ffffff00"),b.fillStyle=O,b.fillRect(A.x-P*.12,0,P*.24,_),b.restore()}if(M.jam>0){b.save();let P=911+Math.floor(R*6),U=()=>(P=Math.imul(P,1664525)+1013904223>>>0,P/4294967296);b.fillStyle=N,b.globalCompositeOperation="screen";for(let F=0;F<26*M.jam;F++){let O=U()*_,H=_*(.012+.09*U()*M.jam);b.globalAlpha=.45+.55*U(),b.fillRect(0,O,y,H),b.fillStyle="#ffffff",b.globalAlpha=.1+.3*U(),b.fillRect(0,O,y,H),b.fillStyle=N}b.globalAlpha=.5*M.jam,b.fillRect(0,0,y,_),b.restore()}M.dark&&(b.fillStyle="rgba(2,5,12,.93)",b.fillRect(0,0,y,_))}function g(b,y,_,M,R){kl(i,{..._,width:M,height:R});let k=new G(b,0,y).project(i);return kl(i,null),{x:(k.x+1)/2*M,y:(1-k.y)/2*R}}function u(b,y,_,M){let R=f(b,y.ccd),k=Ot(y.mode);yu(i,R.extent,y);let w=M.width,T=M.height,C=xu(a,n.weather,b.lat,y,_,k?0:y.cloud??0),N=g(0,0,M,w,T),S=y.dazzle>0?Math.hypot(w,T)*(.16+.5*y.dazzle)*Math.min(2.2,Math.sqrt(M.zoom))*.62:0,A=0,P=0;for(let U of R.evidence)for(let[F,O]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){let H=U.x+F*U.r,z=U.z+O*U.r,$=g(H,z,M,w,T);P++,!($.x<0||$.x>w||$.y<0||$.y>T)&&(S&&Math.hypot($.x-N.x,$.y-N.y)<S||g1(a,C,H,z)||A++)}return P?A/P:0}function v(){for(let b of l.values())b.dispose();o.dispose(),e.dispose(),e.forceContextLoss()}return{frame:m,visible:u,dispose:v,extentOf:b=>b.extent_m}}var bM="watchfloor.imagery",Su="shots",M1="image/jpeg",Ch=new Map,Mu=new Map,Eu=(n,e)=>JSON.stringify([n.id,n.seed,n.epoch,e]);function yM(){return new Promise((n,e)=>{if(!globalThis.indexedDB){e(new Error("no database"));return}let t=indexedDB.open(bM,1);t.onupgradeneeded=()=>t.result.createObjectStore(Su),t.onerror=t.onblocked=()=>e(t.error||new Error("blocked")),t.onsuccess=()=>n(t.result)})}async function S1(n,e){let t=await yM();try{return await new Promise((i,s)=>{let r=t.transaction(Su,n),a=e(r.objectStore(Su));r.oncomplete=()=>i(a?.result),r.onabort=r.onerror=()=>s(r.error)})}finally{t.close()}}function wM(n){let e=Math.min(1,360/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL(M1,.72)}async function E1(n,e,t){let i=Eu(n,e),s=wM(t),r=await new Promise(a=>t.toBlob(a,M1,.92));if(!r)return"failed";Ch.set(i,{image:r,thumb:s});try{return await S1("readwrite",a=>a.put({image:r,thumb:s},i)),"saved"}catch{return"session"}}async function T1(n,e){let t=Eu(n,e);if(Ch.has(t))return Ch.get(t);try{let i=await S1("readonly",s=>s.get(t));if(i?.image)return Ch.set(t,i),i}catch{}return null}async function Tu(n,e){let t=await T1(n,e),i=Eu(n,e);return t?(Mu.has(i)||Mu.set(i,URL.createObjectURL(t.image)),{url:Mu.get(i),thumb:t.thumb}):null}async function Pl(n,e){return(await T1(n,e))?.thumb||null}var no={below:["No access","The satellite is below the elevation it needs to image any open requirement."],range:["Out of range","No open requirement is within this sensor's reach from here."],ground:["On the ground","Task the aircraft to launch it."],horizon:["Below the horizon","The target is beyond the sensor's line of sight."],weather:["Orbit untenable","Severe convection: the aircraft cannot hold a stable orbit here."],damaged:["Sensor lost","Battle damage: the sensor turret is gone. The aircraft is recovering to base."],lost:["Aircraft lost","This aircraft was shot down."],downlink:["No downlink","The downlink is jammed: there is no connection to the satellite."],offline:["Payload offline","The operator has taken the payload offline."],manoeuvre:["Unavailable","The satellite is manoeuvring to avoid debris and cannot image."],preempted:["Unavailable","Re-tasked to a higher-priority national requirement outside the theater."]},A1=1920;function R1(n,{world:e,game:t,clock:i},s,{preferred:r,renderEarth:a,onExit:o,onSource:c,onTask:l,onShutter:d,onNotice:h,onPlayback:f,canRecord:p}){let m=Yn(s),x=_1(e),g=null,u=r||null,v=!1,b=1,y,_=!1,M=-1/0,R="",k=null,w=!1,T=()=>Xi(t,i.t).filter(F=>F.asset===s.id).length,C=F=>F.commercial?{...F,gsd:Math.max(F.gsd*5,2.6)}:F,N=(F,O)=>({...F,orbital:m,cloud:F.cloud});function S(F){if(m){let z=qi(e,t.sim,s,F);return z.down?`${z.why} \xB7 until ${Se(z.until)}`:k?.look.pass?`In access of ${k.pir.id} \xB7 ${Math.max(0,Math.ceil(k.look.pass.end-F))} s left`:"Automatic orbit"}let O=cn(t.sim,s.id,F);if(!O||O.lost)return"Aircraft lost";let H=O.pir?` \xB7 ${O.pir}`:"";return{parked:`Parked at ${s.home.name}`,turnaround:`Turning round until ${Se(O.readyAt)}`,repair:`In repair until ${Se(O.readyAt)}`,transit:`En route${H} \xB7 ETA ${O.eta?Se(O.eta):""}`,station:`On station${H} \xB7 ${O.profile==="close"?"close orbit":"stand-off orbit"}`,hold:`Turned away${H} \xB7 holding outside the ring`,holding:`Holding \xB7 ${s.holding?.name||"on patrol"}`,rtb:O.damaged?"Mission-killed \xB7 recovering to base":"Returning to base"}[O.phase]||""}function A(F,O=!1){if(_)return;let H=i.t,z=eo(e,t.sim,s,H);z.some(me=>me.pir.id===u)||(u=z[0]?.pir.id||null);let $=z.find(me=>me.pir.id===u)||null,xe=[Math.floor(H*(i.playing?15:1e6)),i.playing,i.rate,u,v,b,z.length,T()].join("/");if(!O&&(xe===R||F-M<45))return;R=xe,M=F,k=$,g=null;let Y={t:H,playing:i.playing,rate:i.rate,shots:T(),targets:z.length,status:S(H),canWide:!!a},re=m?null:cn(t.sim,s.id,H),Le=null;if(m){let me=qi(e,t.sim,s,H);me.down&&(Le=[no[me.code][0],`${me.why}. Back at ${Se(me.until)}.`])}else!re||re.lost?Le=no.lost:re.airborne?re.damaged&&(Le=no.damaged):Le=[S(H),"Task the aircraft from the map to launch it."];if(Le){y.update({...Y,frame:null,emptyTitle:Le[0],emptyDetail:Le[1],wide:!1});return}if(!$||v){g=re;let me=a?a(re??s,H,b,!m):null,Te=!$&&!m&&au(e,t.sim,s,e.pirs[0],H).reason==="weather"?no.weather:null;y.update({...Y,frame:me,wide:!0,wideZoom:b,mode:m?s.sensor:"WIDE",data:"",north:null,metres:null,canShoot:!1,emptyTitle:(Te||no[m?"below":"range"])[0],emptyDetail:(Te||no[m?"below":"range"])[1],target:$?`${$.pir.id} \xB7 ${$.pir.title}`:"",condition:$?"":P(H)});return}let{pir:j,look:ie}=$,Z=N(C(ie),j),ue=Ot(ie.mode);!m&&!ue&&(g=j);let Me=[`<b>${ie.mode}</b> ${ks[ie.mode]}`,`GSD <b>${Z.gsd.toFixed(2)} m</b> ${Pn[ni(Z.gsd)]}`,`NIIRS <b>${(5-3.32*Math.log10(Z.gsd/.63)).toFixed(1)}</b>`,`EL <b>${Math.round(ie.elevation)}\xB0</b>`,`AZ <b>${String(Math.round(ie.azimuth)).padStart(3,"0")}\xB0</b>`,`SLANT <b>${Math.round(ie.slantKm)} km</b>`,ue?"CLOUD <b>n/a</b>":`CLOUD <b>${jt(ie.cloudField)}</b> \xB7 CFLOS <b>${jt(ie.cflos)}</b>`,ue?"":`SUN <b>${Math.round(ie.sun)}\xB0</b>`].filter(Boolean).map(me=>`<span>${me}</span>`).join(""),Ue=ie.commercial?`Commercial order: browse preview only. Full resolution is delivered ${Math.round(ie.latency/3600)} h after collection.`:ie.dark?"No daylight at the target: an optical sensor has nothing to image.":ie.dazzle?"Sensor dazzled: a ground laser is in the optics.":ie.jam?"Radar jammed: noise in the receive band.":ie.latency?"Exploitation backlog: this image is delivered six hours late.":"";y.update({...Y,wide:!1,mode:ie.mode,target:`${j.id} \xB7 ${j.title}`,data:Me,notice:Ue,warn:!!(ie.dark||ie.dazzle||ie.jam),frame:me=>x.frame(j,Z,H,me),canShoot:!w,why:w?"Saving the exposure\u2026":"",north:ue||m?0:-(ie.azimuth+180),metres:ue||m?me=>wu(j.extent_m,me):null,condition:`${j.id} \xB7 ${j.question}`})}function P(F){if(!m)return"";let O=null;for(let H of t.sim.pirs.filter(z=>z.issued<=F))for(let z of Ps(e,s,H))z.start>F&&(!O||z.start<O.pass.start)&&(O={pass:z,pir:H});return O?`Next access: ${O.pir.id} at ${Se(O.pass.start)}, elevation ${Math.round(O.pass.maxElevation)}\xB0`:"No further access to an open requirement today"}async function U(F){if(!k||w||v)return;if(p&&!p()){h?.("You are reviewing the past. Return to the latest time to take an exposure.",!0);return}let O=i.t,{pir:H,look:z}=k,$=t.nextId("IMG"),xe=!!z.commercial&&on(e.seed,`bump:${s.id}:${H.key}:${z.pass?.start}`)<(s.bump_risk||0),Y=N(z,H),re={zoom:F.zoom,x:F.x,y:F.y,width:A1,height:Math.round(A1*F.height/F.width)},Le={id:$,t:O,asset:s.id,pir:H.id,mode:z.mode,gsd:z.gsd,elevation:z.elevation,azimuth:z.azimuth,slantKm:z.slantKm,sun:z.sun,cloud:z.cloud,cflos:z.cflos,dark:!!z.dark,orbital:m,extent:H.extent_m,crop:re,fx:{dazzle:z.dazzle||0,jam:z.jam||0,ccd:!!z.ccd},availableAt:O+(z.latency||0),commercial:!!z.commercial,bumped:xe,visible:xe?0:x.visible(H,Y,O,re)};if(xe){t.addShot(Le),h?.(`${s.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`,!0),A(performance.now(),!0);return}w=!0,A(performance.now(),!0);let j=x.frame(H,Y,O,re),ie=document.createElement("canvas");ie.width=j.width,ie.height=j.height,ie.getContext("2d").drawImage(j,0,0);let Z=await E1(e,$,ie);_||(t.addShot(Le),w=!1,d?.(Le,ie,Z),A(performance.now(),!0))}return y=l1(n,{source:s.name,sourceType:s.roster?.type||s.type||"",mode:m?s.sensor:"EO",onExit:o,onTask:m?void 0:l,onSource:()=>c?.(u),onEarth:a?F=>{F==null?v=!v:b=tn(F,1,16),A(performance.now(),!0)}:void 0,onTime:F=>{Qd(i,F),f?.(),A(performance.now(),!0)},onCycle:F=>{let O=eo(e,t.sim,s,i.t).map(H=>H.pir.id);v=!1,O.length&&(u=O[(Math.max(0,O.indexOf(u))+O.length+F)%O.length]),y.reframe(),A(performance.now(),!0)},onShutter:F=>{U(F)}}),A(performance.now(),!0),{update:A,target:()=>u,ambience:()=>g&&Rh(e,g,i.t,g===k?.pir?k.look.cloudField:void 0),dispose(){_=!0,y.dispose(),x.dispose()}}}var Ll="Not determinable from this image",Au={AMPHIB:{place:"East pier and hardstand, Yulin Naval Base",observables:[{id:"count",level:"detect",prompt:"Large hulls alongside the east pier",options:["None","One or two","Three or four","Five or more"],truth:{true:2,benign:2,different:2}},{id:"type",level:"identify",prompt:"Hull type, by length and deck layout",options:["Amphibious assault ships","Roll-on/roll-off ferries and a hospital ship","Minelayers and ammunition auxiliaries","Destroyers or frigates"],truth:{true:0,benign:1,different:2}},{id:"activity",level:"classify",prompt:"Activity on the hardstand",options:["Military vehicles staged in rows","Buses and crowds on foot","Cylindrical objects on rail cradles being craned aboard","Hardstand empty"],truth:{true:0,benign:1,different:2}}],keys:[["Amphibious assault ship","230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate."],["Roll-on/roll-off ferry","170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft."],["Hospital ship","About 180 m. White hull, red crosses on the deck and sides."],["Minelayer","100 to 130 m. Grey. Mine rails running to the stern, a crane amidships."],["Ammunition auxiliary","110 to 130 m. Grey. Cargo kingposts and a clear working deck."]]},SORTIE:{place:"East pier, basin and harbour mouth, Yulin Naval Base",observables:[{id:"pier",level:"detect",prompt:"Large hulls alongside the east pier",options:["None: the pier is empty","One or two","Three or four"],truth:{true:0,benign:0,different:2}},{id:"where",level:"identify",prompt:"Where the large ships are",options:["At sea south of the harbour mouth, in column","On moorings inside the breakwater","Still alongside the pier"],truth:{true:0,benign:1,different:2}},{id:"sea",level:"identify",prompt:"Vessels under way outside the harbour mouth",options:["Four large ships, long wakes, heading south","None","A column of eight small fast craft"],truth:{true:0,benign:1,different:2}}],keys:[["Large ship under way","200 m and more. A long white wake; the bow wave shows the heading."],["Ship on a storm mooring","No wake. Lies to a buoy inside the breakwater, often with awnings rigged."],["Fast attack craft","About 43 m. A short hull with a wake several times its own length at speed."]]},SUBS:{place:"Ballistic-missile submarine piers, Yulin submarine base",observables:[{id:"berths",level:"detect",prompt:"Occupied berths at the four ballistic-missile submarine piers",options:["Two of four","Three of four","All four","None"],truth:{true:0,benign:0,different:2}},{id:"docks",level:"classify",prompt:"The dry docks on the north side",options:["Empty, gates open","Two hulls in dock, staging rigged, gates shut"],truth:{true:0,benign:1,different:0}},{id:"attack",level:"classify",prompt:"The attack-submarine piers to the south-west",options:["Three hulls alongside","Empty; a tender is leaving its berth"],truth:{true:0,benign:0,different:1}}],keys:[["Ballistic-missile submarine","About 135 m. A raised missile deck aft of the sail, with two rows of hatches."],["Nuclear attack submarine","About 110 m. Slender, no raised deck."],["Hull in dry dock","The dock floor is dry and grey, the gate is shut and staging surrounds the hull."]]},RADARS:{place:"North spit, Fiery Cross Reef",observables:[{id:"pads",level:"detect",prompt:"New construction on the north spit",options:["No new construction","Two new cleared pads with structures","Four or more new pads"],truth:{true:1,benign:1,different:1}},{id:"revet",level:"classify",prompt:"The pads",options:["Revetted: earth berms on three sides","Open, no revetment"],truth:{true:0,benign:1,different:0}},{id:"what",level:"target",prompt:"What stands on the pads",options:["Shelters carrying rotating flat-array antennas, with cable trenches","A radome on a mast, and a plant with storage tanks","Wheeled transporter-launchers with canisters elevated"],truth:{true:0,benign:1,different:2}}],keys:[["Air-search radar","A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut."],["Weather radar","A single white radome of about 6 m on a mast or small building. No revetment."],["Desalination plant","A long low building with a row of cylindrical storage tanks."],["Anti-ship missile launcher","A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by."]]},FIGHTERS:{place:"Airfield apron, Fiery Cross Reef",observables:[{id:"count",level:"detect",prompt:"Aircraft-sized objects on the apron",options:["None","One to four","Five to eight","More than eight"],truth:{true:2,benign:2,different:2}},{id:"type",level:"classify",prompt:"What the objects are",options:["Swept-wing fighters","Decoys: no undercarriage shadow, some collapsed","Large straight-wing uncrewed aircraft"],truth:{true:0,benign:1,different:2}},{id:"support",level:"classify",prompt:"Ground support on the apron",options:["Fuel bowsers and weapons trolleys alongside","None","Control vans with satellite dishes"],truth:{true:0,benign:1,different:2}}],keys:[["Fighter","About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage."],["Inflatable decoy","The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind."],["Strike drone","About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail."]]},COMBATANTS:{place:"Mid-strait, Bashi Channel",observables:[{id:"count",level:"detect",prompt:"Vessels in company, southbound",options:["None","Two","Three or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Two warships of 130 to 160 m","A ship of about 140 m with a small vessel of under 50 m","An auxiliary leading a low, narrow hull of about 75 m"],truth:{true:0,benign:1,different:2}},{id:"class",level:"classify",prompt:"Identifying features",options:["Gun forward, missile cells, mast, flight deck aft: destroyers","Large stern sheave and cable tanks: a cable ship, with a tug","Cranes and a surfaced submarine with a sail: a tender and a submarine"],truth:{true:0,benign:1,different:2}}],keys:[["Destroyer","About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft."],["Cable-laying ship","About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward."],["Tug","Under 40 m, broad for its length."],["Submarine tender","About 150 m. Grey auxiliary with heavy cranes amidships."],["Diesel submarine, surfaced","About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake."]]},BARRIER:{place:"Northern entrance, Bashi Channel",observables:[{id:"line",level:"detect",prompt:"A line of objects on the water",options:["A line of small objects with two vessels at one end","No line: two small craft working back and forth"],truth:{true:0,benign:0,different:1}},{id:"what",level:"classify",prompt:"What the objects are",options:["Rectangular pontoons, linked end to end","Circular pens, in a string under tow","No floating objects; spheres on the craft's stern racks"],truth:{true:0,benign:1,different:2}},{id:"across",level:"classify",prompt:"How it lies",options:["Across the entrance, anchored at the shore","Along the channel, moving with its tow","Nothing lies across the entrance"],truth:{true:0,benign:1,different:2}}],keys:[["Barrier pontoon","A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore."],["Aquaculture pen","A ring of about 28 m. Towed in a string by small tenders; each leaves a wake."],["Minelaying craft","About 18 m. A rack of spheres at the stern; a slow, regular track across the channel."]]},MILITIA:{place:"Lee of the bank, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Small vessels on the lee side of the bank",options:["Fewer than ten","About twenty","About forty","More than sixty"],truth:{true:2,benign:2,different:2}},{id:"pattern",level:"identify",prompt:"How they lie",options:["Rafted hull to hull in three tight clusters","Anchored singly, scattered"],truth:{true:0,benign:1,different:0}},{id:"what",level:"classify",prompt:"What they are",options:["Steel trawlers of one type, no nets, some with covered deck cargo","Mixed fishing boats with nets and floats on deck","Trawlers rafted round grey craft with canister launchers"],truth:{true:0,benign:1,different:2}}],keys:[["Militia trawler","About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters."],["Fishing boat","20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck."],["Missile boat","About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft."]]},SAG:{place:"East of Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels in the group",options:["One or two","Four","Six or more"],truth:{true:1,benign:1,different:1}},{id:"move",level:"identify",prompt:"What they are doing",options:["Under way in a loose formation, wakes","Drifting, no wakes, headings random","Stopped in pairs with small craft alongside"],truth:{true:0,benign:1,different:2}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["One warship of about 180 m and three of about 130 m","Four merchant ships of 190 to 225 m with deck cranes","Replenishment ships and tankers of about 180 m"],truth:{true:0,benign:1,different:2}}],keys:[["Cruiser","About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft."],["Frigate","About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft."],["Bulk carrier","190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft."],["Replenishment ship","About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft."],["Tanker","About 180 m. A deck of pipework along the centreline, the bridge aft."]]},DREDGE:{place:"Lagoon entrance, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels inside the lagoon entrance",options:["None","Three","Six or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers","A crane barge and two ships of 60 to 90 m","A heavy-lift ship of about 170 m and two barges"],truth:{true:0,benign:1,different:2}},{id:"works",level:"identify",prompt:"Works on the reef",options:["Floating pipelines onto the reef flat, fresh sand fill and a sediment plume","None: a vessel aground on the reef edge","A steel platform with a mast, set on piles"],truth:{true:0,benign:1,different:2}}],keys:[["Cutter-suction dredger","110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern."],["Crane barge","About 80 m by 28 m. A flat barge with one large crane."],["Survey ship","60 to 90 m. White, an A-frame aft."],["Heavy-lift ship","About 170 m, beam 40 m. A long open flat deck, bridge right forward."]]}},C1={none:0,detect:1,identify:2,classify:3,target:4};function Ru(n,e){return Au[n.key].observables.map(i=>{let s=!e.deceived&&C1[e.level]>=C1[i.level];return{id:i.id,prompt:i.prompt,determinable:s,answer:s?i.options[i.truth[n.variant]]:Ll}})}function Ih(n,e,t){let i=Ru(n,e),s=new Map((t?.answers||[]).map(a=>[a.id,a.answer])),r=i.map(a=>{let o=s.get(a.id)??null,c=o===a.answer?1:a.determinable&&o===Ll?.5:0;return{...a,given:o,credit:c}});return{rows:r,rate:r.length?r.reduce((a,o)=>a+o.credit,0)/r.length:0}}var Zi=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,nn=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function I1(n,{world:e,game:t,shot:i,url:s,clock:r,readOnly:a=!1,compare:o=[],loadImage:c,onClose:l,onSaved:d,onReport:h,onPlayback:f}){let p=t.sim.pirs.find(ee=>ee.id===i.pir),m=Au[p.key],x=ds(e,i.asset),g=document.activeElement,u=document.createElement("section");u.className="wf-exploit",u.setAttribute("role","dialog"),u.setAttribute("aria-modal","true"),u.setAttribute("aria-label","Image exploitation");let v=Ot(i.mode),b=[[i.mode,ks[i.mode]],["GSD",i.gsd.toFixed(2)+" m \xB7 "+Pn[ni(i.gsd)]],["NIIRS",th(i.gsd).toFixed(1)],["Elevation",Math.round(i.elevation)+"\xB0"],["Azimuth",String(Math.round(i.azimuth)).padStart(3,"0")+"\xB0"],["Slant",Math.round(i.slantKm)+" km"],v?["Cloud","not a factor"]:["Cloud",jt(i.cloud)],v?null:["Sun",Math.round(i.sun)+"\xB0"]].filter(Boolean),y=new Map((i.finding?.answers||[]).map(ee=>[ee.id,ee.answer]));u.innerHTML=`
    <header class="ex-top">
      ${r?`<div class="ex-watch" role="group" aria-label="Watch playback"><div><b></b><time></time></div>
        <button type="button" data-slower title="Slower playback" aria-label="Slower playback">${Zi("M11 6l-8 6 8 6zM21 6l-8 6 8 6z")}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster title="Faster playback" aria-label="Faster playback">${Zi("M3 6l8 6-8 6zM13 6l8 6-8 6z")}</button></div>`:""}
      <div class="ex-meta"><strong>${nn(i.id)} \xB7 ${nn(p.id)} \xB7 ${nn(p.title)}</strong>
        <span>${nn(x?.name||i.asset)} \xB7 ${nn((x?.roster?.type||x?.type||"").split(" (")[0])} \xB7 collected ${Se(i.t)}</span></div>
      <button type="button" data-save title="Save this image chip as a PNG">${Zi("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save chip</span></button>
      <button type="button" data-close title="Close (Esc)" aria-label="Close exploitation">${Zi("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="ex-work">
      <div class="ex-view"><div class="ex-stage"><img alt="Collected image of the target" draggable="false"><svg class="ex-overlay" aria-hidden="true"></svg></div>
        <div class="ex-banner">${nn(e.meta.classification)} \xB7 COMPUTER-GENERATED</div>
        <div class="ex-status" role="status"></div></div>
      <div class="ex-tools" role="group" aria-label="Image tools">
        <div class="ex-zoom"><button type="button" data-out title="Zoom out (\u2212)" aria-label="Zoom out">${Zi("M5 12h14")}</button><output></output>
          <button type="button" data-in title="Zoom in (+)" aria-label="Zoom in">${Zi("M5 12h14M12 5v14")}</button>
          <button type="button" data-fit title="Fit (0)">${Zi("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button></div>
        <button type="button" data-measure aria-pressed="false" title="Measure a length on the ground (M)">${Zi("M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2")} Measure</button>
        <button type="button" data-clear hidden title="Clear measurements">Clear</button>
        ${o.length?`<select data-compare aria-label="Compare with another image"><option value="">Compare with\u2026</option>${o.map(ee=>`<option value="${nn(ee.id)}">${nn(ee.id)} \xB7 ${nn(ds(e,ee.asset)?.name||ee.asset)} \xB7 ${nn(ee.mode)} \xB7 ${Se(ee.t)}</option>`).join("")}</select>`:""}
        <label>Exposure <span data-ev></span><input type="range" data-exposure min="-2" max="2" step=".1" value="0" aria-label="Exposure"></label>
        <label>Contrast <span data-co></span><input type="range" data-contrast min="-80" max="120" value="0" aria-label="Contrast"></label>
        <button type="button" data-neutral title="Reset exposure and contrast">${Zi("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
      </div>
    </div>
    <aside class="ex-panel">
      <span class="ex-step">First-phase exploitation</span>
      <h2>${nn(p.question)}</h2>
      <p class="ex-place">${nn(m.place)} \xB7 requirement asks you to <b>${nn(p.level)}</b> \xB7 needs ${nn(Pn[p.min_res])} imagery</p>
      <dl class="ex-facts">${b.map(([ee,ae])=>`<div><dt>${nn(ee)}</dt><dd>${nn(ae)}</dd></div>`).join("")}</dl>
      <form class="ex-sheet">
        ${m.observables.map((ee,ae)=>`<fieldset data-observable="${nn(ee.id)}"><legend><b>${ae+1}</b> ${nn(ee.prompt)}</legend>
          ${[...ee.options,Ll].map(L=>`<label><input type="radio" name="o-${nn(ee.id)}" value="${nn(L)}" ${y.get(ee.id)===L?"checked":""} ${a?"disabled":""}><span>${nn(L)}</span></label>`).join("")}
        </fieldset>`).join("")}
        <label class="ex-note">Analyst note on this image<textarea rows="3" maxlength="600" placeholder="What else the image shows; what it does not." ${a?"disabled":""}>${nn(i.finding?.note||"")}</textarea></label>
      </form>
      <details class="ex-keys"><summary>Recognition keys</summary>${m.keys.map(([ee,ae])=>`<p><b>${nn(ee)}</b> ${nn(ae)}</p>`).join("")}
        <p class="ex-rule">Measure a hull before you name it. Imaging radar shows size, outline and layout, never colour or markings.</p></details>
      <div class="ex-actions"><p role="status"></p>
        <button type="button" data-record ${a?"disabled":""}>Record findings</button>
        <button type="button" data-report class="wf-primary" ${a?"disabled":""}>Record and open the report ${Zi("M3 12h18m-6-6 6 6-6 6")}</button></div>
    </aside>`,n.append(u);let _=ee=>u.querySelector(ee),M=_(".ex-view"),R=_(".ex-stage"),k=_("img"),w=_(".ex-overlay"),T=_(".ex-status"),C=1,N=0,S=0,A=0,P=0,U={w:i.crop.width,h:i.crop.height},F=!1,O=!1,H=null,z=[],$=new Map;k.onload=()=>{U={w:k.naturalWidth,h:k.naturalHeight},w.setAttribute("viewBox",`0 0 ${U.w} ${U.h}`),Y()},k.src=s,w.setAttribute("viewBox",`0 0 ${U.w} ${U.h}`);function xe(){let ee=Math.max(0,(A*C-M.clientWidth)/2),ae=Math.max(0,(P*C-M.clientHeight)/2);N=tn(N,-ee,ee),S=tn(S,-ae,ae),R.style.width=A+"px",R.style.height=P+"px",R.style.transform=`translate(-50%,-50%) translate(${N}px,${S}px) scale(${C})`,_(".ex-zoom output").value=C.toFixed(1)+"\xD7",_("[data-out]").disabled=C<=1,_("[data-in]").disabled=C>=12,ie()}function Y(){let ee=Math.min(M.clientWidth/U.w,M.clientHeight/U.h);ee&&(A=U.w*ee,P=U.h*ee,xe())}function re(ee,ae=0,L=0,I=0,W=0){let oe=tn(C*ee,1,12);N=ae+(N-ae)*oe/C+I,S=L+(S-L)*oe/C+W,C=oe,xe()}function Le(ee){let ae=R.getBoundingClientRect();return{u:tn((ee.clientX-ae.left)/ae.width,0,1),v:tn((ee.clientY-ae.top)/ae.height,0,1)}}let j=(ee,ae)=>{let L=_u(i,ee.u,ee.v),I=_u(i,ae.u,ae.v);return Math.hypot(L.x-I.x,L.z-I.z)};function ie(){let ee=H?[...z,H]:z,ae=U.w/(A*C||1);w.innerHTML=ee.map(L=>{let I=L.a.u*U.w,W=L.a.v*U.h,oe=L.b.u*U.w,we=L.b.v*U.h,de=j(L.a,L.b),Ge=de>=1e3?(de/1e3).toFixed(2)+" km":de>=20?Math.round(de)+" m":de.toFixed(1)+" m";return`<g><line x1="${I}" y1="${W}" x2="${oe}" y2="${we}" stroke="#000" stroke-width="${4*ae}" opacity=".55"/>
        <line x1="${I}" y1="${W}" x2="${oe}" y2="${we}" stroke="#ffe27a" stroke-width="${1.6*ae}"/>
        <circle cx="${I}" cy="${W}" r="${3.5*ae}" fill="#ffe27a"/><circle cx="${oe}" cy="${we}" r="${3.5*ae}" fill="#ffe27a"/>
        <text x="${(I+oe)/2}" y="${(W+we)/2-9*ae}" font-size="${14*ae}" font-weight="600" text-anchor="middle" fill="#ffe27a" stroke="#000" stroke-opacity=".75" stroke-width="${2.4*ae}" stroke-linejoin="round" paint-order="stroke"
          font-family="ui-monospace,monospace">${Ge}</text></g>`}).join(""),_("[data-clear]").hidden=!z.length}function Z(ee){O=ee,_("[data-measure]").setAttribute("aria-pressed",String(ee)),M.classList.toggle("measuring",ee),T.textContent=ee?v||i.orbital?"Drag along a feature to measure it on the ground.":"Drag along a feature. An oblique view measures on the water or ground plane; heights stretch it.":""}M.addEventListener("wheel",ee=>{ee.preventDefault();let ae=M.getBoundingClientRect(),L=ee.deltaY*(ee.deltaMode===1?16:ee.deltaMode===2?ae.height:1);re(Math.exp(-tn(L,-160,160)*.0042),ee.clientX-ae.left-ae.width/2,ee.clientY-ae.top-ae.height/2)},{passive:!1}),M.onpointerdown=ee=>{if(!(ee.button||$.size>=2)&&(M.setPointerCapture(ee.pointerId),$.set(ee.pointerId,ee),O&&$.size===1)){let ae=Le(ee);H={a:ae,b:ae}}},M.onpointermove=ee=>{if(!$.has(ee.pointerId))return;if(H&&$.size===1){H.b=Le(ee),$.set(ee.pointerId,ee),ie();return}let ae=()=>{let[ke,qe=ke]=$.values();return[(ke.clientX+qe.clientX)/2,(ke.clientY+qe.clientY)/2,Math.max(1,Math.hypot(ke.clientX-qe.clientX,ke.clientY-qe.clientY))]},[L,I,W]=ae();$.set(ee.pointerId,ee);let[oe,we,de]=ae(),Ge=M.getBoundingClientRect();re(de/W,L-Ge.left-Ge.width/2,I-Ge.top-Ge.height/2,oe-L,we-I)},M.onpointerup=M.onpointercancel=M.onlostpointercapture=ee=>{H&&$.has(ee.pointerId)&&(Math.hypot(H.a.u-H.b.u,H.a.v-H.b.v)>.004&&(z.push(H),z.length>8&&z.shift()),H=null,ie()),$.delete(ee.pointerId)},_("[data-in]").onclick=()=>re(1.5),_("[data-out]").onclick=()=>re(1/1.5),_("[data-fit]").onclick=()=>{C=1,N=S=0,xe()},_("[data-measure]").onclick=()=>Z(!O),_("[data-clear]").onclick=()=>{z.length=0,ie()};let ue=_("[data-exposure]"),Me=_("[data-contrast]");function Ue(){let ee=ue.valueAsNumber,ae=Me.valueAsNumber;k.style.filter=ee||ae?`brightness(${2**ee}) contrast(${1+ae/100})`:"none",_("[data-ev]").textContent=(ee>0?"+":"")+ee.toFixed(1)+" EV",_("[data-co]").textContent=(ae>0?"+":"")+ae+"%",_("[data-neutral]").disabled=!ee&&!ae}ue.oninput=Me.oninput=Ue,_("[data-neutral]").onclick=()=>{ue.value=Me.value="0",Ue()},Ue();let me=_("[data-compare]");me&&(me.onchange=async()=>{let ee=me.value&&await c(me.value);F||(k.src=ee?.url||s,z.length=0,H=null,ie(),M.classList.toggle("comparing",!!ee),T.textContent=ee?"Showing the comparison image. Measurements and the worksheet apply to "+i.id+" only.":"",ee&&Z(!1),_("[data-measure]").disabled=!!ee)}),_("[data-save]").onclick=()=>{let ee=document.createElement("canvas"),ae=46;ee.width=U.w,ee.height=U.h+ae;let L=ee.getContext("2d");L.fillStyle="#05101a",L.fillRect(0,0,ee.width,ee.height),L.filter=k.style.filter||"none",L.drawImage(k,0,0,U.w,U.h),L.filter="none",L.fillStyle="#dfe9ee",L.font="600 16px ui-monospace,monospace",L.fillText(`${e.meta.classification} \xB7 COMPUTER-GENERATED`,14,U.h+19),L.fillStyle="#9fb4c0",L.font="14px ui-monospace,monospace",L.fillText(`${i.id} \xB7 ${p.id} ${p.title} \xB7 ${x?.name||i.asset} ${i.mode} \xB7 ${Se(i.t)} \xB7 GSD ${i.gsd.toFixed(2)} m \xB7 EL ${Math.round(i.elevation)}\xB0`,14,U.h+38),ee.toBlob(I=>{if(!I)return;let W=document.createElement("a");W.href=URL.createObjectURL(I),W.download=`Watchfloor-${i.id}-${p.id}.png`,W.click(),setTimeout(()=>URL.revokeObjectURL(W.href),4e3)})};let Te=_(".ex-actions p");function Q(){let ee=m.observables.map(L=>({id:L.id,prompt:L.prompt,answer:u.querySelector(`input[name="o-${L.id}"]:checked`)?.value||null}));return ee.filter(L=>!L.answer).length?(Te.textContent=`Answer every line. Where the image cannot show it, say so: \u201C${Ll}\u201D.`,null):{answers:ee,note:_("textarea").value.trim(),t:r?.t??i.t,measured:z.length}}function be(ee){let ae=Q();ae&&(d?.(ae),Te.textContent="Findings recorded with "+i.id+".",ee?.())}_("[data-record]").onclick=()=>be(),_("[data-report]").onclick=()=>be(()=>{Ie(),h?.()});function ge(){if(!r||F)return;let{playing:ee,rate:ae,t:L}=r;_(".ex-watch b").textContent=(ee?ae<0?"Replay":"Live":"Paused")+" \xB7 "+Math.abs(ae)+"\xD7",_(".ex-watch time").textContent=cr(L)+"Z";let I=_("[data-playback]"),W=ee?"Pause (P)":"Play (P)";I.title!==W&&(I.title=W,I.setAttribute("aria-label",W),I.innerHTML=Zi(ee?"M8 5v14M16 5v14":"M7 4l12 8-12 8z"))}if(r){let ee=ae=>{Qd(r,ae),ge(),f?.()};_("[data-playback]").onclick=()=>ee("toggle"),_("[data-slower]").onclick=()=>ee("slower"),_("[data-faster]").onclick=()=>ee("faster"),ge()}function Ie(){F||(F=!0,Ce.disconnect(),window.removeEventListener("keydown",Ze,!0),u.remove(),g?.focus?.({preventScroll:!0}))}function B(){F||(Ie(),l?.())}function Ze(ee){if(ee.altKey||ee.metaKey||ee.ctrlKey||(ee.stopPropagation(),/^(TEXTAREA|SELECT)$/.test(ee.target.tagName)&&ee.key!=="Escape")||ee.target.type==="radio"&&ee.key.startsWith("Arrow")||ee.target.type==="range"&&ee.key.startsWith("Arrow"))return;let ae={Escape:B,"+":()=>re(1.5),"=":()=>re(1.5),"-":()=>re(1/1.5),0:_("[data-fit]").onclick,m:()=>Z(!O),p:()=>r&&_("[data-playback]").onclick(),ArrowLeft:()=>re(1,0,0,60,0),ArrowRight:()=>re(1,0,0,-60,0),ArrowUp:()=>re(1,0,0,0,60),ArrowDown:()=>re(1,0,0,0,-60)},L=ae[ee.key]||ae[ee.key.toLowerCase()];L&&(ee.preventDefault(),L())}let Ce=new ResizeObserver(Y);return Ce.observe(M),Y(),_("[data-close]").onclick=B,window.addEventListener("keydown",Ze,!0),_("[data-in]").focus({preventScroll:!0}),Object.assign(Ie,{updateTime:ge})}var Ph={POSSIBLE:{icd:"low confidence",means:"consistent with what the imagery shows, but not established"},PROBABLE:{icd:"moderate confidence",means:"the weight of the imagery supports it; some doubt remains"},CONFIRMED:{icd:"high confidence",means:"identified on imagery good enough to be sure"}},ia={CONFIRMED:{label:"Confirmed",summary:"The activity the requirement asks about is present."},CONSISTENT:{label:"Consistent, not identified",summary:"Activity consistent with the requirement is present, but what it is has not been identified."},NEGATIVE:{label:"Not a threat",summary:"Negative: the activity the requirement asks about is not present. What is there is not a threat."},OTHER_THREAT:{label:"A different threat",summary:"The activity the requirement asks about is not present. A different threat activity is."}},Lh={DISSEMINATE:{label:"Report",help:"Send the report to the consumer."},QUALIFY:{label:"Report with caveats",help:"Send it, flagged with the limitations in paragraph 5."},WITHHOLD:{label:"Withhold",help:"Close the requirement without an answer. Honest when the imagery supports nothing."},ESCALATE:{label:"Request LTIOV extension",help:"Spend one of two escalations to move the deadline six hours."}},Cu={cloud:"Cloud obscured part of the target at time over target",oblique:"Low elevation angle: features are foreshortened and partly masked",radar:"Imaging radar: identifies by size, outline and layout; cannot classify or target",infrared:"Infrared: no colour or markings; small detail is not resolved",coarse:"Resolution is below what the requirement needs",single:"Single source: no second sensor has looked at the target",ccd:"Camouflage, concealment and deception is assessed over the target",age:"Imagery is more than six hours old; the situation may have changed",degraded:"Sensor degraded by dazzle or jamming during the collection",pending:"Further imagery is ordered and not yet delivered"},k1=["FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the imagery interpretation report (IIR), carrying the IPIR and the SUPIR","ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from assumptions and judgments","ICD 206, Sourcing Requirements for Disseminated Analytic Products"];function P1(n,e,t,i=0){let s=new Set;for(let a of e)!Ot(a.mode)&&(a.cloud>.25||(a.visible??1)<.85)&&s.add("cloud"),a.elevation<25&&s.add("oblique"),Ot(a.mode)&&s.add("radar"),a.mode==="IR"&&s.add("infrared"),((a.fx?.dazzle||0)>.15||(a.fx?.jam||0)>.15)&&s.add("degraded"),a.fx?.ccd&&s.add("ccd"),t-a.t>6*3600&&s.add("age");let r={identify:1,classify:2,target:3}[n.level];return e.length&&!e.some(a=>!Ot(a.mode)&&["low","medium","high","very_high"].indexOf(ni(a.gsd))>=r)&&s.add("coarse"),new Set(e.map(a=>a.asset)).size===1&&s.add("single"),i&&s.add("pending"),s}function Iu(n,e,t){let i=n.deadline-e<=t.meta.period_seconds;return i&&n.priority===1?"IMMEDIATE":i||n.priority===1?"PRIORITY":"ROUTINE"}function _M(n,e){let t=(i,s,r,a)=>{let o=Math.floor(Math.abs(i)),c=Math.round((Math.abs(i)-o)*60);return c===60&&(o++,c=0),String(o).padStart(a,"0")+String(c).padStart(2,"0")+(i>=0?s:r)};return t(n,"N","S",2)+" "+t(e,"E","W",3)}function Dh(n){return n<=1?["IPIR","INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"]:["SUPIR","SUPPLEMENTAL INTERPRETATION REPORT"]}function ku(n,e,t){let i=ds(n,e.asset),s=Math.max(0,t-e.t),r=Math.floor(s/3600);return`${e.id} // ${i?.name||e.asset} (${(i?.roster?.type||i?.type||"").split(" (")[0]}) // ${ks[e.mode].toLowerCase()} // collected ${Se(e.t)}${r?", "+r+" h old":""} // GSD ${e.gsd.toFixed(2)} m (${Pn[ni(e.gsd)]}), elevation ${Math.round(e.elevation)}\xB0${Ot(e.mode)?"":", cloud "+Math.round(e.cloud*100)+"%"}`}function Pu(n){let e=n.finding;return e?((e.answers||[]).map(i=>`${i.prompt}: ${i.answer}`).join(". ")+(e.note?". "+e.note:"")).trim()||"Nothing recorded.":"Not yet exploited."}function kh(n,e,t,i){let s=Gn(e.sim,t.pir,i),r=n.sectors[s.sector],a=t.version??us(e,i,s.id).filter(u=>u.action!=="ESCALATE"&&u.action!=="WITHHOLD").length+1,[,o]=Dh(a),c=[n.meta.classification,Iu(s,i,n),"DTG: "+Se(i),"FM: FORWARD GEOINT CELL, LUZON","TO: INDOPACOM JIOC // J2"],l=`REF: ${s.id}. ${s.question} (LTIOV ${Se(s.deadline)})`,d=`${r.name.toUpperCase()} ${_M(s.lat,s.lon)}`,h=(t.comment||"").trim()||"(not yet written)";if(t.action==="WITHHOLD")return[c[0],"NO REPORT SENT",l,`1. ${s.id} is closed without an answer to the consumer.`,`2. ANALYST'S RECORD. ${h}`].join(`
`);if(t.action==="ESCALATE")return[...c,`SUBJ: REQUEST TO EXTEND LTIOV // ${s.id} // ${d}`,l,"1. REQUEST. Extend the latest time information is of value by one reporting period (six hours).",`2. JUSTIFICATION. ${h}`,"3. COLLECTION. Collection against this requirement continues through the extension."].join(`
`);let f=e.log.shots.filter(u=>(t.cites||[]).includes(u.id)),p=Ph[t.certainty],m=n.comms.channels[t.channel],x=[...(t.limits||[]).map(u=>Cu[u]),(t.limitsText||"").trim()].filter(Boolean),g=[...c,"VIA: "+(m?.name||"(channel not chosen)"),`SUBJ: ${o} ${String(a).padStart(3,"0")} // ${s.id} // ${d}`,l];return g.push("1. SUMMARY. "+(p?t.certainty+". ":"(certainty not chosen) ")+(ia[t.reading]?.summary||"(interpretation not chosen)")+(t.action==="QUALIFY"?" Reported with the limitations in paragraph 5.":"")),g.push("2. IMAGERY AND SOURCES."),g.push(...f.length?f.map((u,v)=>`   ${String.fromCharCode(65+v)}. ${ku(n,u,i)}`):["   NONE CITED. This report rests on no source."]),g.push("3. OBSERVATION (what the imagery shows)."),g.push(...f.length?f.map((u,v)=>`   ${String.fromCharCode(65+v)}. ${Pu(u)}`):["   Nothing observed."]),g.push("4. ANALYST COMMENT (judgment, not observation). "+(p?`Assessed with ${p.icd}. `:"")+h),g.push("5. LIMITATIONS AND GAPS. "+(x.length?x.join(". ")+".":"None stated.")),g.push("6. STATUS. "+(a<=1?"Initial report on this requirement.":`Supplements and supersedes report ${String(a-1).padStart(3,"0")} on this requirement.`)),g.join(`
`)}function Lu(n,e,t,i){let s=Gn(e.sim,t.pir,i),r=[];if(!Lh[t.action])return["Choose what to do with this requirement."];if((t.comment||"").trim()||r.push("Write the analyst comment: your reasoning, in your own words."),t.action==="ESCALATE"){let o=Tl(n,e,s.id,i);return o.ok||r.push(o.why),r}if(t.action==="WITHHOLD")return r;let a=e.log.shots.filter(o=>(t.cites||[]).includes(o.id));return a.length||r.push("Cite the imagery this report rests on."),a.some(o=>!xi(o,i))&&r.push("A cited image has not been delivered yet."),a.some(o=>!o.finding)&&r.push("Exploit every cited image first: record what it shows."),ia[t.reading]||r.push("State what the imagery shows about the question."),Ph[t.certainty]||r.push("State your certainty: possible, probable or confirmed."),n.comms.channels[t.channel]||r.push("Choose a dissemination channel."),t.action==="QUALIFY"&&!(t.limits||[]).length&&!(t.limitsText||"").trim()&&r.push("A report with caveats must state them."),r}function L1(n,e,t,i){let s=Lu(n,e,t,i);if(s.length)return{ok:!1,problems:s};let r=Gn(e.sim,t.pir,i);if(t.action==="ESCALATE"){let d=kh(n,e,t,i);return e.escalate(r.id,i),{ok:!0,report:e.fileReport({id:e.nextId("RPT"),pir:r.id,t:i,action:"ESCALATE",comment:t.comment.trim(),text:d,delivery:{status:"delivered",at:i}}),deadline:Gn(e.sim,r.id,i).deadline}}let o=us(e,i,r.id).filter(d=>d.action==="DISSEMINATE"||d.action==="QUALIFY").length+1,[c]=Dh(o),l={id:e.nextId("RPT"),pir:r.id,t:i,action:t.action,version:o,type:c,comment:t.comment.trim(),deadline:r.deadline};if(t.action==="WITHHOLD")Object.assign(l,{delivery:{status:"withheld",at:i}});else{let d=Zr(n,e.sim,i).find(f=>f.id===t.channel),h=i+d.delay;Object.assign(l,{reading:t.reading,certainty:t.certainty,cites:[...t.cites],limits:[...t.limits||[]],limitsText:(t.limitsText||"").trim(),channel:t.channel,delivery:d.up?{status:"delivered",at:h,onTime:h<=r.deadline}:{status:"failed_channel_down",at:null,onTime:!1,cause:d.cause}})}return l.text=kh(n,e,{...t,version:o},i),{ok:!0,report:e.fileReport(l)}}var Lt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Nh=new WeakMap;function MM(n,e){Nh.has(n)||Nh.set(n,new Map);let t=Nh.get(n);return t.has(e)||t.set(e,{pir:e,action:"",reading:"",certainty:"",cites:[],limits:[],limitsText:"",comment:"",channel:""}),t.get(e)}function D1(n,{world:e,game:t,pirId:i,clock:s,isReplay:r,onFiled:a,onOpenShot:o,onClose:c,cite:l}){let d=MM(t,i);l&&!d.cites.includes(l)&&d.cites.push(l),n.classList.add("wf-desk");function h(){let f=s.t,p=r(),m=Yi(e,t,i,f),x=m.pir,g=us(t,f,i),u=g.filter(A=>A.action==="DISSEMINATE"||A.action==="QUALIFY"),[v,b]=Dh(u.length+1),y=m.held,_=Zr(e,t.sim,f),M=Tl(e,t,i,f);d.cites=d.cites.filter(A=>y.some(P=>P.id===A));let R=d.action==="DISSEMINATE"||d.action==="QUALIFY",k=f>=x.deadline;n.innerHTML=`
      <div class="desk-head"><b>${v}</b><span>${Lt(b.toLowerCase())}</span><span>${Lt(x.id)} \xB7 ${Lt(x.sector_name)}</span>
        <span>precedence <b>${Iu(x,f,e)}</b></span><span class="${k?"late":""}">LTIOV ${Se(x.deadline)}${k?" \xB7 passed":""}</span></div>
      <p class="desk-question">${Lt(x.question)} <small>Asks you to ${Lt(x.level)}: needs ${Lt(Pn[x.min_res])} imagery, ${Lt(e.meta.res_tiers[x.min_res]||"")}.</small></p>
      ${p?'<p class="wf-notice">You are in replay. Return to the latest time to file a report.</p>':""}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(Lh).map(([A,P])=>`<label title="${Lt(P.help)}${A==="ESCALATE"&&!M.ok?" "+Lt(M.why):""}"><input type="radio" name="action" value="${A}" ${d.action===A?"checked":""} ${A==="ESCALATE"&&!M.ok?"disabled":""}><span>${Lt(P.label)}</span></label>`).join("")}</div>
          <small>${d.action?Lt(Lh[d.action].help):"Report, report with caveats, withhold, or ask for the deadline to move."}${d.action==="ESCALATE"&&M.ok?` ${M.left} of ${e.meta.escalations} escalations left.`:""}</small></fieldset>
        <fieldset ${R?"":"hidden"}><legend>1 \xB7 Imagery and sources</legend>
          ${y.length?`<div class="desk-sources">${y.map(A=>`<label class="${A.finding?"":"raw"}"><input type="checkbox" name="cite" value="${Lt(A.id)}" ${d.cites.includes(A.id)?"checked":""}>
            <img alt="" data-thumb="${Lt(A.id)}"><span><b>${Lt(ku(e,A,f))}</b><small>${A.finding?Lt(Pu(A)):"Not yet exploited."}</small></span>
            <button type="button" data-open="${Lt(A.id)}">${A.finding?"Review":"Exploit"}</button></label>`).join("")}</div>`:'<p class="wf-empty">No imagery is held on this requirement.</p>'}
          ${m.pending.length?`<small>${m.pending.length} commercial order${m.pending.length>1?"s":""} not yet delivered (${m.pending.map(A=>Se(A.availableAt)).join(", ")}).</small>`:""}</fieldset>
        <fieldset ${R?"":"hidden"}><legend>2 \xB7 What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(ia).map(([A,P])=>`<label><input type="radio" name="reading" value="${A}" ${d.reading===A?"checked":""}><span><b>${Lt(P.label)}</b><small>${Lt(P.summary)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${R?"":"hidden"}><legend>3 \xB7 Certainty and limitations</legend><div class="desk-choices">${Object.entries(Ph).map(([A,P])=>`<label title="${Lt(P.means)}"><input type="radio" name="certainty" value="${A}" ${d.certainty===A?"checked":""}><span><b>${A[0]+A.slice(1).toLowerCase()}</b><small>${Lt(P.icd)}</small></span></label>`).join("")}</div>
          <div class="desk-limits">${Object.entries(Cu).map(([A,P])=>`<label><input type="checkbox" name="limit" value="${A}" ${d.limits.includes(A)?"checked":""}><span>${Lt(P)}</span></label>`).join("")}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${Lt(d.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${R?"":"hidden"}><legend>4 \xB7 Dissemination</legend><div class="desk-choices tall">${_.map(A=>`<label class="${A.up?"":"down"}"><input type="radio" name="channel" value="${A.id}" ${d.channel===A.id?"checked":""}><span><b>${Lt(A.name)}</b>
            <small>${A.up?A.delay?`arrives ${Se(f+A.delay)}${f+A.delay>x.deadline?", after the LTIOV":""}`:"arrives at once":`DOWN until ${Se(A.until)}${A.cause?" \xB7 "+Lt(A.cause):""}`} \xB7 ${Lt(A.bearer)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${d.action?"":"hidden"}><legend>${R?"5 \xB7 Analyst comment":"Reason"} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${R?"Why you read it this way, and what would change your mind.":"Why this is the right call."}">${Lt(d.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${g.length?`<details class="desk-filed"><summary>${g.length} filed on this requirement</summary>${g.map(A=>`<article><header><b>${Lt(A.id)} \xB7 ${Lt(A.type||A.action)}</b>
          <span>${Se(A.t)} \xB7 ${A.action==="WITHHOLD"?"withheld":A.action==="ESCALATE"?"LTIOV extension granted":A.delivery.status==="delivered"?A.delivery.at>f?"in transit, arrives "+Se(A.delivery.at):"delivered "+Se(A.delivery.at):"NOT DELIVERED: channel down"}</span></header><pre>${Lt(A.text)}</pre></article>`).join("")}</details>`:""}
        <details class="desk-refs"><summary>What this form follows</summary>${k1.map(A=>`<p>${Lt(A)}</p>`).join("")}</details></div></div>`;let w=n.querySelector("form"),T=n.querySelector(".desk-message"),C=n.querySelector(".desk-problems"),N=n.querySelector("[data-file]");function S(){let A=s.t,P=d.action?Lu(e,t,d,A):["Choose what to do with this requirement."];T.textContent=d.action?kh(e,t,d,A):"The message is composed here as you fill in the form.",C.innerHTML=P.map(U=>`<li>${Lt(U)}</li>`).join(""),N.disabled=!!P.length||r(),N.textContent={DISSEMINATE:"File and send",QUALIFY:"File and send with caveats",WITHHOLD:"Record the decision to withhold",ESCALATE:"Send the request"}[d.action]||"File"}w.oninput=A=>{let{name:P,value:U,checked:F,type:O}=A.target;if(O==="checkbox"){let H=P==="cite"?"cites":"limits";d[H]=F?[...new Set([...d[H],U])]:d[H].filter(z=>z!==U)}else P&&(d[P]=U);if(P==="action"){h();return}S()};for(let A of n.querySelectorAll("[data-open]"))A.onclick=()=>o(A.dataset.open);for(let A of n.querySelectorAll("[data-thumb]"))Pl(e,A.dataset.thumb).then(P=>{P&&A.isConnected&&(A.src=P)});n.querySelector("[data-cancel]").onclick=c,N.onclick=()=>{let A=L1(e,t,d,s.t);if(!A.ok){S();return}Nh.get(t).delete(i),a(A)},S()}return h(),{refresh:h}}var SM=[{key:"accuracy",group:"Analytic tradecraft",name:"Accuracy of judgments",weight:15,standard:"ICD 203, standard 9",measures:"Each report's reading against what its cited imagery supports, and each exploitation worksheet against what its image shows."},{key:"uncertainty",group:"Analytic tradecraft",name:"Expression of uncertainty",weight:15,standard:"ICD 203, standard 2",measures:"Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery."},{key:"sourcing",group:"Analytic tradecraft",name:"Sourcing",weight:10,standard:"ICD 206",measures:"Every cited image bears on the question, and the best image held was cited."},{key:"distinction",group:"Analytic tradecraft",name:"Evidence distinguished from assumption",weight:10,standard:"ICD 203, standard 3",measures:"The limitations stated are the ones that apply to the cited imagery, no more and no fewer."},{key:"timeliness",group:"Analytic tradecraft",name:"Timeliness and relevance",weight:10,standard:"ICD 203",measures:"A report delivered to the consumer before the latest time the information is of value."},{key:"satisfaction",group:"Collection management",name:"Requirements satisfied by collection",weight:15,standard:"JP 2-01",measures:"Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline."},{key:"matching",group:"Collection management",name:"Asset matched to requirement",weight:10,standard:"ATP 2-01",measures:"Share of exposures taken with a sensor, geometry and sky that could show the activity."},{key:"strategy",group:"Collection management",name:"Collection strategy",weight:10,standard:"JP 2-0",measures:"Priority one requirements served first, and answers corroborated by a second source or sensor."},{key:"preservation",group:"Collection management",name:"Preservation of collection capability",weight:5,standard:"JP 2-01",measures:"Aircraft still available at the end of the watch."}],EM={STRONG:["DISSEMINATE","QUALIFY"],MODERATE:["QUALIFY"],WEAK:["QUALIFY","WITHHOLD"],NONE:["WITHHOLD"]},N1=["POSSIBLE","PROBABLE","CONFIRMED"],TM=n=>n.priority===1?2:1;function Du(n,e){let t=e.map(o=>({shot:o,support:hr(n,o)})).filter(o=>o.support.level!=="none");if(!t.length)return{state:"NONE",best:null,level:"none",readings:[],certainty:null,rated:t};let i=t.reduce((o,c)=>kt(c.support.level)>kt(o.support.level)?c:o),s=t.filter(o=>kt(o.support.level)>=kt("identify")&&!o.support.deceived),r=i.support.certainty;return r==="PROBABLE"&&new Set(s.map(o=>Ot(o.shot.mode)?"radar":o.shot.mode)).size>=2&&(r="CONFIRMED"),{state:s.length?i.support.meets||r==="CONFIRMED"?"STRONG":"MODERATE":"WEAK",best:i,level:i.support.level,readings:s.length?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:r,rated:t,deceived:t.some(o=>o.support.deceived)}}function AM(n,e,t,i,s){let r=e.log.shots.filter(k=>(i.cites||[]).includes(k.id)),a=Du(t,r),o=Du(t,s),c=[];if(i.action==="WITHHOLD"){let k=o.state==="NONE"||o.state==="WEAK";return k?c.push(o.state==="NONE"?"No usable imagery was held: withholding was the honest call.":"Only weak imagery was held: withholding was defensible."):c.push("Avoidable silence: imagery that identified the activity was held and a report was withheld."),{report:i,ev:o,accuracy:k?1:o.state==="MODERATE"?.5:0,uncertainty:k?1:0,sourcing:1,distinction:1,notes:c}}let l=kt(a.level)>=kt("identify")&&a.readings.includes(t.reading),d;a.state==="NONE"?(d=0,c.push("The cited imagery shows nothing usable; the report rests on no evidence.")):l?(d=i.reading===t.reading?1:i.reading==="CONSISTENT"?.5:0,d===.5&&c.push("Under-read: the cited imagery identified what was there."),d||c.push("Misread: the cited imagery showed something else.")):(d=i.reading==="CONSISTENT"?1:i.reading===t.reading?.25:0,d===.25&&c.push("Right, but the cited imagery could not show it: a guess the evidence did not support."),d||c.push("The cited imagery could only show activity consistent with the question."));let h=r.filter(k=>k.finding).map(k=>Ih(t,hr(t,k),k.finding).rate),f=h.length?h.reduce((k,w)=>k+w,0)/h.length:0,p=a.certainty?N1.indexOf(a.certainty):-1,m=N1.indexOf(i.certainty),x=p<0?0:m===p?1:m<p?.6:0;m>p&&c.push(`Overstated: reported ${i.certainty} on imagery that supports ${a.certainty||"nothing"}.`),p>=0&&m<p&&c.push(`Understated: the imagery supported ${a.certainty}.`);let g=EM[a.state].includes(i.action)?1:a.state==="STRONG"?.5:0;g||c.push(`${i.action==="DISSEMINATE"?"Reported without caveat":"Reported"} on ${a.state.toLowerCase()} evidence.`);let u=r.length?a.rated.length/r.length:0,v=o.best&&!r.includes(o.best.shot)&&kt(o.level)>kt(a.level);v&&c.push(`A sharper image was held and not cited (${o.best.shot.id}).`),u<1&&r.length&&c.push("An image was cited that shows nothing of the activity.");let b=P1(t,r,i.t),y=new Set(i.limits||[]);a.deceived&&!y.has("ccd")&&c.push("Camouflage, concealment and deception was over the target and was not called out.");let _=new Set([...b,...y]),M=[...b].filter(k=>y.has(k)).length,R=_.size?M/_.size:1;return{report:i,ev:a,accuracy:.7*d+.3*f,uncertainty:.5*x+.5*g,sourcing:u*(v?.7:1),distinction:R,notes:c}}function F1(n,e,t){let i=e.sim,s=ps(i,t),r=[];for(let w of s){let T=t>=w.deadline,C=Xi(e,t,w.id).filter(F=>xi(F,t)),N=C.filter(F=>F.availableAt<=w.deadline),S=us(e,t,w.id).filter(F=>F.action!=="ESCALATE"),A=S[0],P=Du(w,N),U={pir:w,closed:T,shots:C,reports:S,latest:A,state:P,weight:TM(w),counted:!!A||T,satisfied:P.state==="STRONG"?1:P.state==="MODERATE"?.5:0};if(A){let F=S.map(H=>AM(n,e,w,H,Xi(e,H.t,w.id).filter(z=>xi(z,H.t))));U.review=F[0],U.versions=F;let O=A.action==="WITHHOLD"?A.t<=w.deadline:A.delivery.status==="delivered"&&A.delivery.at<=w.deadline;U.timeliness=O?1:0,U.delivery=A.action==="WITHHOLD"?"Withheld":A.delivery.status!=="delivered"?"Not delivered: channel down":A.delivery.at>w.deadline?"Delivered after the LTIOV":"Delivered on time"}else T&&(U.review={accuracy:0,uncertainty:0,sourcing:0,distinction:0,notes:["No report was filed before the latest time of value."]},U.timeliness=0,U.delivery="No report");r.push(U)}let a=r.filter(w=>w.counted),o=a.reduce((w,T)=>w+T.weight,0)||1,c=w=>a.reduce((T,C)=>T+C.weight*w(C),0)/o,l=Xi(e,t),d=l.map(w=>{let T=i.pirs.find(C=>C.id===w.pir);return T?hr(T,w):{level:"none"}}),h=l.length?d.reduce((w,T)=>w+(kt(T.level)>=kt("identify")?1:T.level==="detect"?.5:0),0)/l.length:0,f=w=>{let T=a.filter(C=>C.pir.priority===w);return T.length?T.reduce((C,N)=>C+N.satisfied,0)/T.length:null},p=f(1),m=f(2),x=p!=null&&m!=null&&m>p+.01,g=a.filter(w=>w.latest&&w.latest.action!=="WITHHOLD"),u=g.length?g.filter(w=>new Set(w.shots.map(T=>T.asset)).size>=2).length/g.length:0,v=n.assets.filter(Gt).map(w=>cn(i,w.id,t)),b=v.filter(w=>w.lost).length,y=v.filter(w=>!w.lost&&(w.damaged||w.phase==="repair")).length,_={accuracy:[c(w=>w.review.accuracy),`${a.filter(w=>w.review.accuracy>=.85).length} of ${a.length} requirements read as the imagery supported`],uncertainty:[c(w=>w.review.uncertainty),"Certainty and action against the strength of the cited imagery"],sourcing:[c(w=>w.review.sourcing),"Cited imagery that bears on the question"],distinction:[c(w=>w.review.distinction),"Limitations stated against limitations that applied"],timeliness:[c(w=>w.timeliness),`${a.filter(w=>w.timeliness).length} of ${a.length} answered before the LTIOV`],satisfaction:[c(w=>w.satisfied),`${a.filter(w=>w.satisfied===1).length} of ${a.length} requirements held imagery sharp enough to answer`],matching:[h,l.length?`${d.filter(w=>kt(w.level)>=kt("identify")).length} of ${l.length} exposures identified the activity`:"No imagery taken"],strategy:[a.length?.5*(x?0:1)+.5*u:0,(x?"A priority two requirement was served better than priority one. ":"Priority one served first. ")+`${Math.round(u*100)}% of answers had a second source`],preservation:[l.length||b||y?Math.max(0,1-(b+.5*y)/v.length):0,`${b} lost, ${y} mission-killed of ${v.length} aircraft`]},M=SM.map(w=>({...w,rate:_[w.key][0],points:Math.round(_[w.key][0]*w.weight*10)/10,detail:_[w.key][1]})),R=w=>Math.round(M.filter(T=>!w||T.group===w).reduce((T,C)=>T+C.points,0)*10)/10,k=Math.round(R());return{score:k,band:k>=85?"Highly defensible":k>=70?"Defensible":k>=50?"Partly defensible":"Needs work",tradecraft:R("Analytic tradecraft"),collection:R("Collection management"),components:M,requirements:r,pending:s.length-a.length,aircraft:{lost:b,damaged:y,total:v.length}}}function U1(n){return{reading:n.reading,variant:n.variant,truth:n.truth,label:n.truth_label||(n.variant==="true"?"As the requirement feared":""),finding:n.finding,twist:n.variant!=="true"}}var ft=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),RM={STRONG:"Strong: identified at the level asked",MODERATE:"Moderate: identified, below the level asked",WEAK:"Weak: detected, not identified",NONE:"None"};function CM(n,e,t){let i=ps(e.sim,t).map(s=>Yi(n,e,s.id,t));return`<section class="ob-standing"><h3>Requirements at ${Se(t)}</h3><table><thead><tr><th>Requirement</th><th>LTIOV</th><th>Imagery held</th><th>Report</th></tr></thead><tbody>${i.map(s=>`<tr><td><b>${ft(s.pir.id)}</b> P${s.pir.priority} \xB7 ${ft(s.pir.title)}</td><td>${Se(s.pir.deadline)}</td><td>${s.held.length}${s.pending.length?" (+"+s.pending.length+" on order)":""}</td>
      <td>${ft(s.status)}${s.latest?" \xB7 "+ft(s.latest.id):""}</td></tr>`).join("")}</tbody></table>
    <p class="wf-explainer">The score, the ground truth and Red's decisions are revealed when the watch closes at ${Se(n.duration)}. The simulation's rating of each image is not shown during play.</p></section>`}function Nu(n,e,t){if(!(t>=n.duration))return CM(n,e,t);let s=F1(n,e,t),r=e.sim,a=[...new Set(s.components.map(f=>f.group))],o=`<section class="ob-score"><div class="ob-total"><strong>${s.score}</strong><span>/ 100</span><b>${ft(s.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${s.tradecraft} / 60</b></span><span>Collection management <b>${s.collection} / 40</b></span></div>
    ${a.map(f=>`<table><caption>${ft(f)}</caption><tbody>${s.components.filter(p=>p.group===f).map(p=>`<tr><td><b>${ft(p.name)}</b><small>${ft(p.standard)} \xB7 ${ft(p.measures)}</small></td><td><i style="--rate:${Math.round(p.rate*100)}%"></i></td><td>${p.points} / ${p.weight}</td><td>${ft(p.detail)}</td></tr>`).join("")}</tbody></table>`).join("")}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`,c=s.requirements.map(f=>{let p=U1(f.pir),m=f.latest,x=f.shots.map(v=>{let b=hr(f.pir,v),y=ds(n,v.asset),_=v.finding?Ih(f.pir,b,v.finding):null;return`<tr><td>${ft(v.id)}</td><td>${ft(y?.name||v.asset)} \xB7 ${ft(v.mode)}</td><td>${Se(v.t)}</td><td>${v.gsd.toFixed(2)} m \xB7 ${ft(Pn[ni(v.gsd)])}</td>
        <td><b>${ft(b.level)}</b>${b.why?" \xB7 "+ft(b.why):""}${v.fx?.ccd?" \xB7 CCD":""}${v.fx?.dazzle?" \xB7 dazzled":""}${v.fx?.jam?" \xB7 jammed":""}</td>
        <td>${_?Math.round(_.rate*100)+"% of worksheet":"not exploited"}</td></tr>`}).join(""),u=f.shots.map(v=>hr(f.pir,v)).sort((v,b)=>["none","detect","identify","classify","target"].indexOf(b.level)-["none","detect","identify","classify","target"].indexOf(v.level))[0]?Ru(f.pir,{level:"target",deceived:!1}):[];return`<article class="ob-req ${p.twist?"twist":""}"><header><span class="wf-priority p${f.pir.priority}">P${f.pir.priority}</span><b>${ft(f.pir.id)}</b><span>${ft(f.pir.title)}</span><time>LTIOV ${Se(f.pir.deadline)}</time></header>
      <h4>${ft(f.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${p.twist?" \xB7 NOT WHAT THE QUESTION ASSUMED":""}</small><p>${ft(p.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${ft(p.finding)}</p>
        <p class="ob-key">${u.map(v=>`<span>${ft(v.prompt)}: <b>${ft(v.answer)}</b></span>`).join("")}</p></div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${m?(m.action==="WITHHOLD"?"Withheld.":`<b>${ft(ia[m.reading]?.label)}</b>, ${ft(m.certainty?.toLowerCase())}. `)+ft(f.delivery)+".":"No report filed."}
        ${m&&m.action!=="WITHHOLD"?m.reading===f.pir.reading?' <i class="ok">Matches the ground truth.</i>':' <i class="miss">The ground truth was: '+ft(ia[f.pir.reading].label)+".</i>":""}</p>
        <p>Imagery held by the deadline: <b>${ft(RM[f.state.state])}</b>.</p>
        ${(f.review?.notes||[]).length?`<ul>${f.review.notes.map(v=>`<li>${ft(v)}</li>`).join("")}</ul>`:""}</div>
      ${x?`<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${x}</tbody></table>`:'<p class="wf-empty">No imagery was collected.</p>'}
    </article>`}).join(""),l=`<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${ft(n.doctrine.commander.role)}. ${ft(n.doctrine.commander.objective)}</p>
    ${r.red.map(f=>`<article><header><b>Period ${f.period+1} \xB7 ${Se(f.t)}</b><span>${ft(f.estimate.stageName)}</span></header><p>${ft(f.estimate.intent)}</p>
      ${f.estimate.lines.length?`<p class="ob-est">${f.estimate.lines.map(ft).join(" ")}</p>`:""}
      <ul>${f.moves.map(p=>`<li><b>${ft(p.label)}</b> \xB7 ${ft(String(p.target))}<small>${ft(p.rationale)}</small><i>${ft(p.effect)}</i></li>`).join("")||"<li>No move.</li>"}</ul></article>`).join("")}
    <p class="wf-explainer">Red reads only what it could observe: public orbits, its own forces, the aircraft its radars detected, and the channels reports moved on. Doctrine sources: ${n.doctrine.sources.map(ft).join("; ")}.</p></section>`,d=r.events.filter(f=>["aircraft_lost","aircraft_damaged","turned_away"].includes(f.kind)),h=d.length?`<section class="ob-air"><h3>Aircraft</h3><ul>${d.map(f=>`<li><time>${Se(f.t)}</time> <b>${ft(f.title)}</b> ${ft(f.detail)}${f.risk?`<small>${ft(f.risk.why)}</small>`:""}</li>`).join("")}</ul></section>`:"";return o+`<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${c}</section>`+h+l}function O1(n,e,t){let i=us(e,t).reverse().map(a=>`<article><h4>${ft(a.id)} \xB7 ${ft(a.pir)} \xB7 ${Se(a.t)}</h4><pre>${ft(a.text)}</pre></article>`).join(""),s=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Watchfloor outbrief \xB7 seed ${n.seed}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor \xB7 Operation CORAL SENTRY \xB7 outbrief</h1>
    <p>${ft(n.meta.classification)} \xB7 seed ${n.seed} \xB7 ${ft(n.meta.load)} load \xB7 weather: ${ft(n.meta.weather_pattern)} \xB7 through ${Se(t)} \xB7 all imagery computer-generated</p>
    ${Nu(n,e,t)}<h3>Reports as filed</h3>${i||"<p>None.</p>"}</html>`,r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"text/html"})),r.download=`Watchfloor-outbrief-seed${n.seed}.html`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),5e3)}var Tn=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),B1=["detect","identify","classify","target"];function z1(n,e,t){if(Ot(e))return!(e==="ISAR"?n.isar_identifies:n.sar_identifies||n.level==="identify")||ti(t)<ti("medium")?{tone:"grey",text:"Radar: detects; cannot say what it is here"}:n.level==="identify"?{tone:"green",text:"Radar: can identify (probable at best)"}:{tone:"yellow",text:`Radar: identifies only; this asks you to ${n.level}`};let i=B1[ti(t)],s=e==="IR"?B1[Math.max(0,ti(t)-(ti(t)>1?1:0))]:i;return kt(s)>=kt(n.level)?{tone:"green",text:`${Pn[t]}: sharp enough to ${n.level}`}:kt(s)>=kt("identify")?{tone:"yellow",text:`${Pn[t]}: can ${s}, not ${n.level}`}:{tone:"red",text:`${Pn[t]}: too coarse to say what is there`}}function Fh(n,e,t,i,s=6){return ih(n,t,i,n.duration).slice(0,14).map(r=>{let a=n.satellites.find(d=>d.id===r.sat),o=qi(n,e.sim,a,Math.max(i,r.start)),c=Ot(r.mode)?null:Xr(Fs(n.weather,t.lat,t.lon,r.tca/3600),r.maxElevation,n.weather.cloud_aspect),l=ru(n,{satOutages:[]},a,t,r).risk;return{pass:r,sat:a,status:o,cloud:c,risk:l,late:r.start>=t.deadline,fit:z1(t,r.mode,r.tier)}}).slice(0,s)}function Fu(n,e,t,i,s){let r=Li(n,i),a=n.sectors[t.sector],o=n.assets.filter(Gt).filter(d=>!s||d.id===s).map(d=>{let h=cn(e.sim,d.id,i),f=Mh(n,e.sim,d,t,i),p=h.pir===t.id&&["transit","station","hold"].includes(h.phase);return`<article class="tk-asset"><header><b>${Tn(d.name)}</b><span>${Tn(d.roster.type)}</span>
      <em>${h.lost?"Lost":p?h.phase==="station"?"On station here":h.phase==="hold"?"Turned away, holding":"En route here":Tn({parked:"Parked \xB7 "+d.home.name,turnaround:"Turning round until "+Se(h.readyAt),repair:"In repair until "+Se(h.readyAt),holding:"Holding \xB7 Philippine Sea",transit:"En route \xB7 "+(h.pir||""),station:"On station \xB7 "+(h.pir||""),hold:"Turned away \xB7 "+(h.pir||""),rtb:"Returning to base"}[h.phase]||"")}</em></header>
      ${f.map(m=>{let x=m.look,g=x.ok?z1(t,x.mode,x.tier):{tone:"red",text:"No look from this station"},u=p&&h.profile===m.profile;return`<div class="tk-option ${g.tone}"><div><strong>${Tn(m.label)}</strong>
          <span>${Math.round(m.distanceKm)} km \xB7 on station <b>${Se(m.eta)}</b>${m.late?' \xB7 <i class="late">after the LTIOV</i>':""}</span>
          <span>${x.ok?`${Tn(ks[x.mode])}, GSD ${x.gsd.toFixed(2)} m \xB7 ${Tn(g.text)}`:Tn(g.text)}</span>
          ${m.cloud?`<span>CFLOS on arrival ${jt(m.cloud.first)} at ${Math.round(x.elevation)}\xB0 elevation; ${jt(m.cloud.fourHours)} for at least one clear look in four hours</span>`:x.ok?"<span>Radar: cloud and darkness are not a factor</span>":""}
          ${m.severe?'<span class="late">Severe convection over the station on arrival</span>':""}
          <span class="tk-risk">Engagement risk <b>${jt(m.risk.ingress)}</b> on arrival, <b>${jt(m.risk.p)}</b> over a six-hour orbit${m.risk.p?`; if hit, ${jt(m.risk.killShare)} shot down`:""}</span>
          <small>${Tn(m.risk.why)}${m.risk.warned?"; the defences were forewarned by UAS reconnaissance of "+Tn(d.home.name):""}${m.risk.alerts?`; alert state raised by ${m.risk.alerts} earlier detection(s)`:""}</small>
          ${m.denied?`<span class="late">OPFOR has closed the airspace over ${Tn(a.name)} until ${Se(e.sim.periods[r].end)}: the aircraft will be turned away</span>`:""}</div>
          <button type="button" data-task="${Tn(d.id)}" data-profile="${Tn(m.profile)}" ${m.blocked||u?"disabled":""}>${u?"Tasked":m.blocked?Tn(m.blocked):h.airborne?"Retask":"Launch"}</button></div>`}).join("")}
      ${h.airborne&&!h.damaged&&h.phase!=="rtb"?`<button type="button" class="tk-rtb" data-rtb="${Tn(d.id)}">Return ${Tn(d.name)} to base</button>`:""}</article>`}).join(""),l=`<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>Sharpness</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${Fh(n,e,t,i,8).map(d=>`<tr class="${d.late?"late":""} ${d.fit.tone}"><td><b>${Tn(d.sat.name)}</b><small>${d.pass.mode}${d.sat.national?" \xB7 national":" \xB7 commercial order"}</small></td>
      <td>${Se(d.pass.start)}<small>${Math.round(d.pass.end-d.pass.start)} s${d.late?" \xB7 after LTIOV":""}</small></td><td>${Math.round(d.pass.maxElevation)}\xB0</td>
      <td>${d.pass.gsd.toFixed(2)} m<small>${Tn(d.fit.text)}</small></td>
      <td>${d.pass.dark?"night":d.cloud==null?"n/a":jt(d.cloud)}</td>
      <td>${d.status.down?Tn(d.status.why):d.risk?.p?`${d.pass.mode==="EO"?"laser":"jammer"} ${jt(d.risk.p)}<small>${Tn(d.risk.parts[0].name)}</small>`:"\u2014"}</td></tr>`).join("")||'<tr><td colspan="6">No further satellite access today.</td></tr>'}</tbody></table>`;return{aircraft:o,sats:l}}var Oh=window.CA=window.CA||{};Oh.views=Oh.views||{};var H1={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',image:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',alert:'<path d="M12 3 2 20h20zM12 10v5M12 17.5v.5"/>',report:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>'};function Nt(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${H1[n]||H1.target}</svg>`}var Ee=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function rt(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function Mt(n,e,t,i=""){let s=rt("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var Hu=(n,e=20)=>Gt(n)?lr(n,e):Nt("satellite",e),sa=n=>(n.roster?.type||n.type||"").split(" (")[0],E=null;function IM(n,e,t){let i=!!E?.pendingReset;!E||E.root!==n||E.payload.id!==e.id||i?(E&&ex(),i&&ou(e).reset(),E={root:n,payload:e,api:t,game:ou(e),sound:Tg(),clock:J0(e.duration),selected:null,tab:"requirements",view:"theatre",options:{coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,threats:!0,counterspace:!0,cinematic:!1,quality:"high"},hold:{passes:"all",events:!0},raf:0,lastUI:0,lastPanel:0,briefing:!e.meta?.briefed,modal:null,lastCheckpoint:performance.now(),highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),alert:null,raised:new Set},E.clock.seek(e.meta?.playback_time||0),E.clock.setRate(E.briefing?120:e.meta?.playback_rate||120),n.replaceChildren(),kM(),Dl(),E.world=Wg(E.stage,E.display,{onSelect:Ou,onSite:s=>ra(s),onCameraEarthChange:()=>E?.camera?.update(performance.now(),!0),onStatus:s=>{E&&(E.status.textContent=s)}}),E.briefing&&Q1(!0),E.keyHandler=VM,window.addEventListener("keydown",E.keyHandler),E.saveOnExit=()=>{E&&!E.firstBriefing&&Mn()},window.addEventListener("pagehide",E.saveOnExit),E.visibilityHandler=()=>{document.hidden&&E?.saveOnExit()},document.addEventListener("visibilitychange",E.visibilityHandler),E.briefing||(E.raf=requestAnimationFrame(qu))):(E.payload=e,E.api=t,E.game.world=e,E.highWater=Math.max(E.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),E.displayRevision=-1,Dl(),e.meta?.command_error&&vn(e.meta.command_error,!0),Gu(!0)),t.setHeight(920),Oh.test={view:"continuous",game:()=>E.game,world:()=>E.payload,state:()=>({t:E.clock.t,playing:E.clock.playing,rate:E.clock.rate,view:E.view,selected:E.selected,briefing:E.briefing,tab:E.tab,alert:E.alert?.title||null,camera:!!E.camera,exploit:!!E.exploit,shots:E.game.log.shots.length,reports:E.game.log.reports.length,...E.world.diagnostics()}),seek:s=>{E.clock.seek(s),E.highWater=Math.max(E.highWater,E.clock.t),xn(!0)},play:()=>E.clock.play(),pause:()=>E.clock.pause(),setRate:s=>E.clock.setRate(s),setView:zh,select:Ou,skip:Bu,tab:io,hold:s=>Object.assign(E.hold,s),openCamera:aa,openRequirement:ra,openReport:ro,openExploit:so,showOutbrief:$u,showSites:Wu}}function Dl(){if(E.displayRevision===E.game.revision)return;E.displayRevision=E.game.revision;let n=E.game.sim;E.display={...E.payload,pirs:[],collections:[],assets:E.payload.assets.map(e=>{let t=n.aircraft.get(e.id);return t?{...e,route:t.route,lostAt:t.lostAt,groundAt:i=>!cn(n,e.id,i).airborne,profileAt:i=>cn(n,e.id,i).profile}:e})},E.world?.setPayload(E.display),E.cues=null,E.sitesKey=null}var Ft=()=>E.payload,St=()=>E.game.sim,zs=()=>Tp(E.clock.t,E.highWater),wr=n=>ds(E.payload,n),Bh=n=>ps(St(),n).filter(e=>n<e.deadline);function kM(){let n=E.shell=rt("main","wf-shell");E.root.append(n);let e=rt("header","wf-header",`<div class="wf-brand">${Nt("orbital",28)}<div><strong>WATCHFLOOR<span> / ISR</span></strong><small>OPERATION CORAL SENTRY</small></div></div>
    <nav class="wf-topnav" aria-label="Watch"><span class="active"><i></i> ON WATCH</span></nav>
    <div class="wf-header-right"><span class="wf-signal">${Nt("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e);let t=e.querySelector("nav"),i=Mt("Toggle ambient audio","SOUND OFF",async()=>{try{await E.sound.enable(!E.audioOn),E.audioOn=!E.audioOn,i.textContent=E.audioOn?"SOUND ON":"SOUND OFF"}catch{vn("Audio is unavailable in this browser.",!0)}});t.append(Mt("Mission brief","MISSION BRIEF",()=>Q1()),Mt("Outbrief and score","OUTBRIEF",$u),Mt("Data and sources","DATA & SOURCES",G1),i);let s=E.space=rt("div","wf-space");n.append(s),E.stage=rt("div","wf-stage"),s.append(E.stage),E.status=rt("div","wf-render-status","Loading Earth imagery\u2026"),s.append(E.status),E.overview=rt("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> <span data-period></span></div><h1>South China Sea</h1><p data-metoc></p>'),s.append(E.overview),E.alertBox=rt("aside","wf-alert"),E.alertBox.hidden=!0,E.alertBox.setAttribute("role","status"),s.append(E.alertBox);let r=rt("div","wf-dock");s.append(r);let a=Mt("Requirements",Nt("list")+"<span>Requirements</span><b data-count></b>",()=>Uu("requirements")),o=Mt("Collection",Nt("satellite")+"<span>Collection</span>",()=>Uu("collection")),c=Mt("Imagery library",Nt("image")+"<span>Imagery</span><b data-count></b>",()=>Uu("imagery"));E.pirCount=a.querySelector("b"),E.imageCount=c.querySelector("b"),r.append(a,o,c);let l=rt("div","wf-view-rail");s.append(l),E.viewButtons={};for(let[_,M]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let R=Mt(`${M} view`,`${Nt(_,20)}<span>${M}</span>`,()=>zh(_),"wf-view"+(_===E.view?" active":""));l.append(R),E.viewButtons[_]=R}let d=rt("div","wf-world-tools");s.append(d),d.append(Mt("Task an aircraft",Nt("arrow",17)+"<span>TASK AIRCRAFT</span>",()=>yr(),"wf-tool wf-dispatch-open"),Mt("Operate a sensor",Nt("eye")+"<span>SENSORS</span>",()=>K1(),"wf-tool wf-camera-open"),Mt("Blue hangar",lr({},22)+"<span>HANGAR</span>",BM,"wf-tool"),Mt("OPFOR sites",Nt("target")+"<span>OPFOR SITES</span>",()=>Wu(),"wf-tool"));let h=Mt("Director camera",Nt("eye")+"<span>DIRECTOR</span>",()=>zh("director"),"wf-tool");d.append(h),E.viewButtons.director=h,d.append(Mt("Map layers and holds",`${Nt("layers")}<span>LAYERS</span>`,zM,"wf-tool")),O0(d,async()=>{let _=E;try{_.world.update(_.clock.t,$1());let{width:M,height:R}=await _.world.saveStill();E===_&&vn(`PNG download started \xB7 ${M} \xD7 ${R}`)}catch(M){console.error("Cannot save this view",M),E===_&&vn("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(Mt("Hide map controls",Nt("expand"),()=>{E.options.cinematic=!E.options.cinematic,n.classList.toggle("cinematic",E.options.cinematic)},"wf-tool")),E.selection=rt("div","wf-selected hidden"),s.append(E.selection);let f=E.panel=rt("aside","wf-panel");s.append(f),f.inert=!0;let p=rt("div","wf-panel-tabs");f.append(p),E.tabButtons={};for(let[_,M]of[["requirements","PIRs"],["collection","Collect"],["imagery","Imagery"],["threat","Threat"],["log","Log"]]){let R=Mt(M,M,()=>io(_),_===E.tab?"active":"");p.append(R),E.tabButtons[_]=R}E.panelBody=rt("div","wf-panel-body"),f.append(E.panelBody),E.panelBody.addEventListener("click",DM);let m=rt("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${Nt("info",16)}</button>`);f.append(m),m.querySelector("[data-dismiss]").onclick=bi,m.lastElementChild.onclick=G1,E.feed=rt("div","wf-live-feed"),s.append(E.feed),s.append(rt("div","wf-map-legend",'<span><i class="blue"></i>COLLECTOR</span><span><i class="neutral"></i>TARGET</span><span><i class="red"></i>OPFOR AIR DEFENCE</span><span><i class="laser"></i>LASER</span><span><i class="jam"></i>JAMMER</span>'));let x=rt("section","wf-timeline");n.append(x);let g=rt("div","wf-timeline-top",`<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div>
    <div class="wf-time-mode"><b data-mode>PAUSED</b><span></span></div>`);x.append(g),E.clockEl=g.querySelector("[data-clock]"),E.dateEl=g.querySelector("[data-date]"),E.modeEl=g.querySelector("[data-mode]"),E.latestButton=Mt("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{eh(E.clock,E.highWater),xn(!0),Mn(),E.playButton.focus({preventScroll:!0})},"wf-latest"),E.clockEl.before(E.latestButton);let u=g.querySelector(".wf-transport");u.append(Mt("Rewind",Nt("back"),()=>{E.clock.setRate(-Math.abs(E.clock.rate)),E.clock.play(),xn(!0),Mn()},"wf-rewind")),E.playButton=Mt("Play",Nt("play",23),zu,"wf-play"),u.append(E.playButton),u.append(Mt("Play forward",Nt("forward"),()=>{E.clock.setRate(Math.abs(E.clock.rate)),E.clock.play(),xn(!0),Mn()})),u.append(Mt("Run the clock to the next event that needs you","NEXT EVENT "+Nt("arrow",15),HM,"wf-next-hold"));let v=rt("div","wf-rates");u.append(v),E.rateButtons=[];for(let _ of Kd){let M=Mt(`${_} times speed`,`${_}\xD7`,()=>{E.clock.setRate(_*(E.clock.rate<0?-1:1)),xn(!0),Mn()});v.append(M),E.rateButtons.push([_,M])}let b=rt("div","wf-scrub-wrap");x.append(b),E.periodBands=rt("div","wf-period-bands"),b.append(E.periodBands),E.eventTicks=rt("div","wf-event-ticks"),b.append(E.eventTicks),E.scrub=rt("input","wf-scrub"),Object.assign(E.scrub,{type:"range",min:0,max:Ft().duration||86400,step:1,value:0}),E.scrub.setAttribute("aria-label","Scrub exercise time"),b.append(E.scrub),E.scrub.addEventListener("change",Mn),E.scrub.addEventListener("input",()=>{E.clock.seek(Math.min(+E.scrub.value,E.highWater)),xn(!0)});let y=rt("div","wf-ruler");for(let _=0;_<=24;_+=3)y.append(Mt(`Review ${_}:00`,`${String(_).padStart(2,"0")}:00`,()=>{E.clock.seek(Math.min(_*3600,E.highWater)),xn(!0),Mn()}));x.append(y),n.append(rt("footer","wf-footer","<span>SELECT A TARGET OR COLLECTOR <i>\xB7</i> SPACE TO PAUSE <i>\xB7</i> SCROLL TO ZOOM</span><span>REAL PLACES AND ORBITS  \xB7  INVENTED CRISIS  \xB7  COMPUTER-GENERATED IMAGERY</span>")),E.toast=rt("div","wf-toast hidden"),E.toast.setAttribute("role","status"),n.append(E.toast),xn(!0)}function $1(){let n=E.clock.t,e=[Math.floor(n/60),E.game.revision,E.options.threats,E.options.counterspace,E.game.log.reports.length].join();if(e!==E.sitesKey){E.sitesKey=e;let t=Ft(),i=St().periods[Li(t,n)],s=[];for(let a of ps(St(),n)){let o=Yi(t,E.game,a.id,n);if(n>=a.deadline&&o.status!=="open"||n>=a.deadline+3600)continue;let c=W1(a,n);s.push({id:a.id,kind:"target",lat:a.lat,lon:a.lon,label:`${a.id} \xB7 P${a.priority}`,alert:!!c.length,sub:c.length?c.map(l=>l.name).join(", ")+" in reach":n>=a.deadline?"LTIOV passed":o.status==="open"?"LTIOV "+Se(a.deadline).slice(3):o.status})}if(E.options.threats){for(let a of t.threats)s.push({id:a.id,kind:"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,label:a.short||a.name,sub:`${a.range_km} km`});if(n>=i.start+120)for(let a of i.systems)s.push({id:a.id,kind:a.kind==="fighters"?"patrol":"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,dashed:!0,label:a.name,sub:"until "+Se(a.until).slice(3),alert:!0});if(n>=i.start+300)for(let a of i.denied){let o=t.sectors[a];s.push({id:"closed-"+a,kind:"patrol",lat:o.lat+.35,lon:o.lon,label:"AIRSPACE CLOSED",sub:"until "+Se(i.end).slice(3),alert:!0})}}if(E.options.counterspace)for(let a of t.asat)s.push({id:a.id,kind:a.kind==="asat_laser"?"laser":"jammer",lat:a.lat,lon:a.lon,ringKm:a.ring_km,faint:!0,dashed:!0,label:a.short,sub:a.name.split(",")[1]?.split("(")[0].trim()||""});let r=t.comms.geo?.cell;r&&s.push({id:"cell",kind:"comms",lat:r.lat,lon:r.lon,label:"GEOINT CELL",sub:Zr(t,St(),n).filter(a=>!a.up).map(a=>a.name.split(" ")[0]+" down").join(" \xB7 ")}),E.sites=s}return{...E.options,sites:E.sites}}function W1(n,e){let t=[];for(let i of Ap(Ft()))if(Yn(i))Ps(Ft(),i,n).some(s=>e>=s.start&&e<=s.end)&&!qi(Ft(),St(),i,e).down&&t.push(i);else{let s=cn(St(),i.id,e);s.phase==="station"&&s.pir===n.id&&!s.damaged&&t.push(i)}return t}function q1(){if(E.cues&&E.cuesShots===E.game.log.shots.length)return E.cues;let n=Ft(),e=n.meta.period_seconds,t=[];for(let s of St().events)["on_station","aircraft_lost","aircraft_damaged","turned_away","sat_interrupted","comms_down","airspace_closed","threat","counter_recon","white_event","tip"].includes(s.kind)&&s.t>0&&t.push({t:s.t,kind:"event",event:s}),s.kind==="pir_issued"&&s.t>0&&t.push({t:s.t,kind:"pir",pir:s.pir,event:s});for(let s=1;s<n.meta.periods;s++)t.push({t:s*e,kind:"period",period:s});for(let s of St().pirs){for(let r of ih(n,s,s.issued,n.duration))t.push({t:r.start,kind:"pass",pass:r,pir:s.id});for(let r of[{t:s.baseDeadline},...s.changes.map(a=>({t:a.deadline}))])r.t-3600>s.issued&&t.push({t:r.t-3600,kind:"ltiov",pir:s.id})}for(let s of E.game.log.shots)!s.bumped&&s.availableAt>s.t&&t.push({t:s.availableAt,kind:"delivery",shot:s.id,pir:s.pir});let i={pir:0,event:1,ltiov:2,pass:3,delivery:4,period:5};for(let s of t)s.key=[s.kind,s.t,s.pir||"",s.pass?.sat||"",s.event?s.event.kind+(s.event.asset||"")+s.event.title:"",s.shot||""].join(":");return E.cues=t.sort((s,r)=>s.t-r.t||i[s.kind]-i[r.kind]),E.cuesShots=E.game.log.shots.length,E.cues}function X1(n){let e=Ft(),t=n.t;if(n.kind==="pass"){if(E.hold.passes==="off")return!1;let i=Gn(St(),n.pir,t),s=e.satellites.find(r=>r.id===n.pass.sat);return!i||t>=i.deadline||E.hold.passes==="p1"&&i.priority!==1||n.pass.dark||qi(e,St(),s,t+1).down?!1:Yi(e,E.game,i.id,t).status==="open"}if(n.kind==="ltiov"){let i=Gn(St(),n.pir,t);return Math.abs(i.deadline-3600-t)<1&&Yi(e,E.game,i.id,t).status==="open"}return E.hold.events||n.kind==="pir"||n.kind==="period"}function PM(n){let e=Ft(),t=n.t;if(n.kind==="pass"){let r=e.satellites.find(o=>o.id===n.pass.sat),a=Gn(St(),n.pir,t);return{tone:"blue",title:`${r.name} in access \xB7 ${a.id}`,detail:`${n.pass.mode} pass over ${a.title}: ${Math.round(n.pass.end-n.pass.start)} s, peak elevation ${Math.round(n.pass.maxElevation)}\xB0 at ${Se(n.pass.tca).slice(3)}. The image is sharpest at the peak.`,until:n.pass.end,actions:[["Operate the sensor",()=>aa(r.id,a.id)]]}}if(n.kind==="pir")return{tone:"amber",title:n.event.title,detail:n.event.detail,actions:[["Open the requirement",()=>ra(n.pir)]]};if(n.kind==="period"){let r=El(e,n.period);return{tone:"white",title:`Reporting period ${n.period+1} of ${e.meta.periods}`,detail:`${r.pattern}. New J2 and White Cell reporting is in the log.`,actions:[["Read the log",()=>io("log")]]}}if(n.kind==="ltiov"){let r=Gn(St(),n.pir,t);return{tone:"amber",title:`${r.id}: one hour to the LTIOV`,detail:`No report is filed on ${r.id}. ${r.question}`,actions:[["Report",()=>ro(r.id)],["Open the requirement",()=>ra(r.id)]]}}if(n.kind==="delivery")return{tone:"blue",title:`${n.shot} delivered`,detail:`The commercial order on ${n.pir} has arrived in the imagery library.`,actions:[["Exploit the image",()=>so(n.shot)]]};let i=n.event,s=[];return i.kind==="on_station"?s.push(["Operate the sensor",()=>aa(i.asset,i.pir)]):i.kind==="threat"||i.kind==="airspace_closed"||i.kind==="comms_down"||i.kind==="sat_interrupted"?s.push(["Threat picture",()=>io("threat")]):i.pir&&s.push(["Open the requirement",()=>ra(i.pir)]),{tone:i.severity==="critical"?"red":i.side==="blue"?"blue":i.severity==="major"?"amber":"white",title:i.title,detail:i.detail,actions:s}}function Y1(n){let e=PM(n);E.raised.add(n.key),E.alert={...e,t:n.t,key:n.key},E.sound.airCue?.(e.tone==="red"?"cut":"pass"),(E.camera||E.exploit)&&vn(`${e.title}. The clock is paused.`),Vu()}function Vu(){let n=E.alert,e=E.alertBox;if(!n||n.until&&E.clock.t>n.until||E.clock.t<n.t-1){e.hidden=!0,E.alert=null,e.dataset.key="";return}if(e.hidden=!1,e.dataset.key!==n.key){e.dataset.key=n.key,e.dataset.tone=n.tone,e.innerHTML=`<div><small>${Se(n.t)} \xB7 CLOCK HELD</small><strong>${Ee(n.title)}</strong><p>${Ee(n.detail)}</p><em></em></div><div class="wf-alert-actions"></div>`;let t=e.lastChild;for(let[i,s]of n.actions)t.append(Mt(i,Ee(i)+Nt("arrow",14),()=>{Uh(),s()},"wf-primary"));t.append(Mt("Continue the watch","Continue",()=>{Uh(),E.clock.play(),xn(!0)}),Mt("Dismiss",Nt("close",14),Uh))}e.querySelector("small").textContent=`${Se(n.t)} \xB7 ${E.clock.playing?"CLOCK RUNNING":"CLOCK HELD"}`,e.querySelector("em").textContent=n.until?`Access closes in ${j0(Math.max(0,n.until-E.clock.t))}`:""}function Uh(){E.alert=null,Vu()}function bi(){E.space.classList.remove("board-open"),E.panel.inert=!0}function Uu(n){E.tab===n&&E.space.classList.contains("board-open")?bi():io(n)}function io(n){if(E.tabButtons[n]){E.panel.inert=!1,E.space.classList.add("board-open"),E.tab=n;for(let[e,t]of Object.entries(E.tabButtons))t.classList.toggle("active",e===n);Gu(!0)}}function zh(n){if(E.viewButtons[n]){E.view=n,n!=="surface"&&(E.selected=null,E.world?.focus(null),Gh()),E.world?.setView(n);for(let[e,t]of Object.entries(E.viewButtons))t.classList.toggle("active",e===n)}}function Ou(n){let e=wr(n);!e||E.camera||E.exploit||E.briefing||Gt(e)&&cn(St(),n,E.clock.t).lost||(E.selected=n,E.world?.focus(n,!1),E.cardId=null,Gh())}function Nl(n,e){if(Yn(n)){let s=qi(Ft(),St(),n,e);if(s.down)return`${s.why} \xB7 until ${Se(s.until).slice(3)}`;let r=eo(Ft(),St(),n,e);if(r.length)return`In access \xB7 ${r.map(o=>o.pir.id).join(", ")}`;let a=LM(n,e);return a?`Next access ${a.pir.id} at ${Se(a.pass.start).slice(3)}`:"No further access to an open requirement"}let t=cn(St(),n.id,e),i=t.pir?" \xB7 "+t.pir:"";return t.lost?"Shot down":{parked:t.readyAt>e?`Not ready until ${Se(t.readyAt).slice(3)}`:`Ready \xB7 ${n.home.name}`,turnaround:`Turning round until ${Se(t.readyAt).slice(3)}`,repair:`In repair until ${Se(t.readyAt).slice(3)}`,transit:`En route${i}${t.eta?" \xB7 ETA "+Se(t.eta).slice(3):""}`,station:`On station${i} \xB7 ${t.profile==="close"?"close orbit":"stand-off"}`,hold:`Turned away${i} \xB7 holding`,holding:`Holding \xB7 ${n.holding?.name||"on patrol"}`,rtb:t.damaged?"Mission-killed \xB7 recovering":"Returning to base"}[t.phase]||""}function LM(n,e){let t=null;for(let i of Bh(e))for(let s of Ps(Ft(),n,i))if(s.end>e&&s.start<i.deadline&&(!t||s.start<t.pass.start)){t={pass:s,pir:i};break}return t}function Gh(){let n=wr(E.selected),e=E.selection;if(!n){e.classList.add("hidden"),E.cardId=null;return}let t=E.clock.t;e.classList.remove("hidden"),E.cardId!==n.id&&(E.cardId=n.id,e.innerHTML=`<div class="wf-selection-icon blue">${Hu(n,36)}</div><div class="wf-track-name"><small></small><strong>${Ee(n.name)} \xB7 ${Ee(sa(n))}</strong><span></span></div>`,e.append(Mt("Operate the sensor",Nt("eye",16)+" Sensor",()=>aa(n.id),"wf-snap")),Gt(n)&&e.append(Mt("Task this aircraft","Task",()=>yr(n.id),"wf-snap")),e.append(Mt("Clear selection",Nt("close",16),()=>{E.selected=null,E.world?.focus(null),Gh()}))),e.querySelector("small").textContent=Yn(n)?`${n.sensor} \xB7 ${n.national?"NATIONAL":"COMMERCIAL ORDER"} \xB7 AUTOMATIC ORBIT`:`${n.roster.class} \xB7 ${Object.values(n.profiles).map(i=>i.mode).join(" / ")}`,e.querySelector(".wf-track-name span").textContent=Nl(n,t)}function j1(n){return n<=0?"LTIOV PASSED":n<3600?`${Math.ceil(n/60)} MIN LEFT`:`${(n/3600).toFixed(1)} H LEFT`}function V1(n,e){let t=n.pir,i=Ft(),s=e>=t.deadline,r=i.assets.filter(Gt).map(l=>[l,cn(St(),l.id,e)]).filter(([,l])=>l.pir===t.id&&["transit","station","hold"].includes(l.phase)).map(([l,d])=>`${l.name} ${d.phase==="station"?"on station":d.phase==="hold"?"turned away":"ETA "+Se(d.eta).slice(3)}`),a=s?[]:Fh(i,E.game,t,e,3).filter(l=>!l.late&&!l.status.down).slice(0,2).map(l=>`${l.sat.name} ${Se(l.pass.start).slice(3)} ${l.pass.mode}${l.pass.dark?" (night)":""}`),o=n.held.filter(l=>l.finding).length,c=[`Asks you to <b>${Ee(t.level)}</b> \xB7 needs ${Ee(Pn[t.min_res])} resolution`,`Imagery: <b>${n.held.length}</b> held${n.held.length?`, ${o} exploited`:""}${n.pending.length?` \xB7 ${n.pending.length} on order`:""}`,r.length?"Aircraft: "+r.map(Ee).join(", "):"",a.length?"Next access: "+a.map(Ee).join(" \xB7 "):""].filter(Boolean);return`<article class="wf-case ${s?"closed":""}" data-status="${Ee(n.status)}"><button class="wf-pir-card ${s?"expired":""}" data-pir="${Ee(t.id)}"><div><span class="wf-priority p${t.priority}">P${t.priority}</span><small>${Ee(t.id)} \xB7 ${Ee(t.sector_name)}</small>
    <time>${j1(t.deadline-e)}</time></div><h3>${Ee(t.title)}</h3><p>${Ee(t.question)}</p><span class="wf-pir-flights">${c.join("<br>")}</span>
    <footer><span class="wf-status ${Ee(n.status.replace(" ","-"))}">${Ee(n.status.toUpperCase())}${n.latest?" \xB7 "+Ee(n.latest.id):""}</span><span>LTIOV ${Se(t.deadline)} ${Nt("arrow",13)}</span></footer></button>
    <div class="wf-case-actions"><button data-pir="${Ee(t.id)}">Collect</button><button data-report="${Ee(t.id)}">${n.latest?"Supplement":"Report"}</button></div></article>`}function Z1(n,e){let t=wr(n.asset),i=n.bumped?["bumped","Not collected: the vendor gave the pass to another customer"]:xi(n,e)?n.finding?["done","Exploited"]:["new","Not yet exploited"]:["pending",`On order \xB7 delivered ${Se(n.availableAt)}`];return`<button class="wf-shot ${i[0]}" data-shot="${Ee(n.id)}" ${i[0]==="bumped"||i[0]==="pending"?"disabled":""}><img alt="" data-thumb="${Ee(n.id)}"><span><b>${Ee(n.id)} \xB7 ${Ee(n.pir)}</b>
    <small>${Ee(t?.name||n.asset)} \xB7 ${Ee(n.mode)} \xB7 ${Se(n.t)}</small><small>GSD ${n.gsd.toFixed(2)} m \xB7 el ${Math.round(n.elevation)}\xB0${Ot(n.mode)?"":" \xB7 cloud "+jt(n.cloud)}</small><em>${Ee(i[1])}</em></span></button>`}function Gu(n=!1){if(!E.space.classList.contains("board-open"))return;let e=performance.now(),t=E.clock.t,i=Ft(),s=[E.tab,Math.floor(t/60),E.game.revision,E.game.log.shots.length,E.game.log.shots.filter(l=>l.finding).length,E.selected].join();if(!n&&(s===E.panelSignature||e-E.lastPanel<700)||!n&&E.panelBody.contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;E.panelSignature=s,E.lastPanel=e;let r=E.panelBody.scrollTop,a=new Set([...E.panelBody.querySelectorAll("details[open]")].map(l=>l.dataset.key)),o=ps(St(),t).map(l=>Yi(i,E.game,l.id,t)),c="";if(E.tab==="requirements"){let l=o.filter(f=>t<f.pir.deadline).sort((f,p)=>f.pir.deadline-p.pir.deadline||f.pir.priority-p.pir.priority),d=o.filter(f=>t>=f.pir.deadline),h=i.meta.escalations-E.game.log.escalations.filter(f=>f.t<=t).length;c=`<div class="wf-section-head"><div><small>PRIORITY INTELLIGENCE REQUIREMENTS</small><h2>The Commander's questions</h2></div><span class="wf-count">${l.length}</span></div>
      <p class="wf-panel-intro">Collect imagery of each target, exploit it yourself, and report before the latest time information is of value (LTIOV). ${h} of ${i.meta.escalations} LTIOV extensions left.</p>
      <div class="wf-pir-list">${l.map(f=>V1(f,t)).join("")||'<p class="wf-empty">No requirement is open.</p>'}</div>
      ${d.length?`<details class="wf-expired" data-key="done"><summary>${d.length} past the LTIOV</summary>${d.map(f=>V1(f,t)).join("")}</details>`:""}`}else if(E.tab==="collection"){let l=i.assets.filter(Gt),d=i.satellites.filter(Yn),h=Bh(t).flatMap(f=>Fh(i,E.game,f,t,4).filter(p=>!p.late).map(p=>({...p,pir:f}))).sort((f,p)=>f.pass.start-p.pass.start).slice(0,10);c=`<div class="wf-section-head"><div><small>COLLECTION MANAGEMENT</small><h2>Your collectors</h2></div><span class="wf-count">${l.length+d.length}</span></div>
      <p class="wf-panel-intro">You task the aircraft. The satellites fly their orbits whether you ask or not: be on the sensor when one passes a target.</p>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${l.map(f=>{let p=cn(St(),f.id,t);return`<div class="wf-collector ${p.lost?"lost":""}"><button class="wf-asset-row" data-asset="${Ee(f.id)}"><span class="wf-asset-glyph blue">${Hu(f,28)}</span><span><b>${Ee(f.name)} \xB7 ${Ee(sa(f))}</b><small>${Ee(Nl(f,t))}</small></span></button>
          <span class="wf-collector-actions"><button data-sensor="${Ee(f.id)}" ${p.airborne&&!p.damaged?"":"disabled"}>Sensor</button><button data-task="${Ee(f.id)}" ${p.lost?"disabled":""}>Task</button></span></div>`}).join("")}
      <h3 class="wf-group-label">Satellites \xB7 automatic orbits</h3>${d.map(f=>`<div class="wf-collector"><button class="wf-asset-row" data-asset="${Ee(f.id)}"><span class="wf-asset-glyph blue">${Nt("satellite",20)}</span>
        <span><b>${Ee(f.name)} \xB7 ${Ee(f.sensor)}${f.national?"":" \xB7 commercial"}</b><small>${Ee(Nl(f,t))}</small></span></button><span class="wf-collector-actions"><button data-sensor="${Ee(f.id)}">Sensor</button></span></div>`).join("")}
      <h3 class="wf-group-label">Next satellite access to open requirements</h3><table class="wf-schedule"><tbody>${h.map(f=>`<tr class="${f.fit.tone}"><td>${Se(f.pass.start).slice(3)}</td><td><b>${Ee(f.sat.name)}</b><small>${f.pass.mode} \xB7 ${Math.round(f.pass.maxElevation)}\xB0${f.pass.dark?" \xB7 night":""}${f.status.down?" \xB7 "+Ee(f.status.why):""}</small></td>
        <td><button data-pir="${Ee(f.pir.id)}">${Ee(f.pir.id)}</button><small>${Ee(f.fit.text)}</small></td></tr>`).join("")||"<tr><td>No access to an open requirement remains.</td></tr>"}</tbody></table>`}else if(E.tab==="imagery"){let l=Xi(E.game,t).slice().reverse();c=`<div class="wf-section-head"><div><small>IMAGERY LIBRARY</small><h2>Your exposures</h2></div><span class="wf-count">${l.filter(d=>xi(d,t)).length}</span></div>
      <p class="wf-panel-intro">Every exposure you take is kept here. Open one to exploit it: magnify, measure, and record what it shows. A report can cite only exploited imagery.</p>
      <div class="wf-shots">${l.map(d=>Z1(d,t)).join("")||'<p class="wf-empty">No imagery yet. Operate a sensor while a collector has a target in reach.</p>'}</div>`}else if(E.tab==="threat"){let l=Li(i,t),d=St().periods[l],h=El(i,l),f=i.assets.find(v=>Gt(v)&&v.profiles.close&&!v.profiles.standoff),p=i.assets.find(v=>Gt(v)&&v.profiles.standoff),m=Bh(t).map(v=>{let b=(y,_)=>{let M=y&&Mh(i,St(),y,v,t).find(R=>R.profile===_);return M?jt(M.risk.p):"\u2014"};return`<tr><td><b>${Ee(v.id)}</b><small>${Ee(v.sector_name)}</small></td><td>${b(f,"close")}</td><td>${b(p,"standoff")}</td></tr>`}).join(""),x=t>=d.start+120?d.systems:[],g=t>=d.start+300?[...d.denied]:[],u=i.satellites.filter(Yn).map(v=>[v,qi(i,St(),v,t)]).filter(([,v])=>v.down);c=`<div class="wf-section-head"><div><small>PERIOD ${l+1} OF ${i.meta.periods} \xB7 ${Se(d.start)}\u2013${Se(d.end).slice(3)}</small><h2>Threat and conditions</h2></div></div>
      <h3 class="wf-group-label">METOC \xB7 cloud-free line of sight at nadir</h3><p class="wf-panel-intro">${Ee(h.pattern)}. Winds aloft ${Ee(h.wind)}.</p>
      <table class="wf-metoc"><thead><tr><th>Sector</th>${h.hours.map(v=>`<th>${Se(v*3600).slice(3)}</th>`).join("")}</tr></thead><tbody>${h.rows.map(v=>`<tr><td>${Ee(v.name)}${v.severe?' <i class="late">severe convection</i>':""}</td>${v.clear.map(b=>`<td class="${b>.6?"green":b>.3?"yellow":"red"}">${jt(b)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <h3 class="wf-group-label">Engagement risk this period, six-hour orbit</h3><table class="wf-metoc"><thead><tr><th>Requirement</th><th>${Ee(f?sa(f):"")} close</th><th>${Ee(p?sa(p):"")} stand-off</th></tr></thead><tbody>${m||'<tr><td colspan="3">No open requirement.</td></tr>'}</tbody></table>
      <h3 class="wf-group-label">OPFOR air defences</h3>${[...i.threats,...x].map(v=>`<article class="wf-ledger-entry red"><h3>${Ee(v.name)}</h3><p>${Ee(i.sectors[v.sector]?.name||"")} \xB7 reach ${v.range_km} km${v.event?" \xB7 until "+Se(v.until):""}</p>${!v.event&&Ml(v)?`<button data-site="${Ee(v.id)}">View the site</button>`:""}</article>`).join("")}
      ${g.map(v=>`<article class="wf-ledger-entry red"><h3>Airspace closed \xB7 ${Ee(i.sectors[v].name)}</h3><p>ISR aircraft are turned away until ${Se(d.end)}. Satellites are unaffected.</p></article>`).join("")}
      <h3 class="wf-group-label">Counter-space</h3>${u.map(([v,b])=>`<article class="wf-ledger-entry red"><h3>${Ee(v.name)} unavailable</h3><p>${Ee(b.why)} \xB7 until ${Se(b.until)}</p></article>`).join("")}
      ${i.asat.map(v=>`<article class="wf-ledger-entry"><h3>${Ee(v.name)}</h3><p>${v.kind==="asat_laser"?"Dazzles optical satellites imaging nearby targets":"Jams radar satellites imaging nearby targets"} \xB7 base chance ${jt(v.risk)} a pass</p>${Ml(v)?`<button data-site="${Ee(v.id)}">View the site</button>`:""}</article>`).join("")}
      <h3 class="wf-group-label">Reporting channels</h3>${Zr(i,St(),t).map(v=>`<article class="wf-ledger-entry ${v.up?"":"red"}"><h3>${Ee(v.name)} \xB7 ${v.up?"UP":"DOWN until "+Se(v.until)}</h3><p>${Ee(v.up?v.desc:v.cause)}${v.delay?" Arrives "+v.delay/3600+" h after it leaves.":""}</p></article>`).join("")}`}else c=`<div class="wf-section-head"><div><small>WATCH LOG</small><h2>J2, White Cell and the cell's own traffic</h2></div></div>
      ${St().events.filter(d=>d.t<=t).slice(-60).reverse().map(d=>`<article class="wf-ledger-entry ${Ee(d.side||"white")} ${Ee(d.severity||"")}"><div><time>${Se(d.t)}</time><span>${Ee(d.kind.replace(/_/g," "))}</span></div><h3>${Ee(d.title)}</h3><p>${Ee(d.detail)}</p>
        ${d.end?`<small>${t<d.end?"IN FORCE UNTIL":"ENDED"} ${Se(d.end)}</small>`:""}${d.pir?`<button data-pir="${Ee(d.pir)}">${Ee(d.pir)}</button>`:""}</article>`).join("")||'<p class="wf-empty">Nothing yet.</p>'}`;E.panelBody.innerHTML=c;for(let l of E.panelBody.querySelectorAll("details"))a.has(l.dataset.key)&&(l.open=!0);for(let l of E.panelBody.querySelectorAll("[data-thumb]"))Pl(i,l.dataset.thumb).then(d=>{d&&l.isConnected&&(l.src=d)});E.panelBody.scrollTop=r}function DM(n){let e=n.target.closest("button");if(!e||e.disabled)return;let t=e.dataset;t.report?ro(t.report):t.pir?ra(t.pir):t.sensor?aa(t.sensor):t.task?yr(t.task):t.asset?Ou(t.asset):t.shot?so(t.shot):t.site&&Wu(t.site)}function Ji(n,e,t=""){Bs(),E.modalTrigger=document.activeElement;let i=E.modal=rt("div","wf-modal-layer"),s=rt("section","wf-modal "+t);s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label",n),i.append(s),s.innerHTML=`<header><div><small>${Ee(e)}</small><h2>${Ee(n)}</h2></div><button aria-label="Close dialog">${Nt("close")}</button></header>`;let r=s.querySelector("button");return r.onclick=Bs,i.addEventListener("click",a=>{a.target===i&&Bs()}),s.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.defaultPrevented)return;let o=[...s.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]')].filter(d=>d.getClientRects().length),c=o[0],l=o.at(-1);a.shiftKey&&document.activeElement===c&&(a.preventDefault(),l.focus()),!a.shiftKey&&document.activeElement===l&&(a.preventDefault(),c.focus())}),E.shell.append(i),r.focus(),s}function Bs(){E&&(E.disposeHangar?.(),E.disposeHangar=null,E.modal?.remove(),E.modal=null,E.refreshModal=null,E.modalTrigger?.isConnected&&E.modalTrigger.focus({preventScroll:!0}),E.modalTrigger=null)}function NM(n,e){n.append(rt("p","wf-notice","You are reviewing the past. Return to the latest time to task, collect or report.")),n.append(Mt("Return to the present","Return to "+Se(E.highWater),()=>{eh(E.clock,E.highWater),xn(!0),e()},"wf-primary"))}function FM(n,e,t){if(zs()){vn("Return to the latest time to task an aircraft.",!0);return}let i=wr(n),s=E.game.order(n,e,t,E.clock.t);if(!s.ok){vn(`${i.name}: ${s.why}`,!0);return}Dl();let r=cn(St(),n,E.clock.t+61);vn(`${i.name} tasked to ${e}${r.eta?" \xB7 on station "+Se(r.eta):""}`),E.selected=n,E.world?.focus(n,!1),E.cardId=null,Mn(),xn(!0)}function UM(n){if(zs()){vn("Return to the latest time to recall an aircraft.",!0);return}E.game.recall(n,E.clock.t),Dl(),vn(`${wr(n).name} is returning to base`),Mn(),xn(!0)}function J1(n,e){n.addEventListener("click",t=>{let i=t.target.closest("button");!i||i.disabled||(i.dataset.task&&i.dataset.profile?(FM(i.dataset.task,n.dataset.pir||i.closest("[data-pir]")?.dataset.pir,i.dataset.profile),e()):i.dataset.rtb?(UM(i.dataset.rtb),e()):i.dataset.sensor?aa(i.dataset.sensor,i.dataset.for):i.dataset.shot&&so(i.dataset.shot,{back:e}))})}function ra(n){let e=E.clock.t,t=Ft(),i=Gn(St(),n,e);if(!i||i.issued>e||E.camera||E.exploit||E.briefing)return;bi();let s=Ji(`${i.id} \xB7 ${i.title}`,`PRIORITY ${i.priority} \xB7 ${i.sector_name.toUpperCase()} \xB7 LTIOV ${Se(i.deadline)}`,"wf-requirement"),r=rt("div","wf-req-body");s.append(r);let a=()=>{let c=E.clock.t,l=Yi(t,E.game,n,c),d=l.pir,h=W1(d,c),f=Fu(t,E.game,d,c);r.dataset.pir=n,r.innerHTML=`<p class="wf-req-question">${Ee(d.question)}</p>
      <div class="wf-req-facts"><span>Asks you to <b>${Ee(d.level)}</b></span><span>Needs <b>${Ee(t.meta.res_tiers[d.min_res]||Pn[d.min_res])}</b></span><span class="${c>=d.deadline?"late":""}"><b>${j1(d.deadline-c)}</b></span>
        <span>Status <b>${Ee(l.status)}</b></span></div>
      ${h.length?`<div class="wf-req-live">${h.map(p=>`<button class="wf-primary" data-sensor="${Ee(p.id)}" data-for="${Ee(d.id)}">${Nt("eye",16)} ${Ee(p.name)} has the target in reach: operate the sensor</button>`).join("")}</div>`:""}
      <h3 class="wf-group-label">Imagery held</h3><div class="wf-shots row">${l.shots.slice().reverse().map(p=>Z1(p,c)).join("")||'<p class="wf-empty">None yet.</p>'}</div>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${zs()?'<p class="wf-notice">You are reviewing the past. Return to the latest time to task an aircraft.</p>':""}<div class="tk-aircraft">${f.aircraft}</div>
      <h3 class="wf-group-label">Satellites \xB7 automatic: be on the sensor during the access</h3>${f.sats}
      <div class="wf-req-actions"><button class="wf-primary" data-open-report>${Nt("report",16)} ${l.latest?"Supplement the report":"Report on this requirement"}</button></div>`,r.querySelector("[data-open-report]").onclick=()=>ro(n);for(let p of r.querySelectorAll("[data-thumb]"))Pl(t,p.dataset.thumb).then(m=>{m&&p.isConnected&&(p.src=m)});E.reqKey=[Math.floor(c/60),E.game.revision,E.game.log.shots.length].join()};J1(r,()=>{E.modal?.contains(r)?a():ra(n)});let o=performance.now();E.refreshModal=()=>{let c=performance.now();E.clock.playing&&c-o>1500&&[Math.floor(E.clock.t/60),E.game.revision,E.game.log.shots.length].join()!==E.reqKey&&(o=c,a())},a()}function yr(n){bi();let e=Ft(),t=E.clock.t;if(!n){let o=Ji("Task an aircraft",Se(t)+" \xB7 CHOOSE AN AIRCRAFT","wf-dispatch");o.append(rt("p","wf-explainer","Aircraft go where you send them and stay until you recall them, they are turned away, or OPFOR engages them. Satellites are not tasked: their orbits are automatic."));let c=rt("div","wf-flight-list");o.append(c);for(let l of e.assets.filter(Gt)){let d=cn(St(),l.id,t),h=Mt("Task "+l.name,`${lr(l,48)}<div><strong>${Ee(l.name)}</strong> <span>${Ee(l.roster.class)}</span><small>${Ee(sa(l))} \xB7 ${Object.values(l.profiles).map(f=>f.label).join(" / ")}</small></div>
        <div><b>${Ee(Nl(l,t))}</b><small>${Ee(l.home.name)}</small></div><em><span>${d.airborne?"Retask":"Task"}</span>${Nt("arrow",15)}</em>`,()=>yr(l.id));h.disabled=d.lost,c.append(h)}return}let i=wr(n),s=Ji(`${i.name} \xB7 ${sa(i)}`,"TASK THIS AIRCRAFT \xB7 "+Se(t),"wf-requirement");if(s.append(rt("p","wf-explainer",Ee(i.quality_note||i.description||""))),zs()){NM(s,()=>yr(n));return}let r=rt("div","wf-req-body");s.append(r);let a=()=>{let o=E.clock.t,c=Bh(o).sort((l,d)=>l.priority-d.priority||l.deadline-d.deadline);r.innerHTML=c.map(l=>`<section data-pir="${Ee(l.id)}"><h3 class="wf-group-label"><span class="wf-priority p${l.priority}">P${l.priority}</span> ${Ee(l.id)} \xB7 ${Ee(l.title)} \xB7 LTIOV ${Se(l.deadline)}</h3>
      <p class="wf-req-question small">${Ee(l.question)}</p>${Fu(e,E.game,l,o,n).aircraft}</section>`).join("")||'<p class="wf-empty">No requirement is open.</p>'};J1(r,()=>{E.modal?.contains(r)&&a()}),a()}function K1(n){bi();let e=Ft(),t=E.clock.t,i=Ji("Operate a sensor",Se(t)+" \xB7 COLLECTORS","wf-camera-menu");i.append(rt("p","wf-explainer","Open a collector to see what its sensor sees. A target is in reach while a satellite is in access or an aircraft is on station."));for(let[s,r]of[["Aircraft",e.assets.filter(Gt)],["Satellites \xB7 automatic orbits",e.satellites.filter(Yn)]]){i.append(rt("h3","wf-group-label",s));let a=rt("div","wf-cams");i.append(a);for(let o of r){let c=eo(e,St(),o,t),l=Gt(o)&&cn(St(),o.id,t).lost,d=rt("div","wf-camera-row"),h=Mt("Open "+o.name,`<div class="wf-cam-id">${Hu(o,Gt(o)?34:20)}<div><b>${Ee(o.name)}</b><small>${Ee(Nl(o,t))}</small></div></div>
        <div class="wf-cam-meta"><span>${Ee(sa(o))} \xB7 ${Gt(o)?Object.values(o.profiles).map(f=>f.mode).join(" + "):o.sensor}</span><span class="${c.length?"in-range":""}">${c.length?c.map(f=>f.pir.id).join(", ")+" in reach":"Nothing in reach"}</span></div>`,()=>aa(o.id,n));h.disabled=l,d.append(h),a.append(d)}}}function Hh(n){for(let e of E.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function br(){Hh(!1),E.camera?.dispose(),E.camera=null,E.cameraId=null,xn(!0)}function aa(n,e){let t=wr(n);if(!t||E.camera||E.exploit||E.briefing)return;if(zs()){vn("Return to the latest time to operate a sensor.",!0);return}if(Gt(t)){let s=cn(St(),n,E.clock.t);if(s.lost){vn(`${t.name} was shot down.`,!0);return}if(!s.airborne){yr(n);return}}Bs(),bi(),E.selected=n,E.world?.focus(n,!1),E.cardId=null,Hh(!0),E.cameraId=n,E.toast.classList.add("hidden");let i=E;try{E.camera=R1(E.shell,{world:Ft(),game:E.game,clock:E.clock},t,{preferred:e,renderEarth:i.world?.renderCameraEarth,onExit:br,canRecord:()=>!zs(),onTask:Gt(t)?()=>{br(),yr(n)}:void 0,onSource:s=>{br(),K1(s)},onPlayback:Mn,onNotice:(s,r)=>vn(s,r),onShutter:s=>{E===i&&(i.sound.shutter?.(),E.cues=null,Mn(),xi(s,E.clock.t)?vn(`${s.id} saved \xB7 ${s.pir}`,!1,["Exploit it now",()=>{br(),so(s.id)}]):vn(`${s.id} ordered \xB7 the vendor delivers it at ${Se(s.availableAt)}`))}})}catch(s){console.error("Sensor unavailable",s),br(),vn("The sensor view needs WebGL. Enable it to operate a sensor.",!0)}}async function so(n,{back:e}={}){if(E.exploit||E.camera)return;let t=E,i=Ft(),s=E.game.log.shots.find(c=>c.id===n);if(!s||!xi(s,E.clock.t)){vn("That image has not been delivered yet.",!0);return}let r=await Tu(i,n);if(E!==t||E.exploit)return;if(!r){vn(`The picture for ${n} is not in this browser's library. Its record and your findings are kept.`,!0);return}Bs(),bi(),Hh(!0),E.toast.classList.add("hidden");let a=()=>{Hh(!1),E.exploit=null,xn(!0)},o=Xi(E.game,E.clock.t,s.pir).filter(c=>c.id!==n&&xi(c,E.clock.t));E.exploit=I1(E.shell,{world:i,game:E.game,shot:s,url:r.url,clock:E.clock,readOnly:!1,compare:o,loadImage:c=>Tu(i,c),onPlayback:Mn,onSaved:c=>{E.game.updateShot(n,{finding:c}),E.panelSignature=null},onClose:()=>{a(),e?.()},onReport:()=>{a(),ro(s.pir,n)}})}function ro(n,e){if(E.camera||E.exploit)return;bi();let t=Gn(St(),n,E.clock.t);if(!t)return;let i=Ji(`Report \xB7 ${t.id} \xB7 ${t.title}`,"IMAGERY INTERPRETATION REPORT","wf-report"),s=rt("div");i.append(s),D1(s,{world:Ft(),game:E.game,pirId:n,clock:E.clock,isReplay:zs,cite:e,onOpenShot:r=>so(r,{back:()=>ro(n)}),onClose:Bs,onFiled:r=>{Dl(),E.sitesKey=null,Mn(),Bs(),xn(!0);let a=r.report;vn(a.action==="ESCALATE"?`${n}: LTIOV extended to ${Se(r.deadline)}`:a.action==="WITHHOLD"?`${n}: decision to withhold recorded`:a.delivery.status!=="delivered"?`${a.id} did NOT go out: the channel is down. File again on another channel.`:a.delivery.at>E.clock.t?`${a.id} is with the courier \xB7 arrives ${Se(a.delivery.at)}`:`${a.id} delivered to the JIOC`,a.delivery?.status&&a.delivery.status!=="delivered"&&a.action!=="WITHHOLD")}})}function $u(){if(E.camera||E.exploit)return;Mn(),bi();let n=E.highWater,e=Ft(),t=n>=e.duration,i=Ji(t?"End of watch \xB7 outbrief":"Watch summary",Se(n)+(t?" \xB7 THE COMMANDER DECIDES":" \xB7 THE WATCH IS STILL RUNNING"),"wf-outbrief");i.append(rt("div","wf-outbrief-body",Nu(e,E.game,n)));let s=rt("div","wf-req-actions");i.append(s),t&&s.append(Mt("Save the outbrief","Save the outbrief (HTML)",()=>O1(e,E.game,n),"wf-primary")),E.api.local&&s.append(Mt("Start a new exercise","NEW EXERCISE",OM))}function OM(){let n=Ft(),e=Ji("Start a new exercise?","NEW EXERCISE");if(E.api.fixed){e.append(rt("p","wf-panel-intro","This replaces the current watch and replays this exercise from D1 0000Z. This file carries one exercise; run the local application to draw a different seed.")),e.append(Mt("Replace this watch","START THE WATCH AGAIN",()=>{E.pendingReset=!0,E.api.setValue({type:"reset",nonce:Sl()})},"wf-primary"));return}e.append(rt("p","wf-panel-intro","This replaces the current watch. A new seed draws different requirements, ground truth, weather and White Cell events."));let t=rt("div","wf-new",`<label>Seed <input type="number" min="1" max="2147483646" value="${(n.seed+1)%2147483647}"></label>
    <label class="wf-toggle"><span>Heavy requirement load: eight requirements, forcing triage</span><input type="checkbox" ${n.meta.load==="heavy"?"checked":""}></label>`);e.append(t,Mt("Replace this exercise","START THE NEW WATCH",()=>{E.pendingReset=!0,E.api.setValue({type:"reset",seed:tn(Math.round(+t.querySelector("input").value)||1,1,2147483646),load:t.querySelector("[type=checkbox]").checked?"heavy":"standard",nonce:Sl()})},"wf-primary"))}function Wu(n){if(E.camera||E.exploit||!Bp(Ft()).length)return;bi();let e=Ji("OPFOR sites","RECOGNITION AID  /  NOTIONAL PLACEMENT","wf-sites-modal");E.disposeHangar=yg(e,{world:Ft(),clock:E.clock,initial:n})}function BM(){bi();let n=Ji("Blue hangar","AIRCRAFT  /  ARTWORK");E.disposeHangar=ng(n,Ft())}function G1(){let n=Ft(),e=Ji("About this exercise","DATA & SIMULATION"),t=rt("div","wf-source-body");if(e.append(t),t.innerHTML=`<p class="wf-panel-intro">Build E6A0E5B9 \xB7 seed ${n.seed} \xB7 ${Ee(n.meta.load)} load \xB7 weather pattern: ${Ee(n.meta.weather_pattern)}</p>
    <p>${Ee(n.meta.source)}</p>
    <h3>What is simulated</h3><p>The clock runs one 24-hour day in four six-hour reporting periods. Satellite paths replay public orbital elements with SGP4; a satellite can image a target only while it is above its minimum elevation, and its ground sample distance worsens off nadir.
      Aircraft fly great-circle routes at their cruise speeds and hold where you send them. Weather is one seeded cloud field: the map, the METOC table and every image look through the same clouds.
      Each image is rendered from a hidden scene of what is really at the target, at the sensor's resolution, look angle, sun and cloud, with any laser dazzle, radar jamming or camouflage OPFOR has applied. All imagery is computer-generated.</p>
    <h3>The Red Cell and the White Cell</h3><p>A rule-based OPFOR commander acts at the start of each period on what it could observe: public orbits, the aircraft its radars detected, the channels your reports moved on. The White Cell injects friction and support from a seeded draw. Neither sees your reports' content. Their decisions are revealed in the outbrief.</p>
    <h3>Scoring</h3><p>Reports are scored against ICD 203 and ICD 206 tradecraft and against collection-management doctrine: a report is judged against what the imagery it cites can support, not against ground truth you could not have seen.</p>
    <h3>Assumptions</h3><ul>${(n.meta.assumptions||[]).map(i=>`<li>${Ee(i)}</li>`).join("")}</ul>
    <h3>Orbital data</h3><p>${Ee(n.epoch?.slice(0,10))} UTC \xB7 ${n.satellites.length} satellites \xB7 ${Ee(n.meta.orbit_source||"Skyfield / SGP4")}</p>
    <div class="wf-provenance">${n.satellites.map(i=>`<article><b>${Ee(i.name)}</b><span>NORAD ${Ee(i.provenance?.catnr||i.provenance?.norad||"\u2014")} \xB7 ${Ee(i.sensor)} \xB7 ${i.national?"national tasking":"commercial order"}</span><small>${Ee(i.type||"")}<br>${Ee(i.quality_note||"")}</small></article>`).join("")}</div>
    <div class="wf-source-links"></div>`,document.getElementById("credits")){let i=rt("a","","Image credits and software licenses");i.href="#credits",t.querySelector(".wf-source-links").prepend(i)}}function zM(){let n=Ji("Map layers and clock holds","SETTINGS"),e=rt("div","wf-layer-settings");n.append(e);for(let[r,a]of[["threats","OPFOR air defences and closures"],["counterspace","Laser and jammer sites"],["coverage","Collector reach"],["weather","Weather"],["orbits","Satellite orbits"],["trails","Movement trails"],["labels","Labels"]]){let o=rt("label","wf-toggle",`<span>${a}</span><input type="checkbox" ${E.options[r]?"checked":""}>`);o.querySelector("input").onchange=c=>{E.options[r]=c.target.checked,E.sitesKey=null},e.append(o)}let t=rt("label","wf-quality",'<span>HOLD THE CLOCK WHEN A SATELLITE REACHES A TARGET</span><select><option value="all">Every open requirement</option><option value="p1">Priority one requirements only</option><option value="off">Never: I will watch the schedule</option></select>');t.querySelector("select").value=E.hold.passes,t.querySelector("select").onchange=r=>{E.hold.passes=r.target.value},e.append(t);let i=rt("label","wf-toggle",`<span>Hold the clock for J2, White Cell and aircraft events</span><input type="checkbox" ${E.hold.events?"checked":""}>`);i.querySelector("input").onchange=r=>{E.hold.events=r.target.checked},e.append(i);let s=rt("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');s.querySelector("select").value=E.options.quality,s.querySelector("select").onchange=r=>{E.options.quality=r.target.value},e.append(s)}function Q1(n=!1){E.camera||E.exploit||(n||Mn(),E.firstBriefing=n,E.disposeBriefing?.(),E.briefing=!0,bi(),Bs(),E.disposeBriefing=Eg(E.shell,{onLaunch:Bu,onSkip:Bu,world:Ft()}))}function Bu(){E?.briefing&&(E.disposeBriefing?.(),E.disposeBriefing=null,E.briefing=!1,E.firstBriefing&&(E.firstBriefing=!1,E.raf=requestAnimationFrame(qu),zh("theatre"),io("requirements"),E.alert={tone:"amber",t:0,key:"start",title:"The watch is yours",detail:"The clock is held at D1 0000Z. Read the requirements, task your aircraft, then press play. The clock stops when a satellite reaches a target.",actions:[["Task an aircraft",()=>yr()]]},E.api.setValue({type:"continuous_briefed",nonce:Sl()}),xn(!0)))}function qu(n){if(!E)return;E.raf=requestAnimationFrame(qu);let e=E.clock.playing,t=E.clock.t,i=Ft().duration||86400,s=E.clock.tick(n);if(e&&E.clock.rate>0&&s>t&&s>E.highWater){let r=q1().find(a=>a.t>=t&&a.t<=s&&!E.raised.has(a.key)&&X1(a));r&&(E.clock.seek(r.t),E.clock.pause(),s=r.t,Y1(r),Mn())}if(E.highWater=Math.max(E.highWater,s),s<i?E.endPending=!1:e&&E.clock.rate>0&&(E.camera&&br(),E.endPending=!0,Mn()),E.endPending&&!E.exploit&&!E.modal&&!E.briefing&&(E.endPending=!1,$u()),E.camera&&Gt(wr(E.cameraId))&&!cn(St(),E.cameraId,s).airborne&&(br(),vn("The aircraft is no longer airborne.")),!E.briefing&&!E.exploit&&!E.disposeHangar)if(E.camera)try{E.camera.update(n)}catch(r){br(),console.error(r),vn("Unable to render the sensor view.",!0)}else E.world?.update(s,$1());n-E.lastUI>200&&(E.sound.update(s,St().events,["director","surface","focus"].includes(E.view),E.clock.playing,E.audioOn?E.camera?.ambience():null),xn(),E.lastUI=n),n-E.lastCheckpoint>1e4&&!E.firstBriefing&&(Mn(),E.lastCheckpoint=n)}function Mn(){if(!E)return;E.highWater=Math.max(E.highWater,E.clock.t);let n=[E.clock.t,E.highWater,E.clock.rate,E.clock.playing].join();n!==E.saved&&(E.saved=n,E.api.setValue({type:"checkpoint",t:E.clock.t,high_water:E.highWater,rate:E.clock.rate,playing:!1,nonce:Sl()}))}function xn(n=!1){if(E.refreshModal?.(),E.exploit?.updateTime?.(),!E.clockEl)return;let e=E.clock.t,t=Ft(),i=t.duration||86400,s=t.meta.period_seconds,r=Li(t,e);E.clockEl.textContent=cr(e);let a=new Date(Date.parse(t.epoch)+e*1e3);E.dateEl.textContent=(Number.isFinite(+a)?a.toISOString().slice(0,10)+" \xB7 ":"")+Se(e);let o=Z0(E.clock,E.highWater,i),c=E.clock.playing?"Pause":"Play";E.playButton.innerHTML=Nt(E.clock.playing?"pause":"play",23),E.playButton.title=c,E.playButton.setAttribute("aria-label",c),E.modeEl.textContent=o,E.modeEl.nextElementSibling.textContent=`Reporting period ${r+1} of ${t.meta.periods} \xB7 next at ${Se(Math.min(i,(r+1)*s)).slice(3)}`,E.latestButton.hidden=!zs(),E.rateButtons.forEach(([h,f])=>{let p=Math.abs(E.clock.rate)===h;f.classList.toggle("active",p),f.setAttribute("aria-pressed",String(p))}),E.scrub.value=Math.floor(e),E.scrub.setAttribute("aria-valuetext",cr(e)+" UTC \xB7 "+o),E.scrub.style.setProperty("--progress",`${100*e/i}%`),E.scrub.style.setProperty("--latest",`${100*E.highWater/i}%`);let l=ps(St(),e).map(h=>Yi(t,E.game,h.id,e));E.pirCount.textContent=l.filter(h=>h.status==="open").length,E.imageCount.textContent=Xi(E.game,e).filter(h=>xi(h,e)&&!h.finding).length||"",E.overview.querySelector("[data-period]").textContent=`PERIOD ${r+1} OF ${t.meta.periods} \xB7 ${t.meta.weather_pattern.toUpperCase()}`;let d=St().events.filter(h=>h.t<=e);E.feed.innerHTML=d.slice(-2).reverse().map(h=>`<div class="wf-feed-item"><span class="wf-event-dot ${Ee(h.side||"white")}"></span><time>${Se(h.t).slice(3)}</time><span>${Ee(h.title)}</span></div>`).join(""),(n||E.lastEventCount!==d.length)&&(E.lastEventCount=d.length,E.eventTicks.innerHTML=d.filter(h=>h.kind!=="metoc").map(h=>`<i title="${Ee(h.title)}" class="${Ee(h.side||"white")}" style="left:${tn(100*h.t/i,0,100)}%"></i>`).join(""),E.periodBands.innerHTML=Array.from({length:t.meta.periods},(h,f)=>`<i style="left:${100*f*s/i}%;width:${100*s/i}%"><b>P${f+1}</b></i>`).join("")),Vu(),Gh(),Gu(n)}function HM(){if(E.camera||E.exploit||E.briefing)return;zs()&&eh(E.clock,E.highWater);let n=Ft().duration||86400,e=E.highWater,t=q1().find(i=>i.t>=e&&!E.raised.has(i.key)&&X1(i));E.clock.pause(),E.clock.seek(t?t.t:n),E.highWater=E.clock.t,t?Y1(t):(E.alert=null,E.endPending=!0),Mn(),xn(!0)}function zu(){Ep(E.clock),E.clock.playing&&E.alert&&!E.alert.until&&Uh(),xn(!0),Mn()}function vn(n,e=!1,t){E.toast.textContent=n,E.toast.className="wf-toast"+(e?" error":""),t&&E.toast.append(Mt(t[0],Ee(t[0]),()=>{E.toast.classList.add("hidden"),t[1]()})),clearTimeout(E.toastTimer),E.toastTimer=setTimeout(()=>{E&&E.toast.classList.add("hidden")},e?9e3:t?8e3:4500)}function VM(n){if(!E||E.camera||E.exploit||E.briefing||n.defaultPrevented)return;let e=/^(INPUT|TEXTAREA|SELECT)$/.test(n.target.tagName)||n.target.isContentEditable;if(n.key.toLowerCase()==="p"&&!n.altKey&&!n.metaKey&&!n.ctrlKey&&!e){n.preventDefault(),n.repeat||zu();return}if(n.key==="Escape"){E.modal?Bs():(bi(),E.options.cinematic=!1,E.shell.classList.remove("cinematic"));return}E.modal||e||/^(BUTTON|SUMMARY)$/.test(n.target.tagName)||(n.code==="Space"&&(n.preventDefault(),n.repeat||zu()),n.key==="ArrowLeft"&&(E.clock.seek(E.clock.t-300),xn(!0)),n.key==="ArrowRight"&&(E.clock.seek(Math.min(E.clock.t+300,E.highWater)),xn(!0)))}function ex(){E&&(cancelAnimationFrame(E.raf),clearTimeout(E.toastTimer),E.disposeBriefing?.(),E.disposeHangar?.(),E.camera?.dispose(),E.exploit?.(),window.removeEventListener("pagehide",E.saveOnExit),window.removeEventListener("keydown",E.keyHandler),document.removeEventListener("visibilitychange",E.visibilityHandler),E.sound.destroy(),E.world?.destroy(),E.root.replaceChildren(),E=null)}Oh.views.continuous={render:IM,destroy:ex};})();
/*! For license information please see continuous.js.LEGAL.txt */

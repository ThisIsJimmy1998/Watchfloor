(()=>{var Mm=0,Rf=1,Sm=2;var Jo=1,Ks=2,Na=3,Ts=0,kn=1,sn=2,is=0,As=1,ss=2,Cf=3,If=4,Fc=5,qs=100,Em=101,Tm=102,Am=103,Rm=104,Cm=200,Im=201,km=202,Pm=203,oc=204,lc=205,Lm=206,Dm=207,Nm=208,Om=209,Fm=210,Um=211,Bm=212,Uc=213,Bc=214,zc=0,Hc=1,Vc=2,Ir=3,Gc=4,$c=5,Wc=6,qc=7,kf=0,zm=1,Hm=2,Bi=0,Pf=1,Lf=2,Df=3,zi=4,Nf=5,Of=6,Ff=7;var Uf=300,Qs=301,Fr=302,Xc=303,Yc=304,Ko=306,wi=1e3,yi=1001,cc=1002,En=1003,Vm=1004;var Qo=1005;var tn=1006,jc=1007;var rs=1008;var Jn=1009,Bf=1010,zf=1011,Oa=1012,Zc=1013,Hi=1014,Ti=1015,as=1016,Jc=1017,Kc=1018,Fa=1020,Hf=35902,Vf=35899,Gf=1021,$f=1022,Ai=1023,Ki=1026,er=1027,tr=1028,Qc=1029,Ur=1030,ed=1031;var td=1033,el=33776,tl=33777,nl=33778,il=33779,nd=35840,id=35841,sd=35842,rd=35843,ad=36196,od=37492,ld=37496,cd=37488,dd=37489,hd=37490,fd=37491,pd=37808,ud=37809,md=37810,gd=37811,xd=37812,vd=37813,bd=37814,yd=37815,wd=37816,_d=37817,Md=37818,Sd=37819,Ed=37820,Td=37821,Ad=36492,Rd=36494,Cd=36495,Id=36283,kd=36284,Pd=36285,Ld=36286;var wo=2300,dc=2301,rc=2302,mf=2400,gf=2401,xf=2402;var Gm=3200;var Wf=0,$m=1,Is="",Ht="srgb",kr="srgb-linear",_o="linear",Lt="srgb";var Rr=7680;var vf=519,Wm=512,qm=513,Xm=514,Dd=515,Ym=516,jm=517,Nd=518,Zm=519,bf=35044,sl=35048;var qf="300 es",Fi=2e3,Mo=2001;function Xf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function j1(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function wa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Jm(){let n=wa("canvas");return n.style.display="block",n}var Wu={},_a=null;function Yf(...n){let e="THREE."+n.shift();_a?_a("log",e,...n):console.log(e,...n)}function ct(...n){let e="THREE."+n.shift();_a?_a("warn",e,...n):console.warn(e,...n)}function dt(...n){let e="THREE."+n.shift();_a?_a("error",e,...n):console.error(e,...n)}function Ma(...n){let e=n.join(" ");e in Wu||(Wu[e]=!0,ct(...n))}function Km(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Rs=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],qu=1234567,xo=Math.PI/180,Sa=180/Math.PI;function Br(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ln[n&255]+Ln[n>>8&255]+Ln[n>>16&255]+Ln[n>>24&255]+"-"+Ln[e&255]+Ln[e>>8&255]+"-"+Ln[e>>16&15|64]+Ln[e>>24&255]+"-"+Ln[t&63|128]+Ln[t>>8&255]+"-"+Ln[t>>16&255]+Ln[t>>24&255]+Ln[i&255]+Ln[i>>8&255]+Ln[i>>16&255]+Ln[i>>24&255]).toLowerCase()}function wt(n,e,t){return Math.max(e,Math.min(t,n))}function jf(n,e){return(n%e+e)%e}function Z1(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function J1(n,e,t){return n!==e?(t-n)/(e-n):0}function vo(n,e,t){return(1-t)*n+t*e}function K1(n,e,t,i){return vo(n,e,1-Math.exp(-t*i))}function Q1(n,e=1){return e-Math.abs(jf(n,e*2)-e)}function ex(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function tx(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function nx(n,e){return n+Math.floor(Math.random()*(e-n+1))}function ix(n,e){return n+Math.random()*(e-n)}function sx(n){return n*(.5-Math.random())}function rx(n){n!==void 0&&(qu=n);let e=qu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function ax(n){return n*xo}function ox(n){return n*Sa}function lx(n){return(n&n-1)===0&&n!==0}function cx(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function dx(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function hx(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),d=a((e+i)/2),h=r((e-i)/2),f=a((e-i)/2),p=r((i-e)/2),u=a((i-e)/2);switch(s){case"XYX":n.set(o*d,l*h,l*f,o*c);break;case"YZY":n.set(l*f,o*d,l*h,o*c);break;case"ZXZ":n.set(l*h,l*f,o*d,o*c);break;case"XZX":n.set(o*d,l*u,l*p,o*c);break;case"YXY":n.set(l*p,o*d,l*u,o*c);break;case"ZYZ":n.set(l*u,l*p,o*d,o*c);break;default:ct("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ba(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function zn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var jt={DEG2RAD:xo,RAD2DEG:Sa,generateUUID:Br,clamp:wt,euclideanModulo:jf,mapLinear:Z1,inverseLerp:J1,lerp:vo,damp:K1,pingpong:Q1,smoothstep:ex,smootherstep:tx,randInt:nx,randFloat:ix,randFloatSpread:sx,seededRandom:rx,degToRad:ax,radToDeg:ox,isPowerOfTwo:lx,ceilPowerOfTwo:cx,floorPowerOfTwo:dx,setQuaternionFromProperEuler:hx,normalize:zn,denormalize:ba},Fe=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=wt(this.x,e.x,t.x),this.y=wt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=wt(this.x,e,t),this.y=wt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(wt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(wt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},_i=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3],f=r[a+0],p=r[a+1],u=r[a+2],x=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(o>=1){e[t+0]=f,e[t+1]=p,e[t+2]=u,e[t+3]=x;return}if(h!==x||l!==f||c!==p||d!==u){let g=l*f+c*p+d*u+h*x;g<0&&(f=-f,p=-p,u=-u,x=-x,g=-g);let m=1-o;if(g<.9995){let v=Math.acos(g),y=Math.sin(v);m=Math.sin(m*v)/y,o=Math.sin(o*v)/y,l=l*m+f*o,c=c*m+p*o,d=d*m+u*o,h=h*m+x*o}else{l=l*m+f*o,c=c*m+p*o,d=d*m+u*o,h=h*m+x*o;let v=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=v,c*=v,d*=v,h*=v}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[a],f=r[a+1],p=r[a+2],u=r[a+3];return e[t]=o*u+d*h+l*p-c*f,e[t+1]=l*u+d*f+c*h-o*p,e[t+2]=c*u+d*p+o*f-l*h,e[t+3]=d*u-o*h-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(s/2),h=o(r/2),f=l(i/2),p=l(s/2),u=l(r/2);switch(a){case"XYZ":this._x=f*d*h+c*p*u,this._y=c*p*h-f*d*u,this._z=c*d*u+f*p*h,this._w=c*d*h-f*p*u;break;case"YXZ":this._x=f*d*h+c*p*u,this._y=c*p*h-f*d*u,this._z=c*d*u-f*p*h,this._w=c*d*h+f*p*u;break;case"ZXY":this._x=f*d*h-c*p*u,this._y=c*p*h+f*d*u,this._z=c*d*u+f*p*h,this._w=c*d*h-f*p*u;break;case"ZYX":this._x=f*d*h-c*p*u,this._y=c*p*h+f*d*u,this._z=c*d*u-f*p*h,this._w=c*d*h+f*p*u;break;case"YZX":this._x=f*d*h+c*p*u,this._y=c*p*h+f*d*u,this._z=c*d*u-f*p*h,this._w=c*d*h-f*p*u;break;case"XZY":this._x=f*d*h-c*p*u,this._y=c*p*h-f*d*u,this._z=c*d*u+f*p*h,this._w=c*d*h+f*p*u;break;default:ct("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],f=i+o+h;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>h){let p=2*Math.sqrt(1+i-o-h);this._w=(d-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>h){let p=2*Math.sqrt(1+o-i-h);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+d)/p}else{let p=2*Math.sqrt(1+h-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(wt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-i*c,this._z=r*d+a*c+i*l-s*o,this._w=a*d-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},G=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),d=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+l*c+a*h-o*d,this.y=i+l*d+o*c-r*h,this.z=s+l*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=wt(this.x,e.x,t.x),this.y=wt(this.y,e.y,t.y),this.z=wt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=wt(this.x,e,t),this.y=wt(this.y,e,t),this.z=wt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(wt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Vh.copy(this).projectOnVector(e),this.sub(Vh)}reflect(e){return this.sub(Vh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(wt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Vh=new G,Xu=new _i,xt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],f=i[2],p=i[5],u=i[8],x=s[0],g=s[3],m=s[6],v=s[1],y=s[4],b=s[7],_=s[2],M=s[5],R=s[8];return r[0]=a*x+o*v+l*_,r[3]=a*g+o*y+l*M,r[6]=a*m+o*b+l*R,r[1]=c*x+d*v+h*_,r[4]=c*g+d*y+h*M,r[7]=c*m+d*b+h*R,r[2]=f*x+p*v+u*_,r[5]=f*g+p*y+u*M,r[8]=f*m+p*b+u*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*r*d+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*a-o*c,f=o*l-d*r,p=c*r-a*l,u=t*h+i*f+s*p;if(u===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/u;return e[0]=h*x,e[1]=(s*c-d*i)*x,e[2]=(o*i-s*a)*x,e[3]=f*x,e[4]=(d*t-s*l)*x,e[5]=(s*r-o*t)*x,e[6]=p*x,e[7]=(i*l-c*t)*x,e[8]=(a*t-i*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Gh.makeScale(e,t)),this}rotate(e){return this.premultiply(Gh.makeRotation(-e)),this}translate(e,t){return this.premultiply(Gh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Gh=new xt,Yu=new xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ju=new xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function fx(){let n={enabled:!0,workingColorSpace:kr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Lt&&(s.r=Es(s.r),s.g=Es(s.g),s.b=Es(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Lt&&(s.r=ya(s.r),s.g=ya(s.g),s.b=ya(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Is?_o:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ma("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ma("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[kr]:{primaries:e,whitePoint:i,transfer:_o,toXYZ:Yu,fromXYZ:ju,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ht},outputColorSpaceConfig:{drawingBufferColorSpace:Ht}},[Ht]:{primaries:e,whitePoint:i,transfer:Lt,toXYZ:Yu,fromXYZ:ju,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ht}}}),n}var Tt=fx();function Es(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ya(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var ra,hc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ra===void 0&&(ra=wa("canvas")),ra.width=e.width,ra.height=e.height;let s=ra.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=ra}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=wa("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Es(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Es(t[i]/255)*255):t[i]=Es(t[i]);return{data:t,width:e.width,height:e.height}}else return ct("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},px=0,Ea=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:px++}),this.uuid=Br(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($h(s[a].image)):r.push($h(s[a]))}else r=$h(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function $h(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?hc.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(ct("Texture: Unable to serialize Texture."),{})}var ux=0,Wh=new G,Nn=class n extends Rs{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=yi,s=yi,r=tn,a=rs,o=Ai,l=Jn,c=n.DEFAULT_ANISOTROPY,d=Is){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ux++}),this.uuid=Br(),this.name="",this.source=new Ea(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Wh).x}get height(){return this.source.getSize(Wh).y}get depth(){return this.source.getSize(Wh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){ct(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ct(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Uf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case wi:e.x=e.x-Math.floor(e.x);break;case yi:e.x=e.x<0?0:1;break;case cc:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case wi:e.y=e.y-Math.floor(e.y);break;case yi:e.y=e.y<0?0:1;break;case cc:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Nn.DEFAULT_IMAGE=null;Nn.DEFAULT_MAPPING=Uf;Nn.DEFAULT_ANISOTROPY=1;var Qt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],d=l[4],h=l[8],f=l[1],p=l[5],u=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(d-f)<.01&&Math.abs(h-x)<.01&&Math.abs(u-g)<.01){if(Math.abs(d+f)<.1&&Math.abs(h+x)<.1&&Math.abs(u+g)<.1&&Math.abs(c+p+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,b=(p+1)/2,_=(m+1)/2,M=(d+f)/4,R=(h+x)/4,I=(u+g)/4;return y>b&&y>_?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=M/i,r=R/i):b>_?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=M/s,r=I/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=R/r,s=I/r),this.set(i,s,r,t),this}let v=Math.sqrt((g-u)*(g-u)+(h-x)*(h-x)+(f-d)*(f-d));return Math.abs(v)<.001&&(v=1),this.x=(g-u)/v,this.y=(h-x)/v,this.z=(f-d)/v,this.w=Math.acos((c+p+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=wt(this.x,e.x,t.x),this.y=wt(this.y,e.y,t.y),this.z=wt(this.z,e.z,t.z),this.w=wt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=wt(this.x,e,t),this.y=wt(this.y,e,t),this.z=wt(this.z,e,t),this.w=wt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(wt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fc=class extends Rs{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Qt(0,0,e,t),this.scissorTest=!1,this.viewport=new Qt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Nn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:tn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ea(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ii=class extends fc{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},So=class extends Nn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=En,this.minFilter=En,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var pc=class extends Nn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=En,this.minFilter=En,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var yn=class{constructor(e=new G(1/0,1/0,1/0),t=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Di.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Di.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Di.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Di):Di.fromBufferAttribute(r,a),Di.applyMatrix4(e.matrixWorld),this.expandByPoint(Di);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ll.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ll.copy(i.boundingBox)),Ll.applyMatrix4(e.matrixWorld),this.union(Ll)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Di),Di.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(lo),Dl.subVectors(this.max,lo),aa.subVectors(e.a,lo),oa.subVectors(e.b,lo),la.subVectors(e.c,lo),Bs.subVectors(oa,aa),zs.subVectors(la,oa),Sr.subVectors(aa,la);let t=[0,-Bs.z,Bs.y,0,-zs.z,zs.y,0,-Sr.z,Sr.y,Bs.z,0,-Bs.x,zs.z,0,-zs.x,Sr.z,0,-Sr.x,-Bs.y,Bs.x,0,-zs.y,zs.x,0,-Sr.y,Sr.x,0];return!qh(t,aa,oa,la,Dl)||(t=[1,0,0,0,1,0,0,0,1],!qh(t,aa,oa,la,Dl))?!1:(Nl.crossVectors(Bs,zs),t=[Nl.x,Nl.y,Nl.z],qh(t,aa,oa,la,Dl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Di).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Di).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ys[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ys[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ys[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ys[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ys[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ys[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ys[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ys[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ys),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ys=[new G,new G,new G,new G,new G,new G,new G,new G],Di=new G,Ll=new yn,aa=new G,oa=new G,la=new G,Bs=new G,zs=new G,Sr=new G,lo=new G,Dl=new G,Nl=new G,Er=new G;function qh(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Er.fromArray(n,r);let o=s.x*Math.abs(Er.x)+s.y*Math.abs(Er.y)+s.z*Math.abs(Er.z),l=e.dot(Er),c=t.dot(Er),d=i.dot(Er);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}var mx=new yn,co=new G,Xh=new G,Mi=class{constructor(e=new G,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):mx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;co.subVectors(e,this.center);let t=co.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(co,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Xh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(co.copy(e.center).add(Xh)),this.expandByPoint(co.copy(e.center).sub(Xh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ws=new G,Yh=new G,Ol=new G,Hs=new G,jh=new G,Fl=new G,Zh=new G,Ta=class{constructor(e=new G,t=new G(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ws)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ws.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ws.copy(this.origin).addScaledVector(this.direction,t),ws.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Yh.copy(e).add(t).multiplyScalar(.5),Ol.copy(t).sub(e).normalize(),Hs.copy(this.origin).sub(Yh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Ol),o=Hs.dot(this.direction),l=-Hs.dot(Ol),c=Hs.lengthSq(),d=Math.abs(1-a*a),h,f,p,u;if(d>0)if(h=a*l-o,f=a*o-l,u=r*d,h>=0)if(f>=-u)if(f<=u){let x=1/d;h*=x,f*=x,p=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f<=-u?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c):f<=u?(h=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Yh).addScaledVector(Ol,f),p}intersectSphere(e,t){ws.subVectors(e.center,this.origin);let i=ws.dot(this.direction),s=ws.dot(ws)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(r=(e.min.y-f.y)*d,a=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,a=(e.min.y-f.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ws)!==null}intersectTriangle(e,t,i,s,r){jh.subVectors(t,e),Fl.subVectors(i,e),Zh.crossVectors(jh,Fl);let a=this.direction.dot(Zh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Hs.subVectors(this.origin,e);let l=o*this.direction.dot(Fl.crossVectors(Hs,Fl));if(l<0)return null;let c=o*this.direction.dot(jh.cross(Hs));if(c<0||l+c>a)return null;let d=-o*Hs.dot(Zh);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Et=class n{constructor(e,t,i,s,r,a,o,l,c,d,h,f,p,u,x,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,d,h,f,p,u,x,g)}set(e,t,i,s,r,a,o,l,c,d,h,f,p,u,x,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=d,m[10]=h,m[14]=f,m[3]=p,m[7]=u,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/ca.setFromMatrixColumn(e,0).length(),r=1/ca.setFromMatrixColumn(e,1).length(),a=1/ca.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*d,p=a*h,u=o*d,x=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=p+u*c,t[5]=f-x*c,t[9]=-o*l,t[2]=x-f*c,t[6]=u+p*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*d,p=l*h,u=c*d,x=c*h;t[0]=f+x*o,t[4]=u*o-p,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=p*o-u,t[6]=x+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*d,p=l*h,u=c*d,x=c*h;t[0]=f-x*o,t[4]=-a*h,t[8]=u+p*o,t[1]=p+u*o,t[5]=a*d,t[9]=x-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*d,p=a*h,u=o*d,x=o*h;t[0]=l*d,t[4]=u*c-p,t[8]=f*c+x,t[1]=l*h,t[5]=x*c+f,t[9]=p*c-u,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,p=a*c,u=o*l,x=o*c;t[0]=l*d,t[4]=x-f*h,t[8]=u*h+p,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*h+u,t[10]=f-x*h}else if(e.order==="XZY"){let f=a*l,p=a*c,u=o*l,x=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=f*h+x,t[5]=a*d,t[9]=p*h-u,t[2]=u*h-p,t[6]=o*d,t[10]=x*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(gx,e,xx)}lookAt(e,t,i){let s=this.elements;return ti.subVectors(e,t),ti.lengthSq()===0&&(ti.z=1),ti.normalize(),Vs.crossVectors(i,ti),Vs.lengthSq()===0&&(Math.abs(i.z)===1?ti.x+=1e-4:ti.z+=1e-4,ti.normalize(),Vs.crossVectors(i,ti)),Vs.normalize(),Ul.crossVectors(ti,Vs),s[0]=Vs.x,s[4]=Ul.x,s[8]=ti.x,s[1]=Vs.y,s[5]=Ul.y,s[9]=ti.y,s[2]=Vs.z,s[6]=Ul.z,s[10]=ti.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],f=i[9],p=i[13],u=i[2],x=i[6],g=i[10],m=i[14],v=i[3],y=i[7],b=i[11],_=i[15],M=s[0],R=s[4],I=s[8],w=s[12],E=s[1],A=s[5],L=s[9],S=s[13],k=s[2],P=s[6],D=s[10],F=s[14],B=s[3],U=s[7],H=s[11],Y=s[15];return r[0]=a*M+o*E+l*k+c*B,r[4]=a*R+o*A+l*P+c*U,r[8]=a*I+o*L+l*D+c*H,r[12]=a*w+o*S+l*F+c*Y,r[1]=d*M+h*E+f*k+p*B,r[5]=d*R+h*A+f*P+p*U,r[9]=d*I+h*L+f*D+p*H,r[13]=d*w+h*S+f*F+p*Y,r[2]=u*M+x*E+g*k+m*B,r[6]=u*R+x*A+g*P+m*U,r[10]=u*I+x*L+g*D+m*H,r[14]=u*w+x*S+g*F+m*Y,r[3]=v*M+y*E+b*k+_*B,r[7]=v*R+y*A+b*P+_*U,r[11]=v*I+y*L+b*D+_*H,r[15]=v*w+y*S+b*F+_*Y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],f=e[10],p=e[14],u=e[3],x=e[7],g=e[11],m=e[15],v=l*p-c*f,y=o*p-c*h,b=o*f-l*h,_=a*p-c*d,M=a*f-l*d,R=a*h-o*d;return t*(x*v-g*y+m*b)-i*(u*v-g*_+m*M)+s*(u*y-x*_+m*R)-r*(u*b-x*M+g*R)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],f=e[10],p=e[11],u=e[12],x=e[13],g=e[14],m=e[15],v=h*g*c-x*f*c+x*l*p-o*g*p-h*l*m+o*f*m,y=u*f*c-d*g*c-u*l*p+a*g*p+d*l*m-a*f*m,b=d*x*c-u*h*c+u*o*p-a*x*p-d*o*m+a*h*m,_=u*h*l-d*x*l-u*o*f+a*x*f+d*o*g-a*h*g,M=t*v+i*y+s*b+r*_;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/M;return e[0]=v*R,e[1]=(x*f*r-h*g*r-x*s*p+i*g*p+h*s*m-i*f*m)*R,e[2]=(o*g*r-x*l*r+x*s*c-i*g*c-o*s*m+i*l*m)*R,e[3]=(h*l*r-o*f*r-h*s*c+i*f*c+o*s*p-i*l*p)*R,e[4]=y*R,e[5]=(d*g*r-u*f*r+u*s*p-t*g*p-d*s*m+t*f*m)*R,e[6]=(u*l*r-a*g*r-u*s*c+t*g*c+a*s*m-t*l*m)*R,e[7]=(a*f*r-d*l*r+d*s*c-t*f*c-a*s*p+t*l*p)*R,e[8]=b*R,e[9]=(u*h*r-d*x*r-u*i*p+t*x*p+d*i*m-t*h*m)*R,e[10]=(a*x*r-u*o*r+u*i*c-t*x*c-a*i*m+t*o*m)*R,e[11]=(d*o*r-a*h*r-d*i*c+t*h*c+a*i*p-t*o*p)*R,e[12]=_*R,e[13]=(d*x*s-u*h*s+u*i*f-t*x*f-d*i*g+t*h*g)*R,e[14]=(u*o*s-a*x*s-u*i*l+t*x*l+a*i*g-t*o*g)*R,e[15]=(a*h*s-d*o*s+d*i*l-t*h*l-a*i*f+t*o*f)*R,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+i,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,h=o+o,f=r*c,p=r*d,u=r*h,x=a*d,g=a*h,m=o*h,v=l*c,y=l*d,b=l*h,_=i.x,M=i.y,R=i.z;return s[0]=(1-(x+m))*_,s[1]=(p+b)*_,s[2]=(u-y)*_,s[3]=0,s[4]=(p-b)*M,s[5]=(1-(f+m))*M,s[6]=(g+v)*M,s[7]=0,s[8]=(u+y)*R,s[9]=(g-v)*R,s[10]=(1-(f+x))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=ca.set(s[0],s[1],s[2]).length(),a=ca.set(s[4],s[5],s[6]).length(),o=ca.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),Ni.copy(this);let c=1/r,d=1/a,h=1/o;return Ni.elements[0]*=c,Ni.elements[1]*=c,Ni.elements[2]*=c,Ni.elements[4]*=d,Ni.elements[5]*=d,Ni.elements[6]*=d,Ni.elements[8]*=h,Ni.elements[9]*=h,Ni.elements[10]*=h,t.setFromRotationMatrix(Ni),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=Fi,l=!1){let c=this.elements,d=2*r/(t-e),h=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),u,x;if(l)u=r/(a-r),x=a*r/(a-r);else if(o===Fi)u=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Mo)u=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=u,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=Fi,l=!1){let c=this.elements,d=2/(t-e),h=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),u,x;if(l)u=1/(a-r),x=a/(a-r);else if(o===Fi)u=-2/(a-r),x=-(a+r)/(a-r);else if(o===Mo)u=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=u,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ca=new G,Ni=new Et,gx=new G(0,0,0),xx=new G(1,1,1),Vs=new G,Ul=new G,ti=new G,Zu=new Et,Ju=new _i,si=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(wt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-wt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(wt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-wt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(wt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-wt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:ct("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Zu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Zu,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ju.setFromEuler(this),this.setFromQuaternion(Ju,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};si.DEFAULT_ORDER="XYZ";var Eo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},vx=0,Ku=new G,da=new _i,_s=new Et,Bl=new G,ho=new G,bx=new G,yx=new _i,Qu=new G(1,0,0),em=new G(0,1,0),tm=new G(0,0,1),nm={type:"added"},wx={type:"removed"},ha={type:"childadded",child:null},Jh={type:"childremoved",child:null},Tn=class n extends Rs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vx++}),this.uuid=Br(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new G,t=new si,i=new _i,s=new G(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Et},normalMatrix:{value:new xt}}),this.matrix=new Et,this.matrixWorld=new Et,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Eo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return da.setFromAxisAngle(e,t),this.quaternion.multiply(da),this}rotateOnWorldAxis(e,t){return da.setFromAxisAngle(e,t),this.quaternion.premultiply(da),this}rotateX(e){return this.rotateOnAxis(Qu,e)}rotateY(e){return this.rotateOnAxis(em,e)}rotateZ(e){return this.rotateOnAxis(tm,e)}translateOnAxis(e,t){return Ku.copy(e).applyQuaternion(this.quaternion),this.position.add(Ku.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Qu,e)}translateY(e){return this.translateOnAxis(em,e)}translateZ(e){return this.translateOnAxis(tm,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(_s.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Bl.copy(e):Bl.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),ho.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_s.lookAt(ho,Bl,this.up):_s.lookAt(Bl,ho,this.up),this.quaternion.setFromRotationMatrix(_s),s&&(_s.extractRotation(s.matrixWorld),da.setFromRotationMatrix(_s),this.quaternion.premultiply(da.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(dt("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(nm),ha.child=e,this.dispatchEvent(ha),ha.child=null):dt("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(wx),Jh.child=e,this.dispatchEvent(Jh),Jh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),_s.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),_s.multiply(e.parent.matrixWorld)),e.applyMatrix4(_s),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(nm),ha.child=e,this.dispatchEvent(ha),ha.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ho,e,bx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ho,yx,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),u=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),u.length>0&&(i.nodes=u)}return i.object=s,i;function a(o){let l=[];for(let c in o){let d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Tn.DEFAULT_UP=new G(0,1,0);Tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Oi=new G,Ms=new G,Kh=new G,Ss=new G,fa=new G,pa=new G,im=new G,Qh=new G,ef=new G,tf=new G,nf=new Qt,sf=new Qt,rf=new Qt,Ws=class n{constructor(e=new G,t=new G,i=new G){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Oi.subVectors(e,t),s.cross(Oi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Oi.subVectors(s,t),Ms.subVectors(i,t),Kh.subVectors(e,t);let a=Oi.dot(Oi),o=Oi.dot(Ms),l=Oi.dot(Kh),c=Ms.dot(Ms),d=Ms.dot(Kh),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,p=(c*l-o*d)*f,u=(a*d-o*l)*f;return r.set(1-p-u,u,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Ss)===null?!1:Ss.x>=0&&Ss.y>=0&&Ss.x+Ss.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,Ss)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ss.x),l.addScaledVector(a,Ss.y),l.addScaledVector(o,Ss.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return nf.setScalar(0),sf.setScalar(0),rf.setScalar(0),nf.fromBufferAttribute(e,t),sf.fromBufferAttribute(e,i),rf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(nf,r.x),a.addScaledVector(sf,r.y),a.addScaledVector(rf,r.z),a}static isFrontFacing(e,t,i,s){return Oi.subVectors(i,t),Ms.subVectors(e,t),Oi.cross(Ms).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Oi.subVectors(this.c,this.b),Ms.subVectors(this.a,this.b),Oi.cross(Ms).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;fa.subVectors(s,i),pa.subVectors(r,i),Qh.subVectors(e,i);let l=fa.dot(Qh),c=pa.dot(Qh);if(l<=0&&c<=0)return t.copy(i);ef.subVectors(e,s);let d=fa.dot(ef),h=pa.dot(ef);if(d>=0&&h<=d)return t.copy(s);let f=l*h-d*c;if(f<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(i).addScaledVector(fa,a);tf.subVectors(e,r);let p=fa.dot(tf),u=pa.dot(tf);if(u>=0&&p<=u)return t.copy(r);let x=p*c-l*u;if(x<=0&&c>=0&&u<=0)return o=c/(c-u),t.copy(i).addScaledVector(pa,o);let g=d*u-p*h;if(g<=0&&h-d>=0&&p-u>=0)return im.subVectors(r,s),o=(h-d)/(h-d+(p-u)),t.copy(s).addScaledVector(im,o);let m=1/(g+x+f);return a=x*m,o=f*m,t.copy(i).addScaledVector(fa,a).addScaledVector(pa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Qm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Gs={h:0,s:0,l:0},zl={h:0,s:0,l:0};function af(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var tt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ht){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Tt.workingColorSpace){if(e=jf(e,1),t=wt(t,0,1),i=wt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=af(a,r,e+1/3),this.g=af(a,r,e),this.b=af(a,r,e-1/3)}return Tt.colorSpaceToWorking(this,s),this}setStyle(e,t=Ht){function i(r){r!==void 0&&parseFloat(r)<1&&ct("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ct("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ct("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ht){let i=Qm[e.toLowerCase()];return i!==void 0?this.setHex(i,t):ct("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Es(e.r),this.g=Es(e.g),this.b=Es(e.b),this}copyLinearToSRGB(e){return this.r=ya(e.r),this.g=ya(e.g),this.b=ya(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ht){return Tt.workingToColorSpace(Dn.copy(this),e),Math.round(wt(Dn.r*255,0,255))*65536+Math.round(wt(Dn.g*255,0,255))*256+Math.round(wt(Dn.b*255,0,255))}getHexString(e=Ht){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Tt.workingColorSpace){Tt.workingToColorSpace(Dn.copy(this),t);let i=Dn.r,s=Dn.g,r=Dn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,d=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=d<=.5?h/(a+o):h/(2-a-o),a){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Tt.workingColorSpace){return Tt.workingToColorSpace(Dn.copy(this),t),e.r=Dn.r,e.g=Dn.g,e.b=Dn.b,e}getStyle(e=Ht){Tt.workingToColorSpace(Dn.copy(this),e);let t=Dn.r,i=Dn.g,s=Dn.b;return e!==Ht?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Gs),this.setHSL(Gs.h+e,Gs.s+t,Gs.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Gs),e.getHSL(zl);let i=vo(Gs.h,zl.h,t),s=vo(Gs.s,zl.s,t),r=vo(Gs.l,zl.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dn=new tt;tt.NAMES=Qm;var _x=0,Qi=class extends Rs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:_x++}),this.uuid=Br(),this.name="",this.type="Material",this.blending=As,this.side=Ts,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=oc,this.blendDst=lc,this.blendEquation=qs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new tt(0,0,0),this.blendAlpha=0,this.depthFunc=Ir,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=vf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Rr,this.stencilZFail=Rr,this.stencilZPass=Rr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){ct(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ct(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==As&&(i.blending=this.blending),this.side!==Ts&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==oc&&(i.blendSrc=this.blendSrc),this.blendDst!==lc&&(i.blendDst=this.blendDst),this.blendEquation!==qs&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ir&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==vf&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Rr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Rr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Rr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Hn=class extends Qi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.combine=kf,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var mn=new G,Hl=new Fe,Mx=0,bn=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Mx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=bf,this.updateRanges=[],this.gpuType=Ti,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Hl.fromBufferAttribute(this,t),Hl.applyMatrix3(e),this.setXY(t,Hl.x,Hl.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix3(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix4(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)mn.fromBufferAttribute(this,t),mn.applyNormalMatrix(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)mn.fromBufferAttribute(this,t),mn.transformDirection(e),this.setXYZ(t,mn.x,mn.y,mn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=ba(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=zn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ba(t,this.array)),t}setX(e,t){return this.normalized&&(t=zn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ba(t,this.array)),t}setY(e,t){return this.normalized&&(t=zn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ba(t,this.array)),t}setZ(e,t){return this.normalized&&(t=zn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ba(t,this.array)),t}setW(e,t){return this.normalized&&(t=zn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=zn(t,this.array),i=zn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=zn(t,this.array),i=zn(i,this.array),s=zn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=zn(t,this.array),i=zn(i,this.array),s=zn(s,this.array),r=zn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==bf&&(e.usage=this.usage),e}};var To=class extends bn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var Ao=class extends bn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var ot=class extends bn{constructor(e,t,i){super(new Float32Array(e),t,i)}},Sx=0,bi=new Et,of=new Tn,ua=new G,ni=new yn,fo=new yn,Sn=new G,Mt=class n extends Rs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Sx++}),this.uuid=Br(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Xf(e)?Ao:To)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new xt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return bi.makeRotationFromQuaternion(e),this.applyMatrix4(bi),this}rotateX(e){return bi.makeRotationX(e),this.applyMatrix4(bi),this}rotateY(e){return bi.makeRotationY(e),this.applyMatrix4(bi),this}rotateZ(e){return bi.makeRotationZ(e),this.applyMatrix4(bi),this}translate(e,t,i){return bi.makeTranslation(e,t,i),this.applyMatrix4(bi),this}scale(e,t,i){return bi.makeScale(e,t,i),this.applyMatrix4(bi),this}lookAt(e){return of.lookAt(e),of.updateMatrix(),this.applyMatrix4(of.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ua).negate(),this.translate(ua.x,ua.y,ua.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ot(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ct("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){dt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];ni.setFromBufferAttribute(r),this.morphTargetsRelative?(Sn.addVectors(this.boundingBox.min,ni.min),this.boundingBox.expandByPoint(Sn),Sn.addVectors(this.boundingBox.max,ni.max),this.boundingBox.expandByPoint(Sn)):(this.boundingBox.expandByPoint(ni.min),this.boundingBox.expandByPoint(ni.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&dt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){dt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(e){let i=this.boundingSphere.center;if(ni.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];fo.setFromBufferAttribute(o),this.morphTargetsRelative?(Sn.addVectors(ni.min,fo.min),ni.expandByPoint(Sn),Sn.addVectors(ni.max,fo.max),ni.expandByPoint(Sn)):(ni.expandByPoint(fo.min),ni.expandByPoint(fo.max))}ni.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)Sn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Sn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)Sn.fromBufferAttribute(o,c),l&&(ua.fromBufferAttribute(e,c),Sn.add(ua)),s=Math.max(s,i.distanceToSquared(Sn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&dt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){dt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new bn(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<i.count;I++)o[I]=new G,l[I]=new G;let c=new G,d=new G,h=new G,f=new Fe,p=new Fe,u=new Fe,x=new G,g=new G;function m(I,w,E){c.fromBufferAttribute(i,I),d.fromBufferAttribute(i,w),h.fromBufferAttribute(i,E),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,w),u.fromBufferAttribute(r,E),d.sub(c),h.sub(c),p.sub(f),u.sub(f);let A=1/(p.x*u.y-u.x*p.y);isFinite(A)&&(x.copy(d).multiplyScalar(u.y).addScaledVector(h,-p.y).multiplyScalar(A),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-u.x).multiplyScalar(A),o[I].add(x),o[w].add(x),o[E].add(x),l[I].add(g),l[w].add(g),l[E].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let I=0,w=v.length;I<w;++I){let E=v[I],A=E.start,L=E.count;for(let S=A,k=A+L;S<k;S+=3)m(e.getX(S+0),e.getX(S+1),e.getX(S+2))}let y=new G,b=new G,_=new G,M=new G;function R(I){_.fromBufferAttribute(s,I),M.copy(_);let w=o[I];y.copy(w),y.sub(_.multiplyScalar(_.dot(w))).normalize(),b.crossVectors(M,w);let A=b.dot(l[I])<0?-1:1;a.setXYZW(I,y.x,y.y,y.z,A)}for(let I=0,w=v.length;I<w;++I){let E=v[I],A=E.start,L=E.count;for(let S=A,k=A+L;S<k;S+=3)R(e.getX(S+0)),R(e.getX(S+1)),R(e.getX(S+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new bn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new G,r=new G,a=new G,o=new G,l=new G,c=new G,d=new G,h=new G;if(e)for(let f=0,p=e.count;f<p;f+=3){let u=e.getX(f+0),x=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,u),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,g),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(i,u),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,g),o.add(d),l.add(d),c.add(d),i.setXYZ(u,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),i.setXYZ(f+0,d.x,d.y,d.z),i.setXYZ(f+1,d.x,d.y,d.z),i.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Sn.fromBufferAttribute(e,t),Sn.normalize(),e.setXYZ(t,Sn.x,Sn.y,Sn.z)}toNonIndexed(){function e(o,l){let c=o.array,d=o.itemSize,h=o.normalized,f=new c.constructor(l.length*d),p=0,u=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*d;for(let m=0;m<d;m++)f[u++]=c[p++]}return new bn(f,d,h)}if(this.index===null)return ct("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let d=0,h=c.length;d<h;d++){let f=c[d],p=e(f,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,f=c.length;h<f;h++){let p=c[h];d.push(p.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],h=r[c];for(let f=0,p=h.length;f<p;f++)d.push(h[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,d=a.length;c<d;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},sm=new Et,Tr=new Ta,Vl=new Mi,rm=new G,Gl=new G,$l=new G,Wl=new G,lf=new G,ql=new G,am=new G,Xl=new G,ft=class extends Tn{constructor(e=new Mt,t=new Hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){ql.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=o[l],h=r[l];d!==0&&(lf.fromBufferAttribute(h,e),a?ql.addScaledVector(lf,d):ql.addScaledVector(lf.sub(t),d))}t.add(ql)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Vl.copy(i.boundingSphere),Vl.applyMatrix4(r),Tr.copy(e.ray).recast(e.near),!(Vl.containsPoint(Tr.origin)===!1&&(Tr.intersectSphere(Vl,rm)===null||Tr.origin.distanceToSquared(rm)>(e.far-e.near)**2))&&(sm.copy(r).invert(),Tr.copy(e.ray).applyMatrix4(sm),!(i.boundingBox!==null&&Tr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Tr)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let u=0,x=f.length;u<x;u++){let g=f[u],m=a[g.materialIndex],v=Math.max(g.start,p.start),y=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let b=v,_=y;b<_;b+=3){let M=o.getX(b),R=o.getX(b+1),I=o.getX(b+2);s=Yl(this,m,e,i,c,d,h,M,R,I),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let u=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=u,m=x;g<m;g+=3){let v=o.getX(g),y=o.getX(g+1),b=o.getX(g+2);s=Yl(this,a,e,i,c,d,h,v,y,b),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let u=0,x=f.length;u<x;u++){let g=f[u],m=a[g.materialIndex],v=Math.max(g.start,p.start),y=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let b=v,_=y;b<_;b+=3){let M=b,R=b+1,I=b+2;s=Yl(this,m,e,i,c,d,h,M,R,I),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let u=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let g=u,m=x;g<m;g+=3){let v=g,y=g+1,b=g+2;s=Yl(this,a,e,i,c,d,h,v,y,b),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Ex(n,e,t,i,s,r,a,o){let l;if(e.side===kn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===Ts,o),l===null)return null;Xl.copy(o),Xl.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Xl);return c<t.near||c>t.far?null:{distance:c,point:Xl.clone(),object:n}}function Yl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Gl),n.getVertexPosition(l,$l),n.getVertexPosition(c,Wl);let d=Ex(n,e,t,i,Gl,$l,Wl,am);if(d){let h=new G;Ws.getBarycoord(am,Gl,$l,Wl,h),s&&(d.uv=Ws.getInterpolatedAttribute(s,o,l,c,h,new Fe)),r&&(d.uv1=Ws.getInterpolatedAttribute(r,o,l,c,h,new Fe)),a&&(d.normal=Ws.getInterpolatedAttribute(a,o,l,c,h,new G),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new G,materialIndex:0};Ws.getNormal(Gl,$l,Wl,f.normal),d.face=f,d.barycoord=h}return d}var es=class n extends Mt{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],d=[],h=[],f=0,p=0;u("z","y","x",-1,-1,i,t,e,a,r,0),u("z","y","x",1,-1,i,t,-e,a,r,1),u("x","z","y",1,1,e,i,t,s,a,2),u("x","z","y",1,-1,e,i,-t,s,a,3),u("x","y","z",1,-1,e,t,i,s,r,4),u("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new ot(c,3)),this.setAttribute("normal",new ot(d,3)),this.setAttribute("uv",new ot(h,2));function u(x,g,m,v,y,b,_,M,R,I,w){let E=b/R,A=_/I,L=b/2,S=_/2,k=M/2,P=R+1,D=I+1,F=0,B=0,U=new G;for(let H=0;H<D;H++){let Y=H*A-S;for(let ve=0;ve<P;ve++){let X=ve*E-L;U[x]=X*v,U[g]=Y*y,U[m]=k,c.push(U.x,U.y,U.z),U[x]=0,U[g]=0,U[m]=M>0?1:-1,d.push(U.x,U.y,U.z),h.push(ve/R),h.push(1-H/I),F+=1}}for(let H=0;H<I;H++)for(let Y=0;Y<R;Y++){let ve=f+Y+P*H,X=f+Y+P*(H+1),oe=f+(Y+1)+P*(H+1),Ee=f+(Y+1)+P*H;l.push(ve,X,Ee),l.push(X,oe,Ee),B+=6}o.addGroup(p,B,w),p+=B,f+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function zr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(ct("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function On(n){let e={};for(let t=0;t<n.length;t++){let i=zr(n[t]);for(let s in i)e[s]=i[s]}return e}function Tx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Zf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Tt.workingColorSpace}var e0={clone:zr,merge:On},Ax=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Rx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nn=class extends Qi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ax,this.fragmentShader=Rx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=zr(e.uniforms),this.uniformsGroups=Tx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},Ro=class extends Tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Et,this.projectionMatrix=new Et,this.projectionMatrixInverse=new Et,this.coordinateSystem=Fi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},$s=new G,om=new Fe,lm=new Fe,Yt=class extends Ro{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Sa*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Sa*2*Math.atan(Math.tan(xo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){$s.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set($s.x,$s.y).multiplyScalar(-e/$s.z),$s.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set($s.x,$s.y).multiplyScalar(-e/$s.z)}getViewSize(e,t){return this.getViewBounds(e,om,lm),t.subVectors(lm,om)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xo*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ma=-90,ga=1,uc=class extends Tn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Yt(ma,ga,e,t);s.layers=this.layers,this.add(s);let r=new Yt(ma,ga,e,t);r.layers=this.layers,this.add(r);let a=new Yt(ma,ga,e,t);a.layers=this.layers,this.add(a);let o=new Yt(ma,ga,e,t);o.layers=this.layers,this.add(o);let l=new Yt(ma,ga,e,t);l.layers=this.layers,this.add(l);let c=new Yt(ma,ga,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Fi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Mo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,d]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),u=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,f,p),e.xr.enabled=u,i.texture.needsPMREMUpdate=!0}},Co=class extends Nn{constructor(e=[],t=Qs,i,s,r,a,o,l,c,d){super(e,t,i,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Io=class extends ii{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Co(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new es(5,5,5),r=new nn({name:"CubemapFromEquirect",uniforms:zr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:kn,blending:is});r.uniforms.tEquirect.value=t;let a=new ft(s,r),o=t.minFilter;return t.minFilter===rs&&(t.minFilter=tn),new uc(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},_t=class extends Tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Cx={type:"move"},Aa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new G,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new G),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new G,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new G),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,i),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=d.position.distanceTo(h.position),p=.02,u=.005;c.inputState.pinching&&f>p+u?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-u&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Cx)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new _t;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var ko=class n{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new tt(e),this.near=t,this.far=i}clone(){return new n(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Si=class extends Tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new si,this.environmentIntensity=1,this.environmentRotation=new si,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var ts=class extends Nn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=En,d=En,h,f){super(null,a,o,l,c,d,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Po=class extends bn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},xa=new Et,cm=new Et,jl=[],dm=new yn,Ix=new Et,po=new ft,uo=new Mi,Lo=class extends ft{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Po(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Ix)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new yn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,xa),dm.copy(e.boundingBox).applyMatrix4(xa),this.boundingBox.union(dm)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Mi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,xa),uo.copy(e.boundingSphere).applyMatrix4(xa),this.boundingSphere.union(uo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(po.geometry=this.geometry,po.material=this.material,po.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),uo.copy(this.boundingSphere),uo.applyMatrix4(i),e.ray.intersectsSphere(uo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,xa),cm.multiplyMatrices(i,xa),po.matrixWorld=cm,po.raycast(e,jl);for(let a=0,o=jl.length;a<o;a++){let l=jl[a];l.instanceId=r,l.object=this,t.push(l)}jl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Po(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ts(new Float32Array(s*this.count),s,this.count,tr,Ti));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},cf=new G,kx=new G,Px=new xt,Ji=class{constructor(e=new G(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=cf.subVectors(i,t).cross(kx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(cf),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Px.getNormalMatrix(e),s=this.coplanarPoint(cf).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ar=new Mi,Lx=new Fe(.5,.5),Zl=new G,Ra=class{constructor(e=new Ji,t=new Ji,i=new Ji,s=new Ji,r=new Ji,a=new Ji){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Fi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],h=r[5],f=r[6],p=r[7],u=r[8],x=r[9],g=r[10],m=r[11],v=r[12],y=r[13],b=r[14],_=r[15];if(s[0].setComponents(c-a,p-d,m-u,_-v).normalize(),s[1].setComponents(c+a,p+d,m+u,_+v).normalize(),s[2].setComponents(c+o,p+h,m+x,_+y).normalize(),s[3].setComponents(c-o,p-h,m-x,_-y).normalize(),i)s[4].setComponents(l,f,g,b).normalize(),s[5].setComponents(c-l,p-f,m-g,_-b).normalize();else if(s[4].setComponents(c-l,p-f,m-g,_-b).normalize(),t===Fi)s[5].setComponents(c+l,p+f,m+g,_+b).normalize();else if(t===Mo)s[5].setComponents(l,f,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ar.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ar.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ar)}intersectsSprite(e){Ar.center.set(0,0,0);let t=Lx.distanceTo(e.center);return Ar.radius=.7071067811865476+t,Ar.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ar)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Zl.x=s.normal.x>0?e.max.x:e.min.x,Zl.y=s.normal.y>0?e.max.y:e.min.y,Zl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Zl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ri=class extends Qi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new tt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},mc=new G,gc=new G,hm=new Et,mo=new Ta,Jl=new Mi,df=new G,fm=new G,ns=class extends Tn{constructor(e=new Mt,t=new ri){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)mc.fromBufferAttribute(t,s-1),gc.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=mc.distanceTo(gc);e.setAttribute("lineDistance",new ot(i,1))}else ct("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Jl.copy(i.boundingSphere),Jl.applyMatrix4(s),Jl.radius+=r,e.ray.intersectsSphere(Jl)===!1)return;hm.copy(s).invert(),mo.copy(e.ray).applyMatrix4(hm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=i.index,f=i.attributes.position;if(d!==null){let p=Math.max(0,a.start),u=Math.min(d.count,a.start+a.count);for(let x=p,g=u-1;x<g;x+=c){let m=d.getX(x),v=d.getX(x+1),y=Kl(this,e,mo,l,m,v,x);y&&t.push(y)}if(this.isLineLoop){let x=d.getX(u-1),g=d.getX(p),m=Kl(this,e,mo,l,x,g,u-1);m&&t.push(m)}}else{let p=Math.max(0,a.start),u=Math.min(f.count,a.start+a.count);for(let x=p,g=u-1;x<g;x+=c){let m=Kl(this,e,mo,l,x,x+1,x);m&&t.push(m)}if(this.isLineLoop){let x=Kl(this,e,mo,l,u-1,p,u-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Kl(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(mc.fromBufferAttribute(o,s),gc.fromBufferAttribute(o,r),t.distanceSqToSegment(mc,gc,df,fm)>i)return;df.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(df);if(!(c<e.near||c>e.far))return{distance:c,point:fm.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var pm=new G,um=new G,Do=class extends ns{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)pm.fromBufferAttribute(t,s),um.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+pm.distanceTo(um);e.setAttribute("lineDistance",new ot(i,1))}else ct("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ca=class extends Qi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new tt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},mm=new Et,yf=new Ta,Ql=new Mi,ec=new G,No=class extends Tn{constructor(e=new Mt,t=new Ca){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ql.copy(i.boundingSphere),Ql.applyMatrix4(s),Ql.radius+=r,e.ray.intersectsSphere(Ql)===!1)return;mm.copy(s).invert(),yf.copy(e.ray).applyMatrix4(mm);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,h=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let u=f,x=p;u<x;u++){let g=c.getX(u);ec.fromBufferAttribute(h,g),gm(ec,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let u=f,x=p;u<x;u++)ec.fromBufferAttribute(h,u),gm(ec,u,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function gm(n,e,t,i,s,r,a){let o=yf.distanceSqToPoint(n);if(o<t){let l=new G;yf.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Vn=class extends Nn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Xs=class extends Nn{constructor(e,t,i=Hi,s,r,a,o=En,l=En,c,d=Ki,h=1){if(d!==Ki&&d!==er)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ea(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},xc=class extends Xs{constructor(e,t=Hi,i=Qs,s,r,a=En,o=En,l,c=Ki){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,s,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Oo=class extends Nn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Fo=class n extends Mt{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],d=t/2,h=Math.PI/2*e,f=t,p=2*h+f,u=i*2+r,x=s+1,g=new G,m=new G;for(let v=0;v<=u;v++){let y=0,b=0,_=0,M=0;if(v<=i){let w=v/i,E=w*Math.PI/2;b=-d-e*Math.cos(E),_=e*Math.sin(E),M=-e*Math.cos(E),y=w*h}else if(v<=i+r){let w=(v-i)/r;b=-d+w*t,_=e,M=0,y=h+w*f}else{let w=(v-i-r)/i,E=w*Math.PI/2;b=d+e*Math.sin(E),_=e*Math.cos(E),M=e*Math.sin(E),y=h+f+w*h}let R=Math.max(0,Math.min(1,y/p)),I=0;v===0?I=.5/s:v===u&&(I=-.5/s);for(let w=0;w<=s;w++){let E=w/s,A=E*Math.PI*2,L=Math.sin(A),S=Math.cos(A);m.x=-_*S,m.y=b,m.z=_*L,o.push(m.x,m.y,m.z),g.set(-_*S,M,_*L),g.normalize(),l.push(g.x,g.y,g.z),c.push(E+I,R)}if(v>0){let w=(v-1)*x;for(let E=0;E<s;E++){let A=w+E,L=w+E+1,S=v*x+E,k=v*x+E+1;a.push(A,L,S),a.push(L,k,S)}}}this.setIndex(a),this.setAttribute("position",new ot(o,3)),this.setAttribute("normal",new ot(l,3)),this.setAttribute("uv",new ot(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},Uo=class n extends Mt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new G,d=new Fe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,f=3;h<=t;h++,f+=3){let p=i+h/t*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[f]/e+1)/2,d.y=(a[f+1]/e+1)/2,l.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new ot(a,3)),this.setAttribute("normal",new ot(o,3)),this.setAttribute("uv",new ot(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ys=class n extends Mt{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],f=[],p=[],u=0,x=[],g=i/2,m=0;v(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(d),this.setAttribute("position",new ot(h,3)),this.setAttribute("normal",new ot(f,3)),this.setAttribute("uv",new ot(p,2));function v(){let b=new G,_=new G,M=0,R=(t-e)/i;for(let I=0;I<=r;I++){let w=[],E=I/r,A=E*(t-e)+e;for(let L=0;L<=s;L++){let S=L/s,k=S*l+o,P=Math.sin(k),D=Math.cos(k);_.x=A*P,_.y=-E*i+g,_.z=A*D,h.push(_.x,_.y,_.z),b.set(P,R,D).normalize(),f.push(b.x,b.y,b.z),p.push(S,1-E),w.push(u++)}x.push(w)}for(let I=0;I<s;I++)for(let w=0;w<r;w++){let E=x[w][I],A=x[w+1][I],L=x[w+1][I+1],S=x[w][I+1];(e>0||w!==0)&&(d.push(E,A,S),M+=3),(t>0||w!==r-1)&&(d.push(A,L,S),M+=3)}c.addGroup(m,M,0),m+=M}function y(b){let _=u,M=new Fe,R=new G,I=0,w=b===!0?e:t,E=b===!0?1:-1;for(let L=1;L<=s;L++)h.push(0,g*E,0),f.push(0,E,0),p.push(.5,.5),u++;let A=u;for(let L=0;L<=s;L++){let k=L/s*l+o,P=Math.cos(k),D=Math.sin(k);R.x=w*D,R.y=g*E,R.z=w*P,h.push(R.x,R.y,R.z),f.push(0,E,0),M.x=P*.5+.5,M.y=D*.5*E+.5,p.push(M.x,M.y),u++}for(let L=0;L<s;L++){let S=_+L,k=A+L;b===!0?d.push(k,k+1,S):d.push(k+1,k,S),I+=3}c.addGroup(m,I,b===!0?1:2),m+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Bo=class n extends Ys{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ai=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ct("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let d=i[s],f=i[s+1]-d,p=(a-d)/f;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Fe:new G);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new G,s=[],r=[],a=[],o=new G,l=new Et;for(let p=0;p<=e;p++){let u=p/e;s[p]=this.getTangentAt(u,new G)}r[0]=new G,a[0]=new G;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let u=Math.acos(wt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,u))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(wt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let u=1;u<=e;u++)r[u].applyMatrix4(l.makeRotationAxis(s[u],p*u)),a[u].crossVectors(s[u],r[u])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ia=class extends ai{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Fe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*d-p*h+this.aX,c=f*h+p*d+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},vc=class extends Ia{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Jf(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,h){let f=(a-r)/c-(o-r)/(c+d)+(o-a)/d,p=(o-a)/d-(l-a)/(d+h)+(l-o)/h;f*=d,p*=d,s(a,o,f,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var tc=new G,hf=new Jf,ff=new Jf,pf=new Jf,bc=class extends ai{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new G){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(tc.subVectors(s[0],s[1]).add(s[0]),c=tc);let h=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(tc.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=tc),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,u=Math.pow(c.distanceToSquared(h),p),x=Math.pow(h.distanceToSquared(f),p),g=Math.pow(f.distanceToSquared(d),p);x<1e-4&&(x=1),u<1e-4&&(u=x),g<1e-4&&(g=x),hf.initNonuniformCatmullRom(c.x,h.x,f.x,d.x,u,x,g),ff.initNonuniformCatmullRom(c.y,h.y,f.y,d.y,u,x,g),pf.initNonuniformCatmullRom(c.z,h.z,f.z,d.z,u,x,g)}else this.curveType==="catmullrom"&&(hf.initCatmullRom(c.x,h.x,f.x,d.x,this.tension),ff.initCatmullRom(c.y,h.y,f.y,d.y,this.tension),pf.initCatmullRom(c.z,h.z,f.z,d.z,this.tension));return i.set(hf.calc(l),ff.calc(l),pf.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new G().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function xm(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function Dx(n,e){let t=1-n;return t*t*e}function Nx(n,e){return 2*(1-n)*n*e}function Ox(n,e){return n*n*e}function bo(n,e,t,i){return Dx(n,e)+Nx(n,t)+Ox(n,i)}function Fx(n,e){let t=1-n;return t*t*t*e}function Ux(n,e){let t=1-n;return 3*t*t*n*e}function Bx(n,e){return 3*(1-n)*n*n*e}function zx(n,e){return n*n*n*e}function yo(n,e,t,i,s){return Fx(n,e)+Ux(n,t)+Bx(n,i)+zx(n,s)}var zo=class extends ai{constructor(e=new Fe,t=new Fe,i=new Fe,s=new Fe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Fe){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yo(e,s.x,r.x,a.x,o.x),yo(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},yc=class extends ai{constructor(e=new G,t=new G,i=new G,s=new G){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new G){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(yo(e,s.x,r.x,a.x,o.x),yo(e,s.y,r.y,a.y,o.y),yo(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ho=class extends ai{constructor(e=new Fe,t=new Fe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Fe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Fe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wc=class extends ai{constructor(e=new G,t=new G){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new G){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vo=class extends ai{constructor(e=new Fe,t=new Fe,i=new Fe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Fe){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(bo(e,s.x,r.x,a.x),bo(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},_c=class extends ai{constructor(e=new G,t=new G,i=new G){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new G){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(bo(e,s.x,r.x,a.x),bo(e,s.y,r.y,a.y),bo(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Go=class extends ai{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Fe){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return i.set(xm(o,l.x,c.x,d.x,h.x),xm(o,l.y,c.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Fe().fromArray(s))}return this}},wf=Object.freeze({__proto__:null,ArcCurve:vc,CatmullRomCurve3:bc,CubicBezierCurve:zo,CubicBezierCurve3:yc,EllipseCurve:Ia,LineCurve:Ho,LineCurve3:wc,QuadraticBezierCurve:Vo,QuadraticBezierCurve3:_c,SplineCurve:Go}),Mc=class extends ai{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new wf[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let d=l[c];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new wf[s.type]().fromJSON(s))}return this}},$o=class extends Mc{constructor(e){super(),this.type="Path",this.currentPoint=new Fe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Ho(this.currentPoint.clone(),new Fe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Vo(this.currentPoint.clone(),new Fe(e,t),new Fe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new zo(this.currentPoint.clone(),new Fe(e,t),new Fe(i,s),new Fe(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Go(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new Ia(e,t,i,s,r,a,o,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},js=class extends $o{constructor(e){super(e),this.uuid=Br(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new $o().fromJSON(s))}return this}};function Hx(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=t0(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=qx(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let d=o,h=l;for(let f=t;f<s;f+=t){let p=n[f],u=n[f+1];p<o&&(o=p),u<l&&(l=u),p>d&&(d=p),u>h&&(h=u)}c=Math.max(d-o,h-l),c=c!==0?32767/c:0}return Wo(r,a,t,o,l,c,0),a}function t0(n,e,t,i,s){let r;if(s===iv(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=vm(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=vm(a/i|0,n[a],n[a+1],r);return r&&ka(r,r.next)&&(Xo(r),r=r.next),r}function Pr(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(ka(t,t.next)||Kt(t.prev,t,t.next)===0)){if(Xo(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Wo(n,e,t,i,s,r,a){if(!n)return;!a&&r&&Jx(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?Gx(n,i,s,r):Vx(n)){e.push(l.i,n.i,c.i),Xo(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=$x(Pr(n),e),Wo(n,e,t,i,s,r,2)):a===2&&Wx(n,e,t,i,s,r):Wo(Pr(n),e,t,i,s,r,1);break}}}function Vx(n){let e=n.prev,t=n,i=n.next;if(Kt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,d=Math.min(s,r,a),h=Math.min(o,l,c),f=Math.max(s,r,a),p=Math.max(o,l,c),u=i.next;for(;u!==e;){if(u.x>=d&&u.x<=f&&u.y>=h&&u.y<=p&&go(s,o,r,l,a,c,u.x,u.y)&&Kt(u.prev,u,u.next)>=0)return!1;u=u.next}return!0}function Gx(n,e,t,i){let s=n.prev,r=n,a=n.next;if(Kt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,d=s.y,h=r.y,f=a.y,p=Math.min(o,l,c),u=Math.min(d,h,f),x=Math.max(o,l,c),g=Math.max(d,h,f),m=_f(p,u,e,t,i),v=_f(x,g,e,t,i),y=n.prevZ,b=n.nextZ;for(;y&&y.z>=m&&b&&b.z<=v;){if(y.x>=p&&y.x<=x&&y.y>=u&&y.y<=g&&y!==s&&y!==a&&go(o,d,l,h,c,f,y.x,y.y)&&Kt(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=x&&b.y>=u&&b.y<=g&&b!==s&&b!==a&&go(o,d,l,h,c,f,b.x,b.y)&&Kt(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=m;){if(y.x>=p&&y.x<=x&&y.y>=u&&y.y<=g&&y!==s&&y!==a&&go(o,d,l,h,c,f,y.x,y.y)&&Kt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=x&&b.y>=u&&b.y<=g&&b!==s&&b!==a&&go(o,d,l,h,c,f,b.x,b.y)&&Kt(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function $x(n,e){let t=n;do{let i=t.prev,s=t.next.next;!ka(i,s)&&i0(i,t,t.next,s)&&qo(i,s)&&qo(s,i)&&(e.push(i.i,t.i,s.i),Xo(t),Xo(t.next),t=n=s),t=t.next}while(t!==n);return Pr(t)}function Wx(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&ev(a,o)){let l=s0(a,o);a=Pr(a,a.next),l=Pr(l,l.next),Wo(a,e,t,i,s,r,0),Wo(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function qx(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=t0(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Qx(c))}s.sort(Xx);for(let r=0;r<s.length;r++)t=Yx(s[r],t);return t}function Xx(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function Yx(n,e){let t=jx(n,e);if(!t)return e;let i=s0(t,n);return Pr(i,i.next),Pr(t,t.next)}function jx(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(ka(n,t))return t;do{if(ka(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let h=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&n0(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let h=Math.abs(s-t.y)/(i-t.x);qo(t,n)&&(h<d||h===d&&(t.x>a.x||t.x===a.x&&Zx(a,t)))&&(a=t,d=h)}t=t.next}while(t!==o);return a}function Zx(n,e){return Kt(n.prev,n,e.prev)<0&&Kt(e.next,n,n.next)<0}function Jx(n,e,t,i){let s=n;do s.z===0&&(s.z=_f(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Kx(s)}function Kx(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function _f(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Qx(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function n0(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function go(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&n0(n,e,t,i,s,r,a,o)}function ev(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!tv(n,e)&&(qo(n,e)&&qo(e,n)&&nv(n,e)&&(Kt(n.prev,n,e.prev)||Kt(n,e.prev,e))||ka(n,e)&&Kt(n.prev,n,n.next)>0&&Kt(e.prev,e,e.next)>0)}function Kt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function ka(n,e){return n.x===e.x&&n.y===e.y}function i0(n,e,t,i){let s=ic(Kt(n,e,t)),r=ic(Kt(n,e,i)),a=ic(Kt(t,i,n)),o=ic(Kt(t,i,e));return!!(s!==r&&a!==o||s===0&&nc(n,t,e)||r===0&&nc(n,i,e)||a===0&&nc(t,n,i)||o===0&&nc(t,e,i))}function nc(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function ic(n){return n>0?1:n<0?-1:0}function tv(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&i0(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function qo(n,e){return Kt(n.prev,n,n.next)<0?Kt(n,e,n.next)>=0&&Kt(n,n.prev,e)>=0:Kt(n,e,n.prev)<0||Kt(n,n.next,e)<0}function nv(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function s0(n,e){let t=Mf(n.i,n.x,n.y),i=Mf(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function vm(n,e,t,i){let s=Mf(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Xo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Mf(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function iv(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Sf=class{static triangulate(e,t,i=2){return Hx(e,t,i)}},Cr=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];bm(e),ym(i,e);let a=e.length;t.forEach(bm);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,ym(i,t[l]);let o=Sf.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function bm(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function ym(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var Lr=class n extends Mt{constructor(e=new js([new Fe(.5,.5),new Fe(-.5,.5),new Fe(-.5,-.5),new Fe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new ot(s,3)),this.setAttribute("uv",new ot(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,u=t.bevelSize!==void 0?t.bevelSize:p-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,m=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:sv,y,b=!1,_,M,R,I;if(m){y=m.getSpacedPoints(d),b=!0,f=!1;let K=m.isCatmullRomCurve3?m.closed:!1;_=m.computeFrenetFrames(d,K),M=new G,R=new G,I=new G}f||(g=0,p=0,u=0,x=0);let w=o.extractPoints(c),E=w.shape,A=w.holes;if(!Cr.isClockWise(E)){E=E.reverse();for(let K=0,xe=A.length;K<xe;K++){let ge=A[K];Cr.isClockWise(ge)&&(A[K]=ge.reverse())}}function S(K){let ge=10000000000000001e-36,Ce=K[0];for(let z=1;z<=K.length;z++){let Ve=z%K.length,Oe=K[Ve],te=Oe.x-Ce.x,re=Oe.y-Ce.y,N=te*te+re*re,C=Math.max(Math.abs(Oe.x),Math.abs(Oe.y),Math.abs(Ce.x),Math.abs(Ce.y)),q=ge*C*C;if(N<=q){K.splice(Ve,1),z--;continue}Ce=Oe}}S(E),A.forEach(S);let k=A.length,P=E;for(let K=0;K<k;K++){let xe=A[K];E=E.concat(xe)}function D(K,xe,ge){return xe||dt("ExtrudeGeometry: vec does not exist"),K.clone().addScaledVector(xe,ge)}let F=E.length;function B(K,xe,ge){let Ce,z,Ve,Oe=K.x-xe.x,te=K.y-xe.y,re=ge.x-K.x,N=ge.y-K.y,C=Oe*Oe+te*te,q=Oe*N-te*re;if(Math.abs(q)>Number.EPSILON){let le=Math.sqrt(C),_e=Math.sqrt(re*re+N*N),fe=xe.x-te/le,Ge=xe.y+Oe/le,Ne=ge.x-N/_e,Xe=ge.y+re/_e,lt=((Ne-fe)*N-(Xe-Ge)*re)/(Oe*N-te*re);Ce=fe+Oe*lt-K.x,z=Ge+te*lt-K.y;let Ie=Ce*Ce+z*z;if(Ie<=2)return new Fe(Ce,z);Ve=Math.sqrt(Ie/2)}else{let le=!1;Oe>Number.EPSILON?re>Number.EPSILON&&(le=!0):Oe<-Number.EPSILON?re<-Number.EPSILON&&(le=!0):Math.sign(te)===Math.sign(N)&&(le=!0),le?(Ce=-te,z=Oe,Ve=Math.sqrt(C)):(Ce=Oe,z=te,Ve=Math.sqrt(C/2))}return new Fe(Ce/Ve,z/Ve)}let U=[];for(let K=0,xe=P.length,ge=xe-1,Ce=K+1;K<xe;K++,ge++,Ce++)ge===xe&&(ge=0),Ce===xe&&(Ce=0),U[K]=B(P[K],P[ge],P[Ce]);let H=[],Y,ve=U.concat();for(let K=0,xe=k;K<xe;K++){let ge=A[K];Y=[];for(let Ce=0,z=ge.length,Ve=z-1,Oe=Ce+1;Ce<z;Ce++,Ve++,Oe++)Ve===z&&(Ve=0),Oe===z&&(Oe=0),Y[Ce]=B(ge[Ce],ge[Ve],ge[Oe]);H.push(Y),ve=ve.concat(Y)}let X;if(g===0)X=Cr.triangulateShape(P,A);else{let K=[],xe=[];for(let ge=0;ge<g;ge++){let Ce=ge/g,z=p*Math.cos(Ce*Math.PI/2),Ve=u*Math.sin(Ce*Math.PI/2)+x;for(let Oe=0,te=P.length;Oe<te;Oe++){let re=D(P[Oe],U[Oe],Ve);de(re.x,re.y,-z),Ce===0&&K.push(re)}for(let Oe=0,te=k;Oe<te;Oe++){let re=A[Oe];Y=H[Oe];let N=[];for(let C=0,q=re.length;C<q;C++){let le=D(re[C],Y[C],Ve);de(le.x,le.y,-z),Ce===0&&N.push(le)}Ce===0&&xe.push(N)}}X=Cr.triangulateShape(K,xe)}let oe=X.length,Ee=u+x;for(let K=0;K<F;K++){let xe=f?D(E[K],ve[K],Ee):E[K];b?(R.copy(_.normals[0]).multiplyScalar(xe.x),M.copy(_.binormals[0]).multiplyScalar(xe.y),I.copy(y[0]).add(R).add(M),de(I.x,I.y,I.z)):de(xe.x,xe.y,0)}for(let K=1;K<=d;K++)for(let xe=0;xe<F;xe++){let ge=f?D(E[xe],ve[xe],Ee):E[xe];b?(R.copy(_.normals[K]).multiplyScalar(ge.x),M.copy(_.binormals[K]).multiplyScalar(ge.y),I.copy(y[K]).add(R).add(M),de(I.x,I.y,I.z)):de(ge.x,ge.y,h/d*K)}for(let K=g-1;K>=0;K--){let xe=K/g,ge=p*Math.cos(xe*Math.PI/2),Ce=u*Math.sin(xe*Math.PI/2)+x;for(let z=0,Ve=P.length;z<Ve;z++){let Oe=D(P[z],U[z],Ce);de(Oe.x,Oe.y,h+ge)}for(let z=0,Ve=A.length;z<Ve;z++){let Oe=A[z];Y=H[z];for(let te=0,re=Oe.length;te<re;te++){let N=D(Oe[te],Y[te],Ce);b?de(N.x,N.y+y[d-1].y,y[d-1].x+ge):de(N.x,N.y,h+ge)}}}j(),Z();function j(){let K=s.length/3;if(f){let xe=0,ge=F*xe;for(let Ce=0;Ce<oe;Ce++){let z=X[Ce];he(z[2]+ge,z[1]+ge,z[0]+ge)}xe=d+g*2,ge=F*xe;for(let Ce=0;Ce<oe;Ce++){let z=X[Ce];he(z[0]+ge,z[1]+ge,z[2]+ge)}}else{for(let xe=0;xe<oe;xe++){let ge=X[xe];he(ge[2],ge[1],ge[0])}for(let xe=0;xe<oe;xe++){let ge=X[xe];he(ge[0]+F*d,ge[1]+F*d,ge[2]+F*d)}}i.addGroup(K,s.length/3-K,0)}function Z(){let K=s.length/3,xe=0;W(P,xe),xe+=P.length;for(let ge=0,Ce=A.length;ge<Ce;ge++){let z=A[ge];W(z,xe),xe+=z.length}i.addGroup(K,s.length/3-K,1)}function W(K,xe){let ge=K.length;for(;--ge>=0;){let Ce=ge,z=ge-1;z<0&&(z=K.length-1);for(let Ve=0,Oe=d+g*2;Ve<Oe;Ve++){let te=F*Ve,re=F*(Ve+1),N=xe+Ce+te,C=xe+z+te,q=xe+z+re,le=xe+Ce+re;Re(N,C,q,le)}}}function de(K,xe,ge){l.push(K),l.push(xe),l.push(ge)}function he(K,xe,ge){be(K),be(xe),be(ge);let Ce=s.length/3,z=v.generateTopUV(i,s,Ce-3,Ce-2,Ce-1);Ae(z[0]),Ae(z[1]),Ae(z[2])}function Re(K,xe,ge,Ce){be(K),be(xe),be(Ce),be(xe),be(ge),be(Ce);let z=s.length/3,Ve=v.generateSideWallUV(i,s,z-6,z-3,z-2,z-1);Ae(Ve[0]),Ae(Ve[1]),Ae(Ve[3]),Ae(Ve[1]),Ae(Ve[2]),Ae(Ve[3])}function be(K){s.push(l[K*3+0]),s.push(l[K*3+1]),s.push(l[K*3+2])}function Ae(K){r.push(K.x),r.push(K.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return rv(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new wf[s.type]().fromJSON(s)),new n(i,e.options)}},sv={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],d=e[s*3+1];return[new Fe(r,a),new Fe(o,l),new Fe(c,d)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],d=e[i*3+1],h=e[i*3+2],f=e[s*3],p=e[s*3+1],u=e[s*3+2],x=e[r*3],g=e[r*3+1],m=e[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new Fe(a,1-l),new Fe(c,1-h),new Fe(f,1-u),new Fe(x,1-m)]:[new Fe(o,1-l),new Fe(d,1-h),new Fe(p,1-u),new Fe(g,1-m)]}};function rv(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var oi=class n extends Mt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,d=l+1,h=e/o,f=t/l,p=[],u=[],x=[],g=[];for(let m=0;m<d;m++){let v=m*f-a;for(let y=0;y<c;y++){let b=y*h-r;u.push(b,-v,0),x.push(0,0,1),g.push(y/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let v=0;v<o;v++){let y=v+c*m,b=v+c*(m+1),_=v+1+c*(m+1),M=v+1+c*m;p.push(y,b,M),p.push(b,_,M)}this.setIndex(p),this.setAttribute("position",new ot(u,3)),this.setAttribute("normal",new ot(x,3)),this.setAttribute("uv",new ot(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ui=class n extends Mt{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],d=[],h=e,f=(t-e)/s,p=new G,u=new Fe;for(let x=0;x<=s;x++){for(let g=0;g<=i;g++){let m=r+g/i*a;p.x=h*Math.cos(m),p.y=h*Math.sin(m),l.push(p.x,p.y,p.z),c.push(0,0,1),u.x=(p.x/t+1)/2,u.y=(p.y/t+1)/2,d.push(u.x,u.y)}h+=f}for(let x=0;x<s;x++){let g=x*(i+1);for(let m=0;m<i;m++){let v=m+g,y=v,b=v+i+1,_=v+i+2,M=v+1;o.push(y,b,M),o.push(b,_,M)}}this.setIndex(o),this.setAttribute("position",new ot(l,3)),this.setAttribute("normal",new ot(c,3)),this.setAttribute("uv",new ot(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var li=class n extends Mt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,d=[],h=new G,f=new G,p=[],u=[],x=[],g=[];for(let m=0;m<=i;m++){let v=[],y=m/i,b=0;m===0&&a===0?b=.5/t:m===i&&l===Math.PI&&(b=-.5/t);for(let _=0;_<=t;_++){let M=_/t;h.x=-e*Math.cos(s+M*r)*Math.sin(a+y*o),h.y=e*Math.cos(a+y*o),h.z=e*Math.sin(s+M*r)*Math.sin(a+y*o),u.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),g.push(M+b,1-y),v.push(c++)}d.push(v)}for(let m=0;m<i;m++)for(let v=0;v<t;v++){let y=d[m][v+1],b=d[m][v],_=d[m+1][v],M=d[m+1][v+1];(m!==0||a>0)&&p.push(y,b,M),(m!==i-1||l<Math.PI)&&p.push(b,_,M)}this.setIndex(p),this.setAttribute("position",new ot(u,3)),this.setAttribute("normal",new ot(x,3)),this.setAttribute("uv",new ot(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Dr=class n extends Mt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],d=new G,h=new G,f=new G;for(let p=0;p<=i;p++)for(let u=0;u<=s;u++){let x=u/s*r,g=p/i*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(x),h.y=(e+t*Math.cos(g))*Math.sin(x),h.z=t*Math.sin(g),o.push(h.x,h.y,h.z),d.x=e*Math.cos(x),d.y=e*Math.sin(x),f.subVectors(h,d).normalize(),l.push(f.x,f.y,f.z),c.push(u/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let u=1;u<=s;u++){let x=(s+1)*p+u-1,g=(s+1)*(p-1)+u-1,m=(s+1)*(p-1)+u,v=(s+1)*p+u;a.push(x,g,v),a.push(g,m,v)}this.setIndex(a),this.setAttribute("position",new ot(o,3)),this.setAttribute("normal",new ot(l,3)),this.setAttribute("uv",new ot(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Sc=class extends nn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},An=class extends Qi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Wf,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new si,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Ec=class extends Qi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Gm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Tc=class extends Qi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var Nr=class extends ri{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function sc(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var Or=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ac=class extends Or{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:mf,endingEnd:mf}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case gf:r=e,o=2*t-i;break;case xf:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case gf:a=e,l=2*i-t;break;case xf:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,u=(i-t)/(s-t),x=u*u,g=x*u,m=-f*g+2*f*x-f*u,v=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*u+1,y=(-1-p)*g+(1.5+p)*x+.5*u,b=p*g-p*x;for(let _=0;_!==o;++_)r[_]=m*a[d+_]+v*a[c+_]+y*a[l+_]+b*a[h+_];return r}},Rc=class extends Or{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(i-t)/(s-t),h=1-d;for(let f=0;f!==o;++f)r[f]=a[c+f]*h+a[l+f]*d;return r}},Cc=class extends Or{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ci=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=sc(t,this.TimeBufferType),this.values=sc(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:sc(e.times,Array),values:sc(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Cc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Rc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ac(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case wo:t=this.InterpolantFactoryMethodDiscrete;break;case dc:t=this.InterpolantFactoryMethodLinear;break;case rc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return ct("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return wo;case this.InterpolantFactoryMethodLinear:return dc;case this.InterpolantFactoryMethodSmooth:return rc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(dt("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(dt("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){dt("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){dt("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&j1(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){dt("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===rc,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{let h=o*i,f=h-i,p=h+i;for(let u=0;u!==i;++u){let x=t[h+u];if(x!==t[f+u]||x!==t[p+u]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};ci.prototype.ValueTypeName="";ci.prototype.TimeBufferType=Float32Array;ci.prototype.ValueBufferType=Float32Array;ci.prototype.DefaultInterpolation=dc;var Zs=class extends ci{constructor(e,t,i){super(e,t,i)}};Zs.prototype.ValueTypeName="bool";Zs.prototype.ValueBufferType=Array;Zs.prototype.DefaultInterpolation=wo;Zs.prototype.InterpolantFactoryMethodLinear=void 0;Zs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ic=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}};Ic.prototype.ValueTypeName="color";var kc=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}};kc.prototype.ValueTypeName="number";var Pc=class extends Or{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let d=c+o;c!==d;c+=4)_i.slerpFlat(r,0,a,c-o,a,c,l);return r}},Yo=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Pc(this.times,this.values,this.getValueSize(),e)}};Yo.prototype.ValueTypeName="quaternion";Yo.prototype.InterpolantFactoryMethodSmooth=void 0;var Js=class extends ci{constructor(e,t,i){super(e,t,i)}};Js.prototype.ValueTypeName="string";Js.prototype.ValueBufferType=Array;Js.prototype.DefaultInterpolation=wo;Js.prototype.InterpolantFactoryMethodLinear=void 0;Js.prototype.InterpolantFactoryMethodSmooth=void 0;var Lc=class extends ci{constructor(e,t,i,s){super(e,t,i,s)}};Lc.prototype.ValueTypeName="vector";var ac={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Dc=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,f=c.length;h<f;h+=2){let p=c[h],u=c[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return u}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},r0=new Dc,Pa=class{constructor(e){this.manager=e!==void 0?e:r0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Pa.DEFAULT_MATERIAL_NAME="__DEFAULT";var va=new WeakMap,Nc=class extends Pa{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=ac.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=va.get(a);h===void 0&&(h=[],va.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=wa("img");function l(){d(),t&&t(this);let h=va.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onLoad&&p.onLoad(this)}va.delete(this),r.manager.itemEnd(e)}function c(h){d(),s&&s(h),ac.remove(`image:${e}`);let f=va.get(this)||[];for(let p=0;p<f.length;p++){let u=f[p];u.onError&&u.onError(h)}va.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),ac.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var jo=class extends Pa{constructor(e){super(e)}load(e,t,i,s){let r=new Nn,a=new Nc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},La=class extends Tn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new tt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Cs=class extends La{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new tt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},uf=new Et,wm=new G,_m=new G,Ef=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.mapType=Jn,this.map=null,this.mapPass=null,this.matrix=new Et,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ra,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new Qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;wm.setFromMatrixPosition(e.matrixWorld),t.position.copy(wm),_m.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(_m),t.updateMatrixWorld(),uf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(uf,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(uf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Da=class extends Ro{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Tf=class extends Ef{constructor(){super(new Da(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ei=class extends La{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Tn.DEFAULT_UP),this.updateMatrix(),this.target=new Tn,this.shadow=new Tf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Zo=class extends La{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var Oc=class extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Kf="\\[\\]\\.:\\/",av=new RegExp("["+Kf+"]","g"),Qf="[^"+Kf+"]",ov="[^"+Kf.replace("\\.","")+"]",lv=/((?:WC+[\/:])*)/.source.replace("WC",Qf),cv=/(WCOD+)?/.source.replace("WCOD",ov),dv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Qf),hv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Qf),fv=new RegExp("^"+lv+cv+dv+hv+"$"),pv=["material","materials","bones","map"],Af=class{constructor(e,t,i){let s=i||Gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Gt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(av,"")}static parseTrackName(e){let t=fv.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);pv.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ct("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){dt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){dt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){dt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){dt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){dt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){dt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;dt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){dt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Gt.Composite=Af;Gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Gt.prototype.GetterByBindingType=[Gt.prototype._getValue_direct,Gt.prototype._getValue_array,Gt.prototype._getValue_arrayElement,Gt.prototype._getValue_toArray];Gt.prototype.SetterByBindingTypeAndVersioning=[[Gt.prototype._setValue_direct,Gt.prototype._setValue_direct_setNeedsUpdate,Gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_array,Gt.prototype._setValue_array_setNeedsUpdate,Gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_arrayElement,Gt.prototype._setValue_arrayElement_setNeedsUpdate,Gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_fromArray,Gt.prototype._setValue_fromArray_setNeedsUpdate,Gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var N3=new Float32Array(1);function ep(n,e,t,i){let s=uv(i);switch(t){case Gf:return n*e;case tr:return n*e/s.components*s.byteLength;case Qc:return n*e/s.components*s.byteLength;case Ur:return n*e*2/s.components*s.byteLength;case ed:return n*e*2/s.components*s.byteLength;case $f:return n*e*3/s.components*s.byteLength;case Ai:return n*e*4/s.components*s.byteLength;case td:return n*e*4/s.components*s.byteLength;case el:case tl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case nl:case il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case id:case rd:return Math.max(n,16)*Math.max(e,8)/4;case nd:case sd:return Math.max(n,8)*Math.max(e,8)/2;case ad:case od:case cd:case dd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ld:case hd:case fd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case pd:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case ud:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case md:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case gd:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case xd:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case vd:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case bd:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case yd:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case wd:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case _d:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Md:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Sd:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Ed:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Td:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Ad:case Rd:case Cd:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Id:case kd:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Pd:case Ld:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function uv(n){switch(n){case Jn:case Bf:return{byteLength:1,components:1};case Oa:case zf:case as:return{byteLength:2,components:1};case Jc:case Kc:return{byteLength:2,components:4};case Hi:case Zc:case Ti:return{byteLength:4,components:1};case Hf:case Vf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?ct("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function R0(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function gv(n){let e=new WeakMap;function t(o,l){let c=o.array,d=o.usage,h=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){let d=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,u)=>p.start-u.start);let f=0;for(let p=1;p<h.length;p++){let u=h[f],x=h[p];x.start<=u.start+u.count+1?u.count=Math.max(u.count,x.start+x.count-u.start):(++f,h[f]=x)}h.length=f+1;for(let p=0,u=h.length;p<u;p++){let x=h[p];n.bufferSubData(c,x.start*d.BYTES_PER_ELEMENT,d,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var xv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vv=`#ifdef USE_ALPHAHASH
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
#endif`,bv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,yv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,_v=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Mv=`#ifdef USE_AOMAP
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
#endif`,Sv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ev=`#ifdef USE_BATCHING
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
#endif`,Tv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Av=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Iv=`#ifdef USE_IRIDESCENCE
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
#endif`,kv=`#ifdef USE_BUMPMAP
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
#endif`,Pv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Lv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Dv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Nv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ov=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Fv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Uv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Bv=`#if defined( USE_COLOR_ALPHA )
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
#endif`,zv=`#define PI 3.141592653589793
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
} // validated`,Hv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Vv=`vec3 transformedNormal = objectNormal;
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
#endif`,Gv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,$v=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Wv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,qv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Xv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Yv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,jv=`#ifdef USE_ENVMAP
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
#endif`,Zv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Jv=`#ifdef USE_ENVMAP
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
#endif`,Kv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qv=`#ifdef USE_ENVMAP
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
#endif`,eb=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,tb=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,nb=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ib=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,sb=`#ifdef USE_GRADIENTMAP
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
}`,rb=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ab=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ob=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lb=`uniform bool receiveShadow;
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
#endif`,cb=`#ifdef USE_ENVMAP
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
#endif`,db=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,fb=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,pb=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ub=`PhysicalMaterial material;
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
#endif`,mb=`uniform sampler2D dfgLUT;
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
}`,gb=`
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
#endif`,xb=`#if defined( RE_IndirectDiffuse )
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
#endif`,vb=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,bb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,yb=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wb=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_b=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Mb=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Sb=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Eb=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Tb=`#if defined( USE_POINTS_UV )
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
#endif`,Ab=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rb=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Cb=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ib=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,kb=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pb=`#ifdef USE_MORPHTARGETS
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
#endif`,Lb=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Db=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Nb=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Ob=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fb=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ub=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Bb=`#ifdef USE_NORMALMAP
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
#endif`,zb=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Hb=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Vb=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gb=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$b=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Wb=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,qb=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Xb=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Yb=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,jb=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zb=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Jb=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Kb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Qb=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ey=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ty=`float getShadowMask() {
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
}`,ny=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,iy=`#ifdef USE_SKINNING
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
#endif`,sy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ry=`#ifdef USE_SKINNING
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
#endif`,ay=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,oy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ly=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,cy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,dy=`#ifdef USE_TRANSMISSION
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
#endif`,hy=`#ifdef USE_TRANSMISSION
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
#endif`,fy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,py=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,my=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,gy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xy=`uniform sampler2D t2D;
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
}`,vy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,by=`#ifdef ENVMAP_TYPE_CUBE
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
}`,yy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_y=`#include <common>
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
}`,My=`#if DEPTH_PACKING == 3200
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
}`,Sy=`#define DISTANCE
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
}`,Ey=`#define DISTANCE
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
}`,Ty=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ay=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ry=`uniform float scale;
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
}`,Cy=`uniform vec3 diffuse;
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
}`,Iy=`#include <common>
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
}`,ky=`uniform vec3 diffuse;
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
}`,Py=`#define LAMBERT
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
}`,Ly=`#define LAMBERT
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
}`,Dy=`#define MATCAP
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
}`,Ny=`#define MATCAP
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
}`,Oy=`#define NORMAL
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
}`,Fy=`#define NORMAL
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
}`,Uy=`#define PHONG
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
}`,By=`#define PHONG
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
}`,zy=`#define STANDARD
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
}`,Hy=`#define STANDARD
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
}`,Vy=`#define TOON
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
}`,Gy=`#define TOON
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
}`,$y=`uniform float size;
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
}`,Wy=`uniform vec3 diffuse;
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
}`,qy=`#include <common>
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
}`,Xy=`uniform vec3 color;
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
}`,Yy=`uniform float rotation;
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
}`,jy=`uniform vec3 diffuse;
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
}`,bt={alphahash_fragment:xv,alphahash_pars_fragment:vv,alphamap_fragment:bv,alphamap_pars_fragment:yv,alphatest_fragment:wv,alphatest_pars_fragment:_v,aomap_fragment:Mv,aomap_pars_fragment:Sv,batching_pars_vertex:Ev,batching_vertex:Tv,begin_vertex:Av,beginnormal_vertex:Rv,bsdfs:Cv,iridescence_fragment:Iv,bumpmap_pars_fragment:kv,clipping_planes_fragment:Pv,clipping_planes_pars_fragment:Lv,clipping_planes_pars_vertex:Dv,clipping_planes_vertex:Nv,color_fragment:Ov,color_pars_fragment:Fv,color_pars_vertex:Uv,color_vertex:Bv,common:zv,cube_uv_reflection_fragment:Hv,defaultnormal_vertex:Vv,displacementmap_pars_vertex:Gv,displacementmap_vertex:$v,emissivemap_fragment:Wv,emissivemap_pars_fragment:qv,colorspace_fragment:Xv,colorspace_pars_fragment:Yv,envmap_fragment:jv,envmap_common_pars_fragment:Zv,envmap_pars_fragment:Jv,envmap_pars_vertex:Kv,envmap_physical_pars_fragment:cb,envmap_vertex:Qv,fog_vertex:eb,fog_pars_vertex:tb,fog_fragment:nb,fog_pars_fragment:ib,gradientmap_pars_fragment:sb,lightmap_pars_fragment:rb,lights_lambert_fragment:ab,lights_lambert_pars_fragment:ob,lights_pars_begin:lb,lights_toon_fragment:db,lights_toon_pars_fragment:hb,lights_phong_fragment:fb,lights_phong_pars_fragment:pb,lights_physical_fragment:ub,lights_physical_pars_fragment:mb,lights_fragment_begin:gb,lights_fragment_maps:xb,lights_fragment_end:vb,logdepthbuf_fragment:bb,logdepthbuf_pars_fragment:yb,logdepthbuf_pars_vertex:wb,logdepthbuf_vertex:_b,map_fragment:Mb,map_pars_fragment:Sb,map_particle_fragment:Eb,map_particle_pars_fragment:Tb,metalnessmap_fragment:Ab,metalnessmap_pars_fragment:Rb,morphinstance_vertex:Cb,morphcolor_vertex:Ib,morphnormal_vertex:kb,morphtarget_pars_vertex:Pb,morphtarget_vertex:Lb,normal_fragment_begin:Db,normal_fragment_maps:Nb,normal_pars_fragment:Ob,normal_pars_vertex:Fb,normal_vertex:Ub,normalmap_pars_fragment:Bb,clearcoat_normal_fragment_begin:zb,clearcoat_normal_fragment_maps:Hb,clearcoat_pars_fragment:Vb,iridescence_pars_fragment:Gb,opaque_fragment:$b,packing:Wb,premultiplied_alpha_fragment:qb,project_vertex:Xb,dithering_fragment:Yb,dithering_pars_fragment:jb,roughnessmap_fragment:Zb,roughnessmap_pars_fragment:Jb,shadowmap_pars_fragment:Kb,shadowmap_pars_vertex:Qb,shadowmap_vertex:ey,shadowmask_pars_fragment:ty,skinbase_vertex:ny,skinning_pars_vertex:iy,skinning_vertex:sy,skinnormal_vertex:ry,specularmap_fragment:ay,specularmap_pars_fragment:oy,tonemapping_fragment:ly,tonemapping_pars_fragment:cy,transmission_fragment:dy,transmission_pars_fragment:hy,uv_pars_fragment:fy,uv_pars_vertex:py,uv_vertex:uy,worldpos_vertex:my,background_vert:gy,background_frag:xy,backgroundCube_vert:vy,backgroundCube_frag:by,cube_vert:yy,cube_frag:wy,depth_vert:_y,depth_frag:My,distance_vert:Sy,distance_frag:Ey,equirect_vert:Ty,equirect_frag:Ay,linedashed_vert:Ry,linedashed_frag:Cy,meshbasic_vert:Iy,meshbasic_frag:ky,meshlambert_vert:Py,meshlambert_frag:Ly,meshmatcap_vert:Dy,meshmatcap_frag:Ny,meshnormal_vert:Oy,meshnormal_frag:Fy,meshphong_vert:Uy,meshphong_frag:By,meshphysical_vert:zy,meshphysical_frag:Hy,meshtoon_vert:Vy,meshtoon_frag:Gy,points_vert:$y,points_frag:Wy,shadow_vert:qy,shadow_frag:Xy,sprite_vert:Yy,sprite_frag:jy},We={common:{diffuse:{value:new tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new xt},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new xt}},envmap:{envMap:{value:null},envMapRotation:{value:new xt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new xt},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0},uvTransform:{value:new xt}},sprite:{diffuse:{value:new tt(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new xt},alphaMap:{value:null},alphaMapTransform:{value:new xt},alphaTest:{value:0}}},ls={basic:{uniforms:On([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.fog]),vertexShader:bt.meshbasic_vert,fragmentShader:bt.meshbasic_frag},lambert:{uniforms:On([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.fog,We.lights,{emissive:{value:new tt(0)}}]),vertexShader:bt.meshlambert_vert,fragmentShader:bt.meshlambert_frag},phong:{uniforms:On([We.common,We.specularmap,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.fog,We.lights,{emissive:{value:new tt(0)},specular:{value:new tt(1118481)},shininess:{value:30}}]),vertexShader:bt.meshphong_vert,fragmentShader:bt.meshphong_frag},standard:{uniforms:On([We.common,We.envmap,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.roughnessmap,We.metalnessmap,We.fog,We.lights,{emissive:{value:new tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:bt.meshphysical_vert,fragmentShader:bt.meshphysical_frag},toon:{uniforms:On([We.common,We.aomap,We.lightmap,We.emissivemap,We.bumpmap,We.normalmap,We.displacementmap,We.gradientmap,We.fog,We.lights,{emissive:{value:new tt(0)}}]),vertexShader:bt.meshtoon_vert,fragmentShader:bt.meshtoon_frag},matcap:{uniforms:On([We.common,We.bumpmap,We.normalmap,We.displacementmap,We.fog,{matcap:{value:null}}]),vertexShader:bt.meshmatcap_vert,fragmentShader:bt.meshmatcap_frag},points:{uniforms:On([We.points,We.fog]),vertexShader:bt.points_vert,fragmentShader:bt.points_frag},dashed:{uniforms:On([We.common,We.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:bt.linedashed_vert,fragmentShader:bt.linedashed_frag},depth:{uniforms:On([We.common,We.displacementmap]),vertexShader:bt.depth_vert,fragmentShader:bt.depth_frag},normal:{uniforms:On([We.common,We.bumpmap,We.normalmap,We.displacementmap,{opacity:{value:1}}]),vertexShader:bt.meshnormal_vert,fragmentShader:bt.meshnormal_frag},sprite:{uniforms:On([We.sprite,We.fog]),vertexShader:bt.sprite_vert,fragmentShader:bt.sprite_frag},background:{uniforms:{uvTransform:{value:new xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:bt.background_vert,fragmentShader:bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new xt}},vertexShader:bt.backgroundCube_vert,fragmentShader:bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:bt.cube_vert,fragmentShader:bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:bt.equirect_vert,fragmentShader:bt.equirect_frag},distance:{uniforms:On([We.common,We.displacementmap,{referencePosition:{value:new G},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:bt.distance_vert,fragmentShader:bt.distance_frag},shadow:{uniforms:On([We.lights,We.fog,{color:{value:new tt(0)},opacity:{value:1}}]),vertexShader:bt.shadow_vert,fragmentShader:bt.shadow_frag}};ls.physical={uniforms:On([ls.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new xt},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new xt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new xt},sheen:{value:0},sheenColor:{value:new tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new xt},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new xt},attenuationDistance:{value:0},attenuationColor:{value:new tt(0)},specularColor:{value:new tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new xt},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new xt}}]),vertexShader:bt.meshphysical_vert,fragmentShader:bt.meshphysical_frag};var Od={r:0,b:0,g:0},Hr=new si,Zy=new Et;function Jy(n,e,t,i,s,r,a){let o=new tt(0),l=r===!0?0:1,c,d,h=null,f=0,p=null;function u(y){let b=y.isScene===!0?y.background:null;return b&&b.isTexture&&(b=(y.backgroundBlurriness>0?t:e).get(b)),b}function x(y){let b=!1,_=u(y);_===null?m(o,l):_&&_.isColor&&(m(_,1),b=!0);let M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,a):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(y,b){let _=u(b);_&&(_.isCubeTexture||_.mapping===Ko)?(d===void 0&&(d=new ft(new es(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:zr(ls.backgroundCube.uniforms),vertexShader:ls.backgroundCube.vertexShader,fragmentShader:ls.backgroundCube.fragmentShader,side:kn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(M,R,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Hr.copy(b.backgroundRotation),Hr.x*=-1,Hr.y*=-1,Hr.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Hr.y*=-1,Hr.z*=-1),d.material.uniforms.envMap.value=_,d.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Zy.makeRotationFromEuler(Hr)),d.material.toneMapped=Tt.getTransfer(_.colorSpace)!==Lt,(h!==_||f!==_.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),d.layers.enableAll(),y.unshift(d,d.geometry,d.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ft(new oi(2,2),new nn({name:"BackgroundMaterial",uniforms:zr(ls.background.uniforms),vertexShader:ls.background.vertexShader,fragmentShader:ls.background.fragmentShader,side:Ts,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=Tt.getTransfer(_.colorSpace)!==Lt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function m(y,b){y.getRGB(Od,Zf(n)),i.buffers.color.setClear(Od.r,Od.g,Od.b,b,a)}function v(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,b=1){o.set(y),l=b,m(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,m(o,l)},render:x,addToRenderList:g,dispose:v}}function Ky(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(E,A,L,S,k){let P=!1,D=h(S,L,A);r!==D&&(r=D,c(r.object)),P=p(E,S,L,k),P&&u(E,S,L,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(P||a)&&(a=!1,b(E,A,L,S),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return n.createVertexArray()}function c(E){return n.bindVertexArray(E)}function d(E){return n.deleteVertexArray(E)}function h(E,A,L){let S=L.wireframe===!0,k=i[E.id];k===void 0&&(k={},i[E.id]=k);let P=k[A.id];P===void 0&&(P={},k[A.id]=P);let D=P[S];return D===void 0&&(D=f(l()),P[S]=D),D}function f(E){let A=[],L=[],S=[];for(let k=0;k<t;k++)A[k]=0,L[k]=0,S[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:L,attributeDivisors:S,object:E,attributes:{},index:null}}function p(E,A,L,S){let k=r.attributes,P=A.attributes,D=0,F=L.getAttributes();for(let B in F)if(F[B].location>=0){let H=k[B],Y=P[B];if(Y===void 0&&(B==="instanceMatrix"&&E.instanceMatrix&&(Y=E.instanceMatrix),B==="instanceColor"&&E.instanceColor&&(Y=E.instanceColor)),H===void 0||H.attribute!==Y||Y&&H.data!==Y.data)return!0;D++}return r.attributesNum!==D||r.index!==S}function u(E,A,L,S){let k={},P=A.attributes,D=0,F=L.getAttributes();for(let B in F)if(F[B].location>=0){let H=P[B];H===void 0&&(B==="instanceMatrix"&&E.instanceMatrix&&(H=E.instanceMatrix),B==="instanceColor"&&E.instanceColor&&(H=E.instanceColor));let Y={};Y.attribute=H,H&&H.data&&(Y.data=H.data),k[B]=Y,D++}r.attributes=k,r.attributesNum=D,r.index=S}function x(){let E=r.newAttributes;for(let A=0,L=E.length;A<L;A++)E[A]=0}function g(E){m(E,0)}function m(E,A){let L=r.newAttributes,S=r.enabledAttributes,k=r.attributeDivisors;L[E]=1,S[E]===0&&(n.enableVertexAttribArray(E),S[E]=1),k[E]!==A&&(n.vertexAttribDivisor(E,A),k[E]=A)}function v(){let E=r.newAttributes,A=r.enabledAttributes;for(let L=0,S=A.length;L<S;L++)A[L]!==E[L]&&(n.disableVertexAttribArray(L),A[L]=0)}function y(E,A,L,S,k,P,D){D===!0?n.vertexAttribIPointer(E,A,L,k,P):n.vertexAttribPointer(E,A,L,S,k,P)}function b(E,A,L,S){x();let k=S.attributes,P=L.getAttributes(),D=A.defaultAttributeValues;for(let F in P){let B=P[F];if(B.location>=0){let U=k[F];if(U===void 0&&(F==="instanceMatrix"&&E.instanceMatrix&&(U=E.instanceMatrix),F==="instanceColor"&&E.instanceColor&&(U=E.instanceColor)),U!==void 0){let H=U.normalized,Y=U.itemSize,ve=e.get(U);if(ve===void 0)continue;let X=ve.buffer,oe=ve.type,Ee=ve.bytesPerElement,j=oe===n.INT||oe===n.UNSIGNED_INT||U.gpuType===Zc;if(U.isInterleavedBufferAttribute){let Z=U.data,W=Z.stride,de=U.offset;if(Z.isInstancedInterleavedBuffer){for(let he=0;he<B.locationSize;he++)m(B.location+he,Z.meshPerAttribute);E.isInstancedMesh!==!0&&S._maxInstanceCount===void 0&&(S._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let he=0;he<B.locationSize;he++)g(B.location+he);n.bindBuffer(n.ARRAY_BUFFER,X);for(let he=0;he<B.locationSize;he++)y(B.location+he,Y/B.locationSize,oe,H,W*Ee,(de+Y/B.locationSize*he)*Ee,j)}else{if(U.isInstancedBufferAttribute){for(let Z=0;Z<B.locationSize;Z++)m(B.location+Z,U.meshPerAttribute);E.isInstancedMesh!==!0&&S._maxInstanceCount===void 0&&(S._maxInstanceCount=U.meshPerAttribute*U.count)}else for(let Z=0;Z<B.locationSize;Z++)g(B.location+Z);n.bindBuffer(n.ARRAY_BUFFER,X);for(let Z=0;Z<B.locationSize;Z++)y(B.location+Z,Y/B.locationSize,oe,H,Y*Ee,Y/B.locationSize*Z*Ee,j)}}else if(D!==void 0){let H=D[F];if(H!==void 0)switch(H.length){case 2:n.vertexAttrib2fv(B.location,H);break;case 3:n.vertexAttrib3fv(B.location,H);break;case 4:n.vertexAttrib4fv(B.location,H);break;default:n.vertexAttrib1fv(B.location,H)}}}}v()}function _(){I();for(let E in i){let A=i[E];for(let L in A){let S=A[L];for(let k in S)d(S[k].object),delete S[k];delete A[L]}delete i[E]}}function M(E){if(i[E.id]===void 0)return;let A=i[E.id];for(let L in A){let S=A[L];for(let k in S)d(S[k].object),delete S[k];delete A[L]}delete i[E.id]}function R(E){for(let A in i){let L=i[A];if(L[E.id]===void 0)continue;let S=L[E.id];for(let k in S)d(S[k].object),delete S[k];delete L[E.id]}}function I(){w(),a=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:w,dispose:_,releaseStatesOfGeometry:M,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function Qy(n,e,t){let i;function s(c){i=c}function r(c,d){n.drawArrays(i,c,d),t.update(d,i,1)}function a(c,d,h){h!==0&&(n.drawArraysInstanced(i,c,d,h),t.update(d,i,h))}function o(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,d,0,h);let p=0;for(let u=0;u<h;u++)p+=d[u];t.update(p,i,1)}function l(c,d,h,f){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let u=0;u<c.length;u++)a(c[u],d[u],f[u]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,d,0,f,0,h);let u=0;for(let x=0;x<h;x++)u+=d[x]*f[x];t.update(u,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function ew(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(R){return!(R!==Ai&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let I=R===as&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==Jn&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Ti&&!I)}function l(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(ct("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=n.getParameter(n.MAX_SAMPLES),M=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:u,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:_,samples:M}}function tw(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Ji,o=new xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let p=h.length!==0||f||i!==0||s;return s=f,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=d(h,f,0)},this.setState=function(h,f,p){let u=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,m=n.get(h);if(!s||u===null||u.length===0||r&&!g)r?d(null):c();else{let v=r?0:i,y=v*4,b=m.clippingState||null;l.value=b,b=d(u,f,y,p);for(let _=0;_!==y;++_)b[_]=t[_];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,f,p,u){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=l.value,u!==!0||g===null){let m=p+x*4,v=f.matrixWorldInverse;o.getNormalMatrix(v),(g===null||g.length<m)&&(g=new Float32Array(m));for(let y=0,b=p;y!==x;++y,b+=4)a.copy(h[y]).applyMatrix4(v,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}function nw(n){let e=new WeakMap;function t(a,o){return o===Xc?a.mapping=Qs:o===Yc&&(a.mapping=Fr),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===Xc||o===Yc)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Io(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var nr=4,a0=[.125,.215,.35,.446,.526,.582],Gr=20,iw=256,rl=new Da,o0=new tt,tp=null,np=0,ip=0,sp=!1,sw=new G,Ud=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=sw}=r;tp=this._renderer.getRenderTarget(),np=this._renderer.getActiveCubeFace(),ip=this._renderer.getActiveMipmapLevel(),sp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=d0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=c0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(tp,np,ip),this._renderer.xr.enabled=sp,e.scissorTest=!1,Ua(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Qs||e.mapping===Fr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),tp=this._renderer.getRenderTarget(),np=this._renderer.getActiveCubeFace(),ip=this._renderer.getActiveMipmapLevel(),sp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:tn,minFilter:tn,generateMipmaps:!1,type:as,format:Ai,colorSpace:kr,depthBuffer:!1},s=l0(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=l0(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=rw(r)),this._blurMaterial=ow(r,e,t),this._ggxMaterial=aw(r,e,t)}return s}_compileMaterial(e){let t=new ft(new Mt,e);this._renderer.compile(t,rl)}_sceneToCubeUV(e,t,i,s,r){let l=new Yt(90,1,t,i),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,p=h.toneMapping;h.getClearColor(o0),h.toneMapping=Bi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ft(new es,new Hn({name:"PMREM.Background",side:kn,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,g=x.material,m=!1,v=e.background;v?v.isColor&&(g.color.copy(v),e.background=null,m=!0):(g.color.copy(o0),m=!0);for(let y=0;y<6;y++){let b=y%3;b===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+d[y],r.y,r.z)):b===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+d[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+d[y]));let _=this._cubeSize;Ua(s,b*_,y>2?_:0,_,_),h.setRenderTarget(s),m&&h.render(x,l),h.render(e,l)}h.toneMapping=p,h.autoClear=f,e.background=v}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Qs||e.mapping===Fr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=d0()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=c0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;Ua(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,rl)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(c*c-d*d),f=0+c*1.25,p=h*f,{_lodMax:u}=this,x=this._sizeLods[i],g=3*x*(i>u-nr?i-u+nr:0),m=4*(this._cubeSize-x);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=u-t,Ua(r,g,m,3*x,2*x),s.setRenderTarget(r),s.render(o,rl),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=u-i,Ua(e,g,m,3*x,2*x),s.setRenderTarget(e),s.render(o,rl)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&dt("blur direction must be either latitudinal or longitudinal!");let d=3,h=this._lodMeshes[s];h.material=c;let f=c.uniforms,p=this._sizeLods[i]-1,u=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Gr-1),x=r/u,g=isFinite(r)?1+Math.floor(d*x):Gr;g>Gr&&ct(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Gr}`);let m=[],v=0;for(let R=0;R<Gr;++R){let I=R/x,w=Math.exp(-I*I/2);m.push(w),R===0?v+=w:R<g&&(v+=2*w)}for(let R=0;R<m.length;R++)m[R]=m[R]/v;f.envMap.value=e.texture,f.samples.value=g,f.weights.value=m,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:y}=this;f.dTheta.value=u,f.mipInt.value=y-i;let b=this._sizeLods[s],_=3*b*(s>y-nr?s-y+nr:0),M=4*(this._cubeSize-b);Ua(t,_,M,3*b,2*b),l.setRenderTarget(t),l.render(h,rl)}};function rw(n){let e=[],t=[],i=[],s=n,r=n-nr+1+a0.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-nr?l=a0[a-n+nr-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),d=-c,h=1+c,f=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,u=6,x=3,g=2,m=1,v=new Float32Array(x*u*p),y=new Float32Array(g*u*p),b=new Float32Array(m*u*p);for(let M=0;M<p;M++){let R=M%3*2/3-1,I=M>2?0:-1,w=[R,I,0,R+2/3,I,0,R+2/3,I+1,0,R,I,0,R+2/3,I+1,0,R,I+1,0];v.set(w,x*u*M),y.set(f,g*u*M);let E=[M,M,M,M,M,M];b.set(E,m*u*M)}let _=new Mt;_.setAttribute("position",new bn(v,x)),_.setAttribute("uv",new bn(y,g)),_.setAttribute("faceIndex",new bn(b,m)),i.push(new ft(_,null)),s>nr&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function l0(n,e,t){let i=new ii(n,e,t);return i.texture.mapping=Ko,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ua(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function aw(n,e,t){return new nn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:iw,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Bd(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function ow(n,e,t){let i=new Float32Array(Gr),s=new G(0,1,0);return new nn({name:"SphericalGaussianBlur",defines:{n:Gr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Bd(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function c0(){return new nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Bd(),fragmentShader:`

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
		`,blending:is,depthTest:!1,depthWrite:!1})}function d0(){return new nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Bd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:is,depthTest:!1,depthWrite:!1})}function Bd(){return`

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
	`}function lw(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===Xc||l===Yc,d=l===Qs||l===Fr;if(c||d){let h=e.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Ud(n)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return c&&p&&p.height>0||d&&p&&s(p)?(t===null&&(t=new Ud(n)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0,c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function cw(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&Ma("WebGLRenderer: "+i+" extension not supported."),s}}}function dw(n,e,t,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let u in f.attributes)e.remove(f.attributes[u]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(h){let f=h.attributes;for(let p in f)e.update(f[p],n.ARRAY_BUFFER)}function c(h){let f=[],p=h.index,u=h.attributes.position,x=0;if(p!==null){let v=p.array;x=p.version;for(let y=0,b=v.length;y<b;y+=3){let _=v[y+0],M=v[y+1],R=v[y+2];f.push(_,M,M,R,R,_)}}else if(u!==void 0){let v=u.array;x=u.version;for(let y=0,b=v.length/3-1;y<b;y+=3){let _=y+0,M=y+1,R=y+2;f.push(_,M,M,R,R,_)}}else return;let g=new(Xf(f)?Ao:To)(f,1);g.version=x;let m=r.get(h);m&&e.remove(m),r.set(h,g)}function d(h){let f=r.get(h);if(f){let p=h.index;p!==null&&f.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function hw(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,p){n.drawElements(i,p,r,f*a),t.update(p,i,1)}function c(f,p,u){u!==0&&(n.drawElementsInstanced(i,p,r,f*a,u),t.update(p,i,u))}function d(f,p,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,u);let g=0;for(let m=0;m<u;m++)g+=p[m];t.update(g,i,1)}function h(f,p,u,x){if(u===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<f.length;m++)c(f[m]/a,p[m],x[m]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,x,0,u);let m=0;for(let v=0;v<u;v++)m+=p[v]*x[v];t.update(m,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function fw(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:dt("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function pw(n,e,t){let i=new WeakMap,s=new Qt;function r(a,o,l){let c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,f=i.get(o);if(f===void 0||f.count!==h){let w=function(){R.dispose(),i.delete(o),o.removeEventListener("dispose",w)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,u=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],y=0;p===!0&&(y=1),u===!0&&(y=2),x===!0&&(y=3);let b=o.attributes.position.count*y,_=1;b>e.maxTextureSize&&(_=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let M=new Float32Array(b*_*4*h),R=new So(M,b,_,h);R.type=Ti,R.needsUpdate=!0;let I=y*4;for(let E=0;E<h;E++){let A=g[E],L=m[E],S=v[E],k=b*_*4*E;for(let P=0;P<A.count;P++){let D=P*I;p===!0&&(s.fromBufferAttribute(A,P),M[k+D+0]=s.x,M[k+D+1]=s.y,M[k+D+2]=s.z,M[k+D+3]=0),u===!0&&(s.fromBufferAttribute(L,P),M[k+D+4]=s.x,M[k+D+5]=s.y,M[k+D+6]=s.z,M[k+D+7]=0),x===!0&&(s.fromBufferAttribute(S,P),M[k+D+8]=s.x,M[k+D+9]=s.y,M[k+D+10]=s.z,M[k+D+11]=S.itemSize===4?s.w:1)}}f={count:h,texture:R,size:new Fe(b,_)},i.set(o,f),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let u=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",u),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function uw(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var mw={[Pf]:"LINEAR_TONE_MAPPING",[Lf]:"REINHARD_TONE_MAPPING",[Df]:"CINEON_TONE_MAPPING",[zi]:"ACES_FILMIC_TONE_MAPPING",[Of]:"AGX_TONE_MAPPING",[Ff]:"NEUTRAL_TONE_MAPPING",[Nf]:"CUSTOM_TONE_MAPPING"};function gw(n,e,t,i,s){let r=new ii(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new ii(e,t,{type:as,depthBuffer:!1,stencilBuffer:!1}),o=new Mt;o.setAttribute("position",new ot([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new ot([0,2,0,0,2,0],2));let l=new Sc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),c=new ft(o,l),d=new Da(-1,1,1,-1,0,1),h=null,f=null,p=!1,u,x=null,g=[],m=!1;this.setSize=function(v,y){r.setSize(v,y),a.setSize(v,y);for(let b=0;b<g.length;b++){let _=g[b];_.setSize&&_.setSize(v,y)}},this.setEffects=function(v){g=v,m=g.length>0&&g[0].isRenderPass===!0;let y=r.width,b=r.height;for(let _=0;_<g.length;_++){let M=g[_];M.setSize&&M.setSize(y,b)}},this.begin=function(v,y){if(p||v.toneMapping===Bi&&g.length===0)return!1;if(x=y,y!==null){let b=y.width,_=y.height;(r.width!==b||r.height!==_)&&this.setSize(b,_)}return m===!1&&v.setRenderTarget(r),u=v.toneMapping,v.toneMapping=Bi,!0},this.hasRenderPass=function(){return m},this.end=function(v,y){v.toneMapping=u,p=!0;let b=r,_=a;for(let M=0;M<g.length;M++){let R=g[M];if(R.enabled!==!1&&(R.render(v,_,b,y),R.needsSwap!==!1)){let I=b;b=_,_=I}}if(h!==v.outputColorSpace||f!==v.toneMapping){h=v.outputColorSpace,f=v.toneMapping,l.defines={},Tt.getTransfer(h)===Lt&&(l.defines.SRGB_TRANSFER="");let M=mw[f];M&&(l.defines[M]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=b.texture,v.setRenderTarget(x),v.render(c,d),x=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var C0=new Nn,op=new Xs(1,1),I0=new So,k0=new pc,P0=new Co,h0=[],f0=[],p0=new Float32Array(16),u0=new Float32Array(9),m0=new Float32Array(4);function za(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=h0[s];if(r===void 0&&(r=new Float32Array(s),h0[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function wn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function _n(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function zd(n,e){let t=f0[e];t===void 0&&(t=new Int32Array(e),f0[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function xw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function vw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wn(t,e))return;n.uniform2fv(this.addr,e),_n(t,e)}}function bw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(wn(t,e))return;n.uniform3fv(this.addr,e),_n(t,e)}}function yw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wn(t,e))return;n.uniform4fv(this.addr,e),_n(t,e)}}function ww(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(wn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),_n(t,e)}else{if(wn(t,i))return;m0.set(i),n.uniformMatrix2fv(this.addr,!1,m0),_n(t,i)}}function _w(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(wn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),_n(t,e)}else{if(wn(t,i))return;u0.set(i),n.uniformMatrix3fv(this.addr,!1,u0),_n(t,i)}}function Mw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(wn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),_n(t,e)}else{if(wn(t,i))return;p0.set(i),n.uniformMatrix4fv(this.addr,!1,p0),_n(t,i)}}function Sw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Ew(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wn(t,e))return;n.uniform2iv(this.addr,e),_n(t,e)}}function Tw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wn(t,e))return;n.uniform3iv(this.addr,e),_n(t,e)}}function Aw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wn(t,e))return;n.uniform4iv(this.addr,e),_n(t,e)}}function Rw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Cw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(wn(t,e))return;n.uniform2uiv(this.addr,e),_n(t,e)}}function Iw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(wn(t,e))return;n.uniform3uiv(this.addr,e),_n(t,e)}}function kw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(wn(t,e))return;n.uniform4uiv(this.addr,e),_n(t,e)}}function Pw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(op.compareFunction=t.isReversedDepthBuffer()?Nd:Dd,r=op):r=C0,t.setTexture2D(e||r,s)}function Lw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||k0,s)}function Dw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||P0,s)}function Nw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||I0,s)}function Ow(n){switch(n){case 5126:return xw;case 35664:return vw;case 35665:return bw;case 35666:return yw;case 35674:return ww;case 35675:return _w;case 35676:return Mw;case 5124:case 35670:return Sw;case 35667:case 35671:return Ew;case 35668:case 35672:return Tw;case 35669:case 35673:return Aw;case 5125:return Rw;case 36294:return Cw;case 36295:return Iw;case 36296:return kw;case 35678:case 36198:case 36298:case 36306:case 35682:return Pw;case 35679:case 36299:case 36307:return Lw;case 35680:case 36300:case 36308:case 36293:return Dw;case 36289:case 36303:case 36311:case 36292:return Nw}}function Fw(n,e){n.uniform1fv(this.addr,e)}function Uw(n,e){let t=za(e,this.size,2);n.uniform2fv(this.addr,t)}function Bw(n,e){let t=za(e,this.size,3);n.uniform3fv(this.addr,t)}function zw(n,e){let t=za(e,this.size,4);n.uniform4fv(this.addr,t)}function Hw(n,e){let t=za(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Vw(n,e){let t=za(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Gw(n,e){let t=za(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function $w(n,e){n.uniform1iv(this.addr,e)}function Ww(n,e){n.uniform2iv(this.addr,e)}function qw(n,e){n.uniform3iv(this.addr,e)}function Xw(n,e){n.uniform4iv(this.addr,e)}function Yw(n,e){n.uniform1uiv(this.addr,e)}function jw(n,e){n.uniform2uiv(this.addr,e)}function Zw(n,e){n.uniform3uiv(this.addr,e)}function Jw(n,e){n.uniform4uiv(this.addr,e)}function Kw(n,e,t){let i=this.cache,s=e.length,r=zd(t,s);wn(i,r)||(n.uniform1iv(this.addr,r),_n(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=op:a=C0;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Qw(n,e,t){let i=this.cache,s=e.length,r=zd(t,s);wn(i,r)||(n.uniform1iv(this.addr,r),_n(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||k0,r[a])}function e2(n,e,t){let i=this.cache,s=e.length,r=zd(t,s);wn(i,r)||(n.uniform1iv(this.addr,r),_n(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||P0,r[a])}function t2(n,e,t){let i=this.cache,s=e.length,r=zd(t,s);wn(i,r)||(n.uniform1iv(this.addr,r),_n(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||I0,r[a])}function n2(n){switch(n){case 5126:return Fw;case 35664:return Uw;case 35665:return Bw;case 35666:return zw;case 35674:return Hw;case 35675:return Vw;case 35676:return Gw;case 5124:case 35670:return $w;case 35667:case 35671:return Ww;case 35668:case 35672:return qw;case 35669:case 35673:return Xw;case 5125:return Yw;case 36294:return jw;case 36295:return Zw;case 36296:return Jw;case 35678:case 36198:case 36298:case 36306:case 35682:return Kw;case 35679:case 36299:case 36307:return Qw;case 35680:case 36300:case 36308:case 36293:return e2;case 36289:case 36303:case 36311:case 36292:return t2}}var lp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Ow(t.type)}},cp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=n2(t.type)}},dp=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},rp=/(\w+)(\])?(\[|\.)?/g;function g0(n,e){n.seq.push(e),n.map[e.id]=e}function i2(n,e,t){let i=n.name,s=i.length;for(rp.lastIndex=0;;){let r=rp.exec(i),a=rp.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){g0(t,c===void 0?new lp(o,n,e):new cp(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new dp(o),g0(t,h)),t=h}}}var Ba=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);i2(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function x0(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var s2=37297,r2=0;function a2(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var v0=new xt;function o2(n){Tt._getMatrix(v0,Tt.workingColorSpace,n);let e=`mat3( ${v0.elements.map(t=>t.toFixed(4))} )`;switch(Tt.getTransfer(n)){case _o:return[e,"LinearTransferOETF"];case Lt:return[e,"sRGBTransferOETF"];default:return ct("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function b0(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+a2(n.getShaderSource(e),o)}else return r}function l2(n,e){let t=o2(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var c2={[Pf]:"Linear",[Lf]:"Reinhard",[Df]:"Cineon",[zi]:"ACESFilmic",[Of]:"AgX",[Ff]:"Neutral",[Nf]:"Custom"};function d2(n,e){let t=c2[e];return t===void 0?(ct("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Fd=new G;function h2(){Tt.getLuminanceCoefficients(Fd);let n=Fd.x.toFixed(4),e=Fd.y.toFixed(4),t=Fd.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function f2(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ol).join(`
`)}function p2(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function u2(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function ol(n){return n!==""}function y0(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function w0(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var m2=/^[ \t]*#include +<([\w\d./]+)>/gm;function hp(n){return n.replace(m2,x2)}var g2=new Map;function x2(n,e){let t=bt[e];if(t===void 0){let i=g2.get(e);if(i!==void 0)t=bt[i],ct('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return hp(t)}var v2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _0(n){return n.replace(v2,b2)}function b2(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function M0(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var y2={[Jo]:"SHADOWMAP_TYPE_PCF",[Na]:"SHADOWMAP_TYPE_VSM"};function w2(n){return y2[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var _2={[Qs]:"ENVMAP_TYPE_CUBE",[Fr]:"ENVMAP_TYPE_CUBE",[Ko]:"ENVMAP_TYPE_CUBE_UV"};function M2(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":_2[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var S2={[Fr]:"ENVMAP_MODE_REFRACTION"};function E2(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":S2[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var T2={[kf]:"ENVMAP_BLENDING_MULTIPLY",[zm]:"ENVMAP_BLENDING_MIX",[Hm]:"ENVMAP_BLENDING_ADD"};function A2(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":T2[n.combine]||"ENVMAP_BLENDING_NONE"}function R2(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function C2(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=w2(t),c=M2(t),d=E2(t),h=A2(t),f=R2(t),p=f2(t),u=p2(r),x=s.createProgram(),g,m,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(ol).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u].filter(ol).join(`
`),m.length>0&&(m+=`
`)):(g=[M0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ol).join(`
`),m=[M0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,u,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Bi?"#define TONE_MAPPING":"",t.toneMapping!==Bi?bt.tonemapping_pars_fragment:"",t.toneMapping!==Bi?d2("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",bt.colorspace_pars_fragment,l2("linearToOutputTexel",t.outputColorSpace),h2(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ol).join(`
`)),a=hp(a),a=y0(a,t),a=w0(a,t),o=hp(o),o=y0(o,t),o=w0(o,t),a=_0(a),o=_0(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",t.glslVersion===qf?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===qf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=v+g+a,b=v+m+o,_=x0(s,s.VERTEX_SHADER,y),M=x0(s,s.FRAGMENT_SHADER,b);s.attachShader(x,_),s.attachShader(x,M),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function R(A){if(n.debug.checkShaderErrors){let L=s.getProgramInfoLog(x)||"",S=s.getShaderInfoLog(_)||"",k=s.getShaderInfoLog(M)||"",P=L.trim(),D=S.trim(),F=k.trim(),B=!0,U=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,_,M);else{let H=b0(s,_,"vertex"),Y=b0(s,M,"fragment");dt("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+P+`
`+H+`
`+Y)}else P!==""?ct("WebGLProgram: Program Info Log:",P):(D===""||F==="")&&(U=!1);U&&(A.diagnostics={runnable:B,programLog:P,vertexShader:{log:D,prefix:g},fragmentShader:{log:F,prefix:m}})}s.deleteShader(_),s.deleteShader(M),I=new Ba(s,x),w=u2(s,x)}let I;this.getUniforms=function(){return I===void 0&&R(this),I};let w;this.getAttributes=function(){return w===void 0&&R(this),w};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(x,s2)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=r2++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=_,this.fragmentShader=M,this}var I2=0,fp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new pp(e),t.set(e,i)),i}},pp=class{constructor(e){this.id=I2++,this.code=e,this.usedTimes=0}};function k2(n,e,t,i,s,r,a){let o=new Eo,l=new fp,c=new Set,d=[],h=new Map,f=s.logarithmicDepthBuffer,p=s.precision,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(w){return c.add(w),w===0?"uv":`uv${w}`}function g(w,E,A,L,S){let k=L.fog,P=S.geometry,D=w.isMeshStandardMaterial?L.environment:null,F=(w.isMeshStandardMaterial?t:e).get(w.envMap||D),B=F&&F.mapping===Ko?F.image.height:null,U=u[w.type];w.precision!==null&&(p=s.getMaxPrecision(w.precision),p!==w.precision&&ct("WebGLProgram.getParameters:",w.precision,"not supported, using",p,"instead."));let H=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,Y=H!==void 0?H.length:0,ve=0;P.morphAttributes.position!==void 0&&(ve=1),P.morphAttributes.normal!==void 0&&(ve=2),P.morphAttributes.color!==void 0&&(ve=3);let X,oe,Ee,j;if(U){let pt=ls[U];X=pt.vertexShader,oe=pt.fragmentShader}else X=w.vertexShader,oe=w.fragmentShader,l.update(w),Ee=l.getVertexShaderID(w),j=l.getFragmentShaderID(w);let Z=n.getRenderTarget(),W=n.state.buffers.depth.getReversed(),de=S.isInstancedMesh===!0,he=S.isBatchedMesh===!0,Re=!!w.map,be=!!w.matcap,Ae=!!F,K=!!w.aoMap,xe=!!w.lightMap,ge=!!w.bumpMap,Ce=!!w.normalMap,z=!!w.displacementMap,Ve=!!w.emissiveMap,Oe=!!w.metalnessMap,te=!!w.roughnessMap,re=w.anisotropy>0,N=w.clearcoat>0,C=w.dispersion>0,q=w.iridescence>0,le=w.sheen>0,_e=w.transmission>0,fe=re&&!!w.anisotropyMap,Ge=N&&!!w.clearcoatMap,Ne=N&&!!w.clearcoatNormalMap,Xe=N&&!!w.clearcoatRoughnessMap,lt=q&&!!w.iridescenceMap,Ie=q&&!!w.iridescenceThicknessMap,Be=le&&!!w.sheenColorMap,Ze=le&&!!w.sheenRoughnessMap,Ye=!!w.specularMap,Ue=!!w.specularColorMap,rt=!!w.specularIntensityMap,J=_e&&!!w.transmissionMap,$e=_e&&!!w.thicknessMap,ke=!!w.gradientMap,qe=!!w.alphaMap,ye=w.alphaTest>0,ce=!!w.alphaHash,Pe=!!w.extensions,it=Bi;w.toneMapped&&(Z===null||Z.isXRRenderTarget===!0)&&(it=n.toneMapping);let vt={shaderID:U,shaderType:w.type,shaderName:w.name,vertexShader:X,fragmentShader:oe,defines:w.defines,customVertexShaderID:Ee,customFragmentShaderID:j,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:p,batching:he,batchingColor:he&&S._colorsTexture!==null,instancing:de,instancingColor:de&&S.instanceColor!==null,instancingMorph:de&&S.morphTexture!==null,outputColorSpace:Z===null?n.outputColorSpace:Z.isXRRenderTarget===!0?Z.texture.colorSpace:kr,alphaToCoverage:!!w.alphaToCoverage,map:Re,matcap:be,envMap:Ae,envMapMode:Ae&&F.mapping,envMapCubeUVHeight:B,aoMap:K,lightMap:xe,bumpMap:ge,normalMap:Ce,displacementMap:z,emissiveMap:Ve,normalMapObjectSpace:Ce&&w.normalMapType===$m,normalMapTangentSpace:Ce&&w.normalMapType===Wf,metalnessMap:Oe,roughnessMap:te,anisotropy:re,anisotropyMap:fe,clearcoat:N,clearcoatMap:Ge,clearcoatNormalMap:Ne,clearcoatRoughnessMap:Xe,dispersion:C,iridescence:q,iridescenceMap:lt,iridescenceThicknessMap:Ie,sheen:le,sheenColorMap:Be,sheenRoughnessMap:Ze,specularMap:Ye,specularColorMap:Ue,specularIntensityMap:rt,transmission:_e,transmissionMap:J,thicknessMap:$e,gradientMap:ke,opaque:w.transparent===!1&&w.blending===As&&w.alphaToCoverage===!1,alphaMap:qe,alphaTest:ye,alphaHash:ce,combine:w.combine,mapUv:Re&&x(w.map.channel),aoMapUv:K&&x(w.aoMap.channel),lightMapUv:xe&&x(w.lightMap.channel),bumpMapUv:ge&&x(w.bumpMap.channel),normalMapUv:Ce&&x(w.normalMap.channel),displacementMapUv:z&&x(w.displacementMap.channel),emissiveMapUv:Ve&&x(w.emissiveMap.channel),metalnessMapUv:Oe&&x(w.metalnessMap.channel),roughnessMapUv:te&&x(w.roughnessMap.channel),anisotropyMapUv:fe&&x(w.anisotropyMap.channel),clearcoatMapUv:Ge&&x(w.clearcoatMap.channel),clearcoatNormalMapUv:Ne&&x(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Xe&&x(w.clearcoatRoughnessMap.channel),iridescenceMapUv:lt&&x(w.iridescenceMap.channel),iridescenceThicknessMapUv:Ie&&x(w.iridescenceThicknessMap.channel),sheenColorMapUv:Be&&x(w.sheenColorMap.channel),sheenRoughnessMapUv:Ze&&x(w.sheenRoughnessMap.channel),specularMapUv:Ye&&x(w.specularMap.channel),specularColorMapUv:Ue&&x(w.specularColorMap.channel),specularIntensityMapUv:rt&&x(w.specularIntensityMap.channel),transmissionMapUv:J&&x(w.transmissionMap.channel),thicknessMapUv:$e&&x(w.thicknessMap.channel),alphaMapUv:qe&&x(w.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(Ce||re),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:S.isPoints===!0&&!!P.attributes.uv&&(Re||qe),fog:!!k,useFog:w.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:w.flatShading===!0&&w.wireframe===!1,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:W,skinning:S.isSkinnedMesh===!0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:ve,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:w.dithering,shadowMapEnabled:n.shadowMap.enabled&&A.length>0,shadowMapType:n.shadowMap.type,toneMapping:it,decodeVideoTexture:Re&&w.map.isVideoTexture===!0&&Tt.getTransfer(w.map.colorSpace)===Lt,decodeVideoTextureEmissive:Ve&&w.emissiveMap.isVideoTexture===!0&&Tt.getTransfer(w.emissiveMap.colorSpace)===Lt,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===sn,flipSided:w.side===kn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Pe&&w.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pe&&w.extensions.multiDraw===!0||he)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return vt.vertexUv1s=c.has(1),vt.vertexUv2s=c.has(2),vt.vertexUv3s=c.has(3),c.clear(),vt}function m(w){let E=[];if(w.shaderID?E.push(w.shaderID):(E.push(w.customVertexShaderID),E.push(w.customFragmentShaderID)),w.defines!==void 0)for(let A in w.defines)E.push(A),E.push(w.defines[A]);return w.isRawShaderMaterial===!1&&(v(E,w),y(E,w),E.push(n.outputColorSpace)),E.push(w.customProgramCacheKey),E.join()}function v(w,E){w.push(E.precision),w.push(E.outputColorSpace),w.push(E.envMapMode),w.push(E.envMapCubeUVHeight),w.push(E.mapUv),w.push(E.alphaMapUv),w.push(E.lightMapUv),w.push(E.aoMapUv),w.push(E.bumpMapUv),w.push(E.normalMapUv),w.push(E.displacementMapUv),w.push(E.emissiveMapUv),w.push(E.metalnessMapUv),w.push(E.roughnessMapUv),w.push(E.anisotropyMapUv),w.push(E.clearcoatMapUv),w.push(E.clearcoatNormalMapUv),w.push(E.clearcoatRoughnessMapUv),w.push(E.iridescenceMapUv),w.push(E.iridescenceThicknessMapUv),w.push(E.sheenColorMapUv),w.push(E.sheenRoughnessMapUv),w.push(E.specularMapUv),w.push(E.specularColorMapUv),w.push(E.specularIntensityMapUv),w.push(E.transmissionMapUv),w.push(E.thicknessMapUv),w.push(E.combine),w.push(E.fogExp2),w.push(E.sizeAttenuation),w.push(E.morphTargetsCount),w.push(E.morphAttributeCount),w.push(E.numDirLights),w.push(E.numPointLights),w.push(E.numSpotLights),w.push(E.numSpotLightMaps),w.push(E.numHemiLights),w.push(E.numRectAreaLights),w.push(E.numDirLightShadows),w.push(E.numPointLightShadows),w.push(E.numSpotLightShadows),w.push(E.numSpotLightShadowsWithMaps),w.push(E.numLightProbes),w.push(E.shadowMapType),w.push(E.toneMapping),w.push(E.numClippingPlanes),w.push(E.numClipIntersection),w.push(E.depthPacking)}function y(w,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),w.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),w.push(o.mask)}function b(w){let E=u[w.type],A;if(E){let L=ls[E];A=e0.clone(L.uniforms)}else A=w.uniforms;return A}function _(w,E){let A=h.get(E);return A!==void 0?++A.usedTimes:(A=new C2(n,E,w,r),d.push(A),h.set(E,A)),A}function M(w){if(--w.usedTimes===0){let E=d.indexOf(w);d[E]=d[d.length-1],d.pop(),h.delete(w.cacheKey),w.destroy()}}function R(w){l.remove(w)}function I(){l.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:b,acquireProgram:_,releaseProgram:M,releaseShaderCache:R,programs:d,dispose:I}}function P2(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function L2(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function S0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function E0(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,f,p,u,x,g){let m=n[e];return m===void 0?(m={id:h.id,object:h,geometry:f,material:p,groupOrder:u,renderOrder:h.renderOrder,z:x,group:g},n[e]=m):(m.id=h.id,m.object=h,m.geometry=f,m.material=p,m.groupOrder=u,m.renderOrder=h.renderOrder,m.z=x,m.group=g),e++,m}function o(h,f,p,u,x,g){let m=a(h,f,p,u,x,g);p.transmission>0?i.push(m):p.transparent===!0?s.push(m):t.push(m)}function l(h,f,p,u,x,g){let m=a(h,f,p,u,x,g);p.transmission>0?i.unshift(m):p.transparent===!0?s.unshift(m):t.unshift(m)}function c(h,f){t.length>1&&t.sort(h||L2),i.length>1&&i.sort(f||S0),s.length>1&&s.sort(f||S0)}function d(){for(let h=e,f=n.length;h<f;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:d,sort:c}}function D2(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new E0,n.set(i,[a])):s>=r.length?(a=new E0,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function N2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new G,color:new tt};break;case"SpotLight":t={position:new G,direction:new G,color:new tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new G,color:new tt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new G,skyColor:new tt,groundColor:new tt};break;case"RectAreaLight":t={color:new tt,position:new G,halfWidth:new G,halfHeight:new G};break}return n[e.id]=t,t}}}function O2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var F2=0;function U2(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function B2(n){let e=new N2,t=O2(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new G);let s=new G,r=new Et,a=new Et;function o(c){let d=0,h=0,f=0;for(let w=0;w<9;w++)i.probe[w].set(0,0,0);let p=0,u=0,x=0,g=0,m=0,v=0,y=0,b=0,_=0,M=0,R=0;c.sort(U2);for(let w=0,E=c.length;w<E;w++){let A=c[w],L=A.color,S=A.intensity,k=A.distance,P=null;if(A.shadow&&A.shadow.map&&(A.shadow.map.texture.format===Ur?P=A.shadow.map.texture:P=A.shadow.map.depthTexture||A.shadow.map.texture),A.isAmbientLight)d+=L.r*S,h+=L.g*S,f+=L.b*S;else if(A.isLightProbe){for(let D=0;D<9;D++)i.probe[D].addScaledVector(A.sh.coefficients[D],S);R++}else if(A.isDirectionalLight){let D=e.get(A);if(D.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let F=A.shadow,B=t.get(A);B.shadowIntensity=F.intensity,B.shadowBias=F.bias,B.shadowNormalBias=F.normalBias,B.shadowRadius=F.radius,B.shadowMapSize=F.mapSize,i.directionalShadow[p]=B,i.directionalShadowMap[p]=P,i.directionalShadowMatrix[p]=A.shadow.matrix,v++}i.directional[p]=D,p++}else if(A.isSpotLight){let D=e.get(A);D.position.setFromMatrixPosition(A.matrixWorld),D.color.copy(L).multiplyScalar(S),D.distance=k,D.coneCos=Math.cos(A.angle),D.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),D.decay=A.decay,i.spot[x]=D;let F=A.shadow;if(A.map&&(i.spotLightMap[_]=A.map,_++,F.updateMatrices(A),A.castShadow&&M++),i.spotLightMatrix[x]=F.matrix,A.castShadow){let B=t.get(A);B.shadowIntensity=F.intensity,B.shadowBias=F.bias,B.shadowNormalBias=F.normalBias,B.shadowRadius=F.radius,B.shadowMapSize=F.mapSize,i.spotShadow[x]=B,i.spotShadowMap[x]=P,b++}x++}else if(A.isRectAreaLight){let D=e.get(A);D.color.copy(L).multiplyScalar(S),D.halfWidth.set(A.width*.5,0,0),D.halfHeight.set(0,A.height*.5,0),i.rectArea[g]=D,g++}else if(A.isPointLight){let D=e.get(A);if(D.color.copy(A.color).multiplyScalar(A.intensity),D.distance=A.distance,D.decay=A.decay,A.castShadow){let F=A.shadow,B=t.get(A);B.shadowIntensity=F.intensity,B.shadowBias=F.bias,B.shadowNormalBias=F.normalBias,B.shadowRadius=F.radius,B.shadowMapSize=F.mapSize,B.shadowCameraNear=F.camera.near,B.shadowCameraFar=F.camera.far,i.pointShadow[u]=B,i.pointShadowMap[u]=P,i.pointShadowMatrix[u]=A.shadow.matrix,y++}i.point[u]=D,u++}else if(A.isHemisphereLight){let D=e.get(A);D.skyColor.copy(A.color).multiplyScalar(S),D.groundColor.copy(A.groundColor).multiplyScalar(S),i.hemi[m]=D,m++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=We.LTC_FLOAT_1,i.rectAreaLTC2=We.LTC_FLOAT_2):(i.rectAreaLTC1=We.LTC_HALF_1,i.rectAreaLTC2=We.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=f;let I=i.hash;(I.directionalLength!==p||I.pointLength!==u||I.spotLength!==x||I.rectAreaLength!==g||I.hemiLength!==m||I.numDirectionalShadows!==v||I.numPointShadows!==y||I.numSpotShadows!==b||I.numSpotMaps!==_||I.numLightProbes!==R)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=g,i.point.length=u,i.hemi.length=m,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=b+_-M,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=R,I.directionalLength=p,I.pointLength=u,I.spotLength=x,I.rectAreaLength=g,I.hemiLength=m,I.numDirectionalShadows=v,I.numPointShadows=y,I.numSpotShadows=b,I.numSpotMaps=_,I.numLightProbes=R,i.version=F2++)}function l(c,d){let h=0,f=0,p=0,u=0,x=0,g=d.matrixWorldInverse;for(let m=0,v=c.length;m<v;m++){let y=c[m];if(y.isDirectionalLight){let b=i.directional[h];b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(g),h++}else if(y.isSpotLight){let b=i.spot[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let b=i.rectArea[u];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),u++}else if(y.isPointLight){let b=i.point[f];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let b=i.hemi[x];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(g),x++}}}return{setup:o,setupView:l,state:i}}function T0(n){let e=new B2(n),t=[],i=[];function s(d){c.camera=d,t.length=0,i.length=0}function r(d){t.push(d)}function a(d){i.push(d)}function o(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function z2(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new T0(n),e.set(s,[o])):r>=a.length?(o=new T0(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var H2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,V2=`uniform sampler2D shadow_pass;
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
}`,G2=[new G(1,0,0),new G(-1,0,0),new G(0,1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1)],$2=[new G(0,-1,0),new G(0,-1,0),new G(0,0,1),new G(0,0,-1),new G(0,-1,0),new G(0,-1,0)],A0=new Et,al=new G,ap=new G;function W2(n,e,t){let i=new Ra,s=new Fe,r=new Fe,a=new Qt,o=new Ec,l=new Tc,c={},d=t.maxTextureSize,h={[Ts]:kn,[kn]:Ts,[sn]:sn},f=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:H2,fragmentShader:V2}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let u=new Mt;u.setAttribute("position",new bn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ft(u,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Jo;let m=this.type;this.render=function(M,R,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;M.type===Ks&&(ct("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),M.type=Jo);let w=n.getRenderTarget(),E=n.getActiveCubeFace(),A=n.getActiveMipmapLevel(),L=n.state;L.setBlending(is),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let S=m!==this.type;S&&R.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(P=>P.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,P=M.length;k<P;k++){let D=M[k],F=D.shadow;if(F===void 0){ct("WebGLShadowMap:",D,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let B=F.getFrameExtents();if(s.multiply(B),r.copy(F.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/B.x),s.x=r.x*B.x,F.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/B.y),s.y=r.y*B.y,F.mapSize.y=r.y)),F.map===null||S===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===Na){if(D.isPointLight){ct("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new ii(s.x,s.y,{format:Ur,type:as,minFilter:tn,magFilter:tn,generateMipmaps:!1}),F.map.texture.name=D.name+".shadowMap",F.map.depthTexture=new Xs(s.x,s.y,Ti),F.map.depthTexture.name=D.name+".shadowMapDepth",F.map.depthTexture.format=Ki,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=En,F.map.depthTexture.magFilter=En}else{D.isPointLight?(F.map=new Io(s.x),F.map.depthTexture=new xc(s.x,Hi)):(F.map=new ii(s.x,s.y),F.map.depthTexture=new Xs(s.x,s.y,Hi)),F.map.depthTexture.name=D.name+".shadowMap",F.map.depthTexture.format=Ki;let H=n.state.buffers.depth.getReversed();this.type===Jo?(F.map.depthTexture.compareFunction=H?Nd:Dd,F.map.depthTexture.minFilter=tn,F.map.depthTexture.magFilter=tn):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=En,F.map.depthTexture.magFilter=En)}F.camera.updateProjectionMatrix()}let U=F.map.isWebGLCubeRenderTarget?6:1;for(let H=0;H<U;H++){if(F.map.isWebGLCubeRenderTarget)n.setRenderTarget(F.map,H),n.clear();else{H===0&&(n.setRenderTarget(F.map),n.clear());let Y=F.getViewport(H);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),L.viewport(a)}if(D.isPointLight){let Y=F.camera,ve=F.matrix,X=D.distance||Y.far;X!==Y.far&&(Y.far=X,Y.updateProjectionMatrix()),al.setFromMatrixPosition(D.matrixWorld),Y.position.copy(al),ap.copy(Y.position),ap.add(G2[H]),Y.up.copy($2[H]),Y.lookAt(ap),Y.updateMatrixWorld(),ve.makeTranslation(-al.x,-al.y,-al.z),A0.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),F._frustum.setFromProjectionMatrix(A0,Y.coordinateSystem,Y.reversedDepth)}else F.updateMatrices(D);i=F.getFrustum(),b(R,I,F.camera,D,this.type)}F.isPointLightShadow!==!0&&this.type===Na&&v(F,I),F.needsUpdate=!1}m=this.type,g.needsUpdate=!1,n.setRenderTarget(w,E,A)};function v(M,R){let I=e.update(x);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,p.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new ii(s.x,s.y,{format:Ur,type:as})),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(R,null,I,f,x,null),p.uniforms.shadow_pass.value=M.mapPass.texture,p.uniforms.resolution.value=M.mapSize,p.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(R,null,I,p,x,null)}function y(M,R,I,w){let E=null,A=I.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(A!==void 0)E=A;else if(E=I.isPointLight===!0?l:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let L=E.uuid,S=R.uuid,k=c[L];k===void 0&&(k={},c[L]=k);let P=k[S];P===void 0&&(P=E.clone(),k[S]=P,R.addEventListener("dispose",_)),E=P}if(E.visible=R.visible,E.wireframe=R.wireframe,w===Na?E.side=R.shadowSide!==null?R.shadowSide:R.side:E.side=R.shadowSide!==null?R.shadowSide:h[R.side],E.alphaMap=R.alphaMap,E.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,E.map=R.map,E.clipShadows=R.clipShadows,E.clippingPlanes=R.clippingPlanes,E.clipIntersection=R.clipIntersection,E.displacementMap=R.displacementMap,E.displacementScale=R.displacementScale,E.displacementBias=R.displacementBias,E.wireframeLinewidth=R.wireframeLinewidth,E.linewidth=R.linewidth,I.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let L=n.properties.get(E);L.light=I}return E}function b(M,R,I,w,E){if(M.visible===!1)return;if(M.layers.test(R.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&E===Na)&&(!M.frustumCulled||i.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,M.matrixWorld);let S=e.update(M),k=M.material;if(Array.isArray(k)){let P=S.groups;for(let D=0,F=P.length;D<F;D++){let B=P[D],U=k[B.materialIndex];if(U&&U.visible){let H=y(M,U,w,E);M.onBeforeShadow(n,M,R,I,S,H,B),n.renderBufferDirect(I,null,S,H,M,B),M.onAfterShadow(n,M,R,I,S,H,B)}}}else if(k.visible){let P=y(M,k,w,E);M.onBeforeShadow(n,M,R,I,S,P,null),n.renderBufferDirect(I,null,S,P,M,null),M.onAfterShadow(n,M,R,I,S,P,null)}}let L=M.children;for(let S=0,k=L.length;S<k;S++)b(L[S],R,I,w,E)}function _(M){M.target.removeEventListener("dispose",_);for(let I in c){let w=c[I],E=M.target.uuid;E in w&&(w[E].dispose(),delete w[E])}}}var q2={[zc]:Hc,[Vc]:Wc,[Gc]:qc,[Ir]:$c,[Hc]:zc,[Wc]:Vc,[qc]:Gc,[$c]:Ir};function X2(n,e){function t(){let J=!1,$e=new Qt,ke=null,qe=new Qt(0,0,0,0);return{setMask:function(ye){ke!==ye&&!J&&(n.colorMask(ye,ye,ye,ye),ke=ye)},setLocked:function(ye){J=ye},setClear:function(ye,ce,Pe,it,vt){vt===!0&&(ye*=it,ce*=it,Pe*=it),$e.set(ye,ce,Pe,it),qe.equals($e)===!1&&(n.clearColor(ye,ce,Pe,it),qe.copy($e))},reset:function(){J=!1,ke=null,qe.set(-1,0,0,0)}}}function i(){let J=!1,$e=!1,ke=null,qe=null,ye=null;return{setReversed:function(ce){if($e!==ce){let Pe=e.get("EXT_clip_control");ce?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT),$e=ce;let it=ye;ye=null,this.setClear(it)}},getReversed:function(){return $e},setTest:function(ce){ce?Z(n.DEPTH_TEST):W(n.DEPTH_TEST)},setMask:function(ce){ke!==ce&&!J&&(n.depthMask(ce),ke=ce)},setFunc:function(ce){if($e&&(ce=q2[ce]),qe!==ce){switch(ce){case zc:n.depthFunc(n.NEVER);break;case Hc:n.depthFunc(n.ALWAYS);break;case Vc:n.depthFunc(n.LESS);break;case Ir:n.depthFunc(n.LEQUAL);break;case Gc:n.depthFunc(n.EQUAL);break;case $c:n.depthFunc(n.GEQUAL);break;case Wc:n.depthFunc(n.GREATER);break;case qc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}qe=ce}},setLocked:function(ce){J=ce},setClear:function(ce){ye!==ce&&($e&&(ce=1-ce),n.clearDepth(ce),ye=ce)},reset:function(){J=!1,ke=null,qe=null,ye=null,$e=!1}}}function s(){let J=!1,$e=null,ke=null,qe=null,ye=null,ce=null,Pe=null,it=null,vt=null;return{setTest:function(pt){J||(pt?Z(n.STENCIL_TEST):W(n.STENCIL_TEST))},setMask:function(pt){$e!==pt&&!J&&(n.stencilMask(pt),$e=pt)},setFunc:function(pt,In,Yn){(ke!==pt||qe!==In||ye!==Yn)&&(n.stencilFunc(pt,In,Yn),ke=pt,qe=In,ye=Yn)},setOp:function(pt,In,Yn){(ce!==pt||Pe!==In||it!==Yn)&&(n.stencilOp(pt,In,Yn),ce=pt,Pe=In,it=Yn)},setLocked:function(pt){J=pt},setClear:function(pt){vt!==pt&&(n.clearStencil(pt),vt=pt)},reset:function(){J=!1,$e=null,ke=null,qe=null,ye=null,ce=null,Pe=null,it=null,vt=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,d={},h={},f=new WeakMap,p=[],u=null,x=!1,g=null,m=null,v=null,y=null,b=null,_=null,M=null,R=new tt(0,0,0),I=0,w=!1,E=null,A=null,L=null,S=null,k=null,P=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),D=!1,F=0,B=n.getParameter(n.VERSION);B.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(B)[1]),D=F>=1):B.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),D=F>=2);let U=null,H={},Y=n.getParameter(n.SCISSOR_BOX),ve=n.getParameter(n.VIEWPORT),X=new Qt().fromArray(Y),oe=new Qt().fromArray(ve);function Ee(J,$e,ke,qe){let ye=new Uint8Array(4),ce=n.createTexture();n.bindTexture(J,ce),n.texParameteri(J,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(J,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Pe=0;Pe<ke;Pe++)J===n.TEXTURE_3D||J===n.TEXTURE_2D_ARRAY?n.texImage3D($e,0,n.RGBA,1,1,qe,0,n.RGBA,n.UNSIGNED_BYTE,ye):n.texImage2D($e+Pe,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ye);return ce}let j={};j[n.TEXTURE_2D]=Ee(n.TEXTURE_2D,n.TEXTURE_2D,1),j[n.TEXTURE_CUBE_MAP]=Ee(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[n.TEXTURE_2D_ARRAY]=Ee(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),j[n.TEXTURE_3D]=Ee(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Z(n.DEPTH_TEST),a.setFunc(Ir),ge(!1),Ce(Rf),Z(n.CULL_FACE),K(is);function Z(J){d[J]!==!0&&(n.enable(J),d[J]=!0)}function W(J){d[J]!==!1&&(n.disable(J),d[J]=!1)}function de(J,$e){return h[J]!==$e?(n.bindFramebuffer(J,$e),h[J]=$e,J===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=$e),J===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=$e),!0):!1}function he(J,$e){let ke=p,qe=!1;if(J){ke=f.get($e),ke===void 0&&(ke=[],f.set($e,ke));let ye=J.textures;if(ke.length!==ye.length||ke[0]!==n.COLOR_ATTACHMENT0){for(let ce=0,Pe=ye.length;ce<Pe;ce++)ke[ce]=n.COLOR_ATTACHMENT0+ce;ke.length=ye.length,qe=!0}}else ke[0]!==n.BACK&&(ke[0]=n.BACK,qe=!0);qe&&n.drawBuffers(ke)}function Re(J){return u!==J?(n.useProgram(J),u=J,!0):!1}let be={[qs]:n.FUNC_ADD,[Em]:n.FUNC_SUBTRACT,[Tm]:n.FUNC_REVERSE_SUBTRACT};be[Am]=n.MIN,be[Rm]=n.MAX;let Ae={[Cm]:n.ZERO,[Im]:n.ONE,[km]:n.SRC_COLOR,[oc]:n.SRC_ALPHA,[Fm]:n.SRC_ALPHA_SATURATE,[Nm]:n.DST_COLOR,[Lm]:n.DST_ALPHA,[Pm]:n.ONE_MINUS_SRC_COLOR,[lc]:n.ONE_MINUS_SRC_ALPHA,[Om]:n.ONE_MINUS_DST_COLOR,[Dm]:n.ONE_MINUS_DST_ALPHA,[Um]:n.CONSTANT_COLOR,[Bm]:n.ONE_MINUS_CONSTANT_COLOR,[Uc]:n.CONSTANT_ALPHA,[Bc]:n.ONE_MINUS_CONSTANT_ALPHA};function K(J,$e,ke,qe,ye,ce,Pe,it,vt,pt){if(J===is){x===!0&&(W(n.BLEND),x=!1);return}if(x===!1&&(Z(n.BLEND),x=!0),J!==Fc){if(J!==g||pt!==w){if((m!==qs||b!==qs)&&(n.blendEquation(n.FUNC_ADD),m=qs,b=qs),pt)switch(J){case As:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ss:n.blendFunc(n.ONE,n.ONE);break;case Cf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case If:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:dt("WebGLState: Invalid blending: ",J);break}else switch(J){case As:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ss:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Cf:dt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case If:dt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:dt("WebGLState: Invalid blending: ",J);break}v=null,y=null,_=null,M=null,R.set(0,0,0),I=0,g=J,w=pt}return}ye=ye||$e,ce=ce||ke,Pe=Pe||qe,($e!==m||ye!==b)&&(n.blendEquationSeparate(be[$e],be[ye]),m=$e,b=ye),(ke!==v||qe!==y||ce!==_||Pe!==M)&&(n.blendFuncSeparate(Ae[ke],Ae[qe],Ae[ce],Ae[Pe]),v=ke,y=qe,_=ce,M=Pe),(it.equals(R)===!1||vt!==I)&&(n.blendColor(it.r,it.g,it.b,vt),R.copy(it),I=vt),g=J,w=!1}function xe(J,$e){J.side===sn?W(n.CULL_FACE):Z(n.CULL_FACE);let ke=J.side===kn;$e&&(ke=!ke),ge(ke),J.blending===As&&J.transparent===!1?K(is):K(J.blending,J.blendEquation,J.blendSrc,J.blendDst,J.blendEquationAlpha,J.blendSrcAlpha,J.blendDstAlpha,J.blendColor,J.blendAlpha,J.premultipliedAlpha),a.setFunc(J.depthFunc),a.setTest(J.depthTest),a.setMask(J.depthWrite),r.setMask(J.colorWrite);let qe=J.stencilWrite;o.setTest(qe),qe&&(o.setMask(J.stencilWriteMask),o.setFunc(J.stencilFunc,J.stencilRef,J.stencilFuncMask),o.setOp(J.stencilFail,J.stencilZFail,J.stencilZPass)),Ve(J.polygonOffset,J.polygonOffsetFactor,J.polygonOffsetUnits),J.alphaToCoverage===!0?Z(n.SAMPLE_ALPHA_TO_COVERAGE):W(n.SAMPLE_ALPHA_TO_COVERAGE)}function ge(J){E!==J&&(J?n.frontFace(n.CW):n.frontFace(n.CCW),E=J)}function Ce(J){J!==Mm?(Z(n.CULL_FACE),J!==A&&(J===Rf?n.cullFace(n.BACK):J===Sm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):W(n.CULL_FACE),A=J}function z(J){J!==L&&(D&&n.lineWidth(J),L=J)}function Ve(J,$e,ke){J?(Z(n.POLYGON_OFFSET_FILL),(S!==$e||k!==ke)&&(n.polygonOffset($e,ke),S=$e,k=ke)):W(n.POLYGON_OFFSET_FILL)}function Oe(J){J?Z(n.SCISSOR_TEST):W(n.SCISSOR_TEST)}function te(J){J===void 0&&(J=n.TEXTURE0+P-1),U!==J&&(n.activeTexture(J),U=J)}function re(J,$e,ke){ke===void 0&&(U===null?ke=n.TEXTURE0+P-1:ke=U);let qe=H[ke];qe===void 0&&(qe={type:void 0,texture:void 0},H[ke]=qe),(qe.type!==J||qe.texture!==$e)&&(U!==ke&&(n.activeTexture(ke),U=ke),n.bindTexture(J,$e||j[J]),qe.type=J,qe.texture=$e)}function N(){let J=H[U];J!==void 0&&J.type!==void 0&&(n.bindTexture(J.type,null),J.type=void 0,J.texture=void 0)}function C(){try{n.compressedTexImage2D(...arguments)}catch(J){dt("WebGLState:",J)}}function q(){try{n.compressedTexImage3D(...arguments)}catch(J){dt("WebGLState:",J)}}function le(){try{n.texSubImage2D(...arguments)}catch(J){dt("WebGLState:",J)}}function _e(){try{n.texSubImage3D(...arguments)}catch(J){dt("WebGLState:",J)}}function fe(){try{n.compressedTexSubImage2D(...arguments)}catch(J){dt("WebGLState:",J)}}function Ge(){try{n.compressedTexSubImage3D(...arguments)}catch(J){dt("WebGLState:",J)}}function Ne(){try{n.texStorage2D(...arguments)}catch(J){dt("WebGLState:",J)}}function Xe(){try{n.texStorage3D(...arguments)}catch(J){dt("WebGLState:",J)}}function lt(){try{n.texImage2D(...arguments)}catch(J){dt("WebGLState:",J)}}function Ie(){try{n.texImage3D(...arguments)}catch(J){dt("WebGLState:",J)}}function Be(J){X.equals(J)===!1&&(n.scissor(J.x,J.y,J.z,J.w),X.copy(J))}function Ze(J){oe.equals(J)===!1&&(n.viewport(J.x,J.y,J.z,J.w),oe.copy(J))}function Ye(J,$e){let ke=c.get($e);ke===void 0&&(ke=new WeakMap,c.set($e,ke));let qe=ke.get(J);qe===void 0&&(qe=n.getUniformBlockIndex($e,J.name),ke.set(J,qe))}function Ue(J,$e){let qe=c.get($e).get(J);l.get($e)!==qe&&(n.uniformBlockBinding($e,qe,J.__bindingPointIndex),l.set($e,qe))}function rt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},U=null,H={},h={},f=new WeakMap,p=[],u=null,x=!1,g=null,m=null,v=null,y=null,b=null,_=null,M=null,R=new tt(0,0,0),I=0,w=!1,E=null,A=null,L=null,S=null,k=null,X.set(0,0,n.canvas.width,n.canvas.height),oe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Z,disable:W,bindFramebuffer:de,drawBuffers:he,useProgram:Re,setBlending:K,setMaterial:xe,setFlipSided:ge,setCullFace:Ce,setLineWidth:z,setPolygonOffset:Ve,setScissorTest:Oe,activeTexture:te,bindTexture:re,unbindTexture:N,compressedTexImage2D:C,compressedTexImage3D:q,texImage2D:lt,texImage3D:Ie,updateUBOMapping:Ye,uniformBlockBinding:Ue,texStorage2D:Ne,texStorage3D:Xe,texSubImage2D:le,texSubImage3D:_e,compressedTexSubImage2D:fe,compressedTexSubImage3D:Ge,scissor:Be,viewport:Ze,reset:rt}}function Y2(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Fe,d=new WeakMap,h,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function u(N,C){return p?new OffscreenCanvas(N,C):wa("canvas")}function x(N,C,q){let le=1,_e=re(N);if((_e.width>q||_e.height>q)&&(le=q/Math.max(_e.width,_e.height)),le<1)if(typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&N instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&N instanceof ImageBitmap||typeof VideoFrame<"u"&&N instanceof VideoFrame){let fe=Math.floor(le*_e.width),Ge=Math.floor(le*_e.height);h===void 0&&(h=u(fe,Ge));let Ne=C?u(fe,Ge):h;return Ne.width=fe,Ne.height=Ge,Ne.getContext("2d").drawImage(N,0,0,fe,Ge),ct("WebGLRenderer: Texture has been resized from ("+_e.width+"x"+_e.height+") to ("+fe+"x"+Ge+")."),Ne}else return"data"in N&&ct("WebGLRenderer: Image in DataTexture is too big ("+_e.width+"x"+_e.height+")."),N;return N}function g(N){return N.generateMipmaps}function m(N){n.generateMipmap(N)}function v(N){return N.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:N.isWebGL3DRenderTarget?n.TEXTURE_3D:N.isWebGLArrayRenderTarget||N.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(N,C,q,le,_e=!1){if(N!==null){if(n[N]!==void 0)return n[N];ct("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+N+"'")}let fe=C;if(C===n.RED&&(q===n.FLOAT&&(fe=n.R32F),q===n.HALF_FLOAT&&(fe=n.R16F),q===n.UNSIGNED_BYTE&&(fe=n.R8)),C===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(fe=n.R8UI),q===n.UNSIGNED_SHORT&&(fe=n.R16UI),q===n.UNSIGNED_INT&&(fe=n.R32UI),q===n.BYTE&&(fe=n.R8I),q===n.SHORT&&(fe=n.R16I),q===n.INT&&(fe=n.R32I)),C===n.RG&&(q===n.FLOAT&&(fe=n.RG32F),q===n.HALF_FLOAT&&(fe=n.RG16F),q===n.UNSIGNED_BYTE&&(fe=n.RG8)),C===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(fe=n.RG8UI),q===n.UNSIGNED_SHORT&&(fe=n.RG16UI),q===n.UNSIGNED_INT&&(fe=n.RG32UI),q===n.BYTE&&(fe=n.RG8I),q===n.SHORT&&(fe=n.RG16I),q===n.INT&&(fe=n.RG32I)),C===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(fe=n.RGB8UI),q===n.UNSIGNED_SHORT&&(fe=n.RGB16UI),q===n.UNSIGNED_INT&&(fe=n.RGB32UI),q===n.BYTE&&(fe=n.RGB8I),q===n.SHORT&&(fe=n.RGB16I),q===n.INT&&(fe=n.RGB32I)),C===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(fe=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(fe=n.RGBA16UI),q===n.UNSIGNED_INT&&(fe=n.RGBA32UI),q===n.BYTE&&(fe=n.RGBA8I),q===n.SHORT&&(fe=n.RGBA16I),q===n.INT&&(fe=n.RGBA32I)),C===n.RGB&&(q===n.UNSIGNED_INT_5_9_9_9_REV&&(fe=n.RGB9_E5),q===n.UNSIGNED_INT_10F_11F_11F_REV&&(fe=n.R11F_G11F_B10F)),C===n.RGBA){let Ge=_e?_o:Tt.getTransfer(le);q===n.FLOAT&&(fe=n.RGBA32F),q===n.HALF_FLOAT&&(fe=n.RGBA16F),q===n.UNSIGNED_BYTE&&(fe=Ge===Lt?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT_4_4_4_4&&(fe=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(fe=n.RGB5_A1)}return(fe===n.R16F||fe===n.R32F||fe===n.RG16F||fe===n.RG32F||fe===n.RGBA16F||fe===n.RGBA32F)&&e.get("EXT_color_buffer_float"),fe}function b(N,C){let q;return N?C===null||C===Hi||C===Fa?q=n.DEPTH24_STENCIL8:C===Ti?q=n.DEPTH32F_STENCIL8:C===Oa&&(q=n.DEPTH24_STENCIL8,ct("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===Hi||C===Fa?q=n.DEPTH_COMPONENT24:C===Ti?q=n.DEPTH_COMPONENT32F:C===Oa&&(q=n.DEPTH_COMPONENT16),q}function _(N,C){return g(N)===!0||N.isFramebufferTexture&&N.minFilter!==En&&N.minFilter!==tn?Math.log2(Math.max(C.width,C.height))+1:N.mipmaps!==void 0&&N.mipmaps.length>0?N.mipmaps.length:N.isCompressedTexture&&Array.isArray(N.image)?C.mipmaps.length:1}function M(N){let C=N.target;C.removeEventListener("dispose",M),I(C),C.isVideoTexture&&d.delete(C)}function R(N){let C=N.target;C.removeEventListener("dispose",R),E(C)}function I(N){let C=i.get(N);if(C.__webglInit===void 0)return;let q=N.source,le=f.get(q);if(le){let _e=le[C.__cacheKey];_e.usedTimes--,_e.usedTimes===0&&w(N),Object.keys(le).length===0&&f.delete(q)}i.remove(N)}function w(N){let C=i.get(N);n.deleteTexture(C.__webglTexture);let q=N.source,le=f.get(q);delete le[C.__cacheKey],a.memory.textures--}function E(N){let C=i.get(N);if(N.depthTexture&&(N.depthTexture.dispose(),i.remove(N.depthTexture)),N.isWebGLCubeRenderTarget)for(let le=0;le<6;le++){if(Array.isArray(C.__webglFramebuffer[le]))for(let _e=0;_e<C.__webglFramebuffer[le].length;_e++)n.deleteFramebuffer(C.__webglFramebuffer[le][_e]);else n.deleteFramebuffer(C.__webglFramebuffer[le]);C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer[le])}else{if(Array.isArray(C.__webglFramebuffer))for(let le=0;le<C.__webglFramebuffer.length;le++)n.deleteFramebuffer(C.__webglFramebuffer[le]);else n.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&n.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let le=0;le<C.__webglColorRenderbuffer.length;le++)C.__webglColorRenderbuffer[le]&&n.deleteRenderbuffer(C.__webglColorRenderbuffer[le]);C.__webglDepthRenderbuffer&&n.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let q=N.textures;for(let le=0,_e=q.length;le<_e;le++){let fe=i.get(q[le]);fe.__webglTexture&&(n.deleteTexture(fe.__webglTexture),a.memory.textures--),i.remove(q[le])}i.remove(N)}let A=0;function L(){A=0}function S(){let N=A;return N>=s.maxTextures&&ct("WebGLTextures: Trying to use "+N+" texture units while this GPU supports only "+s.maxTextures),A+=1,N}function k(N){let C=[];return C.push(N.wrapS),C.push(N.wrapT),C.push(N.wrapR||0),C.push(N.magFilter),C.push(N.minFilter),C.push(N.anisotropy),C.push(N.internalFormat),C.push(N.format),C.push(N.type),C.push(N.generateMipmaps),C.push(N.premultiplyAlpha),C.push(N.flipY),C.push(N.unpackAlignment),C.push(N.colorSpace),C.join()}function P(N,C){let q=i.get(N);if(N.isVideoTexture&&Oe(N),N.isRenderTargetTexture===!1&&N.isExternalTexture!==!0&&N.version>0&&q.__version!==N.version){let le=N.image;if(le===null)ct("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)ct("WebGLRenderer: Texture marked for update but image is incomplete");else{j(q,N,C);return}}else N.isExternalTexture&&(q.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+C)}function D(N,C){let q=i.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&q.__version!==N.version){j(q,N,C);return}else N.isExternalTexture&&(q.__webglTexture=N.sourceTexture?N.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+C)}function F(N,C){let q=i.get(N);if(N.isRenderTargetTexture===!1&&N.version>0&&q.__version!==N.version){j(q,N,C);return}t.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+C)}function B(N,C){let q=i.get(N);if(N.isCubeDepthTexture!==!0&&N.version>0&&q.__version!==N.version){Z(q,N,C);return}t.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+C)}let U={[wi]:n.REPEAT,[yi]:n.CLAMP_TO_EDGE,[cc]:n.MIRRORED_REPEAT},H={[En]:n.NEAREST,[Vm]:n.NEAREST_MIPMAP_NEAREST,[Qo]:n.NEAREST_MIPMAP_LINEAR,[tn]:n.LINEAR,[jc]:n.LINEAR_MIPMAP_NEAREST,[rs]:n.LINEAR_MIPMAP_LINEAR},Y={[Wm]:n.NEVER,[Zm]:n.ALWAYS,[qm]:n.LESS,[Dd]:n.LEQUAL,[Xm]:n.EQUAL,[Nd]:n.GEQUAL,[Ym]:n.GREATER,[jm]:n.NOTEQUAL};function ve(N,C){if(C.type===Ti&&e.has("OES_texture_float_linear")===!1&&(C.magFilter===tn||C.magFilter===jc||C.magFilter===Qo||C.magFilter===rs||C.minFilter===tn||C.minFilter===jc||C.minFilter===Qo||C.minFilter===rs)&&ct("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(N,n.TEXTURE_WRAP_S,U[C.wrapS]),n.texParameteri(N,n.TEXTURE_WRAP_T,U[C.wrapT]),(N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY)&&n.texParameteri(N,n.TEXTURE_WRAP_R,U[C.wrapR]),n.texParameteri(N,n.TEXTURE_MAG_FILTER,H[C.magFilter]),n.texParameteri(N,n.TEXTURE_MIN_FILTER,H[C.minFilter]),C.compareFunction&&(n.texParameteri(N,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(N,n.TEXTURE_COMPARE_FUNC,Y[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===En||C.minFilter!==Qo&&C.minFilter!==rs||C.type===Ti&&e.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||i.get(C).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");n.texParameterf(N,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,s.getMaxAnisotropy())),i.get(C).__currentAnisotropy=C.anisotropy}}}function X(N,C){let q=!1;N.__webglInit===void 0&&(N.__webglInit=!0,C.addEventListener("dispose",M));let le=C.source,_e=f.get(le);_e===void 0&&(_e={},f.set(le,_e));let fe=k(C);if(fe!==N.__cacheKey){_e[fe]===void 0&&(_e[fe]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,q=!0),_e[fe].usedTimes++;let Ge=_e[N.__cacheKey];Ge!==void 0&&(_e[N.__cacheKey].usedTimes--,Ge.usedTimes===0&&w(C)),N.__cacheKey=fe,N.__webglTexture=_e[fe].texture}return q}function oe(N,C,q){return Math.floor(Math.floor(N/q)/C)}function Ee(N,C,q,le){let fe=N.updateRanges;if(fe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,C.width,C.height,q,le,C.data);else{fe.sort((Ie,Be)=>Ie.start-Be.start);let Ge=0;for(let Ie=1;Ie<fe.length;Ie++){let Be=fe[Ge],Ze=fe[Ie],Ye=Be.start+Be.count,Ue=oe(Ze.start,C.width,4),rt=oe(Be.start,C.width,4);Ze.start<=Ye+1&&Ue===rt&&oe(Ze.start+Ze.count-1,C.width,4)===Ue?Be.count=Math.max(Be.count,Ze.start+Ze.count-Be.start):(++Ge,fe[Ge]=Ze)}fe.length=Ge+1;let Ne=n.getParameter(n.UNPACK_ROW_LENGTH),Xe=n.getParameter(n.UNPACK_SKIP_PIXELS),lt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,C.width);for(let Ie=0,Be=fe.length;Ie<Be;Ie++){let Ze=fe[Ie],Ye=Math.floor(Ze.start/4),Ue=Math.ceil(Ze.count/4),rt=Ye%C.width,J=Math.floor(Ye/C.width),$e=Ue,ke=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,rt),n.pixelStorei(n.UNPACK_SKIP_ROWS,J),t.texSubImage2D(n.TEXTURE_2D,0,rt,J,$e,ke,q,le,C.data)}N.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,Ne),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Xe),n.pixelStorei(n.UNPACK_SKIP_ROWS,lt)}}function j(N,C,q){let le=n.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(le=n.TEXTURE_2D_ARRAY),C.isData3DTexture&&(le=n.TEXTURE_3D);let _e=X(N,C),fe=C.source;t.bindTexture(le,N.__webglTexture,n.TEXTURE0+q);let Ge=i.get(fe);if(fe.version!==Ge.__version||_e===!0){t.activeTexture(n.TEXTURE0+q);let Ne=Tt.getPrimaries(Tt.workingColorSpace),Xe=C.colorSpace===Is?null:Tt.getPrimaries(C.colorSpace),lt=C.colorSpace===Is||Ne===Xe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,lt);let Ie=x(C.image,!1,s.maxTextureSize);Ie=te(C,Ie);let Be=r.convert(C.format,C.colorSpace),Ze=r.convert(C.type),Ye=y(C.internalFormat,Be,Ze,C.colorSpace,C.isVideoTexture);ve(le,C);let Ue,rt=C.mipmaps,J=C.isVideoTexture!==!0,$e=Ge.__version===void 0||_e===!0,ke=fe.dataReady,qe=_(C,Ie);if(C.isDepthTexture)Ye=b(C.format===er,C.type),$e&&(J?t.texStorage2D(n.TEXTURE_2D,1,Ye,Ie.width,Ie.height):t.texImage2D(n.TEXTURE_2D,0,Ye,Ie.width,Ie.height,0,Be,Ze,null));else if(C.isDataTexture)if(rt.length>0){J&&$e&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,rt[0].width,rt[0].height);for(let ye=0,ce=rt.length;ye<ce;ye++)Ue=rt[ye],J?ke&&t.texSubImage2D(n.TEXTURE_2D,ye,0,0,Ue.width,Ue.height,Be,Ze,Ue.data):t.texImage2D(n.TEXTURE_2D,ye,Ye,Ue.width,Ue.height,0,Be,Ze,Ue.data);C.generateMipmaps=!1}else J?($e&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,Ie.width,Ie.height),ke&&Ee(C,Ie,Be,Ze)):t.texImage2D(n.TEXTURE_2D,0,Ye,Ie.width,Ie.height,0,Be,Ze,Ie.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){J&&$e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ye,rt[0].width,rt[0].height,Ie.depth);for(let ye=0,ce=rt.length;ye<ce;ye++)if(Ue=rt[ye],C.format!==Ai)if(Be!==null)if(J){if(ke)if(C.layerUpdates.size>0){let Pe=ep(Ue.width,Ue.height,C.format,C.type);for(let it of C.layerUpdates){let vt=Ue.data.subarray(it*Pe/Ue.data.BYTES_PER_ELEMENT,(it+1)*Pe/Ue.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ye,0,0,it,Ue.width,Ue.height,1,Be,vt)}C.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ye,0,0,0,Ue.width,Ue.height,Ie.depth,Be,Ue.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ye,Ye,Ue.width,Ue.height,Ie.depth,0,Ue.data,0,0);else ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else J?ke&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ye,0,0,0,Ue.width,Ue.height,Ie.depth,Be,Ze,Ue.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ye,Ye,Ue.width,Ue.height,Ie.depth,0,Be,Ze,Ue.data)}else{J&&$e&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,rt[0].width,rt[0].height);for(let ye=0,ce=rt.length;ye<ce;ye++)Ue=rt[ye],C.format!==Ai?Be!==null?J?ke&&t.compressedTexSubImage2D(n.TEXTURE_2D,ye,0,0,Ue.width,Ue.height,Be,Ue.data):t.compressedTexImage2D(n.TEXTURE_2D,ye,Ye,Ue.width,Ue.height,0,Ue.data):ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):J?ke&&t.texSubImage2D(n.TEXTURE_2D,ye,0,0,Ue.width,Ue.height,Be,Ze,Ue.data):t.texImage2D(n.TEXTURE_2D,ye,Ye,Ue.width,Ue.height,0,Be,Ze,Ue.data)}else if(C.isDataArrayTexture)if(J){if($e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ye,Ie.width,Ie.height,Ie.depth),ke)if(C.layerUpdates.size>0){let ye=ep(Ie.width,Ie.height,C.format,C.type);for(let ce of C.layerUpdates){let Pe=Ie.data.subarray(ce*ye/Ie.data.BYTES_PER_ELEMENT,(ce+1)*ye/Ie.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ce,Ie.width,Ie.height,1,Be,Ze,Pe)}C.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Ie.width,Ie.height,Ie.depth,Be,Ze,Ie.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ye,Ie.width,Ie.height,Ie.depth,0,Be,Ze,Ie.data);else if(C.isData3DTexture)J?($e&&t.texStorage3D(n.TEXTURE_3D,qe,Ye,Ie.width,Ie.height,Ie.depth),ke&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Ie.width,Ie.height,Ie.depth,Be,Ze,Ie.data)):t.texImage3D(n.TEXTURE_3D,0,Ye,Ie.width,Ie.height,Ie.depth,0,Be,Ze,Ie.data);else if(C.isFramebufferTexture){if($e)if(J)t.texStorage2D(n.TEXTURE_2D,qe,Ye,Ie.width,Ie.height);else{let ye=Ie.width,ce=Ie.height;for(let Pe=0;Pe<qe;Pe++)t.texImage2D(n.TEXTURE_2D,Pe,Ye,ye,ce,0,Be,Ze,null),ye>>=1,ce>>=1}}else if(rt.length>0){if(J&&$e){let ye=re(rt[0]);t.texStorage2D(n.TEXTURE_2D,qe,Ye,ye.width,ye.height)}for(let ye=0,ce=rt.length;ye<ce;ye++)Ue=rt[ye],J?ke&&t.texSubImage2D(n.TEXTURE_2D,ye,0,0,Be,Ze,Ue):t.texImage2D(n.TEXTURE_2D,ye,Ye,Be,Ze,Ue);C.generateMipmaps=!1}else if(J){if($e){let ye=re(Ie);t.texStorage2D(n.TEXTURE_2D,qe,Ye,ye.width,ye.height)}ke&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Be,Ze,Ie)}else t.texImage2D(n.TEXTURE_2D,0,Ye,Be,Ze,Ie);g(C)&&m(le),Ge.__version=fe.version,C.onUpdate&&C.onUpdate(C)}N.__version=C.version}function Z(N,C,q){if(C.image.length!==6)return;let le=X(N,C),_e=C.source;t.bindTexture(n.TEXTURE_CUBE_MAP,N.__webglTexture,n.TEXTURE0+q);let fe=i.get(_e);if(_e.version!==fe.__version||le===!0){t.activeTexture(n.TEXTURE0+q);let Ge=Tt.getPrimaries(Tt.workingColorSpace),Ne=C.colorSpace===Is?null:Tt.getPrimaries(C.colorSpace),Xe=C.colorSpace===Is||Ge===Ne?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe);let lt=C.isCompressedTexture||C.image[0].isCompressedTexture,Ie=C.image[0]&&C.image[0].isDataTexture,Be=[];for(let ce=0;ce<6;ce++)!lt&&!Ie?Be[ce]=x(C.image[ce],!0,s.maxCubemapSize):Be[ce]=Ie?C.image[ce].image:C.image[ce],Be[ce]=te(C,Be[ce]);let Ze=Be[0],Ye=r.convert(C.format,C.colorSpace),Ue=r.convert(C.type),rt=y(C.internalFormat,Ye,Ue,C.colorSpace),J=C.isVideoTexture!==!0,$e=fe.__version===void 0||le===!0,ke=_e.dataReady,qe=_(C,Ze);ve(n.TEXTURE_CUBE_MAP,C);let ye;if(lt){J&&$e&&t.texStorage2D(n.TEXTURE_CUBE_MAP,qe,rt,Ze.width,Ze.height);for(let ce=0;ce<6;ce++){ye=Be[ce].mipmaps;for(let Pe=0;Pe<ye.length;Pe++){let it=ye[Pe];C.format!==Ai?Ye!==null?J?ke&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,0,0,it.width,it.height,Ye,it.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,rt,it.width,it.height,0,it.data):ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):J?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,0,0,it.width,it.height,Ye,Ue,it.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe,rt,it.width,it.height,0,Ye,Ue,it.data)}}}else{if(ye=C.mipmaps,J&&$e){ye.length>0&&qe++;let ce=re(Be[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,qe,rt,ce.width,ce.height)}for(let ce=0;ce<6;ce++)if(Ie){J?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,0,0,Be[ce].width,Be[ce].height,Ye,Ue,Be[ce].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,rt,Be[ce].width,Be[ce].height,0,Ye,Ue,Be[ce].data);for(let Pe=0;Pe<ye.length;Pe++){let vt=ye[Pe].image[ce].image;J?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,0,0,vt.width,vt.height,Ye,Ue,vt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,rt,vt.width,vt.height,0,Ye,Ue,vt.data)}}else{J?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,0,0,Ye,Ue,Be[ce]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0,rt,Ye,Ue,Be[ce]);for(let Pe=0;Pe<ye.length;Pe++){let it=ye[Pe];J?ke&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,0,0,Ye,Ue,it.image[ce]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ce,Pe+1,rt,Ye,Ue,it.image[ce])}}}g(C)&&m(n.TEXTURE_CUBE_MAP),fe.__version=_e.version,C.onUpdate&&C.onUpdate(C)}N.__version=C.version}function W(N,C,q,le,_e,fe){let Ge=r.convert(q.format,q.colorSpace),Ne=r.convert(q.type),Xe=y(q.internalFormat,Ge,Ne,q.colorSpace),lt=i.get(C),Ie=i.get(q);if(Ie.__renderTarget=C,!lt.__hasExternalTextures){let Be=Math.max(1,C.width>>fe),Ze=Math.max(1,C.height>>fe);_e===n.TEXTURE_3D||_e===n.TEXTURE_2D_ARRAY?t.texImage3D(_e,fe,Xe,Be,Ze,C.depth,0,Ge,Ne,null):t.texImage2D(_e,fe,Xe,Be,Ze,0,Ge,Ne,null)}t.bindFramebuffer(n.FRAMEBUFFER,N),Ve(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,_e,Ie.__webglTexture,0,z(C)):(_e===n.TEXTURE_2D||_e>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&_e<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,le,_e,Ie.__webglTexture,fe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function de(N,C,q){if(n.bindRenderbuffer(n.RENDERBUFFER,N),C.depthBuffer){let le=C.depthTexture,_e=le&&le.isDepthTexture?le.type:null,fe=b(C.stencilBuffer,_e),Ge=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;Ve(C)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(C),fe,C.width,C.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(C),fe,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,fe,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ge,n.RENDERBUFFER,N)}else{let le=C.textures;for(let _e=0;_e<le.length;_e++){let fe=le[_e],Ge=r.convert(fe.format,fe.colorSpace),Ne=r.convert(fe.type),Xe=y(fe.internalFormat,Ge,Ne,fe.colorSpace);Ve(C)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(C),Xe,C.width,C.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(C),Xe,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,Xe,C.width,C.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function he(N,C,q){let le=C.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,N),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let _e=i.get(C.depthTexture);if(_e.__renderTarget=C,(!_e.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),le){if(_e.__webglInit===void 0&&(_e.__webglInit=!0,C.depthTexture.addEventListener("dispose",M)),_e.__webglTexture===void 0){_e.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,_e.__webglTexture),ve(n.TEXTURE_CUBE_MAP,C.depthTexture);let lt=r.convert(C.depthTexture.format),Ie=r.convert(C.depthTexture.type),Be;C.depthTexture.format===Ki?Be=n.DEPTH_COMPONENT24:C.depthTexture.format===er&&(Be=n.DEPTH24_STENCIL8);for(let Ze=0;Ze<6;Ze++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ze,0,Be,C.width,C.height,0,lt,Ie,null)}}else P(C.depthTexture,0);let fe=_e.__webglTexture,Ge=z(C),Ne=le?n.TEXTURE_CUBE_MAP_POSITIVE_X+q:n.TEXTURE_2D,Xe=C.depthTexture.format===er?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(C.depthTexture.format===Ki)Ve(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Xe,Ne,fe,0,Ge):n.framebufferTexture2D(n.FRAMEBUFFER,Xe,Ne,fe,0);else if(C.depthTexture.format===er)Ve(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Xe,Ne,fe,0,Ge):n.framebufferTexture2D(n.FRAMEBUFFER,Xe,Ne,fe,0);else throw new Error("Unknown depthTexture format")}function Re(N){let C=i.get(N),q=N.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==N.depthTexture){let le=N.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),le){let _e=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,le.removeEventListener("dispose",_e)};le.addEventListener("dispose",_e),C.__depthDisposeCallback=_e}C.__boundDepthTexture=le}if(N.depthTexture&&!C.__autoAllocateDepthBuffer)if(q)for(let le=0;le<6;le++)he(C.__webglFramebuffer[le],N,le);else{let le=N.texture.mipmaps;le&&le.length>0?he(C.__webglFramebuffer[0],N,0):he(C.__webglFramebuffer,N,0)}else if(q){C.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[le]),C.__webglDepthbuffer[le]===void 0)C.__webglDepthbuffer[le]=n.createRenderbuffer(),de(C.__webglDepthbuffer[le],N,!1);else{let _e=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=C.__webglDepthbuffer[le];n.bindRenderbuffer(n.RENDERBUFFER,fe),n.framebufferRenderbuffer(n.FRAMEBUFFER,_e,n.RENDERBUFFER,fe)}}else{let le=N.texture.mipmaps;if(le&&le.length>0?t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=n.createRenderbuffer(),de(C.__webglDepthbuffer,N,!1);else{let _e=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=C.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,fe),n.framebufferRenderbuffer(n.FRAMEBUFFER,_e,n.RENDERBUFFER,fe)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function be(N,C,q){let le=i.get(N);C!==void 0&&W(le.__webglFramebuffer,N,N.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&Re(N)}function Ae(N){let C=N.texture,q=i.get(N),le=i.get(C);N.addEventListener("dispose",R);let _e=N.textures,fe=N.isWebGLCubeRenderTarget===!0,Ge=_e.length>1;if(Ge||(le.__webglTexture===void 0&&(le.__webglTexture=n.createTexture()),le.__version=C.version,a.memory.textures++),fe){q.__webglFramebuffer=[];for(let Ne=0;Ne<6;Ne++)if(C.mipmaps&&C.mipmaps.length>0){q.__webglFramebuffer[Ne]=[];for(let Xe=0;Xe<C.mipmaps.length;Xe++)q.__webglFramebuffer[Ne][Xe]=n.createFramebuffer()}else q.__webglFramebuffer[Ne]=n.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){q.__webglFramebuffer=[];for(let Ne=0;Ne<C.mipmaps.length;Ne++)q.__webglFramebuffer[Ne]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(Ge)for(let Ne=0,Xe=_e.length;Ne<Xe;Ne++){let lt=i.get(_e[Ne]);lt.__webglTexture===void 0&&(lt.__webglTexture=n.createTexture(),a.memory.textures++)}if(N.samples>0&&Ve(N)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let Ne=0;Ne<_e.length;Ne++){let Xe=_e[Ne];q.__webglColorRenderbuffer[Ne]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[Ne]);let lt=r.convert(Xe.format,Xe.colorSpace),Ie=r.convert(Xe.type),Be=y(Xe.internalFormat,lt,Ie,Xe.colorSpace,N.isXRRenderTarget===!0),Ze=z(N);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ze,Be,N.width,N.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ne,n.RENDERBUFFER,q.__webglColorRenderbuffer[Ne])}n.bindRenderbuffer(n.RENDERBUFFER,null),N.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),de(q.__webglDepthRenderbuffer,N,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(fe){t.bindTexture(n.TEXTURE_CUBE_MAP,le.__webglTexture),ve(n.TEXTURE_CUBE_MAP,C);for(let Ne=0;Ne<6;Ne++)if(C.mipmaps&&C.mipmaps.length>0)for(let Xe=0;Xe<C.mipmaps.length;Xe++)W(q.__webglFramebuffer[Ne][Xe],N,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,Xe);else W(q.__webglFramebuffer[Ne],N,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Ne,0);g(C)&&m(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ge){for(let Ne=0,Xe=_e.length;Ne<Xe;Ne++){let lt=_e[Ne],Ie=i.get(lt),Be=n.TEXTURE_2D;(N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Be=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Be,Ie.__webglTexture),ve(Be,lt),W(q.__webglFramebuffer,N,lt,n.COLOR_ATTACHMENT0+Ne,Be,0),g(lt)&&m(Be)}t.unbindTexture()}else{let Ne=n.TEXTURE_2D;if((N.isWebGL3DRenderTarget||N.isWebGLArrayRenderTarget)&&(Ne=N.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Ne,le.__webglTexture),ve(Ne,C),C.mipmaps&&C.mipmaps.length>0)for(let Xe=0;Xe<C.mipmaps.length;Xe++)W(q.__webglFramebuffer[Xe],N,C,n.COLOR_ATTACHMENT0,Ne,Xe);else W(q.__webglFramebuffer,N,C,n.COLOR_ATTACHMENT0,Ne,0);g(C)&&m(Ne),t.unbindTexture()}N.depthBuffer&&Re(N)}function K(N){let C=N.textures;for(let q=0,le=C.length;q<le;q++){let _e=C[q];if(g(_e)){let fe=v(N),Ge=i.get(_e).__webglTexture;t.bindTexture(fe,Ge),m(fe),t.unbindTexture()}}}let xe=[],ge=[];function Ce(N){if(N.samples>0){if(Ve(N)===!1){let C=N.textures,q=N.width,le=N.height,_e=n.COLOR_BUFFER_BIT,fe=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ge=i.get(N),Ne=C.length>1;if(Ne)for(let lt=0;lt<C.length;lt++)t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ge.__webglMultisampledFramebuffer);let Xe=N.texture.mipmaps;Xe&&Xe.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer);for(let lt=0;lt<C.length;lt++){if(N.resolveDepthBuffer&&(N.depthBuffer&&(_e|=n.DEPTH_BUFFER_BIT),N.stencilBuffer&&N.resolveStencilBuffer&&(_e|=n.STENCIL_BUFFER_BIT)),Ne){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ge.__webglColorRenderbuffer[lt]);let Ie=i.get(C[lt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ie,0)}n.blitFramebuffer(0,0,q,le,0,0,q,le,_e,n.NEAREST),l===!0&&(xe.length=0,ge.length=0,xe.push(n.COLOR_ATTACHMENT0+lt),N.depthBuffer&&N.resolveDepthBuffer===!1&&(xe.push(fe),ge.push(fe),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,ge)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,xe))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Ne)for(let lt=0;lt<C.length;lt++){t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.RENDERBUFFER,Ge.__webglColorRenderbuffer[lt]);let Ie=i.get(C[lt]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+lt,n.TEXTURE_2D,Ie,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ge.__webglMultisampledFramebuffer)}else if(N.depthBuffer&&N.resolveDepthBuffer===!1&&l){let C=N.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[C])}}}function z(N){return Math.min(s.maxSamples,N.samples)}function Ve(N){let C=i.get(N);return N.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function Oe(N){let C=a.render.frame;d.get(N)!==C&&(d.set(N,C),N.update())}function te(N,C){let q=N.colorSpace,le=N.format,_e=N.type;return N.isCompressedTexture===!0||N.isVideoTexture===!0||q!==kr&&q!==Is&&(Tt.getTransfer(q)===Lt?(le!==Ai||_e!==Jn)&&ct("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):dt("WebGLTextures: Unsupported texture color space:",q)),C}function re(N){return typeof HTMLImageElement<"u"&&N instanceof HTMLImageElement?(c.width=N.naturalWidth||N.width,c.height=N.naturalHeight||N.height):typeof VideoFrame<"u"&&N instanceof VideoFrame?(c.width=N.displayWidth,c.height=N.displayHeight):(c.width=N.width,c.height=N.height),c}this.allocateTextureUnit=S,this.resetTextureUnits=L,this.setTexture2D=P,this.setTexture2DArray=D,this.setTexture3D=F,this.setTextureCube=B,this.rebindTextures=be,this.setupRenderTarget=Ae,this.updateRenderTargetMipmap=K,this.updateMultisampleRenderTarget=Ce,this.setupDepthRenderbuffer=Re,this.setupFrameBufferTexture=W,this.useMultisampledRTT=Ve,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function j2(n,e){function t(i,s=Is){let r,a=Tt.getTransfer(s);if(i===Jn)return n.UNSIGNED_BYTE;if(i===Jc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Kc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Hf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Vf)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Bf)return n.BYTE;if(i===zf)return n.SHORT;if(i===Oa)return n.UNSIGNED_SHORT;if(i===Zc)return n.INT;if(i===Hi)return n.UNSIGNED_INT;if(i===Ti)return n.FLOAT;if(i===as)return n.HALF_FLOAT;if(i===Gf)return n.ALPHA;if(i===$f)return n.RGB;if(i===Ai)return n.RGBA;if(i===Ki)return n.DEPTH_COMPONENT;if(i===er)return n.DEPTH_STENCIL;if(i===tr)return n.RED;if(i===Qc)return n.RED_INTEGER;if(i===Ur)return n.RG;if(i===ed)return n.RG_INTEGER;if(i===td)return n.RGBA_INTEGER;if(i===el||i===tl||i===nl||i===il)if(a===Lt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===el)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===tl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===nl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===il)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===el)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===tl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===nl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===il)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===nd||i===id||i===sd||i===rd)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===nd)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===id)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===sd)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===rd)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ad||i===od||i===ld||i===cd||i===dd||i===hd||i===fd)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ad||i===od)return a===Lt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===ld)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===cd)return r.COMPRESSED_R11_EAC;if(i===dd)return r.COMPRESSED_SIGNED_R11_EAC;if(i===hd)return r.COMPRESSED_RG11_EAC;if(i===fd)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===pd||i===ud||i===md||i===gd||i===xd||i===vd||i===bd||i===yd||i===wd||i===_d||i===Md||i===Sd||i===Ed||i===Td)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===pd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ud)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===md)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===gd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===xd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===vd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===bd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===yd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===wd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===_d)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Md)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Sd)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ed)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Td)return a===Lt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ad||i===Rd||i===Cd)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Ad)return a===Lt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Rd)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Cd)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Id||i===kd||i===Pd||i===Ld)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Id)return r.COMPRESSED_RED_RGTC1_EXT;if(i===kd)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Pd)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ld)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Fa?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Z2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,J2=`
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

}`,up=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Oo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new nn({vertexShader:Z2,fragmentShader:J2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ft(new oi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mp=class extends Rs{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,h=null,f=null,p=null,u=null,x=typeof XRWebGLBinding<"u",g=new up,m={},v=t.getContextAttributes(),y=null,b=null,_=[],M=[],R=new Fe,I=null,w=new Yt;w.viewport=new Qt;let E=new Yt;E.viewport=new Qt;let A=[w,E],L=new Oc,S=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let Z=_[j];return Z===void 0&&(Z=new Aa,_[j]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(j){let Z=_[j];return Z===void 0&&(Z=new Aa,_[j]=Z),Z.getGripSpace()},this.getHand=function(j){let Z=_[j];return Z===void 0&&(Z=new Aa,_[j]=Z),Z.getHandSpace()};function P(j){let Z=M.indexOf(j.inputSource);if(Z===-1)return;let W=_[Z];W!==void 0&&(W.update(j.inputSource,j.frame,c||a),W.dispatchEvent({type:j.type,data:j.inputSource}))}function D(){s.removeEventListener("select",P),s.removeEventListener("selectstart",P),s.removeEventListener("selectend",P),s.removeEventListener("squeeze",P),s.removeEventListener("squeezestart",P),s.removeEventListener("squeezeend",P),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",F);for(let j=0;j<_.length;j++){let Z=M[j];Z!==null&&(M[j]=null,_[j].disconnect(Z))}S=null,k=null,g.reset();for(let j in m)delete m[j];e.setRenderTarget(y),p=null,f=null,h=null,s=null,b=null,Ee.stop(),i.isPresenting=!1,e.setPixelRatio(I),e.setSize(R.width,R.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,i.isPresenting===!0&&ct("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,i.isPresenting===!0&&ct("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return u},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",P),s.addEventListener("selectstart",P),s.addEventListener("selectend",P),s.addEventListener("squeeze",P),s.addEventListener("squeezestart",P),s.addEventListener("squeezeend",P),s.addEventListener("end",D),s.addEventListener("inputsourceschange",F),v.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(R),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let W=null,de=null,he=null;v.depth&&(he=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,W=v.stencil?er:Ki,de=v.stencil?Fa:Hi);let Re={colorFormat:t.RGBA8,depthFormat:he,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Re),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),b=new ii(f.textureWidth,f.textureHeight,{format:Ai,type:Jn,depthTexture:new Xs(f.textureWidth,f.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,W),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let W={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,W),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new ii(p.framebufferWidth,p.framebufferHeight,{format:Ai,type:Jn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ee.setContext(s),Ee.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function F(j){for(let Z=0;Z<j.removed.length;Z++){let W=j.removed[Z],de=M.indexOf(W);de>=0&&(M[de]=null,_[de].disconnect(W))}for(let Z=0;Z<j.added.length;Z++){let W=j.added[Z],de=M.indexOf(W);if(de===-1){for(let Re=0;Re<_.length;Re++)if(Re>=M.length){M.push(W),de=Re;break}else if(M[Re]===null){M[Re]=W,de=Re;break}if(de===-1)break}let he=_[de];he&&he.connect(W)}}let B=new G,U=new G;function H(j,Z,W){B.setFromMatrixPosition(Z.matrixWorld),U.setFromMatrixPosition(W.matrixWorld);let de=B.distanceTo(U),he=Z.projectionMatrix.elements,Re=W.projectionMatrix.elements,be=he[14]/(he[10]-1),Ae=he[14]/(he[10]+1),K=(he[9]+1)/he[5],xe=(he[9]-1)/he[5],ge=(he[8]-1)/he[0],Ce=(Re[8]+1)/Re[0],z=be*ge,Ve=be*Ce,Oe=de/(-ge+Ce),te=Oe*-ge;if(Z.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(te),j.translateZ(Oe),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),he[10]===-1)j.projectionMatrix.copy(Z.projectionMatrix),j.projectionMatrixInverse.copy(Z.projectionMatrixInverse);else{let re=be+Oe,N=Ae+Oe,C=z-te,q=Ve+(de-te),le=K*Ae/N*re,_e=xe*Ae/N*re;j.projectionMatrix.makePerspective(C,q,le,_e,re,N),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function Y(j,Z){Z===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(Z.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let Z=j.near,W=j.far;g.texture!==null&&(g.depthNear>0&&(Z=g.depthNear),g.depthFar>0&&(W=g.depthFar)),L.near=E.near=w.near=Z,L.far=E.far=w.far=W,(S!==L.near||k!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),S=L.near,k=L.far),L.layers.mask=j.layers.mask|6,w.layers.mask=L.layers.mask&3,E.layers.mask=L.layers.mask&5;let de=j.parent,he=L.cameras;Y(L,de);for(let Re=0;Re<he.length;Re++)Y(he[Re],de);he.length===2?H(L,w,E):L.projectionMatrix.copy(w.projectionMatrix),ve(j,L,de)};function ve(j,Z,W){W===null?j.matrix.copy(Z.matrixWorld):(j.matrix.copy(W.matrixWorld),j.matrix.invert(),j.matrix.multiply(Z.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(Z.projectionMatrix),j.projectionMatrixInverse.copy(Z.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Sa*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(j){l=j,f!==null&&(f.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(L)},this.getCameraTexture=function(j){return m[j]};let X=null;function oe(j,Z){if(d=Z.getViewerPose(c||a),u=Z,d!==null){let W=d.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let de=!1;W.length!==L.cameras.length&&(L.cameras.length=0,de=!0);for(let Ae=0;Ae<W.length;Ae++){let K=W[Ae],xe=null;if(p!==null)xe=p.getViewport(K);else{let Ce=h.getViewSubImage(f,K);xe=Ce.viewport,Ae===0&&(e.setRenderTargetTextures(b,Ce.colorTexture,Ce.depthStencilTexture),e.setRenderTarget(b))}let ge=A[Ae];ge===void 0&&(ge=new Yt,ge.layers.enable(Ae),ge.viewport=new Qt,A[Ae]=ge),ge.matrix.fromArray(K.transform.matrix),ge.matrix.decompose(ge.position,ge.quaternion,ge.scale),ge.projectionMatrix.fromArray(K.projectionMatrix),ge.projectionMatrixInverse.copy(ge.projectionMatrix).invert(),ge.viewport.set(xe.x,xe.y,xe.width,xe.height),Ae===0&&(L.matrix.copy(ge.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),de===!0&&L.cameras.push(ge)}let he=s.enabledFeatures;if(he&&he.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=i.getBinding();let Ae=h.getDepthInformation(W[0]);Ae&&Ae.isValid&&Ae.texture&&g.init(Ae,s.renderState)}if(he&&he.includes("camera-access")&&x){e.state.unbindTexture(),h=i.getBinding();for(let Ae=0;Ae<W.length;Ae++){let K=W[Ae].camera;if(K){let xe=m[K];xe||(xe=new Oo,m[K]=xe);let ge=h.getCameraImage(K);xe.sourceTexture=ge}}}}for(let W=0;W<_.length;W++){let de=M[W],he=_[W];de!==null&&he!==void 0&&he.update(de,Z,c||a)}X&&X(j,Z),Z.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Z}),u=null}let Ee=new R0;Ee.setAnimationLoop(oe),this.setAnimationLoop=function(j){X=j},this.dispose=function(){}}},Vr=new si,K2=new Et;function Q2(n,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,Zf(n)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,v,y,b){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),d(g,m)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&p(g,m,b)):m.isMeshMatcapMaterial?(r(g,m),u(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,v,y):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===kn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===kn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let v=e.get(m),y=v.envMap,b=v.envMapRotation;y&&(g.envMap.value=y,Vr.copy(b),Vr.x*=-1,Vr.y*=-1,Vr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Vr.y*=-1,Vr.z*=-1),g.envMapRotation.value.setFromMatrix4(K2.makeRotationFromEuler(Vr)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,v,y){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*v,g.scale.value=y*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function d(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function p(g,m,v){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===kn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function u(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let v=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function e_(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){let b=y.program;i.uniformBlockBinding(v,b)}function c(v,y){let b=s[v.id];b===void 0&&(u(v),b=d(v),s[v.id]=b,v.addEventListener("dispose",g));let _=y.program;i.updateUBOMapping(v,_);let M=e.render.frame;r[v.id]!==M&&(f(v),r[v.id]=M)}function d(v){let y=h();v.__bindingPointIndex=y;let b=n.createBuffer(),_=v.__size,M=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,b),n.bufferData(n.UNIFORM_BUFFER,_,M),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,b),b}function h(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return dt("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let y=s[v.id],b=v.uniforms,_=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let M=0,R=b.length;M<R;M++){let I=Array.isArray(b[M])?b[M]:[b[M]];for(let w=0,E=I.length;w<E;w++){let A=I[w];if(p(A,M,w,_)===!0){let L=A.__offset,S=Array.isArray(A.value)?A.value:[A.value],k=0;for(let P=0;P<S.length;P++){let D=S[P],F=x(D);typeof D=="number"||typeof D=="boolean"?(A.__data[0]=D,n.bufferSubData(n.UNIFORM_BUFFER,L+k,A.__data)):D.isMatrix3?(A.__data[0]=D.elements[0],A.__data[1]=D.elements[1],A.__data[2]=D.elements[2],A.__data[3]=0,A.__data[4]=D.elements[3],A.__data[5]=D.elements[4],A.__data[6]=D.elements[5],A.__data[7]=0,A.__data[8]=D.elements[6],A.__data[9]=D.elements[7],A.__data[10]=D.elements[8],A.__data[11]=0):(D.toArray(A.__data,k),k+=F.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,L,A.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,y,b,_){let M=v.value,R=y+"_"+b;if(_[R]===void 0)return typeof M=="number"||typeof M=="boolean"?_[R]=M:_[R]=M.clone(),!0;{let I=_[R];if(typeof M=="number"||typeof M=="boolean"){if(I!==M)return _[R]=M,!0}else if(I.equals(M)===!1)return I.copy(M),!0}return!1}function u(v){let y=v.uniforms,b=0,_=16;for(let R=0,I=y.length;R<I;R++){let w=Array.isArray(y[R])?y[R]:[y[R]];for(let E=0,A=w.length;E<A;E++){let L=w[E],S=Array.isArray(L.value)?L.value:[L.value];for(let k=0,P=S.length;k<P;k++){let D=S[k],F=x(D),B=b%_,U=B%F.boundary,H=B+U;b+=U,H!==0&&_-H<F.storage&&(b+=_-H),L.__data=new Float32Array(F.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=b,b+=F.storage}}}let M=b%_;return M>0&&(b+=_-M),v.__size=b,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?ct("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ct("WebGLRenderer: Unsupported uniform value type.",v),y}function g(v){let y=v.target;y.removeEventListener("dispose",g);let b=a.indexOf(y.__bindingPointIndex);a.splice(b,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function m(){for(let v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:m}}var t_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),os=null;function n_(){return os===null&&(os=new ts(t_,16,16,Ur,as),os.name="DFG_LUT",os.minFilter=tn,os.magFilter=tn,os.wrapS=yi,os.wrapT=yi,os.generateMipmaps=!1,os.needsUpdate=!0),os}var cs=class{constructor(e={}){let{canvas:t=Jm(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:p=Jn}=e;this.isWebGLRenderer=!0;let u;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=i.getContextAttributes().alpha}else u=a;let x=p,g=new Set([td,ed,Qc]),m=new Set([Jn,Hi,Oa,Fa,Jc,Kc]),v=new Uint32Array(4),y=new Int32Array(4),b=null,_=null,M=[],R=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Bi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,E=!1;this._outputColorSpace=Ht;let A=0,L=0,S=null,k=-1,P=null,D=new Qt,F=new Qt,B=null,U=new tt(0),H=0,Y=t.width,ve=t.height,X=1,oe=null,Ee=null,j=new Qt(0,0,Y,ve),Z=new Qt(0,0,Y,ve),W=!1,de=new Ra,he=!1,Re=!1,be=new Et,Ae=new G,K=new Qt,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ge=!1;function Ce(){return S===null?X:1}let z=i;function Ve(O,Q){return t.getContext(O,Q)}try{let O={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",it,!1),t.addEventListener("webglcontextrestored",vt,!1),t.addEventListener("webglcontextcreationerror",pt,!1),z===null){let Q="webgl2";if(z=Ve(Q,O),z===null)throw Ve(Q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(O){throw dt("WebGLRenderer: "+O.message),O}let Oe,te,re,N,C,q,le,_e,fe,Ge,Ne,Xe,lt,Ie,Be,Ze,Ye,Ue,rt,J,$e,ke,qe,ye;function ce(){Oe=new cw(z),Oe.init(),ke=new j2(z,Oe),te=new ew(z,Oe,e,ke),re=new X2(z,Oe),te.reversedDepthBuffer&&f&&re.buffers.depth.setReversed(!0),N=new fw(z),C=new P2,q=new Y2(z,Oe,re,C,te,ke,N),le=new nw(w),_e=new lw(w),fe=new gv(z),qe=new Ky(z,fe),Ge=new dw(z,fe,N,qe),Ne=new uw(z,Ge,fe,N),rt=new pw(z,te,q),Ze=new tw(C),Xe=new k2(w,le,_e,Oe,te,qe,Ze),lt=new Q2(w,C),Ie=new D2,Be=new z2(Oe),Ue=new Jy(w,le,_e,re,Ne,u,l),Ye=new W2(w,Ne,te),ye=new e_(z,N,te,re),J=new Qy(z,Oe,N),$e=new hw(z,Oe,N),N.programs=Xe.programs,w.capabilities=te,w.extensions=Oe,w.properties=C,w.renderLists=Ie,w.shadowMap=Ye,w.state=re,w.info=N}ce(),x!==Jn&&(I=new gw(x,t.width,t.height,s,r));let Pe=new mp(w,z);this.xr=Pe,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let O=Oe.get("WEBGL_lose_context");O&&O.loseContext()},this.forceContextRestore=function(){let O=Oe.get("WEBGL_lose_context");O&&O.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(O){O!==void 0&&(X=O,this.setSize(Y,ve,!1))},this.getSize=function(O){return O.set(Y,ve)},this.setSize=function(O,Q,me=!0){if(Pe.isPresenting){ct("WebGLRenderer: Can't change size while VR device is presenting.");return}Y=O,ve=Q,t.width=Math.floor(O*X),t.height=Math.floor(Q*X),me===!0&&(t.style.width=O+"px",t.style.height=Q+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,O,Q)},this.getDrawingBufferSize=function(O){return O.set(Y*X,ve*X).floor()},this.setDrawingBufferSize=function(O,Q,me){Y=O,ve=Q,X=me,t.width=Math.floor(O*me),t.height=Math.floor(Q*me),this.setViewport(0,0,O,Q)},this.setEffects=function(O){if(x===Jn){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(O){for(let Q=0;Q<O.length;Q++)if(O[Q].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(O||[])},this.getCurrentViewport=function(O){return O.copy(D)},this.getViewport=function(O){return O.copy(j)},this.setViewport=function(O,Q,me,pe){O.isVector4?j.set(O.x,O.y,O.z,O.w):j.set(O,Q,me,pe),re.viewport(D.copy(j).multiplyScalar(X).round())},this.getScissor=function(O){return O.copy(Z)},this.setScissor=function(O,Q,me,pe){O.isVector4?Z.set(O.x,O.y,O.z,O.w):Z.set(O,Q,me,pe),re.scissor(F.copy(Z).multiplyScalar(X).round())},this.getScissorTest=function(){return W},this.setScissorTest=function(O){re.setScissorTest(W=O)},this.setOpaqueSort=function(O){oe=O},this.setTransparentSort=function(O){Ee=O},this.getClearColor=function(O){return O.copy(Ue.getClearColor())},this.setClearColor=function(){Ue.setClearColor(...arguments)},this.getClearAlpha=function(){return Ue.getClearAlpha()},this.setClearAlpha=function(){Ue.setClearAlpha(...arguments)},this.clear=function(O=!0,Q=!0,me=!0){let pe=0;if(O){let se=!1;if(S!==null){let He=S.texture.format;se=g.has(He)}if(se){let He=S.texture.type,V=m.has(He),$=Ue.getClearColor(),ne=Ue.getClearAlpha(),ae=$.r,we=$.g,Le=$.b;V?(v[0]=ae,v[1]=we,v[2]=Le,v[3]=ne,z.clearBufferuiv(z.COLOR,0,v)):(y[0]=ae,y[1]=we,y[2]=Le,y[3]=ne,z.clearBufferiv(z.COLOR,0,y))}else pe|=z.COLOR_BUFFER_BIT}Q&&(pe|=z.DEPTH_BUFFER_BIT),me&&(pe|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(pe)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",it,!1),t.removeEventListener("webglcontextrestored",vt,!1),t.removeEventListener("webglcontextcreationerror",pt,!1),Ue.dispose(),Ie.dispose(),Be.dispose(),C.dispose(),le.dispose(),_e.dispose(),Ne.dispose(),qe.dispose(),ye.dispose(),Xe.dispose(),Pe.dispose(),Pe.removeEventListener("sessionstart",Pi),Pe.removeEventListener("sessionend",vr),gi.stop()};function it(O){O.preventDefault(),Yf("WebGLRenderer: Context Lost."),E=!0}function vt(){Yf("WebGLRenderer: Context Restored."),E=!1;let O=N.autoReset,Q=Ye.enabled,me=Ye.autoUpdate,pe=Ye.needsUpdate,se=Ye.type;ce(),N.autoReset=O,Ye.enabled=Q,Ye.autoUpdate=me,Ye.needsUpdate=pe,Ye.type=se}function pt(O){dt("WebGLRenderer: A WebGL context could not be created. Reason: ",O.statusMessage)}function In(O){let Q=O.target;Q.removeEventListener("dispose",In),Yn(Q)}function Yn(O){kl(O),C.remove(O)}function kl(O){let Q=C.get(O).programs;Q!==void 0&&(Q.forEach(function(me){Xe.releaseProgram(me)}),O.isShaderMaterial&&Xe.releaseShaderCache(O))}this.renderBufferDirect=function(O,Q,me,pe,se,He){Q===null&&(Q=xe);let V=se.isMesh&&se.matrixWorld.determinant()<0,$=ro(O,Q,me,pe,se);re.setMaterial(pe,V);let ne=me.index,ae=1;if(pe.wireframe===!0){if(ne=Ge.getWireframeAttribute(me),ne===void 0)return;ae=2}let we=me.drawRange,Le=me.attributes.position,ze=we.start*ae,st=(we.start+we.count)*ae;He!==null&&(ze=Math.max(ze,He.start*ae),st=Math.min(st,(He.start+He.count)*ae)),ne!==null?(ze=Math.max(ze,0),st=Math.min(st,ne.count)):Le!=null&&(ze=Math.max(ze,0),st=Math.min(st,Le.count));let et=st-ze;if(et<0||et===1/0)return;qe.setup(se,pe,$,me,ne);let je,Ke=J;if(ne!==null&&(je=fe.get(ne),Ke=$e,Ke.setIndex(je)),se.isMesh)pe.wireframe===!0?(re.setLineWidth(pe.wireframeLinewidth*Ce()),Ke.setMode(z.LINES)):Ke.setMode(z.TRIANGLES);else if(se.isLine){let De=pe.linewidth;De===void 0&&(De=1),re.setLineWidth(De*Ce()),se.isLineSegments?Ke.setMode(z.LINES):se.isLineLoop?Ke.setMode(z.LINE_LOOP):Ke.setMode(z.LINE_STRIP)}else se.isPoints?Ke.setMode(z.POINTS):se.isSprite&&Ke.setMode(z.TRIANGLES);if(se.isBatchedMesh)if(se._multiDrawInstances!==null)Ma("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ke.renderMultiDrawInstances(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount,se._multiDrawInstances);else if(Oe.get("WEBGL_multi_draw"))Ke.renderMultiDraw(se._multiDrawStarts,se._multiDrawCounts,se._multiDrawCount);else{let De=se._multiDrawStarts,ut=se._multiDrawCounts,mt=se._multiDrawCount,ln=ne?fe.get(ne).bytesPerElement:1,jn=C.get(pe).currentProgram.getUniforms();for(let cn=0;cn<mt;cn++)jn.setValue(z,"_gl_DrawID",cn),Ke.render(De[cn]/ln,ut[cn])}else if(se.isInstancedMesh)Ke.renderInstances(ze,et,se.count);else if(me.isInstancedBufferGeometry){let De=me._maxInstanceCount!==void 0?me._maxInstanceCount:1/0,ut=Math.min(me.instanceCount,De);Ke.renderInstances(ze,et,ut)}else Ke.render(ze,et)};function xr(O,Q,me){O.transparent===!0&&O.side===sn&&O.forceSinglePass===!1?(O.side=kn,O.needsUpdate=!0,yr(O,Q,me),O.side=Ts,O.needsUpdate=!0,yr(O,Q,me),O.side=sn):yr(O,Q,me)}this.compile=function(O,Q,me=null){me===null&&(me=O),_=Be.get(me),_.init(Q),R.push(_),me.traverseVisible(function(se){se.isLight&&se.layers.test(Q.layers)&&(_.pushLight(se),se.castShadow&&_.pushShadow(se))}),O!==me&&O.traverseVisible(function(se){se.isLight&&se.layers.test(Q.layers)&&(_.pushLight(se),se.castShadow&&_.pushShadow(se))}),_.setupLights();let pe=new Set;return O.traverse(function(se){if(!(se.isMesh||se.isPoints||se.isLine||se.isSprite))return;let He=se.material;if(He)if(Array.isArray(He))for(let V=0;V<He.length;V++){let $=He[V];xr($,me,se),pe.add($)}else xr(He,me,se),pe.add(He)}),_=R.pop(),pe},this.compileAsync=function(O,Q,me=null){let pe=this.compile(O,Q,me);return new Promise(se=>{function He(){if(pe.forEach(function(V){C.get(V).currentProgram.isReady()&&pe.delete(V)}),pe.size===0){se(O);return}setTimeout(He,10)}Oe.get("KHR_parallel_shader_compile")!==null?He():setTimeout(He,10)})};let na=null;function on(O){na&&na(O)}function Pi(){gi.stop()}function vr(){gi.start()}let gi=new R0;gi.setAnimationLoop(on),typeof self<"u"&&gi.setContext(self),this.setAnimationLoop=function(O){na=O,Pe.setAnimationLoop(O),O===null?gi.stop():gi.start()},Pe.addEventListener("sessionstart",Pi),Pe.addEventListener("sessionend",vr),this.render=function(O,Q){if(Q!==void 0&&Q.isCamera!==!0){dt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;let me=Pe.enabled===!0&&Pe.isPresenting===!0,pe=I!==null&&(S===null||me)&&I.begin(w,S);if(O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Q.parent===null&&Q.matrixWorldAutoUpdate===!0&&Q.updateMatrixWorld(),Pe.enabled===!0&&Pe.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(Pe.cameraAutoUpdate===!0&&Pe.updateCamera(Q),Q=Pe.getCamera()),O.isScene===!0&&O.onBeforeRender(w,O,Q,S),_=Be.get(O,R.length),_.init(Q),R.push(_),be.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),de.setFromProjectionMatrix(be,Fi,Q.reversedDepth),Re=this.localClippingEnabled,he=Ze.init(this.clippingPlanes,Re),b=Ie.get(O,M.length),b.init(),M.push(b),Pe.enabled===!0&&Pe.isPresenting===!0){let V=w.xr.getDepthSensingMesh();V!==null&&ia(V,Q,-1/0,w.sortObjects)}ia(O,Q,0,w.sortObjects),b.finish(),w.sortObjects===!0&&b.sort(oe,Ee),ge=Pe.enabled===!1||Pe.isPresenting===!1||Pe.hasDepthSensing()===!1,ge&&Ue.addToRenderList(b,O),this.info.render.frame++,he===!0&&Ze.beginShadows();let se=_.state.shadowsArray;if(Ye.render(se,O,Q),he===!0&&Ze.endShadows(),this.info.autoReset===!0&&this.info.reset(),(pe&&I.hasRenderPass())===!1){let V=b.opaque,$=b.transmissive;if(_.setupLights(),Q.isArrayCamera){let ne=Q.cameras;if($.length>0)for(let ae=0,we=ne.length;ae<we;ae++){let Le=ne[ae];xs(V,$,O,Le)}ge&&Ue.render(O);for(let ae=0,we=ne.length;ae<we;ae++){let Le=ne[ae];to(b,O,Le,Le.viewport)}}else $.length>0&&xs(V,$,O,Q),ge&&Ue.render(O),to(b,O,Q)}S!==null&&L===0&&(q.updateMultisampleRenderTarget(S),q.updateRenderTargetMipmap(S)),pe&&I.end(w),O.isScene===!0&&O.onAfterRender(w,O,Q),qe.resetDefaultState(),k=-1,P=null,R.pop(),R.length>0?(_=R[R.length-1],he===!0&&Ze.setGlobalState(w.clippingPlanes,_.state.camera)):_=null,M.pop(),M.length>0?b=M[M.length-1]:b=null};function ia(O,Q,me,pe){if(O.visible===!1)return;if(O.layers.test(Q.layers)){if(O.isGroup)me=O.renderOrder;else if(O.isLOD)O.autoUpdate===!0&&O.update(Q);else if(O.isLight)_.pushLight(O),O.castShadow&&_.pushShadow(O);else if(O.isSprite){if(!O.frustumCulled||de.intersectsSprite(O)){pe&&K.setFromMatrixPosition(O.matrixWorld).applyMatrix4(be);let V=Ne.update(O),$=O.material;$.visible&&b.push(O,V,$,me,K.z,null)}}else if((O.isMesh||O.isLine||O.isPoints)&&(!O.frustumCulled||de.intersectsObject(O))){let V=Ne.update(O),$=O.material;if(pe&&(O.boundingSphere!==void 0?(O.boundingSphere===null&&O.computeBoundingSphere(),K.copy(O.boundingSphere.center)):(V.boundingSphere===null&&V.computeBoundingSphere(),K.copy(V.boundingSphere.center)),K.applyMatrix4(O.matrixWorld).applyMatrix4(be)),Array.isArray($)){let ne=V.groups;for(let ae=0,we=ne.length;ae<we;ae++){let Le=ne[ae],ze=$[Le.materialIndex];ze&&ze.visible&&b.push(O,V,ze,me,K.z,Le)}}else $.visible&&b.push(O,V,$,me,K.z,null)}}let He=O.children;for(let V=0,$=He.length;V<$;V++)ia(He[V],Q,me,pe)}function to(O,Q,me,pe){let{opaque:se,transmissive:He,transparent:V}=O;_.setupLightsView(me),he===!0&&Ze.setGlobalState(w.clippingPlanes,me),pe&&re.viewport(D.copy(pe)),se.length>0&&br(se,Q,me),He.length>0&&br(He,Q,me),V.length>0&&br(V,Q,me),re.buffers.depth.setTest(!0),re.buffers.depth.setMask(!0),re.buffers.color.setMask(!0),re.setPolygonOffset(!1)}function xs(O,Q,me,pe){if((me.isScene===!0?me.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[pe.id]===void 0){let ze=Oe.has("EXT_color_buffer_half_float")||Oe.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[pe.id]=new ii(1,1,{generateMipmaps:!0,type:ze?as:Jn,minFilter:rs,samples:te.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Tt.workingColorSpace})}let He=_.state.transmissionRenderTarget[pe.id],V=pe.viewport||D;He.setSize(V.z*w.transmissionResolutionScale,V.w*w.transmissionResolutionScale);let $=w.getRenderTarget(),ne=w.getActiveCubeFace(),ae=w.getActiveMipmapLevel();w.setRenderTarget(He),w.getClearColor(U),H=w.getClearAlpha(),H<1&&w.setClearColor(16777215,.5),w.clear(),ge&&Ue.render(me);let we=w.toneMapping;w.toneMapping=Bi;let Le=pe.viewport;if(pe.viewport!==void 0&&(pe.viewport=void 0),_.setupLightsView(pe),he===!0&&Ze.setGlobalState(w.clippingPlanes,pe),br(O,me,pe),q.updateMultisampleRenderTarget(He),q.updateRenderTargetMipmap(He),Oe.has("WEBGL_multisampled_render_to_texture")===!1){let ze=!1;for(let st=0,et=Q.length;st<et;st++){let je=Q[st],{object:Ke,geometry:De,material:ut,group:mt}=je;if(ut.side===sn&&Ke.layers.test(pe.layers)){let ln=ut.side;ut.side=kn,ut.needsUpdate=!0,no(Ke,me,pe,De,ut,mt),ut.side=ln,ut.needsUpdate=!0,ze=!0}}ze===!0&&(q.updateMultisampleRenderTarget(He),q.updateRenderTargetMipmap(He))}w.setRenderTarget($,ne,ae),w.setClearColor(U,H),Le!==void 0&&(pe.viewport=Le),w.toneMapping=we}function br(O,Q,me){let pe=Q.isScene===!0?Q.overrideMaterial:null;for(let se=0,He=O.length;se<He;se++){let V=O[se],{object:$,geometry:ne,group:ae}=V,we=V.material;we.allowOverride===!0&&pe!==null&&(we=pe),$.layers.test(me.layers)&&no($,Q,me,ne,we,ae)}}function no(O,Q,me,pe,se,He){O.onBeforeRender(w,Q,me,pe,se,He),O.modelViewMatrix.multiplyMatrices(me.matrixWorldInverse,O.matrixWorld),O.normalMatrix.getNormalMatrix(O.modelViewMatrix),se.onBeforeRender(w,Q,me,pe,O,He),se.transparent===!0&&se.side===sn&&se.forceSinglePass===!1?(se.side=kn,se.needsUpdate=!0,w.renderBufferDirect(me,Q,pe,se,O,He),se.side=Ts,se.needsUpdate=!0,w.renderBufferDirect(me,Q,pe,se,O,He),se.side=sn):w.renderBufferDirect(me,Q,pe,se,O,He),O.onAfterRender(w,Q,me,pe,se,He)}function yr(O,Q,me){Q.isScene!==!0&&(Q=xe);let pe=C.get(O),se=_.state.lights,He=_.state.shadowsArray,V=se.state.version,$=Xe.getParameters(O,se.state,He,Q,me),ne=Xe.getProgramCacheKey($),ae=pe.programs;pe.environment=O.isMeshStandardMaterial?Q.environment:null,pe.fog=Q.fog,pe.envMap=(O.isMeshStandardMaterial?_e:le).get(O.envMap||pe.environment),pe.envMapRotation=pe.environment!==null&&O.envMap===null?Q.environmentRotation:O.envMapRotation,ae===void 0&&(O.addEventListener("dispose",In),ae=new Map,pe.programs=ae);let we=ae.get(ne);if(we!==void 0){if(pe.currentProgram===we&&pe.lightsStateVersion===V)return so(O,$),we}else $.uniforms=Xe.getUniforms(O),O.onBeforeCompile($,w),we=Xe.acquireProgram($,ne),ae.set(ne,we),pe.uniforms=$.uniforms;let Le=pe.uniforms;return(!O.isShaderMaterial&&!O.isRawShaderMaterial||O.clipping===!0)&&(Le.clippingPlanes=Ze.uniform),so(O,$),pe.needsLights=Pl(O),pe.lightsStateVersion=V,pe.needsLights&&(Le.ambientLightColor.value=se.state.ambient,Le.lightProbe.value=se.state.probe,Le.directionalLights.value=se.state.directional,Le.directionalLightShadows.value=se.state.directionalShadow,Le.spotLights.value=se.state.spot,Le.spotLightShadows.value=se.state.spotShadow,Le.rectAreaLights.value=se.state.rectArea,Le.ltc_1.value=se.state.rectAreaLTC1,Le.ltc_2.value=se.state.rectAreaLTC2,Le.pointLights.value=se.state.point,Le.pointLightShadows.value=se.state.pointShadow,Le.hemisphereLights.value=se.state.hemi,Le.directionalShadowMap.value=se.state.directionalShadowMap,Le.directionalShadowMatrix.value=se.state.directionalShadowMatrix,Le.spotShadowMap.value=se.state.spotShadowMap,Le.spotLightMatrix.value=se.state.spotLightMatrix,Le.spotLightMap.value=se.state.spotLightMap,Le.pointShadowMap.value=se.state.pointShadowMap,Le.pointShadowMatrix.value=se.state.pointShadowMatrix),pe.currentProgram=we,pe.uniformsList=null,we}function io(O){if(O.uniformsList===null){let Q=O.currentProgram.getUniforms();O.uniformsList=Ba.seqWithValue(Q.seq,O.uniforms)}return O.uniformsList}function so(O,Q){let me=C.get(O);me.outputColorSpace=Q.outputColorSpace,me.batching=Q.batching,me.batchingColor=Q.batchingColor,me.instancing=Q.instancing,me.instancingColor=Q.instancingColor,me.instancingMorph=Q.instancingMorph,me.skinning=Q.skinning,me.morphTargets=Q.morphTargets,me.morphNormals=Q.morphNormals,me.morphColors=Q.morphColors,me.morphTargetsCount=Q.morphTargetsCount,me.numClippingPlanes=Q.numClippingPlanes,me.numIntersection=Q.numClipIntersection,me.vertexAlphas=Q.vertexAlphas,me.vertexTangents=Q.vertexTangents,me.toneMapping=Q.toneMapping}function ro(O,Q,me,pe,se){Q.isScene!==!0&&(Q=xe),q.resetTextureUnits();let He=Q.fog,V=pe.isMeshStandardMaterial?Q.environment:null,$=S===null?w.outputColorSpace:S.isXRRenderTarget===!0?S.texture.colorSpace:kr,ne=(pe.isMeshStandardMaterial?_e:le).get(pe.envMap||V),ae=pe.vertexColors===!0&&!!me.attributes.color&&me.attributes.color.itemSize===4,we=!!me.attributes.tangent&&(!!pe.normalMap||pe.anisotropy>0),Le=!!me.morphAttributes.position,ze=!!me.morphAttributes.normal,st=!!me.morphAttributes.color,et=Bi;pe.toneMapped&&(S===null||S.isXRRenderTarget===!0)&&(et=w.toneMapping);let je=me.morphAttributes.position||me.morphAttributes.normal||me.morphAttributes.color,Ke=je!==void 0?je.length:0,De=C.get(pe),ut=_.state.lights;if(he===!0&&(Re===!0||O!==P)){let Me=O===P&&pe.id===k;Ze.setState(pe,O,Me)}let mt=!1;pe.version===De.__version?(De.needsLights&&De.lightsStateVersion!==ut.state.version||De.outputColorSpace!==$||se.isBatchedMesh&&De.batching===!1||!se.isBatchedMesh&&De.batching===!0||se.isBatchedMesh&&De.batchingColor===!0&&se.colorTexture===null||se.isBatchedMesh&&De.batchingColor===!1&&se.colorTexture!==null||se.isInstancedMesh&&De.instancing===!1||!se.isInstancedMesh&&De.instancing===!0||se.isSkinnedMesh&&De.skinning===!1||!se.isSkinnedMesh&&De.skinning===!0||se.isInstancedMesh&&De.instancingColor===!0&&se.instanceColor===null||se.isInstancedMesh&&De.instancingColor===!1&&se.instanceColor!==null||se.isInstancedMesh&&De.instancingMorph===!0&&se.morphTexture===null||se.isInstancedMesh&&De.instancingMorph===!1&&se.morphTexture!==null||De.envMap!==ne||pe.fog===!0&&De.fog!==He||De.numClippingPlanes!==void 0&&(De.numClippingPlanes!==Ze.numPlanes||De.numIntersection!==Ze.numIntersection)||De.vertexAlphas!==ae||De.vertexTangents!==we||De.morphTargets!==Le||De.morphNormals!==ze||De.morphColors!==st||De.toneMapping!==et||De.morphTargetsCount!==Ke)&&(mt=!0):(mt=!0,De.__version=pe.version);let ln=De.currentProgram;mt===!0&&(ln=yr(pe,Q,se));let jn=!1,cn=!1,Zi=!1,Rt=ln.getUniforms(),Nt=De.uniforms;if(re.useProgram(ln.program)&&(jn=!0,cn=!0,Zi=!0),pe.id!==k&&(k=pe.id,cn=!0),jn||P!==O){re.buffers.depth.getReversed()&&O.reversedDepth!==!0&&(O._reversedDepth=!0,O.updateProjectionMatrix()),Rt.setValue(z,"projectionMatrix",O.projectionMatrix),Rt.setValue(z,"viewMatrix",O.matrixWorldInverse);let nt=Rt.map.cameraPosition;nt!==void 0&&nt.setValue(z,Ae.setFromMatrixPosition(O.matrixWorld)),te.logarithmicDepthBuffer&&Rt.setValue(z,"logDepthBufFC",2/(Math.log(O.far+1)/Math.LN2)),(pe.isMeshPhongMaterial||pe.isMeshToonMaterial||pe.isMeshLambertMaterial||pe.isMeshBasicMaterial||pe.isMeshStandardMaterial||pe.isShaderMaterial)&&Rt.setValue(z,"isOrthographic",O.isOrthographicCamera===!0),P!==O&&(P=O,cn=!0,Zi=!0)}if(De.needsLights&&(ut.state.directionalShadowMap.length>0&&Rt.setValue(z,"directionalShadowMap",ut.state.directionalShadowMap,q),ut.state.spotShadowMap.length>0&&Rt.setValue(z,"spotShadowMap",ut.state.spotShadowMap,q),ut.state.pointShadowMap.length>0&&Rt.setValue(z,"pointShadowMap",ut.state.pointShadowMap,q)),se.isSkinnedMesh){Rt.setOptional(z,se,"bindMatrix"),Rt.setOptional(z,se,"bindMatrixInverse");let Me=se.skeleton;Me&&(Me.boneTexture===null&&Me.computeBoneTexture(),Rt.setValue(z,"boneTexture",Me.boneTexture,q))}se.isBatchedMesh&&(Rt.setOptional(z,se,"batchingTexture"),Rt.setValue(z,"batchingTexture",se._matricesTexture,q),Rt.setOptional(z,se,"batchingIdTexture"),Rt.setValue(z,"batchingIdTexture",se._indirectTexture,q),Rt.setOptional(z,se,"batchingColorTexture"),se._colorsTexture!==null&&Rt.setValue(z,"batchingColorTexture",se._colorsTexture,q));let Ct=me.morphAttributes;if((Ct.position!==void 0||Ct.normal!==void 0||Ct.color!==void 0)&&rt.update(se,me,ln),(cn||De.receiveShadow!==se.receiveShadow)&&(De.receiveShadow=se.receiveShadow,Rt.setValue(z,"receiveShadow",se.receiveShadow)),pe.isMeshGouraudMaterial&&pe.envMap!==null&&(Nt.envMap.value=ne,Nt.flipEnvMap.value=ne.isCubeTexture&&ne.isRenderTargetTexture===!1?-1:1),pe.isMeshStandardMaterial&&pe.envMap===null&&Q.environment!==null&&(Nt.envMapIntensity.value=Q.environmentIntensity),Nt.dfgLUT!==void 0&&(Nt.dfgLUT.value=n_()),cn&&(Rt.setValue(z,"toneMappingExposure",w.toneMappingExposure),De.needsLights&&sa(Nt,Zi),He&&pe.fog===!0&&lt.refreshFogUniforms(Nt,He),lt.refreshMaterialUniforms(Nt,pe,X,ve,_.state.transmissionRenderTarget[O.id]),Ba.upload(z,io(De),Nt,q)),pe.isShaderMaterial&&pe.uniformsNeedUpdate===!0&&(Ba.upload(z,io(De),Nt,q),pe.uniformsNeedUpdate=!1),pe.isSpriteMaterial&&Rt.setValue(z,"center",se.center),Rt.setValue(z,"modelViewMatrix",se.modelViewMatrix),Rt.setValue(z,"normalMatrix",se.normalMatrix),Rt.setValue(z,"modelMatrix",se.matrixWorld),pe.isShaderMaterial||pe.isRawShaderMaterial){let Me=pe.uniformsGroups;for(let nt=0,Ft=Me.length;nt<Ft;nt++){let At=Me[nt];ye.update(At,ln),ye.bind(At,ln)}}return ln}function sa(O,Q){O.ambientLightColor.needsUpdate=Q,O.lightProbe.needsUpdate=Q,O.directionalLights.needsUpdate=Q,O.directionalLightShadows.needsUpdate=Q,O.pointLights.needsUpdate=Q,O.pointLightShadows.needsUpdate=Q,O.spotLights.needsUpdate=Q,O.spotLightShadows.needsUpdate=Q,O.rectAreaLights.needsUpdate=Q,O.hemisphereLights.needsUpdate=Q}function Pl(O){return O.isMeshLambertMaterial||O.isMeshToonMaterial||O.isMeshPhongMaterial||O.isMeshStandardMaterial||O.isShadowMaterial||O.isShaderMaterial&&O.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return L},this.getRenderTarget=function(){return S},this.setRenderTargetTextures=function(O,Q,me){let pe=C.get(O);pe.__autoAllocateDepthBuffer=O.resolveDepthBuffer===!1,pe.__autoAllocateDepthBuffer===!1&&(pe.__useRenderToTexture=!1),C.get(O.texture).__webglTexture=Q,C.get(O.depthTexture).__webglTexture=pe.__autoAllocateDepthBuffer?void 0:me,pe.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(O,Q){let me=C.get(O);me.__webglFramebuffer=Q,me.__useDefaultFramebuffer=Q===void 0};let Hh=z.createFramebuffer();this.setRenderTarget=function(O,Q=0,me=0){S=O,A=Q,L=me;let pe=null,se=!1,He=!1;if(O){let $=C.get(O);if($.__useDefaultFramebuffer!==void 0){re.bindFramebuffer(z.FRAMEBUFFER,$.__webglFramebuffer),D.copy(O.viewport),F.copy(O.scissor),B=O.scissorTest,re.viewport(D),re.scissor(F),re.setScissorTest(B),k=-1;return}else if($.__webglFramebuffer===void 0)q.setupRenderTarget(O);else if($.__hasExternalTextures)q.rebindTextures(O,C.get(O.texture).__webglTexture,C.get(O.depthTexture).__webglTexture);else if(O.depthBuffer){let we=O.depthTexture;if($.__boundDepthTexture!==we){if(we!==null&&C.has(we)&&(O.width!==we.image.width||O.height!==we.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");q.setupDepthRenderbuffer(O)}}let ne=O.texture;(ne.isData3DTexture||ne.isDataArrayTexture||ne.isCompressedArrayTexture)&&(He=!0);let ae=C.get(O).__webglFramebuffer;O.isWebGLCubeRenderTarget?(Array.isArray(ae[Q])?pe=ae[Q][me]:pe=ae[Q],se=!0):O.samples>0&&q.useMultisampledRTT(O)===!1?pe=C.get(O).__webglMultisampledFramebuffer:Array.isArray(ae)?pe=ae[me]:pe=ae,D.copy(O.viewport),F.copy(O.scissor),B=O.scissorTest}else D.copy(j).multiplyScalar(X).floor(),F.copy(Z).multiplyScalar(X).floor(),B=W;if(me!==0&&(pe=Hh),re.bindFramebuffer(z.FRAMEBUFFER,pe)&&re.drawBuffers(O,pe),re.viewport(D),re.scissor(F),re.setScissorTest(B),se){let $=C.get(O.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+Q,$.__webglTexture,me)}else if(He){let $=Q;for(let ne=0;ne<O.textures.length;ne++){let ae=C.get(O.textures[ne]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+ne,ae.__webglTexture,me,$)}}else if(O!==null&&me!==0){let $=C.get(O.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,$.__webglTexture,me)}k=-1},this.readRenderTargetPixels=function(O,Q,me,pe,se,He,V,$=0){if(!(O&&O.isWebGLRenderTarget)){dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ne=C.get(O).__webglFramebuffer;if(O.isWebGLCubeRenderTarget&&V!==void 0&&(ne=ne[V]),ne){re.bindFramebuffer(z.FRAMEBUFFER,ne);try{let ae=O.textures[$],we=ae.format,Le=ae.type;if(!te.textureFormatReadable(we)){dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!te.textureTypeReadable(Le)){dt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Q>=0&&Q<=O.width-pe&&me>=0&&me<=O.height-se&&(O.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+$),z.readPixels(Q,me,pe,se,ke.convert(we),ke.convert(Le),He))}finally{let ae=S!==null?C.get(S).__webglFramebuffer:null;re.bindFramebuffer(z.FRAMEBUFFER,ae)}}},this.readRenderTargetPixelsAsync=async function(O,Q,me,pe,se,He,V,$=0){if(!(O&&O.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ne=C.get(O).__webglFramebuffer;if(O.isWebGLCubeRenderTarget&&V!==void 0&&(ne=ne[V]),ne)if(Q>=0&&Q<=O.width-pe&&me>=0&&me<=O.height-se){re.bindFramebuffer(z.FRAMEBUFFER,ne);let ae=O.textures[$],we=ae.format,Le=ae.type;if(!te.textureFormatReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!te.textureTypeReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ze=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,ze),z.bufferData(z.PIXEL_PACK_BUFFER,He.byteLength,z.STREAM_READ),O.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+$),z.readPixels(Q,me,pe,se,ke.convert(we),ke.convert(Le),0);let st=S!==null?C.get(S).__webglFramebuffer:null;re.bindFramebuffer(z.FRAMEBUFFER,st);let et=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Km(z,et,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,ze),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,He),z.deleteBuffer(ze),z.deleteSync(et),He}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(O,Q=null,me=0){let pe=Math.pow(2,-me),se=Math.floor(O.image.width*pe),He=Math.floor(O.image.height*pe),V=Q!==null?Q.x:0,$=Q!==null?Q.y:0;q.setTexture2D(O,0),z.copyTexSubImage2D(z.TEXTURE_2D,me,0,0,V,$,se,He),re.unbindTexture()};let Us=z.createFramebuffer(),vs=z.createFramebuffer();this.copyTextureToTexture=function(O,Q,me=null,pe=null,se=0,He=null){He===null&&(se!==0?(Ma("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),He=se,se=0):He=0);let V,$,ne,ae,we,Le,ze,st,et,je=O.isCompressedTexture?O.mipmaps[He]:O.image;if(me!==null)V=me.max.x-me.min.x,$=me.max.y-me.min.y,ne=me.isBox3?me.max.z-me.min.z:1,ae=me.min.x,we=me.min.y,Le=me.isBox3?me.min.z:0;else{let Ct=Math.pow(2,-se);V=Math.floor(je.width*Ct),$=Math.floor(je.height*Ct),O.isDataArrayTexture?ne=je.depth:O.isData3DTexture?ne=Math.floor(je.depth*Ct):ne=1,ae=0,we=0,Le=0}pe!==null?(ze=pe.x,st=pe.y,et=pe.z):(ze=0,st=0,et=0);let Ke=ke.convert(Q.format),De=ke.convert(Q.type),ut;Q.isData3DTexture?(q.setTexture3D(Q,0),ut=z.TEXTURE_3D):Q.isDataArrayTexture||Q.isCompressedArrayTexture?(q.setTexture2DArray(Q,0),ut=z.TEXTURE_2D_ARRAY):(q.setTexture2D(Q,0),ut=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,Q.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Q.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,Q.unpackAlignment);let mt=z.getParameter(z.UNPACK_ROW_LENGTH),ln=z.getParameter(z.UNPACK_IMAGE_HEIGHT),jn=z.getParameter(z.UNPACK_SKIP_PIXELS),cn=z.getParameter(z.UNPACK_SKIP_ROWS),Zi=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,je.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,je.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,ae),z.pixelStorei(z.UNPACK_SKIP_ROWS,we),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Le);let Rt=O.isDataArrayTexture||O.isData3DTexture,Nt=Q.isDataArrayTexture||Q.isData3DTexture;if(O.isDepthTexture){let Ct=C.get(O),Me=C.get(Q),nt=C.get(Ct.__renderTarget),Ft=C.get(Me.__renderTarget);re.bindFramebuffer(z.READ_FRAMEBUFFER,nt.__webglFramebuffer),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,Ft.__webglFramebuffer);for(let At=0;At<ne;At++)Rt&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,C.get(O).__webglTexture,se,Le+At),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,C.get(Q).__webglTexture,He,et+At)),z.blitFramebuffer(ae,we,V,$,ze,st,V,$,z.DEPTH_BUFFER_BIT,z.NEAREST);re.bindFramebuffer(z.READ_FRAMEBUFFER,null),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(se!==0||O.isRenderTargetTexture||C.has(O)){let Ct=C.get(O),Me=C.get(Q);re.bindFramebuffer(z.READ_FRAMEBUFFER,Us),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,vs);for(let nt=0;nt<ne;nt++)Rt?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Ct.__webglTexture,se,Le+nt):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Ct.__webglTexture,se),Nt?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Me.__webglTexture,He,et+nt):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Me.__webglTexture,He),se!==0?z.blitFramebuffer(ae,we,V,$,ze,st,V,$,z.COLOR_BUFFER_BIT,z.NEAREST):Nt?z.copyTexSubImage3D(ut,He,ze,st,et+nt,ae,we,V,$):z.copyTexSubImage2D(ut,He,ze,st,ae,we,V,$);re.bindFramebuffer(z.READ_FRAMEBUFFER,null),re.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Nt?O.isDataTexture||O.isData3DTexture?z.texSubImage3D(ut,He,ze,st,et,V,$,ne,Ke,De,je.data):Q.isCompressedArrayTexture?z.compressedTexSubImage3D(ut,He,ze,st,et,V,$,ne,Ke,je.data):z.texSubImage3D(ut,He,ze,st,et,V,$,ne,Ke,De,je):O.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,He,ze,st,V,$,Ke,De,je.data):O.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,He,ze,st,je.width,je.height,Ke,je.data):z.texSubImage2D(z.TEXTURE_2D,He,ze,st,V,$,Ke,De,je);z.pixelStorei(z.UNPACK_ROW_LENGTH,mt),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,ln),z.pixelStorei(z.UNPACK_SKIP_PIXELS,jn),z.pixelStorei(z.UNPACK_SKIP_ROWS,cn),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Zi),He===0&&Q.generateMipmaps&&z.generateMipmap(ut),re.unbindTexture()},this.initRenderTarget=function(O){C.get(O).__webglFramebuffer===void 0&&q.setupRenderTarget(O)},this.initTexture=function(O){O.isCubeTexture?q.setTextureCube(O,0):O.isData3DTexture?q.setTexture3D(O,0):O.isDataArrayTexture||O.isCompressedArrayTexture?q.setTexture2DArray(O,0):q.setTexture2D(O,0),re.unbindTexture()},this.resetState=function(){A=0,L=0,S=null,re.reset(),qe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Fi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Tt._getUnpackColorSpace()}};async function L0(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Fe),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let l=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),c=r.getParameter(r.MAX_VIEWPORT_DIMS),d=(g,m)=>{let v=Math.min(g/a.x,m/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*v)),Math.max(1,Math.floor(a.y*v))]},[h,f]=d(Math.min(l,c?.[0]??l),Math.min(l,c?.[1]??l)),p=document.createElement("canvas"),u=p.getContext("2d",{alpha:!1});if(!u)throw new Error("Could not create the image canvas.");let x=s.filter(g=>g?.visible);try{for(let g of x)g.visible=!1;if(n.setDrawingBufferSize(h,f,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<h||r.drawingBufferHeight<f)&&([h,f]=d(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(h,f,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==h||r.drawingBufferHeight!==f)throw new Error("Could not render the full image.");p.width=h,p.height=f,u.drawImage(n.domElement,0,0)}finally{for(let g of x)g.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await i_(p,i),{width:h,height:f}}async function i_(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function D0(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var N0=`varying vec3 lacquerPosition;
`,s_=`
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
`,r_=`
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
`;function O0(n){return n.onBeforeCompile=e=>{e.vertexShader=N0+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),e.fragmentShader=N0+s_+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+r_)},n.customProgramCacheKey=()=>"lacquer-v1",n.needsUpdate=!0,n}var xp=2*Math.PI,F0=[-1,1],z0=jt.lerp,a_=14804197,o_=13224650,U0=10265771,ll=6449778,B0=3160131,l_=4412774,gp=12502730,cl=1647662,c_=2369063;function dl(){let n=[],e=[],t=[],i=[],s=new tt;function r(h,f,p=1){return n.push(...h),s.set(f).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(h,f,p,u=!1){let x=n.length/3;h.forEach((g,m)=>{for(let v=0;v<f;v++){let[y,b,_]=p(g,xp*v/f,m,v);if(r(y,b,_),!m)continue;let M=x+f*(m-1)+v,R=x+f*(m-1)+(v+1)%f;u?t.push(M,M+f,R,R,M+f,R+f):t.push(M,R,M+f,R,R+f,M+f)}})}function o(h,f,p,u,x){let g=n.length/3;x&&h.scale(...x),u&&h.applyQuaternion(u),h.translate(...p);let{position:m,normal:v}=h.attributes;i.push([g,v.array]);for(let y=0;y<m.count;y++)r([m.getX(y),m.getY(y),m.getZ(y)],f);for(let y of h.index.array)t.push(g+y);h.dispose()}function l(h,f,p){o(new li(1,24,13),h,f,null,p)}function c(h,f,p,u,x=u){let g=new G(...f),m=new G(...p),v=m.clone().sub(g),y=new _i().setFromUnitVectors(new G(0,1,0),v.clone().normalize());o(new Ys(x,u,v.length(),u>.014?32:14),h,g.lerp(m,.5).toArray(),y)}function d(h,f,p=16777215){let u=new Mt;u.setAttribute("position",new ot(n,3)),u.setAttribute("color",new ot(e,3)),u.setIndex(t),u.computeVertexNormals();for(let[v,y]of i)u.attributes.normal.array.set(y,v*3);let x=f==="trim-inlays",g=new An({color:p,metalness:x?.18:.045,roughness:x?.48:.62,vertexColors:!0,side:sn});O0(g);let m=new ft(u,g);return m.name=f,m.castShadow=m.receiveShadow=!0,h.add(m),m}return{lathe:a,ball:l,rod:c,render:d,add:o}}function Hd(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let l=n[i+1][o],c=a-(n[i-1]?.[o]??a),d=l-a,h=(n[i+2]?.[o]??l)-l,f=(p,u)=>p*u<=0?0:2*p*u/(p+u);return z0(a,l,r*r*(3-2*r))+r*(1-r)*((1-r)*f(c,d)-r*f(d,h))}))}return t.push(n.at(-1)),t}function vp(n,e){let t=n==="dusk",i=n==="mist"||t,s=new _t;s.name="blue-miniature";let r=dl(),a=dl(),o=dl(),l=t?12042696:i?a_:o_,c=t?7701390:i?l_:9344667;function d(p,u,x){let g=Hd(p,5);r.lathe(g,64,([m,v,y,b,_],M)=>{let R=Math.sin(M),I=[v*Math.cos(M),y+R*(R<0?_:b),m],w=R<-.01?x:u;return[I,w,1-.045*Math.exp(-Math.abs(R)*7)]})}if(i)if(d(t?[[-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],[-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],[.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],[.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],[1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]]:[[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],[-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],[.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],[1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],l,c),d(t?[[-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],[-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]]:[[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],[-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],t?10201781:13883352,U0),o.ball(cl,[0,.153,-.184],[.095,.085,.014]),o.ball(B0,[0,.155,-.172],[.078,.066,.009]),t){for(let[p,u,x]of[[-.18,.153,.097],[-1.055,.155,.069]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([g,m],v,y)=>[[x*m*Math.cos(v),u+.88*x*m*Math.sin(v),p+g*Math.sign(p+.6)],y===0?ll:y===3?cl:gp]);o.ball(cl,[0,.155,-1.056],[.063,.054,.007])}else o.ball(4674399,[0,.153,-1.012],[.067,.061,.018]),o.ball(cl,[0,.15,-1.022],[.052,.05,.011]);else d([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],l,c),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(cl,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016);let h=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function f(p,u,x,g){let m=Math.cos(x),v=Math.sin(x);a.lathe(p,h.length,([y,b,_,M,R],I,w,E)=>{let[A,L]=h[E],S=(E===5||E===21)&&w>2,k=(w<2?.9:1)*(S?.73:E<5?.94:1);return[[u*(y*m-R*L*v),b+y*v+R*L*m,z0(_,M,A)],g,k]},u<0)}for(let p of F0){f(Hd(t?[[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],[1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],[2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:i?[[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],[1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:[[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],[1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]],5),p,0,l),f(Hd(t?[[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],[.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:i?[[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],[.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:[[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],[.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]],4),p,t?.829:i?.91:.82,l),o.ball(i?3754324:5988964,[.121*p,i?-.043:.013,-.092],i?[.077,.058,.323]:[.053,.041,.255]);let g=p>0?5400932:7821141;if(t||o.ball(g,[p*(i?2.225:2.082),i?.06:.093,i?-.269:.015],[.014,.009,.022]),t)o.ball(g,[p*2.246,.034,-.199],[.009,.007,.015]);else if(i)for(let m of[-.96,-.83])o.rod(ll,[p*.047,.235,m],[p*.065,.253,m-.042],.007,.005)}if(!i){f(Hd([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,ll);let p=dl();for(let x=0;x<3;x++){let g=xp*x/3,m=(v,y,b)=>[Math.cos(g)*v-Math.sin(g)*y,Math.sin(g)*v+Math.cos(g)*y,b];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([v,y,b],_)=>[m(v,b+y*Math.cos(_),.38*y*Math.sin(_)),v>.26?ll:2567734])}let u=p.render(s,"spinning-art");if(u.position.set(0,.027,-1.137),u.material.transparent=!0,u.material.opacity=e==="studio"?.92:.62,u.material.depthWrite=!1,u.castShadow=!1,e==="studio"){let x=dl(),g=new _i().setFromAxisAngle(new G(0,1,0),Math.PI/2);for(let m of[0,-1,1]){let v=m*.296,y=m?-.129:.612,b=m?-.351:-.345,_=m?.051:.042,M=[.066*m,-.054,m?-.095:.534],R=[v*.83,b+.118,y-.025];x.rod(ll,M,R,.016,.013),x.rod(gp,R,[v,b+.031,y],.013,.009),x.rod(B0,[v,b+.031,y],[v,b,y],.012,.011),x.rod(6712172,[v,b+.122,y-.025],[m*.052,-.063,m?.039:.577],.005),x.add(new Dr(_,.015,16,48),c_,[v,b,y],g),x.rod(8750468,[v-.014,b,y],[v+.014,b,y],_-.012),x.rod(3948610,[v-.015,b,y],[v+.015,b,y],_*.52),x.rod(U0,[v-.016,b,y],[v+.016,b,y],_*.28);for(let I of F0)for(let w=0;w<6;w++){let E=xp*w/6;x.ball(gp,[v+I*.015,b+_*.4*Math.sin(E),y+_*.4*Math.cos(E)],[.0015,.002,.002])}}x.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var d_=4343892,h_=14211027,bp={graphite:{paint:d_,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:h_,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function Vd(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function f_(n,e){let{sweep:t,depth:i}=bp[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function H0(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return vp(n,e);if(!Object.hasOwn(bp,n))return vp("cloud",e);let t=bp[n],i=new _t;i.name="blue-miniature";let s=new An({color:t.paint,metalness:.27,roughness:.51,side:sn}),r=new An({color:t.edge,metalness:.43,roughness:.55}),a=new An({color:t.crest,metalness:.27,roughness:.63}),o=[],l=[],c=[],d=(v,y,b=1)=>{let _=Math.abs(v),M=f_(n,_),R=Math.pow(Math.max(0,Math.sin(y*Math.PI)),.72),I=Math.exp(-Math.pow(v*9,2))*(1-.52*y);return[v*(2.1-.055*y),M.rise+b*M.thick*R+.085*I*R,M.front+(M.back-M.front)*y]};for(let v of[1,-1]){let y=o.length/3;for(let b=0;b<=20;b++)for(let _=0;_<=80;_++)if(o.push(...d(_/40-1,b/20,v)),_&&b){let M=y+b*81+_;v>0?l.push(M-82,M-81,M,M-82,M,M-1):l.push(M-82,M,M-81,M-82,M-1,M)}}let h=new Mt;h.setAttribute("position",new ot(o,3)),h.setIndex(l),h.computeVertexNormals();let f=new ft(h,s);f.name="sculpted-wing",i.add(f);function p(v,y,b,_){let R=I=>{let w=d(v+(b-v)*I/24,y+(_-y)*I/24);return w[1]+=.006,w};for(let I=0;I<24;I++)c.push(...R(I),...R(I+1))}function u(v,y,b,_,M=[0,0,0]){let R=new ft(v,y);R.position.set(...b),R.scale.set(..._),R.rotation.set(...M),i.add(R)}let x=new li(1,32,18),g=new es;u(x,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),u(x,r,[0,.245,.2],[.068,.007,.14]);for(let v of[-1,1]){for(let b of[.135,.36,.75,.92])p(b*v,.07,b*v,.93);p(.14*v,.78,.99*v,.78),p(.14*v,.92,.99*v,.92),p(.39*v,.09,.95*v,.09);let y=d(v*.956,.55);u(g,r,y,[.11,.009,.11],[0,.49*v,.11*v])}let m=new Mt;return m.setAttribute("position",new ot(c,3)),i.add(new Do(m,new ri({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(v=>{v.userData.assetId=e,v.isMesh&&(v.castShadow=v.receiveShadow=!0)}),i}var p_={cloud:{outline:"M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z",trim:"M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z"},dusk:{outline:"M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z",trim:"M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function ir(n,e=24){let t=Vd(n),{outline:i,enamel:s,trim:r,prop:a=""}=p_[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function yp(n){return Math.round(jt.clamp(32*(42/n)**.32,22,38))}function V0(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function u_(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(l=>e(r,l[0])||e(r,l[l.length-1]));if(a<0){let l=s[0];if(t.some(c=>e(l,c[0])||e(l,c[c.length-1]))){s.reverse();continue}Math.abs(r[0]-l[0])===360&&l[1]<-60&&s.push([r[0],-90],[l[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function G0(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of u_(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new Vn(n)}var $0=`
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
}`;var $r=6371.0088,$t=Math.PI/180,m_=n=>Math.max(0,Math.min(1,n));function Fn(n,e){let t=Math.sin((e.lat-n.lat)*$t/2)**2+Math.cos(n.lat*$t)*Math.cos(e.lat*$t)*Math.sin((e.lon-n.lon)*$t/2)**2;return 2*$r*Math.asin(Math.sqrt(m_(t)))}function hl(n,e){let t=(e.lon-n.lon)*$t,i=n.lat*$t,s=e.lat*$t,r=Math.sin(t)*Math.cos(s),a=Math.cos(i)*Math.sin(s)-Math.sin(i)*Math.cos(s)*Math.cos(t);return(Math.atan2(r,a)/$t+360)%360}function Ha(n,e,t){let i=t/$r,s=e*$t,r=n.lat*$t,a=Math.asin(Math.sin(r)*Math.cos(i)+Math.cos(r)*Math.sin(i)*Math.cos(s)),o=n.lon*$t+Math.atan2(Math.sin(s)*Math.sin(i)*Math.cos(r),Math.cos(i)-Math.sin(r)*Math.sin(a));return{lat:a/$t,lon:(o/$t+540)%360-180}}function Va(n,e,t){let i=Fn(n,e);return i<1e-6?{lat:n.lat,lon:n.lon}:Ha(n,hl(n,e),Math.min(t,i))}function Vi(n,e){let t=Fn(n,e),i=t/$r,s=$r+(e.alt||0),r=Math.sqrt($r**2+s**2-2*$r*s*Math.cos(i)),a=r<1e-9?1:(s*Math.cos(i)-$r)/r;return{elevation:Math.asin(Math.max(-1,Math.min(1,a)))/$t,azimuth:hl(n,e),slantKm:r,groundKm:t}}function wp(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*$t,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*$t,o=(23.439-4e-7*i)*$t,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*$t-c,f=n*$t;return Math.asin(Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h))/$t}function Gd(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*$t,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*$t,o=(23.439-4e-7*i)*$t,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*$t-c,f=n*$t,p=Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h),u=-Math.cos(l)*Math.sin(h),x=Math.cos(f)*Math.sin(l)-Math.sin(f)*Math.cos(l)*Math.cos(h);return{x:u,y:p,z:-x}}function Kn(n,e){let t=(n|0)^2654435769;for(let i=0;i<e.length;i++)t=Math.imul(t^e.charCodeAt(i),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function Se(n){let e=Math.max(0,Math.floor(n)),t=1+Math.floor(e/86400),i=e%86400;return"D"+t+" "+String(Math.floor(i/3600)).padStart(2,"0")+String(Math.floor(i/60)%60).padStart(2,"0")+"Z"}var Wt=n=>Math.round(n*100)+"%";var $d=[1,30,120,600,3600],Zt=(n,e,t)=>Math.max(e,Math.min(t,n));function sr(n){let e=Math.floor(Zt(Number(n)||0,0,86400));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function W0(n){let e=Math.ceil(n),t=sr(e);return e>=3600?t:t.slice(3)}function _p(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function Wd(n,e){if(e==="toggle")return _p(n);let t=Math.abs(n.rate),i=e==="faster"?$d.find(s=>s>t):e==="slower"?$d.filter(s=>s<t).at(-1):void 0;i!=null&&n.setRate(Math.sign(n.rate)*i)}function Mp(n,e){return n<e-.01}function q0(n,e,t=86400){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":Mp(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function qd(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function X0(n=86400){let e=0,t=1,i=!1,s=null,r,a,o=()=>t>0?e>=n:e<=0;return{get t(){return e},get rate(){return t},get playing(){return i},seek(l){let c=Number(l);if(!Number.isFinite(c))return e;let d=Zt(c,0,n);return e!==d&&(e=d,s=null),e},setRate(l){if(!Number.isFinite(l)||!l)return;let c=Zt(l,-3600,3600);t!==c&&(t=c,s=null)},play(){i||o()||(i=!0,s=null)},pause(){i=!1,s=null},tick(l){if(!i||!Number.isFinite(l)||s!=null&&l<=s)return e;if(s==null)r=l,a=e;else{let c=a+(l-r)*t/1e3,d=Math.round(c);e=Zt(Math.abs(c-d)<1e-9?d:c,0,n)}return s=l,o()&&(i=!1),e}}}function ds(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let u=t+i>>1;n[u].t<=e?t=u:i=u}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,l=u=>[Math.cos(u.lat*o)*Math.cos(u.lon*o),Math.cos(u.lat*o)*Math.sin(u.lon*o),Math.sin(u.lat*o)],c=l(s),d=l(r),h=Math.acos(Zt(c.reduce((u,x,g)=>u+x*d[g],0),-1,1)),f=Math.sin(h),p=h<1e-7||Math.abs(f)<1e-7?c.map((u,x)=>u+(d[x]-u)*a):c.map((u,x)=>(u*Math.sin((1-a)*h)+d[x]*Math.sin(a*h))/f);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}var g_=["low","medium","high","very_high"],j0=["none","detect","identify","classify","target"],Rn={low:"low",medium:"medium",high:"high",very_high:"very high"},Qn=n=>g_.indexOf(n),It=n=>j0.indexOf(n);function $n(n){return n<.4?"very_high":n<=1?"high":n<=2.5?"medium":"low"}function Xd(n){return Math.max(1,Math.min(8.5,5-3.32*Math.log10(n/.63)))}var ks={EO:"Electro-optical",IR:"Infrared",SAR:"Synthetic aperture radar",ISAR:"Inverse synthetic aperture radar"},Bt=n=>n==="SAR"||n==="ISAR";function Pn(n){return n?.kind==="satellite"&&n.side==="blue"&&!!n.route?.length}function zt(n){return n?.kind==="aircraft"&&n.side==="blue"&&!!n.profiles}function Sp(n){return[...n.assets.filter(zt),...n.satellites.filter(Pn)]}function hs(n,e){return Sp(n).find(t=>t.id===e)}var Ep=n=>n.meta.rules||{},Z0=(n,e)=>Ep(n).satellite_min_elevation?.[e.sensor]??25,J0=n=>Date.parse(n.epoch);function Yd(n,e,t,i){let s=Vi(t,ds(e.route,i));if(s.elevation<Z0(n,e))return{ok:!1,reason:"below"};let r=wp(t.lat,t.lon,J0(n)+i*1e3),a=e.sensor,o=Math.sin(s.elevation*Math.PI/180),l=a==="EO"?e.gsd/o**1.3:e.gsd,c=a==="EO"&&r<(Ep(n).eo_min_sun_degrees??10);return{ok:!0,mode:a,gsd:l,tier:$n(l),...s,sun:r,dark:c}}var Y0=new WeakMap;function Gi(n,e,t){let i=Y0.get(e.route);i||Y0.set(e.route,i=new Map);let s=t.lat+","+t.lon;if(i.has(s))return i.get(s);let r=Z0(n,e),a=h=>Vi(t,ds(e.route,h)).elevation,o=(h,f,p)=>{for(let u=0;u<8;u++){let x=(h+f)/2;a(x)>=r===p?f=x:h=x}return Math.round(f)},l=[],c=null,d=null;for(let h of e.route){let f=Vi(t,h).elevation;if(f>=r)c||(c={start:h.t>0?o(h.t-60,h.t,!0):0},d={t:h.t,e:f}),f>d.e&&(d={t:h.t,e:f});else if(c){let p=o(h.t,h.t-60,!1);l.push({sat:e.id,start:c.start,end:p,tca:d.t,maxElevation:d.e}),c=null}}return c&&l.push({sat:e.id,start:c.start,end:n.duration,tca:d.t,maxElevation:d.e}),i.set(s,l),l}function jd(n,e,t=0,i=n.duration){let s=[];for(let r of n.satellites.filter(Pn))for(let a of Gi(n,r,e)){if(a.end<=t||a.start>=i)continue;let o=Yd(n,r,e,a.tca);s.push({...a,mode:r.sensor,national:!!r.national,dark:!!o.dark,gsd:o.gsd,tier:o.tier})}return s.sort((r,a)=>r.start-a.start)}var Zd=n=>n.range_km||n.max_km||n.ref_km*1.7;function Tp(n,e,t,i,s,r){let a=e.profiles[i];if(!a||!(t.alt>.05))return{ok:!1,reason:"ground"};let o=Vi(s,t);if(o.elevation<1)return{ok:!1,reason:"horizon"};let l=wp(s.lat,s.lon,J0(n)+r*1e3);if(a.mode==="EO"){if(o.slantKm>Zd(a))return{ok:!1,reason:"range",...o};let d=l<(Ep(n).eo_min_sun_degrees??10),h=(d?a.night_gsd:a.gsd)*Math.max(.6,o.slantKm/a.ref_km);return{ok:!0,mode:d?a.night_mode:"EO",gsd:h,tier:$n(h),...o,sun:l,dark:!1}}if(o.slantKm>a.range_km)return{ok:!1,reason:"range",...o};let c=a.mode==="ISAR"&&!s.isar_target?a.land_gsd:a.gsd;return{ok:!0,mode:a.mode,gsd:c,tier:$n(c),...o,sun:l,dark:!1}}var x_={identify:"medium",classify:"high",target:"very_high"};function rr(n,e){let t={level:"none",meets:!1,readings:[],deceived:!1,why:""};if(!e||e.bumped)return{...t,why:"not collected"};let i=e.fx||{};if(e.dark)return{...t,why:"no daylight at the target"};if((i.dazzle||0)>=.5)return{...t,why:"sensor dazzled"};if((i.jam||0)>=.5)return{...t,why:"radar jammed"};let s=e.visible??0;if(s<.25)return{...t,why:"target obscured or out of frame"};let r=$n(e.gsd),a=Bt(e.mode),o;if(a){let d=e.mode==="ISAR"?n.isar_identifies:n.sar_identifies;o=Qn(r)>=Qn("medium")&&(d||n.level==="identify"&&e.mode==="SAR")?"identify":Qn(r)>=Qn(n.detect_res==="medium"?"medium":"low")?"detect":"none"}else{o="none",Qn(r)>=Qn(n.detect_res)&&(o="detect");for(let[d,h]of Object.entries(x_))Qn(r)>=Qn(h)&&(o=d);e.mode==="IR"&&It(o)>It("identify")&&(o=j0[It(o)-1])}s<.6&&It(o)>It("detect")&&(o="detect");let l=!!i.ccd&&!a;if(l&&(o=It(o)>=It("detect")?"detect":"none"),o==="none")return{...t,why:"too coarse to show the activity"};let c=It(o)>=It("identify");return{level:o,deceived:l,meets:!l&&It(o)>=It(n.level),readings:c?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:c?a||e.mode==="IR"||It(o)<It(n.level)?"PROBABLE":"CONFIRMED":"POSSIBLE",why:l?"camouflage, concealment and deception over the target":""}}var v_=n=>n.name,b_=n=>n.roster?.class||"";function y_(n){let e=new Map;for(let t of n.assets){if(!zt(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:Vd(t),level:b_(t),ids:[],names:[]};r.ids.push(s),r.names.push(v_(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function K0(n,e){let t=y_(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),l;try{l=new cs({antialias:!0,alpha:!0})}catch{}let c=new Yt(25,1,.01,70),d=new Si,h=new Map,f=new Cs(14084607,9076869,1.55),p=new Ei(16770763,3.8);p.position.set(-3,3,-2);let u=new Ei(10081791,2.6);u.position.set(3,.6,1),d.add(f,p,u);let x=i.querySelector(".hangar-caption"),g=i.querySelector(".hangar-controls"),m=new yn,v=new G,y=new Et,b,_,M,R,I,w,E,A,L,S,k=matchMedia("(prefers-reduced-motion: reduce)"),P=!1,D=-1/0;function F(){return["cloud","mist","dusk"].includes(S?.style)}function B(be){!L||!l||k.matches||(!document.hidden&&be-D>=1e3/30&&(D=be,L.rotation.z=be*.018,l.render(d,c)),A=requestAnimationFrame(B))}function U(){cancelAnimationFrame(A),L&&!k.matches&&(A=requestAnimationFrame(B))}k.addEventListener("change",U);function H(){if(!b||!l)return;let be=F()?8.7:5;c.position.set(0,Math.sin(R)*be,Math.cos(R)*be),c.lookAt(0,0,0),F()&&!P&&c.rotateZ(S.style==="mist"?-.18:-.092),b.rotation.y=M,c.zoom=1,c.clearViewOffset(),c.updateMatrixWorld(),b.updateMatrixWorld(),m.makeEmpty(),b.traverse(re=>{let N=re.geometry?.attributes.position;if(!(!N||re===L||!re.visible)){y.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(re.matrixWorld);for(let C=0;C<N.count;C++)m.expandByPoint(v.fromBufferAttribute(N,C).applyMatrix4(y))}});let{min:Ae,max:K}=m,xe=w<660||c.aspect<1.6,ge=xe?x.offsetTop+x.offsetHeight+8:E*.1,Ce=xe?g.offsetTop-8:E*.9,z=xe?.9:jt.clamp(1.05-.155*c.aspect,.66,.8),Ve=Math.min(2*z/(K.x-Ae.x),2*Math.max(.25,(Ce-ge)/E)/(K.y-Ae.y));c.zoom=Ve*_*(F()?1.055:1);let Oe=(Ae.x+K.x)*c.zoom/4-(xe?0:.055),te=-(Ae.y+K.y)*c.zoom/4;c.setViewOffset(w,E,w*Oe,E*te+(E-ge-Ce)/2,w,E),l.render(d,c)}function Y(){P=!1;let be=b?.userData.style==="pearl";M=be?.19:.52,R=be?1.47:.76,F()&&(M=S.style==="cloud"?.74:S.style==="dusk"?.54:.63,R=S.style==="cloud"?.57:.48),_=1,H()}function ve(be){b&&d.remove(b),S=be,oe.textContent="Drag to rotate \xB7 Scroll to zoom",l&&(l.shadowMap.enabled=F(),l.shadowMap.type=Ks,p.castShadow=F(),F()?(p.position.set(2.8,4,-.8),f.intensity=1.7,p.intensity=3.45,u.intensity=1.28,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),f.intensity=1.55,p.intensity=3.8,u.intensity=2.6)),h.has(be.style)||h.set(be.style,H0(be.style)),b=h.get(be.style),b.userData.style=be.style,L=b.getObjectByName("spinning-art"),U(),d.add(b);let Ae=b.getObjectByName("display-wheels");W.hidden=!Ae,Ae&&(W.setAttribute("aria-pressed",String(Ae.visible)),W.onclick=()=>{Ae.visible=!Ae.visible,W.setAttribute("aria-pressed",String(Ae.visible)),H()}),i.dataset.finish=be.style,r.textContent=be.ids.length?be.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=be.title,o.textContent=be.ids.length?be.names.join("   \xB7   "):"Unavailable for photo assignments";for(let K of s.children)K.setAttribute("aria-pressed",String(K.dataset.style===be.style));Y()}for(let be of t){let Ae=document.createElement("button");Ae.type="button",Ae.dataset.style=be.style;let K=document.createElement("span");K.textContent=be.title.replace(" (Block 40)","");let xe=document.createElement("small");if(xe.textContent=be.ids.length?be.level+" \xD7 "+be.ids.length:"Art only",be.ids.length||Ae.classList.add("hangar-concept"),be.ids.length){let ge=document.createElement("i");ge.innerHTML=ir({roster:{id:be.ids[0],type:be.title}},32),Ae.append(ge)}Ae.append(K,xe),Ae.onclick=()=>ve(be),s.append(Ae)}let X=i.querySelector(".hangar-controls"),oe=X.querySelector("span");oe.setAttribute("role","status");let Ee=X.querySelector("button");Ee.onclick=Y;let j=document.createElement("button");j.type="button",j.textContent="Side view",j.onclick=()=>{P=!0,M=1.51,R=.032,_=1,H()};let Z=document.createElement("button");Z.type="button",Z.textContent="Save still \u2193",Z.setAttribute("aria-label","Save aircraft still");let W=document.createElement("button");W.type="button",W.textContent="Wheels",W.hidden=!0,X.insertBefore(W,Ee),X.insertBefore(j,Ee),X.insertBefore(Z,Ee);let de=new Image;de.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,Z.onclick=async()=>{if(!l||Z.disabled)return;Z.disabled=!0;let be=document.createElement("canvas"),Ae=l.domElement,K=l.getPixelRatio(),xe=S.style,ge=S.title.replace(/[^a-z0-9]+/gi,"-");try{l.setPixelRatio(Math.min(3,Math.max(K,2080/w))),H(),be.width=Ae.width,be.height=Ae.height;let Ce=be.getContext("2d");Ce.drawImage(Ae,0,0),l.setPixelRatio(K),H(),await de.decode();let z=be.width,Ve=be.height,Oe=Math.max(z/de.width,Ve/de.height),te=de.width*Oe,re=de.height*Oe;Ce.globalCompositeOperation="destination-over",xe==="pearl"&&(Ce.filter="sepia(.44) brightness(.83)"),Ce.drawImage(de,(z-te)/2,(Ve-re)/2,te,re);let N=await new Promise(le=>be.toBlob(le,"image/png"));if(!N)throw new Error("PNG unavailable");if(!i.isConnected)return;let C=document.createElement("a"),q=URL.createObjectURL(N);C.href=q,C.download="Coral-Horizon-"+ge+".png",C.click(),setTimeout(()=>URL.revokeObjectURL(q),3e4),oe.textContent="PNG download started"}catch{i.isConnected&&(l.setPixelRatio(K),H(),oe.textContent="Could not save still")}finally{Z.disabled=!1}};function he(){l&&(w=Math.max(1,i.clientWidth),E=Math.max(1,i.clientHeight),l.setSize(w,E,!1),c.aspect=w/E,H())}if(l){l.setPixelRatio(Math.min(devicePixelRatio,2)),l.toneMapping=zi,l.toneMappingExposure=1.02;let be=l.domElement;be.tabIndex=0,be.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(be);let Ae=jt.clamp;be.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),be.onpointerdown=K=>{be.setPointerCapture(K.pointerId),I=[K.clientX,K.clientY]},be.onpointermove=K=>{if(K.pointerType==="mouse"&&!k.matches){let xe=Ae(.5-K.offsetX/w,-.5,.5),ge=Ae(.5-K.offsetY/E,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${xe*24}px,${ge*14}px)`)}I&&(M+=(K.clientX-I[0])*.009,R=Ae(R+(K.clientY-I[1])*.009,-1.54,1.54),I=[K.clientX,K.clientY],H())},be.onpointerup=be.onpointercancel=be.onlostpointercapture=()=>{I=null},be.onwheel=K=>{K.preventDefault(),_=Ae(_*Math.exp(-K.deltaY*.0017),.58,2.8),H()},be.onkeydown=K=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(K.key)&&(K.preventDefault(),K.stopPropagation(),K.key.startsWith("Arrow")?(M+=K.key==="ArrowLeft"?-.15:K.key==="ArrowRight"?.15:0,R=Ae(R+(K.key==="ArrowDown"?-.15:K.key==="ArrowUp"?.15:0),-1.54,1.54)):_=Ae(_*(K.key==="-"?.9:1.1),.58,2.8),H())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let Re=new ResizeObserver(he);return Re.observe(i),he(),ve(t[0]),()=>{Re.disconnect(),cancelAnimationFrame(A),k.removeEventListener("change",U),p.shadow.dispose();let be=new Set,Ae=new Set;for(let K of h.values())K.traverse(xe=>{xe.geometry&&Ae.add(xe.geometry),xe.material&&be.add(xe.material)});for(let K of Ae)K.dispose();for(let K of be)K.dispose();l?.dispose(),l?.forceContextLoss()}}var Ps=[-1,1],w_=.24,$i=2106664,dn=3160896,gn=6648694,ar=11449774,Wr=15656655,Q0=9974085,Jd=15637286,__=13732644,Ap=2179922,Rp=3235188,Cp=11026474;function Ga(n,e,t,i){let s=Math.cos(i),r=Math.sin(i),a=([p,u,x])=>[e+s*p+r*x,w_+u,t+s*x-r*p],o=p=>(u,x,g,m,v,y,b,_=0)=>p.box(u,...a([x,g,m]),v,y,b,_,i),l=o(n),c=o(n.lamps),d=(p,...u)=>n.face(p,...u.map(a)),h=(p,u,x,g,m=g,v=8)=>n.rod(p,a(u),a(x),g,m,v);function f(p,u,x,g,m){let[v,,y]=a([p,0,u]);n.shade(v,y,Math.hypot(x*s,g*r),Math.hypot(g*s,x*r),m)}return{box:l,light:c,face:d,rod:h,shade:f}}function or({rod:n,shade:e},t,i,s,r){for(let a of Ps){let o=l=>[a*(i-l),s,t];n($i,o(r),o(.007),s,s,12),n(3620157,o(.007),o(0),s,s*.86,12),n(ar,o(0),o(-.003),s*.55,s*.49,10),n(gn,o(-.003),o(-.007),s*.26,s*.23,6),e(a*(i-r/2),t,r,s*1.4,.82)}}function fl({box:n,face:e,light:t},i,s,r,a,o,l,c){let d=i-.035,h=a-.036,f=s-.012,p=(m,v,y)=>[[-v+.025,m,y],[v-.025,m,y],[v,m,y-.03],[v,m,o],[-v,m,o],[-v,m,y-.03]],u=p(r,f,d),x=p(h,f-.012,d-l);for(let m=0;m<6;m++){let v=(m+1)%6;e([Ap,c,3626341,Ap,3494756,c][m],u[m],u[v],x[v],x[m])}n(c,0,r-.046,(d+o)/2,s*2,.093,d-o+.01),n(dn,0,h+.003,(o+d-l)/2,s*2,.012,d-l-o+.02),n(c,0,a-.014,(o+d-l)/2,s*2+.004,.028,d-l-o+.024);let g=-Math.atan2(l,h-r);n(dn,0,(r+h)/2,d-l/2+.002,.009,Math.hypot(h-r,l),.007,g),n($i,0,r-.048,d+.007,s*1.03,.069,.011);for(let m=-1;m<=1;m++)n(gn,0,r-.047+m*.018,d+.014,s*.98,.006,.004);n(dn,0,r-.112,i-.023,s*2,.043,.046),n(Wr,0,r-.109,i+.001,.077,.019,.005);for(let m of Ps)n(c,m*(f-.009),(r+h)/2,o+.008,.024,h-r,.022),n($i,m*s,r-.03,o+.047,.007,.012,.042),n(dn,m*s,r+.039,d-.071,.066,.009,.014),n(gn,m*(s+.025),r+.052,d-.071,.021,.056,.023),t(16768160,m*s*.733,r-.051,d+.011,s*.305,.03,.016),n(Jd,m*s*.942,r-.051,d+.01,.014,.031,.017)}function M_(n){let{box:e,shade:t}=n;t(0,0,.292,.657,.85),or(n,-.274,.18,.076,.051),or(n,.255,.18,.076,.051),e($i,0,.11,0,.246,.065,.762),e(Wr,0,.281,-.158,.354,.27,.507),e(Q0,0,.307,-.158,.358,.104,.515),e(Q0,0,.422,-.159,.351,.016,.51),e(Wr,-.065,.433,-.159,.043,.007,.51),e(Wr,0,.209,.093,.35,.118,.048),fl(n,.417,.176,.257,.416,.092,.092,Wr),e(dn,0,.265,-.417,.006,.284,.007),e(dn,0,.119,-.392,.36,.048,.055);for(let i of Ps)e($i,i*.087,.314,-.417,.124,.099,.006),e(Ap,i*.087,.314,-.422,.111,.085,.005),e(Cp,i*.157,.212,-.417,.025,.088,.013),e(Wr,i*.156,.226,-.425,.023,.021,.004),e(gn,i*.18,.214,-.118,.006,.009,.345),e(dn,i*.175,.279,.066,.011,.249,.006),e(gn,i*.177,.251,.028,.01,.011,.037),e(dn,i*.16,.122,-.009,.02,.028,.31)}function S_(n,e,t){let{box:i,shade:s,rod:r}=n,a=e?.82:.695,o=-a;s(0,0,.344,a*1.44,.81);for(let c of[.165,.381])or(n,o+c,.218,.092,.075);or(n,a-.19,.217,.092,.066),i(dn,0,.14,0,.262,.079,a*1.93),i(gn,0,.197,0,.431,.027,a*1.91),fl(n,a,.207,.338,.522,a-.379,.039,t),i(t,0,.219,a-.211,.404,.062,.346),i(Wr,0,.537,a-.257,.228,.028,.15);for(let c=-2;c<=2;c++)i(gn,0,.553,a-.254+c*.023,.137,.006,.011);i(gn,0,.113,o+.027,.439,.039,.044);for(let c of Ps)i(gn,c*.169,.127,.108,.054,.079,.266),i(ar,c*.198,.111,.108,.016,.013,.285),i($i,c*.168,.1,o+.061,.095,.137,.011),i(Cp,c*.161,.119,o+.004,.073,.028,.011),i(Jd,c*.2,.119,o+.002,.015,.028,.012),i(dn,c*.197,.263,a-.313,.036,.01,.115),i(ar,c*.205,.21,a-.313,.03,.013,.115);if(!e){i(13882052,0,.389,-.2,.44,.358,.95);for(let c=-6;c<=6;c++){let d=-.2+c*.069;i(ar,0,.57,d,.439,.006,.011);for(let h of Ps)i(11252908,h*.22,.396,d,.009,.314,.011)}for(let c of Ps){i(t,c*.226,.284,-.2,.007,.049,.94),i(gn,c*.223,.219,-.2,.01,.017,.953),i(gn,c*.098,.383,-.683,.012,.326,.012),i(dn,c*.098,.301,-.69,.085,.009,.007);for(let d of[.251,.513])i(ar,c*.194,d,-.68,.06,.028,.01)}i(dn,0,.389,-.678,.007,.356,.01);return}let l=c=>[0,.353,c];r(14080972,l(-.727),l(.318),.177,.177,20);for(let[c,d]of[[-.727,-1],[.318,1]])r(ar,l(c),l(c+d*.043),.177,.144,20),r(13028288,l(c+d*.043),l(c+d*.057),.144,.089,20);for(let c of[-.621,-.277,.079,.249])r(gn,l(c),l(c+.019),.181,.181,20);for(let c of Ps)i(Rp,c*.178,.355,-.201,.013,.042,1.044),i(gn,c*.191,.215,-.211,.018,.044,1.093),i(gn,c*.062,.354,-.795,.011,.392,.014);for(let c=0;c<6;c++)i(ar,0,.191+.061*c,-.801,.136,.011,.011);r(Rp,[0,.504,-.448],[0,.552,-.448],.075,.075,12),i(gn,0,.542,-.659,.14,.019,.281)}function E_(n,e,t){let{box:i,rod:s,shade:r,light:a}=n,o=e?.274:.169,l=e?-.567:-.393,c=e?.44:.167,d=e?.633:.462,h=e?.224:.16;r(0,(l+c)/2,o*1.66,(c-l)*.78,.89),or(n,l+o*.72,o,e?.113:.066,o*.4),or(n,c-o*.71,o,e?.128:.083,o*.4),i(dn,0,h*.64,(l+c)/2,1.12*o,h*.82,c-l),i(t,0,h+.026,(l+c)/2,o*1.86,.063,c-l),i(t,0,h+.082,l+o*.55,o*1.82,.087,o*1.09),i($i,0,h+.081,l,o*1.18,.064,.009);for(let p=-1;p<=1;p++)i(gn,0,h+.081+p*.016,l-.005,o*1.06,.006,.006);if(e){fl(n,.166,.196,.377,.572,-.19,.043,t),i(dn,0,.275,-.016,.402,.056,.341);for(let p=0;p<6;p++)i(gn,0,.354,l+.046+p*.033,.311,.012,.016)}else{for(let p of Ps){for(let u of[-.204,.079])i(dn,p*.117,.315,u,.017,.227,.017);i(dn,p*.117,.422,-.063,.019,.023,.314)}for(let p=0;p<6;p++)i(gn,0,.432,-.193+.052*p,.246,.014,.026);i($i,0,.241,-.099,.147,.041,.127),i($i,0,.289,-.161,.153,.117,.032,-.17),s(dn,[0,.213,.051],[0,.298,.018],.014),s($i,[0,.298,.018],[0,.309,.014],.038)}let f=e?.57:.289;for(let p of Ps)i(dn,p*o*.573,(d+.038)/2,c,.026,d-.038,.04),i(ar,p*o*.573,d/2,c+.02,.011,d-.117,.009),i($i,p*o*.282,d*.536,c-.013,.013,d*.806,.018),a(16764808,p*o*.513,d-.023,c+.026,.028,.025,.013),e?(i(dn,p*.245,.419,.494,.034,.133,.087),i(Jd,p*.245,.479,.532,.052,.033,.074)):(i(gn,p*.087,.108,.21,.036,.146,.025),i(gn,p*.087,.047,.302,.036,.019,.196));i(dn,0,d-.011,c,o*1.385,.023,.043),i(t,0,e?.485:.13,c+.051,f,.069,.054),i(dn,0,e?.459:.103,c+.081,f,.015,.009),a(Jd,0,e?.592:.454,e?-.125:-.157,.031,.04,.031)}function di(n,e,t,i,s=0){let r=Ga(n,t,i,s),a=Math.abs(Math.round(29*t+19*i))%3;if(e==="van")return M_(r);if(e==="truck"||e==="tanker")return S_(r,e==="tanker",[Rp,Cp,4290164][a]);if(e==="forklift"||e==="handler")return E_(r,e==="handler",[__,12999973,15249721][a]);throw new RangeError("Unknown yard vehicle "+e)}var T_=[-1,1];function eg(n,e,t){let i=(m,v,y)=>[e+m,v,t+y],s=(m,v,y,b,..._)=>n.box(m,e+v,y,t+b,..._),r=(m,v,y,b,_=b,M=6)=>n.rod(m,i(...v),i(...y),b,_,M),{face:a,smoothFace:o,bridge:l}=n,c=[[0,1],[-.7,.96],[-.93,.77],[-1,.08],[-1,-.11],[-.86,-.64],[-.5,-.92],[0,-1]];c.push(...c.slice(1,-1).reverse().map(([m,v])=>[-m,v]));let d;for(let[m,v,y,b,_,M]of[[-1.103,.473,.017,.022,16157476],[-.945,.468,.043,.056,16157476],[-.84,.461,.055,.069,1335925],[-.789,.456,.06,.071,15984845],[-.365,.431,.128,.153,15984845],[-.19,.427,.151,.171,15984845,!0],[-.167,.426,.154,.173,15984845],[.018,.418,.161,.18,15984845,!0],[.045,.418,.161,.18,15984845],[.295,.416,.161,.18,15984845,!0],[.316,.415,.161,.181,15984845],[.493,.385,.15,.091,15984845,"front"],[.525,.38,.143,.091,15984845],[.557,.38,.139,.091,1335925],[.801,.381,.116,.086,16157476],[.84,.381,.092,.065,16760387]]){let R=c.map(([I,w])=>i(y*I,v+b*w,m));d&&R.forEach((I,w)=>{let E=(w+1)%R.length,A=Math.min(w,R.length-1-w),L=M&&(A===2||M==="front"&&A<2);(L?a:o)(L?A===0?3561578:2113360:A===3?1335925:A===4?16157476:_,d[w],d[E],R[E],I)}),d=R}r(15984845,[0,.596,.316],[0,.476,.493],.009),r(2700347,[0,.381,.837],[0,.381,.89],.095,.043,12),r(16157476,[0,.381,.882],[0,.381,.958],.061,.012,12);function h(m,v){let y;for(let[b,_,M,R,I,w]of v){let E=[[.5,0],[.445,.62],[.236,1],[-.294,.51],[-.5,.09],[-.5,-.08],[-.3,-.2],[.29,-.39],[.46,-.36]].map(([A,L])=>i(m*b,_+L*I,M+A*R));y&&l(w,y,E),y=E}}for(let m of T_){h(m,[[0,.589,.117,.469,.051],[.19,.589,.117,.469,.051,15984845],[.95,.622,.114,.437,.044,15984845],[1.215,.633,.094,.388,.042,15984845],[1.283,.636,.088,.376,.04,1335925],[1.316,.637,.084,.369,.039,15984845],[1.463,.652,.073,.319,.032,16157476],[1.512,.659,.069,.249,.027,16760387],[1.544,.669,.064,.115,.016,16157476],[1.548,.676,.064,.018,.003,16157476]]),h(m,[[0,.493,-.894,.299,.024],[.322,.503,-.954,.212,.018,15984845],[.372,.505,-.97,.19,.014,1335925],[.479,.509,-1.005,.147,.012,16157476],[.516,.511,-1.014,.073,.009,16157476],[.52,.511,-1.013,.013,.002,16760387]]),r(10133140,[m*.21,.617,-.02],[m*1.21,.655,-.026],.004),r(11253943,[m*.135,.316,.211],[m*.923,.611,.224],.013,.009),r(15984845,[m*.135,.316,.211],[m*.825,.614,-.036],.012,.009),r(15984845,[m*.158,.417,.317],[m*.14,.47,.487],.011),s(11253943,m*.16,.378,.088,.013,.012,.046),s(16157476,m*.56,.649,.17,.074,.01,.08);for(let b=0;b<3;b++)s(2700347,m*(.137-b*.004),.388,.586+b*.039,.009,.053,.017);let v=m*.315,y;for(let[b,_,M,R]of[[-.765,.045,.028,.043],[-.56,.027,.064,.063],[-.01,.031,.083,.076],[.004,.016,.083,.093],[.53,.029,.081,.081],[.692,.058,.064,.066],[.795,.101,.027,.04],[.839,.13,.007,.013]]){let I=[[.75,1],[-.75,1],[-1,.66],[-1,.23],[-.86,-.47],[0,-1],[.86,-.47],[1,.23],[1,.66]].map(([w,E])=>i(v+M*w,_+R*E,b));y&&I.forEach((w,E)=>{let A=(E+1)%I.length;a(E===0?11253943:E===2||E===7?1335925:E===4||E===5?2700347:15984845,y[E],y[A],I[A],w)}),y=I}s(2700347,v,.113,.072,.095,.009,.729);for(let b=0;b<4;b++)s(11253943,v,.119,-.229+b*.18,.064,.004,.012);for(let b of[-.23,.369])r(15984845,[v,.11,b],[m*.106,.301,b*.79],.016),r(11253943,[v,.11,b],[-m*.098,.303,b*.79],.005),s(1335925,v,.122,b,.103,.025,.055);r(11253943,[v,.127,-.203],[v,.142,.303],.007),s(2700347,v,.042,-.781,.019,.142,.092,.17)}for(let m of[-.23,.369])r(11253943,[-.315,.123,m],[.315,.123,m],.013);let f;for(let[m,v,y,b]of[[.475,-1.137,-.62],[.593,-1.149,-.82,15984845],[.643,-1.152,-.852,1335925],[.665,-1.157,-.87,15984845],[.773,-1.146,-.94,16157476],[.796,-1.101,-.974,16760387]]){let _=[i(-.013,m,v),i(-.013,m,y),i(.013,m,y),i(.013,m,v)];f&&l(b,f,_),f=_}a(16760387,...f);for(let m=0;m<3;m++){let v=.22+m*2*Math.PI/3,y=Math.sin(v),b=Math.cos(v),_;for(let[M,R,I,w]of[[.042,0,.01],[.137,.011,.026,2700347],[.209,.014,.021,2700347],[.231,.011,.018,15984845],[.245,.005,.009,16157476]]){let E=(L,S)=>i(y*M+b*S,.381+b*M-y*S,L),A=[E(.87,R-I),E(.87,R+I),E(.879,R+I),E(.879,R-I)];_&&l(w,_,A),_=A}a(16157476,..._)}let p=1.68,u=1.51,x=-3.34,g=[9988164,11699809,10055248,12028513,8874069];s(2700347,p,.061,(x+u)/2,.335,.149,u-x);for(let m=0;m<49;m++)s(g[m%5],p,.139,x+(m+.5)*(u-x)/49,.388,.042,.094);s(11253943,p,.193,x+.349,.395,.043,.823,.12);for(let m=0;m<9;m++)s(2700347,p,.259-m*.011,x+.002+m*.09,.361,.009,.021,.12);for(let m of[x+.12,-1.76,-.81,.916,u-.13])r(2700347,[p+.157,-.12,m],[p+.157,.294,m],.036),r(15984845,[p+.157,.29,m],[p+.157,.314,m],.038);s(2700347,.991,.062,.988,1.01,.127,.327);for(let m=0;m<10;m++)s(g[(m+2)%5],.54+m*.1,.139,.988,.095,.042,.362);s(2700347,.594,.062,.086,.242,.127,1.452);for(let m=0;m<15;m++)s(g[m%5],.594,.139,-.591+m*.096,.281,.042,.092);for(let m of[-.512,.606]){r(11253943,[.559,.16,m],[.559,.199,m],.014),r(11253943,[.559,.2,m-.052],[.559,.2,m+.052],.011);let v=m*.814;r(11253943,[.315,.081,v],[.315,.125,v],.011),r(14072445,[.315,.111,v],[.448,.105,m*.93],.006),r(14072445,[.448,.105,m*.93],[.559,.198,m],.006)}}var kt=[-1,1];function pl({box:n,face:e,rod:t,shade:i,lamps:s,glow:r},a,o,l,c,d,h,f,p=!1){let u=.24+d,x=u+.21*c,g=o+c/2;i(a,o,l*.84,c*.93,.79),n(h,a,.24+d/2,o,l,d,c),n(3753290,a,.24+.05,o,l+.03,.1,c+.03);let m=Math.atan(.42);for(let v of kt){let y=a+v*l/2;e(h,[y,u,o-c/2],[y,x,o],[y,u,o+c/2]);for(let M=0;M<12;M++)n(10003618,y,u-d*.48,o-c/2+c*M/12,.023,d*.93,.012);n(f,a,u+c*.105,o+v*c/4,l+.13,.041,c*.55+.05,v*m),p&&(n(9974085,a+l*.225,u+c*.105+.025,o+v*c/4,l*.25,.008,c*.55+.05,v*m),n(15854038,a+l*.175,u+c*.105+.031,o+v*c/4,l*.05,.006,c*.55+.05,v*m));for(let M=0;M<=20;M++){let R=a-l/2+l*M/20,I=p&&M>=12&&M<=17?9974085:f;n(I,R,u+c*.105+.024,o+v*c/4,.017,.018,c*.55+.05,v*m)}t(10003618,[a-l/2-.08,u-.02,o+v*(c/2+.04)],[a+l/2+.08,u-.02,o+v*(c/2+.04)],.024),t(10003618,[y,.24,g],[y,u,g],.024);let b=Math.min(.194,d*.209),_=u-b*.64;n(3753290,a,_,o+v*(c/2+.005),l*.94,b,.022);for(let M=0;M<10;M++){let R=a+l*(M-4.5)*.092,I=o+v*(c/2+.018);p&&(M===2||M===3||M===7)?s.box(12687459,R,_,I,l*.083,b*.72,.01):n(M%3===0?5403003:2377045,R,_,I,l*.083,b*.72,.01)}for(let M of kt)n(10003618,y+v*.061,u+c*.105,o+M*c/4,.028,.062,c*.55+.06,M*m);n(3753290,y+v*.015,u+c*.052,o,.034,c*.116,c*.249);for(let M=0;M<4;M++)n(10003618,y+v*.036,u+M*c*.029,o,.04,c*.013,c*.232,0,0,-v*.34)}n(10003618,a,x+.034,o,l+.16,.032,.09),n(3753290,a-l*.11,.24+d*.35,g+.015,l*.53,d*.7,.03);for(let v=0;v<10;v++)n(6386809,a-l*.11,.24+d*(.035+v*.067),g+.034,l*.49,d*.058,.02);n(p?9974085:3753290,a+l*.316,.24+d*.316,g+.02,l*.155,d*.63,.04),n(2377045,a+l*.316,.24+d*.45,g+.046,l*.117,d*.19,.012),s.box(16764290,a+l*.316,.24+d*.68,g+.061,.135,.035,.047),n(3753290,a+l*.316,.24+d*.713,g+.052,.164,.026,.088),r(a+l*.316,g+.115,l*.224,.403,.23),t(3753290,[a-l*.34,u,o-c*.24],[a-l*.34,x+.18,o-c*.24],.052),t(10003618,[a-l*.34,x+.16,o-c*.24],[a-l*.34,x+.2,o-c*.24],.078)}function Ip({box:n,rod:e,shade:t,lamps:i,face:s,glow:r,strip:a},o,l,c,d,h){let f=.24+d,p=l+.91,u=c/h,x=7768201,g=4743015,m=9543838;t(o,l,c*.76,1.46,.91),n(x,o,.24+d/2,l-.88,c,d,.06),n(4541257,o,.24+.009,l,c,.018,1.82),n(x,o,f-.165,p-.036,c,.33,.072);for(let v=0;v<=h;v++){let y=v===0?1:v===h?-1:0,b=o-c/2+(v+y*.054)*u,_=u*(y?.108:.216);n(x,b,.24+d*.5,p-.059,_,d,.114);for(let M of kt)n(m,b+M*_*.25,.24+d*.5,p+.013,.018,d,.028);n(6841953,b,.24+.091,p-.067,_+.012,.182,.189)}for(let v=0;v<=h*12;v++){let y=o-c/2+c*v/(h*12);n(v%4?6649723:g,y,.24+d*.5,l-.914,.024,d,.013)}for(let v of kt){let y=o+v*c/2;n(x,y-v*.035,.24+d*.5,l,.07,d,1.82),n(6841953,y,.24+.091,l,.05,.182,1.86),s(x,[y,f,l-.91],[y,f+.186,l],[y,f,l+.91]);for(let M=-10;M<=10;M++){let R=.185*(1-Math.abs(M)/11);n(M%4?m:g,y,.24+(d+R)/2,l+M*.085,.024,d+R,.019)}let b=v*Math.atan(.205),_=l+v*.48;n(g,o,f+.088,_,c+.112,.041,.984,b);for(let M=0;M<=h*14;M++){let R=o-c/2+c*M/(h*14);n(M%7?6584705:10003618,R,f+.114,_,.014,.022,.982,b)}for(let M=0;M<h;M++){let R=o-c/2+u*(M+.5);n(3753290,R,f+.129,_,u*.69,.042,.427,b);for(let I=-2;I<=2;I++)n(I===1?7837597:10270393,R+I*u*.131,f+.155,_,u*.115,.018,.391,b)}n(3753290,o,f-.02,l+v*.963,c+.122,.075,.063),e(10003618,[y,.24,p+.04],[y,f,p+.04],.028)}n(10003618,o,f+.208,l,c+.143,.046,.105);for(let v=0;v<h;v++){let y=o-c/2+u*(v+.5),b=d-.358,_=v===1?b*.64:.01;if(n(1846320,y,.24+(b+_)/2,p+.014,u*.79,b-_,.042),v===1){for(let R of kt){let I=y+R*u*.316;n(3753290,I,.24+.477,l,.05,.954,1.74),a(14194738,I,.24+.02,l,.034,1.655),n(3753290,y+R*.277,.24+.161,p-.349,.044,.322,.275)}n(10845010,y,.24+.321,p-.346,.71,.048,.297),n(12877368,y+.171,.24+.417,p-.326,.224,.148,.186),n(8934707,y+.171,.24+.473,p-.326,.236,.027,.197),i.box(16766623,y,.24+.605,p-.613,.526,.022,.035),r(y,p-.137,.55,.544,.3,.24+.023)}for(let R=0;R<12;R++)n(R%3?6845561:8358539,y,.24+_+(b-_)*(R+.5)/12,p+.044,u*.734,(b-_)/13,.016);n(3753290,y,.24+_+.019,p+.056,u*.739,.04,.021),a(9867910,y,.24+.02,p+.108,u*.77,.212);for(let R of kt)a(14194738,y+R*u*.357,.24+.022,p+.108,.028,.212);for(let R of kt){let I=y+R*u*.4;n(g,I,.24+b/2,p+.053,.056,b,.079),n(14194738,I,.24+.125,p+.104,.079,.25,.055)}n(9980214,y,f-.342,p+.042,u*.88,.104,.15),n(3753290,y,f-.157,p+.014,u*.949,.194,.036);for(let R=0;R<6;R++)n(R%3?2377045:6520967,y+u*(R-2.5)*.155,f-.155,p+.036,u*.142,.149,.016);i.box(16765322,y,f-.359,p+.125,.242,.033,.02),r(y,p+.175,u*.545,.435,.292,.24+.024),n(3753290,y,f-.324,p+.135,.28,.032,.083);let M=y-.363*u;e(3753290,[M,f,l-.72],[M,f+.246,l-.72],.067),e(10003618,[M,f+.217,l-.72],[M,f+.301,l-.72],.108,.078,12),n(3753290,y,f+.285,l,u*.548,.136,.161);for(let R of kt)for(let I=0;I<3;I++)n(m,y,f+.244+I*.04,l+R*.095,u*.54,.015,.057,R*.34);n(g,y,f+.363,l,u*.59,.035,.266),n(m,y,f+.389,l,u*.603,.018,.267)}}function tg({shade:n,box:e,lamps:t,strip:i,glow:s,face:r},a,o,l,c,d){let h=o+c/2,f=d+.23;n(a,o,l*.787,c*.932,.8,.243),e(7371129,a,.23+d/2,o,l,d,c);let p=Math.max(1,Math.round(l/1.51)),u=l/p;for(let x=0;x<p;x++){let g=a-l/2+(x+.5)*u;for(let m of kt){let v=o+m*c/2;r(9016213,[g-u/2,f,v],[g,f+.158,v],[g+u/2,f,v]),e(x%3?5464426:6516076,g+m*u*.25,f+.078,o,u*.525,.062,c+.147,0,0,-m*.204),e(8426904,g+m*.229,f+.157,o,.133,.037,c*.79,0,0,-m*.204);for(let y=-2;y<=2;y++)e(3753290,g+m*.229,f+.177,o+y*c*.158,.139,.018,.017,0,0,-m*.204)}e(10003618,g,f+.175,o,.057,.029,c+.172),e(3753290,g-u*.5,.829,h+.044,.044,1.192,.064),e(3753290,g,.68,h+.021,u*.744,.912,.048),e(x%4?5463649:2699829,g,.668,h+.055,u*.69,.876,.026),e(4409419,g,1.166,h+.163,u*.989,.082,.371),t.box(15119997,g,1.124,h+.278,.286,.021,.046),i(9801080,g,.236,h+.272,u*.829,.53),s(g,h+.339,u*.55,.514,.241,.24)}}function kp({box:n,rod:e,shade:t,lamps:i},s,r){t(s,r,1.33,.92,.8,.241);for(let c of kt)for(let d of kt)n(3753290,s+c*.56,.367,r+d*.394,.266,.257,.279),e(10376247,[s+c*.56,.475,r+d*.394],[s+c*.273,1.79,r+d*.248],.112,.081,5);n(10376247,s,1.794,r,1.239,.226,.934),e(3753290,[s,1.904,r],[s,2.094,r],.414,.391,16),n(8159351,s,2.281,r-.276,.866,.482,1.128),n(3753290,s,2.233,r-.782,.956,.612,.391);let l=s+.456;n(12236201,l,2.502,r+.235,.373,.495,.517),n(2377045,l,2.56,r+.245,.389,.246,.535),n(10266017,l,2.756,r+.296,.437,.058,.694),n(3753290,l,2.421,r+.251,.411,.044,.581);for(let c of kt)for(let d of[-.015,.236,.506])n(13026745,l+c*.188,2.562,r+d,.026,.246,.022);n(13026745,l,2.562,r+.514,.018,.246,.019),n(3753290,s,2.068,r-.368,1.318,.071,1.419);for(let c of kt){let d=s+c*.631,h=c===1?-.096:.29;for(let f=0;f<5;f++)n(12745030,d,2.215,r-1.037+f*(h+1.037)/4,.018,.244,.018);for(let f of[2.23,2.335])n(12745030,d,f,r+(h-1.037)/2,.018,.018,h+1.037);for(let f=0;f<6;f++)n(3753290,s+c*.445,2.291,r-.498+f*.067,.027,.243,.031)}for(let c=-4;c<=4;c++)n(6254956,s+c*.079,2.552,r-.783,.044,.031,.277);for(let c of kt){let d=s+c*.186;e(12745030,[d,2.37,r-.48],[d,3.632,r-.242],.046),e(10376247,[d,3.632,r-.242],[d,2.21,r+.311],.044),e(2304814,[d,3.632,r-.242],[d,3.917,r+2.81],.012),e(2304814,[d,3.632,r-.242],[d,2.479,r-.912],.016);let h=(f,p)=>[d,2.284+f*.18+p*.123,r+.318+f*.277-p*.077];for(let f of kt)e(12745030,h(0,f),h(9,f),.033);for(let f=0;f<9;f++){let p=f%2?1:-1;e(10376247,h(f,p),h(f+1,-p),.024,.024,5),c===1&&e(10376247,h(f,p),[s-.186,...h(f,p).slice(1)],.025)}e(2304814,[d,3.903,r+2.812],[s+c*.057,1.56,r+2.812],.01)}n(10376247,s,3.933,r+2.811,.446,.226,.209);for(let c of kt){let d=s+c*.227,h=s+c*.268;e(3753290,[d,3.921,r+2.811],[h,3.921,r+2.811],.116,.116,16),e(14194738,[h,3.921,r+2.811],[h+c*.017,3.921,r+2.811],.053,.053,12)}i.box(16749637,s,4.083,r+2.811,.073,.085,.079),n(3753290,s,1.558,r+2.812,.194,.207,.146),e(14194738,[s,1.448,r+2.812],[s,1.299,r+2.812],.049,.033)}function A_({box:n,rod:e},t,i,s){for(let a of kt){for(let o of kt)e(2699830,[t+.105*a,2.985,i+.147*o],[t+.045*a,s,i+.072*o],.007,.007,5);e(3753290,[t-.052,s,i+a*.063],[t+.052,s,i+a*.063],.058,.058,12),n(14194738,t+a*.063,s-.012,i,.027,.147,.253);for(let o of kt)e(2304814,[t+a*.074,s,i+o*.065],[t+a*.086,s,i+o*.065],.022)}n(3753290,t,s-.102,i,.142,.048,.166),e(10003618,[t,s-.122,i],[t,s-.179,i],.029);let r=[t,s-.169,i];for(let a=0;a<=12;a++){let o=Math.PI*(.38+a*.146),l=[t,s-.254+.069*Math.sin(o),i+.069*Math.cos(o)];e(3753290,r,l,.023,a>10?.009:.024),r=l}}function ng(n,e){let{box:t,rod:i,shade:s,face:r,lamps:a}=n,o=13855279,l=15967048,c=9977123;for(let h of kt){let f=h*1.465;s(e,f,.87,.276,.89),t(3753290,e,.415,f,1.198,.133,.194),t(o,e,.496,f,1.127,.088,.21);for(let u of kt){let x=e+u*.439,g=e+u*.148,m=u*Math.atan(.291/2.313);for(let y of kt){let b=x+y*.087;i(2304814,[b,.378,f-.113],[b,.378,f+.113],.076,.076,12),i(10003618,[b,.378,f+h*.112],[b,.378,f+h*.124],.038)}let v=(x+g)/2;t(o,v,1.685,f,.125,2.334,.139,0,0,m);for(let y of kt)t(y===h?l:c,v,1.685,f+y*.079,.166,2.334,.026,0,0,m);t(c,x,.567,f,.222,.095,.219),i(o,[x,.657,f],[e-u*.26,1.876,f],.026,.026,5),i(l,[e+u*.26,1.876,f],[e-u*.148,2.823,f],.023,.023,5),i(o,[e+u*.202,2.344,f],[g,2.84,f-h*.421],.047,.047,6)}t(c,e,1.883,f,.69,.105,.163),t(3753290,e,2.813,f,.646,.089,.307),t(o,e,2.892,f,.501,.119,.336);let p=e+h*.185;t(c,p,2.902,0,.124,.066,3.633),t(o,p,3.176,0,.115,.079,3.633),t(l,p,3.222,0,.138,.025,3.664);for(let u=0;u<16;u++){let x=-1.792+u*.224,g=u%2?3.157:2.921,m=u%2?2.921:3.157;i(o,[p,g,x],[p,m,x+.224],.029,.029,5),u%4===0&&t(c,p,3.04,x,.083,.253,.04)}t(3753290,e+h*.281,2.871,0,.193,.037,3.635);for(let u=-5;u<=5;u++)t(l,e+h*.374,2.983,u*.353,.016,.219,.016);for(let u of[2.987,3.088])t(l,e+h*.374,u,0,.016,.018,3.552);t(o,e,3.035,h*1.794,.511,.339,.054),t(c,e,3.035,h*1.827,.397,.224,.016);for(let u=-1;u<=1;u++){let x=h*1.839,g=e+u*.114;r(16368981,[g-.078,2.947,x],[g-.016,2.947,x],[g+.081,3.122,x],[g+.019,3.122,x])}a.box(16768409,e,2.845,h*1.753,.124,.044,.079)}let d=e+.352;t(o,d,2.557,-1.09,.343,.146,.421),t(2377045,d,2.721,-1.09,.319,.196,.402);for(let h of kt)for(let f of kt)t(l,d+h*.156,2.72,-1.09+f*.197,.028,.21,.028);t(15523782,d,2.831,-1.09,.397,.052,.469);for(let h of kt)t(10003618,e+h*.076,1.715,-1.595,.024,2.61,.024);for(let h=0;h<20;h++)t(10003618,e,.51+h*.13,-1.595,.166,.012,.018);for(let[h,f]of[[.79,1.686],[-.33,2.185]]){t(3753290,e,3.266,h,.562,.092,.481),t(o,e,3.376,h-.098,.419,.149,.205),i(3753290,[e-.182,3.381,h+.118],[e+.182,3.381,h+.118],.084,.084,12);for(let p=-5;p<=5;p++){let u=e+p*.031;i(10003618,[u-.011,3.381,h+.118],[u+.011,3.381,h+.118],.088,.088,12)}for(let p=-2;p<=2;p++)t(c,e+p*.067,3.455,h-.098,.038,.014,.126);for(let p of kt)t(c,e+p*.203,3.379,h+.118,.046,.19,.183);A_(n,e,h,f)}}function ul({box:n,rod:e,shade:t,lamps:i,strip:s},r,a,o){let l=.48*o+.114;t(r,a,l*.78,.615,.9),n(10395024,r,.285,a,l,.09,.748),n(3753290,r,.355,a,l-.048,.052,.595);for(let c=0;c<o;c++){let d=r+(c-(o-1)/2)*.48;n(5795954,d,.68,a,.465,.61,.55),n(11647668,d,.995,a,.484,.046,.582);for(let h of kt)n(10990507,d+h*.11,.674,a+.283,.207,.558,.022),n(3753290,d+h*.027,.655,a+.305,.014,.111,.02),n(8688526,d+h*.207,.625,a-.295,.031,.475,.054);for(let h=0;h<7;h++)n(3754829,d-.11,.46+h*.034,a+.295,.158,.017,.009),n(9411993,d-.11,.47+h*.034,a+.305,.172,.016,.04,.27);n(3753290,d+.098,.812,a+.3,.162,.086,.019),i.box(9295267,d+.062,.814,a+.314,.024,.025,.012),n(14194738,d+.124,.814,a+.314,.046,.024,.012),e(6649715,[d,1.017,a],[d,1.041,a],.203,.198,20),e(1846063,[d,1.04,a],[d,1.043,a],.179,.179,20);for(let h=0;h<6;h++){let f=h*Math.PI/3;n(5860203,d+.103*Math.sin(f),1.05,a+.103*Math.cos(f),.062,.011,.131,0,f+.23)}e(10003618,[d,1.041,a],[d,1.069,a],.052,.037,10);for(let h=-4;h<=4;h++){let f=h*.039;n(9083030,d+f,1.076,a,.008,.009,2*Math.sqrt(.184**2-f*f))}for(let h of kt)n(3753290,d,1.073,a+h*.061,.358,.011,.013);s(12822358,d,.331,a+.333,.431,.025)}for(let c of kt){let d=r+c*(l/2-.048);e(14194738,[d,.327,a+.328],[d,.601,a+.328],.036,.033),e(3753290,[d,.491,a+.328],[d,.548,a+.328],.037)}}function ig({box:n,rod:e,shade:t,lamps:i},s,r){let c=(d,h,f)=>[s+Math.cos(d*Math.PI/8)*h,f,r+Math.sin(d*Math.PI/8)*h];t(s,r,1.367,1.24,.86,.24),e(9210494,[s,.23,r],[s,.31,r],.895,.875,28),e(5861489,[s,.31,r],[s,1.559,r],.095,.095,12);for(let d=0;d<16;d++){let h=c(d,.781,1.848);if(e(5861489,h,c(d+1,.781,1.848),.053,.053,5),e(10003618,h,c(d,.781,2.044),.014,.014,5),e(14194738,c(d,.781,2.044),c(d+1,.781,2.044),.015,.015,5),d%2)continue;let f=c(d,.619,.307),p=c(d,.518,1.849);e(5861489,f,p,.058,.045,6),e(3753290,f,c(d,.619,.396),.097,.097,6),e(10003618,f,c(d+2,.518,1.849),.019,.019,5),e(5861489,p,c(d+2,.619,.307),.017,.017,5),e(5861489,p,h,.043,.043,6)}for(let[d,h,f,p,u]of[[1.405,.466,.119,.661,12174784],[1.871,.836,.661,.661,12174784],[2.707,.036,.704,.704,4356219],[2.743,.206,.704,.094,7704716],[2.949,.069,.094,.094,5861489],[3.018,.029,.142,.123,10003618],[2.293,.161,.664,.664,4356219],[2.48,.036,.664,.664,4356219]])e(u,[s,d,r],[s,d+h,r],f,p,32);for(let d=0;d<16;d++)e(10003618,c(d,.683,2.75),c(d,.111,2.951),.014,.014,5);for(let d of kt)n(5861489,s+d*.083,1.175,r+.839,.018,1.757,.024);for(let d=0;d<14;d++)n(10003618,s,.367+d*.123,r+.843,.183,.016,.017);i.box(16741170,s,3.084,r,.051,.077,.051)}function Ls({box:n,rod:e,shade:t,lamps:i,glow:s},r,a,o=1){let l=a+o*.38;t(r,a,.181,.177,.74),e(8947320,[r,.235,a],[r,.393,a],.087,.073),e(6781307,[r,.39,a],[r,1.892,a],.031,.02),e(10003618,[r,1.845,a],[r,1.994,l],.018),n(3753290,r,1.994,l,.226,.059,.285,-o*.168),i.box(16768920,r,1.961,l,.189,.023,.244,-o*.168),s(r,l+o*.243,.818,.742,.26,.247)}function sg({face:n,box:e,rod:t,lamps:i,shade:s}){let p=[-1,1],u=[[-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],[-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],[.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],[1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],[2.035,.014,-.285,.218]],x=[[.48,.48,1,6959145],[.54,.72,.85,8467498],[.66,.89,.63,9911857],[.805,.967,.42,11553846],[.884,.989,.31,2503479],[.934,1,.25,5399145],[1.095,1,.12,6386041],[1.242,1,0,2503479],[1.286,1.015,0,10069410]],g=u.map(([A,L,S,k])=>x.map(([P,D,F])=>[A+S*F,P+k*(1-F),L*D])),m=([A,L,S])=>[A,L,-S],v=(A,L,S)=>A.map((k,P)=>k+(L[P]-k)*S);for(let A of p){let L=A===1?g:g.map(P=>P.map(m)),S=(P,D,F,B,U)=>A===1?n(P,D,F,B,U):n(P,F,D,U,B);for(let P=1;P<L.length;P++){let D=L[P-1],F=L[P];for(let H=1;H<x.length;H++){let ve=function(X,oe,Ee,j,Z,W=.002){function de(he,Re){let be=v(v(D[H-1],F[H-1],he),v(D[H],F[H],he),Re);return be[2]+=A*W,be}S(X,de(oe,Ee),de(oe+j,Ee),de(oe+j,Ee+Z),de(oe,Ee+Z))},Y=x[H-1][3];if(S(Y+P%3*131586,D[H-1],F[H-1],F[H],D[H]),!(H<3||H===5||H===8)&&(ve(4341048,0,0,.018,1),ve(H<5?7484201:4412508,0,0,1,.045),(P+3*H+A)%7===0&&P<11&&(ve(4538172,.13,.1,.72,.78,.005),ve(H<5?12279876:9016466,.15,.14,.68,.7,.008),ve(10858412,.15,.81,.68,.035,.01)),H===7&&P<12)){let X=.13+P*7%11*.058;ve(8671549,X,.35,.04,.65,.005),ve(9921611,X+.05,.71,.028,.29,.005),ve(2503479,.29,.67,.31,.18,.009)}}let B=D.at(-1),U=F.at(-1);t(2503479,B,U,.022,.022,6),(P%2||P>8)&&t(10858412,B,[B[0],B[1]+.139,B[2]],.009,.009,5);for(let H of[.075,.14])t(H>.1?14211530:10858412,[B[0],B[1]+H,B[2]],[U[0],U[1]+H,U[2]],.007,.007,5);A===1&&(n(6911607,m(B),B,U,m(U)),n(2503479,D[0],m(D[0]),m(F[0]),F[0]))}let k=A===1?L.at(-1):L[0];for(let P=1;P<k.length;P++)n(x[P-1][3],k[P-1],m(k[P-1]),m(k[P]),k[P])}e(14211530,.32,1.475,0,1.22,.38,.802),e(5399145,.32,1.325,0,1.24,.078,.817),e(2503479,.39,1.665,0,1.24,.048,.974),e(14211530,.39,1.7,0,1.25,.041,.982);function y(A,L,S,k){return[[L,A,-S+.119],[L,A,S-.119],[L-.119,A,S],[k+.071,A,S],[k,A,S-.071],[k,A,-S+.071],[k+.071,A,-S],[L-.119,A,-S]]}let b=y(1.718,.884,.361,-.026),_=y(1.803,.884,.361,-.026),M=y(1.974,.956,.397,-.048),R=y(1.974,1.017,.449,-.094),I=y(2.014,1.017,.449,-.094),w=y(2.029,1.008,.44,-.085),E=[4,1,5,1,4,1,5,1];for(let A=0;A<8;A++){let L=(A+1)%8;for(let[k,P,D]of[[b,_,14211530],[M,R,2503479],[R,I,14211530],[I,w,10858412]])n(D,k[A],P[A],P[L],k[L]);n(7832705,[.45,2.029,0],w[L],w[A]),t(14211530,w[A],w[L],.011,.011,5);let S=(k,P)=>v(v(_[A],_[L],k),v(M[A],M[L],k),P);for(let k=0;k<E[A];k++){let P=(D,F)=>S((k+D)/E[A],F);if(n([2638672,3166300,2178377][(A+k)%3],P(0,0),P(0,1),P(1,1),P(1,0)),t(14211530,P(0,0),P(0,1),.011,.011,5),t(2503479,P(.083,0),P(.083,1),.005,.005,4),A===0){let D=(F,B)=>{let U=P(F,B);return U[0]+=.006,U};t(2503479,D(.3,.98),D(.62,.42),.005,.005,4),t(2503479,D(.43,.12),D(.78,.7),.006,.006,4)}}t(5399145,_[A],_[L],.012,.012,5),t(2503479,M[A],M[L],.014,.014,5)}e(5266521,.171,2.033,0,.425,.006,.176);for(let A=0;A<6;A++)e(9145726,.012+A*.048,2.038,0,.012,.005,.16);e(2503479,.654,2.046,0,.308,.036,.256),e(11646377,.654,2.07,0,.294,.021,.239);for(let A of p){e(5399145,.654+A*.112,2.087,.114,.047,.016,.033),e(10858412,.654+A*.038,2.095,-.065,.013,.032,.016);let L=A>0?.106:.236,S=A*.35;t(5399145,[L,2.029,S],[L,2.066,S],.034,.027),t(14211530,[L,2.066,S],[L-.025,2.323+A*.058,S],.009,.003,5),t(2503479,[L,2.04,S],[.364,2.04,A*.154],.007,.007,5),t(10858412,[.364,2.04,A*.154],[.364,2.235,0],.01,.01,5);let k=A>0?.58:.73;t(2503479,[k,2.027,A*.266],[k,2.09,A*.266],.052,.049,10),t(14211530,[k,2.086,A*.266],[k,2.11,A*.266],.073,.048,10);for(let P of[.1,.53,.886])t(10858412,[P,1.72,A*.479],[P,1.854,A*.479],.008,.008,5);t(10858412,[.1,1.854,A*.479],[.886,1.854,A*.479],.009,.009,5),e(5399145,.326,2.05,A*.302,.131,.04,.112);for(let P=-2;P<=2;P++)e(10858412,.326+P*.023,2.077,A*.302,.013,.016,.105);e(5399145,-.094,1.478,A*.407,.186,.292,.019),e(10858412,-.094,1.477,A*.42,.152,.26,.014),e(2111301,-.094,1.532,A*.43,.101,.089,.01),e(15181109,-.04,1.444,A*.438,.044,.012,.019),i.box(16763526,-.092,1.613,A*.438,.083,.025,.038);for(let P of[.21,.43,.65])t(10858412,[P,1.51,A*.4],[P,1.51,A*.42],.07,.07,10),t(2111301,[P,1.51,A*.418],[P,1.51,A*.43],.052,.052,10);e(15181109,-.414,1.599,A*.257,.21,.62,.205);for(let P=0;P<5;P++)e(5399145,-.414,1.695+P*.035,A*.363,.168,.017,.012);t(2503479,[-.414,1.903,A*.257],[-.443,2.042,A*.257],.079,.072,10);for(let P of[-1.64,-.83,.74,1.38]){let D=P>1?1.366:1.29,F=A*(P>1?.324:.462);e(5399145,P,D,F,.198,.032,.125);for(let B of[-.054,.054])t(2503479,[P+B,D,F],[P+B,D+.088,F],.031),t(5399145,[P+B,D+.083,F],[P+B,D+.101,F],.044)}}t(10858412,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);for(let A of p)t(10858412,[-.137,1.721,A*.081],[-.092,2.06,A*.081],.01,.01,5);for(let A=0;A<5;A++){let L=-.129+A*.009,S=1.78+A*.064;t(5399145,[L,S,-.081],[L,S,.081],.008,.008,5)}e(2503479,1.34,1.367,0,.38,.082,.367,0,0,.133);for(let A of p){let L=A*.103;t(5399145,[1.336,1.38,L],[1.336,1.444,L],.088,.088,10);for(let S=0;S<4;S++){let k=1.444+S*.018;t(9929829,[1.336,k,L],[1.336,k+.015,L],.071,.071,10)}t(15181109,[1.336,1.513,L],[1.336,1.531,L],.087,.087,12),t(5399145,[1.336,1.531,L],[1.336,1.549,L],.033)}e(2503479,-1.467,1.307,0,.625,.06,.686),e(10858412,-1.467,1.349,0,.596,.04,.647);for(let A=-3;A<=3;A++)e(5399145,-1.467+A*.073,1.375,0,.027,.022,.598);for(let A of p)e(5399145,-.891,1.373,A*.211,.27,.167,.048),t(15181109,[-.891,1.462,A*.144],[-.891,1.462,A*.185],.161,.161,16);t(2503479,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);for(let A=-4;A<=4;A++)t(7695189,[-.891,1.462,A*.03-.01],[-.891,1.462,A*.03+.01],.121,.121,12);t(10858412,[.364,2.029,0],[.364,2.318,0],.024,.016),t(5399145,[.364,2.029,0],[.364,2.087,0],.05,.039),t(14211530,[.364,2.318,-.178],[.364,2.318,.178],.023),i.box(16755781,.364,2.367,0,.044,.061,.044);for(let A of p){let L=A>0?-1.54:-1.18,S=A*.93,k=.65;s(L+.975,S,1.36,.272,.48),e(5399145,L+.975,.752,S,2.03,.048,.289),e(15181109,L+.975,.794,S+A*.144,2.03,.062,.017);for(let P=0;P<4;P++){let D=L+k*P;for(let B of p){let U=S+B*.132;e(2503479,D,.264,U,.099,.048,.093),t(10858412,[D,.265,U],[D,B===A?1.131:.804,U],.015,.015,6)}let F=S+A*.132;if(P<3)for(let B of[.298,.727])t(10858412,[D,B,F],[D+k,1.025-B,F],.01,.01,5)}for(let P of[.96,1.113])t(15181109,[L,P,S+A*.132],[L+1.95,P,S+A*.132],.013,.013,6);for(let P of[-.078,.078])t(10858412,[L-.24,.25,S+P],[L,.82,S+P],.013);for(let P=1;P<=5;P++)t(10858412,[L-.24+P*.04,.25+P*.095,S-.078],[L-.24+P*.04,.25+P*.095,S+.078],.011);e(12210478,L+.35,.862,S,.23,.17,.162),e(2503479,L+.35,.914,S,.234,.018,.168)}}var eh=2*Math.PI,fs=[-1,1],lr=6648140,Ri=4871737,R_=5793087,C_=3884333,I_=11774600,k_=11050096,Wn=3160896,$a=6648694,gl=10003618,ml=3753290,rg=12104609,Kd=9407357,P_=15198434,L_=14080726,D_=1054492,th=n=>new G(...n),nh=n=>(n=Math.min(1,Math.max(0,n)),n*n*(3-2*n));function Pp(n,e,t,[i,s,r]){let a=Math.cos(t),o=Math.sin(t);return[n+a*i+o*r,.24+s,e+a*r-o*i]}function Qd(n,e,t,i=[e-.32,e-.6,-e+.58,-e+.3]){let{box:s,shade:r}=n,a=-e;r(0,0,.39,e*1.5,.84);for(let o of i)or(n,o,.232,.1,.072);s(Wn,0,.15,0,.27,.085,e*1.95),s(t,0,.218,-.12,.462,.03,e*1.62),fl(n,e,.224,.35,.535,e-.34,.05,t),s(t,0,.226,e-.2,.44,.07,.36),s(Ri,0,.36,e-.5,.43,.25,.2);for(let o=-2;o<=2;o++)s(Wn,0,.488,e-.5+o*.032,.3,.008,.012);for(let o of fs)for(let l of[e-.46,a+.44])s(Ri,o*.212,.238,l,.058,.014,.52);return a}function Lp({box:n,rod:e},t){for(let i of t)for(let s of fs)e($a,[s*.252,.02,i],[s*.252,.215,i],.016),n(Wn,s*.252,.012,i,.078,.02,.078)}function N_(n,e){let t=n(),i=.069,s=1.08,r=.262,a=[-(.035+i),-(.043+3*i)];for(let o of a)for(let l of fs){let c=l*(i+.004);t.rod(R_,[c,.02-r,o],[c,s-r,o],i,i,12);for(let d of[.13,.52,.92])t.rod(C_,[c,d-r,o],[c,d-r+.03,o],i+.007,i+.007,12);t.rod(I_,[c,s-r,o],[c,s-r+.008,o],i*.86,i*.86,12)}return t.box(Ri,0,s*.42-r+.08,-.02,.29,s*.8,.026),t.box(Wn,0,.012-r,(a[0]+a[1])/2,.31,.022,.31),t.mesh("Launch canisters",e)}function O_(n,e){let t=n(),i=.46,s=.51,r=.38,a=Math.sin(r),o=Math.cos(r),l=[.31,.17],c=(d,h,f)=>[d,l[0]+h*o+f*a,l[1]-h*a+f*o];t.box(lr,0,.15,0,.44,.3,.42),t.box(Ri,0,.306,0,.38,.012,.36),t.box(Ri,...c(0,s/2,0),i,s,.05,-r);for(let d=0;d<5;d++)for(let h=0;h<5;h++)t.box((d+h)%2?9477244:8161386,...c((d-2)*.086,.045+h*.105,.028),.08,.098,.008,-r);t.box(9477244,...c(0,s+.03,.005),i*.82,.04,.03,-r);for(let d of fs)t.rod(Wn,[d*.15,.3,-.17],c(d*.15,s*.78,-.03),.011);return t.rod(Wn,[0,.32,.2],[0,.36,.37],.009),t.box(Ri,0,.365,.385,.07,.05,.05),t.mesh("Engagement radar",e)}function F_(n,e){let t=n();t.rod($a,[0,0,0],[0,.3,0],.03,.024),t.box(Wn,0,.31,0,.12,.05,.1),t.box(Ri,0,.5,.03,.92,.34,.022,-.17);for(let i=0;i<7;i++)t.box(9148280,0,.37+i*.043,.052-i*.0074,.9,.012,.012,-.17);for(let i of fs)t.box(Wn,i*.455,.5,.03,.014,.36,.04,-.17);return t.rod(Wn,[0,.33,-.02],[0,.6,-.06],.012),t.mesh("Acquisition radar",e)}function U_({box:n,shade:e,rand:t},i,s,r,a){let o=Math.hypot(r-i,a-s),l=Math.max(1,Math.round(o/.19));e((i+r)/2,(s+a)/2,Math.abs(r-i)/2+.2,Math.abs(a-s)/2+.2,.6);for(let c=0;c<l;c++){let d=(c+.5)/l,h=i+(r-i)*d,f=s+(a-s)*d,p=.19+.03*t();n(new tt(k_).multiplyScalar(.9+.18*t()),h,.24+p/2,f,.175,p,.175),n(gl,h,.24+p-.004,f,.182,.008,.182)}}var og=n=>Math.PI-jt.degToRad(n);function lg(){let n={},e=null,t=!0;return{step(i){let s=e==null?1/0:Math.abs(i-e);return e=i,t=s>3,t?0:s},forget(){e=null;for(let i of Object.keys(n))delete n[i]},toward(i,s,r){let a=n[i];return n[i]=a==null||t?s:a+jt.clamp(s-a,-r,r),n[i]},turn(i,s,r){let a=n[i];if(a==null||t)return n[i]=s;let o=Math.atan2(Math.sin(s-a),Math.cos(s-a));return n[i]=a+jt.clamp(o,-r,r)}}}function cg(n){let{box:e,rod:t,shade:i,strip:s,group:r,batch:a,finish:o,surface:l}=n,c=Math.PI,d=[[-1.6,.95],[1.6,.95],[-2.3,-1.25],[2.3,-1.25]],h=N_(a,o),f=[];for(let[D,F]of d){let B=Ga(n,D,F,c),U=Qd(B,.845,lr);for(let ve of fs)B.box(Ri,ve*.1,.262,-.05,.04,.06,1.02),B.box(Ri,ve*.2,.165,-.02,.06,.09,.42),B.box(Wn,ve*.17,.262,U+.13,.05,.085,.07);Lp(B,[U+.1,.12]);let H=h.clone();H.position.set(...Pp(D,F,c,[0,.262,U+.13])),H.rotation.order="YXZ",H.rotation.y=c,f.push(H),r.add(H);let Y=Math.sign(D)*.5;U_(n,D+Y,F-.8,D+Y,F+.95)}let p=Math.PI/2,u=0,x=-.75,g=Ga(n,u,x,p),m=Qd(g,.845,lr);g.box(lr,0,.362,.02,.44,.258,.62),g.box(Ri,0,.497,.02,.36,.012,.5);for(let D of fs)g.box(Wn,D*.222,.36,.02,.006,.19,.2);g.rod(Wn,[0,.232,m+.33],[0,.262,m+.33],.205,.205,16),Lp(g,[m+.08,.36]);let v=O_(a,o);v.position.set(...Pp(u,x,p,[0,.262,m+.33])),r.add(v);let y=-Math.PI/2,b=.1,_=1.1,M=Ga(n,b,_,y),R=Qd(M,.72,lr,[.4,-.2,-.42]);M.box(lr,0,.33,-.02,.44,.2,.5),M.rod(Wn,[0,.232,R+.24],[0,.3,R+.24],.12,.1,12),Lp(M,[R+.08,.2]);let I=F_(a,o);I.position.set(...Pp(b,_,y,[0,.3,R+.24])),r.add(I);let w=Ga(n,.45,-2.3,p),E=Qd(w,.72,lr,[.4,-.2,-.42]);w.box(lr,0,.4,-.2,.45,.34,.86),w.box(Ri,0,.576,-.2,.4,.012,.78),w.box(Wn,.228,.37,-.38,.006,.24,.14);for(let D of[-.16,.16])w.rod(gl,[D,.57,E+.12],[D,1.02,E+.12],.006,.003,5);i(-1.35,-2.3,.42,.3,.8),e(Ri,-1.35,.24+.2,-2.3,.62,.26,.36),e(Wn,-1.35,.24+.34,-2.3,.5,.02,.28),t($a,[-1.6,.24+.33,-2.3],[-1.6,.24+.47,-2.3],.022);for(let D of fs)t(2106664,[-1.35,.24+.07,-2.3+D*.2],[-1.35,.24+.07,-2.3+D*.16],.07,.07,10);let A=1909542;s(A,-.45,.24+.006,-2.3,1.5,.02,l.marking),s(A,.2,.24+.006,-1.5,.02,1.2,l.marking),s(A,0,.24+.006,-.2,4.4,.02,l.marking);for(let[D,F]of d)s(A,D,.24+.006,(F-.2)/2,.02,Math.abs(F+.2)+.02,l.marking);Ls(n,-3.05,-2.9,1),Ls(n,3.05,-2.9,1),n.pennant(2.78,1.93,1.12,.5);let L=150,S=D=>{let F=(D%L+L)%L/L;return(F<.55?0:F<.65?nh((F-.55)/.1):F<.85?1:F<.95?1-nh((F-.85)/.1):0)*Math.PI/2},k=[1,2,0,3],P=lg();return r.userData.animate=(D,F,B)=>{if(I.rotation.y=y+D*.63,!B){P.forget(),f[0].rotation.x=S(D),f[1].rotation.x=f[2].rotation.x=0,f[3].rotation.x=S(D+L/2),v.rotation.y=p+.2+.8*Math.sin(D*.21);return}let U=P.step(D),H=Math.max(0,Math.min(4,B.erected??4));k.forEach((ve,X)=>{f[ve].rotation.x=P.toward("pack"+ve,X<H?0:Math.PI/2,.16*U)});let Y=p+.2+.8*Math.sin(D*.21);v.rotation.y=P.turn("head",B.bearing==null?Y:og(B.bearing),.9*U)},new yn(th([-2.86,.24,-2.62]),th([2.86,1.42,2.12]))}function B_(n,e,t,i,s,r){let a=[];for(let l=0;l<=t;l++){let c=Math.PI/2*l/t,d=[];for(let h=0;h<i;h++){let f=eh*h/i;d.push([e*Math.cos(c)*Math.sin(f),e*Math.sin(c),e*Math.cos(c)*Math.cos(f)])}a.push(d)}let o=[0,e,0];for(let l=0;l<t;l++)for(let c=0;c<i;c++){let d=(c+1)%i,h=eh*(c+.5)/i,f=Math.min(h,eh-h);if(Math.PI/2*(l+.5)/t>r&&(f<s/2||l===t-1&&f>Math.PI-s))continue;let u=c%2?P_:L_;l===t-1?n.smoothFace(u,a[l][c],a[l][d],o):n.smoothFace(u,a[l][c],a[l][d],a[l+1][d],a[l+1][c])}}function ag({batch:n,finish:e,group:t,rod:i},[s,r,a],o,l){let d=eh*3/28;i(D_,[s,r-.01,a],[s,r+o*.8,a],o*.9,o*.42,16);let h=new _t;h.position.set(s,r,a);let f=n();B_(f,o,6,28,d,.2);for(let g of fs){f.box($a,g*o*.34,o*.3,0,o*.07,o*.6,o*.3);let m=d/2;f.box(gl,g*o*Math.sin(m),o*.62,o*.7,o*.035,o*.75,o*.035,-.72)}h.add(f.mesh("Dome",e));let p=n();p.rod(13883090,[0,0,-o*.3],[0,0,o*1.04],o*.21,o*.21,14),p.rod(9344658,[0,0,o*1.04],[0,0,o*1.07],o*.23,o*.23,14),p.rod(1451052,[0,0,o*1.07],[0,0,o*1.075],o*.18,o*.18,14),p.box($a,0,0,0,o*.62,o*.2,o*.2);let u=p.mesh("Beam director",e);h.add(u);let x=null;if(l){let g=n();g.rod(16767392,[0,0,o*1.08],[0,0,13],.007,.005,6),g.rod(11883036,[0,0,o*1.08],[0,0,13],.024,.016,8),x=g.mesh("Laser beam",new Hn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:ss,toneMapped:!1})),x.frustumCulled=!1,u.add(x)}return t.add(h),{mount:h,scope:u,light:x}}function dg(n){let{box:e,rod:t,shade:i,strip:s,lamps:r,glow:a,surface:o}=n,l=-.6,c=-.9,d=2.6,h=1.3,f=.62,p=.24+f,u=c+h/2;i(l,c,d*.6,h*.82,.82),e(rg,l,.24+f/2,c,d,f,h),e(Kd,l,p+.022,c,d+.05,.044,h+.05),e(7172458,l,p+.047,c,d-.12,.008,h-.12),e(ml,l,.24+.04,c,d+.02,.08,h+.02),e(9974085,l-d*.36,.24+.22,u+.012,.2,.4,.024),r.box(16764290,l-d*.36,.24+.47,u+.03,.16,.03,.04),a(l-d*.36,u+.14,.3,.36,.22);for(let _=0;_<5;_++){let M=l-d*.2+_*.31;e(ml,M,.24+.36,u+.008,.2,.17,.016),_%2?r.box(12687459,M,.24+.36,u+.018,.17,.14,.008):e(2377045,M,.24+.36,u+.018,.17,.14,.008)}for(let _=0;_<2;_++){let M=l-.95+_*.42;e(8227464,M,p+.11,c-.25,.3,.13,.26),t(1846063,[M,p+.175,c-.25],[M,p+.18,c-.25],.09,.09,12)}for(let _=0;_<7;_++)e(gl,l-d/2-.012,.24+.07+_*.085,c+.3,.02,.012,.13);for(let _ of fs)e(ml,l-d/2-.014,.24+f/2,c+.3+_*.07,.012,f,.012);let x=[l+.72,p+.24,c],g=.46;t(Kd,[x[0],p+.04,c],[x[0],x[1],c],g+.025,g+.025,28),t(7828843,[x[0],x[1]-.02,c],[x[0],x[1],c],g+.04,g+.04,28);let m=ag(n,x,g,!0),v=[1.95,.24+.52,.55];i(v[0],v[2],.5,.5,.8),e(rg,v[0],.24+.24,v[2],.5,.48,.5),e(Kd,v[0],.24+.5,v[2],.56,.04,.56);for(let _=0;_<5;_++)e(gl,v[0]+.26,.24+.06+_*.085,v[2],.012,.012,.12);t(Kd,[v[0],.24+.5,v[2]],[v[0],v[1],v[2]],.245,.245,20);let y=ag(n,v,.23,!1);ul(n,-.95,-2.5,3);for(let _ of[-1.4,-.5])t(8227464,[_,.24+.06,-2.2],[_,.24+.06,c-h/2],.03,.03,8),t(8227464,[_,.24+.06,c-h/2+.01],[_,.24+.3,c-h/2+.01],.03,.03,8);i(1.75,-2.4,.8,.36,.84),e(6122322,1.75,.24+.2,-2.4,1.1,.4,.42);for(let _=-6;_<=6;_++)e(5069381,1.75+_*.08,.24+.2,-2.188,.012,.36,.008);e(ml,1.75,.24+.41,-2.4,1.02,.02,.36),t($a,[2.1,.24+.4,-2.4],[2.1,.24+.6,-2.4],.03,.026),i(1.75,-1.6,.62,.24,.8),t(13225410,[1.3,.24+.2,-1.6],[2.2,.24+.2,-1.6],.13,.13,16);for(let _ of[1.45,2.05])e(ml,_,.24+.06,-1.6,.06,.12,.24);s(1909542,1.75,.24+.006,-2,.02,.5,o.marking),s(1909542,.95,.24+.006,-1.75,1.6,.02,o.marking);for(let _=0;_<9;_++)s(14004810,l-.96+_*.24,.24+.006,.15,.1,.5,o.marking);for(let _ of[-.12,.42])s(14004810,l,.24+.006,_,2.06,.03,o.marking);di(n,"van",-2.5,.75),Ls(n,2.75,-2.9,1),Ls(n,-2.9,-2.9,1),n.pennant(2.62,1.9,1.1,.5);let b=lg();return n.group.userData.animate=(_,M,R)=>{let I,w,E;if(R){let A=b.step(_),L=R.bearing!=null;I=b.turn("azimuth",L?og(R.bearing):.35,.7*A),w=b.toward("elevation",L?jt.degToRad(jt.clamp(R.elevation??60,12,88)):1.3,.5*A),E=b.toward("beam",R.firing?1:0,1.6*A)}else{b.forget(),I=.35+1.05*Math.sin(_*.045)+.25*Math.sin(_*.017),w=1+.3*Math.sin(_*.071+.6);let A=(_%200+200)%200;E=nh((A-20)/5)*(1-nh((A-110)/5))}for(let{mount:A,scope:L}of[m,y])A.rotation.y=I,L.rotation.x=-w;m.light.material.opacity=E*(R?.55+.45*M:.32+.68*M),m.light.visible=E>.01},new yn(th([-2.72,.24,-2.86]),th([2.72,1.58,1.2]))}var Ds=2*Math.PI,Vt=3753290,ih=2304814,ps=10003618,z_=14867390,pg=9858374,qa=14194738,ug=10044978,Dp=9974085,mg=15854038,Xt=[-1,1],Ci=n=>new G(...n),qt={slab:1,grass:2,road:3,lane:4,marking:5,concrete:6};function hg(){let n=new An({vertexColors:!0,side:sn,roughness:.74});return n.onBeforeCompile=e=>{let t=`varying vec3 shoreUV;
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
    `)},n}function Wa(){let n=[],e=[],t=[],i=[],s=new tt,r=new Map;function a(p,u,x,g,m){let v=n.length/3;s.set(p);for(let y of m?[u,x,g,m]:[u,x,g])n.push(...y),e.push(s.r,s.g,s.b);t.push(v,v+1,v+2),m&&t.push(v,v+2,v+3)}function o(p,...u){let x=n.length/3;a(p,...u),u.forEach((g,m)=>{r.has(g)||r.set(g,[]),r.get(g).push(x+m)})}function l(p,u,x){u.forEach((g,m)=>{let v=(m+1)%u.length;a(p,g,u[v],x[v],x[m])})}function c(p,u,x,g,m,v,y,b=0,_=0,M=0){let R=b||_||M?new si(b,_,M,"YXZ"):null;function I(A,L,S){let k=new G(A*m/2,L*v/2,S*y/2);return R&&k.applyEuler(R),[u+k.x,x+k.y,g+k.z]}let[w,E]=Xt.map(A=>[I(-1,A,-1),I(-1,A,1),I(1,A,1),I(1,A,-1)]);l(p,w,E),a(p,...w.reverse()),a(p,...E)}function d(p,u,x,g,m=g,v=8){let y=Ci(x).sub(Ci(u)).normalize(),b=Ci(Math.abs(y.y)>.9?[1,0,0]:[0,1,0]).cross(y).normalize(),_=y.clone().cross(b),M=[],R=[];for(let I=0;I<v;I++){let w=I*Ds/v,E=b.clone().multiplyScalar(Math.cos(w)).addScaledVector(_,Math.sin(w));M.push(Ci(u).addScaledVector(E,g).toArray()),R.push(Ci(x).addScaledVector(E,m).toArray())}l(p,M,R);for(let I=2;I<v;I++)a(p,M[0],M[I],M[I-1]),a(p,R[0],R[I-1],R[I])}function h(p,u){let x=new Mt;if(x.setAttribute("position",new ot(n,3)),x.setAttribute("color",new ot(e,3)),i.length){let b=new Uint8Array(n.length/3);for(let[_,M]of i)b.fill(M,_,_+4);x.setAttribute("shoreKind",new bn(b,1))}x.setIndex(t),x.computeVertexNormals();let g=x.attributes.normal,m=new G,v=new G;for(let b of r.values()){m.set(0,0,0);for(let _ of b)m.add(v.fromBufferAttribute(g,_));m.normalize();for(let _ of b)g.setXYZ(_,m.x,m.y,m.z)}let y=new ft(x,u);return y.name=p,y.castShadow=y.receiveShadow=!u.isMeshBasicMaterial,y}function f(p,u,x,g,m,v,y=0){y&&i.push([n.length/3,y]),a(p,[u-m/2,x,g-v/2],[u-m/2,x,g+v/2],[u+m/2,x,g+v/2],[u+m/2,x,g-v/2])}return{face:a,smoothFace:o,bridge:l,box:c,rod:d,mesh:h,strip:f}}function fg(n=!1){let e=[],t=[],i=[],s=n?[1,.61,.28]:[.008,.015,.021];function r(o,l,c,d,h=.5,f=.24+.004){let p=e.length/3;e.push(o,f,l),t.push(...s,h);for(let u=0;u<20;u++)e.push(o+c*Math.cos(Ds*u/20),f,l+d*Math.sin(Ds*u/20)),t.push(...s,0),i.push(p,p+1+(u+1)%20,p+1+u)}function a(){let o=new Mt;o.setAttribute("position",new ot(e,3)),o.setAttribute("color",new ot(t,4)),o.setIndex(i);let l=new ft(o,new Hn({vertexColors:!0,transparent:!0,depthWrite:!1,blending:n?ss:As}));return l.name=n?"Apron light":"Contact shadows",n&&(l.renderOrder=1),l}return{shade:r,mesh:a}}function rh({group:n,rod:e,shade:t},i,s,r,a){let o=.24+r;t(i,s,.143,.143),e(Vt,[i,.24,s],[i,.24+.085,s],.075,.042),e(ps,[i,.24+.07,s],[i,o,s],.019,.011),e(qa,[i,o,s],[i,o+.033,s],.022,.017);let l=Wa();for(let h=0;h<14;h++){let f=h/14,p=(h+1)/14;l.face(h===3||h===4?mg:Dp,[f,0,0],[p,0,0],[p,1,0],[f,1,0])}let c=l.mesh("Relief pennant",new An({side:sn,vertexColors:!0,roughness:1}));c.position.set(i,o-.024,s),c.scale.setScalar(a);let d=c.geometry;d.setAttribute("pattern",d.attributes.position.clone()),d.attributes.position.setUsage(sl),d.boundingSphere=new Mi(Ci([.5,-.25,.15]),.73),n.add(c)}function H_(n,e){let{position:t,pattern:i}=n.attributes;for(let s=0;s<t.count;s++){let r=i.getX(s),a=i.getY(s),o=r*9-e*4+.55*a;t.setXYZ(s,.91*r,-a*(.52-.21*r)-.08*r+.045*r*Math.cos(o),r*(.27+.12*Math.sin(o)+.06*Math.sin(o*1.8)))}t.needsUpdate=!0,n.computeVertexNormals()}function sh({box:n,shade:e},t,i){e(t,i,.42,.35,.69);for(let s of Xt)n(pg,t+s*.136,.24+.029,i,.056,.055,.37);for(let s=0;s<5;s++)n(12292457,t,.24+.064,i+(s-2)*.077,.461,.021,.067);for(let s of Xt)for(let r of Xt)for(let a=0;a<2;a++)n(a?mg:13089171,t+s*.109,.24+.132+a*.119,i+r*.087,.211,.115,.169);for(let s of Xt)n(Dp,t+s*.123,.24+.192,i,.035,.249,.352);n(qa,t,.24+.317,i,.105,.005,.062)}function V_(n){let{box:e,rod:t,face:i,shade:s,rand:r,strip:a}=n,o=[7880242,5465701,4413796,9327419,7764338,2969933,10525058];function l(d,h,f){s(d,h,1.12,.451,.8,.241);for(let p=0;p<f;p++){let u=.443+p*.409,x=o[Math.floor(r()*o.length)],g=new tt(x).multiplyScalar(.61);e(x,d,u,h,1.777,.397,.37);for(let m=-7;m<=7;m++){let v=d+m*.111;p===f-1&&a(g,v,u+.202,h,.023,.325);for(let y of Xt){let b=h+y*.188;i(g,[v,u-.177,b],[v+.025,u-.177,b],[v+.025,u+.177,b],[v,u+.177,b])}}for(let m of Xt){let v=d+m*.889;e(g,v,u,h,.013,.41,.391);for(let y of Xt)e(ps,v+m*.013,u,h+y*.054,.012,.343,.012);e(g,d,u+.194,h+m*.191,1.788,.021,.014)}e(12629659,d+.642,u+.082,h+.193,.157,.083,.007)}}function c(d,h,f,p){for(let u=0;u<f;u++)for(let x=0;x<p;x++)l(d+u*1.882,h-x*.457,1+Math.floor(r()*3))}for(let[d,h,f]of[[-13.8,-4.89,1.67],[6.18,17.64,3.46]]){let p=h-d,u=(d+h)/2;e(5593429,u,-.131,(f-4)/2,p,.714,f+4),a(8421238,u,.234,(f-4)/2,p,f+4,qt.concrete);for(let x of Xt){let g=u+x*(p/2-.109);e(10065803,g,.238,(f-4)/2,.218,.109,f+4);for(let m=f-.4;m>-4;m-=.868)e(ih,g+x*.126,.111,m,.099,.372,.171),e(Vt,g,.302,m,.172,.078,.159);a(11971205,g-x*.513,.239,(f-4)/2,.032,f+3.88,qt.marking)}for(let x=0;x<p-.2;x+=.68){let g=d+x+.305;e(10525580,g,.216,f,.671,.096,.225),e(ih,g,.097,f+.129,.17,.314,.096),x%2<.68&&t(Vt,[g,.26,f],[g,.398,f],.052,.091)}for(let x=0;x<4;x++){let g=d+1.04+x*1.881;a(10786162,g,.238,-1.46,.024,4.41,qt.marking),s(g,-3.64,.294,.28,.68,.241)}}c(-11.83,-.074,3,3),c(-11.83,-2.023,3,3),c(8.25,1.598,4,4),c(8.25,-1.931,4,3);for(let[d,h,f,p,u]of[[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],[11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]])tg(n,d,h,f,p,u);a(5264467,0,.233,-11.04,37,1.381,qt.concrete);for(let d=-17;d<=17;d++)a(13023634,d,.236,-11.04,.472,.024,qt.marking);for(let d=0;d<3;d++)for(let h=0;h<2;h++){let f=2.774+d*1.353,p=-7.115-h*1.499,u=h?3.276:2.799;s(f,p,1.12,.941,.79,.239),t(6974308,[f,.23,p],[f,.414,p],.658,.655,20),t(h?9672592:11710371,[f,.411,p],[f,u,p],.586,.586,24);for(let x=0;x<6;x++){let g=.468+(u-.517)*x/5;t(7436147,[f,g,p],[f,g+.034,p],.601,.601,24)}t(8554113,[f,u,p],[f,u+.231,p],.613,.126,24),t(Vt,[f,u+.227,p],[f,u+.349,p],.119,.106,12);for(let x of Xt)e(Vt,f+x*.085,u/2+.218,p+.593,.019,u-.145,.026);for(let x=.401;x<u;x+=.162)e(ps,f,x,p+.599,.195,.023,.028);if(d===1){e(Vt,f,u+.389,p,3.53,.082,.259);for(let x of Xt)e(11571287,f,u+.581,p+x*.124,3.54,.026,.022);for(let x=-4;x<=4;x++)for(let g of Xt)e(Vt,f+x*.411,u+.489,p+g*.124,.016,.209,.019)}}kp(n,-5.921,.467),kp(n,15.855,2.379),di(n,"handler",-6.592,-1.32,-.29),di(n,"truck",8.74,-.914,-Math.PI/2),di(n,"tanker",3.948,-5.143,Math.PI/2),Ls(n,-5.65,-3.698,-1),Ls(n,6.688,-3.735,-1)}function G_(n,e){let{box:t,rod:i,shade:s,face:r,strip:a,bridge:o,rand:l}=n;t(7566698,0,-.15,-12.5,40,.76,17),t(7368034,0,-.15,-.75,6.8,.77,6.5);let c=e==="wind";for(let p=0;p<8;p++)for(let u=0;u<8;u++){let x=.963+l()*.074,g=c?6845522:new tt(9473412).multiplyScalar(x);a(g,(p-3.5)*.85,.24,2.5-(u+.5)*.8125,.85,.8125,c?qt.grass:qt.slab)}for(let p of Xt){for(let u=0;u<12;u++){let x=2.23-u*.54;e==="yard"&&p===1&&Math.abs(x)<.83||(t(11643543,p*3.35,.24,x,.14,.075,.532),t(Vt,p*3.403,.069,x,.044,.29,.125))}a(5856862,p*2.945,.24+.003,-1.045,.61,5.9,qt.lane);for(let u=0;u<13;u++)a(13154184,p*2.95,.24+.007,1.48-u*.42,.021,.184,qt.marking)}for(let p=0;p<16;p++){let u=(p-7.5)*.425;if(t(12037526,u,.233,2.47,.418,.091,.142),t(p%2?Vt:qa,u,.282,2.506,.421,.012,.067),p%3!==0)continue;t(Vt,u,.12,2.557,.156,.31,.071),i(Vt,[u,.248,2.245],[u,.344,2.245],.049),i(qa,[u,.335,2.245],[u,.374,2.245],.077),s(u,2.245,.18,.16);for(let m of Xt)i(ps,[u+m*.068,.199,2.608],[u+m*.103,.265,2.537],.011,.011,5);let x=(m,v)=>Array.from({length:16},(y,b)=>[u+m*Math.cos(Ds*b/16),.123+m*Math.sin(Ds*b/16),v]),g=[x(.068,2.564),x(.117,2.564),x(.135,2.582),x(.135,2.636),x(.117,2.654),x(.068,2.654)];g.forEach((m,v)=>o(v===2?1580833:ih,m,g[(v+1)%g.length]))}a(8881529,0,.232,-4.85,35,1.51,qt.concrete),a(5593431,0,.235,-4.85,35,1.21,qt.road);for(let p of Xt)a(12433571,p*10.45,.238,-4.31,14.1,.025,qt.marking),a(5856862,p*2.945,.239,-4.12,.61,.26,qt.lane);for(let p=-17;p<=17;p++)a(z_,p,.238,-4.85,.39,.027,qt.marking);for(let p of Xt)Ls(n,p*2.827,-3.939,-1);if(e==="yard"){V_(n);return}di(n,"truck",e==="solar"?-2.65:3.38,-4.567,-Math.PI/2);for(let p=-3;p<=3;p++){let u=p*3.99,x=-7-l(),g=2.3+l(),m=x+.8,v=.65+l()*.45;if(c&&p===-1){ig(n,u,x),di(n,"tanker",u,-5.987,Math.PI/2);continue}a(9013117,u-g*.11,.234,(m-5.45)/2,g*.76,-5.45-m,qt.concrete);for(let y of Xt)a(12433571,u+y*1.46,.238,-5.39,.92,.025,qt.marking);pl(n,u,x,g,1.6,v,p%2?8877930:10657415,p%3?5596009:9326916)}let d=7231,h=()=>(d=Math.imul(d,1664525)+1013904223>>>0)/4294967296,f=[3164477,4216127,3558978,5267527,4414800];for(let p=0;p<150;p++){let u=l()*32-16,x=-9-l()*6,g=.45+l()*1.67,m=g*(h()*.15-.044),v=.22+h()*.12;i(5522994,[u,.19,x],[u,.45+g*.26,x],.023+g*.012,.02,4),s(u,x,g*v*1.4,g*v,.65,.233);let y=new tt(f[p%f.length]);for(let b=0;b<3;b++){let _=b*.239,M=g*v*(1-b*.216),R=[u+m*(_+.52),.39+g*(_+.52),x],I=[u+m*_,.39+g*(_+.065),x],w=Array.from({length:8},(A,L)=>{let S=Ds*(L/8+b*.19+p*.37),k=M*(L%2?.57:.87+h()*.31);return[I[0]+k*Math.cos(S),I[1]-g*h()*.15,x+k*Math.sin(S)]}),E=y.clone().multiplyScalar(.54);for(let A=0;A<8;A++){let L=w[A],S=w[(A+1)%8];r(y,S,L,R),r(E,L,S,I)}y.multiplyScalar(1.18)}}for(let p of Xt)for(let u=0;u<130;u++){let x=p*(3.44+l()*9),g=-4.01+l()*.43,m=.08+l()*.29,v=l()*Ds,y=l()-.5,b=m*(.53+l()*.37),_=[],M=[];for(let I=0;I<5;I++){let w=v+Ds*I/5,E=m*Math.cos(w),A=m*Math.sin(w);_.push([x+E*.7,-.08,g+A*.77]),M.push([x+E*.45+m*y*.3,b*.76+E*y*.36,g+A*.54])}let R=u%2?7959912:5988445;o(R,M,_);for(let I=0;I<5;I++)r(R,M[(I+1)%5],M[I],[x,b,g])}}function gg({box:n,rod:e,shade:t},i,s){t(i,s,.65,.46,.65);for(let r=0;r<6;r++)n(pg,i-.173,.305,s+(r-2.5)*.071,.422,.13,.062);n(12094291,i-.173,.462,s,.394,.205,.357);for(let r of Xt)n(Vt,i-.173+r*.13,.465,s,.021,.213,.37);for(let r=0;r<3;r++){let a=i+.142+r%2*.18,o=s+(r>1?.089:-.09);e(r===0?qa:ug,[a,.24,o],[a,.492,o],.083);for(let l of[.293,.43,.491])e(Vt,[a,l,o],[a,l+.01,o],.087);e(ps,[a+.048,.493,o],[a+.048,.505,o],.015)}}function $_({box:n,rod:e,shade:t,face:i}){n(5659996,.4,.251,0,5.96,.018,1.49),t(0,0,2.54,.74,.93,.265);for(let s of Xt){let r=s*1.465;n(6909545,.072,.251,r,5.46,.021,.327),n(Vt,.072,.27,r,5.46,.025,.112),n(11121070,.072,.292,r,5.46,.024,.051);for(let a=0;a<29;a++){let o=-2.51+a*.184;n(4672329,o,.268,r,.068,.019,.247),n(ps,o,.282,r+s*.084,.033,.019,.03)}for(let a of[-2.615,2.715])n(ug,a,.344,r,.092,.152,.158);for(let a=0;a<15;a++){let o=-2.355+a*.376;n(a%3?9211009:9803401,o,.336,s*1.212,.37,.19,.174),n(11645095,o,.445,s*1.212,.372,.038,.183),n(Vt,o,.332,s*1.118,.067,.087,.016);for(let l=0;l<2;l++){let c=o+l*.178-.136;i(15053892,[c,.466,s*1.13],[c+.071,.466,s*1.13],[c+.143,.466,s*1.29],[c+.072,.466,s*1.29])}}n(Vt,.425,.289,s*.457,5.816,.058,.111),n(ps,.425,.328,s*.457,5.816,.022,.055),n(7829876,3.936,.098,s*.405,1.32,.058,.796,0,0,-.207),n(Vt,3.965,.176,s*.457,1.316,.088,.099,0,0,-.207),n(ps,3.973,.225,s*.457,1.316,.022,.064,0,0,-.207);for(let a=0;a<7;a++)n(6710626,3.43+a*.178,.213-a*.037,s*.401,.053,.063,.798,0,0,-.207)}for(let s of[-1.46,-.889,-.318,.253,.824,1.395]){n(Vt,s,.381,0,.144,.082,1.405),n(11359279,s,.429,0,.167,.025,1.411),n(ih,s,.461,0,.195,.043,.479);for(let r of Xt)e(5727079,[s,.433,r*.633],[s,.69,r*(s>1?.392:.528)],.052,.036),n(qa,s,.673,r*(s>1?.39:.518),.168,.121,.053,r*.42)}}function W_(n){let{box:e,rod:t,shade:i}=n;Ip(n,-.581,-2.91,3.997,1.467,3),Ip(n,2.09,-2.91,1.103,1.046,1),di(n,"van",-2.949,-2.23),di(n,"forklift",2.935,-2.264,-.042),rh(n,2.48,1.955,1.154,.493),$_(n),ng(n,-2.04),sg(n);for(let[s,r]of[[-1.57,1.93],[1.942,-1.812]]){i(s,r,.803,.257,.66);for(let a of Xt)e(Vt,s+a*.412,.292,r,.09,.093,.291);for(let a=0;a<5;a++){let o=s+.028*(a%3);e([4675163,10179393,7831940][a%3],o,.359+a*.039,r,1.206,.033,.257)}}for(let s=0;s<3;s++)for(let r=0;r<4-s;r++){let a=.306+s*.094,o=1.743+s*.056+r*.112;t(r%2?6976887:8671297,[-.576,a,o],[.774,a,o],.054,.054,12);for(let l of[-.577,.775])t(1844261,[l-.001,a,o],[l+.001,a,o],.041,.041,12)}for(let s of[-.432,.633])for(let r of Xt)e(Vt,s,.318,1.911+r*.239,.044,.156,.028);return gg(n,1.557,1.934),new yn(Ci([-2.04,.24,-1.22]),Ci([2.11,2.62,1.22]))}function q_(n){let{box:e,rod:t,shade:i,rand:s}=n;eg(n,-5.53,-.66),pl(n,1.3,-2.991,1.884,1.116,.657,13090461,6714741,!0),pl(n,-1.17,-3.116,1.67,1.25,.54,12831162,4808805),di(n,"van",2.81,-.238),di(n,"forklift",-2.945,-2.015,0),ul(n,-.008,-3.024,1),rh(n,-2.508,1.927,1.176,.542),sh(n,-1.196,-2.155),sh(n,-.696,-2.155),gg(n,-2.024,-2.17);let r=Wa(),a=.41,o=Math.sin(a),l=Math.cos(a);for(let d=-1;d<=1;d++)for(let h of Xt){let f=h*1.23,p=d*1.31;i(f,p,1.669,.904,.68);for(let u of Xt){let x=f+u*.84;e(11512219,x,.302,p,.253,.124,.287),t(ps,[x,.35,p],[x,.712,p],.034),t(Vt,[x,.376,p],[x,.84,p-.337],.016),e(Vt,x,.702,p,.05,.056,1.03,a),e(Vt,f,.74-u*.315*o,p+u*.315*l,2.24,.061,.058,a)}for(let u=0;u<5;u++){let x=f+(u-2)*.449;e(10924721,x,.791,p,.44,.044,.985,a);let g=new tt(2115717).multiplyScalar(.81+s()*.41);r.box(g,x,.791+.027*l,p+.027*o,.419,.012,.964,a)}}let c=new An({vertexColors:!0,metalness:.26,roughness:.24});return c.onBeforeCompile=d=>{d.vertexShader=`varying vec2 cell;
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
    `)},n.group.add(r.mesh("Photovoltaic glass",c)),new yn(Ci([-2.36,.24,-1.79]),Ci([2.36,1.033,1.79]))}function X_(n){let{box:e,rod:t,shade:i,group:s,strip:r}=n;pl(n,1.2,-3.29,1.35,.969,.506,10395276,4412247,!0),di(n,"van",0,-.274),ul(n,-1.505,-3.024,3),rh(n,-1.452,1.639,1.014,.462),sh(n,.719,-2.427),sh(n,1.212,-2.427),r(9670269,0,.2435,-.747,.472,6.18,qt.concrete),r(9670269,0,.2445,-1.139,4.239,.457,qt.concrete);let a=14934222,o=Wa();for(let d=0;d<3;d++){let h=d*Ds/3,f;for(let[p,u,x,g]of[[.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],[.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]]){let m=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([v,y])=>{let b=x+u*v;return[b*Math.cos(h)-p*Math.sin(h),b*Math.sin(h)+p*Math.cos(h),g*(y-v*.69)+p*.026]});f&&o.bridge(p>1.14?12538944:a,f,m),f=m}}o.rod(a,[0,0,-.07],[0,0,.078],.117,.105,16),o.rod(a,[0,0,.078],[0,0,.17],.105,.032,16);let l=o.mesh("Rotor",new An({vertexColors:!0,side:sn,roughness:.42})),c=s.userData.rotors=[];for(let[d,h]of[[-1.93,-1.139],[1.93,-1.139],[0,1.06]]){i(d,h,.65,.62,.76),t(11644313,[d,.238,h],[d,.304,h],.373,.325,18),t(Vt,[d,.303,h],[d,.356,h],.15,.14,16),t(a,[d,.35,h],[d,2.522,h],.123,.063,20),t(Dp,[d,.35,h],[d,.52,h],.127,.122,20),e(Vt,d,.44,h+.122,.083,.18,.018);for(let u=0;u<3;u++)e(ps,d,.319+u*.019,h+.225-u*.028,.139,.019,.055);e(a,d,2.522,h-.043,.213,.187,.462),e(5406076,d,2.522+.03,h-.276,.183,.048,.008);for(let u=0;u<5;u++)e(Vt,d,2.522+.095,h-.211+u*.024,.137,.006,.012);let p=l.clone();p.position.set(d,2.522,h+.236),c.push(p),s.add(p)}return new yn(Ci([-3.19,.24,-1.43]),Ci([3.19,3.79,1.48]))}function xg(n){let e=new _t;e.name="Shore \xB7 "+n;let t=5649,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=Wa(),r=Wa(),a=fg(),o=fg(!0),l={...s,shade:a.shade,glow:o.shade,lamps:r,group:e,rand:i,batch:Wa,finish:hg(),surface:qt};l.pennant=(h,f,p,u)=>rh(l,h,f,p,u),G_(l,n);let c={wind:X_,solar:q_,sam:cg,laser:dg}[n]??W_;e.userData.photoBounds=c(l);let d=r.mesh("Workshop lights",new Hn({vertexColors:!0,toneMapped:!1}));return e.add(s.mesh("Waterfront",hg()),a.mesh(),d,o.mesh()),Np(e,0,0),e}function Np(n,e,t=0,i=null){H_(n.getObjectByName("Relief pennant").geometry,e),n.userData.rotors?.forEach((r,a)=>{r.rotation.z=.54+a*1.12-e*(.43+a*.019)}),n.userData.animate?.(e,t,i),n.getObjectByName("Workshop lights").material.color.setScalar(.29+t*.93);let s=n.getObjectByName("Apron light");s.visible=t>0,s.material.opacity=t}var Y_={sam:{kind:"HQ-9B surface-to-air missile battery",look:[["Launchers","Four 8x8 transporter-erector-launchers, each raising four canisters at the rear. Count the erected ones: two of four is this battery at its standing readiness, three a battery alerted by an earlier ISR flight over its sector, all four one alerted twice."],["Engagement radar","One HT-233 phased-array radar on its own truck, at the centre of the site: a flat face leaning back. It scans its sector until an aircraft enters the envelope, then turns to hold on it."],["Acquisition radar","A wide antenna turning continuously on a mast. It is what detects an aircraft before the battery engages."],["Layout","Launchers spread round the radar behind blast walls, tied to a command post and generator by cable."]]},laser:{kind:"Laser dazzling site",look:[["Beam director","A slit dome on the operations building. The slit opens toward the satellite it is tracking; with none above its horizon mask the dome parks pointing high."],["Tracking dome","A second, smaller dome: the optical tracker that holds the beam on a passing satellite."],["Cooling plant","Chillers and tanks beside the building. A laser of this power needs them; a ground station does not."],["The beam","On only while the site is dazzling a satellite on a pass. Optical satellites image by day, so that is when it fires. The rest of the time the site could pass for an observatory."]]}};function xl(n){return n.kind==="asat_laser"?"laser":n.kind==="sam"&&/HQ-9/.test(n.name||"")?"sam":null}function Op(n){return[...n.threats,...n.asat].filter(xl).map(e=>({site:e,scene:xl(e)}))}function j_(n){return n?n.kind==="laser"?{bearing:n.tracking?.bearing??null,elevation:n.tracking?.elevation??null,firing:!!n.firing}:n.kind==="sam"?{erected:n.erected,bearing:n.tracking?.bearing??null}:null:null}function vg(n,{world:e,clock:t,initial:i,state:s=null}){let r=Op(e),a=Z=>String(Z??"").replace(/[&<>"']/g,W=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[W]);n.classList.add("wf-sites");let o=document.createElement("div");o.className="sites-scene",o.innerHTML='<div class="sites-caption"><small></small><h3></h3><p></p><p class="sites-state" role="status"></p></div><div class="sites-controls"><span>Drag to turn \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let l=document.createElement("div");l.className="sites-notes";let c=document.createElement("nav");c.setAttribute("aria-label","OPFOR sites"),n.append(o,l,c);let d;try{d=new cs({antialias:!0})}catch{}d||(o.querySelector(".sites-controls span").textContent="The 3D view needs WebGL.");let h=new Si,f=new Yt(30,1,.05,200),p=new Cs(13624565,7170652,1),u=new Ei(16772304,3);u.castShadow=!0,u.shadow.mapSize.set(2048,2048),u.shadow.bias=-15e-5,u.shadow.normalBias=.004,Object.assign(u.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.5,far:40}),u.shadow.camera.updateProjectionMatrix();let x=new ft(new oi(400,400),new An({color:2908026,roughness:.55,metalness:.1}));x.rotation.x=-Math.PI/2,x.position.y=-.02,x.receiveShadow=!0,h.add(p,u,u.target,x),h.fog=new ko(10470360,30,120),d&&(d.shadowMap.enabled=!0,d.shadowMap.type=Ks,d.toneMapping=zi,d.outputColorSpace=Ht,d.domElement.setAttribute("aria-label","Three-dimensional view of the site. Drag to turn, scroll to zoom."),d.domElement.tabIndex=0,o.prepend(d.domElement));let g=new Map,m=new G,v=new tt(10470360),y=new tt(462102),b=new tt,_=new tt(10470360);h.background=_;let M=performance.now(),R=matchMedia("(prefers-reduced-motion: reduce)"),I=null,w=null,E=.7,A=.42,L=1,S=9,k=0,P=-1/0,D=null,F=!1,B=null,U=-1/0,H=o.querySelector(".sites-state");function Y(Z){if(F||(k=requestAnimationFrame(Y),!d||!w||document.hidden||Z-P<1e3/30))return;P=Z;let W=Gd(I.site.lat,I.site.lon,Date.parse(e.epoch)+t.t*1e3),de=W.y,he=jt.smoothstep(de,-.09,.12),Re=1-jt.smoothstep(de,.02,.4),be=R.matches?0:(Z-M)/1e3;if(s&&(performance.now()-U>250||Z?.site!==I.site.id||Z.t!==t.t)){U=performance.now();try{Z={site:I.site.id,t:t.t,is:s(I.site,t.t)}}catch{Z={site:I.site.id,t:t.t,is:null}}let ge=Z.is?.text||"";H.textContent!==ge&&(H.textContent=ge),H.classList.toggle("alert",!!Z.is?.alert)}Np(w,t.t+be,1-he,s?j_(Z?.is):null),u.position.set(W.x,Math.max(.12,W.y),W.z).normalize().multiplyScalar(18).add(m),u.target.position.copy(m),u.color.setHex(16772304).lerp(b.setHex(16750421),.8*Re),u.intensity=.12+3.1*he,p.intensity=.22+1.25*he,_.copy(y).lerp(v,he),h.fog.color.copy(_),x.material.color.setHex(728106).lerp(b.setHex(2908026),he),d.toneMappingExposure=1+.35*(1-he);let Ae=S/L;f.position.set(m.x+Math.sin(E)*Math.cos(A)*Ae,m.y+Math.sin(A)*Ae,m.z+Math.cos(E)*Math.cos(A)*Ae),f.lookAt(m),d.render(h,f);let K=o.querySelector(".sites-caption p:not(.sites-state)"),xe=`${Se(t.t)} \xB7 ${he>.6?"daylight":he>.05?"twilight":"night"}`;K.textContent!==xe&&(K.textContent=xe)}function ve(){let Z=o.clientWidth,W=o.clientHeight;!d||!Z||!W||(d.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),d.setSize(Z,W,!1),f.aspect=Z/W,f.updateProjectionMatrix())}function X(){E=.7,A=.42,L=1}function oe(Z){I=Z,w&&(w.visible=!1),w=g.get(Z.scene),w||(w=xg(Z.scene),w.traverse(he=>{he.isMesh&&(he.castShadow=!he.material.transparent,he.receiveShadow=!0)}),g.set(Z.scene,w),h.add(w)),w.visible=!0;let W=w.userData.photoBounds;W.getCenter(m),m.y=(W.min.y+W.max.y)*.35,S=W.getSize(new G).length()*1.55,X();let de=Y_[Z.scene];o.querySelector("small").textContent=de.kind.toUpperCase(),o.querySelector("h3").textContent=Z.site.name,l.innerHTML=`<p>${a(Z.site.text||(Z.site.range_km?`Engagement reach ${Z.site.range_km} km. An aircraft inside it is at risk; the risk is shown before you task.`:""))}</p>
      <dl>${de.look.map(([he,Re])=>`<div><dt>${a(he)}</dt><dd>${a(Re)}</dd></div>`).join("")}</dl>
      <p class="sites-rule">${s?"The scene shows the site at the watch time: what it does there is what the watch is doing to your collectors. ":""}The models follow published dimensions; their placement at this site is notional.</p>`,U=-1/0;for(let he of c.children)he.setAttribute("aria-pressed",String(he.dataset.id===Z.site.id))}for(let Z of r){let W=document.createElement("button");W.type="button",W.dataset.id=Z.site.id,W.innerHTML=`<span>${a(Z.site.short||Z.site.name.split(",")[0])}</span><small>${a((Z.site.name.split(",")[1]||Z.site.name).split("(")[0].trim())}</small>`,W.onclick=()=>oe(Z),c.append(W)}o.querySelector("button").onclick=X;let Ee=d?.domElement;if(Ee){Ee.addEventListener("pointerdown",Z=>{D={x:Z.clientX,y:Z.clientY,yaw:E,tilt:A},Ee.setPointerCapture(Z.pointerId)}),Ee.addEventListener("pointermove",Z=>{D&&(E=D.yaw-(Z.clientX-D.x)*.008,A=jt.clamp(D.tilt+(Z.clientY-D.y)*.006,.08,1.45))});for(let Z of["pointerup","pointercancel","lostpointercapture"])Ee.addEventListener(Z,()=>{D=null});Ee.addEventListener("wheel",Z=>{Z.preventDefault(),L=jt.clamp(L*Math.exp(-Z.deltaY*.0015),.6,4.5)},{passive:!1}),Ee.addEventListener("keydown",Z=>{let W={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[Z.key];W&&(Z.preventDefault(),Z.stopPropagation(),E+=W[0],A=jt.clamp(A+W[1],.08,1.45)),(Z.key==="+"||Z.key==="=")&&(L=Math.min(4.5,L*1.2)),Z.key==="-"&&(L=Math.max(.6,L/1.2))})}let j=new ResizeObserver(ve);return j.observe(o),r.length&&oe(r.find(Z=>Z.site.id===i)||r[0]),ve(),k=requestAnimationFrame(Y),function(){if(F)return;F=!0,cancelAnimationFrame(k),j.disconnect();let W=new Set,de=new Set;h.traverse(he=>{he.geometry&&W.add(he.geometry);for(let Re of[].concat(he.material||[]))de.add(Re)});for(let he of W)he.dispose();for(let he of de)he.map?.dispose(),he.dispose();u.shadow.map?.dispose(),d?.dispose(),d?.forceContextLoss(),d?.domElement.remove()}}var Z_=0,J_=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),vl=()=>globalThis.crypto?.randomUUID?.()??J_+"-"+ ++Z_;var bg=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],ah=n=>Math.max(0,Math.min(n,1));function xn(n){let e=ah(n);return e*e*(3-2*e)}function K_(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,xn(a/.079)*(1-xn((a-.104)/.129)))}let s=(r,a)=>xn((t-r)/.082)-xn((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function yg(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,l=a.data;function c(h,f,p,u=1,x=1){let g=Math.max(0,Math.min(i-1.001,f-e)),m=Math.max(0,Math.min(s-1.001,p-t)),v=Math.floor(g),y=Math.floor(m),b=(y*i+v)*4,_=g-v,M=m-y;for(let R=0;R<3;R++){let I=b+R,w=I+i*4;l[h+R]=o[h+R]*(1-x)+x*u*((1-M)*(o[I]*(1-_)+o[I+4]*_)+M*(o[w]*(1-_)+o[w+4]*_))}}let d=!1;return h=>{if(!h){d&&n.putImageData(r,e,t),d=!1;return}l.set(o),h(e,t,i,s,l,c),n.putImageData(a,e,t),d=!0}}function Q_(n,[e,t,i,s,r]){let a=yg(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:l})=>a((o||l)&&((c,d,h,f,p,u)=>{for(let x=e-i;x<=e+i;x++){let g=(x-e)/i,m=1-g*g,v=t+g*r+Math.abs(g)*s*.42,y=v-m*s,b=v+m*s,_=y+m*s*(Math.sin((o-.5)*Math.PI)+1);for(let M=Math.floor(y-s*.63);M<=b;M++){let R=((M-d)*h+x-c)*4;if(o&&M<=_){let I=_-M,w=Math.exp(-((I/(s*.17))**2)),E=Math.sin(Math.PI*ah(I/(2.36*s))),A=xn((M-y+s*.63)/(s*.63))*xn(m*4)*xn(o*4),L=t+1.62*s+I*.44;u(R,x,L,(.56+.32*E-.38*w)*(1-.24*g*g),A)}else if(l&&M>y){let I=xn((1.28-Math.hypot(x-e,M-t)/s)*2.7);u(R,x-l*s*.115*I,M+.36*I*Math.abs(l))}}}}))}function eM(n,[e,t,i]){let s=i[5],r=yg(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((l,c,d,h,f,p)=>{let u=a*.116,x=2.27*t;for(let g=l;g<l+d;g++){let m=(g-e)/t,v=Math.abs(m),y=ah((1+m)/2)*(i.length-1),b=Math.floor(y),_=i[b]+(y-b)*((i[b+1]??i[b])-i[b]),M=ah(1-(m/(.84+o*.14))**2),R=x*Math.sin(u)*M,I=_-R*.22,w=_+R*.78;for(let E=c;E<c+h;E++){let A=((E-c)*d+g-l)*4;if(E>I&&E<w){let B=(E-I)/t,U=Math.abs(Math.sin(m*14.5)),H=xn((.048+.027*o+.021*U-(E-s)/t)*58)*xn(B*42)*xn((.69-v)*4)*xn(R/(t*.13)),Y=M*(.76+.22*U)*(1-.23*m),ve=xn((E-I)/R-.47)*M;f[A]=26+Y*H*113+27*ve,f[A+1]=10+Y*H*105+11*ve,f[A+2]=12+Y*H*89+9*ve;continue}let L=(E-_)/t,S=xn(1-Math.abs(L)*1.7)*xn((1.25-v)*2.6),k=(g-e)*a*(.047-o*.096)*S,P=xn(L/.68)*xn((2-L)/.94)*xn((1.9-v)/1.25),D=x*Math.sin(u*.59)+t*L*(Math.cos(u)-1),F=E<=I?-.22*R*xn((L+.65)*2):R*.78*(1-xn(L/.68))+D*P;(k||F)&&p(A,g+k,E-F)}}}))}function wg(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,l,c,d,h=0,f=0,p;function u(g){r=requestAnimationFrame(u);let m=g-d;if(m<23)return;d=g;let v=p?.(g),y=v?.open>h?32:24;h=v?h+(v.open-h)*(1-Math.exp(-y*m/1e3)):0,f+=((v?.spread||0)-f)*(1-Math.exp(-17*m/1e3)),e.style.setProperty("--level",(v?.level||0).toFixed(2)),l?.(K_((g-c)/1e3,a),{open:h,spread:f})}function x(){if(cancelAnimationFrame(r),i.hidden=!0,l=null,h=f=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let g=a===2,m=i.width=g?1024:512,v=i.height=g?1536:1024;s.drawImage(o,g?0:a*m,0,m,v,0,0,m,v);try{let y=bg[a].eyes.map(_=>Q_(s,_)),b=eM(s,bg[a].mouth);l=(_,M)=>{for(let R of y)R(_);b(M)}}catch{return}i.hidden=!1,c=d=performance.now(),r=requestAnimationFrame(u)}return t.addEventListener("change",x),{show(g){a=g,o&&(o.onload=null),o=new Image,x();let m=g===2?"forecaster.png":"cast.png";o.onload=x,o.src=window.CA_EMBEDDED?.[m]||new URL("./assets/"+m,document.baseURI).href},listen(g){p=g},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",x),o&&(o.onload=null),i.remove(),l=o=p=null}}}function tM(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var cr=[],oh=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,_g=oh("M3 12h18m-7-7 7 7-7 7"),nM=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function Mg(n,{onLaunch:e,onSkip:t=e,world:i}){cr=i.briefing.speakers;let s=U=>String(U??"").replace(/[&<>"']/g,H=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[H]),r=document.activeElement,a=document.createElement("section");a.className="wf-cast",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Operation Coral Sentry mission briefing"),a.setAttribute("aria-describedby","wf-fiction-notice"),a.innerHTML=`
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
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${oh("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${oh("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${nM}</div>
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
          ${cr.map((U,H)=>`<button type="button" data-chapter="${H}" title="${s(U.name)} \xB7 ${s(U.role)}" style="--pos:${50*H}%">
            <i></i><span>${s(U.name)}<small>${s(U.role)}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${_g}</button>
        <button type="button" data-next><span></span>${_g}</button>
      </div>
    </div>`,n.append(a);let o=U=>a.querySelector(U),l=[...a.querySelectorAll("[data-chapter]")],c=o("[data-voice]"),d=wg(o(".cast-face"),o(".cast-wave")),h=window.speechSynthesis,f=0,p=!1,u=!1,x=!1,g;function m(){d.listen(null),g&&(g=null,h.cancel())}function v(U=!1){let H=U?"Voice unavailable":u?"Stop briefing":x?"Replay briefing":"Play briefing";c.disabled=U,c.title=H,c.setAttribute("aria-label",H),c.innerHTML=oh(u?"M6 6h12v12H6z":x?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+H,a.dataset.playing=String(u)}function y(U=!1){u=!1,m(),v(U)}function b(){u&&!p&&y()}function _(){document.hidden&&b()}function M(){p||!u||(f<cr.length-1?w(f+1):(x=!0,y()))}function R(){if(m(),!h||!window.SpeechSynthesisUtterance){y(!0);return}let U=f===0?o(".cast-disclosure span").textContent+" ":"",H=g=new window.SpeechSynthesisUtterance(U+cr[f].line);H.lang="en-US",H.rate=.97,H.pitch=[1,.86,1.08][f];let Y;H.onstart=()=>{g===H&&(Y=performance.now(),d.listen(ve=>tM((ve-Y)/1e3)))},H.onboundary=()=>{Y=performance.now()},H.onend=()=>{g===H&&(g=null,M())},H.onerror=()=>{g===H&&(g=null,y(!0))};try{h.speak(H)}catch{y(!0)}}function I(){m(),v(),u&&R()}function w(U){f=U,x=!1,d.show(U);let H=cr[U];a.style.setProperty("--pos",U*50+"%"),a.dataset.channel=U,o(".cast-live b").textContent="CH 0"+(U+1),o(".cast-role span").textContent=H.role,o(".cast-role b").textContent="0"+(U+1)+" / 0"+cr.length,o("h2").textContent=H.name,o("p").textContent="\u201C"+H.line+"\u201D",o(".cast-label").textContent=H.label,o(".cast-still strong").textContent=H.still,o(".cast-still span").textContent=H.note,o("[data-back]").disabled=!U,o("[data-next] span").textContent=U===cr.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",l.forEach((Y,ve)=>Y.setAttribute("aria-pressed",String(U===ve))),I()}function E(){p||(p=!0,window.removeEventListener("keydown",k,!0),document.removeEventListener("visibilitychange",_),m(),d.dispose(),a.remove(),r?.focus?.({preventScroll:!0}))}function A(U){p||(E(),U())}function L(){f<cr.length-1?w(f+1):A(e)}function S(){f&&w(f-1)}function k(U){if(U.altKey||U.ctrlKey||U.metaKey)return;if(U.key==="Tab"){let Y=[...a.querySelectorAll("button:enabled")],ve=Y.indexOf(document.activeElement);if(ve>=0&&ve!==(U.shiftKey?0:Y.length-1))return;U.preventDefault(),Y[U.shiftKey?Y.length-1:0].focus();return}let H=U.key==="Escape"?()=>A(t):U.key==="ArrowLeft"?S:U.key==="ArrowRight"||["Enter"," "].includes(U.key)&&!a.contains(U.target)?L:null;H&&(U.preventDefault(),U.stopPropagation(),U.repeat||H())}l.forEach((U,H)=>U.onclick=()=>w(H)),o("[data-next]").onclick=L,o("[data-back]").onclick=S,o("[data-skip]").onclick=()=>A(t),c.onclick=()=>{if(u){y();return}u=!0,x?w(0):I()},w(0),window.addEventListener("keydown",k,!0),document.addEventListener("visibilitychange",_);let P=a.getBoundingClientRect(),D=U=>{if(U.disabled||U.hidden||window.getComputedStyle(U).visibility!=="visible")return!1;let H=U.getBoundingClientRect();return H.width>0&&H.height>0&&H.top>=Math.max(0,P.top)&&H.bottom<=Math.min(window.innerHeight,P.bottom)&&H.left>=Math.max(0,P.left)&&H.right<=Math.min(window.innerWidth,P.right)},F=o("[data-next]"),B=[F,c,o("[data-skip]")].find(D);return B?B.focus({preventScroll:!0}):F.focus(),E}function Sg(){let n,e,t,i,s,r,a,o,l=-10,c=!1,d=!1;function h(v,y=0){let b=n.createGain();return b.gain.value=y,b.connect(v),b}function f(v,y,b,_=1){let M=n.createBufferSource(),R=n.createBiquadFilter();return M.buffer=t,M.playbackRate.value=_,R.type=v,R.frequency.value=y,R.Q.value=.65,M.connect(R).connect(b),{source:M,filter:R}}function p(v,y,b,_){let M=h(e),R=M;n.createStereoPanner&&(R=n.createStereoPanner(),R.pan.value=_,R.connect(M));let{source:I,filter:w}=f(v,y,R,b);return I.loop=!0,I.start(0,Math.random()*t.duration),(E,A,L)=>{w.frequency.setTargetAtTime(A,E,.45),M.gain.setTargetAtTime(L,E,.55)}}function u(){let v=globalThis.AudioContext||globalThis.webkitAudioContext;if(!v)throw new Error("Web Audio unavailable");n=new v,e=h(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let y=t.getChannelData(0);for(let b=0;b<y.length;b++)y[b]=Math.random()*2-1;i=p("lowpass",240,.831,-.22),s=p("bandpass",1200,1.013,.32),r=p("bandpass",470,.967,-.37),a=h(e);for(let[b,_]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let M=n.createOscillator();M.frequency.value=b,M.connect(h(a,_)),M.start()}}function x(v,y,b,_){let M=h(e);return M.gain.setValueAtTime(0,v),M.gain.linearRampToValueAtTime(y,v+b),M.gain.exponentialRampToValueAtTime(1e-4,v+_),M}function g(v){let y=n.currentTime;for(let[b,_,M]of[[1,.15,1.4],[2.002,.035,.68]]){let R=n.createOscillator();R.frequency.value=v*b,R.connect(x(y,_,.018,M)),R.start(y),R.stop(y+M)}}function m(){c=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=null}return{async enable(v){if(!(d||c===v)){if(!v){c=!1,await n.suspend();return}try{if(n||u(),await n.resume(),d)return;c=!0,o=void 0,g(330)}catch(y){throw m(),y}}},update(v,y,b,_){if(!c||n.state!=="running")return;let M=n.currentTime,R=M*.73+.43*Math.sin(M*.21),I=.5+.5*Math.sin(R),w=(.5+.5*Math.sin(R-.65))**3,E=.5+.28*Math.sin(M*.39)+.22*Math.sin(M*.93);if(i(M,b?260+270*I:200,b?.31+.25*I:.085),s(M,980+650*w,b?.023+.105*w:0),r(M,380+360*E,b?.075+.115*E:.018),a.gain.setTargetAtTime((b?.46:.88)+.09*Math.sin(M*.17),M,1.2),_&&o!=null&&v>o&&v-o<900&&M-l>1.2){let A=y.find(L=>L.t>o&&L.t<=v&&["collection_result","white_inject"].includes(L.kind));A&&(g(A.kind==="white_inject"?247:494),l=M)}o=v},airCue(v){if(!c||n.state!=="running")return;let y=n.currentTime,b=v==="cut",_=x(y,b?.57:.72,b?.013:.16,b?.71:.92),{source:M,filter:R}=f(b?"lowpass":"bandpass",b?210:230,_);if(R.frequency.exponentialRampToValueAtTime(b?38:1420,y+(b?.5:.19)),b||R.frequency.exponentialRampToValueAtTime(115,y+.78),M.start(y),M.stop(y+1),b){let I=n.createOscillator();I.frequency.setValueAtTime(100,y),I.frequency.exponentialRampToValueAtTime(33,y+.8),I.connect(x(y,.81,.008,1.4)),I.start(y),I.stop(y+1.5)}},shutter(){if(!c||n.state!=="running")return;let v=n.currentTime;for(let[y,b,_]of[[0,2800,.74],[.064,1250,.58]]){let M=v+y,{source:R}=f("bandpass",b,x(M,_,.002,.055));R.start(M,Math.random()*(t.duration-.1)),R.stop(M+.055)}},destroy(){d=!0,m()}}}function Eg(n,e){if(n.kind==="satellite"){let i=(e?.meta?.rules?.satellite_min_elevation?.[n.sensor]??25)*Math.PI/180,s=n.route?.[0]?.alt||550;return 6371.0088*(Math.acos(6371.0088/(6371.0088+s)*Math.cos(i))-i)}if(!n.profiles)return 0;let t=n.profiles[n.profileAt?.(0)||Object.keys(n.profiles)[0]];return Zd(t)}var iM=(n,e)=>!!n.groundAt?.(e),sM=()=>!1,rM=(n,e)=>new Set((n.assets||[]).filter(t=>t.lostAt!=null&&e>=t.lostAt).map(t=>t.id)),aM=`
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
}`,oM=`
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
}`;function Tg(n,e,t){let i=e.filter(c=>c.side==="blue"&&c.route?.length&&Eg(c)>0);if(!i.length)return()=>{};let s=new Lo(new Ui(.82,1.18,96,3),new nn({vertexShader:aM,fragmentShader:oM,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage(sl),n.add(s);let r=new G,a=new G,o=new G,l=new Et;return function(d,h,f,p){if(s.visible=h,!h)return;let u=p?rM(p,d):new Set;for(let x=0;x<i.length;x++){let g=f?.get(i[x].id)?.asset??i[x];if(iM(g,d)||sM(g,d)||u.has(g.id)){s.setMatrixAt(x,l.makeScale(0,0,0));continue}let{lat:m,lon:v}=ds(g.route,d);t(m,v,2,r);let y=g.profiles?g.profiles[g.profileAt?.(d)]||Object.values(g.profiles)[0]:null,b=r.length()*Math.sin((y?Zd(y):Eg(g,p))/6371.0088);t(0,v+90,0,a).setLength(b),o.crossVectors(r,a).setLength(b),l.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(x,l)}s.instanceMatrix.needsUpdate=!0}}var Ag={target:15848096,sam:16739157,patrol:16751189,laser:10354554,jammer:13081599,base:7724287,comms:9418697},lM={target:"\u25CE",sam:"\u25B2",patrol:"\u2708",laser:"\u2726",jammer:"\u224B",base:"\u2302",comms:"\u21C4"};function Rg(n,e,t,i){let s=new _t;s.name="Sites",n.add(s);let r=new Map;function a(c){let d=document.createElement(c.kind==="target"?"button":"div");d.className="wf-site "+c.kind,c.kind==="target"&&(d.type="button",d.onclick=()=>i?.(c.id)),d.style.cssText="position:absolute;left:0;top:0;display:none;pointer-events:"+(c.kind==="target"?"auto":"none"),d.innerHTML="<i></i><span><b></b><small></small></span>",d.firstChild.textContent=lM[c.kind]||"\u2022",e.appendChild(d);let h=null;if(c.ringKm>0){let f=Array.from({length:97},(p,u)=>{let x=Ha(c,u*3.75,c.ringKm);return t(x.lat,x.lon,3)});h=new ns(new Mt().setFromPoints(f),c.dashed?new Nr({color:Ag[c.kind],transparent:!0,opacity:.55,dashSize:.35,gapSize:.28,depthWrite:!1}):new ri({color:Ag[c.kind],transparent:!0,opacity:.6,depthWrite:!1})),c.dashed&&h.computeLineDistances(),h.frustumCulled=!1,s.add(h)}return{el:d,ring:h,anchor:t(c.lat,c.lon,2),key:o(c)}}let o=c=>[c.kind,c.lat,c.lon,c.ringKm||0,!!c.dashed].join();function l(c){c.el.remove(),c.ring&&(s.remove(c.ring),c.ring.geometry.dispose(),c.ring.material.dispose())}return function(d=[],{project:h,visibleFromCamera:f,width:p,height:u,hidden:x,occupied:g=[],labels:m=!0}){let v=new Map(d.map(_=>[_.id,_]));for(let[_,M]of r)(!v.has(_)||M.key!==o(v.get(_)))&&(l(M),r.delete(_));s.visible=!x;let y=[],b=(_,M,R)=>y.some(I=>_<I.x+I.w&&_+R>I.x&&Math.abs(M-I.y)<26);for(let _ of[...d].sort((M,R)=>(R.kind==="target")-(M.kind==="target")||!!R.alert-!!M.alert)){let M=r.get(_.id);M||r.set(_.id,M=a(_)),M.ring&&(M.ring.visible=_.rings!==!1,M.ring.material.opacity=_.faint?.22:_.dashed?.5:.62);let R=h(M.anchor),I=!x&&R.z>-1&&R.z<1&&R.x>0&&R.x<p&&R.y>0&&R.y<u&&f(M.anchor);if(M.el.style.display=I?"flex":"none",!I)continue;let[w,E]=[M.el.querySelector("b"),M.el.querySelector("small")];w.textContent!==_.label&&(w.textContent=_.label),E.textContent!==(_.sub||"")&&(E.textContent=_.sub||""),M.el.classList.toggle("alert",!!_.alert);let A=34+6.6*Math.max(_.label.length,(_.sub||"").length*.9),L=_.kind!=="target"&&(!m||b(R.x-12,R.y,A));M.el.classList.toggle("bare",L),y.push({x:R.x-12,y:R.y,w:L?24:A}),M.el.style.transform=`translate(${Math.round(R.x)}px,${Math.round(R.y)}px)`,_.kind==="target"&&g.push({left:R.x-8,right:R.x+150,cy:R.y})}}}var dh=n=>Math.max(0,Math.min(1,n));function lh(n,e,t){let i=Math.imul(n,374761393)+Math.imul(e,668265263)+Math.imul(t,2147483647)>>>0;return i=Math.imul(i^i>>>13,1274126177)>>>0,i=(i^i>>>16)>>>0,(i&16777215)/16777216}function Fp(n,e,t){let i=Math.floor(n),s=Math.floor(e),r=n-i,a=e-s;r=r*r*(3-2*r),a=a*a*(3-2*a);let o=lh(i,s,t),l=lh(i+1,s,t),c=lh(i,s+1,t),d=lh(i+1,s+1,t);return(o+(l-o)*r)*(1-a)+(c+(d-c)*r)*a}function ch(n,e,t,i=4){let s=0,r=1,a=0;for(let o=0;o<i;o++)s+=r*Fp(n*2**o,e*2**o,t+101*o),a+=r,r*=.5;return s/a}function cM(n,e){if(n.kind==="typhoon")return 1;let t=(e-n.t0)/(n.t1-n.t0);return t<=0||t>=1?0:Math.min(1,t/.3,(1-t)/.3)}function hh(n,e,t,i){let s=n.noise_seed,r=n.flow,a=i,o=(t-r.u*a)/3.2,l=(e-r.v*a)/3.2,c=(t-1.1*r.u*a)/1.3+40,d=(e-1.1*r.v*a)/1.3+40,h=Fp(o*.7+9,l*.7+9,s+7)-.5,f=.62*ch(o+h,l-h,s,4)+.38*ch(c,d,s+31,3),p=.05*Math.exp(-(((e-8)/6)**2))-.05*Math.exp(-(((e-22)/5)**2)),u=ch((t-r.u*a)/9+5,(e-r.v*a)/9+5,s+77,2),x=dh((f+p+.55*(u-.5)-(n.base??.37))*(n.gain??2.3))*.84,g=.55+.45*ch((t-r.u*a)/.9+3,(e-r.v*a)/.9,s+55,3),m=Math.cos(e*Math.PI/180);for(let v of n.systems||[]){let y=cM(v,a);if(y<=0)continue;let b=(t-(v.lon0+v.dlon*a))*111.2*m,_=(e-(v.lat0+v.dlat*a))*111.2,M;if(v.kind==="typhoon"){let R=Math.hypot(b,_)+1e-6,I=Math.atan2(_,b),w=v.r_km,E=Math.exp(-((R/(.42*w))**2)),A=1-Math.exp(-((R/26)**2)),L=.5+.5*Math.cos(2*(I+2.3*Math.log(R/45+1)-v.spin*a-v.phase));M=dh(1.05*E*A+.9*Math.exp(-((R/(1.7*w))**2))*L**1.3*(.5+.5*g))}else if(v.kind==="front"){let R=Math.cos(v.rot),I=Math.sin(v.rot),w=b*R+_*I,E=-b*I+_*R+(v.bend||0)*w*w/v.len_km,A=v.wid_km*(.7+.6*Fp(w/180+3,v.len_km,s+5));M=Math.exp(-((E/A)**2))*Math.exp(-((w/v.len_km)**4))*(.4+.6*g)}else M=Math.exp(-((Math.hypot(b,_)/v.r_km)**2))*(.35+.65*g);x=Math.max(x,dh(M*y*v.peak))}return x}var Cg=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function dr(n,e,t,i,s=.25){let r=0;for(let[a,o]of Cg){let l=dh((hh(n,e+o*s,t+a*s,i)-.12)/.68);r+=l*l*(3-2*l)}return r/Cg.length}function hr(n,e=90,t=.5){let i=Math.max(10,Math.min(90,e));return(1-Math.min(Math.max(n,0),.995))**(1+t*Math.tan((90-i)*Math.PI/180))}function fh(n,e,t,i){return hh(n,e,t,i)>=(n.severe??.86)}function bl(n,e){let t=[0,3,5.5].map(r=>e*6+r),i=n.weather,s=Object.values(n.sectors).sort((r,a)=>r.id<a.id?-1:1).map(r=>({sector:r.id,name:r.name,clear:t.map(a=>hr(dr(i,r.lat,r.lon,a),90,i.cloud_aspect)),severe:t.some(a=>fh(i,r.lat,r.lon,a))}));return{hours:t,rows:s,pattern:i.pattern_text,wind:String(i.flow.from_deg).padStart(3,"0")+"\xB0 at "+i.flow.knots+" kt ("+Math.round(i.flow.speed_kmh)+" km/h)"}}var Xa=[106,4,42,24],Bp=[-161,18,7,5],Ig=Xa[2],Up=Xa[3]+Bp[3],qr=72;function kg(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=Ig*qr,e.height=Up*qr;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],l){t.save(),t.setTransform(qr,0,0,-qr,-s*qr,(Up+r-l)*qr),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let c of n){t.moveTo(...c[0]);for(let d=1;d<c.length;d++)t.lineTo(...c[d]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(Xa,0),i(Bp,Xa[3]),new Vn(e)}var Pg=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${Bp.join(",")}) : vec4(${Xa.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${Xa[3]}.;
  vec2 st = xy / vec2(${Ig}., ${Up}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${qr}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function Lg(){let n=new Mt;return n.setAttribute("position",new ot([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var Dg=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,zp=`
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
`;var Ya=n=>n.name,Hp=(n,e)=>!!n.groundAt?.(e),dM=()=>!1,hM=(n,e,t)=>{let i=(n.assets||[]).find(s=>s.id===e);return i?.lostAt!=null&&t>=i.lostAt},Ng=()=>new Map,fM=(n,e)=>e,pM=()=>null,uM=()=>"",mM=()=>0,gM=()=>()=>{},xM=()=>()=>{},vM=()=>()=>null,bM=()=>null,hi=100,Bg=7,$p=hi/6371.0088,Xr=Math.PI/180,yM=new G(0,1,0),Og={blue:7724287,red:16742749,neutral:15321480},Ns=new G,hn=jt.clamp;function wM(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function rn(n,e,t=0,i=new G){let s=n*Xr,r=e*Xr,a=hi+t*$p;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function fr(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let h=t+i>>>1;n[h].t<=e?t=h:i=h}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=rn(s.lat,s.lon).normalize(),l=rn(r.lat,r.lon).normalize(),c=Math.acos(hn(o.dot(l),-1,1)),d=Math.sin(c);return Math.abs(d)>1e-6?o.multiplyScalar(Math.sin((1-a)*c)/d).addScaledVector(l,Math.sin(a*c)/d):o.lerp(l,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/Xr,lon:Math.atan2(-o.z,o.x)/Xr,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function ph(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),l=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),c=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return rn(l/Xr,180-a*15-c/4).normalize()}var Vp=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function _M(){let t=zg(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(l,c,d){let h=Math.floor(l),f=Math.floor(c),p=d-1,u=h&p,x=h+1&p,g=(f&p)*256,m=(f+1&p)*256;return l-=h,c-=f,l*=l*(3-2*l),c*=c*(3-2*c),(i[u+g]*(1-l)+i[x+g]*l)*(1-c)+(i[u+m]*(1-l)+i[x+m]*l)*c}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c,h=10*a(c/32,l/32,8)+3*a(c/8,l/8,32),f=10*a(l/32+3,c/32,8)+3*a(l/8+5,c/8,32),p=0;for(let u=8;u<=128;u*=2){let x=u/256,g=1-Math.abs(a((c+h)*x,(l+f)*x,u));p+=g*g*(4/u)}s[d]=p,r[d*4+2]=128+10*h,r[d*4+3]=255*p}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c;r[d*4]=128+560*(s[l*256+(c-1&255)]-s[l*256+(c+1&255)]),r[d*4+1]=128+560*(s[(l-1&255)*256+c]-s[(l+1&255)*256+c])}let o=new ts(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=wi,o.magFilter=tn,o.minFilter=rs,o.generateMipmaps=o.needsUpdate=!0,o}var MM=`
${Pg}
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
${zp}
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
}`,SM=`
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
}`,EM=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${zp}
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
}`;function zg(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function Fg(n,e,t){let i=new ts(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function Ug(n,e,t=.35,i=!1){let s=new Mt().setFromPoints(n),r=i?new Nr({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new ri({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new ns(s,r);return i&&a.computeLineDistances(),a}function Gp(n){return{lat:13,lon:125,range:hn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var Wp=n=>382/Math.min(1,n);function TM(n,e,t){return hn(n*e,Bg,Math.max(520,Wp(t)-hi,n))}function uh(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function AM(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],l=new Map,c=new Map;for(let{x:d,y:h,stand:f}of n)for(let[p,u]of f.entries()){let x=h+(p-(f.length-1)*.5)*r;for(let g of[0,1,-1,2,-2,3,-3,4,-4]){let m=hn(x+g*r,a,t-a);if(!uh(o,d-a,d+a,m,2)){o.push({left:d-a,right:d+a,cy:m}),l.set(u,m);break}}}if(s)for(let{x:d,stand:h,tag:f}of n){if(!f)continue;let p=h.map(v=>l.get(v)).filter(Number.isFinite),u=Math.min(...p)-r/2-13,x=Math.max(...p)+r/2+13,g=Math.min(e-8,32+Math.ceil(f.textContent.length*6.7)),m=[d,d-g,d-g/2].map(v=>hn(v,4,e-g-4));for(let v of[u,x,u-26,x+26,u-52,x+52]){if(v<11||v>t-11)continue;let y=m.find(b=>!uh(o,b,b+g,v));if(y!==void 0){o.push({left:y,right:y+g,cy:v}),c.set(f,{left:y,top:v-10});break}}}return{occupied:o,slots:l,tags:c}}function RM(n,e=!0){return e?1-jt.smoothstep(n,12,25):1}function CM(n,e,t,i=!1){let s=rn(e.lat,e.lon).normalize();n.zoom=hn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(hi+r);let a=rn(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function IM(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Fe),{width:l,height:c}=e.canvas,d=n.getPixelRatio(),h=Math.min(1,Math.floor(a*d)/l,Math.floor(o*d)/c),f=h>=.6,p=Math.floor(l*h),u=Math.floor(c*h);try{return f?n.setViewport(0,0,p/d,u/d):n.setDrawingBufferSize(l,c,1),n.render(t,i),f?e.drawImage(n.domElement,0,n.domElement.height-u,p,u,0,0,l,c):e.drawImage(n.domElement,0,0),e.canvas}finally{f?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,d),n.getContext().isContextLost()||n.render(s,r)}}function kM(n,e,t,i){let s=new Map;return function(a,o,l,c=l){let d=Array.isArray(a);if(!d&&!s.size)return!1;for(let[f,p]of s)(!d||!a.some(u=>u.id===f))&&(p.remove(),s.delete(f));if(!d)return!1;let h=[];for(let{id:f,name:p,lat:u,lon:x,suggested:g}of a){let m=s.get(f);m||(m=n.ownerDocument.createElement("button"),m.type="button",m.className="wf-map-stop"+(g?" suggested":""),m.style.position="absolute",m.style.pointerEvents="auto",m.onclick=()=>{!m.disabled&&s.get(f)===m&&i?.(f)},s.set(f,m),n.appendChild(m)),m.textContent!==p&&(m.textContent=p);let v=rn(u,x,1),{x:y,y:b,z:_}=e(v),M=_>-1&&_<1&&y>=0&&y<=o&&b>=0&&b<=l&&t(v);if(m.disabled=!M,m.style.visibility=M?"visible":"hidden",M){let R=o<140?y:hn(y,66,o-66),I=Math.min(l,c)-21,w=hn(b,21,I),E=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(L=>Math.round(w+L)).find(L=>L>=21&&L<=I&&!h.some(S=>Math.abs(R-S.x)<129&&Math.abs(L-S.y)<41));if(E==null){m.disabled=!0,m.style.visibility="hidden";continue}h.push({x:R,y:E}),m.style.left=Math.round(R)+"px",m.style.top=E+"px";let A=E-b;m.style.setProperty?.("--stop-distance",Math.hypot(y-R,A)+"px"),m.style.setProperty?.("--stop-angle",Math.atan2(-A,y-R)+"rad")}}return!0}}function PM(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function Hg(n,e,t={}){let i=PM(),s;try{s=new cs({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(V){let $=document.createElement("div");return $.className="world-fallback",$.setAttribute("role","status"),$.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",$.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild($),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(V)}),destroy(){$.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=Ht,s.toneMapping=zi,s.toneMappingExposure=1.22;let a=new Si,o=new Si,l=new Yt(43,16/9,.1,500),c=gM(o),d=xM(o),h,f=new _t;a.add(f);let p=vM(f),u=new Yt(43,1,.002,1800),x=document.createElement("div");x.className="world-labels",x.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(x);let g=!1,m=!1,v=0,y=null,b=null,_=performance.now(),M=60,R=Date.parse(e.epoch),I=Number.isFinite(R)?R:Date.UTC(2026,0,1),w={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},E=new Set,A=Fg(8,28,47),L=Fg(0,0,0);E.add(A),E.add(L);let S={dayMap:{value:A},nightMap:{value:L},cloudMap:{value:L},sunDir:{value:ph(I,0)},time:{value:0},transit:{value:!1}};S.pacificMap={value:A},S.pacificReady={value:0},S.reliefMap={value:_M()},E.add(S.reliefMap.value),S.coastMap={value:kg()||L},E.add(S.coastMap.value);let k=new jo,P=new URL("./assets/",document.baseURI);function D(V,$,ne,ae=!1){k.load(window.CA_EMBEDDED?.[V]||new URL(V,P).href,we=>{if(g){we.dispose();return}ae&&(we.colorSpace=Ht),$==="night"&&(we.format=tr),we.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),we.wrapS=$==="pacific"?yi:wi,$==="pacific"&&(S.pacificReady.value=1),E.add(we),ne.value=we,w[$]="ready",i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.(w.day==="ready"?"Select an aircraft to task it \xB7 Select a satellite or an airborne aircraft to open its sensor":"Loading Earth imagery")},void 0,()=>{if(!g){if(V==="earth-lights.jpg"){D("earth-lights-small.jpg",$,ne);return}w[$]="unavailable",t.onStatus?.($==="night"?"Night lights unavailable":`${$==="day"?"Earth":$} imagery unavailable \u2014 procedural fallback`)}})}D("earth-day.jpg","day",S.dayMap,!0),D("earth-pacific.jpg","pacific",S.pacificMap,!0);let F=wM(s.capabilities.maxTextureSize,navigator.deviceMemory);D(F,"night",S.nightMap),D("earth-clouds.png","clouds",S.cloudMap);let B=Lg(),U=new li(hi,192,128),H=new li(hi+.12,144,96),Y=[[100.3,.4],[101.3,.13]].map(([V,$])=>({geometry:new li(V,128,80),strength:$}));function ve(V,$,ne){$.tracking={value:ne},$.cloudShadow={value:1};let ae=new _t;ae.name=ne?"Blue Marble globe":"Earth photography",ae.renderOrder=-3;let we=ne?{vertexShader:Vp}:{vertexShader:Dg,defines:{CAMERA_EARTH:1}};$.centerU={value:.5};let Le=new ft(ne?U:B,new nn({...we,uniforms:$,fragmentShader:MM}));Le.frustumCulled=ne,ae.add(Le);let ze=new _t,st={value:1};ze.renderOrder=-3;for(let{geometry:Ke,strength:De}of Y)ze.add(new ft(Ke,new nn({uniforms:{sunDir:$.sunDir,strength:{value:ne?De*1.34:De},atmosphereFade:st},vertexShader:Vp,fragmentShader:SM,transparent:!0,side:kn,depthWrite:!1,blending:ss})));let et={centerU:$.centerU,cloudMap:$.cloudMap,reliefMap:$.reliefMap,sunDir:$.sunDir,time:$.time,opacity:{value:.76}},je=new ft(ne?H:B,new nn({...we,uniforms:et,fragmentShader:EM,transparent:!0,depthWrite:!1}));return je.frustumCulled=ne,ne||(je.renderOrder=1),ae.add(ze,je),V.add(ae),{group:ae,clouds:je,atmosphere:ze,atmosphereFade:st,opacity:et.opacity}}let{clouds:X,atmosphere:oe}=ve(o,S,!1),Ee={...S,time:{value:0},sunDir:{value:ph(I,0)},transit:{value:!1}},j=ve(a,Ee,!0);function Z(V,$=v,ne=1,ae=!1,we=null){if(g||m||!V||!Number.isFinite($))return null;let Le=V.route?.length?fr(V.route,$):V;if(!Number.isFinite(Le.lat)||!Number.isFinite(Le.lon))return null;h||(h=document.createElement("canvas"),h.width=1440,h.height=810);let ze=h.getContext("2d",{alpha:!1});return ze?(CM(l,Le,ne,ae),S.transit.value=ae,S.centerU.value=Le.lon/360+.5,X.visible=oe.visible=!ae,S.time.value=$,S.sunDir.value.copy(ph(I,$)),ae&&d(l,S.sunDir.value),c(l,ae?we:null,1.4),i.invalidate(),IM(s,ze,o,l,a,u)):null}let W=G0();E.add(W);let de={atlas:{value:W},sunDir:Ee.sunDir,spacing:{value:1}},he=new ft(U,new nn({uniforms:de,vertexShader:Vp,fragmentShader:$0,transparent:!0,blending:Fc,blendSrc:Uc,blendDst:Bc}));he.renderOrder=-2,a.add(he);let Re=new Ei(16773335,2.8);a.add(Re,new Zo(7575484,.7));let be=zg(e.seed||42),Ae=[],K=[];for(let V=0;V<3400;V++){let $=be()*2-1,ne=be()*Math.PI*2,ae=650+be()*300;Ae.push(Math.sqrt(1-$*$)*Math.cos(ne)*ae,$*ae,Math.sqrt(1-$*$)*Math.sin(ne)*ae);let we=.2+be()*.65;K.push(we*.75,we*.84,we)}let xe=new Mt;xe.setAttribute("position",new ot(Ae,3)),xe.setAttribute("color",new ot(K,3));let ge=new No(xe,new Ca({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(ge);let Ce=[],z=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[V,$,ne,ae]of z){let we=document.createElement("div");we.textContent=V,we.style.cssText=`position:absolute;left:0;top:0;color:${ae?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${ae?12:10}px system-ui;letter-spacing:${ae?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,x.appendChild(we),Ce.push({el:we,pos:rn($,ne,4),large:ae})}let Ve=!1,Oe=kM(x,vs,Us,t.onPickStop),te=[...e.assets||[],...e.satellites||[]].filter((V,$,ne)=>V.route?.length&&ne.findIndex(ae=>ae.id===V.id)===$),re=new _t;a.add(re);let N=Tg(re,te,rn),C=new Map,q=new Map,le=new _t;a.add(le);for(let V of te){let $=Og[V.side]||Og.neutral,ne=document.createElement("div");ne.textContent=V.side==="red"?fM(e,V.id):Ya(V),V.side==="blue"&&(ne.className="wf-source-tag",ne.setAttribute("aria-label",Ya(V)),ne.title=(V.roster?.type||Ya(V))+" \xB7 Open live camera"),ne.role="button",ne.tabIndex=0;let ae=()=>{!Ve&&ke(V)&&t.onSelect?.(V.id)};ne.onclick=ae,ne.onkeydown=De=>{(De.key==="Enter"||De.key===" ")&&(De.preventDefault(),De.stopPropagation(),ae())},ne.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new tt($).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,x.appendChild(ne);let we=document.createElement("span"),Le=V.side==="blue"&&["aircraft","drone"].includes(V.kind),ze=!!pM(V);if(Le||ze){if(Le&&V.home&&!q.has(V.home.id)){let De=document.createElement("span");De.className="wf-airfield",De.textContent=V.home.name.split(" (")[0],De.hidden=!0,x.appendChild(De),q.set(V.home.id,De)}we.className=ze?"wf-aircraft-pin red":"wf-aircraft-pin blue",we.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",we.innerHTML=ze?uM("100%"):ir(V,"100%"),we.firstElementChild.style.display="block"}else we.className="wf-position "+V.side;we.setAttribute("aria-hidden","true"),we.style.display="none",x.appendChild(we);let st=new Mt;st.setAttribute("position",new bn(new Float32Array(291),3));let et=new ns(st,new ri({color:$,opacity:.5,transparent:!0,depthWrite:!1}));et.frustumCulled=!1,le.add(et);let je=new Mt;je.setAttribute("position",new bn(new Float32Array(543),3));let Ke=new ns(je,new ri({color:$,opacity:.16,transparent:!0,depthWrite:!1}));Ke.frustumCulled=!1,Ke.visible=!1,le.add(Ke),C.set(V.id,{asset:V,label:ne,pin:we,aircraft:Le,fighter:ze,trail:et,orbit:Ke,p:new G,lastTrailTime:-1/0,screen:null})}let _e,fe=document.createElement("span");fe.className="wf-pair-tag",fe.textContent="OPFOR  \xD7 2",fe.hidden=!0,x.appendChild(fe);let Ge=new _t;a.add(Ge);let Ne=e.weather?.box?e.weather:null,Xe=()=>{};if(Ne){let[V,$]=Ne.box.lon,[ne,ae]=Ne.box.lat,we=138,Le=126,ze=document.createElement("canvas");ze.width=we,ze.height=Le;let st=ze.getContext("2d"),et=st.createImageData(we,Le),je=new Vn(ze);je.colorSpace=Ht,je.minFilter=je.magFilter=tn,E.add(je);let Ke=46,De=42,ut=[],mt=[],ln=[];for(let Nt=0;Nt<=De;Nt++)for(let Ct=0;Ct<=Ke;Ct++){let Me=rn(ae+(ne-ae)*Nt/De,V+($-V)*Ct/Ke,9);ut.push(Me.x,Me.y,Me.z),mt.push(Ct/Ke,1-Nt/De)}for(let Nt=0;Nt<De;Nt++)for(let Ct=0;Ct<Ke;Ct++){let Me=Nt*(Ke+1)+Ct,nt=Me+Ke+1;ln.push(Me,nt,Me+1,Me+1,nt,nt+1)}let jn=new Mt;jn.setAttribute("position",new ot(ut,3)),jn.setAttribute("uv",new ot(mt,2)),jn.setIndex(ln);let cn=new ft(jn,new Hn({map:je,transparent:!0,depthWrite:!1,opacity:.9}));cn.renderOrder=-1,Ge.add(cn);let Zi=[[ne,V],[ne,$],[ae,$],[ae,V],[ne,V]].flatMap(([Nt,Ct],Me,nt)=>{if(!Me)return[];let[Ft,At]=nt[Me-1];return Array.from({length:24},(xi,Zn)=>rn(Ft+(Nt-Ft)*Zn/23,At+(Ct-At)*Zn/23,9))});Ge.add(Ug(Zi,12575978,.22,!0));let Rt=-1;Xe=Nt=>{let Ct=Math.floor(Nt/600);if(Ct===Rt)return;Rt=Ct;let Me=Ct/6;for(let nt=0;nt<Le;nt++)for(let Ft=0;Ft<we;Ft++){let At=hh(Ne,ae+(ne-ae)*(nt+.5)/Le,V+($-V)*(Ft+.5)/we,Me),xi=4*(nt*we+Ft),Zn=236,Li=241,ei=243,wr=255*hn((At-.12)/.5,0,1)*.8;if(At>.62){let vi=hn((At-.62)/.2,0,1);Zn=120+115*vi,Li=205+20*vi,ei=110-50*vi,wr=215}if(At>.86){let vi=hn((At-.86)/.1,0,1);Zn=235,Li=70-30*vi,ei=60+130*vi,wr=235}wr*=hn(Math.min(Ft,we-1-Ft,nt,Le-1-nt)/7,0,1),et.data[xi]=Zn,et.data[xi+1]=Li,et.data[xi+2]=ei,et.data[xi+3]=wr}st.putImageData(et,0,0),je.needsUpdate=!0,i.invalidate()}}let lt=[],Ie=Rg(a,x,rn,t.onSite),Be=new _t;a.add(Be);let Ze=(e.pirs||[]).map(V=>{let $=new _t;$.position.copy(rn(V.lat,V.lon,4)),$.quaternion.setFromUnitVectors(new G(0,0,1),$.position.clone().normalize());let ne=.65,ae=new ft(new Ui(ne,ne+.018,80),new Hn({color:15848096,transparent:!0,opacity:.5,side:sn,depthWrite:!1}));$.add(ae);let we=new ft(new Ui(.06,.09,32),ae.material.clone());return $.add(we),Be.add($),{pir:V,group:$,ring:ae}}),Ye=new ft(new Ui(.85,.9,80),new Hn({color:16777215,transparent:!0,opacity:.7,side:sn,depthWrite:!1}));Ye.visible=!1,a.add(Ye);let Ue=new _t;a.add(Ue);let rt=[];function J(){let V=e.collections||[];if(!(rt.length<=V.length&&rt.every((ne,ae)=>ne.collection.id===V[ae]?.id))){for(let ne of rt)for(let ae of[ne.mesh,ne.line])Ue.remove(ae),ae.geometry.dispose(),ae.material.dispose();rt.length=0}for(let ne=0;ne<rt.length;ne++)rt[ne].collection=V[ne];if(rt.length!==V.length)for(;rt.length<V.length;){let ne=V[rt.length],ae=new Hn({color:9431279,transparent:!0,opacity:.075,side:sn,depthWrite:!1,blending:ss}),we=new ft(new Bo(1,1,48,1,!0),ae);we.visible=!1,Ue.add(we);let Le=Ug([new G,new G],10809343,.5);Le.visible=!1,Ue.add(Le),rt.push({collection:ne,mesh:we,line:Le})}}J();let $e=Ng(e,v),ke=V=>V&&(V.side==="red"?$e.has(V.id):!hM(e,V.id,v));function qe(){let V=te.filter($=>$.side==="red"&&ke($));return V.length?V:te.filter(ke)}let ye=Gp(u.aspect),ce={...ye},Pe="theatre",it=1,vt=1,pt=null,In=performance.now();u.position.copy(rn(23,118,3900)),u.lookAt(rn(13,115));function Yn(V){Pe=["theatre","orbital","surface","globe","director"].includes(V)?V:"theatre",In=performance.now(),pt=Pe==="surface"?ke(C.get(y)?.asset)?y:qe()[0]?.id:null,Pe==="globe"&&Object.assign(ce,{lat:18,lon:115,range:Wp(u.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),Pe==="orbital"&&Object.assign(ce,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),Pe==="theatre"&&Object.assign(ce,Gp(u.aspect)),Pe==="surface"&&Object.assign(ce,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function kl(V,$=!0){if(V==null){y=null,pt=null;return}if(!ke(C.get(V)?.asset))return;if(y=V,!$){pt!==V&&(pt=null);return}pt=V;let ne=C.get(V),ae=fr(ne.asset.route,v);Object.assign(ce,{lat:ae.lat,lon:ae.lon,targetAlt:ae.alt||0,origin:0,range:9,tilt:.43}),Pe="focus",In=performance.now()}Yn("theatre");function xr(){i.invalidate(),it=Math.max(1,n.clientWidth),vt=Math.max(1,n.clientHeight),s.setSize(it,vt,!1),u.aspect=it/vt,u.updateProjectionMatrix(),Pe==="theatre"&&ce.lon===125&&(ce.range=Gp(u.aspect).range),Pe==="globe"&&ce.origin===1&&(ce.range=Wp(u.aspect))}let na=new ResizeObserver(xr);na.observe(n),xr(),Object.assign(ye,ce);let on=null,Pi=null,vr=!1;function gi(V){Pe==="director"&&(Pe="focus"),In=performance.now();let $=Math.max(Bg,ce.range-ce.origin*hi);if(ce.origin=0,ce.range=TM($,V,u.aspect),pt&&ce.range>$){let ne=Math.max(0,1.4-.25*Math.log(Math.max(1,ce.range)));ce.tilt=Math.min(ce.tilt,ne)}}function ia(V){if(V.button!==0||Pi||on?.id===V.pointerId)return;let $={x:V.clientX,y:V.clientY,startX:V.clientX,startY:V.clientY,id:V.pointerId};vr=!!on,on?Pi=$:on=$,r.setPointerCapture(V.pointerId)}function to(V){if(!on)return;if(Pi){let ae=V.pointerId===on.id?on:Pi;if(ae.id!==V.pointerId)return;let we=ae===on?Pi:on,Le=Math.max(12,Math.hypot(ae.x-we.x,ae.y-we.y));ae.x=V.clientX,ae.y=V.clientY;let ze=Math.max(12,Math.hypot(ae.x-we.x,ae.y-we.y));Le!==ze&&gi(Le/ze);return}if(on.id!==V.pointerId)return;let $=V.clientX-on.x,ne=V.clientY-on.y;if(Math.hypot(V.clientX-on.startX,V.clientY-on.startY)>4&&(vr=!0),vr)if(In=performance.now(),Pe==="director"&&(Pe="focus"),V.shiftKey||pt&&ce.range<12)ce.heading-=$*.006,ce.tilt=hn(ce.tilt+ne*.006,0,1.4);else{pt=null;let ae=hn(ce.range/320,.001,.25);ce.lon-=$*ae,ce.lat=hn(ce.lat+ne*ae,-85,85)}on.x=V.clientX,on.y=V.clientY}function xs(V){if(on?.id===V.pointerId)on=Pi;else if(Pi?.id!==V.pointerId)return;if(Pi=null,r.hasPointerCapture(V.pointerId)&&r.releasePointerCapture(V.pointerId),!Ve&&!vr&&V.type==="pointerup"){let $=r.getBoundingClientRect(),ne=V.clientX-$.left,ae=V.clientY-$.top,we=null,Le=24;for(let ze of C.values())if(ze.screen&&ke(ze.asset)){let st=Math.hypot(ze.screen.x-ne,ze.screen.y-ae);st<Le&&(we=ze,Le=st)}we&&(y=we.asset.id,t.onSelect?.(y))}}function br(V){V.preventDefault();let $=V.deltaMode===1?16:V.deltaMode===2?vt:1;V.deltaY&&gi(Math.exp(hn(V.deltaY*$*(V.ctrlKey?.01:.0025),-.28,.28)))}function no(){!Ve&&y&&kl(y)}function yr(V){if(V.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(V.key)&&(V.preventDefault(),In=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(V.key)&&V.stopPropagation();let $=hn(ce.range/50,.02,4);V.key==="ArrowLeft"&&(ce.lon-=$),V.key==="ArrowRight"&&(ce.lon+=$),V.key==="ArrowUp"&&(ce.lat=hn(ce.lat+$,-85,85)),V.key==="ArrowDown"&&(ce.lat=hn(ce.lat-$,-85,85)),V.key==="+"&&gi(.8),V.key==="-"&&gi(1.25),V.key==="Escape"&&Yn("theatre")}function io(V){V.preventDefault(),m=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function so(){m=!1,i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",ia),r.addEventListener("pointermove",to),r.addEventListener("pointerup",xs),r.addEventListener("pointercancel",xs),r.addEventListener("lostpointercapture",xs),r.addEventListener("wheel",br,{passive:!1}),r.addEventListener("dblclick",no),r.addEventListener("keydown",yr),r.addEventListener("webglcontextlost",io),r.addEventListener("webglcontextrestored",so);let ro=new G,sa=new G,Pl=new G;function Hh(V,$){let ne=Pe==="director"?qe():[],ae=ne.length>0;if(ae){let De=v/1800,ut=De%1;pt=ne[Math.floor(De)%ne.length].id,Object.assign(ce,{origin:0,range:13+4*Math.cos(ut*Math.PI),heading:.52+1.9*ut+Math.floor(De)*2.4,tilt:.74-.27*Math.sin(ut*Math.PI)})}if(pt&&C.has(pt)){let De=fr(C.get(pt).asset.route,v);ce.lat=De.lat,ce.lon=De.lon,ce.targetAlt=Math.max(.25,De.alt||0),(ae||ye.range<12)&&(ye.lat=De.lat,ye.lon=De.lon,ye.targetAlt=ce.targetAlt)}!ae&&$.cinematic&&!on&&performance.now()-In>5e3&&(ce.heading+=V*.025);let we=ae?1:1-Math.exp(-V*5.4);for(let De of["lat","range","tilt","targetAlt","origin"])ye[De]+=(ce[De]-ye[De])*we;let Le=ce.heading-ye.heading;ye.heading+=Math.atan2(Math.sin(Le),Math.cos(Le))*we;let ze=((ce.lon-ye.lon+180)%360+360)%360-180;ye.lon+=ze*we;let st=rn(ye.lat,ye.lon).normalize(),et=new G(-Math.sin(ye.lon*Xr),0,-Math.cos(ye.lon*Xr)),Ke=new G().crossVectors(st,et).normalize().clone().multiplyScalar(Math.cos(ye.heading)).addScaledVector(et,Math.sin(ye.heading));ro.copy(st).multiplyScalar((hi+ye.targetAlt*$p)*(1-ye.origin)),sa.copy(ro).addScaledVector(st,ye.range*Math.cos(ye.tilt)).addScaledVector(Ke,-ye.range*Math.sin(ye.tilt)),sa.length()<hi+.025&&sa.setLength(hi+.025),u.position.copy(sa),Pl.copy(st).multiplyScalar(Math.sin(ye.tilt)).addScaledVector(Ke,Math.cos(ye.tilt)).normalize(),u.up.copy(Pl),u.lookAt(ro),u.updateMatrixWorld(),u.near=.1,u.updateProjectionMatrix()}function Us(V){let $=V.clone().sub(u.position),ne=$.length();$.divideScalar(ne||1);let ae=u.position.dot($),we=u.position.lengthSq()-hi*hi,Le=ae*ae-we;if(Le<0)return!0;let ze=-ae-Math.sqrt(Le);return ze<0||ze>ne-.06}function vs(V){let $=V.clone().project(u);return{x:($.x+1)*it/2,y:(-$.y+1)*vt/2,z:$.z}}function O(V,$,ne,ae){let we=V.asset.kind==="satellite",Le=we&&ae&&!V.orbit.visible;if(V.trail.visible=ne,V.orbit.visible=we&&ae,!(ne||V.orbit.visible))return;if(!Le&&Math.abs($-V.lastTrailTime)<(we?3:15)){if(we&&ne){let et=V.trail.geometry.attributes.position,je=et.count-1,{x:Ke,y:De,z:ut}=V.p;(et.getX(je)!==Math.fround(Ke)||et.getY(je)!==Math.fround(De)||et.getZ(je)!==Math.fround(ut))&&(et.setXYZ(je,Ke,De,ut),et.needsUpdate=!0)}return}V.lastTrailTime=$;let ze=we?1800:V.asset.kind==="aircraft"?3600:18e3,st=V.trail.geometry.attributes.position;for(let et=0;et<=96;et++){let je=fr(V.asset.route,Math.max(0,$-ze*(1-et/96)));rn(je.lat,je.lon,Math.max(1.5,je.alt||0),Ns),st.setXYZ(et,Ns.x,Ns.y,Ns.z)}if(st.needsUpdate=!0,V.orbit.visible){let et=V.orbit.geometry.attributes.position;for(let je=0;je<=180;je++){let Ke=fr(V.asset.route,hn($-2800+je/180*5600,0,e.duration||86400));rn(Ke.lat,Ke.lon,Ke.alt||0,Ns),et.setXYZ(je,Ns.x,Ns.y,Ns.z)}et.needsUpdate=!0}}function Q(V){J();for(let $ of rt){let ne=$.collection,ae=ne.start??ne.t??ne.requested??0,we=C.get(ne.asset||ne.asset_id)?.asset.sensor,Le=ne.scan_end??Math.min(ne.completed_at??ne.end??ae+40,ae+(we==="EO"?20:we==="SAR"?25:40)),ze=C.get(ne.asset||ne.asset_id),st=(e.pirs||[]).find(ln=>ln.id===(ne.pir||ne.pir_id)),et=!!ze&&!!st&&ke(ze.asset)&&!Hp(ze.asset,V)&&!dM(ze.asset,V)&&V>=ae&&V<=Le;if($.mesh.visible=$.line.visible=et,!et)continue;let je=ze.p,Ke=rn(st.lat,st.lon,1),De=je.clone().sub(Ke),ut=De.length();$.mesh.position.copy(je).add(Ke).multiplyScalar(.5),$.mesh.quaternion.setFromUnitVectors(yM,De.normalize()),$.mesh.scale.set(.6,ut,.6);let mt=$.line.geometry.attributes.position;mt.setXYZ(0,je.x,je.y,je.z),mt.setXYZ(1,Ke.x,Ke.y,Ke.z),mt.needsUpdate=!0,$.line.geometry.computeBoundingSphere(),$.mesh.material.opacity=.045+.035*Math.sin((V-ae)*.1)**2}}function me(V,$={}){if(g||m)return;v=hn(Number.isFinite(V)?V:0,0,e.duration||86400);let ne=performance.now(),ae=Math.min(.1,Math.max(.001,(ne-_)/1e3));_=ne,M+=(1/ae-M)*.035;let we=$.quality||"high";if(b!==we&&(b=we,s.setPixelRatio(Math.min(window.devicePixelRatio||1,b==="low"?1:b==="medium"||b==="balanced"?1.4:1.8)),xr()),de.sunDir.value.copy(ph(I,v)),Re.position.copy(de.sunDir.value).multiplyScalar(400),Ee.time.value=v,$e=$.contacts||Ng(e,v),y&&!ke(C.get(y)?.asset)&&(y=null),pt&&!ke(C.get(pt)?.asset)&&(pt=null,Pe!=="director"&&Yn("theatre")),Hh(ae,$),!i.changed(v,ye,y,$))return;let Le=RM(ye.range,w.day==="ready");he.visible=Le>0,he.material.blendAlpha=Le,j.group.visible=Le<1,j.atmosphereFade.value=1-Le,j.clouds.visible=$.weather!==!1&&!Ne,j.opacity.value=.54+.24*jt.smoothstep(ye.range,54,195),Ee.cloudShadow.value=j.clouds.visible?j.opacity.value/.78:0,Ge.visible=$.weather!==!1&&!$.cinematic,Ge.visible&&Xe(v),Ve=Oe($.stops,it,vt,$.stopPanel?.offsetTop),de.spacing.value=Math.log(ye.range*.078)/Math.log(5),le.visible=Ue.visible=!$.cinematic;let ze=!Ve&&$.encounters!==!1?bM(e,null,v):null,st=ze?.event.asset,et=0,je=C.get(st),Ke=je?fr(je.asset.route,v):null,De=Ke&&rn(Ke.lat,Ke.lon,Math.max(.25,Ke.alt||0)),ut=p(De,ze,ye.range),mt;if(ut&&$.labels!==!1&&!$.cinematic&&Us(ut)){let Me=vs(ut);Me.z>-1&&Me.z<1&&Me.x>0&&Me.x<it&&Me.y>0&&Me.y<vt&&(mt=Me,fe.style.left=Math.round(Me.x)+"px",fe.style.top=Math.round(Me.y)+"px")}fe.hidden=!mt;let ln=({asset:Me})=>Me.id===st?0:Me.side==="blue"?Me.kind==="satellite"?2:1:Me.id===y?3:Me.side==="red"?4:5,jn=Array.from(C.values()).sort((Me,nt)=>ln(Me)-ln(nt)||Me.asset.id.localeCompare(nt.asset.id)),cn=new Map;for(let Me of q.values())Me.hidden=!0;for(let Me of jn)if(Hp(Me.asset,v)){let nt=Me.asset.home.id;cn.has(nt)||cn.set(nt,[]),cn.get(nt).push(Me)}let Zi=[];for(let[Me,nt]of cn){let{lat:Ft,lon:At}=nt[0].asset.home,xi=rn(Ft,At,.25),{x:Zn,y:Li,z:ei}=vs(xi);ei>-1&&ei<1&&Zn>0&&Zn<it&&Li>0&&Li<vt&&Us(xi)&&Zi.push({x:Zn,y:Li,stand:nt,tag:q.get(Me)})}let{slots:Rt,tags:Nt,occupied:Ct}=AM(Zi,it,vt,yp(ye.range),!Ve&&$.labels!==!1&&!$.cinematic);for(let[Me,{left:nt,top:Ft}]of Nt)Me.hidden=!1,Me.style.left=Math.round(nt)+"px",Me.style.top=Math.round(Ft)+"px";for(let Me of jn){if(!ke(Me.asset)){Me.trail.visible=Me.orbit.visible=!1,Me.pin.style.display=Me.label.style.display="none",Me.screen=null;continue}let nt=Hp(Me.asset,v);Me.aircraft&&nt!==Me.parked&&(Me.parked=nt,Me.label.classList.toggle("wf-parked",nt),Me.label.title=(Me.asset.roster?.type||Ya(Me.asset))+" \xB7 "+(nt?"Parked at "+Me.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Ft=fr(Me.asset.route,v);rn(Ft.lat,Ft.lon,Math.max(.25,Ft.alt||0),Me.p),O(Me,v,!nt&&Me.asset.side!=="red"&&$.trails!==!1,$.orbits!==!1);let At=vs(Me.p),xi=At.z>-1&&At.z<1&&At.x>0&&At.x<it&&At.y>0&&At.y<vt&&Us(Me.p);if(nt&&Rt.has(Me)&&(At.y=Rt.get(Me)),Me.screen=xi?At:null,Me.pin.style.display=xi?"block":"none",Me.label.style.display="none",!xi)continue;let Zn=Math.round(At.x),Li=Math.round(At.y),ei=12;if(Me.aircraft||Me.fighter){let _r=(Me.fighter?mM:yp)(ye.range),oo=Mr=>{let $u=fr(Me.asset.route,Mr);return vs(rn($u.lat,$u.lon,Math.max(.25,Ft.alt||0),Ns))},bs=nt?-35:V0(oo(v-.5),oo(v+.5));Me.pin.style.width=Me.pin.style.height=_r+"px",Me.pin.style.transform=`translate(${Zn-_r/2}px,${Li-_r/2}px) rotate(${bs}deg)`,ei=_r/2+4}else Me.pin.style.transform=`translate(${Zn-4}px,${Li-4}px) rotate(45deg)`;if(Ve||$.cinematic||$.labels===!1||et>=20)continue;let wr=Me.asset.side==="blue",vi=(nt&&it>550?71:20)+Math.ceil(Me.label.textContent.length*7.5),q1=wr?[0,-26,26,-52,52,-78,78]:[0,26,-26],ao;for(let _r of q1){for(let oo of[1,-1]){let bs=Zn+(oo===1?ei:-ei-vi),Mr=Li+_r;if(!(bs<0||bs+vi>it||Mr<12||Mr>vt-12)&&!(mt&&!wr&&Math.abs(bs+vi/2-mt.x)<94&&Math.abs(Mr-(mt.y-14))<75)&&!uh(Ct,bs,bs+vi,Mr,2)){ao={left:bs,cy:Mr,right:bs+vi,side:oo,dy:_r};break}}if(ao)break}if(!ao)continue;let{left:X1,cy:Y1,dy:Vu,side:Gu}=ao;Me.label.style.display="block",Me.label.style.transform="translate("+X1+"px,"+(Y1-10)+"px)",Me.label.style.setProperty("--pin-side",Gu===1?"0%":"100%"),Me.label.style.setProperty("--pin-line",Math.hypot(ei,Vu)-(Me.aircraft||Me.fighter?ei-4:4)+"px"),Me.label.style.setProperty("--pin-angle",Math.atan2(-Vu,-Gu*ei)+"rad"),Ct.push(ao),et++,Me.label.style.opacity=Me.asset.side==="red"||y===Me.asset.id?"1":".91"}_e&&_e!==je&&(_e.label.classList.remove("wf-airborne"),_e.label.textContent=Ya(_e.asset)),_e=je?.asset.side==="blue"?je:null,st&&je?.asset.side==="blue"&&!je.label.classList.contains("wf-airborne")&&(je.label.classList.add("wf-airborne"),je.label.textContent=Ya(je.asset)),N(v,$.coverage!==!1&&!$.cinematic,C,e),Ie($.sites,{project:vs,visibleFromCamera:Us,width:it,height:vt,hidden:!!$.cinematic||Ve,occupied:Ct,labels:$.labels!==!1});for(let Me of Ce){let nt=vs(Me.pos),Ft=!$.cinematic&&$.labels!==!1&&ye.range>9&&ye.range<178&&nt.z<1&&Us(Me.pos),At=Me.el.textContent.length*(Me.large?6:4.5);Me.el.style.display=Ft&&!uh(Ct,nt.x-At,nt.x+At,nt.y)?"block":"none",Ft&&(Me.el.style.left=`${nt.x}px`,Me.el.style.top=`${nt.y}px`)}for(let{pir:Me,group:nt,ring:Ft}of Ze)nt.visible=!$.cinematic&&v>=(Me.issued||0)&&v<=(Me.deadline||e.duration||86400),Ft.material.opacity=.23+.1*Math.sin(v*.04);if(Ye.visible=!$.cinematic&&!!C.get(y)?.screen,Ye.visible){let Me=C.get(y);Ye.position.copy(Me.p),Ye.quaternion.copy(u.quaternion),Ye.scale.setScalar(Me.p.distanceTo(u.position)*12/vt),Ye.material.opacity=.55+.2*Math.sin(v*.4)}Q(v),s.render(a,u)}function pe(V){if(g||!V||V.id!==e.id)return!1;e=V,i.invalidate();let $=new Map([...e.assets||[],...e.satellites||[]].map(ne=>[ne.id,ne]));for(let[ne,ae]of C)$.has(ne)&&(ae.asset=$.get(ne));for(let ne of Ze)ne.pir=(e.pirs||[]).find(ae=>ae.id===ne.pir.id)||ne.pir;return J(),!0}function se(){if(g)return;g=!0,na.disconnect(),r.removeEventListener("lostpointercapture",xs);for(let[ne,ae]of[["pointerdown",ia],["pointermove",to],["pointerup",xs],["pointercancel",xs],["wheel",br],["dblclick",no],["keydown",yr],["webglcontextlost",io],["webglcontextrestored",so]])r.removeEventListener(ne,ae);let V=new Set,$=new Set;for(let ne of[a,o])ne.traverse(ae=>{ae.geometry&&V.add(ae.geometry);for(let we of Array.isArray(ae.material)?ae.material:[ae.material])we&&$.add(we)});for(let ne of V)ne.dispose();for(let ne of $)ne.dispose();for(let ne of E)ne.dispose();s.dispose(),s.forceContextLoss(),r.remove(),x.remove()}function He(){let V=[re,le,Ue,Be,Ye,Ge,f],$="Coral-Sentry-"+Pe+"-"+Math.floor(v)+"s.png";return L0(s,a,u,$,V)}return{update:me,resize:xr,setView:Yn,focus:kl,setPayload:pe,destroy:se,saveStill:He,renderCameraEarth:Z,diagnostics:()=>({webgl:!0,contextLost:m,textures:{...w},assets:C.size,collections:rt.length,activeBeams:rt.filter(V=>V.mesh.visible).length,view:Pe,selected:y,fps:Math.round(M),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((u.position.length()-hi)/$p),chartWeight:he.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var Vg=35,LM=.6,DM=.08,NM=.95,OM=25,FM=35,mh=15,qp=n=>Math.max(0,Math.min(1,n)),qn=(n,e=4)=>Math.round(n*10**e)/10**e;function gh(n,e=0){return Math.min(NM,(n.readiness??.7)+DM*e*(n.event?0:1))}function Xp(n){let e=1;for(let t of n)e*=1-qp(t);return 1-e}function xh(n,e,t,i=1,s=0){let r=[];for(let a of n){let o=Fn(e,a),l=a.range_km,c=qp((l-o+Vg)/(2*Vg));if(c<=0)continue;let d=gh(a,s),h=1-LM*Math.min(1,o/l)**2,f=a.pk??.7,p=d*t*c*f*h*i;r.push({id:a.id,name:a.name,kind:a.kind||"sam",p:qn(p),readiness:qn(d,2),willingness:qn(t,2),geometry:qn(c,2),pk:f,rangeFactor:qn(h,2),susceptibility:i,distanceKm:Math.round(o),rangeKm:Math.round(l),event:!!a.event})}return r.sort((a,o)=>o.p-a.p),{p:qn(Math.min(.97,Xp(r.map(a=>a.p)))),parts:r}}function Gg(n){return n.parts.length?n.parts.map(t=>`${t.name} ${Wt(t.p)} (ready ${t.readiness.toFixed(2)} \xD7 fire ${t.willingness.toFixed(2)} \xD7 in-envelope ${t.geometry.toFixed(2)} \xD7 pk ${t.pk.toFixed(2)} \xD7 range ${t.rangeFactor.toFixed(2)}`+(t.susceptibility!==1?` \xD7 aircraft ${t.susceptibility.toFixed(2)}`:"")+")").join("; ")+(n.parts.length>1?`; combined 1 \u2212 \u03A0(1 \u2212 p) = ${Wt(n.p)}`:""):"outside every air-defence envelope"}var $g=n=>1-(1-n)**.5,Wg=n=>1-(1-n)**(1/12);function Yp(n,e,t){let i=[];for(let s of n){if(s.kind!=="asat_laser")continue;let r=Vi(s,t).elevation,a=Vi(e,t),o=Vi(s,t),l=Fn(e,s),c=(a.slantKm**2+o.slantKm**2-(2*6371.0088*Math.sin(l/6371.0088/2))**2)/(2*a.slantKm*o.slantKm),d=Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI,h=qp((r-mh)/(FM-mh)),f=Math.exp(-((d/OM)**2)),p=(s.risk??.3)*h*f;p>=.005&&i.push({id:s.id,name:s.name,p:qn(p),siteP:s.risk??.3,elevation:qn(r,1),mask:qn(h,2),offAxis:qn(d,1),falloff:qn(f,3),distanceKm:Math.round(l)})}return i.sort((s,r)=>r.p-s.p),{p:qn(Xp(i.map(s=>s.p))),parts:i}}function jp(n,e){let t=[];for(let i of n){if(i.kind!=="asat_jammer")continue;let s=Fn(i,e),r=i.reach_km||400,a=Math.exp(-((s/r)**2)),o=(i.risk??.2)*a;o>=.01&&t.push({id:i.id,name:i.name,p:qn(o),siteP:i.risk??.2,distanceKm:Math.round(s),reachKm:Math.round(r),falloff:qn(a,3)})}return t.sort((i,s)=>s.p-i.p),{p:qn(Xp(t.map(i=>i.p))),parts:t}}function qg(n,e){let t=Math.round(n*100),i=Math.round(e*100);if(t===i)return`unchanged at ${i}%`;if(t<=0)return`from 0% to ${i}%`;let s=Math.round((e-n)/n*100);return`from ${t}% to ${i}% (${s>0?"increased":"reduced"} by ${Math.abs(s)}%)`}var yl={},UM={shape:1,blind:1.6,deny:1},BM=.8,Xg=.25,zM={SAT_INTERRUPTION:1,COMMS_DISRUPTION:1},HM={information:"attacks the links: satellites, downlinks and reporting channels",protect:"hides the main effort: camouflage and closed airspace",counter_recon:"pushes his defences forward: patrols, batteries and reconnaissance of your airfields"};function Yg(n,e){let t=Object.keys(n.lines).sort();if(e==null||t.length<2)return{favours:null,neglects:null,weight:()=>1,text:""};let i=t[Math.floor(Kn(e,"red:disposition")*t.length)%t.length],s=t.filter(a=>a!==i),r=s[Math.floor(Kn(e,"red:neglect")*s.length)%s.length];return{favours:i,neglects:r,weight:a=>a===i?1.14:a===r?.9:1,text:`This commander ${HM[i]||"favours "+n.lines[i].name.toLowerCase()}.`}}function jg(n,e,t=4){let i=n.stages;return e<=1?i[0]:e<=Math.max(2,Math.floor((t+1)/2))?i[1]:i[2]}function Zp(n,e){let t=e.observations,i=jg(n,e.turn,e.max_turn),s=M=>t.filter(R=>R.kind===M),r=s("own_activity"),a=M=>[...M].sort(),o=a(new Set(r.filter(M=>M.sensitivity==="high").map(M=>M.sector)));o.length||(o=a(new Set(r.map(M=>M.sector))));let l=a(new Set(r.map(M=>M.sector).filter(M=>!o.includes(M)))),c={};for(let M of s("aircraft_detection"))c[M.sector]=(c[M.sector]||0)+1;let d=s("base_recon"),h=a(new Set(d.flatMap(M=>M.reach||[]))),f=[],p=a(new Set(r.filter(M=>M.active===!1).map(M=>M.sector)));o.length&&f.push(`Main effort to protect: sector(s) ${o.join(", ")}.`+(l.length?` Lesser activity in ${l.join(", ")}.`:"")+(p.length?` Nothing under way in ${p.join(", ")} this period.`:"")),Object.keys(c).length&&f.push("Adversary ISR aircraft were detected over "+Object.entries(c).sort().map(([M,R])=>`${M} (${R} time${R>1?"s":""})`).join(", ")+".");for(let M of d)f.push(`Reconnaissance of ${M.name}: ${(M.ready||[]).join(", ")||"nothing"} ready to fly; within reach of sector(s) ${(M.reach||[]).join(", ")||"none"}.`);let u=a(new Set(s("comms_observed").map(M=>M.channel)));u.length&&f.push(`His reports have been observed moving on: ${u.join(", ")}.`);let x=s("public_pass");x.length&&f.push(`${x.length} satellite pass(es) over the area this period are predictable from public orbits.`);let g=x.filter(M=>o.includes(M.sector)&&M.threat!=null).sort((M,R)=>R.threat-M.threat||M.start-R.start)[0];g&&f.push(`Greatest collection threat to the main effort: ${g.asset} over sector ${g.sector} at ${g.time} (${g.sensor==="EO"?`optical, about ${g.gsd} m, ${Math.round(g.clear*100)}% chance of a clear line of sight`:`radar, about ${g.gsd} m, unaffected by cloud`}).`);let m=a(new Set(x.filter(M=>M.useful!=null&&M.useful<.6).map(M=>M.asset)));m.length&&f.push(`${m.join(", ")} pass${m.length>1?"":"es"} too late for the imagery to be read and reported before the movements complete.`);let v=x.filter(M=>(M.sensor||"EO")==="EO"&&M.clear!=null&&M.clear<Xg&&o.includes(M.sector));v.length&&f.push(`Cloud covers the main effort from ${[...new Set(v.map(M=>M.asset))].sort().join(", ")}; no measure is needed against those passes.`);let y=a(new Set(s("link_silent").map(M=>M.name||M.channel)));y.length&&f.push(`His ${y.join(" and ")} ${y.length>1?"are":"is"} already silent this period. The other link is left up: a headquarters gone silent would be read as the opening of something larger.`);let b=s("own_history").filter(M=>M.action==="SAT_INTERRUPTION").length;b&&f.push(`${b} satellite${b>1?"s":""} already interrupted: a further interruption is a larger step, and is weighed as one.`);let _=Yg(n,e.seed);return _.text&&f.push(_.text),{stage:i.key,stageName:i.name,intent:i.intent,mainEffort:o,otherActivity:l,detections:c,threatened:h,lines:f,disposition:_.favours}}function VM(n,e){if(!Object.keys(yl).length)for(let[b,_]of Object.entries(n.lines))for(let M of _.moves)yl[M]=b;let{observations:t,turn:i}=e,s=Zp(n,e),r=jg(n,i,e.max_turn),a=new Set(s.mainEffort),o=new Set(s.otherActivity),l=s.detections,c=Object.fromEntries(t.filter(b=>b.kind==="own_sector").map(b=>[b.sector,b])),d=Object.fromEntries(t.filter(b=>b.kind==="own_activity").map(b=>[b.sector,b])),h=(b,_=1,M=.7,R=.45)=>(a.has(b)?_:o.has(b)?M:R)*(d[b]?.active===!1?.45:1),f=Yg(n,e.seed),p=t.filter(b=>b.kind==="own_history"&&b.action==="SAT_INTERRUPTION").length,u=t.some(b=>b.kind==="link_silent"),x=t.filter(b=>b.kind==="own_history"),g=(b,_)=>Math.max(-9,...x.filter(M=>M.action===b&&M.target===_).map(M=>M.turn_used)),m=i>=(e.max_turn??4),v=[];function y(b,_,M,R,I){let w=n.moves[b];if(!w||R<=0)return;let E=w.family==="posture"?r.posture:r[w.family];if(n.delayed.includes(b)&&m)return;let A=g(b,_)===i-1?.55:1,L=e.seed==null?1:.92+.16*Kn(e.seed,`red:${i}:${b}:${_}`);v.push({type:b,target:_,provenance:M,score:Math.round(R*E*A*L*f.weight(yl[b])*1e3)/1e3,principle:w.principle,rationale:n.principles[w.principle].title.split(":")[0]+": "+I})}for(let b of t)if(b.kind==="public_pass"){let _=b.sector,M=(b.sensor||"EO")==="EO",R=b.national?1.15:1,I=b.threat??1,w=1+.08*Math.min(3,(b.passes||1)-1),E=1+.1*Math.min(2,l[_]||0),A=h(_)*E,L=b.clear??1;if(M&&L<Xg)continue;M&&c[_]&&y("DECEPTION",_,(d[_]||c[_]).obs_id,.95*A*(.55+.45*Math.min(1,I)),`an optical satellite (${b.asset}) passes over sector ${_} at ${b.time||"a known time"}`+(b.clear!=null?` with a ${Math.round(L*100)}% chance of a clear line of sight`:"")+"; cover the activity there"),M||y("DOWNLINK_DEGRADATION",b.asset,b.obs_id,.8*A*R*Math.min(1.1,I)*w,`radar sees through camouflage, so delay what ${b.asset} collects over sector ${_}`);let S=b.counter,k=b.threat==null||!!S,P=S?.7+.3*Math.min(1,S.share??1):1,D=BM**p;k&&M?y("SAT_INTERRUPTION",b.asset,b.obs_id,.9*A*R*I*w*P*D*(UM[r.key]??1),`${b.asset} has a sharp optical pass over sector ${_} at ${b.time||"a known time"}`+(b.clear!=null?` with a ${Math.round(L*100)}% chance of a clear line of sight`:"")+(S?`, inside the reach of the ${S.name}`:"")+"; dazzle it"):k&&y("SAT_INTERRUPTION",b.asset,b.obs_id,.85*A*R*I*w*P*D,`${b.asset} is a key sensor node over sector ${_}`+(S?`, within reach of the ${S.name}`:"")+"; take it out of the system")}else if(b.kind==="aircraft_detection"){let _=b.sector,M=h(_,1,.8,.6)*(1+.2*((l[_]||1)-1));y("AIRBORNE_DENIAL",_,b.obs_id,.9*M,`ISR aircraft have worked sector ${_}; close the airspace over it`),y("FIGHTER_CAP",_,b.obs_id,.75*M,`his aircraft return to sector ${_}; have a patrol waiting next period`),c[_]&&(l[_]||0)>=2&&y("SAM_REDEPLOY",_,b.obs_id,.95*M,`repeated ISR flights over sector ${_}; bring a second battery forward`),c[_]&&d[_]&&y("DECEPTION",_,d[_].obs_id,.7*M,`his aircraft have been photographing sector ${_}; cover the activity there`)}else if(b.kind==="own_activity"){let _=b.sector;if(!c[_]){let M=(b.active===!1?.45:1)*(a.has(_)?1:.85);y("SURFACE_PICKET",_,b.obs_id,.8*M,`the activity in sector ${_} has no air defence of its own; station a destroyer there`),y("FIGHTER_CAP",_,b.obs_id,.55*M,`cover the undefended activity in sector ${_} with a patrol`)}}else if(b.kind==="base_recon")for(let _ of b.reach||[])(b.ready||[]).length&&y("FIGHTER_CAP",_,b.obs_id,.85*(a.has(_)?1:.5),`reconnaissance shows ${b.ready.length} aircraft ready at ${b.name}, within reach of sector ${_}`);else b.kind==="known_airfield"?y("UAS_RECON",b.base,b.obs_id,(g("UAS_RECON",b.base)<0?.9:.5)*(b.nearness==null?1:.82+.18*b.nearness),`watch the flight line at ${b.name} to learn what will fly next`):b.kind==="comms_observed"?u||y("COMMS_DISRUPTION",b.channel,b.obs_id,1,`his reports move on ${b.channel}; cut the link and the report does not arrive`):b.kind==="known_infrastructure"&&(u||y("COMMS_DISRUPTION",b.channel,b.obs_id,.5,`${b.channel} is fixed infrastructure and his first choice for reporting`));for(let b of s.threatened.filter(_=>c[_]).sort())y("AIRBORNE_DENIAL",b,c[b].obs_id,.5*(a.has(b)?1:.6),`aircraft seen readying within reach of sector ${b}`);return v}function Zg(n,e){let t=(l,c)=>c.score-l.score||(l.type<c.type?-1:l.type>c.type?1:0)||(String(l.target)<String(c.target)?-1:String(l.target)>String(c.target)?1:0),i=VM(n,e).sort(t),s=[],r={},a=l=>s.some(c=>c.target===l.target)||(r[l.type]||0)>=(zM[l.type]??2)?!1:(r[l.type]=(r[l.type]||0)+1,s.push({type:l.type,target:l.target,provenance:l.provenance,rationale:l.rationale,principle:l.principle,line:yl[l.type],score:l.score}),!0),o=Object.keys(n.lines).map(l=>i.find(c=>yl[c.type]===l)).filter(Boolean);for(let l of o.sort(t))s.length<e.budget&&a(l);for(let l of i){if(s.length>=e.budget)break;a(l)}return s}var Jp=60,t1=18,GM=.2,pr=(n,e)=>(n||[]).find(e),Jg=(n,e)=>n.replace(/\{(\w+)\}/g,(t,i)=>e[i]??"");function fi(n,e){return Math.min(n.meta.periods-1,Math.max(0,Math.floor(e/n.meta.period_seconds)))}function eu(n,e,t,i,s){let r=e.profiles[s];if(s==="close")return{centre:{lat:i.lat,lon:i.lon},radius:r.orbit_km,profile:s};let a=n.sectors[i.sector],o=e.holding||e.home,l=a.ring_km?Math.min(a.ring_km+40,Math.max(0,Fn(a,o)-20)):70,c=Va(a,o,l);return Fn(c,i)>r.range_km*.9&&(c=Va(i,o,r.range_km*.88)),{centre:c,radius:t1,profile:s}}function tu(n,e){return[...n.threats,...e?.systems||[]]}function n1(n,e,t){let i=n.meta.posture;return Math.min(.95,n.sectors[e.sector].willingness*i[Math.min(t,i.length-1)])}function i1(n,e,t,i,s,r,a=s.profile){let o=e.periods[r],l=new Set(e.detections.filter(d=>d.sector===i.sector&&d.period<r).map(d=>d.period)).size+(o?.recon.has(t.home.id)?1:0),c=xh(tu(n,o),s.centre,n1(n,i,r),t.susceptibility,l);return{...c,alerts:l,warned:!!o?.recon.has(t.home.id),why:Gg(c),ingress:$g(c.p),hourly:Wg(c.p),killShare:a==="close"?t.close_kill_share??t.kill_share:t.kill_share}}function $M(n,e,t){return{index:n,start:e,end:t,ccd:new Set,denied:new Set,closeDenied:new Set,satDown:new Map,downlink:new Set,comms:new Map,systems:[],baseClosed:new Set,nmc:new Set,ped:!1,surge:new Set,recon:new Set,red:null,white:[]}}function WM(n,e={}){let t=n.seed,i=n.duration,s=n.meta.period_seconds,r=n.meta.periods,a=[...e.orders||[]].sort((S,k)=>S.t-k.t),o=[...e.reports||[]].sort((S,k)=>S.t-k.t),l=[...e.escalations||[]].sort((S,k)=>S.t-k.t),c=n.pirs.map(S=>({...S,baseDeadline:S.deadline,changes:[]})),d=new Map(c.map(S=>[S.id,S])),h={periods:[],events:[],red:[],detections:[],satOutages:[],aircraft:new Map,pirs:c,tips:[],rejected:[]},f=(S,k,P,D,F={})=>h.events.push({id:k+"-"+h.events.length,t:S,side:"white",kind:k,title:P,detail:D,severity:"info",...F}),p=new Map;for(let S of n.assets.filter(zt)){let k=S.route[0],P=k.alt>0;p.set(S.id,{asset:S,phase:P?"holding":"parked",lat:k.lat,lon:k.lon,alt:k.alt,centre:P?{lat:k.lat,lon:k.lon}:null,radius:t1,angle:0,profile:P?"standoff":"close",readyAt:0,order:null,pir:null,route:[],timeline:[],checks:0,nextCheck:1/0,sorties:0,detected:new Set})}let u=[],x=[],g=0,m=0,v=null,y=(S,k)=>{let P=S.timeline.at(-1),D={t:k,phase:S.phase,pir:S.pir?.id||null,profile:S.profile,order:S.order?.id||null,readyAt:S.readyAt,eta:S.eta??null,damaged:!!S.damaged};(!P||["phase","pir","profile","order","readyAt","damaged"].some(F=>P[F]!==D[F]))&&S.timeline.push(D)},b=(S,k)=>{let P=S.route.at(-1);P&&P.t===k?Object.assign(P,{lat:S.lat,lon:S.lon,alt:S.alt}):S.route.push({t:k,lat:S.lat,lon:S.lon,alt:S.alt})},_=(S,k)=>{let P=n.pirs.find(oe=>oe.sector===S)||{sector:S,...n.sectors[S]},D=n.assets.find(oe=>oe.profiles.close&&!oe.profiles.standoff),F=n.assets.find(oe=>oe.profiles.standoff),B=v.index,U=n1(n,P,B),H=(oe,Ee)=>eu(n,oe,oe.holding||oe.home,{...P,lat:n.sectors[S].lat,lon:n.sectors[S].lon},Ee).centre,Y=tu(n,{systems:v.systems.filter(oe=>oe!==k)}),ve=tu(n,v),X=(oe,Ee)=>oe?qg(xh(Y,H(oe,Ee),U,oe.susceptibility).p,xh(ve,H(oe,Ee),U,oe.susceptibility).p):"not applicable";return{risk_change:X(D,"close"),standoff_change:X(F,"standoff")}};function M(S,k){let P=[],D=(X,oe)=>P.push({obs_id:`OBS-${S+1}-${String(P.length+1).padStart(2,"0")}`,kind:X,...oe}),F=Object.values(n.sectors).sort((X,oe)=>X.id<oe.id?-1:1);for(let X of F)X.defended&&D("own_sector",{sector:X.id,name:X.name});let B={},U={};for(let X of n.pirs)B[X.sector]=Math.min(B[X.sector]??9,X.priority),X.issued-s<k+s&&X.deadline>k&&(U[X.sector]=Math.min(U[X.sector]??9,X.priority));for(let X of Object.keys(B).sort())D("own_activity",{sector:X,name:n.sectors[X].name,active:X in U,sensitivity:(X in U?U[X]:B[X])===1&&(X in U||!Object.keys(U).length)?"high":"routine",note:"own force activity that higher command wants concealed"});let H=[...new Set(n.assets.filter(zt).map(X=>X.home.id))].sort(),Y=Object.keys(U).length?Object.keys(U):Object.keys(B);for(let X of H)D("known_airfield",{base:X,name:n.bases[X].name,nearness:Math.round(Math.max(0,...Y.map(oe=>1-Fn(n.bases[X],n.sectors[oe])/3500))*100)/100});for(let X of[...v.recon].sort()){let oe=[...p.values()].filter(j=>j.asset.home.id===X&&j.phase==="parked"&&j.readyAt<=k),Ee=F.filter(j=>oe.some(Z=>Fn(Z.asset.home,j)<=Z.asset.speed_kmh*5)).map(j=>j.id);D("base_recon",{base:X,name:n.bases[X].name,ready:oe.map(j=>j.asset.roster.type.split(" (")[0]).sort(),reach:Ee})}let ve=[];for(let X of n.satellites.filter(Pn))for(let oe of F){let Ee=X.sensor==="EO",j=null,Z=0;for(let W of Gi(n,X,oe)){if(W.start<k||W.start>=k+s||h.satOutages.some(Oe=>Oe.sat===X.id&&W.start>Oe.passEnd&&W.start<Oe.until))continue;let de=Yd(n,X,oe,W.tca);if(!de.ok||de.dark)continue;Z++;let he=Ee?hr(dr(n.weather,oe.lat,oe.lon,W.tca/3600),de.elevation,n.weather.cloud_aspect):1,Re=$n(de.gsd),be=(Ee?{very_high:1.1,high:1,medium:.85}:{very_high:1,high:1,medium:.95})[Re]||.6,Ae=X.national?0:n.meta.commercial_latency_hours*3600,K=Math.max(.25,Math.min(1,(i-W.end-Ae)/(3*3600))),xe=be*(Ee?.3+.7*he:1)*K,ge=Ee?Yp(n.asat,oe,ds(X.route,W.tca)):jp(n.asat,oe),Ce=ge.parts[0],z=Ce?Ce.p/Ce.siteP:0,Ve=z>=GM?{site:Ce.id,name:Ce.name,p:Ce.p,share:Math.round(z*100)/100}:null;(!j||xe>j.threat+1e-9)&&(j={x:W,look:de,clear:he,threat:xe,counter:Ve,useful:K})}j&&ve.push({asset:X.id,asset_type:X.type,sector:oe.id,time:Se(j.x.start),sensor:X.sensor,national:!!X.national,start:j.x.start,end:j.x.end,elevation:Math.round(j.look.elevation),gsd:Math.round(j.look.gsd*100)/100,clear:Math.round(j.clear*100)/100,threat:Math.round(j.threat*1e3)/1e3,useful:Math.round(j.useful*100)/100,passes:Z,counter:j.counter,note:"public orbital geometry; tasking unknown"})}for(let X of ve.sort((oe,Ee)=>oe.start-Ee.start||(oe.asset<Ee.asset?-1:1)))D("public_pass",X);for(let X of h.detections)X.period<S&&n.sectors[X.sector].defended&&D("aircraft_detection",{asset_type:X.type,sector:X.sector,turn_detected:X.period+1});D("known_infrastructure",{channel:"PRIMARY"});for(let X of[...new Set(o.filter(oe=>oe.t<k&&oe.channel&&oe.action!=="WITHHOLD").map(oe=>oe.channel))].sort())D("comms_observed",{channel:X});for(let X of[...v.comms.keys()].sort())D("link_silent",{channel:X,name:n.comms.channels[X]?.name||X});for(let X of x)D("own_history",X);return{turn:S+1,max_turn:r,budget:n.meta.red_budget,seed:t,observations:P}}function R(S,k,P,D){let F={period:S,t:k,estimate:Zp(n.doctrine,P),moves:[],observations:P.observations.length};for(let B of D){let U=P.observations.find(Y=>Y.obs_id===B.provenance),H={...B,label:n.doctrine.moves[B.type].label,effect:""};if(B.type==="DECEPTION")v.ccd.add(B.target),H.effect=`Camouflage, concealment and deception over ${n.sectors[B.target].name} until ${Se(k+s)}.`;else if(B.type==="DOWNLINK_DEGRADATION")v.downlink.add(B.target),H.effect=`${B.target} downlink jammed until ${Se(k+s)}.`;else if(B.type==="SAT_INTERRUPTION"){let Y=n.satellites.find(Ee=>Ee.id===B.target),ve=Math.min(i,U.start+n.meta.sat_disable_hours*3600),X=U.counter;h.satOutages.push({sat:B.target,kind:Y.sensor==="EO"?"dazzle":"jam",from:U.start,passEnd:U.end,until:ve,sector:U.sector,site:X?.site||null,siteName:X?.name||null}),H.effect=`${B.target} ${Y.sensor==="EO"?"dazzled":"jammed"} on its ${Se(U.start)} pass${X?" by the "+X.name:""}; payload offline until ${Se(ve)}.`;let oe=pr(n.narratives.SAT_INTERRUPTION?.[Y.sensor],Ee=>Ee.fx===(Y.sensor==="EO"?"dazzle":"jam"));f(U.end,"sat_interrupted",`${Y.name}: payload offline`,`${oe?.text||""} ${Y.name} is unavailable until ${Se(ve)}.`.trim(),{severity:"major",asset:Y.id,end:ve,site:X?.site||null})}else if(B.type==="COMMS_DISRUPTION"){let Y=n.comms.channels[B.target],ve=Y.disruptions||[],X=ve[Math.floor(Kn(t,`comms:${S}:${B.target}`)*ve.length)]||{title:"Channel disrupted",how:"",effect:"",restore:""};v.comms.set(B.target,{...X,source:"red"}),H.effect=`${Y.name} down until ${Se(k+s)}: ${X.title}.`,f(k+600,"comms_down",`J6: ${Y.name} down`,`${X.title}. ${X.how} ${X.effect} The ${Y.name.toLowerCase()} is down until ${Se(k+s)}.`,{severity:"major",channel:B.target,end:k+s})}else if(B.type==="AIRBORNE_DENIAL"){v.denied.add(B.target);let Y=n.narratives.AIRBORNE_DENIAL||[],ve=Y[Math.floor(Kn(t,`deny:${S}:${B.target}`)*Y.length)];H.effect=`Airspace over ${n.sectors[B.target].name} closed to ISR aircraft until ${Se(k+s)}.`,f(k+300,"airspace_closed",`J2: air-defence closure over ${n.sectors[B.target].name}`,`${ve?.text||""} Any aircraft holding an orbit for ${n.sectors[B.target].name} will be turned away until ${Se(k+s)}. Satellites are unaffected.`.trim(),{severity:"major",sector:B.target,end:k+s})}else u.push({type:B.type,target:B.target,period:S+1}),H.effect="Ordered now; in force next period.";x.push({action:B.type,target:B.target,turn_used:S+1}),F.moves.push(H)}v.red=F,h.red.push(F)}function I(S,k){v=$M(S,k,k+s),h.periods.push(v);for(let F of u.filter(B=>B.period===S)){if(F.type==="UAS_RECON"){v.recon.add(F.target),f(k+120,"counter_recon","J2: OPFOR reconnaissance UAS off your airfield",`A PLA WZ-7 high-altitude, long-endurance (HALE) reconnaissance UAS held an orbit off ${n.bases[F.target].name} last period with line of sight to the flight line. Assess that OPFOR has observed aircraft readiness at that base: air defences facing sorties from there are at a raised alert state this period.`,{severity:"moderate",base:F.target,end:k+s});continue}let B={FIGHTER_CAP:"CAP",SAM_REDEPLOY:"SAM_MOVE",SURFACE_PICKET:"PICKET"}[F.type],U=n.event_systems[B];if(!U)continue;let H=n.sectors[F.target],Y={id:`${B}-${F.target}-${S+1}`,name:U.name,kind:U.kind,range_km:U.range_km,pk:U.pk,readiness:U.readiness,lat:H.lat+(U.dlat||0),lon:H.lon+(U.dlon||0),event:!0,sector:F.target,until:k+s};v.systems.push(Y),f(k+120,"threat",U.title,`${Se(k)}. `+Kg(Jg(U.text,{sector:H.name,..._(F.target,Y)})),{severity:"major",sector:F.target,end:k+s})}for(let F of n.white_events.filter(B=>B.period===S)){let B=F.effect,U=F.candidates,H={},Y=!0;if(B.comms_down){let X=n.comms.channels[B.comms_down];v.comms.set(B.comms_down,{title:F.title,how:"",effect:"",restore:"",source:"white",cause:B.cause}),H.channel=X.name.toLowerCase()}else if(B.asset_down?.kind==="sat"){let X=pr(U.assets,Ee=>!v.satDown.has(Ee)&&!h.satOutages.some(j=>j.sat===Ee&&j.until>k)),oe=n.satellites.find(Ee=>Ee.id===X);oe&&(v.satDown.set(X,{why:B.asset_down.why,until:k+s}),Object.assign(H,{asset:oe.name,asset_type:oe.type})),Y=!!oe}else if(B.asset_down?.kind==="air"){let X=pr(U.assets,oe=>p.get(oe)?.phase==="parked"&&p.get(oe).readyAt<=k);if(X){let oe=p.get(X);v.nmc.add(X),oe.readyAt=k+s,Object.assign(H,{asset:oe.asset.name,asset_type:oe.asset.roster.type})}Y=!!X}else if(B.base_closed){let X=pr(U.bases,oe=>[...p.values()].some(Ee=>Ee.asset.home.id===oe&&Ee.phase!=="lost"));X&&(v.baseClosed.add(X),H.base=n.bases[X].name),Y=!!X}else if(B.latency?.vendor_pick){let X=n.satellites.find(oe=>oe.id===pr(U.assets,Ee=>n.satellites.some(j=>j.id===Ee)));X&&(v.surge.add(X.id),Object.assign(H,{asset:X.name,asset_type:X.type,latency:"two hours"})),Y=!!X}else if(B.latency)v.ped=!0;else if("deadline_shift"in B){let X=d.get(pr(U.pirs,oe=>{let Ee=d.get(oe);return Ee.issued<=k&&Ee.deadline-s>k&&!o.some(j=>j.pir===oe&&j.t<k&&j.action!=="ESCALATE")}));X&&(X.deadline-=s,X.changes.push({t:k,deadline:X.deadline,why:"brief"}),Object.assign(H,{pir:X.id,deadline:Se(X.deadline)})),Y=!!X}else if(B.close_denied){let X=pr(U.sectors,oe=>n.sectors[oe]);v.closeDenied.add(X),H.sector=n.sectors[X].name}else if(B.partner_report){let X=d.get(pr(U.pirs,oe=>d.get(oe).issued<=k&&d.get(oe).deadline>k));X&&(h.tips.push({t:k+180,pir:X.id,text:B.partner_report}),Object.assign(H,{pir:X.id,sector:n.sectors[X.sector].name})),Y=!!X}if(!Y)continue;let ve=Jg(F.text.replace("turn {deadline}","{deadline}").replace("{latency} period after collection instead of two","{latency} after collection instead of six hours").replace(/this period/g,`until ${Se(k+s)}`).replace(/one period late/g,"six hours late"),H);v.white.push({...F,values:H}),f(k+180,"white_event",F.title,`${Se(k)}. `+Kg(ve),{severity:F.kind==="support"?"info":"moderate",key:F.key,end:k+s,tag:F.tag})}let P=M(S,k);R(S,k,P,Zg(n.doctrine,P));let D=bl(n,S);f(k,"metoc",`METOC: period ${S+1}`,`${D.pattern}. Winds aloft ${D.wind}.`,{brief:D,period:S}),S===0&&f(0,"inject","J2: Operation CORAL SENTRY",`${Se(0)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues ${c.filter(F=>F.issued===0).map(F=>F.id).join(", ")}. Report by each requirement's latest time information is of value (LTIOV).`,{severity:"major"}),S===r-1&&f(k,"inject","J2: final reporting period",`${Se(k)}. Final reporting period. At ${Se(i)} the Commander decides whether to move U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report.`,{severity:"major"})}function w(S,k,P){let D=d.get(k.pir),F=S.asset;if(!D||!F.profiles[k.profile]||D.issued>k.t)return"unknown requirement";if(v.closeDenied.has(D.sector)&&k.profile==="close")return"stand-off restriction";if(S.phase==="parked"){if(P<S.readyAt)return"not ready";if(v.baseClosed.has(F.home.id))return"airfield closed";S.sorties++,f(P,"launch",`${F.name} airborne`,`${F.roster.type} launched from ${F.home.name} for ${D.id}, ${D.title}.`,{side:"blue",asset:F.id,pir:D.id})}else if(!["transit","station","hold","holding","rtb"].includes(S.phase)||S.damaged)return"unavailable";let B=eu(n,F,S,D,k.profile);return Object.assign(S,{phase:"transit",order:k,pir:D,profile:k.profile,centre:B.centre,radius:B.radius,entry:Va(B.centre,S,B.radius),checks:0,nextCheck:1/0}),S.eta=P+Fn(S,S.entry)/F.speed_kmh*3600,null}function E(S,k,P,D){let F=S.asset,B=Kn(t,`kill:${S.order.id}:${D}`)<P.killShare,U=n.sectors[S.pir.sector].name,H=P.parts[0];if(B){let Y=n.narratives.ENGAGED?.[0]?.text||"";Object.assign(S,{phase:"lost",lostAt:k,alt:0,nextCheck:1/0}),f(k,"aircraft_lost",`${F.name} shot down`,`${F.roster.type} shot down by OPFOR air defences over ${U} (${H.name}; period risk ${Wt(P.p)}). Airframe lost for the rest of the exercise. ${Y}`,{severity:"critical",side:"blue",asset:F.id,pir:S.pir.id,risk:P})}else{let Y=n.narratives.DAMAGED?.[0]?.text||"";Object.assign(S,{phase:"rtb",damaged:!0,nextCheck:1/0}),f(k,"aircraft_damaged",`${F.name} mission-killed`,`${F.roster.type} damaged by OPFOR air defences over ${U} (${H.name}; period risk ${Wt(P.p)}). ${Y} It will be in repair for ${n.meta.repair_hours} hours after it lands.`,{severity:"critical",side:"blue",asset:F.id,pir:S.pir.id,risk:P})}}function A(S,k){let P=S.asset,D=P.speed_kmh*Jp/3600;if(S.phase==="lost"||((S.phase==="turnaround"||S.phase==="repair")&&k>=S.readyAt&&(S.phase="parked",S.damaged=!1),!["transit","station","hold","holding","rtb"].includes(S.phase)))return;let B=S.pir&&n.sectors[S.pir.sector],U=S.pir&&(v.denied.has(S.pir.sector)||v.closeDenied.has(S.pir.sector)&&S.profile==="close");if(S.phase==="station"&&U?(S.phase="hold",S.nextCheck=1/0,S.holdAt=Va(B,P.holding||P.home,B.ring_km+90),f(k,"turned_away",`${P.name} turned away`,v.denied.has(S.pir.sector)?`${P.roster.type} orbit for ${S.pir.id} denied by the OPFOR air-defence closure over ${B.name}; holding outside the ring until ${Se(v.end)}.`:`${P.roster.type} withdrew from its close orbit over ${B.name} under the J3 stand-off restriction; holding until ${Se(v.end)}.`,{severity:"major",side:"blue",asset:P.id,pir:S.pir.id}),B.defended&&L(S,v.index)):S.phase==="hold"&&!U&&(S.phase="transit"),S.alt=Math.min(P.cruise_alt_km,S.alt+P.cruise_alt_km*Jp/600),S.phase==="transit"||S.phase==="hold"||S.phase==="rtb"){let H=S.phase==="rtb"?P.home:S.phase==="hold"?S.holdAt:S.entry;if(Fn(S,H)>D)Object.assign(S,Va(S,H,D));else if(Object.assign(S,{lat:H.lat,lon:H.lon}),S.phase==="rtb"){let ve=S.damaged;Object.assign(S,{phase:ve?"repair":"turnaround",alt:0,pir:null,order:null,readyAt:k+(ve?n.meta.repair_hours:P.turnaround_hours)*3600}),f(k,"landed",`${P.name} recovered`,`${P.roster.type} landed at ${P.home.name}; ${ve?"in repair":"turning round"} until ${Se(S.readyAt)}.`,{side:"blue",asset:P.id})}else if(S.phase==="transit"){if(U)return S.phase="station",A(S,k);S.phase="station",S.arrivedAt=k,S.angle=hl(S.centre,S),S.eta=null,S.ingress=!0,S.nextCheck=k+120+Math.floor(600*Kn(t,`delay:${S.order.id}:${S.checks}`)),f(k,"on_station",`${P.name} on station`,`${P.roster.type} established its ${S.profile==="close"?"close":"stand-off"} orbit for ${S.pir.id}, ${S.pir.title}.`,{side:"blue",asset:P.id,pir:S.pir.id})}}else S.angle=(S.angle+D/S.radius*180/Math.PI)%360,Object.assign(S,Ha(S.centre,S.angle,S.radius));if(S.phase==="station"&&(B.defended&&L(S,v.index),k>=S.nextCheck)){let H={centre:S.centre,profile:S.profile},Y=i1(n,h,P,S.pir,H,v.index),ve=S.checks++,X=S.ingress?Y.ingress:Y.hourly;S.nextCheck=(S.ingress?S.arrivedAt:S.nextCheck)+3600,S.ingress=!1,Y.p>0&&Kn(t,`engage:${S.order.id}:${ve}`)<X&&E(S,k,Y,ve)}}function L(S,k){let P=S.pir.sector+":"+k;S.detected.has(P)||(S.detected.add(P),h.detections.push({sector:S.pir.sector,period:k,asset:S.asset.id,type:S.asset.roster.type}))}for(let S=0;S<=i;S+=Jp){for(S%s===0&&S<i&&I(S/s,S);m<l.length&&l[m].t<=S;){let k=l[m++],P=d.get(k.pir);P&&P.deadline+s<=i&&(P.deadline+=s,P.escalated=k.t,P.changes.push({t:k.t,deadline:P.deadline,why:"escalated"}))}for(;g<a.length&&a[g].t<=S;){let k=a[g++],P=p.get(k.asset);if(!P||P.phase==="lost")continue;if(k.rtb){["transit","station","hold","holding"].includes(P.phase)&&(P.phase="rtb",P.nextCheck=1/0,f(S,"rtb",`${P.asset.name} returning to base`,`${P.asset.roster.type} is recovering to ${P.asset.home.name}.`,{side:"blue",asset:P.asset.id}));continue}let D=w(P,k,S);D&&h.rejected.push({order:k.id,why:D})}for(let k of p.values())A(k,S),y(k,S),b(k,S)}for(let S of c)f(S.issued,"pir_issued",`New requirement \xB7 ${S.id}`,S.inject_text||`${S.id}: ${S.question} LTIOV: ${Se(S.baseDeadline)}.`,{pir:S.id,severity:S.priority===1?"major":"info"}),f(S.deadline,"pir_deadline",`LTIOV \xB7 ${S.id}`,`The latest time information is of value for ${S.id} has passed.`,{pir:S.id,severity:"moderate"});for(let S of h.tips)f(S.t,"tip",`Tipper \xB7 ${S.pir}`,`${S.text}. Low confidence, single source: a tipper, not imagery.`,{pir:S.pir});h.events.sort((S,k)=>S.t-k.t);for(let S of p.values())h.aircraft.set(S.asset.id,{asset:S.asset,route:S.route,timeline:S.timeline,lostAt:S.lostAt??null,sorties:S.sorties});return h}var Kg=n=>n.charAt(0).toUpperCase()+n.slice(1);function en(n,e,t){let i=n.aircraft.get(e);if(!i)return null;let s=i.timeline[0];for(let a of i.timeline){if(a.t>t)break;s=a}let r=i.lostAt!=null&&t>=i.lostAt;return{...s,...ds(i.route,t),lost:r,airborne:!r&&["transit","station","hold","holding","rtb"].includes(s.phase)}}function Un(n,e,t){let i=n.pirs.find(r=>r.id===e);if(!i)return null;let s=i.baseDeadline;for(let r of i.changes)r.t<=t&&(s=r.deadline);return{...i,deadline:s,escalated:i.escalated!=null&&i.escalated<=t}}function Ii(n,e){return n.pirs.filter(t=>t.issued<=e).map(t=>Un(n,t.id,e))}function pi(n,e,t,i){let s=e.periods[fi(n,i)],r=e.satOutages.find(o=>o.sat===t.id&&i>o.passEnd&&i<o.until);if(r)return{down:!0,why:r.kind==="dazzle"?"Focal plane safed after laser dazzle":"Radar payload offline after jamming",until:r.until,code:"offline"};let a=s.satDown.get(t.id);return a?{down:!0,why:a.why==="manoeuvre"?"Collision-avoidance manoeuvre":"Re-tasked to a national requirement outside the theater",until:a.until,code:a.why}:s.downlink.has(t.id)?{down:!0,why:"Downlink jammed: no connection to the satellite",until:s.end,code:"downlink"}:{down:!1}}function wl(n,e,t,i,s){let r=e.satOutages.find(l=>l.sat===t.id&&s.end>=l.from&&s.start<=l.passEnd&&(!l.sector||l.sector===i.sector));if(r)return{[r.kind]:1,source:r.siteName||"OPFOR counter-space action",site:r.site,ordered:!0};let a=`asat:${t.id}:${i.key}:${s.start}`;if(t.sensor==="EO"){let l=Yp(n.asat,i,ds(t.route,s.tca));return l.p>0&&Kn(n.seed,a)<l.p?{dazzle:.55+.45*Math.max(...l.parts.map(c=>c.falloff)),source:l.parts[0].name,site:l.parts[0].id,risk:l}:{risk:l}}let o=jp(n.asat,i);return o.p>0&&Kn(n.seed,a)<o.p?{jam:.6+.4*Math.max(...o.parts.map(l=>l.falloff)),source:o.parts[0].name,site:o.parts[0].id,risk:o}:{risk:o}}var qM=n=>n>=.93?4:n>=.85?3:n>=.7?2:1,XM=["north","north-east","east","south-east","south","south-west","west","north-west"],Qg=n=>XM[Math.round((n%360+360)%360/45)%8];function vh(n,e,t,i){i=Math.max(0,Math.min(n.duration,i));let s=fi(n,i),r=e.periods[s];if(t.kind==="asat_laser"){let u=null,x=null,g=Ii(e,i);for(let v of n.satellites){if(v.sensor!=="EO"||!Pn(v))continue;let y=Vi(t,ds(v.route,i));if(!(y.elevation<mh)&&((!u||y.elevation>u.elevation)&&(u={sat:v.id,name:v.name,elevation:y.elevation,bearing:y.azimuth}),!pi(n,e,v,i).down))for(let b of g){let _=Gi(n,v,b).find(R=>i>=R.start&&i<=R.end),M=_&&wl(n,e,v,b,_);M?.dazzle&&M.site===t.id&&(!x||M.dazzle>x.strength)&&(x={sat:v.id,name:v.name,pir:b.id,strength:M.dazzle,ordered:!!M.ordered,until:_.end,elevation:y.elevation,bearing:y.azimuth})}}x&&(u={sat:x.sat,name:x.name,elevation:x.elevation,bearing:x.bearing});let m=x?`Beam on: dazzling ${x.name} on its pass over ${x.pir} until ${Se(x.until).slice(3)}`+(x.ordered?", on the commander's order.":"."):u?`Tracking ${u.name}, ${Math.round(u.elevation)}\xB0 up to the ${Qg(u.bearing)}. Beam off.`:"No optical satellite above its horizon mask. Domes parked.";return{kind:"laser",tracking:u,firing:x,text:m,alert:!!x}}if(t.kind==="asat_jammer"){let u=null;for(let x of n.satellites)if(!(x.sensor==="EO"||!Pn(x)||pi(n,e,x,i).down))for(let g of Ii(e,i)){let m=Gi(n,x,g).find(y=>i>=y.start&&i<=y.end),v=m&&wl(n,e,x,g,m);v?.jam&&v.site===t.id&&(u={sat:x.id,name:x.name,pir:g.id,until:m.end,ordered:!!v.ordered})}return{kind:"jammer",jamming:u,alert:!!u,text:u?`Jamming ${u.name} on its pass over ${u.pir} until ${Se(u.until).slice(3)}.`:"Not radiating against a pass."}}let a=t.sector?[t.sector]:Object.values(n.sectors).filter(u=>u.defended&&Fn(t,u)<=t.range_km).map(u=>u.id),o=Math.max(0,...a.map(u=>new Set(e.detections.filter(x=>x.sector===u&&x.period<s).map(x=>x.period)).size)),l=i>=r.start+120?[...r.recon].sort():[],c=gh(t,o),d=qM(c),h=l.length?gh(t,o+1):null,f=null;for(let u of n.assets){if(!zt(u))continue;let x=en(e,u.id,i);if(!x?.airborne)continue;let g=Fn(t,x);g<=t.range_km&&(!f||g<f.distanceKm)&&(f={asset:u.id,name:u.name,distanceKm:g,bearing:hl(t,x)})}let p=`Readiness ${c.toFixed(2)}: ${d} of 4 launchers erected`+(o?`, alerted by ISR flights over its sector in ${o} earlier period${o>1?"s":""}.`:", its standing state.")+(h!=null&&h>c?` Forewarned by reconnaissance of ${l.map(u=>n.bases[u].name).join(" and ")}: ${h.toFixed(2)} against sorties from there.`:"")+(f?` Engagement radar on ${f.name}, ${Math.round(f.distanceKm)} km to the ${Qg(f.bearing)}.`:" No aircraft in its envelope.");return{kind:"sam",readiness:c,erected:d,flights:o,warned:l,forewarned:h,tracking:f,text:p,alert:o>0||!!f}}function nu(n,e,t,i,s){let r=e.periods[fi(n,s)],a=s/3600,o,l={};if(Pn(t)){let h=pi(n,e,t,s);if(h.down)return{ok:!1,reason:h.code,detail:h.why,until:h.until};if(o=Yd(n,t,i,s),!o.ok)return o;let f=Gi(n,t,i).find(u=>s>=u.start&&s<=u.end),p=f?wl(n,e,t,i,f):{};l={pass:f,dazzle:p.dazzle||0,jam:p.jam||0,source:p.source,commercial:!t.national,latency:t.national?r.ped&&t.sensor==="SAR"?n.meta.period_seconds:0:(r.surge.has(t.id)?2:n.meta.commercial_latency_hours)*3600}}else{let h=en(e,t.id,s);if(!h||h.lost)return{ok:!1,reason:"lost"};if(!h.airborne)return{ok:!1,reason:"ground"};if(h.damaged)return{ok:!1,reason:"damaged",detail:"Sensor turret lost to battle damage"};if(fh(n.weather,h.lat,h.lon,a))return{ok:!1,reason:"weather",detail:"Severe convection: the aircraft cannot hold a stable orbit here"};if(o=Tp(n,t,h,h.profile,{...i,isar_target:i.isar_identifies},s),!o.ok)return o;l={dazzle:0,jam:0,latency:0,phase:h.phase}}let c=dr(n.weather,i.lat,i.lon,a),d=Bt(o.mode);return{...o,...l,niirs:Xd(o.gsd),cloud:d?0:c,cloudField:c,cflos:d?1:hr(c,o.elevation,n.weather.cloud_aspect),ccd:!d&&r.ccd.has(i.sector)&&i.deceivable}}function ja(n,e,t,i){let s=[];for(let r of Ii(e,i)){let a=nu(n,e,t,r,i);a.ok&&s.push({pir:r,look:a})}return s}var e1=["PRIMARY","ALTERNATE","COURIER"];function Yr(n,e,t){let i=e.periods[fi(n,t)],s=r=>{let a=e1.indexOf(r);return a<0?e1.length:a};return Object.entries(n.comms.channels).sort(([r],[a])=>s(r)-s(a)||(r<a?-1:1)).map(([r,a])=>{let o=i.comms.get(r);return{id:r,name:a.name,bearer:a.bearer,desc:a.desc,delay:(a.delay||0)*n.meta.period_seconds,up:!o,until:o?i.end:null,cause:o?.title||""}})}function bh(n,e,t,i,s){let r=en(e,t.id,s),a=fi(n,s),o=e.periods[a];return Object.entries(t.profiles).sort(([l],[c])=>l<c?1:-1).map(([l,c])=>{let d=eu(n,t,r,i,l),h=Math.max(0,Fn(r,d.centre)-d.radius),f=s+h/t.speed_kmh*3600,p=fi(n,Math.min(f,n.duration-1)),u=i1(n,e,t,i,d,a,l),x=l==="close"?Ha(d.centre,0,d.radius):d.centre,g=Tp(n,t,{...x,alt:t.cruise_alt_km},l,{...i,isar_target:i.isar_identifies},Math.min(f,n.duration)),m=null;r.lost?m="Aircraft lost":r.damaged?m="Mission-killed: recovering for repair":r.phase==="turnaround"||r.phase==="repair"||r.phase==="parked"&&r.readyAt>s?m=`Not ready until ${Se(r.readyAt)}`:r.phase==="parked"&&o.baseClosed.has(t.home.id)?m=`${t.home.name} is closed until ${Se(o.end)}`:o.closeDenied.has(i.sector)&&l==="close"?m=`J3 stand-off restriction over ${n.sectors[i.sector].name} until ${Se(o.end)}`:g.ok||(m=g.reason==="horizon"?"Target below the horizon from this orbit":"Target out of sensor range from this orbit");let v=null;if(g.ok&&!Bt(g.mode)){let y=1;for(let b=0;b<4;b++)y*=1-hr(dr(n.weather,i.lat,i.lon,Math.min(24,f/3600+b)),g.elevation,n.weather.cloud_aspect);v={first:hr(dr(n.weather,i.lat,i.lon,f/3600),g.elevation,n.weather.cloud_aspect),fourHours:1-y}}return{profile:l,label:c.label,station:d,distanceKm:h,eta:f,late:f>=i.deadline,risk:u,look:g,blocked:m,denied:e.periods[p]?.denied.has(i.sector)&&p===a,cloud:v,severe:fh(n.weather,x.lat,x.lon,f/3600)}})}var Kp=()=>({v:1,orders:[],shots:[],reports:[],escalations:[],seq:0}),YM=n=>"watchfloor.sentry.v1."+JSON.stringify([n.id,n.seed,n.epoch]),Qp=new Map;function iu(n,e=globalThis.localStorage){let t=YM(n);if(Qp.has(t)){let r=Qp.get(t);return r.world=n,r}let i=Kp();try{let r=JSON.parse(e?.getItem(t));r?.v===1&&Array.isArray(r.orders)&&(i={...Kp(),...r})}catch{}let s={world:n,log:i,revision:0,persistent:!0,_sim:null,_simRevision:-1,get sim(){return this._simRevision!==this.revision&&(this._sim=WM(this.world,this.log),this._simRevision=this.revision),this._sim},save(r=!0){r&&this.revision++;try{e?.setItem(t,JSON.stringify(this.log)),this.persistent=!!e}catch{this.persistent=!1}},nextId(r){return r+"-"+String(++this.log.seq).padStart(3,"0")},order(r,a,o,l){let c={id:this.nextId("ORD"),t:l,asset:r,pir:a,profile:o};this.log.orders.push(c),this.save();let d=this.sim.rejected.find(h=>h.order===c.id);return d?(this.log.orders.pop(),this.save(),{ok:!1,why:d.why}):{ok:!0,order:c}},recall(r,a){this.log.orders.push({id:this.nextId("ORD"),t:a,asset:r,rtb:!0}),this.save()},escalate(r,a){let o=_l(this.world,this,r,a);return o.ok?(this.log.escalations.push({pir:r,t:a}),this.save(),{ok:!0}):o},addShot(r){return this.log.shots.push(r),this.save(!1),r},updateShot(r,a){let o=this.log.shots.find(l=>l.id===r);return o&&(Object.assign(o,a),this.save(!1)),o},fileReport(r){return this.log.reports.push(r),this.save(),r},reset(){this.log=Kp(),this.save()}};return Qp.set(t,s),s}function Wi(n,e,t){return n.log.shots.filter(i=>i.t<=e&&(!t||i.pir===t))}var ui=(n,e)=>!n.bumped&&n.availableAt<=e;function us(n,e,t){return n.log.reports.map((i,s)=>[i,s]).filter(([i])=>i.t<=e&&(!t||i.pir===t)).sort((i,s)=>s[0].t-i[0].t||s[1]-i[1]).map(([i])=>i)}function _l(n,e,t,i){let s=Un(e.sim,t,i),r=n.meta.period_seconds,a=e.log.escalations.filter(o=>o.t<=i).length;return s?a>=n.meta.escalations?{ok:!1,why:"No escalations left this exercise"}:e.log.escalations.some(o=>o.pir===t)?{ok:!1,why:`${t} has already been escalated once`}:i>=s.deadline?{ok:!1,why:"The latest time of value has passed"}:i<s.deadline-r?{ok:!1,why:"Escalation answers a deadline you cannot meet: it opens in the requirement's final reporting period"}:s.deadline+r>n.duration?{ok:!1,why:"No reporting period remains, so an extension cannot be granted"}:{ok:!0,left:n.meta.escalations-a}:{ok:!1,why:"Unknown requirement"}}function qi(n,e,t,i){let s=Un(e.sim,t,i),r=Wi(e,i,t),a=us(e,i,t).filter(c=>c.action!=="ESCALATE"),o=a[0],l=o?o.action==="WITHHOLD"?"withheld":o.delivery.status==="delivered"&&o.delivery.at<=i?"reported":o.delivery.status==="delivered"?"in transit":"not delivered":i>=s.deadline?"expired":"open";return{pir:s,shots:r,held:r.filter(c=>ui(c,i)),pending:r.filter(c=>!c.bumped&&c.availableAt>i),reports:a,latest:o,status:l}}var jM={task:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},ms=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${jM[n]}"/></svg>`,Xn=(n,e,t=ms(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function s1(n,{source:e,sourceType:t,mode:i,onExit:s,onShutter:r,onCycle:a,onTime:o,onSource:l,onEarth:c,onTask:d}){let h=document.activeElement,f=document.createElement("section");f.className="wf-camera",f.tabIndex=-1,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","Sensor console"),f.innerHTML=`
    <canvas aria-label="Sensor picture. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-bar">
      ${Xn("exit","Back to the map (Esc)",ms("exit")+"<span>Map</span>")}
      ${Xn("source","Choose another collector","<b></b><span></span>"+ms("source"))}
      ${c?Xn("earth","Wide view from the collector",ms("earth")+"<span>Wide</span>"):""}
      ${d?Xn("task","Task this aircraft",ms("task")+"<span>Task</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-data" aria-live="off"></div>
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${Xn("slower","Slower playback")}${Xn("toggle","Play (P)",ms("play"))}${Xn("faster","Faster playback")}<span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${Xn("plus","Zoom in (+)")}
      <div class="cam-scale-track cam-scale"><input type="range" min="1" max="8" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${Xn("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${Xn("prev","Previous target (\u2190)")}${Xn("next","Next target (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${Xn("grid","Grid (G)")}${Xn("shutter","Take the exposure (Space)","<i></i>")}${Xn("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${ms("film")}<span></span></div>
    <div class="cam-empty" hidden>${ms("iris")}<h2></h2><p></p>${Xn("switch","Choose another collector","Choose another collector"+ms("source"))}</div>
    <div class="cam-flash"></div>`;let p=W=>f.querySelector(W),u=Object.fromEntries([...f.querySelectorAll("button")].map(W=>[W.dataset.action,W])),x=p("canvas"),g=x.getContext("2d",{alpha:!1}),m=p("input"),v=p(".cam-grid"),y=p(".cam-empty"),b=p(".cam-hint"),_=(W,de)=>{W.textContent!==de&&(W.textContent=de)};_(p("[data-action=source] b"),i),_(p("[data-action=source] span"),e),u.source.title=`${e} \xB7 ${t} \xB7 Choose another collector`,u.grid.setAttribute("aria-pressed","false"),n.append(f);let M=new Map,R=window.matchMedia("(pointer:coarse)").matches,I=window.matchMedia("(prefers-reduced-motion: reduce)"),w={frame:null,t:0,playing:!1,rate:1,shots:0,targets:0},E=1,A=0,L=0,S=!1,k=null,P=()=>w.wide?16:8,D=()=>w.wide?w.wideZoom||1:E;function F(){if(k!==null&&(cancelAnimationFrame(k),k=null),S||!w.frame)return;let W={zoom:E,x:A,y:L,width:x.width,height:x.height},de=typeof w.frame=="function"?w.frame(W):w.frame;if(!de)return;if(typeof w.frame=="function")g.drawImage(de,0,0,x.width,x.height);else{let be=Math.max(x.width/de.width,x.height/de.height);g.drawImage(de,(x.width-de.width*be)/2,(x.height-de.height*be)/2,de.width*be,de.height*be)}let he=p(".cam-ruler"),Re=w.metres?.(W);if(he.hidden=!Re,Re){let be=Re*x.width*.18,Ae=[5,10,20,50,100,200,500,1e3,2e3].findLast(K=>K<=be)||5;he.firstChild.style.width=Ae/Re/x.width*100+"%",_(he.lastChild,Ae>=1e3?Ae/1e3+" km":Ae+" m")}}function B(){let W=f.clientWidth,de=f.clientHeight;if(!W||!de)return;let he=Math.min(window.devicePixelRatio||1,Math.sqrt(1920*1200/(W*de))),Re=Math.max(1,Math.round(W*he)),be=Math.max(1,Math.round(de*he));x.width!==Re&&(x.width=Re),x.height!==be&&(x.height=be),F()}function U(){let W=D();u.minus.disabled=W<=1,u.plus.disabled=W>=P(),_(p(".cam-zoom span"),W.toFixed(1)+"\xD7"),m.max=String(P()),m.value=W.toFixed(1),p(".cam-scale-track").style.setProperty("--level",(W-1)/(P()-1)*100+"%"),x.classList.toggle("can-pan",!w.wide&&E>1),u.shutter.disabled=!w.frame||!!w.wide||!w.canShoot}function H(W){if(S)return;let de=w.wide,he=w.playing,Re=!!w.frame;w={...w,...W};let{t:be,rate:Ae,playing:K,frame:xe,wide:ge}=w;f.classList.toggle("is-wide",!!ge),f.classList.toggle("is-waiting",!xe),f.classList.toggle("is-playing",!!K),f.dataset.mode=w.mode||i,_(p("[data-action=source] b"),w.mode||i),_(p(".cam-condition"),xe&&w.condition||"");let Ce=p(".cam-data");Ce.dataset.text!==(w.data||"")&&(Ce.dataset.text=w.data||"",Ce.innerHTML=w.data||""),Ce.hidden=!xe||!w.data;let z=p(".cam-north");z.hidden=!xe||ge||w.north==null,z.hidden||z.style.setProperty("--turn",w.north+"deg");let Ve=p(".cam-assignment");if(Ve.hidden=!w.status,!Ve.hidden){_(p(".cam-flight"),w.status);let Oe=p(".cam-requirement");Oe.hidden=!w.notice,w.notice&&(_(Oe,w.notice),Oe.dataset.mismatch=String(!!w.warn))}if(u.earth&&(u.earth.hidden=!w.canWide,_(p("[data-action=earth] span"),ge?"Target":"Wide"),u.earth.disabled=ge&&!w.targets),y.hidden=!!xe,xe||(_(p(".cam-empty h2"),w.emptyTitle||"No picture"),_(p(".cam-empty p"),w.emptyDetail||"")),u.switch.hidden=!!xe,_(p(".cam-clock small"),K?Ae<0?"Replay":"Live":"Paused"),_(p(".cam-clock time"),sr(be)+" UTC"),_(p(".cam-time span"),Ae+"\xD7"),he!==K){let Oe=K?"Pause (P)":"Play (P)";u.toggle.title=Oe,u.toggle.setAttribute("aria-label",Oe),u.toggle.innerHTML=ms(K?"pause":"play")}_(p(".cam-subject small"),ge?"Wide view":w.targets===1?"1 target in reach":w.targets+" targets in reach"),_(p(".cam-subject strong"),w.target||(w.targets?"Select a target":"No target in reach")),_(p(".cam-count span"),w.shots===1?"1 exposure":w.shots+" exposures"),u.prev.disabled=u.next.disabled=w.targets<(ge?1:2),_(b,xe?ge?w.targets?"Select Target to look at a requirement":"No requirement in reach":w.canShoot?R?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Scroll to zoom \xB7 Space takes the exposure":w.why||"":""),(ge!==de||Re!==!!xe)&&M.clear(),U(),F()}function Y(W,de,he){if(w.wide){c?.(W);return}let Re=E,be=A,Ae=L;E=Number.isFinite(W)?Zt(W,1,8):1;let K=Math.min(.44,(E-1)/2);A=Number.isFinite(de)?Zt(de,-K,K):0,L=Number.isFinite(he)?Zt(he,-K,K):0,U(),!(E===Re&&A===be&&L===Ae)&&k===null&&(k=requestAnimationFrame(()=>{k=null,F()}))}function ve(W,de=0,he=0){if(w.wide){c?.(Zt(W,1,16));return}let Re=Zt(W,1,8)/E;Re!==1&&Y(W,de+(A-de)*Re,he+(L-he)*Re)}function X(){u.shutter.disabled||(I.matches||p(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),r({zoom:E,x:A,y:L,width:x.width,height:x.height}))}let oe={exit:s,task:d,source:l,switch:l,earth:()=>c?.(),shutter:X,prev:()=>a(-1),next:()=>a(1),toggle:()=>o("toggle"),slower:()=>o("slower"),faster:()=>o("faster"),reset:()=>Y(1,0,0),plus:()=>ve(Math.round((D()+(w.wide?1:.5))*10)/10),minus:()=>ve(Math.round((D()-(w.wide?1:.5))*10)/10),grid:()=>{v.hidden=!v.hidden,u.grid.setAttribute("aria-pressed",String(!v.hidden))}};f.addEventListener("click",W=>{let de=W.target.closest("button");!de||de.hidden||de.disabled||(W.detail&&f.focus({preventScroll:!0}),oe[de.dataset.action]?.())}),m.addEventListener("input",()=>ve(m.valueAsNumber)),x.addEventListener("wheel",W=>{W.preventDefault();let de=x.getBoundingClientRect(),he=W.deltaY*(W.deltaMode===1?16:W.deltaMode===2?de.height:1);ve(D()*Math.exp(-he*.003),(W.clientX-de.left)/de.width-.5,(W.clientY-de.top)/de.height-.5)},{passive:!1}),x.addEventListener("pointerdown",W=>{W.button!==0||M.size>=2||(f.focus({preventScroll:!0}),x.setPointerCapture(W.pointerId),M.set(W.pointerId,W))});let Ee=()=>{let[W,de=W]=M.values();return{cx:(W.clientX+de.clientX)/2,cy:(W.clientY+de.clientY)/2,d:Math.hypot(W.clientX-de.clientX,W.clientY-de.clientY)}};x.addEventListener("pointermove",W=>{if(!M.has(W.pointerId))return;let de=Ee();M.set(W.pointerId,W);let he=Ee(),Re=x.getBoundingClientRect();if(w.wide){de.d>1&&ve((w.wideZoom||1)*he.d/de.d);return}let be=de.d>1?Zt(E*he.d/de.d,1,8):E,Ae=(de.cx-Re.left)/Re.width-.5,K=(de.cy-Re.top)/Re.height-.5;Y(be,Ae+(A-Ae)*be/E+(he.cx-de.cx)/Re.width,K+(L-K)*be/E+(he.cy-de.cy)/Re.height)});for(let W of["pointerup","pointercancel","lostpointercapture"])x.addEventListener(W,de=>M.delete(de.pointerId));function j(W){if(W.target!==window&&W.target!==document.body&&W.target!==document&&!f.contains(W.target)||(W.stopPropagation(),W.metaKey||W.altKey||W.ctrlKey))return;if(W.key==="Tab"){let Re=[...f.querySelectorAll("button:enabled,input")].filter(Ae=>Ae.getClientRects().length),be=Re.indexOf(document.activeElement);W.preventDefault(),Re[be<0?W.shiftKey?Re.length-1:0:(be+(W.shiftKey?-1:1)+Re.length)%Re.length]?.focus();return}if(W.key===" "&&W.target.tagName==="BUTTON"||W.target===m&&W.key.startsWith("Arrow"))return;if(W.shiftKey&&!w.wide&&w.frame&&W.key.startsWith("Arrow")){W.preventDefault(),Y(E,A+(+(W.key==="ArrowLeft")-+(W.key==="ArrowRight"))*.03,L+(+(W.key==="ArrowUp")-+(W.key==="ArrowDown"))*.03);return}let de={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[W.key.toLowerCase()];if(!de)return;W.preventDefault();let he=u[de];!he||he.disabled||!he.getClientRects().length||W.repeat&&!["plus","minus"].includes(de)||oe[de]()}let Z=new ResizeObserver(B);return Z.observe(f),B(),H({}),f.focus({preventScroll:!0}),window.addEventListener("keydown",j,!0),{update:H,framing:()=>({zoom:E,x:A,y:L,width:x.width,height:x.height}),reframe:()=>Y(1,0,0),dispose(){if(S)return;S=!0,k!==null&&cancelAnimationFrame(k),Z.disconnect(),window.removeEventListener("keydown",j,!0),M.clear();let W=f.contains(document.activeElement);f.remove(),W&&h?.isConnected&&h.focus({preventScroll:!0})}}}var wh=new Map;function ee(n,e=.6,t=.5,i={}){let s=[n,e,t,JSON.stringify(i)].join();if(!wh.has(s)){let{hide:r,...a}=i,o=new An({color:n,roughness:.82,metalness:0,...a});o.userData.tone={EO:n,SAR:e,IR:t,hide:r||{},opacity:a.opacity??1},wh.set(s,o)}return wh.get(s)}function r1(n){for(let e of wh.values()){let t=e.userData.tone;n==="EO"?e.color.setHex(t.EO):e.color.setScalar(n==="SAR"?t.SAR**1.6:.08+.8*t.IR),e.visible=!t.hide[n]}}var ie={grey:8752533,deck:6975864,light:11120822,dark:3883078,white:15330538,black:1513756,red:11680304,rust:9063226,hatch:10722450,yellow:14264615,blue:3104138,green:4156239,orange:14248479,wood:8018490,camo:6124423,navy:2572894,concrete:10132375,tarmac:5593436,sand:14207395,olive:5988680,tarp:7304536,canvas:13617848},ZM=new es(1,1,1),JM=new Ys(1,1,1,20),KM=new Uo(1,28),QM=new Ui(.78,1,28),Mh=new li(1,20,14);function jr(n,e,t,i,s,r,a,o,l,c=!0){let d=new ft(e,t);return d.position.set(i,s,r),d.scale.set(a,o,l),d.castShadow=c,d.receiveShadow=!0,n.add(d),d}var ue=(n,e,t,i,s,r,a,o=0)=>jr(n,ZM,a,e,o+r/2,t,i,r,s),an=(n,e,t,i,s,r,a=0)=>jr(n,JM,r,e,a+s/2,t,i,s,i);function a1(n,e,t,i,s,r,a,o){let l=jr(n,e,a,t,o,i,s,r,1,!1);return l.rotation.x=-Math.PI/2,l}var _h=(n,e,t,i,s,r)=>a1(n,KM,e,t,i,i,s,r),o1=(n,e,t,i,s,r)=>a1(n,QM,e,t,i,i,s,r),su=new Map;function ou(n,e,t,i,s){let r=[n,e,t,i,s].join();if(!su.has(r)){let a=new js,o=e/2,l=-n/2,c=n/2;a.moveTo(l,-o*(1-s*2.5)),a.lineTo(l+n*s,-o),a.lineTo(c-n*i,-o),a.quadraticCurveTo(c-n*i*.35,-o*.72,c,0),a.quadraticCurveTo(c-n*i*.35,o*.72,c-n*i,o),a.lineTo(l+n*s,o),a.lineTo(l,o*(1-s*2.5)),a.closePath();let d=new Lr(a,{depth:t,bevelEnabled:!1,curveSegments:8}).rotateX(-Math.PI/2);d.userData.shared=!0,su.set(r,d)}return su.get(r)}function fn(n,e,t,i,s,{bow:r=.2,stern:a=.05,deck:o=ie.deck,sar:l=.85,ir:c=.55}={}){let d=new ft(ou(e,t,i,r,a),ee(s,l,c));d.castShadow=d.receiveShadow=!0,n.add(d);let h=new ft(ou(e-3,t-1.6,.25,r,a),ee(o,l,c));return h.position.y=i,h.receiveShadow=!0,n.add(h),i+.25}function Za(n,e,t,i,s,r,a,o=ie.yellow){an(n,e,t,.9,s,ee(o,.9,.5),i);let l=ue(n,0,0,r,1.2,1.2,ee(o,.9,.5),0),c=a*Math.PI/180;l.position.set(e+Math.cos(c)*r/2,i+s,t+Math.sin(c)*r/2),l.rotation.y=-c}function ru(n,e,t,i,s){o1(n,e,t,i,ee(ie.white,.5,.5),s+.05),ue(n,e,t,i*.9,.5,.05,ee(ie.white,.5,.5),s)}function e3(n,e,t,i){ue(n,e,t,11,2.6,2.6,ee(5397074,.8,.7),i),ue(n,e-7,t,6,.8,1,ee(5397074,.8,.7),i+1);let s=ue(n,e+1,t,15,.5,.15,ee(ie.dark,.5,.5),i+3);s.rotation.y=.6}var Ml={lhd(n){let e=fn(n,237,36,14,ie.grey,{bow:.16,stern:.01,deck:6581106});ue(n,18,12.5,62,9,16,ee(ie.light,.9,.6),e),ue(n,22,12.5,8,6,12,ee(ie.grey,.9,.6),e+16),an(n,4,12.5,2.2,6,ee(ie.dark,.9,.95),e+16);for(let t=0;t<6;t++)o1(n,-92+t*34,-7,8,ee(ie.white,.5,.5),e+.06);return ue(n,0,-7,200,.7,.05,ee(ie.white,.5,.5),e),ue(n,-117,0,4,24,9,ee(ie.dark,.7,.4),3),ue(n,60,-1,14,14,.1,ee(ie.dark,.6,.5),e),ue(n,-70,14,14,9,.1,ee(ie.dark,.6,.5),e),{L:237,B:36}},roro(n){let e=fn(n,185,27,9,ie.white,{bow:.2,stern:.02,deck:ie.light});ue(n,-6,0,150,25,15,ee(ie.white,.9,.55),e),ue(n,58,0,18,22,6,ee(ie.white,.9,.55),e+15),ue(n,-60,0,9,7,9,ee(ie.navy,.9,.95),e+15);let t=ue(n,-99,6,16,9,.8,ee(ie.light,.8,.5),4);t.rotation.z=-.22;for(let i=0;i<6;i++)ue(n,-40+i*18,i%2?11.4:-11.4,8,2.4,2.4,ee(ie.orange,.7,.5),e+15);return{L:185,B:27}},hospital(n){let e=fn(n,178,25,9,ie.white,{deck:ie.white});ue(n,0,0,118,21,12,ee(ie.white,.9,.55),e),ue(n,30,0,26,18,5,ee(ie.white,.9,.55),e+12),an(n,-20,0,3.2,9,ee(ie.light,.9,.95),e+12);for(let t of[-45,5,62])ue(n,t,0,14,4.2,.12,ee(ie.red,.6,.5),e+(t===62?0:12)),ue(n,t,0,4.2,14,.12,ee(ie.red,.6,.5),e+(t===62?0:12));return ue(n,0,12.6,150,.4,2.2,ee(ie.green,.8,.5),4),ue(n,0,-12.6,150,.4,2.2,ee(ie.green,.8,.5),4),{L:178,B:25}},minelayer(n){let e=fn(n,115,15,7,ie.grey);ue(n,22,0,30,12,9,ee(ie.light,.9,.6),e),an(n,6,0,1.6,7,ee(ie.dark,.9,.95),e+4),ue(n,44,0,5,4,2.5,ee(ie.grey,.9,.5),e),Za(n,-8,0,e,9,14,180);for(let t of[-4,4]){ue(n,-34,t,44,1,.3,ee(ie.dark,.8,.5),e);for(let i=0;i<12;i++)an(n,-54+i*3.6,t,1,1.4,ee(ie.black,.9,.5),e+.3)}return{L:115,B:15}},auxiliary(n){let e=fn(n,125,17,8,ie.grey);ue(n,-42,0,22,15,12,ee(ie.light,.9,.6),e),an(n,-50,0,1.8,6,ee(ie.dark,.9,.95),e+12);for(let t of[-12,22])Za(n,t,0,e,14,16,0,ie.light),ue(n,t+14,0,16,11,1.2,ee(ie.hatch,.8,.5),e);return{L:125,B:17}},destroyer(n,{L:e=157,B:t=17,big:i=!1,helicopter:s=!1}={}){let r=fn(n,e,t,8,8357775,{bow:.26,stern:.03,deck:6449778}),a=e/157;return ue(n,60*a,0,6,5,3,ee(ie.light,.9,.6),r),ue(n,66*a,0,9,.7,.7,ee(ie.dark,.9,.5),r+1.5),ue(n,44*a,0,i?22:14,t*.55,.5,ee(ie.dark,.95,.5),r),ue(n,22*a,0,26*a,t*.82,11,ee(9410462,.95,.6),r),ue(n,16*a,0,8,7,14,ee(ie.grey,.95,.6),r+11),ue(n,-10*a,0,12*a,t*.5,8,ee(ie.grey,.95,.95),r),ue(n,-27*a,0,i?24:12,t*.55,.5,ee(ie.dark,.95,.5),r),ue(n,-46*a,0,20*a,t*.8,7.5,ee(9410462,.95,.6),r),ru(n,-66*a,0,t*.33,r),s&&e3(n,-66*a,0,r),{L:e,B:t}},frigate:(n,e)=>Ml.destroyer(n,{L:134,B:16,...e}),cruiser:(n,e)=>Ml.destroyer(n,{L:180,B:20,big:!0,...e}),cable(n){let e=fn(n,140,21,9,ie.white,{deck:ie.navy});ue(n,38,0,24,19,13,ee(ie.white,.9,.6),e),ru(n,58,0,7,e+.3);for(let i of[-2,-24,-46])an(n,i,0,7.5,3,ee(ie.light,.9,.5),e);let t=an(n,-70,0,6,2.4,ee(ie.yellow,.95,.5),e);return t.rotation.x=Math.PI/2,t.position.y=e+4,ue(n,-64,0,8,5,6,ee(ie.yellow,.9,.5),e),an(n,20,0,2,6,ee(ie.navy,.9,.95),e+13),{L:140,B:21}},tug(n){let e=fn(n,38,11,4,ie.black,{bow:.3,deck:ie.rust});return ue(n,4,0,13,8,6,ee(ie.white,.9,.6),e),an(n,-1,0,1.2,4,ee(ie.orange,.9,.95),e+6),{L:38,B:11}},tender(n){let e=fn(n,150,20,9,ie.grey);return ue(n,48,0,26,17,12,ee(ie.light,.9,.6),e),ue(n,-52,0,22,16,8,ee(ie.light,.9,.6),e),an(n,-52,0,2,6,ee(ie.dark,.9,.95),e+8),Za(n,14,0,e,16,26,200),Za(n,-18,0,e,16,26,20),{L:150,B:20}},submarine(n,{L:e=76,B:t=8,boomer:i=!1}={}){let s=new ft(new Fo(t/2,e-t,6,14).rotateZ(Math.PI/2),ee(1777186,.7,.35,{roughness:.5}));if(s.scale.y=.62,s.position.y=.2,s.castShadow=!0,n.add(s),ue(n,e*.14,0,e*.1,t*.34,5.5,ee(2369581,.75,.35),1.6),ue(n,-e*.02,0,e*.7,t*.16,.2,ee(3817285,.7,.35),3.9),i){ue(n,-e*.1,0,e*.3,t*.78,1.9,ee(2106150,.75,.35),1.8);for(let r=0;r<6;r++)for(let a of[-1.9,1.9])_h(n,-e*.1-e*.12+r*e*.048,a,1.25,ee(4869973,.7,.4),3.75)}return{L:e,B:t}},ssbn:n=>Ml.submarine(n,{L:135,B:12.5,boomer:!0}),ssn:n=>Ml.submarine(n,{L:110,B:11}),trawler(n,{cargo:e=!1,tint:t=0}={}){let i=fn(n,50,9,3.6,[ie.blue,2905462,3498636][t%3],{bow:.26,deck:8096399});return ue(n,-8,0,12,7,6,ee(ie.white,.9,.6),i),an(n,-10,0,.8,3,ee(ie.dark,.9,.95),i+6),ue(n,6,0,.8,.8,9,ee(ie.light,.9,.5),i),ue(n,-19,0,3,7,5,ee(ie.light,.9,.5),i),e&&ue(n,14,0,14,6.4,2.6,ee(ie.tarp,.8,.5),i),{L:50,B:9}},fishing(n,{tint:e=0,size:t=0}={}){let i=[24,30,38][t%3],s=[6,7,8][t%3],r=fn(n,i,s,2.6,[ie.wood,ie.green,10107698,3041923,9075285][e%5],{bow:.3,deck:9272158,sar:.4});ue(n,-i*.22,0,i*.22,s*.7,3.6,ee([ie.white,14209720,10469577][e%3],.5,.55),r),ue(n,i*.16,0,i*.3,s*.66,1,ee(4020810,.3,.5),r);for(let a=0;a<5;a++)jr(n,Mh,ee(a%2?ie.orange:ie.yellow,.2,.5),i*.06+a*i*.05,r+1.3,(a%3-1)*s*.2,.9,.9,.9);return{L:i,B:s}},missileboat(n){for(let e of[-4.4,4.4]){let t=new ft(ou(43,3.4,2.6,.3,.02),ee(ie.camo,.9,.55));t.position.z=e,t.castShadow=!0,n.add(t)}ue(n,0,0,34,11.6,1.6,ee(ie.camo,.9,.55),2.2),ue(n,6,0,10,7,3.4,ee(7176854,.9,.6),3.8),ue(n,3,0,1,1,6,ee(ie.dark,.9,.5),7.2);for(let e of[-3,3]){let t=ue(n,-11,e,9,2.6,2.4,ee(5070962,.95,.5),3.9);t.rotation.z=.2}return{L:43,B:12}},fac(n){let e=fn(n,43,8,3,7897740,{bow:.34});return ue(n,2,0,12,6,3.6,ee(ie.light,.9,.6),e),ue(n,14,0,3,2.4,1.8,ee(ie.grey,.9,.5),e),ue(n,-12,0,8,5.4,1.8,ee(ie.dark,.9,.5),e),{L:43,B:8}},bulk(n,{L:e=210}={}){let i=fn(n,e,32,12,ie.black,{bow:.12,stern:.03,deck:ie.rust}),s=Math.round((e-60)/27);ue(n,-e/2+17,0,18,27,20,ee(ie.white,.9,.6),i),an(n,-e/2+14,0,2.6,7,ee(ie.navy,.9,.95),i+20);for(let r=0;r<s;r++){let a=-e/2+44+r*27;ue(n,a,0,19,24,1.6,ee(ie.hatch,.85,.5),i),r<s-1&&r%2===0&&Za(n,a+13.5,0,i,14,20,r%4?40:-140)}return{L:e,B:32}},tanker(n){let e=fn(n,180,30,11,ie.black,{bow:.12,stern:.03,deck:8205097});ue(n,-70,0,18,26,18,ee(ie.white,.9,.6),e),an(n,-76,0,2.6,6,ee(ie.dark,.9,.95),e+18),ue(n,12,0,120,2.4,1.6,ee(ie.light,.9,.5),e);for(let t of[-5,5])ue(n,12,t,120,.8,1,ee(ie.light,.9,.5),e);ue(n,14,0,6,26,2.2,ee(ie.light,.9,.5),e);for(let t=0;t<5;t++)ue(n,-34+t*24,0,1,24,.8,ee(ie.light,.9,.5),e);return{L:180,B:30}},replenishment(n){let e=fn(n,178,25,10,ie.grey);ue(n,62,0,20,20,12,ee(ie.light,.9,.6),e),ue(n,-52,0,26,21,10,ee(ie.light,.9,.6),e),an(n,-52,0,2.4,6,ee(ie.dark,.9,.95),e+10);for(let t of[30,8,-14]){ue(n,t,0,3,23,1.2,ee(ie.grey,.9,.5),e+12);for(let i of[-11,11])ue(n,t,i,1.4,1.4,14,ee(ie.grey,.9,.5),e)}return ru(n,-78,0,8,e),{L:178,B:25}},dredger(n){let e=fn(n,120,22,6,2764081,{bow:.02,stern:.02,deck:9190190});ue(n,-10,0,30,18,9,ee(ie.white,.9,.6),e),ue(n,16,0,16,16,5,ee(12172472,.9,.75),e);let t=ue(n,82,0,56,6,3,ee(ie.yellow,.95,.5),e-1);t.rotation.z=-.14,ue(n,48,0,8,20,14,ee(ie.yellow,.9,.5),e),ue(n,48,0,30,1.6,1.6,ee(ie.yellow,.9,.5),e+14);for(let i of[-6,6])ue(n,-52,i,3,3,30,ee(ie.dark,.95,.5),e-4);return ue(n,-52,0,10,18,4,ee(ie.grey,.9,.5),e),{L:120,B:22}},cranebarge(n){let e=fn(n,80,28,4,3817285,{bow:.02,stern:.02,deck:8159623});ue(n,-22,0,14,12,8,ee(ie.yellow,.9,.6),e);let t=ue(n,12,0,62,3,3,ee(ie.yellow,.95,.5),e+8);return t.rotation.z=-.42,t.position.y=e+22,ue(n,26,8,12,8,4,ee(ie.white,.9,.6),e),{L:80,B:28}},survey(n){let e=fn(n,70,14,5,ie.white,{deck:5013358});ue(n,10,0,22,11,8,ee(ie.white,.9,.6),e),an(n,4,0,1.4,5,ee(ie.orange,.9,.95),e+8);for(let t of[-5,5]){let i=ue(n,-30,t,1.2,1.2,10,ee(ie.yellow,.9,.5),e);i.rotation.z=-.3}return ue(n,-33,0,1.2,11,1.2,ee(ie.yellow,.9,.5),e+9),{L:70,B:14}},heavylift(n,{cargo:e=!1}={}){let t=fn(n,170,40,8,3027768,{bow:.1,stern:.01,deck:6383469});ue(n,66,0,16,30,16,ee(ie.white,.9,.6),t);for(let i of[-17,17])ue(n,-74,i,8,5,12,ee(ie.orange,.9,.6),t);return e&&ue(n,-10,0,60,30,6,ee(ie.yellow,.9,.5),t),{L:170,B:40}},barge(n){let e=fn(n,60,20,3,3356733,{bow:.02,stern:.02,deck:7304571});return ue(n,0,0,30,12,3,ee(ie.rust,.85,.5),e),{L:60,B:20}},workboat(n,{spheres:e=!1}={}){let t=fn(n,30,8,2.6,3163740,{bow:.3,deck:8424080});if(ue(n,5,0,8,6,4,ee(ie.white,.9,.6),t),e)for(let i=0;i<6;i++)jr(n,Mh,ee(ie.black,.9,.4),-6-(i>>1)*2.8,t+1.3,i%2?1.6:-1.6,1.1,1.1,1.1);return{L:30,B:8}}};function gt(n,e,t,i,s={}){let r=new _t,a=Ml[n](r,s);return s.speed&&n3(r,a,s.speed),s.awning&&ue(r,-a.L*.2,0,a.L*.3,a.B*.8,.3,ee(ie.canvas,.3,.5),s.awning),r.position.set(e,0,t),r.rotation.y=(90-i)*Math.PI/180,r.userData={kind:n,...a,x:e,z:t,heading:i},r}var au;function t3(){if(!au){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d"),t=e.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.45,"#aaa"),t.addColorStop(1,"#000"),e.fillStyle=t,e.fillRect(0,0,128,128),au=new Vn(n)}return au}var yh;function n3(n,{L:e,B:t},i){if(!yh){let o=document.createElement("canvas");o.width=256,o.height=64;let l=o.getContext("2d"),c=l.createImageData(256,64);for(let d=0;d<64;d++)for(let h=0;h<256;h++){let f=h/255,p=Math.abs(d/31.5-1),u=.12+.88*f,x=Math.max(0,1-p/(u*.45))*(1-f)**1.4,g=Math.exp(-(((p-u)/.05)**2))*(1-f)**.7*.8,m=.75+.25*Math.sin(h*1.7+d*2.3)*Math.sin(h*.31),v=Math.min(1,(x+g)*m);c.data.set([235,243,244,255*v],4*(d*256+h))}l.putImageData(c,0,0),yh=new Vn(o),yh.colorSpace=Ht}let s=Math.max(4,i)*e*.22,r=t*(2.4+i*.2),a=new ft(new oi(s,r).rotateX(-Math.PI/2),ee(16777215,.38,.42,{map:yh,transparent:!0,depthWrite:!1,roughness:1}));a.scale.x=-1,a.position.set(-e/2-s/2+e*.12,.35,0),a.renderOrder=2,n.add(a)}var Qe={vehicle(n,e,t,i){let s=ue(n,e,t,7,2.8,2.6,ee(ie.olive,.9,.6));return s.rotation.y=i,s},bus(n,e,t,i){let s=ue(n,e,t,12,2.6,3,ee([ie.white,ie.yellow,10469577][Math.abs(Math.round(e+t))%3],.9,.6));return s.rotation.y=i,s},crowd(n,e,t,i,s){for(let r=0;r<i;r++){let a=r*2.4,o=s*Math.sqrt((r+.5)/i);ue(n,e+Math.cos(a)*o,t+Math.sin(a)*o,.6,.6,1.7,ee([13222578,9072478,5205898,11684410][r%4],.1,.8))}},mines(n,e,t,i,s){for(let r=0;r<i;r++){ue(n,e,t+r*5,s*2.6,1.6,.5,ee(ie.dark,.8,.5));for(let a=0;a<s;a++){let o=an(n,e-s*1.3+1.3+a*2.6,t+r*5,.55,2,ee(ie.black,.9,.45),.5);o.rotation.x=Math.PI/2,o.position.y=1.1}}},mobileCrane(n,e,t,i,s=0){ue(n,e,t,12,3.2,3,ee(ie.yellow,.9,.6),s),Za(n,e,t,s+3,6,26,i)},building(n,e,t,i,s,r,a=11907752,o=0){let l=ue(n,e,t,i,s,r,ee(a,.7,.55));return l.rotation.y=o,l},pad(n,e,t,i,s){if(ue(n,e,t,i,i,.5,ee(12170923,.35,.55)),s){let r=i/2+4,a=ee(9207651,.5,.5);ue(n,e,t-r,i+16,8,4,a),ue(n,e-r,t,8,i+8,4,a),ue(n,e+r,t,8,i+8,4,a)}},radar(n,e,t,i=0){ue(n,e,t,12,6,4,ee(ie.olive,.95,.65),.5);let s=ue(n,e,t,10,.9,5,ee(13620176,1,.6),4.5);s.rotation.y=i,s.rotation.x=.2,s.userData.spin=.6,ue(n,e+22,t+14,7,4,3,ee(9409930,.9,.8),.5);let r=ue(n,e+11,t+7,26,1.2,.2,ee(5918010,.2,.45),.5);r.rotation.y=-.57},dome(n,e,t){ue(n,e,t,8,8,9,ee(12434096,.7,.55),.5),jr(n,Mh,ee(ie.white,.35,.5),e,12.5,t,3.4,3.4,3.4)},plant(n,e,t){ue(n,e,t-10,34,12,6,ee(11122104,.8,.6),.5);for(let i=0;i<4;i++)an(n,e-15+i*10,t+10,4,7,ee(ie.white,.9,.5),.5);ue(n,e,t+1,30,.8,.8,ee(ie.light,.8,.5),.5)},tel(n,e,t,i){let s=new _t;ue(s,0,0,12,3,2.2,ee(ie.olive,.95,.6)),ue(s,4.4,0,3,3,1.4,ee(ie.olive,.95,.6),2.2);let r=ue(s,-2.4,0,8,2.8,2.2,ee(5001792,1,.55),2.4);r.rotation.z=-.5,r.position.y=5,s.position.set(e,.5,t),s.rotation.y=i,n.add(s)},truck(n,e,t,i,s=ie.olive){let r=new _t;ue(r,0,0,9,2.6,2.4,ee(s,.9,.6)),ue(r,3.6,0,2.4,2.6,1,ee(s,.9,.6),2.4),r.position.set(e,.5,t),r.rotation.y=i,n.add(r)},tarp(n,e,t,i,s){ue(n,e,t,i,s,3,ee(ie.tarp,.15,.5,{hide:{SAR:!0}}),.5)},fighter(n,e,t,i,s=!1,r=!1){let a=new _t,o=s?ee(9278619,.04,.5):ee(8226189,.95,.62),l=s?.15:2.2,d=ue(a,0,0,21.5,2.4,s?.5:1.6,o,l);r&&(d.scale.x=15,d.rotation.y=.4);for(let h of[-1,1]){let f=ue(a,-2.5,h*4.4,8.5,7.4,s?.3:.45,o,l+.3);f.rotation.y=h*.62,r&&(f.scale.z=4.2);let p=ue(a,-9.4,h*2.6,3.4,3.2,.35,o,l+.3);if(p.rotation.y=h*.5,!s){let u=ue(a,-8.6,h*1.7,3.6,.35,3.6,o,l+1);u.rotation.x=h*.18}}if(!s)for(let[h,f]of[[6.5,0],[-2.5,2.2],[-2.5,-2.2]])ue(a,h,f,.7,.5,2.2,ee(ie.black,.6,.5),0);a.position.set(e,.3,t),a.rotation.y=i,n.add(a)},uav(n,e,t,i){let s=new _t,r=ee(12041408,.8,.55);ue(s,0,0,11,1.3,1.3,r,1.5),ue(s,-.5,0,1.7,20,.25,r,2.2);for(let a of[-1,1]){let o=ue(s,-5,a*1.4,1.4,3,.2,r,2.2);o.rotation.x=a*.6}ue(s,3,0,.4,.4,1.5,ee(ie.black,.5,.5),0),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},van(n,e,t,i){let s=new _t;ue(s,0,0,8,2.6,3,ee(10133647,.9,.7)),ue(s,5.2,0,2.4,2.6,2.2,ee(10133647,.9,.7));let r=jr(s,Mh,ee(ie.white,.9,.5),-1,4.6,0,1.8,.5,1.8);r.rotation.z=.5,s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},bowser(n,e,t,i){let s=new _t;an(s,0,0,1.3,7,ee(10988188,.9,.6)).rotation.z=Math.PI/2,s.children[0].position.y=1.9,ue(s,4.6,0,2.2,2.5,2.2,ee(ie.olive,.9,.7)),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},trolley(n,e,t){ue(n,e,t,3,1.4,.9,ee(ie.yellow,.8,.5),.3)},pontoon(n,e,t,i){let s=ue(n,e,t,12,4,1.4,ee(ie.orange,.75,.5),0);s.rotation.y=i},pen(n,e,t){let i=new ft(new Dr(14,.7,6,28).rotateX(Math.PI/2),ee(ie.black,.45,.5));i.position.set(e,.5,t),n.add(i),_h(n,e,t,13.4,ee(2050642,.05,.3,{transparent:!0,opacity:.55}),.25)},pipeline(n,e){for(let t=1;t<e.length;t++){let[i,s]=e[t-1],[r,a]=e[t],o=Math.hypot(r-i,a-s),l=Math.max(1,Math.round(o/12));for(let c=0;c<l;c++){let d=(c+.5)/l,h=ue(n,i+(r-i)*d,s+(a-s)*d,10,1.6,1.2,ee(c%2?ie.orange:ie.black,.7,.5),0);h.rotation.y=-Math.atan2(a-s,r-i)}}},patch(n,e,t,i,s,r,a,o=.12,l=.05){let c=_h(n,e,t,1,ee(r,l,.3,{transparent:!0,opacity:a,depthWrite:!1}),o);return c.scale.set(i,s,1),c},net(n,e,t,i,s,r=0){let a=ue(n,e,t,i,s,.6,ee(5595466,0,.5,{hide:{SAR:!0}}),36);a.rotation.y=r;for(let o=0;o<7;o++){let l=ue(n,e+(o-3)*i*.13,t+(o*37%9-4)*s*.07,i*.12,s*.3,.4,ee([4147767,7301708,5069381][o%3],0,.5,{hide:{SAR:!0}}),36.5);l.rotation.y=r+o}},smoke(n,e,t,i,s=9){for(let r=0;r<s*3;r++){let a=r*2.39,o=i*.85*Math.sqrt(r/(s*3)),l=i*(.26+.16*(r*7%5)/4),c=_h(n,e+Math.cos(a)*o+r*i*.012,t+Math.sin(a)*o*.7,l,ee(14277849,0,.45,{transparent:!0,opacity:.5,depthWrite:!1,roughness:1,alphaMap:t3(),hide:{SAR:!0}}),22+r%6*9);c.renderOrder=5}},cover(n,e,t,i,s,r=0){let a=ue(n,e,t,i,s,5,ee(10331034,.1,.5,{hide:{SAR:!0}}),0);a.rotation.y=r},staging(n,e,t,i,s){for(let r of[-s/2,s/2])ue(n,e+r,t,1.2,i,12,ee(12165466,.8,.5),0);for(let r=0;r<6;r++)ue(n,e,t-i/2+r*i/5,s,1,1,ee(12165466,.8,.5),12)},platform(n,e,t){for(let[s,r]of[[-18,-18],[18,-18],[-18,18],[18,18]])an(n,e+s,t+r,1.6,16,ee(ie.yellow,.95,.5),-4);ue(n,e,t,44,44,2.4,ee(9081240,.95,.55),12),ue(n,e-8,t-6,16,12,6,ee(ie.white,.9,.6),14.4),ue(n,e+12,t+10,1.6,1.6,26,ee(ie.light,.95,.5),14.4);let i=ue(n,e+12,t+10,8,.8,3,ee(ie.white,1,.6),40);i.userData.spin=.5}};function fu(n){let e=0;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619)>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var lu;function i3(){if(lu)return lu;let n=256,e=fu("sea"),t=new Float32Array(n*n);for(let o=0;o<5;o++){let l=4<<o,c=Float32Array.from({length:l*l},e),d=.5**o;for(let h=0;h<n;h++)for(let f=0;f<n;f++){let p=f/n*l,u=h/n*l,x=Math.floor(p),g=Math.floor(u),m=p-x,v=u-g,y=(b,_)=>c[_%l*l+b%l];t[h*n+f]+=d*((1-v)*((1-m)*y(x,g)+m*y(x+1,g))+v*((1-m)*y(x,g+1)+m*y(x+1,g+1)))}}let i=o=>{let l=document.createElement("canvas");l.width=l.height=n;let c=l.getContext("2d"),d=c.createImageData(n,n);for(let f=0;f<n*n;f++)d.data.set(o(f),f*4);c.putImageData(d,0,0);let h=new Vn(l);return h.wrapS=h.wrapT=wi,h},s=(o,l)=>t[(l+n)%n*n+(o+n)%n],r=i(o=>{let l=200+55*(t[o]-.95);return[l,l,l,255]});r.colorSpace=Ht;let a=i(o=>{let l=o%n,c=(o-l)/n,d=(s(l+1,c)-s(l-1,c))*2.2,h=(s(l,c+1)-s(l,c-1))*2.2;return[128+127*Math.max(-1,Math.min(1,-d)),128+127*Math.max(-1,Math.min(1,-h)),255,255]});return lu={map:r,normal:a}}var cu=new Map;function s3(n){if(cu.has(n))return cu.get(n);let e=256,t=document.createElement("canvas");t.width=t.height=e;let i=t.getContext("2d"),s=fu("ground/"+n),r=i.createImageData(e,e),a=16,o=Float32Array.from({length:a*a},s),l=Float32Array.from({length:e*e},s);for(let h=0;h<e;h++)for(let f=0;f<e;f++){let p=f/e*a,u=h/e*a,x=Math.floor(p),g=Math.floor(u),m=p-x,v=u-g,y=(R,I)=>o[I%a*a+R%a],b=(1-v)*((1-m)*y(x,g)+m*y(x+1,g))+v*((1-m)*y(x,g+1)+m*y(x+1,g+1)),_=l[h*e+f],M=n==="scrub"?150+80*(b-.5)+60*(_-.5)-(_>.93?70:0):n==="concrete"?222+26*(b-.5)+14*(_-.5)-(f%64<1||h%64<1?26:0):n==="sand"?226+30*(b-.5)+10*(_-.5)+8*Math.sin((f+h*.4+b*30)*.5):205+36*(b-.5)+26*(_-.5);M=Math.max(0,Math.min(255,M)),r.data.set([M,M,M,255],4*(h*e+f))}i.putImageData(r,0,0);let c=new Vn(t);c.wrapS=c.wrapT=wi,c.colorSpace=Ht;let d={scrub:260,concrete:190,sand:220,tarmac:150}[n];return c.repeat.set(1/d,1/d),cu.set(n,c),c}function gs(n,e,t=1325653){let{map:i,normal:s}=i3(),r=e*4,a=r/420,o=ee(t,.035,.12,{map:i,normalMap:s,roughness:.42,metalness:.05});o.normalScale=new Fe(.55,.55);let l=new ft(new oi(r,r).rotateX(-Math.PI/2),o);l.receiveShadow=!0,l.userData.sea=a,l.name="sea",n.add(l)}function Ut(n,e,{h:t=3,color:i=ie.sand,sar:s=.28,ir:r=.56,y:a=0,kind:o}={}){let l=new js(e.map(([d,h])=>new Fe(d,-h)));o??(o=i===ie.concrete?"concrete":i===ie.tarmac?"tarmac":[ie.sand,13483413,14866100,13617318,15722182].includes(i)?"sand":"scrub");let c=new ft(new Lr(l,{depth:t,bevelEnabled:!1}).rotateX(-Math.PI/2),ee(i,s,r,{roughness:.95,map:s3(o)}));c.position.y=a,c.receiveShadow=!0,c.castShadow=t>1.5,n.add(c)}var Bn=(n,e,t,i)=>[[n,e],[t,e],[t,i],[n,i]];function Zr(n,e,t,i,s,r,{trees:a=60,huts:o=8,y:l=3,keep:c=()=>!0}={}){let d=[ee(3361071,.42,.42),ee(4019509,.42,.42),ee(2834218,.42,.42)];for(let h=0;h<a;h++){let f=t+e()*(s-t),p=i+e()*(r-i),u=6+e()*12;if(!c(f,p))continue;let x=an(n,f,p,u,5+e()*7,d[h%3],l);x.scale.z=u*(.7+e()*.5)}for(let h=0;h<o;h++){let f=t+e()*(s-t),p=i+e()*(r-i);c(f,p)&&(Qe.building(n,f,p,18+e()*30,12+e()*14,5+e()*6,[12170664,11117978,10133667,12035471][h%4],e()*.3).position.y+=l)}}var du=(n,e)=>{let t=new _t;return t.position.y=e,n.add(t),t},hu=(n,e,t,i,s)=>Qe.patch(n,(e+i)/2,(t+s)/2,Math.abs(i-e)/2,Math.abs(s-t)/2,2847872,.38,.06,.05);function Jr(n,e,t,i,s,r=18,a=.18){return Array.from({length:r},(o,l)=>{let c=l/r*Math.PI*2,d=1+a*(s()-.5)*2;return[n+Math.cos(c)*t*d,e+Math.sin(c)*i*d]})}var ki=(n,e,t,i,s,r=3116950,a=.62)=>Qe.patch(n,e,t,i,s,r,a,.08,.05);function Sl(n,e,t,i,s,r,a){for(let o=0;o<n;o++)a(t+o%e*s,i+Math.floor(o/e)*r,o)}var l1={AMPHIB(n,e,t,i){gs(n,2400),Ut(n,Bn(-1400,-1300,1400,-210),{color:7042393}),hu(n,-1400,-260,1400,-90),Zr(n,i,-1380,-1250,1380,-230,{trees:150,huts:26,keep:(l,c)=>!(l>-700&&l<700&&c>-720)&&Math.abs(c+555)>26}),Ut(n,Bn(-640,-520,640,-196),{h:4.2,color:ie.concrete,sar:.22}),ue(n,0,-198,1280,3,.4,ee(5593436,.3,.5),4.2);for(let l=0;l<17;l++)ue(n,-620+l*77.5,-200,1.6,1.6,1.2,ee(ie.yellow,.8,.5),4.2);for(let l of[-560,560])Qe.mobileCrane(n,l,-226,90,4.2);Sl(36,12,420,-300,13,7,(l,c,d)=>ue(n,l,c,12,2.5,2.6*(1+(d%3===0?1:0)),ee([10107698,3041923,9075285,4156239][d%4],.9,.55),4.2)),Ut(n,Bn(700,-205,760,420),{h:3.5,color:7829103,sar:.5});for(let[l,c,d,h]of[[-430,-640,150,50],[-230,-640,150,50],[-20,-650,180,60],[240,-640,150,50],[470,-640,110,70]])Qe.building(n,l,c,d,h,13,12170664).position.y+=3;Ut(n,Bn(-1400,-565,1400,-545),{h:3.2,color:ie.tarmac,sar:.12});let s=[-405,-135,135,405],r=[];({true:["lhd","lhd","lhd","lhd"],benign:["roro","roro","hospital","roro"],different:["minelayer","auxiliary","minelayer","auxiliary"]})[e].forEach((l,c)=>{let d=gt(l,s[c],-187+{lhd:18,roro:13.5,hospital:12.5,minelayer:7.5,auxiliary:8.5}[l],90);n.add(d),r.push(d)});let o=du(n,4.2);if(e==="true"&&(Sl(108,27,-520,-470,9.5,14,(l,c)=>Qe.vehicle(o,l,c,0)),Sl(24,12,230,-470,12,16,(l,c)=>Qe.truck(o,l,c,Math.PI/2))),e==="benign"){Sl(12,6,-360,-440,22,20,(l,c)=>Qe.bus(o,l,c,.12));for(let[l,c]of[[-60,-300],[120,-330],[-250,-290],[330,-300]])Qe.crowd(o,l,c,70,34)}if(e==="different"&&(Qe.mines(o,-300,-440,6,34),Qe.mines(o,130,-440,6,34),Qe.mobileCrane(o,-400,-240,80),Qe.mobileCrane(o,140,-240,100),Qe.mines(o,-390,-262,1,8)),t){for(let l of r)Qe.net(n,l.userData.x,l.userData.z,262,60);Qe.net(n,-200,-420,520,150),Qe.smoke(n,60,-60,300,14),Qe.smoke(n,-420,-160,220,9)}return[...s.map(l=>[l,-178,120]),[-100,-420,260]]},SORTIE(n,e,t,i){gs(n,4200),Ut(n,Bn(-2600,-2600,2600,-1210),{color:7042393}),hu(n,-2600,-1260,2600,-1060),Zr(n,i,-2500,-2500,2500,-1240,{trees:220,huts:40,keep:(o,l)=>!(o>-720&&o<720&&l>-1640)}),Ut(n,Bn(-640,-1420,640,-1196),{h:4.2,color:ie.concrete,sar:.22});for(let o of[-430,-150,130,400])Qe.building(n,o,-1520,170,55,13).position.y+=3;Ut(n,[[-2600,120],[-320,60],[-260,130],[-2600,230]],{h:5,color:7236451,sar:.55}),Ut(n,[[2600,60],[320,20],[260,90],[2600,180]],{h:5,color:7236451,sar:.55});let s=[-405,-135,135,405],r=()=>s.map(o=>n.add(gt("lhd",o,-1168,90))),a=[];if(t){for(let o of s)ue(n,o,-1168,230,34,12,ee(9080714,.06,.5)),Qe.net(n,o,-1168,262,60);return Qe.smoke(n,0,-600,520,16),Qe.smoke(n,0,80,420,12),[...s.map(o=>[o,-1168,130]),[0,300,500]]}if(e==="true"&&([420,780,1140,1500].forEach((o,l)=>n.add(gt("lhd",30+l*14,o,180,{speed:15}))),a.push([40,900,700],[0,-1168,500])),e==="benign"&&([[-520,-520,70],[-170,-360,95],[230,-480,80],[560,-300,110]].forEach(([o,l,c])=>n.add(gt("lhd",o,l,c,{awning:14.4}))),a.push([0,-420,650],[0,-1168,500])),e==="different"){r();for(let o=0;o<8;o++)n.add(gt("fac",-30+o%2*22,-150+o*175,180,{speed:30}));a.push([0,480,700],[0,-1168,500])}return a},SUBS(n,e,t,i){gs(n,2e3),Ut(n,Bn(-1300,-1300,1300,-160),{color:6845274}),hu(n,-1300,-200,1300,-70),Zr(n,i,-1250,-1250,1250,-440,{trees:130,huts:22}),Ut(n,Bn(-700,-420,700,-150),{h:4,color:ie.concrete,sar:.22}),ki(n,-120,-40,760,150,3112845,.5),ki(n,-470,420,260,130,3112845,.5),Ut(n,Bn(-1300,240,-520,900),{color:6845274}),Zr(n,i,-1280,300,-720,880,{trees:50,huts:6});let s=[-450,-250,-50,150],r=[];for(let l of s)Ut(n,Bn(l-9,-150,l+9,20),{h:3.6,color:9277066,sar:.5});Ut(n,Bn(430,-150,440,110),{h:3.6,color:9277066,sar:.5});for(let l=0;l<5;l++)Ut(n,Bn(412,-100+l*44,458,-92+l*44),{h:3.6,color:9277066,sar:.5});let a=e==="different"?[0,1,2,3]:[0,2];s.forEach((l,c)=>{a.includes(c)?n.add(gt("ssbn",l+17,-62,0)):t&&Qe.cover(n,l+17,-62,138,14,Math.PI/2),r.push([l+17,-62,80])});for(let[l,c]of[[0,-330],[1,-130]]){let d=e==="benign";if(ue(n,c,-300,40,190,.4,ee(d?8355970:1786456,d?.3:.04,d?.5:.15),4.2).receiveShadow=!0,ue(n,c,-204,40,5,d?7:.6,ee(ie.dark,.8,.5),4.2),d){let h=gt("ssbn",c,-300,0);h.position.y=4.6,n.add(h),Qe.staging(n,c,-300,150,20)}r.push([c,-300,110])}for(let l of[-560,330])Qe.building(n,l,-330,130,60,16,11776164).position.y+=4;let o=[[-560,330],[-560,400],[-560,470]];for(let[l,c]of o)Ut(n,Bn(l,c-7,l+150,c+7),{h:3.4,color:9277066,sar:.5});if(e!=="different")for(let[l,c]of o)n.add(gt("ssn",l+90,c+16,90));return n.add(gt("tender",e==="different"?-180:-330,e==="different"?610:545,e==="different"?118:90,e==="different"?{speed:3}:{})),e==="different"&&n.add(gt("tug",-60,560,140,{speed:3})),t&&Qe.smoke(n,-430,420,190,8),r.push([-470,400,170]),r},RADARS(n,e,t,i){gs(n,1400,1525854),ki(n,0,80,900,620,2985362,.5),ki(n,-40,60,640,420,5223341,.55),Ut(n,Jr(-20,60,520,300,i,26,.1),{h:2.6}),Ut(n,[[-700,250],[700,110],[700,170],[-700,310]],{h:2.9,color:ie.tarmac,sar:.1});for(let[a,o]of[[-300,150],[-200,135],[140,250],[260,240]])Qe.building(n,a,o,60,26,8).position.y+=2.6;Zr(n,i,-420,-40,420,100,{trees:26,huts:10,y:2.6}),Ut(n,Jr(10,-110,360,120,i,16,.12),{h:2.8,color:13483413});let s=[[-150,-120],[130,-110]],r=du(n,2.8);for(let[a,o]of s)Qe.pad(r,a,o,62,e!=="benign");if(t){for(let[a,o]of s)Qe.tarp(r,a,o,50,44),Qe.tarp(r,a+60,o+46,30,16);return s.map(([a,o])=>[a,o,55])}if(e==="true"&&s.forEach(([a,o],l)=>Qe.radar(r,a,o,l*1.3)),e==="benign"&&(Qe.dome(r,s[0][0],s[0][1]),Qe.plant(r,s[1][0],s[1][1])),e==="different"){for(let[a,o]of s)Qe.tel(r,a-14,o-6,.5),Qe.tel(r,a+14,o+8,.5);Qe.truck(r,0,-86,.2),Qe.mobileCrane(r,14,-70,30)}return s.map(([a,o])=>[a,o,55])},FIGHTERS(n,e,t,i){gs(n,1200,1525854),ki(n,0,0,1100,640,3841180,.5),Ut(n,Jr(0,0,760,400,i,24,.07),{h:2.6}),Ut(n,Bn(-800,120,800,180),{h:2.9,color:ie.tarmac,sar:.1});for(let a=-7;a<=7;a++)ue(n,a*100,150,30,1.2,.05,ee(ie.white,.1,.5),2.92);Ut(n,Bn(-300,-150,300,60),{h:2.9,color:ie.concrete,sar:.16}),Ut(n,Bn(-40,60,40,120),{h:2.9,color:ie.concrete,sar:.16});for(let a of[-250,-150,150,250])Qe.building(n,a,-200,60,44,11,10264467).position.y+=2.6;Qe.building(n,0,-215,90,30,14,12170664).position.y+=2.6,Zr(n,i,-640,-330,640,-250,{trees:30,huts:8,y:2.6});for(let a=-5;a<=5;a++)ue(n,a*56,-45,1,190,.05,ee(ie.yellow,.1,.5),2.92);let s=[],r=du(n,2.9);Sl(8,4,-150,-80,100,80,(a,o,l)=>s.push([a,o,l]));for(let[a,o,l]of s)e==="true"&&(Qe.fighter(r,a,o,Math.PI/2+.04*(l%3-1)),Qe.bowser(r,a+22,o+12,.3),Qe.trolley(r,a-14,o+9),Qe.trolley(r,a-14,o-9)),e==="benign"&&Qe.fighter(r,a,o,Math.PI/2+.3*(i()-.5),!0,l===2||l===5),e==="different"&&Qe.uav(r,a,o,Math.PI/2);if(e==="different")for(let a of[-210,0,210])Qe.van(r,a,-128,0);return[[0,-40,230]]},COMBATANTS(n,e){return gs(n,3600,1061967),e==="true"?(n.add(gt("destroyer",-40,-420,184,{speed:16})),n.add(gt("destroyer",30,470,184,{speed:16,helicopter:!0})),[[0,20,700]]):e==="benign"?(n.add(gt("cable",0,-60,186,{speed:6})),n.add(gt("tug",150,120,186,{speed:6})),[[60,20,420]]):(n.add(gt("tender",-20,-260,184,{speed:9})),n.add(gt("submarine",40,240,184,{speed:9})),[[10,0,520]])},BARRIER(n,e,t,i){if(gs(n,3200,1128271),Ut(n,Jr(-1750,-700,520,900,i,20,.2),{h:14,color:6254421}),Ut(n,Jr(1500,900,200,140,i,14,.25),{h:9,color:6254421}),ki(n,-1750,-700,640,1040,2847872,.4),ki(n,1500,900,290,220,2847872,.4),Zr(n,i,-2100,-1400,-1380,0,{trees:90,huts:0,y:14}),e==="true"){for(let s=0;s<74;s++)Qe.pontoon(n,-1250+s*16.4,-260+s*1.6,-.097);n.add(gt("workboat",-20,-150,96)),n.add(gt("workboat",40,-40,80));for(let s=0;s<5;s++)Qe.pontoon(n,30+s*3,-24+s*5,1.2);return[[-640,-200,700]]}if(e==="benign"){for(let s=0;s<10;s++)Qe.pen(n,-620+s*96,330-s*78),Qe.patch(n,-660+s*96,362-s*78,26,9,15134703,.35,.1,.2).rotation.z=.68;return n.add(gt("workboat",400,-470,52,{speed:4})),n.add(gt("workboat",470,-400,52,{speed:4})),[[-180,-20,640]]}n.add(gt("workboat",-420,-210,92,{speed:5,spheres:!0})),n.add(gt("workboat",330,40,272,{speed:5,spheres:!0}));for(let s=0;s<4;s++)Qe.patch(n,-900+s*330,-150+s%2*130,150,5,14017252,.22,.1,.12);return[[-40,-90,560]]},MILITIA(n,e,t,i){gs(n,2200,1326936),ki(n,-300,-900,1500,560,2919056,.55),ki(n,-300,-980,1250,420,5617582,.6),Ut(n,Jr(-380,-820,210,46,i,16,.2),{h:1.4,color:14866100});let s=[],r=[[-520,-190],[60,-40],[560,-260]];if(e==="benign"||t){for(let a=0;a<40;a++){let o=-900+i()*1800,l=-520+i()*820,c=60+i()*40;if(n.add(t?gt("trawler",o,l,c,{tint:a,speed:a%3?0:3}):gt("fishing",o,l,c,{tint:a,size:a})),t){let d=(270-c)*Math.PI/180;for(let h=1;h<6;h++)Qe.patch(n,o+Math.cos(d)*(34+h*13),l+Math.sin(d)*(34+h*13),1.6,1.6,ie.orange,.9,.5,.15)}}if(!t)for(let a=0;a<5;a++)n.add(gt("fishing",-470+a*44,-790+a%2*8,20+a*30,{tint:a+2,size:0}));return[[0,-160,900]]}return r.forEach(([a,o],l)=>{let c=[14,13,13][l];e==="different"&&n.add(gt("missileboat",a,o,70));for(let d=0;d<c;d++){let h=d%2?1:-1,f=Math.floor(d/2)-Math.floor(c/4),p=e==="different"&&Math.abs(f)<1?14*h:0;n.add(gt("trawler",a+h*29+d%3*2,o+f*10.6+p,70+h*2,{tint:d+l,cargo:e==="true"&&l===1&&(d===4||d===7)}))}s.push([a,o,130])}),s},SAG(n,e,t,i){if(gs(n,5200,996176),e==="true"){n.add(gt("cruiser",0,0,120,{speed:12,helicopter:!0}));for(let[s,r,a]of[[-760,-560,!0],[-620,640,!1],[820,250,!0]])n.add(gt("frigate",s,r,120,{speed:12,helicopter:a}));return[[0,0,1100]]}if(e==="benign")return[[-700,-480,40,210],[420,-620,135,225],[-300,560,250,190],[900,380,10,200]].forEach(([s,r,a,o])=>n.add(gt("bulk",s,r,a,{L:o}))),[[60,-40,1100]];for(let[s,r,a]of[[-520,-220,80],[560,260,100]]){n.add(gt("replenishment",s,r,a)),n.add(gt("tanker",s+40,r+190,a));for(let o=0;o<3;o++)n.add(gt("trawler",s-60+o*62,r+30+(o%2,0),a,{tint:o})),ue(n,s-60+o*62,r+18,1,8,.5,ee(ie.black,.5,.5),9);for(let o=0;o<2;o++)n.add(gt("trawler",s-30+o*70,r+222,a,{tint:o+1}))}return[[20,60,1e3]]},DREDGE(n,e,t,i){gs(n,2400,1261656),ki(n,-500,-300,1700,1300,2787987,.55),ki(n,-700,-420,1300,950,5223853,.6),ki(n,-900,-520,900,640,8376512,.5),Ut(n,[[-200,420],[520,300],[960,-120],[1020,-700],[930,-700],[870,-160],[470,210],[-200,330]],{h:1.1,color:13617318,sar:.2}),Ut(n,[[-420,440],[-1500,380],[-1500,300],[-420,350]],{h:1.1,color:13617318,sar:.2});let s=[];if(t){for(let r=0;r<11;r++)n.add(gt("trawler",-410+r*21,395+r%2*5,4+r%3,{tint:r}));Qe.smoke(n,-330,20,560,24),Qe.smoke(n,520,190,380,14),Qe.smoke(n,60,240,420,14)}if(e==="true"&&([[-560,120,60],[-330,-20,75],[-80,-150,55]].forEach(([r,a,o],l)=>{n.add(gt("dredger",r,a,o)),Qe.pipeline(n,[[r-40,a+40],[r+120+l*60,a+190-l*20],[520+l*40,250-l*60]])}),Ut(n,Jr(640,150,170,110,i,14,.25),{h:1.6,color:15722182,sar:.4}),Qe.patch(n,760,330,300,130,12175792,.55,.1,.08).rotation.z=-.5,s.push([-320,-20,330],[620,190,220])),e==="benign"){let r=gt("fishing",380,250,30,{size:2,tint:2});r.rotation.z=.16,r.position.y=1.4,n.add(r),n.add(gt("cranebarge",300,150,40)),n.add(gt("survey",170,20,110)),n.add(gt("survey",470,60,300,{speed:2})),Qe.patch(n,420,110,90,40,12175792,.4,.1,.08),s.push([330,130,260])}return e==="different"&&(n.add(gt("heavylift",-250,130,70)),n.add(gt("barge",-60,250,80)),n.add(gt("barge",-330,300,70)),Qe.platform(n,-110,360),s.push([-180,240,300])),s}};function c1(n,e=!1){let t=new _t,i=fu(n.key+"/"+n.variant);t.name=n.key;let s=l1[n.key](t,n.variant,e&&n.deceivable,i)||[[0,0,n.extent_m/4]],r=[];return t.traverse(a=>{a.userData.spin&&r.push(a)}),{group:t,extent:n.extent_m,evidence:s.map(([a,o,l])=>({x:a,z:o,r:l})),animate(a){for(let o of r)o.rotation.y=a*o.userData.spin},dispose(){t.traverse(a=>{a.geometry&&!a.geometry.userData.shared&&a.geometry.type!=="BoxGeometry"&&a.geometry.type!=="CylinderGeometry"&&a.geometry.type!=="CircleGeometry"&&a.geometry.type!=="RingGeometry"&&a.geometry.type!=="SphereGeometry"&&a.geometry.dispose()})}}}var cA=Object.keys(l1);var Sh=1700,Cn=512,El=1/5200,Xi=Math.PI/180,Eh=n=>Math.max(0,Math.min(1,n)),pu;function r3(){if(pu)return pu;let n=20261215,e=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),t=new Float32Array(Cn*Cn);for(let c=0;c<6;c++){let d=4<<c,h=Float32Array.from({length:d*d},e),f=.55**c;for(let p=0;p<Cn;p++)for(let u=0;u<Cn;u++){let x=u/Cn*d,g=p/Cn*d,m=Math.floor(x),v=Math.floor(g),y=x-m,b=g-v;y=y*y*(3-2*y),b=b*b*(3-2*b);let _=(M,R)=>h[R%d*d+M%d];t[p*Cn+u]+=f*((1-b)*((1-y)*_(m,v)+y*_(m+1,v))+b*((1-y)*_(m,v+1)+y*_(m+1,v+1)))}}let i=1/0,s=-1/0;for(let c of t)i=Math.min(i,c),s=Math.max(s,c);let r=new Uint8Array(Cn*Cn);for(let c=0;c<t.length;c++)t[c]=(t[c]-i)/(s-i),r[c]=Math.round(t[c]*255);let a=Float32Array.from(t).sort(),o=new ts(r,Cn,Cn,tr);return o.wrapS=o.wrapT=wi,o.magFilter=o.minFilter=tn,o.needsUpdate=!0,pu={texture:o,sample:(c,d)=>{let h=(c%1+1)%1*Cn,f=(d%1+1)%1*Cn,p=Math.floor(h)%Cn,u=Math.floor(f)%Cn,x=h-Math.floor(h),g=f-Math.floor(f),m=(v,y)=>t[y%Cn*Cn+v%Cn];return(1-g)*((1-x)*m(p,u)+x*m(p+1,u))+g*((1-x)*m(p,u+1)+x*m(p+1,u+1))},threshold:c=>a[Math.min(a.length-1,Math.floor((1-Eh(c))*a.length))]??2}}var a3="varying vec3 world; void main(){ vec4 w = modelMatrix * vec4(position,1.); world = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",o3=`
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
}`;function l3(n){return Bt(n.mode)?{azimuth:0,elevation:90,plan:!0,lean:0,bearing:0}:n.orbital?{azimuth:0,elevation:90,plan:!0,lean:1/Math.tan(Math.max(20,n.elevation)*Xi),bearing:n.azimuth}:{azimuth:n.azimuth,elevation:Math.max(4,n.elevation),plan:!1,lean:0,bearing:n.azimuth}}var c3=30,d1=new Et,h1=new Et;function mu(n,e,t){let i=l3(t),s=i.azimuth*Xi,r=i.elevation*Xi,a=e*c3;n.fov=2*Math.atan(e/2/(4/3)/a)/Xi,n.aspect=4/3,n.near=a-e*6,n.far=a+e*9,n.position.set(Math.sin(s)*Math.cos(r)*a,Math.sin(r)*a,-Math.cos(s)*Math.cos(r)*a),n.up.set(0,i.plan?0:1,i.plan?-1:0),n.lookAt(0,0,0),n.userData.pose=i,n.updateMatrixWorld(),f1(n)}function f1(n){n.updateProjectionMatrix();let e=n.userData.pose;if(!e?.lean)return;let t=e.bearing*Xi;d1.set(1,-e.lean*Math.sin(t),0,0,0,1,0,0,0,e.lean*Math.cos(t),1,0,0,0,0,1),h1.copy(n.matrixWorld).invert(),n.projectionMatrix.multiply(h1).multiply(d1).multiply(n.matrixWorld),n.projectionMatrixInverse.copy(n.projectionMatrix).invert()}function Tl(n,e){if(!e)n.clearViewOffset();else{let{zoom:t,x:i,y:s,width:r,height:a}=e,o=Math.min(4,3*r/a),l=Math.min(3,4*a/r);n.setViewOffset(4*t,3*t,2*t-o*(.5+i),1.5*t-l*(.5+s),o,l)}f1(n)}function gu(n,e){let t=Math.min(4,3*e.width/e.height);return n*t/(4*e.zoom)/e.width}function xu(n,e,t){let i=new Yt;mu(i,n.extent,n),Tl(i,n.crop);let s=new G(e*2-1,1-t*2,-1).unproject(i),r=new G(e*2-1,1-t*2,1).unproject(i),a=s.y/(s.y-r.y);return{x:s.x+(r.x-s.x)*a,z:s.z+(r.z-s.z)*a}}var uu;function d3(){if(uu)return uu;let n=document.createElement("canvas");n.width=n.height=256;let e=n.getContext("2d"),t=e.createImageData(256,256),i=77;for(let s=0;s<t.data.length;s+=4){i=Math.imul(i,1664525)+1013904223>>>0;let r=i>>>24;t.data.set([r,r,r,255],s)}return e.putImageData(t,0,0),uu=n}function p1(n){let e=new cs({antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});e.shadowMap.enabled=!0,e.shadowMap.type=Ks,e.toneMapping=zi,e.outputColorSpace=Ht;let t=new Si,i=new Yt,s=new Ei(16773852,3),r=new Cs(13624575,3756636,1);s.castShadow=!0,s.shadow.mapSize.setScalar(2048),s.shadow.bias=-4e-4,s.shadow.normalBias=.6,t.add(s,s.target,r);let a=r3(),o=(I,w)=>{let E=new ft(new oi(1,1).rotateX(-Math.PI/2),new nn({uniforms:{tile:{value:a.texture},drift:{value:new Fe},shift:{value:new Fe},threshold:{value:2},scale:{value:El},tint:{value:new tt(1,1,1)},strength:{value:1},sun:{value:new Fe}},vertexShader:a3,fragmentShader:o3,transparent:!0,depthWrite:!1}));return E.position.y=I,E.renderOrder=w,E.frustumCulled=!1,t.add(E),E},l=o(6,8),c=o(Sh,10),d=new Map,h=null,f=null,p=null,u=Date.parse(n.epoch);function x(I,w){let E=I.id+(w?"/ccd":"");if(!d.has(E)){let L=c1(I,w);L.group.visible=!1,t.add(L.group),d.set(E,L)}let A=d.get(E);return h!==A&&(h&&(h.group.visible=!1),A.group.visible=!0,h=A),A}function g(I,w){let E=n.weather.flow,A=Math.cos(I.lat*Xi),L=E.u*111200*A/3600,S=E.v*111200/3600;return{x:-L*w*El,y:S*w*El}}function m(I,w,E){let A=Bt(w.mode),L=h.extent,S,k,P,D=!0;if(A){let U=w.azimuth*Xi,H=Math.max(9,Math.min(60,w.elevation))*Xi;S=new G(Math.sin(U)*Math.cos(H),Math.sin(H),-Math.cos(U)*Math.cos(H)),k=3.4,P=.06}else if(w.mode==="IR")S=new G(.2,1,.1).normalize(),k=.7,P=2.1,D=!1;else{let U=Gd(I.lat,I.lon,u+E*1e3),H=Eh((U.y+.02)/.22);S=new G(U.x,Math.max(.05,U.y),U.z).normalize(),k=3.3*H,P=.12+1.15*H,s.color.setHex(16773852).lerp(new tt(16753756),.8*(1-Eh(U.y/.35)))}w.mode!=="EO"&&s.color.setHex(16777215),s.position.copy(S).multiplyScalar(L*3),s.target.position.set(0,0,0),s.intensity=k,s.castShadow=D,r.intensity=P,r.color.setHex(w.mode==="EO"?13624575:16777215),r.groundColor.setHex(w.mode==="EO"?3756636:8947848);let F=s.shadow.camera,B=L*.62;return F.right!==B&&(Object.assign(F,{left:-B,right:B,top:B,bottom:-B,near:L*.5,far:L*6}),F.updateProjectionMatrix()),S}function v(I,w,E,A){let L=Bt(w.mode)?0:w.cloud??0,S=g(I,E),k=h.extent*14,P=L<.012?2:a.threshold(L);for(let F of[c,l])F.visible=L>=.012,F.scale.set(k,1,k),F.material.uniforms.threshold.value=P,F.material.uniforms.drift.value.set(S.x,S.y);let D=w.mode==="EO"?Eh((A.y-.05)/.2):1;return c.material.uniforms.tint.value.setScalar(w.mode==="IR"?.2:.25+.75*D),c.material.uniforms.sun.value.set(A.x,A.z),l.material.uniforms.tint.value.setScalar(0),l.material.uniforms.strength.value=w.mode==="EO"?.42*D:0,l.material.uniforms.shift.value.set(A.x/A.y*Sh,A.z/A.y*Sh),l.visible&&(l.visible=w.mode==="EO"),{threshold:P,d:S}}function y(I,w,E,A){let L=Math.max(64,Math.round(A.width)),S=Math.max(64,Math.round(A.height)),k=x(I,w.ccd);r1(w.mode==="ISAR"?"SAR":w.mode),k.animate(E),mu(i,k.extent,w);let P=m(I,w,E);v(I,w,E,P);let D=Bt(w.mode);t.background=new tt(D?0:w.mode==="IR"?1907997:8362928),e.toneMappingExposure=D?1.5:w.mode==="IR"?1.05:1.08;let F=gu(k.extent,{...A,width:L,height:S}),B=Math.max(1,w.gsd/F/(D?1:1.15)),U=Math.max(48,Math.round(L/B)),H=Math.max(36,Math.round(S/B));e.setPixelRatio(1),e.setSize(U,H,!1),Tl(i,{...A,width:L,height:S}),e.render(t,i),Tl(i,null),f??(f=document.createElement("canvas")),(f.width!==L||f.height!==S)&&(f.width=L,f.height=S);let Y=f.getContext("2d",{alpha:!1});return Y.save(),Y.imageSmoothingEnabled=!0,Y.imageSmoothingQuality=B>2.5?"low":"high",Y.filter=D?"grayscale(1) contrast(1.35) brightness(1.1)":w.mode==="IR"?"grayscale(1) contrast(1.2)":"none",Y.drawImage(e.domElement,0,0,U,H,0,0,L,S),Y.filter="none",b(Y,L,S,w,E,k,A,B),Y.restore(),f}function b(I,w,E,A,L,S,k,P){let D=Bt(A.mode),F=d3(),B=I.createPattern(F,"repeat"),U=Math.floor(L*9)*37%256;if(!D&&A.mode==="EO"){let Y=.03+.3*(1-Math.sin(Math.max(4,A.elevation)*Xi))**1.5;I.fillStyle=`rgba(176,196,212,${Y})`,I.fillRect(0,0,w,E)}if(I.save(),I.translate(-U,-(U*7%256)),I.fillStyle=B,D){let Y=Math.max(1,Math.min(4,P*.8));I.scale(Y,Y),I.globalCompositeOperation="multiply",I.globalAlpha=A.mode==="ISAR"?.82:.7,I.fillRect(0,0,(w+512)/Y,(E+512)/Y),I.globalCompositeOperation="screen",I.globalAlpha=.1,I.fillRect(0,0,(w+512)/Y,(E+512)/Y)}else I.globalCompositeOperation="overlay",I.globalAlpha=A.mode==="IR"?.22:.09+.05*Math.min(3,P),I.fillRect(0,0,w+512,E+512);I.restore();let H=_(0,0,k,w,E);if(A.dazzle>0){let Y=Math.hypot(w,E)*(.16+.5*A.dazzle)*Math.min(2.2,Math.sqrt(k.zoom)),ve=.92+.08*Math.sin(L*13);I.save(),I.globalCompositeOperation="screen";let X=I.createRadialGradient(H.x,H.y,0,H.x,H.y,Y*ve);X.addColorStop(0,"#ffffff"),X.addColorStop(.34+.2*A.dazzle,"#fffffff2"),X.addColorStop(.62,"#d9ffe0aa"),X.addColorStop(.82,"#7dffa033"),X.addColorStop(1,"#3cff7a00"),I.fillStyle=X,I.fillRect(0,0,w,E),I.globalAlpha=.85*A.dazzle;let oe=I.createLinearGradient(H.x-Y*.12,0,H.x+Y*.12,0);oe.addColorStop(0,"#ffffff00"),oe.addColorStop(.5,"#ffffff"),oe.addColorStop(1,"#ffffff00"),I.fillStyle=oe,I.fillRect(H.x-Y*.12,0,Y*.24,E),I.restore()}if(A.jam>0){I.save();let Y=911+Math.floor(L*6),ve=()=>(Y=Math.imul(Y,1664525)+1013904223>>>0,Y/4294967296);I.fillStyle=B,I.globalCompositeOperation="screen";for(let X=0;X<26*A.jam;X++){let oe=ve()*E,Ee=E*(.012+.09*ve()*A.jam);I.globalAlpha=.45+.55*ve(),I.fillRect(0,oe,w,Ee),I.fillStyle="#ffffff",I.globalAlpha=.1+.3*ve(),I.fillRect(0,oe,w,Ee),I.fillStyle=B}I.globalAlpha=.5*A.jam,I.fillRect(0,0,w,E),I.restore()}A.dark&&(I.fillStyle="rgba(2,5,12,.93)",I.fillRect(0,0,w,E))}function _(I,w,E,A,L){Tl(i,{...E,width:A,height:L});let S=new G(I,0,w).project(i);return Tl(i,null),{x:(S.x+1)/2*A,y:(1-S.y)/2*L}}function M(I,w,E,A){let L=x(I,w.ccd),S=Bt(w.mode);mu(i,L.extent,w);let k=A.width,P=A.height,D=w.azimuth*Xi,F=Sh/Math.tan(Math.max(4,w.elevation)*Xi),B=S?0:w.cloud??0,U=B<.012?2:a.threshold(B),H=g(I,E),Y=_(0,0,A,k,P),ve=w.dazzle>0?Math.hypot(k,P)*(.16+.5*w.dazzle)*Math.min(2.2,Math.sqrt(A.zoom))*.62:0,X=0,oe=0;for(let Ee of L.evidence)for(let[j,Z]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){let W=Ee.x+j*Ee.r,de=Ee.z+Z*Ee.r,he=_(W,de,A,k,P);if(oe++,he.x<0||he.x>k||he.y<0||he.y>P||ve&&Math.hypot(he.x-Y.x,he.y-Y.y)<ve)continue;let Re=W+Math.sin(D)*F,be=de-Math.cos(D)*F;a.sample(Re*El+H.x,be*El+H.y)>U+.01||X++}return oe?X/oe:0}function R(){for(let I of d.values())I.dispose();for(let I of[c,l])I.geometry.dispose(),I.material.dispose();e.dispose(),e.forceContextLoss()}return{frame:y,visible:M,dispose:R,extentOf:I=>I.extent_m}}var h3="watchfloor.imagery",bu="shots",u1="image/jpeg",Th=new Map,vu=new Map,yu=(n,e)=>JSON.stringify([n.id,n.seed,n.epoch,e]);function f3(){return new Promise((n,e)=>{if(!globalThis.indexedDB){e(new Error("no database"));return}let t=indexedDB.open(h3,1);t.onupgradeneeded=()=>t.result.createObjectStore(bu),t.onerror=t.onblocked=()=>e(t.error||new Error("blocked")),t.onsuccess=()=>n(t.result)})}async function m1(n,e){let t=await f3();try{return await new Promise((i,s)=>{let r=t.transaction(bu,n),a=e(r.objectStore(bu));r.oncomplete=()=>i(a?.result),r.onabort=r.onerror=()=>s(r.error)})}finally{t.close()}}function p3(n){let e=Math.min(1,360/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL(u1,.72)}async function g1(n,e,t){let i=yu(n,e),s=p3(t),r=await new Promise(a=>t.toBlob(a,u1,.92));if(!r)return"failed";Th.set(i,{image:r,thumb:s});try{return await m1("readwrite",a=>a.put({image:r,thumb:s},i)),"saved"}catch{return"session"}}async function x1(n,e){let t=yu(n,e);if(Th.has(t))return Th.get(t);try{let i=await m1("readonly",s=>s.get(t));if(i?.image)return Th.set(t,i),i}catch{}return null}async function wu(n,e){let t=await x1(n,e),i=yu(n,e);return t?(vu.has(i)||vu.set(i,URL.createObjectURL(t.image)),{url:vu.get(i),thumb:t.thumb}):null}async function Al(n,e){return(await x1(n,e))?.thumb||null}var Ja={below:["No access","The satellite is below the elevation it needs to image any open requirement."],range:["Out of range","No open requirement is within this sensor's reach from here."],ground:["On the ground","Task the aircraft to launch it."],horizon:["Below the horizon","The target is beyond the sensor's line of sight."],weather:["Orbit untenable","Severe convection: the aircraft cannot hold a stable orbit here."],damaged:["Sensor lost","Battle damage: the sensor turret is gone. The aircraft is recovering to base."],lost:["Aircraft lost","This aircraft was shot down."],downlink:["No downlink","The downlink is jammed: there is no connection to the satellite."],offline:["Payload offline","The operator has taken the payload offline."],manoeuvre:["Unavailable","The satellite is manoeuvring to avoid debris and cannot image."],preempted:["Unavailable","Re-tasked to a higher-priority national requirement outside the theater."]},v1=1920;function b1(n,{world:e,game:t,clock:i},s,{preferred:r,renderEarth:a,onExit:o,onSource:l,onTask:c,onShutter:d,onNotice:h,onPlayback:f,canRecord:p}){let u=Pn(s),x=p1(e),g=r||null,m=!1,v=1,y,b=!1,_=-1/0,M="",R=null,I=!1,w=()=>Wi(t,i.t).filter(D=>D.asset===s.id).length,E=D=>D.commercial?{...D,gsd:Math.max(D.gsd*5,2.6)}:D,A=(D,F)=>({...D,orbital:u,cloud:D.cloud});function L(D){if(u){let U=pi(e,t.sim,s,D);return U.down?`${U.why} \xB7 until ${Se(U.until)}`:R?.look.pass?`In access of ${R.pir.id} \xB7 ${Math.max(0,Math.ceil(R.look.pass.end-D))} s left`:"Automatic orbit"}let F=en(t.sim,s.id,D);if(!F||F.lost)return"Aircraft lost";let B=F.pir?` \xB7 ${F.pir}`:"";return{parked:`Parked at ${s.home.name}`,turnaround:`Turning round until ${Se(F.readyAt)}`,repair:`In repair until ${Se(F.readyAt)}`,transit:`En route${B} \xB7 ETA ${F.eta?Se(F.eta):""}`,station:`On station${B} \xB7 ${F.profile==="close"?"close orbit":"stand-off orbit"}`,hold:`Turned away${B} \xB7 holding outside the ring`,holding:`Holding \xB7 ${s.holding?.name||"on patrol"}`,rtb:F.damaged?"Mission-killed \xB7 recovering to base":"Returning to base"}[F.phase]||""}function S(D,F=!1){if(b)return;let B=i.t,U=ja(e,t.sim,s,B);U.some(Re=>Re.pir.id===g)||(g=U[0]?.pir.id||null);let H=U.find(Re=>Re.pir.id===g)||null,Y=[Math.floor(B*(i.playing?4:1e6)),i.playing,i.rate,g,m,v,U.length,w()].join("/");if(!F&&(Y===M||D-_<45))return;M=Y,_=D,R=H;let ve={t:B,playing:i.playing,rate:i.rate,shots:w(),targets:U.length,status:L(B),canWide:!!a},X=u?null:en(t.sim,s.id,B),oe=null;if(u){let Re=pi(e,t.sim,s,B);Re.down&&(oe=[Ja[Re.code][0],`${Re.why}. Back at ${Se(Re.until)}.`])}else!X||X.lost?oe=Ja.lost:X.airborne?X.damaged&&(oe=Ja.damaged):oe=[L(B),"Task the aircraft from the map to launch it."];if(oe){y.update({...ve,frame:null,emptyTitle:oe[0],emptyDetail:oe[1],wide:!1});return}if(!H||m){let Re=a?a(s,B,v,!u):null,be=!H&&!u&&nu(e,t.sim,s,e.pirs[0],B).reason==="weather"?Ja.weather:null;y.update({...ve,frame:Re,wide:!0,wideZoom:v,mode:u?s.sensor:"WIDE",data:"",north:null,metres:null,canShoot:!1,emptyTitle:(be||Ja[u?"below":"range"])[0],emptyDetail:(be||Ja[u?"below":"range"])[1],target:H?`${H.pir.id} \xB7 ${H.pir.title}`:"",condition:H?"":k(B)});return}let{pir:Ee,look:j}=H,Z=A(E(j),Ee),W=Bt(j.mode),de=[`<b>${j.mode}</b> ${ks[j.mode]}`,`GSD <b>${Z.gsd.toFixed(2)} m</b> ${Rn[$n(Z.gsd)]}`,`NIIRS <b>${(5-3.32*Math.log10(Z.gsd/.63)).toFixed(1)}</b>`,`EL <b>${Math.round(j.elevation)}\xB0</b>`,`AZ <b>${String(Math.round(j.azimuth)).padStart(3,"0")}\xB0</b>`,`SLANT <b>${Math.round(j.slantKm)} km</b>`,W?"CLOUD <b>n/a</b>":`CLOUD <b>${Wt(j.cloudField)}</b> \xB7 CFLOS <b>${Wt(j.cflos)}</b>`,W?"":`SUN <b>${Math.round(j.sun)}\xB0</b>`].filter(Boolean).map(Re=>`<span>${Re}</span>`).join(""),he=j.commercial?`Commercial order: browse preview only. Full resolution is delivered ${Math.round(j.latency/3600)} h after collection.`:j.dark?"No daylight at the target: an optical sensor has nothing to image.":j.dazzle?"Sensor dazzled: a ground laser is in the optics.":j.jam?"Radar jammed: noise in the receive band.":j.latency?"Exploitation backlog: this image is delivered six hours late.":"";y.update({...ve,wide:!1,mode:j.mode,target:`${Ee.id} \xB7 ${Ee.title}`,data:de,notice:he,warn:!!(j.dark||j.dazzle||j.jam),frame:Re=>x.frame(Ee,Z,B,Re),canShoot:!I,why:I?"Saving the exposure\u2026":"",north:W||u?0:-(j.azimuth+180),metres:W||u?Re=>gu(Ee.extent_m,Re):null,condition:`${Ee.id} \xB7 ${Ee.question}`})}function k(D){if(!u)return"";let F=null;for(let B of t.sim.pirs.filter(U=>U.issued<=D))for(let U of Gi(e,s,B))U.start>D&&(!F||U.start<F.pass.start)&&(F={pass:U,pir:B});return F?`Next access: ${F.pir.id} at ${Se(F.pass.start)}, elevation ${Math.round(F.pass.maxElevation)}\xB0`:"No further access to an open requirement today"}async function P(D){if(!R||I||m)return;if(p&&!p()){h?.("You are reviewing the past. Return to the latest time to take an exposure.",!0);return}let F=i.t,{pir:B,look:U}=R,H=t.nextId("IMG"),Y=!!U.commercial&&Kn(e.seed,`bump:${s.id}:${B.key}:${U.pass?.start}`)<(s.bump_risk||0),ve=A(U,B),X={zoom:D.zoom,x:D.x,y:D.y,width:v1,height:Math.round(v1*D.height/D.width)},oe={id:H,t:F,asset:s.id,pir:B.id,mode:U.mode,gsd:U.gsd,elevation:U.elevation,azimuth:U.azimuth,slantKm:U.slantKm,sun:U.sun,cloud:U.cloud,cflos:U.cflos,dark:!!U.dark,orbital:u,extent:B.extent_m,crop:X,fx:{dazzle:U.dazzle||0,jam:U.jam||0,ccd:!!U.ccd},availableAt:F+(U.latency||0),commercial:!!U.commercial,bumped:Y,visible:Y?0:x.visible(B,ve,F,X)};if(Y){t.addShot(oe),h?.(`${s.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`,!0),S(performance.now(),!0);return}I=!0,S(performance.now(),!0);let Ee=x.frame(B,ve,F,X),j=document.createElement("canvas");j.width=Ee.width,j.height=Ee.height,j.getContext("2d").drawImage(Ee,0,0);let Z=await g1(e,H,j);b||(t.addShot(oe),I=!1,d?.(oe,j,Z),S(performance.now(),!0))}return y=s1(n,{source:s.name,sourceType:s.roster?.type||s.type||"",mode:u?s.sensor:"EO",onExit:o,onTask:u?void 0:c,onSource:()=>l?.(g),onEarth:a?D=>{D==null?m=!m:v=Zt(D,1,16),S(performance.now(),!0)}:void 0,onTime:D=>{Wd(i,D),f?.(),S(performance.now(),!0)},onCycle:D=>{let F=ja(e,t.sim,s,i.t).map(B=>B.pir.id);m=!1,F.length&&(g=F[(Math.max(0,F.indexOf(g))+F.length+D)%F.length]),y.reframe(),S(performance.now(),!0)},onShutter:D=>{P(D)}}),S(performance.now(),!0),{update:S,target:()=>g,dispose(){b=!0,y.dispose(),x.dispose()}}}var Rl="Not determinable from this image",_u={AMPHIB:{place:"East pier and hardstand, Yulin Naval Base",observables:[{id:"count",level:"detect",prompt:"Large hulls alongside the east pier",options:["None","One or two","Three or four","Five or more"],truth:{true:2,benign:2,different:2}},{id:"type",level:"identify",prompt:"Hull type, by length and deck layout",options:["Amphibious assault ships","Roll-on/roll-off ferries and a hospital ship","Minelayers and ammunition auxiliaries","Destroyers or frigates"],truth:{true:0,benign:1,different:2}},{id:"activity",level:"classify",prompt:"Activity on the hardstand",options:["Military vehicles staged in rows","Buses and crowds on foot","Cylindrical objects on rail cradles being craned aboard","Hardstand empty"],truth:{true:0,benign:1,different:2}}],keys:[["Amphibious assault ship","230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate."],["Roll-on/roll-off ferry","170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft."],["Hospital ship","About 180 m. White hull, red crosses on the deck and sides."],["Minelayer","100 to 130 m. Grey. Mine rails running to the stern, a crane amidships."],["Ammunition auxiliary","110 to 130 m. Grey. Cargo kingposts and a clear working deck."]]},SORTIE:{place:"East pier, basin and harbour mouth, Yulin Naval Base",observables:[{id:"pier",level:"detect",prompt:"Large hulls alongside the east pier",options:["None: the pier is empty","One or two","Three or four"],truth:{true:0,benign:0,different:2}},{id:"where",level:"identify",prompt:"Where the large ships are",options:["At sea south of the harbour mouth, in column","On moorings inside the breakwater","Still alongside the pier"],truth:{true:0,benign:1,different:2}},{id:"sea",level:"identify",prompt:"Vessels under way outside the harbour mouth",options:["Four large ships, long wakes, heading south","None","A column of eight small fast craft"],truth:{true:0,benign:1,different:2}}],keys:[["Large ship under way","200 m and more. A long white wake; the bow wave shows the heading."],["Ship on a storm mooring","No wake. Lies to a buoy inside the breakwater, often with awnings rigged."],["Fast attack craft","About 43 m. A short hull with a wake several times its own length at speed."]]},SUBS:{place:"Ballistic-missile submarine piers, Yulin submarine base",observables:[{id:"berths",level:"detect",prompt:"Occupied berths at the four ballistic-missile submarine piers",options:["Two of four","Three of four","All four","None"],truth:{true:0,benign:0,different:2}},{id:"docks",level:"classify",prompt:"The dry docks on the north side",options:["Empty, gates open","Two hulls in dock, staging rigged, gates shut"],truth:{true:0,benign:1,different:0}},{id:"attack",level:"classify",prompt:"The attack-submarine piers to the south-west",options:["Three hulls alongside","Empty; a tender is leaving its berth"],truth:{true:0,benign:0,different:1}}],keys:[["Ballistic-missile submarine","About 135 m. A raised missile deck aft of the sail, with two rows of hatches."],["Nuclear attack submarine","About 110 m. Slender, no raised deck."],["Hull in dry dock","The dock floor is dry and grey, the gate is shut and staging surrounds the hull."]]},RADARS:{place:"North spit, Fiery Cross Reef",observables:[{id:"pads",level:"detect",prompt:"New construction on the north spit",options:["No new construction","Two new cleared pads with structures","Four or more new pads"],truth:{true:1,benign:1,different:1}},{id:"revet",level:"classify",prompt:"The pads",options:["Revetted: earth berms on three sides","Open, no revetment"],truth:{true:0,benign:1,different:0}},{id:"what",level:"target",prompt:"What stands on the pads",options:["Shelters carrying rotating flat-array antennas, with cable trenches","A radome on a mast, and a plant with storage tanks","Wheeled transporter-launchers with canisters elevated"],truth:{true:0,benign:1,different:2}}],keys:[["Air-search radar","A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut."],["Weather radar","A single white radome of about 6 m on a mast or small building. No revetment."],["Desalination plant","A long low building with a row of cylindrical storage tanks."],["Anti-ship missile launcher","A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by."]]},FIGHTERS:{place:"Airfield apron, Fiery Cross Reef",observables:[{id:"count",level:"detect",prompt:"Aircraft-sized objects on the apron",options:["None","One to four","Five to eight","More than eight"],truth:{true:2,benign:2,different:2}},{id:"type",level:"classify",prompt:"What the objects are",options:["Swept-wing fighters","Decoys: no undercarriage shadow, some collapsed","Large straight-wing uncrewed aircraft"],truth:{true:0,benign:1,different:2}},{id:"support",level:"classify",prompt:"Ground support on the apron",options:["Fuel bowsers and weapons trolleys alongside","None","Control vans with satellite dishes"],truth:{true:0,benign:1,different:2}}],keys:[["Fighter","About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage."],["Inflatable decoy","The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind."],["Strike drone","About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail."]]},COMBATANTS:{place:"Mid-strait, Bashi Channel",observables:[{id:"count",level:"detect",prompt:"Vessels in company, southbound",options:["None","Two","Three or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Two warships of 130 to 160 m","A ship of about 140 m with a small vessel of under 50 m","An auxiliary leading a low, narrow hull of about 75 m"],truth:{true:0,benign:1,different:2}},{id:"class",level:"classify",prompt:"Identifying features",options:["Gun forward, missile cells, mast, flight deck aft: destroyers","Large stern sheave and cable tanks: a cable ship, with a tug","Cranes and a surfaced submarine with a sail: a tender and a submarine"],truth:{true:0,benign:1,different:2}}],keys:[["Destroyer","About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft."],["Cable-laying ship","About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward."],["Tug","Under 40 m, broad for its length."],["Submarine tender","About 150 m. Grey auxiliary with heavy cranes amidships."],["Diesel submarine, surfaced","About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake."]]},BARRIER:{place:"Northern entrance, Bashi Channel",observables:[{id:"line",level:"detect",prompt:"A line of objects on the water",options:["A line of small objects with two vessels at one end","No line: two small craft working back and forth"],truth:{true:0,benign:0,different:1}},{id:"what",level:"classify",prompt:"What the objects are",options:["Rectangular pontoons, linked end to end","Circular pens, in a string under tow","No floating objects; spheres on the craft's stern racks"],truth:{true:0,benign:1,different:2}},{id:"across",level:"classify",prompt:"How it lies",options:["Across the entrance, anchored at the shore","Along the channel, moving with its tow","Nothing lies across the entrance"],truth:{true:0,benign:1,different:2}}],keys:[["Barrier pontoon","A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore."],["Aquaculture pen","A ring of about 28 m. Towed in a string by small tenders; each leaves a wake."],["Minelaying craft","About 18 m. A rack of spheres at the stern; a slow, regular track across the channel."]]},MILITIA:{place:"Lee of the bank, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Small vessels on the lee side of the bank",options:["Fewer than ten","About twenty","About forty","More than sixty"],truth:{true:2,benign:2,different:2}},{id:"pattern",level:"identify",prompt:"How they lie",options:["Rafted hull to hull in three tight clusters","Anchored singly, scattered"],truth:{true:0,benign:1,different:0}},{id:"what",level:"classify",prompt:"What they are",options:["Steel trawlers of one type, no nets, some with covered deck cargo","Mixed fishing boats with nets and floats on deck","Trawlers rafted round grey craft with canister launchers"],truth:{true:0,benign:1,different:2}}],keys:[["Militia trawler","About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters."],["Fishing boat","20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck."],["Missile boat","About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft."]]},SAG:{place:"East of Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels in the group",options:["One or two","Four","Six or more"],truth:{true:1,benign:1,different:1}},{id:"move",level:"identify",prompt:"What they are doing",options:["Under way in a loose formation, wakes","Drifting, no wakes, headings random","Stopped in pairs with small craft alongside"],truth:{true:0,benign:1,different:2}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["One warship of about 180 m and three of about 130 m","Four merchant ships of 190 to 225 m with deck cranes","Replenishment ships and tankers of about 180 m"],truth:{true:0,benign:1,different:2}}],keys:[["Cruiser","About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft."],["Frigate","About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft."],["Bulk carrier","190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft."],["Replenishment ship","About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft."],["Tanker","About 180 m. A deck of pipework along the centreline, the bridge aft."]]},DREDGE:{place:"Lagoon entrance, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels inside the lagoon entrance",options:["None","Three","Six or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers","A crane barge and two ships of 60 to 90 m","A heavy-lift ship of about 170 m and two barges"],truth:{true:0,benign:1,different:2}},{id:"works",level:"identify",prompt:"Works on the reef",options:["Floating pipelines onto the reef flat, fresh sand fill and a sediment plume","None: a vessel aground on the reef edge","A steel platform with a mast, set on piles"],truth:{true:0,benign:1,different:2}}],keys:[["Cutter-suction dredger","110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern."],["Crane barge","About 80 m by 28 m. A flat barge with one large crane."],["Survey ship","60 to 90 m. White, an A-frame aft."],["Heavy-lift ship","About 170 m, beam 40 m. A long open flat deck, bridge right forward."]]}},y1={none:0,detect:1,identify:2,classify:3,target:4};function Mu(n,e){return _u[n.key].observables.map(i=>{let s=!e.deceived&&y1[e.level]>=y1[i.level];return{id:i.id,prompt:i.prompt,determinable:s,answer:s?i.options[i.truth[n.variant]]:Rl}})}function Ah(n,e,t){let i=Mu(n,e),s=new Map((t?.answers||[]).map(a=>[a.id,a.answer])),r=i.map(a=>{let o=s.get(a.id)??null,l=o===a.answer?1:a.determinable&&o===Rl?.5:0;return{...a,given:o,credit:l}});return{rows:r,rate:r.length?r.reduce((a,o)=>a+o.credit,0)/r.length:0}}var Yi=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,Jt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function w1(n,{world:e,game:t,shot:i,url:s,clock:r,readOnly:a=!1,compare:o=[],loadImage:l,onClose:c,onSaved:d,onReport:h,onPlayback:f}){let p=t.sim.pirs.find(te=>te.id===i.pir),u=_u[p.key],x=hs(e,i.asset),g=document.activeElement,m=document.createElement("section");m.className="wf-exploit",m.setAttribute("role","dialog"),m.setAttribute("aria-modal","true"),m.setAttribute("aria-label","Image exploitation");let v=Bt(i.mode),y=[[i.mode,ks[i.mode]],["GSD",i.gsd.toFixed(2)+" m \xB7 "+Rn[$n(i.gsd)]],["NIIRS",Xd(i.gsd).toFixed(1)],["Elevation",Math.round(i.elevation)+"\xB0"],["Azimuth",String(Math.round(i.azimuth)).padStart(3,"0")+"\xB0"],["Slant",Math.round(i.slantKm)+" km"],v?["Cloud","not a factor"]:["Cloud",Wt(i.cloud)],v?null:["Sun",Math.round(i.sun)+"\xB0"]].filter(Boolean),b=new Map((i.finding?.answers||[]).map(te=>[te.id,te.answer]));m.innerHTML=`
    <header class="ex-top">
      ${r?`<div class="ex-watch" role="group" aria-label="Watch playback"><div><b></b><time></time></div>
        <button type="button" data-slower title="Slower playback" aria-label="Slower playback">${Yi("M11 6l-8 6 8 6zM21 6l-8 6 8 6z")}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster title="Faster playback" aria-label="Faster playback">${Yi("M3 6l8 6-8 6zM13 6l8 6-8 6z")}</button></div>`:""}
      <div class="ex-meta"><strong>${Jt(i.id)} \xB7 ${Jt(p.id)} \xB7 ${Jt(p.title)}</strong>
        <span>${Jt(x?.name||i.asset)} \xB7 ${Jt((x?.roster?.type||x?.type||"").split(" (")[0])} \xB7 collected ${Se(i.t)}</span></div>
      <button type="button" data-save title="Save this image chip as a PNG">${Yi("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save chip</span></button>
      <button type="button" data-close title="Close (Esc)" aria-label="Close exploitation">${Yi("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="ex-work">
      <div class="ex-view"><div class="ex-stage"><img alt="Collected image of the target" draggable="false"><svg class="ex-overlay" aria-hidden="true"></svg></div>
        <div class="ex-banner">${Jt(e.meta.classification)} \xB7 COMPUTER-GENERATED</div>
        <div class="ex-status" role="status"></div></div>
      <div class="ex-tools" role="group" aria-label="Image tools">
        <div class="ex-zoom"><button type="button" data-out title="Zoom out (\u2212)" aria-label="Zoom out">${Yi("M5 12h14")}</button><output></output>
          <button type="button" data-in title="Zoom in (+)" aria-label="Zoom in">${Yi("M5 12h14M12 5v14")}</button>
          <button type="button" data-fit title="Fit (0)">${Yi("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button></div>
        <button type="button" data-measure aria-pressed="false" title="Measure a length on the ground (M)">${Yi("M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2")} Measure</button>
        <button type="button" data-clear hidden title="Clear measurements">Clear</button>
        ${o.length?`<select data-compare aria-label="Compare with another image"><option value="">Compare with\u2026</option>${o.map(te=>`<option value="${Jt(te.id)}">${Jt(te.id)} \xB7 ${Jt(hs(e,te.asset)?.name||te.asset)} \xB7 ${Jt(te.mode)} \xB7 ${Se(te.t)}</option>`).join("")}</select>`:""}
        <label>Exposure <span data-ev></span><input type="range" data-exposure min="-2" max="2" step=".1" value="0" aria-label="Exposure"></label>
        <label>Contrast <span data-co></span><input type="range" data-contrast min="-80" max="120" value="0" aria-label="Contrast"></label>
        <button type="button" data-neutral title="Reset exposure and contrast">${Yi("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
      </div>
    </div>
    <aside class="ex-panel">
      <span class="ex-step">First-phase exploitation</span>
      <h2>${Jt(p.question)}</h2>
      <p class="ex-place">${Jt(u.place)} \xB7 requirement asks you to <b>${Jt(p.level)}</b> \xB7 needs ${Jt(Rn[p.min_res])} imagery</p>
      <dl class="ex-facts">${y.map(([te,re])=>`<div><dt>${Jt(te)}</dt><dd>${Jt(re)}</dd></div>`).join("")}</dl>
      <form class="ex-sheet">
        ${u.observables.map((te,re)=>`<fieldset data-observable="${Jt(te.id)}"><legend><b>${re+1}</b> ${Jt(te.prompt)}</legend>
          ${[...te.options,Rl].map(N=>`<label><input type="radio" name="o-${Jt(te.id)}" value="${Jt(N)}" ${b.get(te.id)===N?"checked":""} ${a?"disabled":""}><span>${Jt(N)}</span></label>`).join("")}
        </fieldset>`).join("")}
        <label class="ex-note">Analyst note on this image<textarea rows="3" maxlength="600" placeholder="What else the image shows; what it does not." ${a?"disabled":""}>${Jt(i.finding?.note||"")}</textarea></label>
      </form>
      <details class="ex-keys"><summary>Recognition keys</summary>${u.keys.map(([te,re])=>`<p><b>${Jt(te)}</b> ${Jt(re)}</p>`).join("")}
        <p class="ex-rule">Measure a hull before you name it. Imaging radar shows size, outline and layout, never colour or markings.</p></details>
      <div class="ex-actions"><p role="status"></p>
        <button type="button" data-record ${a?"disabled":""}>Record findings</button>
        <button type="button" data-report class="wf-primary" ${a?"disabled":""}>Record and open the report ${Yi("M3 12h18m-6-6 6 6-6 6")}</button></div>
    </aside>`,n.append(m);let _=te=>m.querySelector(te),M=_(".ex-view"),R=_(".ex-stage"),I=_("img"),w=_(".ex-overlay"),E=_(".ex-status"),A=1,L=0,S=0,k=0,P=0,D={w:i.crop.width,h:i.crop.height},F=!1,B=!1,U=null,H=[],Y=new Map;I.onload=()=>{D={w:I.naturalWidth,h:I.naturalHeight},w.setAttribute("viewBox",`0 0 ${D.w} ${D.h}`),X()},I.src=s,w.setAttribute("viewBox",`0 0 ${D.w} ${D.h}`);function ve(){let te=Math.max(0,(k*A-M.clientWidth)/2),re=Math.max(0,(P*A-M.clientHeight)/2);L=Zt(L,-te,te),S=Zt(S,-re,re),R.style.width=k+"px",R.style.height=P+"px",R.style.transform=`translate(-50%,-50%) translate(${L}px,${S}px) scale(${A})`,_(".ex-zoom output").value=A.toFixed(1)+"\xD7",_("[data-out]").disabled=A<=1,_("[data-in]").disabled=A>=12,Z()}function X(){let te=Math.min(M.clientWidth/D.w,M.clientHeight/D.h);te&&(k=D.w*te,P=D.h*te,ve())}function oe(te,re=0,N=0,C=0,q=0){let le=Zt(A*te,1,12);L=re+(L-re)*le/A+C,S=N+(S-N)*le/A+q,A=le,ve()}function Ee(te){let re=R.getBoundingClientRect();return{u:Zt((te.clientX-re.left)/re.width,0,1),v:Zt((te.clientY-re.top)/re.height,0,1)}}let j=(te,re)=>{let N=xu(i,te.u,te.v),C=xu(i,re.u,re.v);return Math.hypot(N.x-C.x,N.z-C.z)};function Z(){let te=U?[...H,U]:H,re=D.w/(k*A||1);w.innerHTML=te.map(N=>{let C=N.a.u*D.w,q=N.a.v*D.h,le=N.b.u*D.w,_e=N.b.v*D.h,fe=j(N.a,N.b),Ge=fe>=1e3?(fe/1e3).toFixed(2)+" km":fe>=20?Math.round(fe)+" m":fe.toFixed(1)+" m";return`<g><line x1="${C}" y1="${q}" x2="${le}" y2="${_e}" stroke="#000" stroke-width="${4*re}" opacity=".55"/>
        <line x1="${C}" y1="${q}" x2="${le}" y2="${_e}" stroke="#ffe27a" stroke-width="${1.6*re}"/>
        <circle cx="${C}" cy="${q}" r="${3.5*re}" fill="#ffe27a"/><circle cx="${le}" cy="${_e}" r="${3.5*re}" fill="#ffe27a"/>
        <text x="${(C+le)/2}" y="${(q+_e)/2-9*re}" font-size="${14*re}" font-weight="600" text-anchor="middle" fill="#ffe27a" stroke="#000" stroke-opacity=".75" stroke-width="${2.4*re}" stroke-linejoin="round" paint-order="stroke"
          font-family="ui-monospace,monospace">${Ge}</text></g>`}).join(""),_("[data-clear]").hidden=!H.length}function W(te){B=te,_("[data-measure]").setAttribute("aria-pressed",String(te)),M.classList.toggle("measuring",te),E.textContent=te?v||i.orbital?"Drag along a feature to measure it on the ground.":"Drag along a feature. An oblique view measures on the water or ground plane; heights stretch it.":""}M.addEventListener("wheel",te=>{te.preventDefault();let re=M.getBoundingClientRect(),N=te.deltaY*(te.deltaMode===1?16:te.deltaMode===2?re.height:1);oe(Math.exp(-Zt(N,-160,160)*.0042),te.clientX-re.left-re.width/2,te.clientY-re.top-re.height/2)},{passive:!1}),M.onpointerdown=te=>{if(!(te.button||Y.size>=2)&&(M.setPointerCapture(te.pointerId),Y.set(te.pointerId,te),B&&Y.size===1)){let re=Ee(te);U={a:re,b:re}}},M.onpointermove=te=>{if(!Y.has(te.pointerId))return;if(U&&Y.size===1){U.b=Ee(te),Y.set(te.pointerId,te),Z();return}let re=()=>{let[Ne,Xe=Ne]=Y.values();return[(Ne.clientX+Xe.clientX)/2,(Ne.clientY+Xe.clientY)/2,Math.max(1,Math.hypot(Ne.clientX-Xe.clientX,Ne.clientY-Xe.clientY))]},[N,C,q]=re();Y.set(te.pointerId,te);let[le,_e,fe]=re(),Ge=M.getBoundingClientRect();oe(fe/q,N-Ge.left-Ge.width/2,C-Ge.top-Ge.height/2,le-N,_e-C)},M.onpointerup=M.onpointercancel=M.onlostpointercapture=te=>{U&&Y.has(te.pointerId)&&(Math.hypot(U.a.u-U.b.u,U.a.v-U.b.v)>.004&&(H.push(U),H.length>8&&H.shift()),U=null,Z()),Y.delete(te.pointerId)},_("[data-in]").onclick=()=>oe(1.5),_("[data-out]").onclick=()=>oe(1/1.5),_("[data-fit]").onclick=()=>{A=1,L=S=0,ve()},_("[data-measure]").onclick=()=>W(!B),_("[data-clear]").onclick=()=>{H.length=0,Z()};let de=_("[data-exposure]"),he=_("[data-contrast]");function Re(){let te=de.valueAsNumber,re=he.valueAsNumber;I.style.filter=te||re?`brightness(${2**te}) contrast(${1+re/100})`:"none",_("[data-ev]").textContent=(te>0?"+":"")+te.toFixed(1)+" EV",_("[data-co]").textContent=(re>0?"+":"")+re+"%",_("[data-neutral]").disabled=!te&&!re}de.oninput=he.oninput=Re,_("[data-neutral]").onclick=()=>{de.value=he.value="0",Re()},Re();let be=_("[data-compare]");be&&(be.onchange=async()=>{let te=be.value&&await l(be.value);F||(I.src=te?.url||s,H.length=0,U=null,Z(),M.classList.toggle("comparing",!!te),E.textContent=te?"Showing the comparison image. Measurements and the worksheet apply to "+i.id+" only.":"",te&&W(!1),_("[data-measure]").disabled=!!te)}),_("[data-save]").onclick=()=>{let te=document.createElement("canvas"),re=46;te.width=D.w,te.height=D.h+re;let N=te.getContext("2d");N.fillStyle="#05101a",N.fillRect(0,0,te.width,te.height),N.filter=I.style.filter||"none",N.drawImage(I,0,0,D.w,D.h),N.filter="none",N.fillStyle="#dfe9ee",N.font="600 16px ui-monospace,monospace",N.fillText(`${e.meta.classification} \xB7 COMPUTER-GENERATED`,14,D.h+19),N.fillStyle="#9fb4c0",N.font="14px ui-monospace,monospace",N.fillText(`${i.id} \xB7 ${p.id} ${p.title} \xB7 ${x?.name||i.asset} ${i.mode} \xB7 ${Se(i.t)} \xB7 GSD ${i.gsd.toFixed(2)} m \xB7 EL ${Math.round(i.elevation)}\xB0`,14,D.h+38),te.toBlob(C=>{if(!C)return;let q=document.createElement("a");q.href=URL.createObjectURL(C),q.download=`Watchfloor-${i.id}-${p.id}.png`,q.click(),setTimeout(()=>URL.revokeObjectURL(q.href),4e3)})};let Ae=_(".ex-actions p");function K(){let te=u.observables.map(N=>({id:N.id,prompt:N.prompt,answer:m.querySelector(`input[name="o-${N.id}"]:checked`)?.value||null}));return te.filter(N=>!N.answer).length?(Ae.textContent=`Answer every line. Where the image cannot show it, say so: \u201C${Rl}\u201D.`,null):{answers:te,note:_("textarea").value.trim(),t:r?.t??i.t,measured:H.length}}function xe(te){let re=K();re&&(d?.(re),Ae.textContent="Findings recorded with "+i.id+".",te?.())}_("[data-record]").onclick=()=>xe(),_("[data-report]").onclick=()=>xe(()=>{Ce(),h?.()});function ge(){if(!r||F)return;let{playing:te,rate:re,t:N}=r;_(".ex-watch b").textContent=(te?re<0?"Replay":"Live":"Paused")+" \xB7 "+Math.abs(re)+"\xD7",_(".ex-watch time").textContent=sr(N)+"Z";let C=_("[data-playback]"),q=te?"Pause (P)":"Play (P)";C.title!==q&&(C.title=q,C.setAttribute("aria-label",q),C.innerHTML=Yi(te?"M8 5v14M16 5v14":"M7 4l12 8-12 8z"))}if(r){let te=re=>{Wd(r,re),ge(),f?.()};_("[data-playback]").onclick=()=>te("toggle"),_("[data-slower]").onclick=()=>te("slower"),_("[data-faster]").onclick=()=>te("faster"),ge()}function Ce(){F||(F=!0,Oe.disconnect(),window.removeEventListener("keydown",Ve,!0),m.remove(),g?.focus?.({preventScroll:!0}))}function z(){F||(Ce(),c?.())}function Ve(te){if(te.altKey||te.metaKey||te.ctrlKey||(te.stopPropagation(),/^(TEXTAREA|SELECT)$/.test(te.target.tagName)&&te.key!=="Escape")||te.target.type==="radio"&&te.key.startsWith("Arrow")||te.target.type==="range"&&te.key.startsWith("Arrow"))return;let re={Escape:z,"+":()=>oe(1.5),"=":()=>oe(1.5),"-":()=>oe(1/1.5),0:_("[data-fit]").onclick,m:()=>W(!B),p:()=>r&&_("[data-playback]").onclick(),ArrowLeft:()=>oe(1,0,0,60,0),ArrowRight:()=>oe(1,0,0,-60,0),ArrowUp:()=>oe(1,0,0,0,60),ArrowDown:()=>oe(1,0,0,0,-60)},N=re[te.key]||re[te.key.toLowerCase()];N&&(te.preventDefault(),N())}let Oe=new ResizeObserver(X);return Oe.observe(M),X(),_("[data-close]").onclick=z,window.addEventListener("keydown",Ve,!0),_("[data-in]").focus({preventScroll:!0}),Object.assign(Ce,{updateTime:ge})}var Ch={POSSIBLE:{icd:"low confidence",means:"consistent with what the imagery shows, but not established"},PROBABLE:{icd:"moderate confidence",means:"the weight of the imagery supports it; some doubt remains"},CONFIRMED:{icd:"high confidence",means:"identified on imagery good enough to be sure"}},Kr={CONFIRMED:{label:"Confirmed",summary:"The activity the requirement asks about is present."},CONSISTENT:{label:"Consistent, not identified",summary:"Activity consistent with the requirement is present, but what it is has not been identified."},NEGATIVE:{label:"Not a threat",summary:"Negative: the activity the requirement asks about is not present. What is there is not a threat."},OTHER_THREAT:{label:"A different threat",summary:"The activity the requirement asks about is not present. A different threat activity is."}},Ih={DISSEMINATE:{label:"Report",help:"Send the report to the consumer."},QUALIFY:{label:"Report with caveats",help:"Send it, flagged with the limitations in paragraph 5."},WITHHOLD:{label:"Withhold",help:"Close the requirement without an answer. Honest when the imagery supports nothing."},ESCALATE:{label:"Request LTIOV extension",help:"Spend one of two escalations to move the deadline six hours."}},Su={cloud:"Cloud obscured part of the target at time over target",oblique:"Low elevation angle: features are foreshortened and partly masked",radar:"Imaging radar: identifies by size, outline and layout; cannot classify or target",infrared:"Infrared: no colour or markings; small detail is not resolved",coarse:"Resolution is below what the requirement needs",single:"Single source: no second sensor has looked at the target",ccd:"Camouflage, concealment and deception is assessed over the target",age:"Imagery is more than six hours old; the situation may have changed",degraded:"Sensor degraded by dazzle or jamming during the collection",pending:"Further imagery is ordered and not yet delivered"},_1=["FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the imagery interpretation report (IIR), carrying the IPIR and the SUPIR","ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from assumptions and judgments","ICD 206, Sourcing Requirements for Disseminated Analytic Products"];function M1(n,e,t,i=0){let s=new Set;for(let a of e)!Bt(a.mode)&&(a.cloud>.25||(a.visible??1)<.85)&&s.add("cloud"),a.elevation<25&&s.add("oblique"),Bt(a.mode)&&s.add("radar"),a.mode==="IR"&&s.add("infrared"),((a.fx?.dazzle||0)>.15||(a.fx?.jam||0)>.15)&&s.add("degraded"),a.fx?.ccd&&s.add("ccd"),t-a.t>6*3600&&s.add("age");let r={identify:1,classify:2,target:3}[n.level];return e.length&&!e.some(a=>!Bt(a.mode)&&["low","medium","high","very_high"].indexOf($n(a.gsd))>=r)&&s.add("coarse"),new Set(e.map(a=>a.asset)).size===1&&s.add("single"),i&&s.add("pending"),s}function Eu(n,e,t){let i=n.deadline-e<=t.meta.period_seconds;return i&&n.priority===1?"IMMEDIATE":i||n.priority===1?"PRIORITY":"ROUTINE"}function u3(n,e){let t=(i,s,r,a)=>{let o=Math.floor(Math.abs(i)),l=Math.round((Math.abs(i)-o)*60);return l===60&&(o++,l=0),String(o).padStart(a,"0")+String(l).padStart(2,"0")+(i>=0?s:r)};return t(n,"N","S",2)+" "+t(e,"E","W",3)}function kh(n){return n<=1?["IPIR","INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"]:["SUPIR","SUPPLEMENTAL INTERPRETATION REPORT"]}function Tu(n,e,t){let i=hs(n,e.asset),s=Math.max(0,t-e.t),r=Math.floor(s/3600);return`${e.id} // ${i?.name||e.asset} (${(i?.roster?.type||i?.type||"").split(" (")[0]}) // ${ks[e.mode].toLowerCase()} // collected ${Se(e.t)}${r?", "+r+" h old":""} // GSD ${e.gsd.toFixed(2)} m (${Rn[$n(e.gsd)]}), elevation ${Math.round(e.elevation)}\xB0${Bt(e.mode)?"":", cloud "+Math.round(e.cloud*100)+"%"}`}function Au(n){let e=n.finding;return e?((e.answers||[]).map(i=>`${i.prompt}: ${i.answer}`).join(". ")+(e.note?". "+e.note:"")).trim()||"Nothing recorded.":"Not yet exploited."}function Rh(n,e,t,i){let s=Un(e.sim,t.pir,i),r=n.sectors[s.sector],a=t.version??us(e,i,s.id).filter(m=>m.action!=="ESCALATE"&&m.action!=="WITHHOLD").length+1,[,o]=kh(a),l=[n.meta.classification,Eu(s,i,n),"DTG: "+Se(i),"FM: FORWARD GEOINT CELL, LUZON","TO: INDOPACOM JIOC // J2"],c=`REF: ${s.id}. ${s.question} (LTIOV ${Se(s.deadline)})`,d=`${r.name.toUpperCase()} ${u3(s.lat,s.lon)}`,h=(t.comment||"").trim()||"(not yet written)";if(t.action==="WITHHOLD")return[l[0],"NO REPORT SENT",c,`1. ${s.id} is closed without an answer to the consumer.`,`2. ANALYST'S RECORD. ${h}`].join(`
`);if(t.action==="ESCALATE")return[...l,`SUBJ: REQUEST TO EXTEND LTIOV // ${s.id} // ${d}`,c,"1. REQUEST. Extend the latest time information is of value by one reporting period (six hours).",`2. JUSTIFICATION. ${h}`,"3. COLLECTION. Collection against this requirement continues through the extension."].join(`
`);let f=e.log.shots.filter(m=>(t.cites||[]).includes(m.id)),p=Ch[t.certainty],u=n.comms.channels[t.channel],x=[...(t.limits||[]).map(m=>Su[m]),(t.limitsText||"").trim()].filter(Boolean),g=[...l,"VIA: "+(u?.name||"(channel not chosen)"),`SUBJ: ${o} ${String(a).padStart(3,"0")} // ${s.id} // ${d}`,c];return g.push("1. SUMMARY. "+(p?t.certainty+". ":"(certainty not chosen) ")+(Kr[t.reading]?.summary||"(interpretation not chosen)")+(t.action==="QUALIFY"?" Reported with the limitations in paragraph 5.":"")),g.push("2. IMAGERY AND SOURCES."),g.push(...f.length?f.map((m,v)=>`   ${String.fromCharCode(65+v)}. ${Tu(n,m,i)}`):["   NONE CITED. This report rests on no source."]),g.push("3. OBSERVATION (what the imagery shows)."),g.push(...f.length?f.map((m,v)=>`   ${String.fromCharCode(65+v)}. ${Au(m)}`):["   Nothing observed."]),g.push("4. ANALYST COMMENT (judgment, not observation). "+(p?`Assessed with ${p.icd}. `:"")+h),g.push("5. LIMITATIONS AND GAPS. "+(x.length?x.join(". ")+".":"None stated.")),g.push("6. STATUS. "+(a<=1?"Initial report on this requirement.":`Supplements and supersedes report ${String(a-1).padStart(3,"0")} on this requirement.`)),g.join(`
`)}function Ru(n,e,t,i){let s=Un(e.sim,t.pir,i),r=[];if(!Ih[t.action])return["Choose what to do with this requirement."];if((t.comment||"").trim()||r.push("Write the analyst comment: your reasoning, in your own words."),t.action==="ESCALATE"){let o=_l(n,e,s.id,i);return o.ok||r.push(o.why),r}if(t.action==="WITHHOLD")return r;let a=e.log.shots.filter(o=>(t.cites||[]).includes(o.id));return a.length||r.push("Cite the imagery this report rests on."),a.some(o=>!ui(o,i))&&r.push("A cited image has not been delivered yet."),a.some(o=>!o.finding)&&r.push("Exploit every cited image first: record what it shows."),Kr[t.reading]||r.push("State what the imagery shows about the question."),Ch[t.certainty]||r.push("State your certainty: possible, probable or confirmed."),n.comms.channels[t.channel]||r.push("Choose a dissemination channel."),t.action==="QUALIFY"&&!(t.limits||[]).length&&!(t.limitsText||"").trim()&&r.push("A report with caveats must state them."),r}function S1(n,e,t,i){let s=Ru(n,e,t,i);if(s.length)return{ok:!1,problems:s};let r=Un(e.sim,t.pir,i);if(t.action==="ESCALATE"){let d=Rh(n,e,t,i);return e.escalate(r.id,i),{ok:!0,report:e.fileReport({id:e.nextId("RPT"),pir:r.id,t:i,action:"ESCALATE",comment:t.comment.trim(),text:d,delivery:{status:"delivered",at:i}}),deadline:Un(e.sim,r.id,i).deadline}}let o=us(e,i,r.id).filter(d=>d.action==="DISSEMINATE"||d.action==="QUALIFY").length+1,[l]=kh(o),c={id:e.nextId("RPT"),pir:r.id,t:i,action:t.action,version:o,type:l,comment:t.comment.trim(),deadline:r.deadline};if(t.action==="WITHHOLD")Object.assign(c,{delivery:{status:"withheld",at:i}});else{let d=Yr(n,e.sim,i).find(f=>f.id===t.channel),h=i+d.delay;Object.assign(c,{reading:t.reading,certainty:t.certainty,cites:[...t.cites],limits:[...t.limits||[]],limitsText:(t.limitsText||"").trim(),channel:t.channel,delivery:d.up?{status:"delivered",at:h,onTime:h<=r.deadline}:{status:"failed_channel_down",at:null,onTime:!1,cause:d.cause}})}return c.text=Rh(n,e,{...t,version:o},i),{ok:!0,report:e.fileReport(c)}}var Pt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Ph=new WeakMap;function m3(n,e){Ph.has(n)||Ph.set(n,new Map);let t=Ph.get(n);return t.has(e)||t.set(e,{pir:e,action:"",reading:"",certainty:"",cites:[],limits:[],limitsText:"",comment:"",channel:""}),t.get(e)}function E1(n,{world:e,game:t,pirId:i,clock:s,isReplay:r,onFiled:a,onOpenShot:o,onClose:l,cite:c}){let d=m3(t,i);c&&!d.cites.includes(c)&&d.cites.push(c),n.classList.add("wf-desk");function h(){let f=s.t,p=r(),u=qi(e,t,i,f),x=u.pir,g=us(t,f,i),m=g.filter(k=>k.action==="DISSEMINATE"||k.action==="QUALIFY"),[v,y]=kh(m.length+1),b=u.held,_=Yr(e,t.sim,f),M=_l(e,t,i,f);d.cites=d.cites.filter(k=>b.some(P=>P.id===k));let R=d.action==="DISSEMINATE"||d.action==="QUALIFY",I=f>=x.deadline;n.innerHTML=`
      <div class="desk-head"><b>${v}</b><span>${Pt(y.toLowerCase())}</span><span>${Pt(x.id)} \xB7 ${Pt(x.sector_name)}</span>
        <span>precedence <b>${Eu(x,f,e)}</b></span><span class="${I?"late":""}">LTIOV ${Se(x.deadline)}${I?" \xB7 passed":""}</span></div>
      <p class="desk-question">${Pt(x.question)} <small>Asks you to ${Pt(x.level)}: needs ${Pt(Rn[x.min_res])} imagery, ${Pt(e.meta.res_tiers[x.min_res]||"")}.</small></p>
      ${p?'<p class="wf-notice">You are in replay. Return to the latest time to file a report.</p>':""}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(Ih).map(([k,P])=>`<label title="${Pt(P.help)}${k==="ESCALATE"&&!M.ok?" "+Pt(M.why):""}"><input type="radio" name="action" value="${k}" ${d.action===k?"checked":""} ${k==="ESCALATE"&&!M.ok?"disabled":""}><span>${Pt(P.label)}</span></label>`).join("")}</div>
          <small>${d.action?Pt(Ih[d.action].help):"Report, report with caveats, withhold, or ask for the deadline to move."}${d.action==="ESCALATE"&&M.ok?` ${M.left} of ${e.meta.escalations} escalations left.`:""}</small></fieldset>
        <fieldset ${R?"":"hidden"}><legend>1 \xB7 Imagery and sources</legend>
          ${b.length?`<div class="desk-sources">${b.map(k=>`<label class="${k.finding?"":"raw"}"><input type="checkbox" name="cite" value="${Pt(k.id)}" ${d.cites.includes(k.id)?"checked":""}>
            <img alt="" data-thumb="${Pt(k.id)}"><span><b>${Pt(Tu(e,k,f))}</b><small>${k.finding?Pt(Au(k)):"Not yet exploited."}</small></span>
            <button type="button" data-open="${Pt(k.id)}">${k.finding?"Review":"Exploit"}</button></label>`).join("")}</div>`:'<p class="wf-empty">No imagery is held on this requirement.</p>'}
          ${u.pending.length?`<small>${u.pending.length} commercial order${u.pending.length>1?"s":""} not yet delivered (${u.pending.map(k=>Se(k.availableAt)).join(", ")}).</small>`:""}</fieldset>
        <fieldset ${R?"":"hidden"}><legend>2 \xB7 What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(Kr).map(([k,P])=>`<label><input type="radio" name="reading" value="${k}" ${d.reading===k?"checked":""}><span><b>${Pt(P.label)}</b><small>${Pt(P.summary)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${R?"":"hidden"}><legend>3 \xB7 Certainty and limitations</legend><div class="desk-choices">${Object.entries(Ch).map(([k,P])=>`<label title="${Pt(P.means)}"><input type="radio" name="certainty" value="${k}" ${d.certainty===k?"checked":""}><span><b>${k[0]+k.slice(1).toLowerCase()}</b><small>${Pt(P.icd)}</small></span></label>`).join("")}</div>
          <div class="desk-limits">${Object.entries(Su).map(([k,P])=>`<label><input type="checkbox" name="limit" value="${k}" ${d.limits.includes(k)?"checked":""}><span>${Pt(P)}</span></label>`).join("")}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${Pt(d.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${R?"":"hidden"}><legend>4 \xB7 Dissemination</legend><div class="desk-choices tall">${_.map(k=>`<label class="${k.up?"":"down"}"><input type="radio" name="channel" value="${k.id}" ${d.channel===k.id?"checked":""}><span><b>${Pt(k.name)}</b>
            <small>${k.up?k.delay?`arrives ${Se(f+k.delay)}${f+k.delay>x.deadline?", after the LTIOV":""}`:"arrives at once":`DOWN until ${Se(k.until)}${k.cause?" \xB7 "+Pt(k.cause):""}`} \xB7 ${Pt(k.bearer)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${d.action?"":"hidden"}><legend>${R?"5 \xB7 Analyst comment":"Reason"} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${R?"Why you read it this way, and what would change your mind.":"Why this is the right call."}">${Pt(d.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${g.length?`<details class="desk-filed"><summary>${g.length} filed on this requirement</summary>${g.map(k=>`<article><header><b>${Pt(k.id)} \xB7 ${Pt(k.type||k.action)}</b>
          <span>${Se(k.t)} \xB7 ${k.action==="WITHHOLD"?"withheld":k.action==="ESCALATE"?"LTIOV extension granted":k.delivery.status==="delivered"?k.delivery.at>f?"in transit, arrives "+Se(k.delivery.at):"delivered "+Se(k.delivery.at):"NOT DELIVERED: channel down"}</span></header><pre>${Pt(k.text)}</pre></article>`).join("")}</details>`:""}
        <details class="desk-refs"><summary>What this form follows</summary>${_1.map(k=>`<p>${Pt(k)}</p>`).join("")}</details></div></div>`;let w=n.querySelector("form"),E=n.querySelector(".desk-message"),A=n.querySelector(".desk-problems"),L=n.querySelector("[data-file]");function S(){let k=s.t,P=d.action?Ru(e,t,d,k):["Choose what to do with this requirement."];E.textContent=d.action?Rh(e,t,d,k):"The message is composed here as you fill in the form.",A.innerHTML=P.map(D=>`<li>${Pt(D)}</li>`).join(""),L.disabled=!!P.length||r(),L.textContent={DISSEMINATE:"File and send",QUALIFY:"File and send with caveats",WITHHOLD:"Record the decision to withhold",ESCALATE:"Send the request"}[d.action]||"File"}w.oninput=k=>{let{name:P,value:D,checked:F,type:B}=k.target;if(B==="checkbox"){let U=P==="cite"?"cites":"limits";d[U]=F?[...new Set([...d[U],D])]:d[U].filter(H=>H!==D)}else P&&(d[P]=D);if(P==="action"){h();return}S()};for(let k of n.querySelectorAll("[data-open]"))k.onclick=()=>o(k.dataset.open);for(let k of n.querySelectorAll("[data-thumb]"))Al(e,k.dataset.thumb).then(P=>{P&&k.isConnected&&(k.src=P)});n.querySelector("[data-cancel]").onclick=l,L.onclick=()=>{let k=S1(e,t,d,s.t);if(!k.ok){S();return}Ph.get(t).delete(i),a(k)},S()}return h(),{refresh:h}}var g3=[{key:"accuracy",group:"Analytic tradecraft",name:"Accuracy of judgments",weight:15,standard:"ICD 203, standard 9",measures:"Each report's reading against what its cited imagery supports, and each exploitation worksheet against what its image shows."},{key:"uncertainty",group:"Analytic tradecraft",name:"Expression of uncertainty",weight:15,standard:"ICD 203, standard 2",measures:"Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery."},{key:"sourcing",group:"Analytic tradecraft",name:"Sourcing",weight:10,standard:"ICD 206",measures:"Every cited image bears on the question, and the best image held was cited."},{key:"distinction",group:"Analytic tradecraft",name:"Evidence distinguished from assumption",weight:10,standard:"ICD 203, standard 3",measures:"The limitations stated are the ones that apply to the cited imagery, no more and no fewer."},{key:"timeliness",group:"Analytic tradecraft",name:"Timeliness and relevance",weight:10,standard:"ICD 203",measures:"A report delivered to the consumer before the latest time the information is of value."},{key:"satisfaction",group:"Collection management",name:"Requirements satisfied by collection",weight:15,standard:"JP 2-01",measures:"Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline."},{key:"matching",group:"Collection management",name:"Asset matched to requirement",weight:10,standard:"ATP 2-01",measures:"Share of exposures taken with a sensor, geometry and sky that could show the activity."},{key:"strategy",group:"Collection management",name:"Collection strategy",weight:10,standard:"JP 2-0",measures:"Priority one requirements served first, and answers corroborated by a second source or sensor."},{key:"preservation",group:"Collection management",name:"Preservation of collection capability",weight:5,standard:"JP 2-01",measures:"Aircraft still available at the end of the watch."}],x3={STRONG:["DISSEMINATE","QUALIFY"],MODERATE:["QUALIFY"],WEAK:["QUALIFY","WITHHOLD"],NONE:["WITHHOLD"]},T1=["POSSIBLE","PROBABLE","CONFIRMED"],v3=n=>n.priority===1?2:1;function Cu(n,e){let t=e.map(o=>({shot:o,support:rr(n,o)})).filter(o=>o.support.level!=="none");if(!t.length)return{state:"NONE",best:null,level:"none",readings:[],certainty:null,rated:t};let i=t.reduce((o,l)=>It(l.support.level)>It(o.support.level)?l:o),s=t.filter(o=>It(o.support.level)>=It("identify")&&!o.support.deceived),r=i.support.certainty;return r==="PROBABLE"&&new Set(s.map(o=>Bt(o.shot.mode)?"radar":o.shot.mode)).size>=2&&(r="CONFIRMED"),{state:s.length?i.support.meets||r==="CONFIRMED"?"STRONG":"MODERATE":"WEAK",best:i,level:i.support.level,readings:s.length?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:r,rated:t,deceived:t.some(o=>o.support.deceived)}}function b3(n,e,t,i,s){let r=e.log.shots.filter(I=>(i.cites||[]).includes(I.id)),a=Cu(t,r),o=Cu(t,s),l=[];if(i.action==="WITHHOLD"){let I=o.state==="NONE"||o.state==="WEAK";return I?l.push(o.state==="NONE"?"No usable imagery was held: withholding was the honest call.":"Only weak imagery was held: withholding was defensible."):l.push("Avoidable silence: imagery that identified the activity was held and a report was withheld."),{report:i,ev:o,accuracy:I?1:o.state==="MODERATE"?.5:0,uncertainty:I?1:0,sourcing:1,distinction:1,notes:l}}let c=It(a.level)>=It("identify")&&a.readings.includes(t.reading),d;a.state==="NONE"?(d=0,l.push("The cited imagery shows nothing usable; the report rests on no evidence.")):c?(d=i.reading===t.reading?1:i.reading==="CONSISTENT"?.5:0,d===.5&&l.push("Under-read: the cited imagery identified what was there."),d||l.push("Misread: the cited imagery showed something else.")):(d=i.reading==="CONSISTENT"?1:i.reading===t.reading?.25:0,d===.25&&l.push("Right, but the cited imagery could not show it: a guess the evidence did not support."),d||l.push("The cited imagery could only show activity consistent with the question."));let h=r.filter(I=>I.finding).map(I=>Ah(t,rr(t,I),I.finding).rate),f=h.length?h.reduce((I,w)=>I+w,0)/h.length:0,p=a.certainty?T1.indexOf(a.certainty):-1,u=T1.indexOf(i.certainty),x=p<0?0:u===p?1:u<p?.6:0;u>p&&l.push(`Overstated: reported ${i.certainty} on imagery that supports ${a.certainty||"nothing"}.`),p>=0&&u<p&&l.push(`Understated: the imagery supported ${a.certainty}.`);let g=x3[a.state].includes(i.action)?1:a.state==="STRONG"?.5:0;g||l.push(`${i.action==="DISSEMINATE"?"Reported without caveat":"Reported"} on ${a.state.toLowerCase()} evidence.`);let m=r.length?a.rated.length/r.length:0,v=o.best&&!r.includes(o.best.shot)&&It(o.level)>It(a.level);v&&l.push(`A sharper image was held and not cited (${o.best.shot.id}).`),m<1&&r.length&&l.push("An image was cited that shows nothing of the activity.");let y=M1(t,r,i.t),b=new Set(i.limits||[]);a.deceived&&!b.has("ccd")&&l.push("Camouflage, concealment and deception was over the target and was not called out.");let _=new Set([...y,...b]),M=[...y].filter(I=>b.has(I)).length,R=_.size?M/_.size:1;return{report:i,ev:a,accuracy:.7*d+.3*f,uncertainty:.5*x+.5*g,sourcing:m*(v?.7:1),distinction:R,notes:l}}function A1(n,e,t){let i=e.sim,s=Ii(i,t),r=[];for(let w of s){let E=t>=w.deadline,A=Wi(e,t,w.id).filter(F=>ui(F,t)),L=A.filter(F=>F.availableAt<=w.deadline),S=us(e,t,w.id).filter(F=>F.action!=="ESCALATE"),k=S[0],P=Cu(w,L),D={pir:w,closed:E,shots:A,reports:S,latest:k,state:P,weight:v3(w),counted:!!k||E,satisfied:P.state==="STRONG"?1:P.state==="MODERATE"?.5:0};if(k){let F=S.map(U=>b3(n,e,w,U,Wi(e,U.t,w.id).filter(H=>ui(H,U.t))));D.review=F[0],D.versions=F;let B=k.action==="WITHHOLD"?k.t<=w.deadline:k.delivery.status==="delivered"&&k.delivery.at<=w.deadline;D.timeliness=B?1:0,D.delivery=k.action==="WITHHOLD"?"Withheld":k.delivery.status!=="delivered"?"Not delivered: channel down":k.delivery.at>w.deadline?"Delivered after the LTIOV":"Delivered on time"}else E&&(D.review={accuracy:0,uncertainty:0,sourcing:0,distinction:0,notes:["No report was filed before the latest time of value."]},D.timeliness=0,D.delivery="No report");r.push(D)}let a=r.filter(w=>w.counted),o=a.reduce((w,E)=>w+E.weight,0)||1,l=w=>a.reduce((E,A)=>E+A.weight*w(A),0)/o,c=Wi(e,t),d=c.map(w=>{let E=i.pirs.find(A=>A.id===w.pir);return E?rr(E,w):{level:"none"}}),h=c.length?d.reduce((w,E)=>w+(It(E.level)>=It("identify")?1:E.level==="detect"?.5:0),0)/c.length:0,f=w=>{let E=a.filter(A=>A.pir.priority===w);return E.length?E.reduce((A,L)=>A+L.satisfied,0)/E.length:null},p=f(1),u=f(2),x=p!=null&&u!=null&&u>p+.01,g=a.filter(w=>w.latest&&w.latest.action!=="WITHHOLD"),m=g.length?g.filter(w=>new Set(w.shots.map(E=>E.asset)).size>=2).length/g.length:0,v=n.assets.filter(zt).map(w=>en(i,w.id,t)),y=v.filter(w=>w.lost).length,b=v.filter(w=>!w.lost&&(w.damaged||w.phase==="repair")).length,_={accuracy:[l(w=>w.review.accuracy),`${a.filter(w=>w.review.accuracy>=.85).length} of ${a.length} requirements read as the imagery supported`],uncertainty:[l(w=>w.review.uncertainty),"Certainty and action against the strength of the cited imagery"],sourcing:[l(w=>w.review.sourcing),"Cited imagery that bears on the question"],distinction:[l(w=>w.review.distinction),"Limitations stated against limitations that applied"],timeliness:[l(w=>w.timeliness),`${a.filter(w=>w.timeliness).length} of ${a.length} answered before the LTIOV`],satisfaction:[l(w=>w.satisfied),`${a.filter(w=>w.satisfied===1).length} of ${a.length} requirements held imagery sharp enough to answer`],matching:[h,c.length?`${d.filter(w=>It(w.level)>=It("identify")).length} of ${c.length} exposures identified the activity`:"No imagery taken"],strategy:[a.length?.5*(x?0:1)+.5*m:0,(x?"A priority two requirement was served better than priority one. ":"Priority one served first. ")+`${Math.round(m*100)}% of answers had a second source`],preservation:[c.length||y||b?Math.max(0,1-(y+.5*b)/v.length):0,`${y} lost, ${b} mission-killed of ${v.length} aircraft`]},M=g3.map(w=>({...w,rate:_[w.key][0],points:Math.round(_[w.key][0]*w.weight*10)/10,detail:_[w.key][1]})),R=w=>Math.round(M.filter(E=>!w||E.group===w).reduce((E,A)=>E+A.points,0)*10)/10,I=Math.round(R());return{score:I,band:I>=85?"Highly defensible":I>=70?"Defensible":I>=50?"Partly defensible":"Needs work",tradecraft:R("Analytic tradecraft"),collection:R("Collection management"),components:M,requirements:r,pending:s.length-a.length,aircraft:{lost:y,damaged:b,total:v.length}}}function R1(n){return{reading:n.reading,variant:n.variant,truth:n.truth,label:n.truth_label||(n.variant==="true"?"As the requirement feared":""),finding:n.finding,twist:n.variant!=="true"}}var ht=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),y3={STRONG:"Strong: identified at the level asked",MODERATE:"Moderate: identified, below the level asked",WEAK:"Weak: detected, not identified",NONE:"None"};function w3(n,e,t){let i=Ii(e.sim,t).map(s=>qi(n,e,s.id,t));return`<section class="ob-standing"><h3>Requirements at ${Se(t)}</h3><table><thead><tr><th>Requirement</th><th>LTIOV</th><th>Imagery held</th><th>Report</th></tr></thead><tbody>${i.map(s=>`<tr><td><b>${ht(s.pir.id)}</b> P${s.pir.priority} \xB7 ${ht(s.pir.title)}</td><td>${Se(s.pir.deadline)}</td><td>${s.held.length}${s.pending.length?" (+"+s.pending.length+" on order)":""}</td>
      <td>${ht(s.status)}${s.latest?" \xB7 "+ht(s.latest.id):""}</td></tr>`).join("")}</tbody></table>
    <p class="wf-explainer">The score, the ground truth and Red's decisions are revealed when the watch closes at ${Se(n.duration)}. The simulation's rating of each image is not shown during play.</p></section>`}function Iu(n,e,t){if(!(t>=n.duration))return w3(n,e,t);let s=A1(n,e,t),r=e.sim,a=[...new Set(s.components.map(f=>f.group))],o=`<section class="ob-score"><div class="ob-total"><strong>${s.score}</strong><span>/ 100</span><b>${ht(s.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${s.tradecraft} / 60</b></span><span>Collection management <b>${s.collection} / 40</b></span></div>
    ${a.map(f=>`<table><caption>${ht(f)}</caption><tbody>${s.components.filter(p=>p.group===f).map(p=>`<tr><td><b>${ht(p.name)}</b><small>${ht(p.standard)} \xB7 ${ht(p.measures)}</small></td><td><i style="--rate:${Math.round(p.rate*100)}%"></i></td><td>${p.points} / ${p.weight}</td><td>${ht(p.detail)}</td></tr>`).join("")}</tbody></table>`).join("")}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`,l=s.requirements.map(f=>{let p=R1(f.pir),u=f.latest,x=f.shots.map(v=>{let y=rr(f.pir,v),b=hs(n,v.asset),_=v.finding?Ah(f.pir,y,v.finding):null;return`<tr><td>${ht(v.id)}</td><td>${ht(b?.name||v.asset)} \xB7 ${ht(v.mode)}</td><td>${Se(v.t)}</td><td>${v.gsd.toFixed(2)} m \xB7 ${ht(Rn[$n(v.gsd)])}</td>
        <td><b>${ht(y.level)}</b>${y.why?" \xB7 "+ht(y.why):""}${v.fx?.ccd?" \xB7 CCD":""}${v.fx?.dazzle?" \xB7 dazzled":""}${v.fx?.jam?" \xB7 jammed":""}</td>
        <td>${_?Math.round(_.rate*100)+"% of worksheet":"not exploited"}</td></tr>`}).join(""),m=f.shots.map(v=>rr(f.pir,v)).sort((v,y)=>["none","detect","identify","classify","target"].indexOf(y.level)-["none","detect","identify","classify","target"].indexOf(v.level))[0]?Mu(f.pir,{level:"target",deceived:!1}):[];return`<article class="ob-req ${p.twist?"twist":""}"><header><span class="wf-priority p${f.pir.priority}">P${f.pir.priority}</span><b>${ht(f.pir.id)}</b><span>${ht(f.pir.title)}</span><time>LTIOV ${Se(f.pir.deadline)}</time></header>
      <h4>${ht(f.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${p.twist?" \xB7 NOT WHAT THE QUESTION ASSUMED":""}</small><p>${ht(p.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${ht(p.finding)}</p>
        <p class="ob-key">${m.map(v=>`<span>${ht(v.prompt)}: <b>${ht(v.answer)}</b></span>`).join("")}</p></div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${u?(u.action==="WITHHOLD"?"Withheld.":`<b>${ht(Kr[u.reading]?.label)}</b>, ${ht(u.certainty?.toLowerCase())}. `)+ht(f.delivery)+".":"No report filed."}
        ${u&&u.action!=="WITHHOLD"?u.reading===f.pir.reading?' <i class="ok">Matches the ground truth.</i>':' <i class="miss">The ground truth was: '+ht(Kr[f.pir.reading].label)+".</i>":""}</p>
        <p>Imagery held by the deadline: <b>${ht(y3[f.state.state])}</b>.</p>
        ${(f.review?.notes||[]).length?`<ul>${f.review.notes.map(v=>`<li>${ht(v)}</li>`).join("")}</ul>`:""}</div>
      ${x?`<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${x}</tbody></table>`:'<p class="wf-empty">No imagery was collected.</p>'}
    </article>`}).join(""),c=`<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${ht(n.doctrine.commander.role)}. ${ht(n.doctrine.commander.objective)}</p>
    ${r.red.map(f=>`<article><header><b>Period ${f.period+1} \xB7 ${Se(f.t)}</b><span>${ht(f.estimate.stageName)}</span></header><p>${ht(f.estimate.intent)}</p>
      ${f.estimate.lines.length?`<p class="ob-est">${f.estimate.lines.map(ht).join(" ")}</p>`:""}
      <ul>${f.moves.map(p=>`<li><b>${ht(p.label)}</b> \xB7 ${ht(String(p.target))}<small>${ht(p.rationale)}</small><i>${ht(p.effect)}</i></li>`).join("")||"<li>No move.</li>"}</ul></article>`).join("")}
    <p class="wf-explainer">Red reads only what it could observe: public orbits, its own forces, the aircraft its radars detected, and the channels reports moved on. Doctrine sources: ${n.doctrine.sources.map(ht).join("; ")}.</p></section>`,d=r.events.filter(f=>["aircraft_lost","aircraft_damaged","turned_away"].includes(f.kind)),h=d.length?`<section class="ob-air"><h3>Aircraft</h3><ul>${d.map(f=>`<li><time>${Se(f.t)}</time> <b>${ht(f.title)}</b> ${ht(f.detail)}${f.risk?`<small>${ht(f.risk.why)}</small>`:""}</li>`).join("")}</ul></section>`:"";return o+`<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${l}</section>`+h+c}function C1(n,e,t){let i=us(e,t).reverse().map(a=>`<article><h4>${ht(a.id)} \xB7 ${ht(a.pir)} \xB7 ${Se(a.t)}</h4><pre>${ht(a.text)}</pre></article>`).join(""),s=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Watchfloor outbrief \xB7 seed ${n.seed}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor \xB7 Operation CORAL SENTRY \xB7 outbrief</h1>
    <p>${ht(n.meta.classification)} \xB7 seed ${n.seed} \xB7 ${ht(n.meta.load)} load \xB7 weather: ${ht(n.meta.weather_pattern)} \xB7 through ${Se(t)} \xB7 all imagery computer-generated</p>
    ${Iu(n,e,t)}<h3>Reports as filed</h3>${i||"<p>None.</p>"}</html>`,r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"text/html"})),r.download=`Watchfloor-outbrief-seed${n.seed}.html`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),5e3)}var Mn=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),I1=["detect","identify","classify","target"];function k1(n,e,t){if(Bt(e))return!(e==="ISAR"?n.isar_identifies:n.sar_identifies||n.level==="identify")||Qn(t)<Qn("medium")?{tone:"grey",text:"Radar: detects; cannot say what it is here"}:n.level==="identify"?{tone:"green",text:"Radar: can identify (probable at best)"}:{tone:"yellow",text:`Radar: identifies only; this asks you to ${n.level}`};let i=I1[Qn(t)],s=e==="IR"?I1[Math.max(0,Qn(t)-(Qn(t)>1?1:0))]:i;return It(s)>=It(n.level)?{tone:"green",text:`${Rn[t]}: sharp enough to ${n.level}`}:It(s)>=It("identify")?{tone:"yellow",text:`${Rn[t]}: can ${s}, not ${n.level}`}:{tone:"red",text:`${Rn[t]}: too coarse to say what is there`}}function Lh(n,e,t,i,s=6){return jd(n,t,i,n.duration).slice(0,14).map(r=>{let a=n.satellites.find(d=>d.id===r.sat),o=pi(n,e.sim,a,Math.max(i,r.start)),l=Bt(r.mode)?null:hr(dr(n.weather,t.lat,t.lon,r.tca/3600),r.maxElevation,n.weather.cloud_aspect),c=wl(n,{satOutages:[]},a,t,r).risk;return{pass:r,sat:a,status:o,cloud:l,risk:c,late:r.start>=t.deadline,fit:k1(t,r.mode,r.tier)}}).slice(0,s)}function ku(n,e,t,i,s){let r=fi(n,i),a=n.sectors[t.sector],o=n.assets.filter(zt).filter(d=>!s||d.id===s).map(d=>{let h=en(e.sim,d.id,i),f=bh(n,e.sim,d,t,i),p=h.pir===t.id&&["transit","station","hold"].includes(h.phase);return`<article class="tk-asset"><header><b>${Mn(d.name)}</b><span>${Mn(d.roster.type)}</span>
      <em>${h.lost?"Lost":p?h.phase==="station"?"On station here":h.phase==="hold"?"Turned away, holding":"En route here":Mn({parked:"Parked \xB7 "+d.home.name,turnaround:"Turning round until "+Se(h.readyAt),repair:"In repair until "+Se(h.readyAt),holding:"Holding \xB7 Philippine Sea",transit:"En route \xB7 "+(h.pir||""),station:"On station \xB7 "+(h.pir||""),hold:"Turned away \xB7 "+(h.pir||""),rtb:"Returning to base"}[h.phase]||"")}</em></header>
      ${f.map(u=>{let x=u.look,g=x.ok?k1(t,x.mode,x.tier):{tone:"red",text:"No look from this station"},m=p&&h.profile===u.profile;return`<div class="tk-option ${g.tone}"><div><strong>${Mn(u.label)}</strong>
          <span>${Math.round(u.distanceKm)} km \xB7 on station <b>${Se(u.eta)}</b>${u.late?' \xB7 <i class="late">after the LTIOV</i>':""}</span>
          <span>${x.ok?`${Mn(ks[x.mode])}, GSD ${x.gsd.toFixed(2)} m \xB7 ${Mn(g.text)}`:Mn(g.text)}</span>
          ${u.cloud?`<span>CFLOS on arrival ${Wt(u.cloud.first)} at ${Math.round(x.elevation)}\xB0 elevation; ${Wt(u.cloud.fourHours)} for at least one clear look in four hours</span>`:x.ok?"<span>Radar: cloud and darkness are not a factor</span>":""}
          ${u.severe?'<span class="late">Severe convection over the station on arrival</span>':""}
          <span class="tk-risk">Engagement risk <b>${Wt(u.risk.ingress)}</b> on arrival, <b>${Wt(u.risk.p)}</b> over a six-hour orbit${u.risk.p?`; if hit, ${Wt(u.risk.killShare)} shot down`:""}</span>
          <small>${Mn(u.risk.why)}${u.risk.warned?"; the defences were forewarned by UAS reconnaissance of "+Mn(d.home.name):""}${u.risk.alerts?`; alert state raised by ${u.risk.alerts} earlier detection(s)`:""}</small>
          ${u.denied?`<span class="late">OPFOR has closed the airspace over ${Mn(a.name)} until ${Se(e.sim.periods[r].end)}: the aircraft will be turned away</span>`:""}</div>
          <button type="button" data-task="${Mn(d.id)}" data-profile="${Mn(u.profile)}" ${u.blocked||m?"disabled":""}>${m?"Tasked":u.blocked?Mn(u.blocked):h.airborne?"Retask":"Launch"}</button></div>`}).join("")}
      ${h.airborne&&!h.damaged&&h.phase!=="rtb"?`<button type="button" class="tk-rtb" data-rtb="${Mn(d.id)}">Return ${Mn(d.name)} to base</button>`:""}</article>`}).join(""),c=`<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>Sharpness</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${Lh(n,e,t,i,8).map(d=>`<tr class="${d.late?"late":""} ${d.fit.tone}"><td><b>${Mn(d.sat.name)}</b><small>${d.pass.mode}${d.sat.national?" \xB7 national":" \xB7 commercial order"}</small></td>
      <td>${Se(d.pass.start)}<small>${Math.round(d.pass.end-d.pass.start)} s${d.late?" \xB7 after LTIOV":""}</small></td><td>${Math.round(d.pass.maxElevation)}\xB0</td>
      <td>${d.pass.gsd.toFixed(2)} m<small>${Mn(d.fit.text)}</small></td>
      <td>${d.pass.dark?"night":d.cloud==null?"n/a":Wt(d.cloud)}</td>
      <td>${d.status.down?Mn(d.status.why):d.risk?.p?`${d.pass.mode==="EO"?"laser":"jammer"} ${Wt(d.risk.p)}<small>${Mn(d.risk.parts[0].name)}</small>`:"\u2014"}</td></tr>`).join("")||'<tr><td colspan="6">No further satellite access today.</td></tr>'}</tbody></table>`;return{aircraft:o,sats:c}}var Nh=window.CA=window.CA||{};Nh.views=Nh.views||{};var P1={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',image:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',alert:'<path d="M12 3 2 20h20zM12 10v5M12 17.5v.5"/>',report:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>'};function Ot(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P1[n]||P1.target}</svg>`}var Te=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function at(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function St(n,e,t,i=""){let s=at("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var Ou=(n,e=20)=>zt(n)?ir(n,e):Ot("satellite",e),Qr=n=>(n.roster?.type||n.type||"").split(" (")[0],T=null;function _3(n,e,t){let i=!!T?.pendingReset;!T||T.root!==n||T.payload.id!==e.id||i?(T&&W1(),i&&iu(e).reset(),T={root:n,payload:e,api:t,game:iu(e),sound:Sg(),clock:X0(e.duration),selected:null,tab:"requirements",view:"theatre",options:{coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,threats:!0,counterspace:!0,cinematic:!1,quality:"high"},hold:{passes:"all",events:!0},raf:0,lastUI:0,lastPanel:0,briefing:!e.meta?.briefed,modal:null,lastCheckpoint:performance.now(),highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),alert:null,raised:new Set},T.clock.seek(e.meta?.playback_time||0),T.clock.setRate(T.briefing?120:e.meta?.playback_rate||120),n.replaceChildren(),M3(),Cl(),T.world=Hg(T.stage,T.display,{onSelect:Lu,onSite:s=>ea(s),onCameraEarthChange:()=>T?.camera?.update(performance.now(),!0),onStatus:s=>{T&&(T.status.textContent=s)}}),T.briefing&&$1(!0),T.keyHandler=D3,window.addEventListener("keydown",T.keyHandler),T.saveOnExit=()=>{T&&!T.firstBriefing&&vn()},window.addEventListener("pagehide",T.saveOnExit),T.visibilityHandler=()=>{document.hidden&&T?.saveOnExit()},document.addEventListener("visibilitychange",T.visibilityHandler),T.briefing||(T.raf=requestAnimationFrame(Hu))):(T.payload=e,T.api=t,T.game.world=e,T.highWater=Math.max(T.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),T.displayRevision=-1,Cl(),e.meta?.command_error&&un(e.meta.command_error,!0),Uu(!0)),t.setHeight(920),Nh.test={view:"continuous",game:()=>T.game,world:()=>T.payload,state:()=>({t:T.clock.t,playing:T.clock.playing,rate:T.clock.rate,view:T.view,selected:T.selected,briefing:T.briefing,tab:T.tab,alert:T.alert?.title||null,camera:!!T.camera,exploit:!!T.exploit,shots:T.game.log.shots.length,reports:T.game.log.reports.length,...T.world.diagnostics()}),seek:s=>{T.clock.seek(s),T.highWater=Math.max(T.highWater,T.clock.t),pn(!0)},play:()=>T.clock.play(),pause:()=>T.clock.pause(),setRate:s=>T.clock.setRate(s),setView:Fh,select:Lu,skip:Du,tab:Ka,hold:s=>Object.assign(T.hold,s),openCamera:ta,openRequirement:ea,openReport:eo,openExploit:Qa,showOutbrief:Bu,showSites:zu}}function Cl(){if(T.displayRevision===T.game.revision)return;T.displayRevision=T.game.revision;let n=T.game.sim;T.display={...T.payload,pirs:[],collections:[],assets:T.payload.assets.map(e=>{let t=n.aircraft.get(e.id);return t?{...e,route:t.route,lostAt:t.lostAt,groundAt:i=>!en(n,e.id,i).airborne,profileAt:i=>en(n,e.id,i).profile}:e})},T.world?.setPayload(T.display),T.cues=null,T.sitesKey=null}var Dt=()=>T.payload,yt=()=>T.game.sim,Fs=()=>Mp(T.clock.t,T.highWater),gr=n=>hs(T.payload,n),Oh=n=>Ii(yt(),n).filter(e=>n<e.deadline);function M3(){let n=T.shell=at("main","wf-shell");T.root.append(n);let e=at("header","wf-header",`<div class="wf-brand">${Ot("orbital",28)}<div><strong>WATCHFLOOR<span> / ISR</span></strong><small>OPERATION CORAL SENTRY</small></div></div>
    <nav class="wf-topnav" aria-label="Watch"><span class="active"><i></i> ON WATCH</span></nav>
    <div class="wf-header-right"><span class="wf-signal">${Ot("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e);let t=e.querySelector("nav"),i=St("Toggle ambient audio","SOUND OFF",async()=>{try{await T.sound.enable(!T.audioOn),T.audioOn=!T.audioOn,i.textContent=T.audioOn?"SOUND ON":"SOUND OFF"}catch{un("Audio is unavailable in this browser.",!0)}});t.append(St("Mission brief","MISSION BRIEF",()=>$1()),St("Outbrief and score","OUTBRIEF",Bu),St("Data and sources","DATA & SOURCES",D1),i);let s=T.space=at("div","wf-space");n.append(s),T.stage=at("div","wf-stage"),s.append(T.stage),T.status=at("div","wf-render-status","Loading Earth imagery\u2026"),s.append(T.status),T.overview=at("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> <span data-period></span></div><h1>South China Sea</h1><p data-metoc></p>'),s.append(T.overview),T.alertBox=at("aside","wf-alert"),T.alertBox.hidden=!0,T.alertBox.setAttribute("role","status"),s.append(T.alertBox);let r=at("div","wf-dock");s.append(r);let a=St("Requirements",Ot("list")+"<span>Requirements</span><b data-count></b>",()=>Pu("requirements")),o=St("Collection",Ot("satellite")+"<span>Collection</span>",()=>Pu("collection")),l=St("Imagery library",Ot("image")+"<span>Imagery</span><b data-count></b>",()=>Pu("imagery"));T.pirCount=a.querySelector("b"),T.imageCount=l.querySelector("b"),r.append(a,o,l);let c=at("div","wf-view-rail");s.append(c),T.viewButtons={};for(let[_,M]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let R=St(`${M} view`,`${Ot(_,20)}<span>${M}</span>`,()=>Fh(_),"wf-view"+(_===T.view?" active":""));c.append(R),T.viewButtons[_]=R}let d=at("div","wf-world-tools");s.append(d),d.append(St("Task an aircraft",Ot("arrow",17)+"<span>TASK AIRCRAFT</span>",()=>mr(),"wf-tool wf-dispatch-open"),St("Operate a sensor",Ot("eye")+"<span>SENSORS</span>",()=>G1(),"wf-tool wf-camera-open"),St("Blue hangar",ir({},22)+"<span>HANGAR</span>",k3,"wf-tool"),St("OPFOR sites",Ot("target")+"<span>OPFOR SITES</span>",()=>zu(),"wf-tool"));let h=St("Director camera",Ot("eye")+"<span>DIRECTOR</span>",()=>Fh("director"),"wf-tool");d.append(h),T.viewButtons.director=h,d.append(St("Map layers and holds",`${Ot("layers")}<span>LAYERS</span>`,P3,"wf-tool")),D0(d,async()=>{let _=T;try{_.world.update(_.clock.t,N1());let{width:M,height:R}=await _.world.saveStill();T===_&&un(`PNG download started \xB7 ${M} \xD7 ${R}`)}catch(M){console.error("Cannot save this view",M),T===_&&un("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(St("Hide map controls",Ot("expand"),()=>{T.options.cinematic=!T.options.cinematic,n.classList.toggle("cinematic",T.options.cinematic)},"wf-tool")),T.selection=at("div","wf-selected hidden"),s.append(T.selection);let f=T.panel=at("aside","wf-panel");s.append(f),f.inert=!0;let p=at("div","wf-panel-tabs");f.append(p),T.tabButtons={};for(let[_,M]of[["requirements","PIRs"],["collection","Collect"],["imagery","Imagery"],["threat","Threat"],["log","Log"]]){let R=St(M,M,()=>Ka(_),_===T.tab?"active":"");p.append(R),T.tabButtons[_]=R}T.panelBody=at("div","wf-panel-body"),f.append(T.panelBody),T.panelBody.addEventListener("click",T3);let u=at("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${Ot("info",16)}</button>`);f.append(u),u.querySelector("[data-dismiss]").onclick=mi,u.lastElementChild.onclick=D1,T.feed=at("div","wf-live-feed"),s.append(T.feed),s.append(at("div","wf-map-legend",'<span><i class="blue"></i>COLLECTOR</span><span><i class="neutral"></i>TARGET</span><span><i class="red"></i>OPFOR AIR DEFENCE</span><span><i class="laser"></i>LASER</span><span><i class="jam"></i>JAMMER</span>'));let x=at("section","wf-timeline");n.append(x);let g=at("div","wf-timeline-top",`<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div>
    <div class="wf-time-mode"><b data-mode>PAUSED</b><span></span></div>`);x.append(g),T.clockEl=g.querySelector("[data-clock]"),T.dateEl=g.querySelector("[data-date]"),T.modeEl=g.querySelector("[data-mode]"),T.latestButton=St("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{qd(T.clock,T.highWater),pn(!0),vn(),T.playButton.focus({preventScroll:!0})},"wf-latest"),T.clockEl.before(T.latestButton);let m=g.querySelector(".wf-transport");m.append(St("Rewind",Ot("back"),()=>{T.clock.setRate(-Math.abs(T.clock.rate)),T.clock.play(),pn(!0),vn()},"wf-rewind")),T.playButton=St("Play",Ot("play",23),Nu,"wf-play"),m.append(T.playButton),m.append(St("Play forward",Ot("forward"),()=>{T.clock.setRate(Math.abs(T.clock.rate)),T.clock.play(),pn(!0),vn()})),m.append(St("Run the clock to the next event that needs you","NEXT EVENT "+Ot("arrow",15),L3,"wf-next-hold"));let v=at("div","wf-rates");m.append(v),T.rateButtons=[];for(let _ of $d){let M=St(`${_} times speed`,`${_}\xD7`,()=>{T.clock.setRate(_*(T.clock.rate<0?-1:1)),pn(!0),vn()});v.append(M),T.rateButtons.push([_,M])}let y=at("div","wf-scrub-wrap");x.append(y),T.periodBands=at("div","wf-period-bands"),y.append(T.periodBands),T.eventTicks=at("div","wf-event-ticks"),y.append(T.eventTicks),T.scrub=at("input","wf-scrub"),Object.assign(T.scrub,{type:"range",min:0,max:Dt().duration||86400,step:1,value:0}),T.scrub.setAttribute("aria-label","Scrub exercise time"),y.append(T.scrub),T.scrub.addEventListener("change",vn),T.scrub.addEventListener("input",()=>{T.clock.seek(Math.min(+T.scrub.value,T.highWater)),pn(!0)});let b=at("div","wf-ruler");for(let _=0;_<=24;_+=3)b.append(St(`Review ${_}:00`,`${String(_).padStart(2,"0")}:00`,()=>{T.clock.seek(Math.min(_*3600,T.highWater)),pn(!0),vn()}));x.append(b),n.append(at("footer","wf-footer","<span>SELECT A TARGET OR COLLECTOR <i>\xB7</i> SPACE TO PAUSE <i>\xB7</i> SCROLL TO ZOOM</span><span>REAL PLACES AND ORBITS  \xB7  INVENTED CRISIS  \xB7  COMPUTER-GENERATED IMAGERY</span>")),T.toast=at("div","wf-toast hidden"),T.toast.setAttribute("role","status"),n.append(T.toast),pn(!0)}function N1(){let n=T.clock.t,e=[Math.floor(n/60),T.game.revision,T.options.threats,T.options.counterspace,T.game.log.reports.length].join();if(e!==T.sitesKey){T.sitesKey=e;let t=Dt(),i=yt().periods[fi(t,n)],s=[];for(let a of Ii(yt(),n)){let o=qi(t,T.game,a.id,n);if(n>=a.deadline&&o.status!=="open"||n>=a.deadline+3600)continue;let l=O1(a,n);s.push({id:a.id,kind:"target",lat:a.lat,lon:a.lon,label:`${a.id} \xB7 P${a.priority}`,alert:!!l.length,sub:l.length?l.map(c=>c.name).join(", ")+" in reach":n>=a.deadline?"LTIOV passed":o.status==="open"?"LTIOV "+Se(a.deadline).slice(3):o.status})}if(T.options.threats){for(let a of t.threats)s.push({id:a.id,kind:"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,label:a.short||a.name,sub:`${a.range_km} km`});if(n>=i.start+120)for(let a of i.systems)s.push({id:a.id,kind:a.kind==="fighters"?"patrol":"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,dashed:!0,label:a.name,sub:"until "+Se(a.until).slice(3),alert:!0});if(n>=i.start+300)for(let a of i.denied){let o=t.sectors[a];s.push({id:"closed-"+a,kind:"patrol",lat:o.lat+.35,lon:o.lon,label:"AIRSPACE CLOSED",sub:"until "+Se(i.end).slice(3),alert:!0})}}if(T.options.counterspace)for(let a of t.asat)s.push({id:a.id,kind:a.kind==="asat_laser"?"laser":"jammer",lat:a.lat,lon:a.lon,ringKm:a.ring_km,faint:!0,dashed:!0,label:a.short,sub:a.name.split(",")[1]?.split("(")[0].trim()||""});let r=t.comms.geo?.cell;r&&s.push({id:"cell",kind:"comms",lat:r.lat,lon:r.lon,label:"GEOINT CELL",sub:Yr(t,yt(),n).filter(a=>!a.up).map(a=>a.name.split(" ")[0]+" down").join(" \xB7 ")}),T.sites=s}return{...T.options,sites:T.sites}}function O1(n,e){let t=[];for(let i of Sp(Dt()))if(Pn(i))Gi(Dt(),i,n).some(s=>e>=s.start&&e<=s.end)&&!pi(Dt(),yt(),i,e).down&&t.push(i);else{let s=en(yt(),i.id,e);s.phase==="station"&&s.pir===n.id&&!s.damaged&&t.push(i)}return t}function F1(){if(T.cues&&T.cuesShots===T.game.log.shots.length)return T.cues;let n=Dt(),e=n.meta.period_seconds,t=[];for(let s of yt().events)["on_station","aircraft_lost","aircraft_damaged","turned_away","sat_interrupted","comms_down","airspace_closed","threat","counter_recon","white_event","tip"].includes(s.kind)&&s.t>0&&t.push({t:s.t,kind:"event",event:s}),s.kind==="pir_issued"&&s.t>0&&t.push({t:s.t,kind:"pir",pir:s.pir,event:s});for(let s=1;s<n.meta.periods;s++)t.push({t:s*e,kind:"period",period:s});for(let s of yt().pirs){for(let r of jd(n,s,s.issued,n.duration))t.push({t:r.start,kind:"pass",pass:r,pir:s.id});for(let r of[{t:s.baseDeadline},...s.changes.map(a=>({t:a.deadline}))])r.t-3600>s.issued&&t.push({t:r.t-3600,kind:"ltiov",pir:s.id})}for(let s of T.game.log.shots)!s.bumped&&s.availableAt>s.t&&t.push({t:s.availableAt,kind:"delivery",shot:s.id,pir:s.pir});let i={pir:0,event:1,ltiov:2,pass:3,delivery:4,period:5};for(let s of t)s.key=[s.kind,s.t,s.pir||"",s.pass?.sat||"",s.event?s.event.kind+(s.event.asset||"")+s.event.title:"",s.shot||""].join(":");return T.cues=t.sort((s,r)=>s.t-r.t||i[s.kind]-i[r.kind]),T.cuesShots=T.game.log.shots.length,T.cues}function U1(n){let e=Dt(),t=n.t;if(n.kind==="pass"){if(T.hold.passes==="off")return!1;let i=Un(yt(),n.pir,t),s=e.satellites.find(r=>r.id===n.pass.sat);return!i||t>=i.deadline||T.hold.passes==="p1"&&i.priority!==1||n.pass.dark||pi(e,yt(),s,t+1).down?!1:qi(e,T.game,i.id,t).status==="open"}if(n.kind==="ltiov"){let i=Un(yt(),n.pir,t);return Math.abs(i.deadline-3600-t)<1&&qi(e,T.game,i.id,t).status==="open"}return T.hold.events||n.kind==="pir"||n.kind==="period"}function S3(n){let e=Dt(),t=n.t;if(n.kind==="pass"){let r=e.satellites.find(o=>o.id===n.pass.sat),a=Un(yt(),n.pir,t);return{tone:"blue",title:`${r.name} in access \xB7 ${a.id}`,detail:`${n.pass.mode} pass over ${a.title}: ${Math.round(n.pass.end-n.pass.start)} s, peak elevation ${Math.round(n.pass.maxElevation)}\xB0 at ${Se(n.pass.tca).slice(3)}. The image is sharpest at the peak.`,until:n.pass.end,actions:[["Operate the sensor",()=>ta(r.id,a.id)]]}}if(n.kind==="pir")return{tone:"amber",title:n.event.title,detail:n.event.detail,actions:[["Open the requirement",()=>ea(n.pir)]]};if(n.kind==="period"){let r=bl(e,n.period);return{tone:"white",title:`Reporting period ${n.period+1} of ${e.meta.periods}`,detail:`${r.pattern}. New J2 and White Cell reporting is in the log.`,actions:[["Read the log",()=>Ka("log")]]}}if(n.kind==="ltiov"){let r=Un(yt(),n.pir,t);return{tone:"amber",title:`${r.id}: one hour to the LTIOV`,detail:`No report is filed on ${r.id}. ${r.question}`,actions:[["Report",()=>eo(r.id)],["Open the requirement",()=>ea(r.id)]]}}if(n.kind==="delivery")return{tone:"blue",title:`${n.shot} delivered`,detail:`The commercial order on ${n.pir} has arrived in the imagery library.`,actions:[["Exploit the image",()=>Qa(n.shot)]]};let i=n.event,s=[];return i.kind==="on_station"?s.push(["Operate the sensor",()=>ta(i.asset,i.pir)]):i.kind==="threat"||i.kind==="airspace_closed"||i.kind==="comms_down"||i.kind==="sat_interrupted"?s.push(["Threat picture",()=>Ka("threat")]):i.pir&&s.push(["Open the requirement",()=>ea(i.pir)]),{tone:i.severity==="critical"?"red":i.side==="blue"?"blue":i.severity==="major"?"amber":"white",title:i.title,detail:i.detail,actions:s}}function B1(n){let e=S3(n);T.raised.add(n.key),T.alert={...e,t:n.t,key:n.key},T.sound.airCue?.(e.tone==="red"?"cut":"pass"),(T.camera||T.exploit)&&un(`${e.title}. The clock is paused.`),Fu()}function Fu(){let n=T.alert,e=T.alertBox;if(!n||n.until&&T.clock.t>n.until||T.clock.t<n.t-1){e.hidden=!0,T.alert=null,e.dataset.key="";return}if(e.hidden=!1,e.dataset.key!==n.key){e.dataset.key=n.key,e.dataset.tone=n.tone,e.innerHTML=`<div><small>${Se(n.t)} \xB7 CLOCK HELD</small><strong>${Te(n.title)}</strong><p>${Te(n.detail)}</p><em></em></div><div class="wf-alert-actions"></div>`;let t=e.lastChild;for(let[i,s]of n.actions)t.append(St(i,Te(i)+Ot("arrow",14),()=>{Dh(),s()},"wf-primary"));t.append(St("Continue the watch","Continue",()=>{Dh(),T.clock.play(),pn(!0)}),St("Dismiss",Ot("close",14),Dh))}e.querySelector("small").textContent=`${Se(n.t)} \xB7 ${T.clock.playing?"CLOCK RUNNING":"CLOCK HELD"}`,e.querySelector("em").textContent=n.until?`Access closes in ${W0(Math.max(0,n.until-T.clock.t))}`:""}function Dh(){T.alert=null,Fu()}function mi(){T.space.classList.remove("board-open"),T.panel.inert=!0}function Pu(n){T.tab===n&&T.space.classList.contains("board-open")?mi():Ka(n)}function Ka(n){if(T.tabButtons[n]){T.panel.inert=!1,T.space.classList.add("board-open"),T.tab=n;for(let[e,t]of Object.entries(T.tabButtons))t.classList.toggle("active",e===n);Uu(!0)}}function Fh(n){if(T.viewButtons[n]){T.view=n,n!=="surface"&&(T.selected=null,T.world?.focus(null),zh()),T.world?.setView(n);for(let[e,t]of Object.entries(T.viewButtons))t.classList.toggle("active",e===n)}}function Lu(n){let e=gr(n);!e||T.camera||T.exploit||T.briefing||zt(e)&&en(yt(),n,T.clock.t).lost||(T.selected=n,T.world?.focus(n,!1),T.cardId=null,zh())}function Il(n,e){if(Pn(n)){let s=pi(Dt(),yt(),n,e);if(s.down)return`${s.why} \xB7 until ${Se(s.until).slice(3)}`;let r=ja(Dt(),yt(),n,e);if(r.length)return`In access \xB7 ${r.map(o=>o.pir.id).join(", ")}`;let a=E3(n,e);return a?`Next access ${a.pir.id} at ${Se(a.pass.start).slice(3)}`:"No further access to an open requirement"}let t=en(yt(),n.id,e),i=t.pir?" \xB7 "+t.pir:"";return t.lost?"Shot down":{parked:t.readyAt>e?`Not ready until ${Se(t.readyAt).slice(3)}`:`Ready \xB7 ${n.home.name}`,turnaround:`Turning round until ${Se(t.readyAt).slice(3)}`,repair:`In repair until ${Se(t.readyAt).slice(3)}`,transit:`En route${i}${t.eta?" \xB7 ETA "+Se(t.eta).slice(3):""}`,station:`On station${i} \xB7 ${t.profile==="close"?"close orbit":"stand-off"}`,hold:`Turned away${i} \xB7 holding`,holding:`Holding \xB7 ${n.holding?.name||"on patrol"}`,rtb:t.damaged?"Mission-killed \xB7 recovering":"Returning to base"}[t.phase]||""}function E3(n,e){let t=null;for(let i of Oh(e))for(let s of Gi(Dt(),n,i))if(s.end>e&&s.start<i.deadline&&(!t||s.start<t.pass.start)){t={pass:s,pir:i};break}return t}function zh(){let n=gr(T.selected),e=T.selection;if(!n){e.classList.add("hidden"),T.cardId=null;return}let t=T.clock.t;e.classList.remove("hidden"),T.cardId!==n.id&&(T.cardId=n.id,e.innerHTML=`<div class="wf-selection-icon blue">${Ou(n,36)}</div><div class="wf-track-name"><small></small><strong>${Te(n.name)} \xB7 ${Te(Qr(n))}</strong><span></span></div>`,e.append(St("Operate the sensor",Ot("eye",16)+" Sensor",()=>ta(n.id),"wf-snap")),zt(n)&&e.append(St("Task this aircraft","Task",()=>mr(n.id),"wf-snap")),e.append(St("Clear selection",Ot("close",16),()=>{T.selected=null,T.world?.focus(null),zh()}))),e.querySelector("small").textContent=Pn(n)?`${n.sensor} \xB7 ${n.national?"NATIONAL":"COMMERCIAL ORDER"} \xB7 AUTOMATIC ORBIT`:`${n.roster.class} \xB7 ${Object.values(n.profiles).map(i=>i.mode).join(" / ")}`,e.querySelector(".wf-track-name span").textContent=Il(n,t)}function z1(n){return n<=0?"LTIOV PASSED":n<3600?`${Math.ceil(n/60)} MIN LEFT`:`${(n/3600).toFixed(1)} H LEFT`}function L1(n,e){let t=n.pir,i=Dt(),s=e>=t.deadline,r=i.assets.filter(zt).map(c=>[c,en(yt(),c.id,e)]).filter(([,c])=>c.pir===t.id&&["transit","station","hold"].includes(c.phase)).map(([c,d])=>`${c.name} ${d.phase==="station"?"on station":d.phase==="hold"?"turned away":"ETA "+Se(d.eta).slice(3)}`),a=s?[]:Lh(i,T.game,t,e,3).filter(c=>!c.late&&!c.status.down).slice(0,2).map(c=>`${c.sat.name} ${Se(c.pass.start).slice(3)} ${c.pass.mode}${c.pass.dark?" (night)":""}`),o=n.held.filter(c=>c.finding).length,l=[`Asks you to <b>${Te(t.level)}</b> \xB7 needs ${Te(Rn[t.min_res])} resolution`,`Imagery: <b>${n.held.length}</b> held${n.held.length?`, ${o} exploited`:""}${n.pending.length?` \xB7 ${n.pending.length} on order`:""}`,r.length?"Aircraft: "+r.map(Te).join(", "):"",a.length?"Next access: "+a.map(Te).join(" \xB7 "):""].filter(Boolean);return`<article class="wf-case ${s?"closed":""}" data-status="${Te(n.status)}"><button class="wf-pir-card ${s?"expired":""}" data-pir="${Te(t.id)}"><div><span class="wf-priority p${t.priority}">P${t.priority}</span><small>${Te(t.id)} \xB7 ${Te(t.sector_name)}</small>
    <time>${z1(t.deadline-e)}</time></div><h3>${Te(t.title)}</h3><p>${Te(t.question)}</p><span class="wf-pir-flights">${l.join("<br>")}</span>
    <footer><span class="wf-status ${Te(n.status.replace(" ","-"))}">${Te(n.status.toUpperCase())}${n.latest?" \xB7 "+Te(n.latest.id):""}</span><span>LTIOV ${Se(t.deadline)} ${Ot("arrow",13)}</span></footer></button>
    <div class="wf-case-actions"><button data-pir="${Te(t.id)}">Collect</button><button data-report="${Te(t.id)}">${n.latest?"Supplement":"Report"}</button></div></article>`}function H1(n,e){let t=gr(n.asset),i=n.bumped?["bumped","Not collected: the vendor gave the pass to another customer"]:ui(n,e)?n.finding?["done","Exploited"]:["new","Not yet exploited"]:["pending",`On order \xB7 delivered ${Se(n.availableAt)}`];return`<button class="wf-shot ${i[0]}" data-shot="${Te(n.id)}" ${i[0]==="bumped"||i[0]==="pending"?"disabled":""}><img alt="" data-thumb="${Te(n.id)}"><span><b>${Te(n.id)} \xB7 ${Te(n.pir)}</b>
    <small>${Te(t?.name||n.asset)} \xB7 ${Te(n.mode)} \xB7 ${Se(n.t)}</small><small>GSD ${n.gsd.toFixed(2)} m \xB7 el ${Math.round(n.elevation)}\xB0${Bt(n.mode)?"":" \xB7 cloud "+Wt(n.cloud)}</small><em>${Te(i[1])}</em></span></button>`}function Uu(n=!1){if(!T.space.classList.contains("board-open"))return;let e=performance.now(),t=T.clock.t,i=Dt(),s=[T.tab,Math.floor(t/60),T.game.revision,T.game.log.shots.length,T.game.log.shots.filter(c=>c.finding).length,T.selected].join();if(!n&&(s===T.panelSignature||e-T.lastPanel<700)||!n&&T.panelBody.contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;T.panelSignature=s,T.lastPanel=e;let r=T.panelBody.scrollTop,a=new Set([...T.panelBody.querySelectorAll("details[open]")].map(c=>c.dataset.key)),o=Ii(yt(),t).map(c=>qi(i,T.game,c.id,t)),l="";if(T.tab==="requirements"){let c=o.filter(f=>t<f.pir.deadline).sort((f,p)=>f.pir.deadline-p.pir.deadline||f.pir.priority-p.pir.priority),d=o.filter(f=>t>=f.pir.deadline),h=i.meta.escalations-T.game.log.escalations.filter(f=>f.t<=t).length;l=`<div class="wf-section-head"><div><small>PRIORITY INTELLIGENCE REQUIREMENTS</small><h2>The Commander's questions</h2></div><span class="wf-count">${c.length}</span></div>
      <p class="wf-panel-intro">Collect imagery of each target, exploit it yourself, and report before the latest time information is of value (LTIOV). ${h} of ${i.meta.escalations} LTIOV extensions left.</p>
      <div class="wf-pir-list">${c.map(f=>L1(f,t)).join("")||'<p class="wf-empty">No requirement is open.</p>'}</div>
      ${d.length?`<details class="wf-expired" data-key="done"><summary>${d.length} past the LTIOV</summary>${d.map(f=>L1(f,t)).join("")}</details>`:""}`}else if(T.tab==="collection"){let c=i.assets.filter(zt),d=i.satellites.filter(Pn),h=Oh(t).flatMap(f=>Lh(i,T.game,f,t,4).filter(p=>!p.late).map(p=>({...p,pir:f}))).sort((f,p)=>f.pass.start-p.pass.start).slice(0,10);l=`<div class="wf-section-head"><div><small>COLLECTION MANAGEMENT</small><h2>Your collectors</h2></div><span class="wf-count">${c.length+d.length}</span></div>
      <p class="wf-panel-intro">You task the aircraft. The satellites fly their orbits whether you ask or not: be on the sensor when one passes a target.</p>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${c.map(f=>{let p=en(yt(),f.id,t);return`<div class="wf-collector ${p.lost?"lost":""}"><button class="wf-asset-row" data-asset="${Te(f.id)}"><span class="wf-asset-glyph blue">${Ou(f,28)}</span><span><b>${Te(f.name)} \xB7 ${Te(Qr(f))}</b><small>${Te(Il(f,t))}</small></span></button>
          <span class="wf-collector-actions"><button data-sensor="${Te(f.id)}" ${p.airborne&&!p.damaged?"":"disabled"}>Sensor</button><button data-task="${Te(f.id)}" ${p.lost?"disabled":""}>Task</button></span></div>`}).join("")}
      <h3 class="wf-group-label">Satellites \xB7 automatic orbits</h3>${d.map(f=>`<div class="wf-collector"><button class="wf-asset-row" data-asset="${Te(f.id)}"><span class="wf-asset-glyph blue">${Ot("satellite",20)}</span>
        <span><b>${Te(f.name)} \xB7 ${Te(f.sensor)}${f.national?"":" \xB7 commercial"}</b><small>${Te(Il(f,t))}</small></span></button><span class="wf-collector-actions"><button data-sensor="${Te(f.id)}">Sensor</button></span></div>`).join("")}
      <h3 class="wf-group-label">Next satellite access to open requirements</h3><table class="wf-schedule"><tbody>${h.map(f=>`<tr class="${f.fit.tone}"><td>${Se(f.pass.start).slice(3)}</td><td><b>${Te(f.sat.name)}</b><small>${f.pass.mode} \xB7 ${Math.round(f.pass.maxElevation)}\xB0${f.pass.dark?" \xB7 night":""}${f.status.down?" \xB7 "+Te(f.status.why):""}</small></td>
        <td><button data-pir="${Te(f.pir.id)}">${Te(f.pir.id)}</button><small>${Te(f.fit.text)}</small></td></tr>`).join("")||"<tr><td>No access to an open requirement remains.</td></tr>"}</tbody></table>`}else if(T.tab==="imagery"){let c=Wi(T.game,t).slice().reverse();l=`<div class="wf-section-head"><div><small>IMAGERY LIBRARY</small><h2>Your exposures</h2></div><span class="wf-count">${c.filter(d=>ui(d,t)).length}</span></div>
      <p class="wf-panel-intro">Every exposure you take is kept here. Open one to exploit it: magnify, measure, and record what it shows. A report can cite only exploited imagery.</p>
      <div class="wf-shots">${c.map(d=>H1(d,t)).join("")||'<p class="wf-empty">No imagery yet. Operate a sensor while a collector has a target in reach.</p>'}</div>`}else if(T.tab==="threat"){let c=fi(i,t),d=yt().periods[c],h=bl(i,c),f=i.assets.find(v=>zt(v)&&v.profiles.close&&!v.profiles.standoff),p=i.assets.find(v=>zt(v)&&v.profiles.standoff),u=Oh(t).map(v=>{let y=(b,_)=>{let M=b&&bh(i,yt(),b,v,t).find(R=>R.profile===_);return M?Wt(M.risk.p):"\u2014"};return`<tr><td><b>${Te(v.id)}</b><small>${Te(v.sector_name)}</small></td><td>${y(f,"close")}</td><td>${y(p,"standoff")}</td></tr>`}).join(""),x=t>=d.start+120?d.systems:[],g=t>=d.start+300?[...d.denied]:[],m=i.satellites.filter(Pn).map(v=>[v,pi(i,yt(),v,t)]).filter(([,v])=>v.down);l=`<div class="wf-section-head"><div><small>PERIOD ${c+1} OF ${i.meta.periods} \xB7 ${Se(d.start)}\u2013${Se(d.end).slice(3)}</small><h2>Threat and conditions</h2></div></div>
      <h3 class="wf-group-label">METOC \xB7 cloud-free line of sight at nadir</h3><p class="wf-panel-intro">${Te(h.pattern)}. Winds aloft ${Te(h.wind)}.</p>
      <table class="wf-metoc"><thead><tr><th>Sector</th>${h.hours.map(v=>`<th>${Se(v*3600).slice(3)}</th>`).join("")}</tr></thead><tbody>${h.rows.map(v=>`<tr><td>${Te(v.name)}${v.severe?' <i class="late">severe convection</i>':""}</td>${v.clear.map(y=>`<td class="${y>.6?"green":y>.3?"yellow":"red"}">${Wt(y)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <h3 class="wf-group-label">Engagement risk this period, six-hour orbit</h3><table class="wf-metoc"><thead><tr><th>Requirement</th><th>${Te(f?Qr(f):"")} close</th><th>${Te(p?Qr(p):"")} stand-off</th></tr></thead><tbody>${u||'<tr><td colspan="3">No open requirement.</td></tr>'}</tbody></table>
      <h3 class="wf-group-label">OPFOR air defences</h3>${[...i.threats,...x].map(v=>`<article class="wf-ledger-entry red"><h3>${Te(v.name)}</h3><p>${Te(i.sectors[v.sector]?.name||"")} \xB7 reach ${v.range_km} km${v.event?" \xB7 until "+Se(v.until):""}</p>${!v.event&&xl(v)?`<p class="wf-site-now">${Te(vh(i,yt(),v,t).text)}</p><button data-site="${Te(v.id)}">View the site</button>`:""}</article>`).join("")}
      ${g.map(v=>`<article class="wf-ledger-entry red"><h3>Airspace closed \xB7 ${Te(i.sectors[v].name)}</h3><p>ISR aircraft are turned away until ${Se(d.end)}. Satellites are unaffected.</p></article>`).join("")}
      <h3 class="wf-group-label">Counter-space</h3>${m.map(([v,y])=>`<article class="wf-ledger-entry red"><h3>${Te(v.name)} unavailable</h3><p>${Te(y.why)} \xB7 until ${Se(y.until)}</p></article>`).join("")}
      ${i.asat.map(v=>`<article class="wf-ledger-entry"><h3>${Te(v.name)}</h3><p>${v.kind==="asat_laser"?"Dazzles optical satellites imaging nearby targets":"Jams radar satellites imaging nearby targets"} \xB7 base chance ${Wt(v.risk)} a pass</p>${(y=>`<p class="wf-site-now${y.alert?" alert":""}">${Te(y.text)}</p>`)(vh(i,yt(),v,t))}${xl(v)?`<button data-site="${Te(v.id)}">View the site</button>`:""}</article>`).join("")}
      <h3 class="wf-group-label">Reporting channels</h3>${Yr(i,yt(),t).map(v=>`<article class="wf-ledger-entry ${v.up?"":"red"}"><h3>${Te(v.name)} \xB7 ${v.up?"UP":"DOWN until "+Se(v.until)}</h3><p>${Te(v.up?v.desc:v.cause)}${v.delay?" Arrives "+v.delay/3600+" h after it leaves.":""}</p></article>`).join("")}`}else l=`<div class="wf-section-head"><div><small>WATCH LOG</small><h2>J2, White Cell and the cell's own traffic</h2></div></div>
      ${yt().events.filter(d=>d.t<=t).slice(-60).reverse().map(d=>`<article class="wf-ledger-entry ${Te(d.side||"white")} ${Te(d.severity||"")}"><div><time>${Se(d.t)}</time><span>${Te(d.kind.replace(/_/g," "))}</span></div><h3>${Te(d.title)}</h3><p>${Te(d.detail)}</p>
        ${d.end?`<small>${t<d.end?"IN FORCE UNTIL":"ENDED"} ${Se(d.end)}</small>`:""}${d.pir?`<button data-pir="${Te(d.pir)}">${Te(d.pir)}</button>`:""}</article>`).join("")||'<p class="wf-empty">Nothing yet.</p>'}`;T.panelBody.innerHTML=l;for(let c of T.panelBody.querySelectorAll("details"))a.has(c.dataset.key)&&(c.open=!0);for(let c of T.panelBody.querySelectorAll("[data-thumb]"))Al(i,c.dataset.thumb).then(d=>{d&&c.isConnected&&(c.src=d)});T.panelBody.scrollTop=r}function T3(n){let e=n.target.closest("button");if(!e||e.disabled)return;let t=e.dataset;t.report?eo(t.report):t.pir?ea(t.pir):t.sensor?ta(t.sensor):t.task?mr(t.task):t.asset?Lu(t.asset):t.shot?Qa(t.shot):t.site&&zu(t.site)}function ji(n,e,t=""){Os(),T.modalTrigger=document.activeElement;let i=T.modal=at("div","wf-modal-layer"),s=at("section","wf-modal "+t);s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label",n),i.append(s),s.innerHTML=`<header><div><small>${Te(e)}</small><h2>${Te(n)}</h2></div><button aria-label="Close dialog">${Ot("close")}</button></header>`;let r=s.querySelector("button");return r.onclick=Os,i.addEventListener("click",a=>{a.target===i&&Os()}),s.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.defaultPrevented)return;let o=[...s.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]')].filter(d=>d.getClientRects().length),l=o[0],c=o.at(-1);a.shiftKey&&document.activeElement===l&&(a.preventDefault(),c.focus()),!a.shiftKey&&document.activeElement===c&&(a.preventDefault(),l.focus())}),T.shell.append(i),r.focus(),s}function Os(){T&&(T.disposeHangar?.(),T.disposeHangar=null,T.modal?.remove(),T.modal=null,T.refreshModal=null,T.modalTrigger?.isConnected&&T.modalTrigger.focus({preventScroll:!0}),T.modalTrigger=null)}function A3(n,e){n.append(at("p","wf-notice","You are reviewing the past. Return to the latest time to task, collect or report.")),n.append(St("Return to the present","Return to "+Se(T.highWater),()=>{qd(T.clock,T.highWater),pn(!0),e()},"wf-primary"))}function R3(n,e,t){if(Fs()){un("Return to the latest time to task an aircraft.",!0);return}let i=gr(n),s=T.game.order(n,e,t,T.clock.t);if(!s.ok){un(`${i.name}: ${s.why}`,!0);return}Cl();let r=en(yt(),n,T.clock.t+61);un(`${i.name} tasked to ${e}${r.eta?" \xB7 on station "+Se(r.eta):""}`),T.selected=n,T.world?.focus(n,!1),T.cardId=null,vn(),pn(!0)}function C3(n){if(Fs()){un("Return to the latest time to recall an aircraft.",!0);return}T.game.recall(n,T.clock.t),Cl(),un(`${gr(n).name} is returning to base`),vn(),pn(!0)}function V1(n,e){n.addEventListener("click",t=>{let i=t.target.closest("button");!i||i.disabled||(i.dataset.task&&i.dataset.profile?(R3(i.dataset.task,n.dataset.pir||i.closest("[data-pir]")?.dataset.pir,i.dataset.profile),e()):i.dataset.rtb?(C3(i.dataset.rtb),e()):i.dataset.sensor?ta(i.dataset.sensor,i.dataset.for):i.dataset.shot&&Qa(i.dataset.shot,{back:e}))})}function ea(n){let e=T.clock.t,t=Dt(),i=Un(yt(),n,e);if(!i||i.issued>e||T.camera||T.exploit||T.briefing)return;mi();let s=ji(`${i.id} \xB7 ${i.title}`,`PRIORITY ${i.priority} \xB7 ${i.sector_name.toUpperCase()} \xB7 LTIOV ${Se(i.deadline)}`,"wf-requirement"),r=at("div","wf-req-body");s.append(r);let a=()=>{let l=T.clock.t,c=qi(t,T.game,n,l),d=c.pir,h=O1(d,l),f=ku(t,T.game,d,l);r.dataset.pir=n,r.innerHTML=`<p class="wf-req-question">${Te(d.question)}</p>
      <div class="wf-req-facts"><span>Asks you to <b>${Te(d.level)}</b></span><span>Needs <b>${Te(t.meta.res_tiers[d.min_res]||Rn[d.min_res])}</b></span><span class="${l>=d.deadline?"late":""}"><b>${z1(d.deadline-l)}</b></span>
        <span>Status <b>${Te(c.status)}</b></span></div>
      ${h.length?`<div class="wf-req-live">${h.map(p=>`<button class="wf-primary" data-sensor="${Te(p.id)}" data-for="${Te(d.id)}">${Ot("eye",16)} ${Te(p.name)} has the target in reach: operate the sensor</button>`).join("")}</div>`:""}
      <h3 class="wf-group-label">Imagery held</h3><div class="wf-shots row">${c.shots.slice().reverse().map(p=>H1(p,l)).join("")||'<p class="wf-empty">None yet.</p>'}</div>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${Fs()?'<p class="wf-notice">You are reviewing the past. Return to the latest time to task an aircraft.</p>':""}<div class="tk-aircraft">${f.aircraft}</div>
      <h3 class="wf-group-label">Satellites \xB7 automatic: be on the sensor during the access</h3>${f.sats}
      <div class="wf-req-actions"><button class="wf-primary" data-open-report>${Ot("report",16)} ${c.latest?"Supplement the report":"Report on this requirement"}</button></div>`,r.querySelector("[data-open-report]").onclick=()=>eo(n);for(let p of r.querySelectorAll("[data-thumb]"))Al(t,p.dataset.thumb).then(u=>{u&&p.isConnected&&(p.src=u)});T.reqKey=[Math.floor(l/60),T.game.revision,T.game.log.shots.length].join()};V1(r,()=>{T.modal?.contains(r)?a():ea(n)});let o=performance.now();T.refreshModal=()=>{let l=performance.now();T.clock.playing&&l-o>1500&&[Math.floor(T.clock.t/60),T.game.revision,T.game.log.shots.length].join()!==T.reqKey&&(o=l,a())},a()}function mr(n){mi();let e=Dt(),t=T.clock.t;if(!n){let o=ji("Task an aircraft",Se(t)+" \xB7 CHOOSE AN AIRCRAFT","wf-dispatch");o.append(at("p","wf-explainer","Aircraft go where you send them and stay until you recall them, they are turned away, or OPFOR engages them. Satellites are not tasked: their orbits are automatic."));let l=at("div","wf-flight-list");o.append(l);for(let c of e.assets.filter(zt)){let d=en(yt(),c.id,t),h=St("Task "+c.name,`${ir(c,48)}<div><strong>${Te(c.name)}</strong> <span>${Te(c.roster.class)}</span><small>${Te(Qr(c))} \xB7 ${Object.values(c.profiles).map(f=>f.label).join(" / ")}</small></div>
        <div><b>${Te(Il(c,t))}</b><small>${Te(c.home.name)}</small></div><em><span>${d.airborne?"Retask":"Task"}</span>${Ot("arrow",15)}</em>`,()=>mr(c.id));h.disabled=d.lost,l.append(h)}return}let i=gr(n),s=ji(`${i.name} \xB7 ${Qr(i)}`,"TASK THIS AIRCRAFT \xB7 "+Se(t),"wf-requirement");if(s.append(at("p","wf-explainer",Te(i.quality_note||i.description||""))),Fs()){A3(s,()=>mr(n));return}let r=at("div","wf-req-body");s.append(r);let a=()=>{let o=T.clock.t,l=Oh(o).sort((c,d)=>c.priority-d.priority||c.deadline-d.deadline);r.innerHTML=l.map(c=>`<section data-pir="${Te(c.id)}"><h3 class="wf-group-label"><span class="wf-priority p${c.priority}">P${c.priority}</span> ${Te(c.id)} \xB7 ${Te(c.title)} \xB7 LTIOV ${Se(c.deadline)}</h3>
      <p class="wf-req-question small">${Te(c.question)}</p>${ku(e,T.game,c,o,n).aircraft}</section>`).join("")||'<p class="wf-empty">No requirement is open.</p>'};V1(r,()=>{T.modal?.contains(r)&&a()}),a()}function G1(n){mi();let e=Dt(),t=T.clock.t,i=ji("Operate a sensor",Se(t)+" \xB7 COLLECTORS","wf-camera-menu");i.append(at("p","wf-explainer","Open a collector to see what its sensor sees. A target is in reach while a satellite is in access or an aircraft is on station."));for(let[s,r]of[["Aircraft",e.assets.filter(zt)],["Satellites \xB7 automatic orbits",e.satellites.filter(Pn)]]){i.append(at("h3","wf-group-label",s));let a=at("div","wf-cams");i.append(a);for(let o of r){let l=ja(e,yt(),o,t),c=zt(o)&&en(yt(),o.id,t).lost,d=at("div","wf-camera-row"),h=St("Open "+o.name,`<div class="wf-cam-id">${Ou(o,zt(o)?34:20)}<div><b>${Te(o.name)}</b><small>${Te(Il(o,t))}</small></div></div>
        <div class="wf-cam-meta"><span>${Te(Qr(o))} \xB7 ${zt(o)?Object.values(o.profiles).map(f=>f.mode).join(" + "):o.sensor}</span><span class="${l.length?"in-range":""}">${l.length?l.map(f=>f.pir.id).join(", ")+" in reach":"Nothing in reach"}</span></div>`,()=>ta(o.id,n));h.disabled=c,d.append(h),a.append(d)}}}function Uh(n){for(let e of T.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function ur(){Uh(!1),T.camera?.dispose(),T.camera=null,T.cameraId=null,pn(!0)}function ta(n,e){let t=gr(n);if(!t||T.camera||T.exploit||T.briefing)return;if(Fs()){un("Return to the latest time to operate a sensor.",!0);return}if(zt(t)){let s=en(yt(),n,T.clock.t);if(s.lost){un(`${t.name} was shot down.`,!0);return}if(!s.airborne){mr(n);return}}Os(),mi(),T.selected=n,T.world?.focus(n,!1),T.cardId=null,Uh(!0),T.cameraId=n,T.toast.classList.add("hidden");let i=T;try{T.camera=b1(T.shell,{world:Dt(),game:T.game,clock:T.clock},t,{preferred:e,renderEarth:i.world?.renderCameraEarth,onExit:ur,canRecord:()=>!Fs(),onTask:zt(t)?()=>{ur(),mr(n)}:void 0,onSource:s=>{ur(),G1(s)},onPlayback:vn,onNotice:(s,r)=>un(s,r),onShutter:s=>{T===i&&(i.sound.shutter?.(),T.cues=null,vn(),ui(s,T.clock.t)?un(`${s.id} saved \xB7 ${s.pir}`,!1,["Exploit it now",()=>{ur(),Qa(s.id)}]):un(`${s.id} ordered \xB7 the vendor delivers it at ${Se(s.availableAt)}`))}})}catch(s){console.error("Sensor unavailable",s),ur(),un("The sensor view needs WebGL. Enable it to operate a sensor.",!0)}}async function Qa(n,{back:e}={}){if(T.exploit||T.camera)return;let t=T,i=Dt(),s=T.game.log.shots.find(l=>l.id===n);if(!s||!ui(s,T.clock.t)){un("That image has not been delivered yet.",!0);return}let r=await wu(i,n);if(T!==t||T.exploit)return;if(!r){un(`The picture for ${n} is not in this browser's library. Its record and your findings are kept.`,!0);return}Os(),mi(),Uh(!0),T.toast.classList.add("hidden");let a=()=>{Uh(!1),T.exploit=null,pn(!0)},o=Wi(T.game,T.clock.t,s.pir).filter(l=>l.id!==n&&ui(l,T.clock.t));T.exploit=w1(T.shell,{world:i,game:T.game,shot:s,url:r.url,clock:T.clock,readOnly:!1,compare:o,loadImage:l=>wu(i,l),onPlayback:vn,onSaved:l=>{T.game.updateShot(n,{finding:l}),T.panelSignature=null},onClose:()=>{a(),e?.()},onReport:()=>{a(),eo(s.pir,n)}})}function eo(n,e){if(T.camera||T.exploit)return;mi();let t=Un(yt(),n,T.clock.t);if(!t)return;let i=ji(`Report \xB7 ${t.id} \xB7 ${t.title}`,"IMAGERY INTERPRETATION REPORT","wf-report"),s=at("div");i.append(s),E1(s,{world:Dt(),game:T.game,pirId:n,clock:T.clock,isReplay:Fs,cite:e,onOpenShot:r=>Qa(r,{back:()=>eo(n)}),onClose:Os,onFiled:r=>{Cl(),T.sitesKey=null,vn(),Os(),pn(!0);let a=r.report;un(a.action==="ESCALATE"?`${n}: LTIOV extended to ${Se(r.deadline)}`:a.action==="WITHHOLD"?`${n}: decision to withhold recorded`:a.delivery.status!=="delivered"?`${a.id} did NOT go out: the channel is down. File again on another channel.`:a.delivery.at>T.clock.t?`${a.id} is with the courier \xB7 arrives ${Se(a.delivery.at)}`:`${a.id} delivered to the JIOC`,a.delivery?.status&&a.delivery.status!=="delivered"&&a.action!=="WITHHOLD")}})}function Bu(){if(T.camera||T.exploit)return;vn(),mi();let n=T.highWater,e=Dt(),t=n>=e.duration,i=ji(t?"End of watch \xB7 outbrief":"Watch summary",Se(n)+(t?" \xB7 THE COMMANDER DECIDES":" \xB7 THE WATCH IS STILL RUNNING"),"wf-outbrief");i.append(at("div","wf-outbrief-body",Iu(e,T.game,n)));let s=at("div","wf-req-actions");i.append(s),t&&s.append(St("Save the outbrief","Save the outbrief (HTML)",()=>C1(e,T.game,n),"wf-primary")),T.api.local&&s.append(St("Start a new exercise","NEW EXERCISE",I3))}function I3(){let n=Dt(),e=ji("Start a new exercise?","NEW EXERCISE");if(T.api.fixed){e.append(at("p","wf-panel-intro","This replaces the current watch and replays this exercise from D1 0000Z. This file carries one exercise; run the local application to draw a different seed.")),e.append(St("Replace this watch","START THE WATCH AGAIN",()=>{T.pendingReset=!0,T.api.setValue({type:"reset",nonce:vl()})},"wf-primary"));return}e.append(at("p","wf-panel-intro","This replaces the current watch. A new seed draws different requirements, ground truth, weather and White Cell events."));let t=at("div","wf-new",`<label>Seed <input type="number" min="1" max="2147483646" value="${(n.seed+1)%2147483647}"></label>
    <label class="wf-toggle"><span>Heavy requirement load: eight requirements, forcing triage</span><input type="checkbox" ${n.meta.load==="heavy"?"checked":""}></label>`);e.append(t,St("Replace this exercise","START THE NEW WATCH",()=>{T.pendingReset=!0,T.api.setValue({type:"reset",seed:Zt(Math.round(+t.querySelector("input").value)||1,1,2147483646),load:t.querySelector("[type=checkbox]").checked?"heavy":"standard",nonce:vl()})},"wf-primary"))}function zu(n){if(T.camera||T.exploit||!Op(Dt()).length)return;mi();let e=ji("OPFOR sites","AS THEY STAND NOW  /  NOTIONAL PLACEMENT","wf-sites-modal");T.disposeHangar=vg(e,{world:Dt(),clock:T.clock,initial:n,state:(t,i)=>vh(Dt(),yt(),t,i)})}function k3(){mi();let n=ji("Blue hangar","AIRCRAFT  /  ARTWORK");T.disposeHangar=K0(n,Dt())}function D1(){let n=Dt(),e=ji("About this exercise","DATA & SIMULATION"),t=at("div","wf-source-body");if(e.append(t),t.innerHTML=`<p class="wf-panel-intro">Build AFAD6B17 \xB7 seed ${n.seed} \xB7 ${Te(n.meta.load)} load \xB7 weather pattern: ${Te(n.meta.weather_pattern)}</p>
    <p>${Te(n.meta.source)}</p>
    <h3>What is simulated</h3><p>The clock runs one 24-hour day in four six-hour reporting periods. Satellite paths replay public orbital elements with SGP4; a satellite can image a target only while it is above its minimum elevation, and its ground sample distance worsens off nadir.
      Aircraft fly great-circle routes at their cruise speeds and hold where you send them. Weather is one seeded cloud field: the map, the METOC table and every image look through the same clouds.
      Each image is rendered from a hidden scene of what is really at the target, at the sensor's resolution, look angle, sun and cloud, with any laser dazzle, radar jamming or camouflage OPFOR has applied. All imagery is computer-generated.</p>
    <h3>The Red Cell and the White Cell</h3><p>A rule-based OPFOR commander acts at the start of each period on what it could observe: public orbits, the aircraft its radars detected, the channels your reports moved on. The White Cell injects friction and support from a seeded draw. Neither sees your reports' content. Their decisions are revealed in the outbrief.</p>
    <h3>Scoring</h3><p>Reports are scored against ICD 203 and ICD 206 tradecraft and against collection-management doctrine: a report is judged against what the imagery it cites can support, not against ground truth you could not have seen.</p>
    <h3>Assumptions</h3><ul>${(n.meta.assumptions||[]).map(i=>`<li>${Te(i)}</li>`).join("")}</ul>
    <h3>Orbital data</h3><p>${Te(n.epoch?.slice(0,10))} UTC \xB7 ${n.satellites.length} satellites \xB7 ${Te(n.meta.orbit_source||"Skyfield / SGP4")}</p>
    <div class="wf-provenance">${n.satellites.map(i=>`<article><b>${Te(i.name)}</b><span>NORAD ${Te(i.provenance?.catnr||i.provenance?.norad||"\u2014")} \xB7 ${Te(i.sensor)} \xB7 ${i.national?"national tasking":"commercial order"}</span><small>${Te(i.type||"")}<br>${Te(i.quality_note||"")}</small></article>`).join("")}</div>
    <div class="wf-source-links"></div>`,document.getElementById("credits")){let i=at("a","","Image credits and software licenses");i.href="#credits",t.querySelector(".wf-source-links").prepend(i)}}function P3(){let n=ji("Map layers and clock holds","SETTINGS"),e=at("div","wf-layer-settings");n.append(e);for(let[r,a]of[["threats","OPFOR air defences and closures"],["counterspace","Laser and jammer sites"],["coverage","Collector reach"],["weather","Weather"],["orbits","Satellite orbits"],["trails","Movement trails"],["labels","Labels"]]){let o=at("label","wf-toggle",`<span>${a}</span><input type="checkbox" ${T.options[r]?"checked":""}>`);o.querySelector("input").onchange=l=>{T.options[r]=l.target.checked,T.sitesKey=null},e.append(o)}let t=at("label","wf-quality",'<span>HOLD THE CLOCK WHEN A SATELLITE REACHES A TARGET</span><select><option value="all">Every open requirement</option><option value="p1">Priority one requirements only</option><option value="off">Never: I will watch the schedule</option></select>');t.querySelector("select").value=T.hold.passes,t.querySelector("select").onchange=r=>{T.hold.passes=r.target.value},e.append(t);let i=at("label","wf-toggle",`<span>Hold the clock for J2, White Cell and aircraft events</span><input type="checkbox" ${T.hold.events?"checked":""}>`);i.querySelector("input").onchange=r=>{T.hold.events=r.target.checked},e.append(i);let s=at("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');s.querySelector("select").value=T.options.quality,s.querySelector("select").onchange=r=>{T.options.quality=r.target.value},e.append(s)}function $1(n=!1){T.camera||T.exploit||(n||vn(),T.firstBriefing=n,T.disposeBriefing?.(),T.briefing=!0,mi(),Os(),T.disposeBriefing=Mg(T.shell,{onLaunch:Du,onSkip:Du,world:Dt()}))}function Du(){T?.briefing&&(T.disposeBriefing?.(),T.disposeBriefing=null,T.briefing=!1,T.firstBriefing&&(T.firstBriefing=!1,T.raf=requestAnimationFrame(Hu),Fh("theatre"),Ka("requirements"),T.alert={tone:"amber",t:0,key:"start",title:"The watch is yours",detail:"The clock is held at D1 0000Z. Read the requirements, task your aircraft, then press play. The clock stops when a satellite reaches a target.",actions:[["Task an aircraft",()=>mr()]]},T.api.setValue({type:"continuous_briefed",nonce:vl()}),pn(!0)))}function Hu(n){if(!T)return;T.raf=requestAnimationFrame(Hu);let e=T.clock.playing,t=T.clock.t,i=Dt().duration||86400,s=T.clock.tick(n);if(e&&T.clock.rate>0&&s>t&&s>T.highWater){let r=F1().find(a=>a.t>=t&&a.t<=s&&!T.raised.has(a.key)&&U1(a));r&&(T.clock.seek(r.t),T.clock.pause(),s=r.t,B1(r),vn())}if(T.highWater=Math.max(T.highWater,s),s<i?T.endPending=!1:e&&T.clock.rate>0&&(T.camera&&ur(),T.endPending=!0,vn()),T.endPending&&!T.exploit&&!T.modal&&!T.briefing&&(T.endPending=!1,Bu()),T.camera&&zt(gr(T.cameraId))&&!en(yt(),T.cameraId,s).airborne&&(ur(),un("The aircraft is no longer airborne.")),!T.briefing&&!T.exploit&&!T.disposeHangar)if(T.camera)try{T.camera.update(n)}catch(r){ur(),console.error(r),un("Unable to render the sensor view.",!0)}else T.world?.update(s,N1());n-T.lastUI>200&&(T.sound.update(s,yt().events,["director","surface","focus"].includes(T.view),T.clock.playing),pn(),T.lastUI=n),n-T.lastCheckpoint>1e4&&!T.firstBriefing&&(vn(),T.lastCheckpoint=n)}function vn(){if(!T)return;T.highWater=Math.max(T.highWater,T.clock.t);let n=[T.clock.t,T.highWater,T.clock.rate,T.clock.playing].join();n!==T.saved&&(T.saved=n,T.api.setValue({type:"checkpoint",t:T.clock.t,high_water:T.highWater,rate:T.clock.rate,playing:!1,nonce:vl()}))}function pn(n=!1){if(T.refreshModal?.(),T.exploit?.updateTime?.(),!T.clockEl)return;let e=T.clock.t,t=Dt(),i=t.duration||86400,s=t.meta.period_seconds,r=fi(t,e);T.clockEl.textContent=sr(e);let a=new Date(Date.parse(t.epoch)+e*1e3);T.dateEl.textContent=(Number.isFinite(+a)?a.toISOString().slice(0,10)+" \xB7 ":"")+Se(e);let o=q0(T.clock,T.highWater,i),l=T.clock.playing?"Pause":"Play";T.playButton.innerHTML=Ot(T.clock.playing?"pause":"play",23),T.playButton.title=l,T.playButton.setAttribute("aria-label",l),T.modeEl.textContent=o,T.modeEl.nextElementSibling.textContent=`Reporting period ${r+1} of ${t.meta.periods} \xB7 next at ${Se(Math.min(i,(r+1)*s)).slice(3)}`,T.latestButton.hidden=!Fs(),T.rateButtons.forEach(([h,f])=>{let p=Math.abs(T.clock.rate)===h;f.classList.toggle("active",p),f.setAttribute("aria-pressed",String(p))}),T.scrub.value=Math.floor(e),T.scrub.setAttribute("aria-valuetext",sr(e)+" UTC \xB7 "+o),T.scrub.style.setProperty("--progress",`${100*e/i}%`),T.scrub.style.setProperty("--latest",`${100*T.highWater/i}%`);let c=Ii(yt(),e).map(h=>qi(t,T.game,h.id,e));T.pirCount.textContent=c.filter(h=>h.status==="open").length,T.imageCount.textContent=Wi(T.game,e).filter(h=>ui(h,e)&&!h.finding).length||"",T.overview.querySelector("[data-period]").textContent=`PERIOD ${r+1} OF ${t.meta.periods} \xB7 ${t.meta.weather_pattern.toUpperCase()}`;let d=yt().events.filter(h=>h.t<=e);T.feed.innerHTML=d.slice(-2).reverse().map(h=>`<div class="wf-feed-item"><span class="wf-event-dot ${Te(h.side||"white")}"></span><time>${Se(h.t).slice(3)}</time><span>${Te(h.title)}</span></div>`).join(""),(n||T.lastEventCount!==d.length)&&(T.lastEventCount=d.length,T.eventTicks.innerHTML=d.filter(h=>h.kind!=="metoc").map(h=>`<i title="${Te(h.title)}" class="${Te(h.side||"white")}" style="left:${Zt(100*h.t/i,0,100)}%"></i>`).join(""),T.periodBands.innerHTML=Array.from({length:t.meta.periods},(h,f)=>`<i style="left:${100*f*s/i}%;width:${100*s/i}%"><b>P${f+1}</b></i>`).join("")),Fu(),zh(),Uu(n)}function L3(){if(T.camera||T.exploit||T.briefing)return;Fs()&&qd(T.clock,T.highWater);let n=Dt().duration||86400,e=T.highWater,t=F1().find(i=>i.t>=e&&!T.raised.has(i.key)&&U1(i));T.clock.pause(),T.clock.seek(t?t.t:n),T.highWater=T.clock.t,t?B1(t):(T.alert=null,T.endPending=!0),vn(),pn(!0)}function Nu(){_p(T.clock),T.clock.playing&&T.alert&&!T.alert.until&&Dh(),pn(!0),vn()}function un(n,e=!1,t){T.toast.textContent=n,T.toast.className="wf-toast"+(e?" error":""),t&&T.toast.append(St(t[0],Te(t[0]),()=>{T.toast.classList.add("hidden"),t[1]()})),clearTimeout(T.toastTimer),T.toastTimer=setTimeout(()=>{T&&T.toast.classList.add("hidden")},e?9e3:t?8e3:4500)}function D3(n){if(!T||T.camera||T.exploit||T.briefing||n.defaultPrevented)return;let e=/^(INPUT|TEXTAREA|SELECT)$/.test(n.target.tagName)||n.target.isContentEditable;if(n.key.toLowerCase()==="p"&&!n.altKey&&!n.metaKey&&!n.ctrlKey&&!e){n.preventDefault(),n.repeat||Nu();return}if(n.key==="Escape"){T.modal?Os():(mi(),T.options.cinematic=!1,T.shell.classList.remove("cinematic"));return}T.modal||e||/^(BUTTON|SUMMARY)$/.test(n.target.tagName)||(n.code==="Space"&&(n.preventDefault(),n.repeat||Nu()),n.key==="ArrowLeft"&&(T.clock.seek(T.clock.t-300),pn(!0)),n.key==="ArrowRight"&&(T.clock.seek(Math.min(T.clock.t+300,T.highWater)),pn(!0)))}function W1(){T&&(cancelAnimationFrame(T.raf),clearTimeout(T.toastTimer),T.disposeBriefing?.(),T.disposeHangar?.(),T.camera?.dispose(),T.exploit?.(),window.removeEventListener("pagehide",T.saveOnExit),window.removeEventListener("keydown",T.keyHandler),document.removeEventListener("visibilitychange",T.visibilityHandler),T.sound.destroy(),T.world?.destroy(),T.root.replaceChildren(),T=null)}Nh.views.continuous={render:_3,destroy:W1};})();
/*! For license information please see continuous.js.LEGAL.txt */

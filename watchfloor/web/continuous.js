(()=>{var k1=new Map([["MQ9-1",["MQ-9A Reaper","MALE"]],["MQ9-2",["MQ-9A Reaper","MALE"]],["MQ9-3",["MQ-9A Reaper","MALE"]],["MQ4C-1",["MQ-4C Triton","HALE"]],["RQ4-1",["RQ-4B Global Hawk (Block 40)","HALE"]]]),L1=new Set(["LEGION-4","LEGION-6","CAPELLA-14","CAPELLA-13","PNEO-4","SKYSAT-C3","ICEYE-X49","UMBRA-07"]);function Dn(n){if(n?.side!=="blue"||n.kind!=="aircraft"&&n.kind!=="drone")return null;let{id:e,type:t}=n.roster??{},i=typeof e=="string"&&k1.get(e.replace(/-0([1-3])$/,"-$1"));return!i||i[0]!==t||n.roster.class!==void 0&&n.roster.class!==i[1]||n.roster.unmanned!==void 0&&n.roster.unmanned!==!0?null:i[1]}function Ut(n){return!!(Dn(n)&&n.route?.length)}function ei(n){return n?.side==="blue"&&n.kind==="satellite"&&L1.has(n.id)&&!!n.route?.length}function ut(n){return n?.displayName||n?.name}function hf(n){let e=ut(n);return"View via "+(ei(n)?e.split(" (")[0]:e)}function zn(n){return Ut(n)||ei(n)}function sr(n){return new Map([...n.assets||[],...n.satellites||[]].filter(zn).map(e=>[e.name,e]))}function D1(n,e){let t=new Map(e.map(i=>[i.id,ut(i)]));return n.map(i=>{let s=i.recovers||i.id;if(s!=="WHITE-02"&&s!=="WHITE-10")return i;let r=t.get(s==="WHITE-02"?"B-EO-01":"B-RF-01");if(!r)return i;let a=s==="WHITE-02"?"scheduled calibration":"a cooling break",o=r+" camera is available again.";if(i.kind==="white_recovery")return{...i,title:r+" camera restored",detail:o};if(i.kind!=="white_inject")return i;let l=r+" cannot take photos during "+a+". Choose another camera or wait for the feed to return.";return{...i,title:r+" camera temporarily unavailable",detail:l,recovery:o,effects:i.effects?.map(c=>({...c,reason:l}))}})}function Jp(n){let e=n.assets.filter(o=>o.side!=="blue"||Ut(o)),t=(n.satellites||[]).filter(ei),i=e.filter(Ut),s=new Set([...i,...t].map(o=>o.id)),r=(n.collections||[]).filter(o=>s.has(o.asset)),a={...n,assets:e,satellites:t,collections:r};return n.events&&(a.events=D1(n.events,i)),a}var Iu=0,Kf=1,Pu=2;var yr=1,va=2,ya=3,os=0,un=1,Nt=2,Gi=0,dr=1,Wi=2,Qf=3,eh=4,bc=5,ks=100,ku=101,Lu=102,Du=103,Nu=104,Fu=200,Uu=201,Ou=202,zu=203,Wl=204,ql=205,Bu=206,Hu=207,Vu=208,Gu=209,Wu=210,qu=211,Xu=212,_c=213,Mc=214,Sc=0,Ec=1,Tc=2,fr=3,Ac=4,Rc=5,Cc=6,Ic=7,th=0,$u=1,Yu=2,Ci=0,nh=1,ih=2,sh=3,Ii=4,rh=5,ah=6,oh=7;var lh=300,Os=301,wr=302,Pc=303,kc=304,Ho=306,ls=1e3,ni=1001,Xl=1002,cn=1003,ju=1004;var Vo=1005;var jt=1006,Lc=1007;var oi=1008;var On=1009,ch=1010,dh=1011,wa=1012,Dc=1013,Pi=1014,li=1015,qi=1016,Nc=1017,Fc=1018,ba=1020,fh=35902,hh=35899,ph=1021,uh=1022,ci=1023,Hi=1026,zs=1027,Bs=1028,Uc=1029,br=1030,Oc=1031;var zc=1033,Go=33776,Wo=33777,qo=33778,Xo=33779,Bc=35840,Hc=35841,Vc=35842,Gc=35843,Wc=36196,qc=37492,Xc=37496,$c=37488,Yc=37489,jc=37490,Zc=37491,Jc=37808,Kc=37809,Qc=37810,ed=37811,td=37812,nd=37813,id=37814,sd=37815,rd=37816,ad=37817,od=37818,ld=37819,cd=37820,dd=37821,fd=36492,hd=36494,pd=36495,ud=36283,md=36284,gd=36285,xd=36286;var lo=2300,$l=2301,Vl=2302,zf=2400,Bf=2401,Hf=2402;var Zu=3200;var mh=0,Ju=1,ds="",_n="srgb",hr="srgb-linear",co="linear",Dt="srgb";var cr=7680;var Vf=519,Ku=512,Qu=513,em=514,vd=515,tm=516,nm=517,yd=518,im=519,Gf=35044,$o=35048;var gh="300 es",_i=2e3,fo=2001;function xh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function N1(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function ra(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function sm(){let n=ra("canvas");return n.style.display="block",n}var Kp={},aa=null;function vh(...n){let e="THREE."+n.shift();aa?aa("log",e,...n):console.log(e,...n)}function it(...n){let e="THREE."+n.shift();aa?aa("warn",e,...n):console.warn(e,...n)}function ot(...n){let e="THREE."+n.shift();aa?aa("error",e,...n):console.error(e,...n)}function oa(...n){let e=n.join(" ");e in Kp||(Kp[e]=!0,it(...n))}function rm(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var cs=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},wn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Qp=1234567,so=Math.PI/180,la=180/Math.PI;function _r(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(wn[n&255]+wn[n>>8&255]+wn[n>>16&255]+wn[n>>24&255]+"-"+wn[e&255]+wn[e>>8&255]+"-"+wn[e>>16&15|64]+wn[e>>24&255]+"-"+wn[t&63|128]+wn[t>>8&255]+"-"+wn[t>>16&255]+wn[t>>24&255]+wn[i&255]+wn[i>>8&255]+wn[i>>16&255]+wn[i>>24&255]).toLowerCase()}function xt(n,e,t){return Math.max(e,Math.min(t,n))}function yh(n,e){return(n%e+e)%e}function F1(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function U1(n,e,t){return n!==e?(t-n)/(e-n):0}function ro(n,e,t){return(1-t)*n+t*e}function O1(n,e,t,i){return ro(n,e,1-Math.exp(-t*i))}function z1(n,e=1){return e-Math.abs(yh(n,e*2)-e)}function B1(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function H1(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function V1(n,e){return n+Math.floor(Math.random()*(e-n+1))}function G1(n,e){return n+Math.random()*(e-n)}function W1(n){return n*(.5-Math.random())}function q1(n){n!==void 0&&(Qp=n);let e=Qp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function X1(n){return n*so}function $1(n){return n*la}function Y1(n){return(n&n-1)===0&&n!==0}function j1(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Z1(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function J1(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),f=a((e+i)/2),d=r((e-i)/2),h=a((e-i)/2),p=r((i-e)/2),g=a((i-e)/2);switch(s){case"XYX":n.set(o*f,l*d,l*h,o*c);break;case"YZY":n.set(l*h,o*f,l*d,o*c);break;case"ZXZ":n.set(l*d,l*h,o*f,o*c);break;case"XZX":n.set(o*f,l*g,l*p,o*c);break;case"YXY":n.set(l*p,o*f,l*g,o*c);break;case"ZYZ":n.set(l*g,l*p,o*f,o*c);break;default:it("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ia(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Nn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var zt={DEG2RAD:so,RAD2DEG:la,generateUUID:_r,clamp:xt,euclideanModulo:yh,mapLinear:F1,inverseLerp:U1,lerp:ro,damp:O1,pingpong:z1,smoothstep:B1,smootherstep:H1,randInt:V1,randFloat:G1,randFloatSpread:W1,seededRandom:q1,degToRad:X1,radToDeg:$1,isPowerOfTwo:Y1,ceilPowerOfTwo:j1,floorPowerOfTwo:Z1,setQuaternionFromProperEuler:J1,normalize:Nn,denormalize:ia},Ce=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(xt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(xt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Mn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],f=i[s+2],d=i[s+3],h=r[a+0],p=r[a+1],g=r[a+2],x=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=f,e[t+3]=d;return}if(o>=1){e[t+0]=h,e[t+1]=p,e[t+2]=g,e[t+3]=x;return}if(d!==x||l!==h||c!==p||f!==g){let m=l*h+c*p+f*g+d*x;m<0&&(h=-h,p=-p,g=-g,x=-x,m=-m);let u=1-o;if(m<.9995){let v=Math.acos(m),y=Math.sin(v);u=Math.sin(u*v)/y,o=Math.sin(o*v)/y,l=l*u+h*o,c=c*u+p*o,f=f*u+g*o,d=d*u+x*o}else{l=l*u+h*o,c=c*u+p*o,f=f*u+g*o,d=d*u+x*o;let v=1/Math.sqrt(l*l+c*c+f*f+d*d);l*=v,c*=v,f*=v,d*=v}}e[t]=l,e[t+1]=c,e[t+2]=f,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],f=i[s+3],d=r[a],h=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+f*d+l*p-c*h,e[t+1]=l*g+f*h+c*d-o*p,e[t+2]=c*g+f*p+o*h-l*d,e[t+3]=f*g-o*d-l*h-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),f=o(s/2),d=o(r/2),h=l(i/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=h*f*d+c*p*g,this._y=c*p*d-h*f*g,this._z=c*f*g+h*p*d,this._w=c*f*d-h*p*g;break;case"YXZ":this._x=h*f*d+c*p*g,this._y=c*p*d-h*f*g,this._z=c*f*g-h*p*d,this._w=c*f*d+h*p*g;break;case"ZXY":this._x=h*f*d-c*p*g,this._y=c*p*d+h*f*g,this._z=c*f*g+h*p*d,this._w=c*f*d-h*p*g;break;case"ZYX":this._x=h*f*d-c*p*g,this._y=c*p*d+h*f*g,this._z=c*f*g-h*p*d,this._w=c*f*d+h*p*g;break;case"YZX":this._x=h*f*d+c*p*g,this._y=c*p*d+h*f*g,this._z=c*f*g-h*p*d,this._w=c*f*d-h*p*g;break;case"XZY":this._x=h*f*d-c*p*g,this._y=c*p*d-h*f*g,this._z=c*f*g+h*p*d,this._w=c*f*d+h*p*g;break;default:it("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],f=t[6],d=t[10],h=i+o+d;if(h>0){let p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(f-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(f-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+f)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+f)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,f=t._w;return this._x=i*f+a*o+s*c-r*l,this._y=s*f+a*l+r*o-i*c,this._z=r*f+a*c+i*l-s*o,this._w=a*f-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),f=Math.sin(c);l=Math.sin(l*c)/f,t=Math.sin(t*c)/f,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(eu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(eu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),f=2*(o*t-r*s),d=2*(r*i-a*t);return this.x=t+l*c+a*d-o*f,this.y=i+l*f+o*c-r*d,this.z=s+l*d+r*f-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this.z=xt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this.z=xt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(xt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return pf.copy(this).projectOnVector(e),this.sub(pf)}reflect(e){return this.sub(pf.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(xt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},pf=new H,eu=new Mn,pt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let f=this.elements;return f[0]=e,f[1]=s,f[2]=o,f[3]=t,f[4]=r,f[5]=l,f[6]=i,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],f=i[4],d=i[7],h=i[2],p=i[5],g=i[8],x=s[0],m=s[3],u=s[6],v=s[1],y=s[4],w=s[7],_=s[2],S=s[5],A=s[8];return r[0]=a*x+o*v+l*_,r[3]=a*m+o*y+l*S,r[6]=a*u+o*w+l*A,r[1]=c*x+f*v+d*_,r[4]=c*m+f*y+d*S,r[7]=c*u+f*w+d*A,r[2]=h*x+p*v+g*_,r[5]=h*m+p*y+g*S,r[8]=h*u+p*w+g*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8];return t*a*f-t*o*c-i*r*f+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],d=f*a-o*c,h=o*l-f*r,p=c*r-a*l,g=t*d+i*h+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=d*x,e[1]=(s*c-f*i)*x,e[2]=(o*i-s*a)*x,e[3]=h*x,e[4]=(f*t-s*l)*x,e[5]=(s*r-o*t)*x,e[6]=p*x,e[7]=(i*l-c*t)*x,e[8]=(a*t-i*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(uf.makeScale(e,t)),this}rotate(e){return this.premultiply(uf.makeRotation(-e)),this}translate(e,t){return this.premultiply(uf.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},uf=new pt,tu=new pt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),nu=new pt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function K1(){let n={enabled:!0,workingColorSpace:hr,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Dt&&(s.r=as(s.r),s.g=as(s.g),s.b=as(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Dt&&(s.r=sa(s.r),s.g=sa(s.g),s.b=sa(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ds?co:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return oa("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return oa("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[hr]:{primaries:e,whitePoint:i,transfer:co,toXYZ:tu,fromXYZ:nu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_n},outputColorSpaceConfig:{drawingBufferColorSpace:_n}},[_n]:{primaries:e,whitePoint:i,transfer:Dt,toXYZ:tu,fromXYZ:nu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_n}}}),n}var Tt=K1();function as(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function sa(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Gr,Yl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Gr===void 0&&(Gr=ra("canvas")),Gr.width=e.width,Gr.height=e.height;let s=Gr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Gr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ra("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=as(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(as(t[i]/255)*255):t[i]=as(t[i]);return{data:t,width:e.width,height:e.height}}else return it("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Q1=0,ca=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Q1++}),this.uuid=_r(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(mf(s[a].image)):r.push(mf(s[a]))}else r=mf(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function mf(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Yl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(it("Texture: Unable to serialize Texture."),{})}var ex=0,gf=new H,Sn=class n extends cs{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ni,s=ni,r=jt,a=oi,o=ci,l=On,c=n.DEFAULT_ANISOTROPY,f=ds){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ex++}),this.uuid=_r(),this.name="",this.source=new ca(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ce(0,0),this.repeat=new Ce(1,1),this.center=new Ce(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new pt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(gf).x}get height(){return this.source.getSize(gf).y}get depth(){return this.source.getSize(gf).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){it(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){it(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==lh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ls:e.x=e.x-Math.floor(e.x);break;case ni:e.x=e.x<0?0:1;break;case Xl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ls:e.y=e.y-Math.floor(e.y);break;case ni:e.y=e.y<0?0:1;break;case Xl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Sn.DEFAULT_IMAGE=null;Sn.DEFAULT_MAPPING=lh;Sn.DEFAULT_ANISOTROPY=1;var Ht=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],f=l[4],d=l[8],h=l[1],p=l[5],g=l[9],x=l[2],m=l[6],u=l[10];if(Math.abs(f-h)<.01&&Math.abs(d-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(f+h)<.1&&Math.abs(d+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,w=(p+1)/2,_=(u+1)/2,S=(f+h)/4,A=(d+x)/4,P=(g+m)/4;return y>w&&y>_?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=S/i,r=A/i):w>_?w<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),i=S/s,r=P/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=A/r,s=P/r),this.set(i,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(d-x)*(d-x)+(h-f)*(h-f));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(d-x)/v,this.z=(h-f)/v,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this.z=xt(this.z,e.z,t.z),this.w=xt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this.z=xt(this.z,e,t),this.w=xt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(xt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},jl=class extends cs{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:jt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new Ht(0,0,e,t),this.scissorTest=!1,this.viewport=new Ht(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Sn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:jt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ca(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vn=class extends jl{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},ho=class extends Sn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Zl=class extends Sn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=ni,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var En=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(yi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(yi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=yi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,yi):yi.fromBufferAttribute(r,a),yi.applyMatrix4(e.matrixWorld),this.expandByPoint(yi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),gl.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),gl.copy(i.boundingBox)),gl.applyMatrix4(e.matrixWorld),this.union(gl)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,yi),yi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Za),xl.subVectors(this.max,Za),Wr.subVectors(e.a,Za),qr.subVectors(e.b,Za),Xr.subVectors(e.c,Za),Es.subVectors(qr,Wr),Ts.subVectors(Xr,qr),rr.subVectors(Wr,Xr);let t=[0,-Es.z,Es.y,0,-Ts.z,Ts.y,0,-rr.z,rr.y,Es.z,0,-Es.x,Ts.z,0,-Ts.x,rr.z,0,-rr.x,-Es.y,Es.x,0,-Ts.y,Ts.x,0,-rr.y,rr.x,0];return!xf(t,Wr,qr,Xr,xl)||(t=[1,0,0,0,1,0,0,0,1],!xf(t,Wr,qr,Xr,xl))?!1:(vl.crossVectors(Es,Ts),t=[vl.x,vl.y,vl.z],xf(t,Wr,qr,Xr,xl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,yi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(yi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ts[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ts[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ts[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ts[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ts[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ts[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ts[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ts[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ts),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ts=[new H,new H,new H,new H,new H,new H,new H,new H],yi=new H,gl=new En,Wr=new H,qr=new H,Xr=new H,Es=new H,Ts=new H,rr=new H,Za=new H,xl=new H,vl=new H,ar=new H;function xf(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){ar.fromArray(n,r);let o=s.x*Math.abs(ar.x)+s.y*Math.abs(ar.y)+s.z*Math.abs(ar.z),l=e.dot(ar),c=t.dot(ar),f=i.dot(ar);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}var tx=new En,Ja=new H,vf=new H,si=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):tx.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ja.subVectors(e,this.center);let t=Ja.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Ja,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(vf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ja.copy(e.center).add(vf)),this.expandByPoint(Ja.copy(e.center).sub(vf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ns=new H,yf=new H,yl=new H,As=new H,wf=new H,wl=new H,bf=new H,da=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ns)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ns.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ns.copy(this.origin).addScaledVector(this.direction,t),ns.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){yf.copy(e).add(t).multiplyScalar(.5),yl.copy(t).sub(e).normalize(),As.copy(this.origin).sub(yf);let r=e.distanceTo(t)*.5,a=-this.direction.dot(yl),o=As.dot(this.direction),l=-As.dot(yl),c=As.lengthSq(),f=Math.abs(1-a*a),d,h,p,g;if(f>0)if(d=a*l-o,h=a*o-l,g=r*f,d>=0)if(h>=-g)if(h<=g){let x=1/f;d*=x,h*=x,p=d*(d+a*h+2*o)+h*(a*d+h+2*l)+c}else h=r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*l)+c;else h<=-g?(d=Math.max(0,-(-a*r+o)),h=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+h*(h+2*l)+c):h<=g?(d=0,h=Math.min(Math.max(-r,-l),r),p=h*(h+2*l)+c):(d=Math.max(0,-(a*r+o)),h=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+h*(h+2*l)+c);else h=a>0?-r:r,d=Math.max(0,-(a*h+o)),p=-d*d+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(yf).addScaledVector(yl,h),p}intersectSphere(e,t){ns.subVectors(e.center,this.origin);let i=ns.dot(this.direction),s=ns.dot(ns)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,f=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(i=(e.min.x-h.x)*c,s=(e.max.x-h.x)*c):(i=(e.max.x-h.x)*c,s=(e.min.x-h.x)*c),f>=0?(r=(e.min.y-h.y)*f,a=(e.max.y-h.y)*f):(r=(e.max.y-h.y)*f,a=(e.min.y-h.y)*f),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(o=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ns)!==null}intersectTriangle(e,t,i,s,r){wf.subVectors(t,e),wl.subVectors(i,e),bf.crossVectors(wf,wl);let a=this.direction.dot(bf),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;As.subVectors(this.origin,e);let l=o*this.direction.dot(wl.crossVectors(As,wl));if(l<0)return null;let c=o*this.direction.dot(wf.cross(As));if(c<0||l+c>a)return null;let f=-o*As.dot(bf);return f<0?null:this.at(f/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yt=class n{constructor(e,t,i,s,r,a,o,l,c,f,d,h,p,g,x,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,f,d,h,p,g,x,m)}set(e,t,i,s,r,a,o,l,c,f,d,h,p,g,x,m){let u=this.elements;return u[0]=e,u[4]=t,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=f,u[10]=d,u[14]=h,u[3]=p,u[7]=g,u[11]=x,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/$r.setFromMatrixColumn(e,0).length(),r=1/$r.setFromMatrixColumn(e,1).length(),a=1/$r.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let h=a*f,p=a*d,g=o*f,x=o*d;t[0]=l*f,t[4]=-l*d,t[8]=c,t[1]=p+g*c,t[5]=h-x*c,t[9]=-o*l,t[2]=x-h*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){let h=l*f,p=l*d,g=c*f,x=c*d;t[0]=h+x*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*d,t[5]=a*f,t[9]=-o,t[2]=p*o-g,t[6]=x+h*o,t[10]=a*l}else if(e.order==="ZXY"){let h=l*f,p=l*d,g=c*f,x=c*d;t[0]=h-x*o,t[4]=-a*d,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*f,t[9]=x-h*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let h=a*f,p=a*d,g=o*f,x=o*d;t[0]=l*f,t[4]=g*c-p,t[8]=h*c+x,t[1]=l*d,t[5]=x*c+h,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let h=a*l,p=a*c,g=o*l,x=o*c;t[0]=l*f,t[4]=x-h*d,t[8]=g*d+p,t[1]=d,t[5]=a*f,t[9]=-o*f,t[2]=-c*f,t[6]=p*d+g,t[10]=h-x*d}else if(e.order==="XZY"){let h=a*l,p=a*c,g=o*l,x=o*c;t[0]=l*f,t[4]=-d,t[8]=c*f,t[1]=h*d+x,t[5]=a*f,t[9]=p*d-g,t[2]=g*d-p,t[6]=o*f,t[10]=x*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(nx,e,ix)}lookAt(e,t,i){let s=this.elements;return Bn.subVectors(e,t),Bn.lengthSq()===0&&(Bn.z=1),Bn.normalize(),Rs.crossVectors(i,Bn),Rs.lengthSq()===0&&(Math.abs(i.z)===1?Bn.x+=1e-4:Bn.z+=1e-4,Bn.normalize(),Rs.crossVectors(i,Bn)),Rs.normalize(),bl.crossVectors(Bn,Rs),s[0]=Rs.x,s[4]=bl.x,s[8]=Bn.x,s[1]=Rs.y,s[5]=bl.y,s[9]=Bn.y,s[2]=Rs.z,s[6]=bl.z,s[10]=Bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],f=i[1],d=i[5],h=i[9],p=i[13],g=i[2],x=i[6],m=i[10],u=i[14],v=i[3],y=i[7],w=i[11],_=i[15],S=s[0],A=s[4],P=s[8],M=s[12],E=s[1],I=s[5],T=s[9],R=s[13],U=s[2],L=s[6],B=s[10],N=s[14],V=s[3],ae=s[7],re=s[11],ie=s[15];return r[0]=a*S+o*E+l*U+c*V,r[4]=a*A+o*I+l*L+c*ae,r[8]=a*P+o*T+l*B+c*re,r[12]=a*M+o*R+l*N+c*ie,r[1]=f*S+d*E+h*U+p*V,r[5]=f*A+d*I+h*L+p*ae,r[9]=f*P+d*T+h*B+p*re,r[13]=f*M+d*R+h*N+p*ie,r[2]=g*S+x*E+m*U+u*V,r[6]=g*A+x*I+m*L+u*ae,r[10]=g*P+x*T+m*B+u*re,r[14]=g*M+x*R+m*N+u*ie,r[3]=v*S+y*E+w*U+_*V,r[7]=v*A+y*I+w*L+_*ae,r[11]=v*P+y*T+w*B+_*re,r[15]=v*M+y*R+w*N+_*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],f=e[2],d=e[6],h=e[10],p=e[14],g=e[3],x=e[7],m=e[11],u=e[15],v=l*p-c*h,y=o*p-c*d,w=o*h-l*d,_=a*p-c*f,S=a*h-l*f,A=a*d-o*f;return t*(x*v-m*y+u*w)-i*(g*v-m*_+u*S)+s*(g*y-x*_+u*A)-r*(g*w-x*S+m*A)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],d=e[9],h=e[10],p=e[11],g=e[12],x=e[13],m=e[14],u=e[15],v=d*m*c-x*h*c+x*l*p-o*m*p-d*l*u+o*h*u,y=g*h*c-f*m*c-g*l*p+a*m*p+f*l*u-a*h*u,w=f*x*c-g*d*c+g*o*p-a*x*p-f*o*u+a*d*u,_=g*d*l-f*x*l-g*o*h+a*x*h+f*o*m-a*d*m,S=t*v+i*y+s*w+r*_;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/S;return e[0]=v*A,e[1]=(x*h*r-d*m*r-x*s*p+i*m*p+d*s*u-i*h*u)*A,e[2]=(o*m*r-x*l*r+x*s*c-i*m*c-o*s*u+i*l*u)*A,e[3]=(d*l*r-o*h*r-d*s*c+i*h*c+o*s*p-i*l*p)*A,e[4]=y*A,e[5]=(f*m*r-g*h*r+g*s*p-t*m*p-f*s*u+t*h*u)*A,e[6]=(g*l*r-a*m*r-g*s*c+t*m*c+a*s*u-t*l*u)*A,e[7]=(a*h*r-f*l*r+f*s*c-t*h*c-a*s*p+t*l*p)*A,e[8]=w*A,e[9]=(g*d*r-f*x*r-g*i*p+t*x*p+f*i*u-t*d*u)*A,e[10]=(a*x*r-g*o*r+g*i*c-t*x*c-a*i*u+t*o*u)*A,e[11]=(f*o*r-a*d*r-f*i*c+t*d*c+a*i*p-t*o*p)*A,e[12]=_*A,e[13]=(f*x*s-g*d*s+g*i*h-t*x*h-f*i*m+t*d*m)*A,e[14]=(g*o*s-a*x*s-g*i*l+t*x*l+a*i*m-t*o*m)*A,e[15]=(a*d*s-f*o*s+f*i*l-t*d*l-a*i*h+t*o*h)*A,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,f=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,f*o+i,f*l-s*a,0,c*l-s*o,f*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,f=a+a,d=o+o,h=r*c,p=r*f,g=r*d,x=a*f,m=a*d,u=o*d,v=l*c,y=l*f,w=l*d,_=i.x,S=i.y,A=i.z;return s[0]=(1-(x+u))*_,s[1]=(p+w)*_,s[2]=(g-y)*_,s[3]=0,s[4]=(p-w)*S,s[5]=(1-(h+u))*S,s[6]=(m+v)*S,s[7]=0,s[8]=(g+y)*A,s[9]=(m-v)*A,s[10]=(1-(h+x))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=$r.set(s[0],s[1],s[2]).length(),a=$r.set(s[4],s[5],s[6]).length(),o=$r.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),wi.copy(this);let c=1/r,f=1/a,d=1/o;return wi.elements[0]*=c,wi.elements[1]*=c,wi.elements[2]*=c,wi.elements[4]*=f,wi.elements[5]*=f,wi.elements[6]*=f,wi.elements[8]*=d,wi.elements[9]*=d,wi.elements[10]*=d,t.setFromRotationMatrix(wi),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=_i,l=!1){let c=this.elements,f=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),p=(i+s)/(i-s),g,x;if(l)g=r/(a-r),x=a*r/(a-r);else if(o===_i)g=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===fo)g=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=_i,l=!1){let c=this.elements,f=2/(t-e),d=2/(i-s),h=-(t+e)/(t-e),p=-(i+s)/(i-s),g,x;if(l)g=1/(a-r),x=a/(a-r);else if(o===_i)g=-2/(a-r),x=-(a+r)/(a-r);else if(o===fo)g=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=f,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},$r=new H,wi=new yt,nx=new H(0,0,0),ix=new H(1,1,1),Rs=new H,bl=new H,Bn=new H,iu=new yt,su=new Mn,Tn=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],f=s[9],d=s[2],h=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(xt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-xt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(xt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-xt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(xt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-xt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,p),this._y=0);break;default:it("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return iu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(iu,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return su.setFromEuler(this),this.setFromQuaternion(su,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Tn.DEFAULT_ORDER="XYZ";var po=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},sx=0,ru=new H,Yr=new Mn,is=new yt,_l=new H,Ka=new H,rx=new H,ax=new Mn,au=new H(1,0,0),ou=new H(0,1,0),lu=new H(0,0,1),cu={type:"added"},ox={type:"removed"},jr={type:"childadded",child:null},_f={type:"childremoved",child:null},Kt=class n extends cs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:sx++}),this.uuid=_r(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new H,t=new Tn,i=new Mn,s=new H(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new yt},normalMatrix:{value:new pt}}),this.matrix=new yt,this.matrixWorld=new yt,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new po,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Yr.setFromAxisAngle(e,t),this.quaternion.multiply(Yr),this}rotateOnWorldAxis(e,t){return Yr.setFromAxisAngle(e,t),this.quaternion.premultiply(Yr),this}rotateX(e){return this.rotateOnAxis(au,e)}rotateY(e){return this.rotateOnAxis(ou,e)}rotateZ(e){return this.rotateOnAxis(lu,e)}translateOnAxis(e,t){return ru.copy(e).applyQuaternion(this.quaternion),this.position.add(ru.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(au,e)}translateY(e){return this.translateOnAxis(ou,e)}translateZ(e){return this.translateOnAxis(lu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(is.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?_l.copy(e):_l.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ka.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?is.lookAt(Ka,_l,this.up):is.lookAt(_l,Ka,this.up),this.quaternion.setFromRotationMatrix(is),s&&(is.extractRotation(s.matrixWorld),Yr.setFromRotationMatrix(is),this.quaternion.premultiply(Yr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(cu),jr.child=e,this.dispatchEvent(jr),jr.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ox),_f.child=e,this.dispatchEvent(_f),_f.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),is.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),is.multiply(e.parent.matrixWorld)),e.applyMatrix4(is),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(cu),jr.child=e,this.dispatchEvent(jr),jr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ka,e,rx),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ka,ax,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),f=a(e.images),d=a(e.shapes),h=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),f.length>0&&(i.images=f),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=s,i;function a(o){let l=[];for(let c in o){let f=o[c];delete f.metadata,l.push(f)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Kt.DEFAULT_UP=new H(0,1,0);Kt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var bi=new H,ss=new H,Mf=new H,rs=new H,Zr=new H,Jr=new H,du=new H,Sf=new H,Ef=new H,Tf=new H,Af=new Ht,Rf=new Ht,Cf=new Ht,Ps=class n{constructor(e=new H,t=new H,i=new H){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),bi.subVectors(e,t),s.cross(bi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){bi.subVectors(s,t),ss.subVectors(i,t),Mf.subVectors(e,t);let a=bi.dot(bi),o=bi.dot(ss),l=bi.dot(Mf),c=ss.dot(ss),f=ss.dot(Mf),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let h=1/d,p=(c*l-o*f)*h,g=(a*f-o*l)*h;return r.set(1-p-g,g,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,rs)===null?!1:rs.x>=0&&rs.y>=0&&rs.x+rs.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,rs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,rs.x),l.addScaledVector(a,rs.y),l.addScaledVector(o,rs.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return Af.setScalar(0),Rf.setScalar(0),Cf.setScalar(0),Af.fromBufferAttribute(e,t),Rf.fromBufferAttribute(e,i),Cf.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Af,r.x),a.addScaledVector(Rf,r.y),a.addScaledVector(Cf,r.z),a}static isFrontFacing(e,t,i,s){return bi.subVectors(i,t),ss.subVectors(e,t),bi.cross(ss).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return bi.subVectors(this.c,this.b),ss.subVectors(this.a,this.b),bi.cross(ss).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;Zr.subVectors(s,i),Jr.subVectors(r,i),Sf.subVectors(e,i);let l=Zr.dot(Sf),c=Jr.dot(Sf);if(l<=0&&c<=0)return t.copy(i);Ef.subVectors(e,s);let f=Zr.dot(Ef),d=Jr.dot(Ef);if(f>=0&&d<=f)return t.copy(s);let h=l*d-f*c;if(h<=0&&l>=0&&f<=0)return a=l/(l-f),t.copy(i).addScaledVector(Zr,a);Tf.subVectors(e,r);let p=Zr.dot(Tf),g=Jr.dot(Tf);if(g>=0&&p<=g)return t.copy(r);let x=p*c-l*g;if(x<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(i).addScaledVector(Jr,o);let m=f*g-p*d;if(m<=0&&d-f>=0&&p-g>=0)return du.subVectors(r,s),o=(d-f)/(d-f+(p-g)),t.copy(s).addScaledVector(du,o);let u=1/(m+x+h);return a=x*u,o=h*u,t.copy(i).addScaledVector(Zr,a).addScaledVector(Jr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},am={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Cs={h:0,s:0,l:0},Ml={h:0,s:0,l:0};function If(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ze=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_n){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Tt.workingColorSpace){if(e=yh(e,1),t=xt(t,0,1),i=xt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=If(a,r,e+1/3),this.g=If(a,r,e),this.b=If(a,r,e-1/3)}return Tt.colorSpaceToWorking(this,s),this}setStyle(e,t=_n){function i(r){r!==void 0&&parseFloat(r)<1&&it("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:it("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);it("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_n){let i=am[e.toLowerCase()];return i!==void 0?this.setHex(i,t):it("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=as(e.r),this.g=as(e.g),this.b=as(e.b),this}copyLinearToSRGB(e){return this.r=sa(e.r),this.g=sa(e.g),this.b=sa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_n){return Tt.workingToColorSpace(bn.copy(this),e),Math.round(xt(bn.r*255,0,255))*65536+Math.round(xt(bn.g*255,0,255))*256+Math.round(xt(bn.b*255,0,255))}getHexString(e=_n){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Tt.workingColorSpace){Tt.workingToColorSpace(bn.copy(this),t);let i=bn.r,s=bn.g,r=bn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,f=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=f<=.5?d/(a+o):d/(2-a-o),a){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=f,e}getRGB(e,t=Tt.workingColorSpace){return Tt.workingToColorSpace(bn.copy(this),t),e.r=bn.r,e.g=bn.g,e.b=bn.b,e}getStyle(e=_n){Tt.workingToColorSpace(bn.copy(this),e);let t=bn.r,i=bn.g,s=bn.b;return e!==_n?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Cs),this.setHSL(Cs.h+e,Cs.s+t,Cs.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Cs),e.getHSL(Ml);let i=ro(Cs.h,Ml.h,t),s=ro(Cs.s,Ml.s,t),r=ro(Cs.l,Ml.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},bn=new Ze;Ze.NAMES=am;var lx=0,Mi=class extends cs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lx++}),this.uuid=_r(),this.name="",this.type="Material",this.blending=dr,this.side=os,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Wl,this.blendDst=ql,this.blendEquation=ks,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ze(0,0,0),this.blendAlpha=0,this.depthFunc=fr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Vf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cr,this.stencilZFail=cr,this.stencilZPass=cr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){it(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){it(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==dr&&(i.blending=this.blending),this.side!==os&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Wl&&(i.blendSrc=this.blendSrc),this.blendDst!==ql&&(i.blendDst=this.blendDst),this.blendEquation!==ks&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==fr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Vf&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==cr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==cr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==cr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},An=class extends Mi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ze(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.combine=th,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Jt=new H,Sl=new Ce,cx=0,pn=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:cx++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Gf,this.updateRanges=[],this.gpuType=li,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Sl.fromBufferAttribute(this,t),Sl.applyMatrix3(e),this.setXY(t,Sl.x,Sl.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix3(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=ia(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Nn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ia(t,this.array)),t}setX(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ia(t,this.array)),t}setY(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ia(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ia(t,this.array)),t}setW(e,t){return this.normalized&&(t=Nn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Nn(t,this.array),i=Nn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Nn(t,this.array),i=Nn(i,this.array),s=Nn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Nn(t,this.array),i=Nn(i,this.array),s=Nn(s,this.array),r=Nn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Gf&&(e.usage=this.usage),e}};var uo=class extends pn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var mo=class extends pn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var He=class extends pn{constructor(e,t,i){super(new Float32Array(e),t,i)}},dx=0,ti=new yt,Pf=new Kt,Kr=new H,Hn=new En,Qa=new En,ln=new H,st=class n extends cs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dx++}),this.uuid=_r(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(xh(e)?mo:uo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new pt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ti.makeRotationFromQuaternion(e),this.applyMatrix4(ti),this}rotateX(e){return ti.makeRotationX(e),this.applyMatrix4(ti),this}rotateY(e){return ti.makeRotationY(e),this.applyMatrix4(ti),this}rotateZ(e){return ti.makeRotationZ(e),this.applyMatrix4(ti),this}translate(e,t,i){return ti.makeTranslation(e,t,i),this.applyMatrix4(ti),this}scale(e,t,i){return ti.makeScale(e,t,i),this.applyMatrix4(ti),this}lookAt(e){return Pf.lookAt(e),Pf.updateMatrix(),this.applyMatrix4(Pf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Kr).negate(),this.translate(Kr.x,Kr.y,Kr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new He(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&it("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new En);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Hn.setFromBufferAttribute(r),this.morphTargetsRelative?(ln.addVectors(this.boundingBox.min,Hn.min),this.boundingBox.expandByPoint(ln),ln.addVectors(this.boundingBox.max,Hn.max),this.boundingBox.expandByPoint(ln)):(this.boundingBox.expandByPoint(Hn.min),this.boundingBox.expandByPoint(Hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new si);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(e){let i=this.boundingSphere.center;if(Hn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Qa.setFromBufferAttribute(o),this.morphTargetsRelative?(ln.addVectors(Hn.min,Qa.min),Hn.expandByPoint(ln),ln.addVectors(Hn.max,Qa.max),Hn.expandByPoint(ln)):(Hn.expandByPoint(Qa.min),Hn.expandByPoint(Qa.max))}Hn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)ln.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(ln));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)ln.fromBufferAttribute(o,c),l&&(Kr.fromBufferAttribute(e,c),ln.add(Kr)),s=Math.max(s,i.distanceToSquared(ln))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new pn(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<i.count;P++)o[P]=new H,l[P]=new H;let c=new H,f=new H,d=new H,h=new Ce,p=new Ce,g=new Ce,x=new H,m=new H;function u(P,M,E){c.fromBufferAttribute(i,P),f.fromBufferAttribute(i,M),d.fromBufferAttribute(i,E),h.fromBufferAttribute(r,P),p.fromBufferAttribute(r,M),g.fromBufferAttribute(r,E),f.sub(c),d.sub(c),p.sub(h),g.sub(h);let I=1/(p.x*g.y-g.x*p.y);isFinite(I)&&(x.copy(f).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(I),m.copy(d).multiplyScalar(p.x).addScaledVector(f,-g.x).multiplyScalar(I),o[P].add(x),o[M].add(x),o[E].add(x),l[P].add(m),l[M].add(m),l[E].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let P=0,M=v.length;P<M;++P){let E=v[P],I=E.start,T=E.count;for(let R=I,U=I+T;R<U;R+=3)u(e.getX(R+0),e.getX(R+1),e.getX(R+2))}let y=new H,w=new H,_=new H,S=new H;function A(P){_.fromBufferAttribute(s,P),S.copy(_);let M=o[P];y.copy(M),y.sub(_.multiplyScalar(_.dot(M))).normalize(),w.crossVectors(S,M);let I=w.dot(l[P])<0?-1:1;a.setXYZW(P,y.x,y.y,y.z,I)}for(let P=0,M=v.length;P<M;++P){let E=v[P],I=E.start,T=E.count;for(let R=I,U=I+T;R<U;R+=3)A(e.getX(R+0)),A(e.getX(R+1)),A(e.getX(R+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new pn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);let s=new H,r=new H,a=new H,o=new H,l=new H,c=new H,f=new H,d=new H;if(e)for(let h=0,p=e.count;h<p;h+=3){let g=e.getX(h+0),x=e.getX(h+1),m=e.getX(h+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,m),f.subVectors(a,r),d.subVectors(s,r),f.cross(d),o.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),o.add(f),l.add(f),c.add(f),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,p=t.count;h<p;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),a.fromBufferAttribute(t,h+2),f.subVectors(a,r),d.subVectors(s,r),f.cross(d),i.setXYZ(h+0,f.x,f.y,f.z),i.setXYZ(h+1,f.x,f.y,f.z),i.setXYZ(h+2,f.x,f.y,f.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)ln.fromBufferAttribute(e,t),ln.normalize(),e.setXYZ(t,ln.x,ln.y,ln.z)}toNonIndexed(){function e(o,l){let c=o.array,f=o.itemSize,d=o.normalized,h=new c.constructor(l.length*f),p=0,g=0;for(let x=0,m=l.length;x<m;x++){o.isInterleavedBufferAttribute?p=l[x]*o.data.stride+o.offset:p=l[x]*f;for(let u=0;u<f;u++)h[g++]=c[p++]}return new pn(h,f,d)}if(this.index===null)return it("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let f=0,d=c.length;f<d;f++){let h=c[f],p=e(h,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],f=[];for(let d=0,h=c.length;d<h;d++){let p=c[d];f.push(p.toJSON(e.data))}f.length>0&&(s[l]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let f=s[c];this.setAttribute(c,f.clone(t))}let r=e.morphAttributes;for(let c in r){let f=[],d=r[c];for(let h=0,p=d.length;h<p;h++)f.push(d[h].clone(t));this.morphAttributes[c]=f}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,f=a.length;c<f;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},fu=new yt,or=new da,El=new si,hu=new H,Tl=new H,Al=new H,Rl=new H,kf=new H,Cl=new H,pu=new H,Il=new H,ct=class extends Kt{constructor(e=new st,t=new An){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Cl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let f=o[l],d=r[l];f!==0&&(kf.fromBufferAttribute(d,e),a?Cl.addScaledVector(kf,f):Cl.addScaledVector(kf.sub(t),f))}t.add(Cl)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),El.copy(i.boundingSphere),El.applyMatrix4(r),or.copy(e.ray).recast(e.near),!(El.containsPoint(or.origin)===!1&&(or.intersectSphere(El,hu)===null||or.origin.distanceToSquared(hu)>(e.far-e.near)**2))&&(fu.copy(r).invert(),or.copy(e.ray).applyMatrix4(fu),!(i.boundingBox!==null&&or.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,or)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,d=r.attributes.normal,h=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,x=h.length;g<x;g++){let m=h[g],u=a[m.materialIndex],v=Math.max(m.start,p.start),y=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let w=v,_=y;w<_;w+=3){let S=o.getX(w),A=o.getX(w+1),P=o.getX(w+2);s=Pl(this,u,e,i,c,f,d,S,A,P),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let m=g,u=x;m<u;m+=3){let v=o.getX(m),y=o.getX(m+1),w=o.getX(m+2);s=Pl(this,a,e,i,c,f,d,v,y,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,x=h.length;g<x;g++){let m=h[g],u=a[m.materialIndex],v=Math.max(m.start,p.start),y=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let w=v,_=y;w<_;w+=3){let S=w,A=w+1,P=w+2;s=Pl(this,u,e,i,c,f,d,S,A,P),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let m=g,u=x;m<u;m+=3){let v=m,y=m+1,w=m+2;s=Pl(this,a,e,i,c,f,d,v,y,w),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function fx(n,e,t,i,s,r,a,o){let l;if(e.side===un?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===os,o),l===null)return null;Il.copy(o),Il.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Il);return c<t.near||c>t.far?null:{distance:c,point:Il.clone(),object:n}}function Pl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,Tl),n.getVertexPosition(l,Al),n.getVertexPosition(c,Rl);let f=fx(n,e,t,i,Tl,Al,Rl,pu);if(f){let d=new H;Ps.getBarycoord(pu,Tl,Al,Rl,d),s&&(f.uv=Ps.getInterpolatedAttribute(s,o,l,c,d,new Ce)),r&&(f.uv1=Ps.getInterpolatedAttribute(r,o,l,c,d,new Ce)),a&&(f.normal=Ps.getInterpolatedAttribute(a,o,l,c,d,new H),f.normal.dot(i.direction)>0&&f.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new H,materialIndex:0};Ps.getNormal(Tl,Al,Rl,h.normal),f.face=h,f.barycoord=d}return f}var ri=class n extends st{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],f=[],d=[],h=0,p=0;g("z","y","x",-1,-1,i,t,e,a,r,0),g("z","y","x",1,-1,i,t,-e,a,r,1),g("x","z","y",1,1,e,i,t,s,a,2),g("x","z","y",1,-1,e,i,-t,s,a,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new He(c,3)),this.setAttribute("normal",new He(f,3)),this.setAttribute("uv",new He(d,2));function g(x,m,u,v,y,w,_,S,A,P,M){let E=w/A,I=_/P,T=w/2,R=_/2,U=S/2,L=A+1,B=P+1,N=0,V=0,ae=new H;for(let re=0;re<B;re++){let ie=re*I-R;for(let ee=0;ee<L;ee++){let ce=ee*E-T;ae[x]=ce*v,ae[m]=ie*y,ae[u]=U,c.push(ae.x,ae.y,ae.z),ae[x]=0,ae[m]=0,ae[u]=S>0?1:-1,f.push(ae.x,ae.y,ae.z),d.push(ee/A),d.push(1-re/P),N+=1}}for(let re=0;re<P;re++)for(let ie=0;ie<A;ie++){let ee=h+ie+L*re,ce=h+ie+L*(re+1),Pe=h+(ie+1)+L*(re+1),Ue=h+(ie+1)+L*re;l.push(ee,ce,Ue),l.push(ce,Pe,Ue),V+=6}o.addGroup(p,V,M),p+=V,h+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Mr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(it("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Cn(n){let e={};for(let t=0;t<n.length;t++){let i=Mr(n[t]);for(let s in i)e[s]=i[s]}return e}function hx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function wh(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Tt.workingColorSpace}var om={clone:Mr,merge:Cn},px=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ux=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ot=class extends Mi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=px,this.fragmentShader=ux,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Mr(e.uniforms),this.uniformsGroups=hx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},go=class extends Kt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new yt,this.projectionMatrix=new yt,this.projectionMatrixInverse=new yt,this.coordinateSystem=_i,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Is=new H,uu=new Ce,mu=new Ce,Xt=class extends go{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=la*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(so*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return la*2*Math.atan(Math.tan(so*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Is.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Is.x,Is.y).multiplyScalar(-e/Is.z),Is.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Is.x,Is.y).multiplyScalar(-e/Is.z)}getViewSize(e,t){return this.getViewBounds(e,uu,mu),t.subVectors(mu,uu)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(so*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Qr=-90,ea=1,Jl=class extends Kt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Xt(Qr,ea,e,t);s.layers=this.layers,this.add(s);let r=new Xt(Qr,ea,e,t);r.layers=this.layers,this.add(r);let a=new Xt(Qr,ea,e,t);a.layers=this.layers,this.add(a);let o=new Xt(Qr,ea,e,t);o.layers=this.layers,this.add(o);let l=new Xt(Qr,ea,e,t);l.layers=this.layers,this.add(l);let c=new Xt(Qr,ea,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===_i)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===fo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,f]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,s),e.render(t,f),e.setRenderTarget(d,h,p),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},xo=class extends Sn{constructor(e=[],t=Os,i,s,r,a,o,l,c,f){super(e,t,i,s,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vo=class extends Vn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new xo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ri(5,5,5),r=new Ot({name:"CubemapFromEquirect",uniforms:Mr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:un,blending:Gi});r.uniforms.tEquirect.value=t;let a=new ct(s,r),o=t.minFilter;return t.minFilter===oi&&(t.minFilter=jt),new Jl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},vt=class extends Kt{constructor(){super(),this.isGroup=!0,this.type="Group"}},mx={type:"move"},fa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,i),u=this._getHandJoint(c,x);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}let f=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=f.position.distanceTo(d.position),p=.02,g=.005;c.inputState.pinching&&h>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(mx)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new vt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var ai=class extends Kt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Tn,this.environmentIntensity=1,this.environmentRotation=new Tn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Vi=class extends Sn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=cn,f=cn,d,h){super(null,a,o,l,c,f,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var yo=class extends pn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ta=new yt,gu=new yt,kl=[],xu=new En,gx=new yt,eo=new ct,to=new si,wo=class extends ct{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new yo(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,gx)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new En),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ta),xu.copy(e.boundingBox).applyMatrix4(ta),this.boundingBox.union(xu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new si),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ta),to.copy(e.boundingSphere).applyMatrix4(ta),this.boundingSphere.union(to)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(eo.geometry=this.geometry,eo.material=this.material,eo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),to.copy(this.boundingSphere),to.applyMatrix4(i),e.ray.intersectsSphere(to)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ta),gu.multiplyMatrices(i,ta),eo.matrixWorld=gu,eo.raycast(e,kl);for(let a=0,o=kl.length;a<o;a++){let l=kl[a];l.instanceId=r,l.object=this,t.push(l)}kl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new yo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Vi(new Float32Array(s*this.count),s,this.count,Bs,li));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Lf=new H,xx=new H,vx=new pt,Bi=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=Lf.subVectors(i,t).cross(xx.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(Lf),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||vx.getNormalMatrix(e),s=this.coplanarPoint(Lf).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},lr=new si,yx=new Ce(.5,.5),Ll=new H,ha=class{constructor(e=new Bi,t=new Bi,i=new Bi,s=new Bi,r=new Bi,a=new Bi){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=_i,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],f=r[4],d=r[5],h=r[6],p=r[7],g=r[8],x=r[9],m=r[10],u=r[11],v=r[12],y=r[13],w=r[14],_=r[15];if(s[0].setComponents(c-a,p-f,u-g,_-v).normalize(),s[1].setComponents(c+a,p+f,u+g,_+v).normalize(),s[2].setComponents(c+o,p+d,u+x,_+y).normalize(),s[3].setComponents(c-o,p-d,u-x,_-y).normalize(),i)s[4].setComponents(l,h,m,w).normalize(),s[5].setComponents(c-l,p-h,u-m,_-w).normalize();else if(s[4].setComponents(c-l,p-h,u-m,_-w).normalize(),t===_i)s[5].setComponents(c+l,p+h,u+m,_+w).normalize();else if(t===fo)s[5].setComponents(l,h,m,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),lr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),lr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(lr)}intersectsSprite(e){lr.center.set(0,0,0);let t=yx.distanceTo(e.center);return lr.radius=.7071067811865476+t,lr.applyMatrix4(e.matrixWorld),this.intersectsSphere(lr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Ll.x=s.normal.x>0?e.max.x:e.min.x,Ll.y=s.normal.y>0?e.max.y:e.min.y,Ll.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ll)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Si=class extends Mi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ze(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Kl=new H,Ql=new H,vu=new yt,no=new da,Dl=new si,Df=new H,yu=new H,Ls=class extends Kt{constructor(e=new st,t=new Si){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Kl.fromBufferAttribute(t,s-1),Ql.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Kl.distanceTo(Ql);e.setAttribute("lineDistance",new He(i,1))}else it("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Dl.copy(i.boundingSphere),Dl.applyMatrix4(s),Dl.radius+=r,e.ray.intersectsSphere(Dl)===!1)return;vu.copy(s).invert(),no.copy(e.ray).applyMatrix4(vu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,f=i.index,h=i.attributes.position;if(f!==null){let p=Math.max(0,a.start),g=Math.min(f.count,a.start+a.count);for(let x=p,m=g-1;x<m;x+=c){let u=f.getX(x),v=f.getX(x+1),y=Nl(this,e,no,l,u,v,x);y&&t.push(y)}if(this.isLineLoop){let x=f.getX(g-1),m=f.getX(p),u=Nl(this,e,no,l,x,m,g-1);u&&t.push(u)}}else{let p=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let x=p,m=g-1;x<m;x+=c){let u=Nl(this,e,no,l,x,x+1,x);u&&t.push(u)}if(this.isLineLoop){let x=Nl(this,e,no,l,g-1,p,g-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Nl(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Kl.fromBufferAttribute(o,s),Ql.fromBufferAttribute(o,r),t.distanceSqToSegment(Kl,Ql,Df,yu)>i)return;Df.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(Df);if(!(c<e.near||c>e.far))return{distance:c,point:yu.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var wu=new H,bu=new H,bo=class extends Ls{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)wu.fromBufferAttribute(t,s),bu.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+wu.distanceTo(bu);e.setAttribute("lineDistance",new He(i,1))}else it("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var pa=class extends Mi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ze(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},_u=new yt,Wf=new da,Fl=new si,Ul=new H,pr=class extends Kt{constructor(e=new st,t=new pa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Fl.copy(i.boundingSphere),Fl.applyMatrix4(s),Fl.radius+=r,e.ray.intersectsSphere(Fl)===!1)return;_u.copy(s).invert(),Wf.copy(e.ray).applyMatrix4(_u);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,d=i.attributes.position;if(c!==null){let h=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let g=h,x=p;g<x;g++){let m=c.getX(g);Ul.fromBufferAttribute(d,m),Mu(Ul,m,l,s,e,t,this)}}else{let h=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let g=h,x=p;g<x;g++)Ul.fromBufferAttribute(d,g),Mu(Ul,g,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Mu(n,e,t,i,s,r,a){let o=Wf.distanceSqToPoint(n);if(o<t){let l=new H;Wf.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ur=class extends Sn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ds=class extends Sn{constructor(e,t,i=Pi,s,r,a,o=cn,l=cn,c,f=Hi,d=1){if(f!==Hi&&f!==zs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:d};super(h,s,r,a,o,l,f,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ca(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ec=class extends Ds{constructor(e,t=Pi,i=Os,s,r,a=cn,o=cn,l,c=Hi){let f={width:e,height:e,depth:1},d=[f,f,f,f,f,f];super(e,e,t,i,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},_o=class extends Sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Mo=class n extends st{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new H,f=new Ce;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,h=3;d<=t;d++,h+=3){let p=i+d/t*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),f.x=(a[h]/e+1)/2,f.y=(a[h+1]/e+1)/2,l.push(f.x,f.y)}for(let d=1;d<=t;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new He(a,3)),this.setAttribute("normal",new He(o,3)),this.setAttribute("uv",new He(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ei=class n extends st{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let f=[],d=[],h=[],p=[],g=0,x=[],m=i/2,u=0;v(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(f),this.setAttribute("position",new He(d,3)),this.setAttribute("normal",new He(h,3)),this.setAttribute("uv",new He(p,2));function v(){let w=new H,_=new H,S=0,A=(t-e)/i;for(let P=0;P<=r;P++){let M=[],E=P/r,I=E*(t-e)+e;for(let T=0;T<=s;T++){let R=T/s,U=R*l+o,L=Math.sin(U),B=Math.cos(U);_.x=I*L,_.y=-E*i+m,_.z=I*B,d.push(_.x,_.y,_.z),w.set(L,A,B).normalize(),h.push(w.x,w.y,w.z),p.push(R,1-E),M.push(g++)}x.push(M)}for(let P=0;P<s;P++)for(let M=0;M<r;M++){let E=x[M][P],I=x[M+1][P],T=x[M+1][P+1],R=x[M][P+1];(e>0||M!==0)&&(f.push(E,I,R),S+=3),(t>0||M!==r-1)&&(f.push(I,T,R),S+=3)}c.addGroup(u,S,0),u+=S}function y(w){let _=g,S=new Ce,A=new H,P=0,M=w===!0?e:t,E=w===!0?1:-1;for(let T=1;T<=s;T++)d.push(0,m*E,0),h.push(0,E,0),p.push(.5,.5),g++;let I=g;for(let T=0;T<=s;T++){let U=T/s*l+o,L=Math.cos(U),B=Math.sin(U);A.x=M*B,A.y=m*E,A.z=M*L,d.push(A.x,A.y,A.z),h.push(0,E,0),S.x=L*.5+.5,S.y=B*.5*E+.5,p.push(S.x,S.y),g++}for(let T=0;T<s;T++){let R=_+T,U=I+T;w===!0?f.push(U,U+1,R):f.push(U+1,U,R),P+=3}c.addGroup(u,P,w===!0?1:2),u+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},So=class n extends Ei{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Gn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){it("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let f=i[s],h=i[s+1]-f,p=(a-f)/h;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Ce:new H);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new H,s=[],r=[],a=[],o=new H,l=new yt;for(let p=0;p<=e;p++){let g=p/e;s[p]=this.getTangentAt(g,new H)}r[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,f=Math.abs(s[0].x),d=Math.abs(s[0].y),h=Math.abs(s[0].z);f<=c&&(c=f,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),h<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(xt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(xt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},ua=class extends Gn{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Ce){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let f=Math.cos(this.aRotation),d=Math.sin(this.aRotation),h=l-this.aX,p=c-this.aY;l=h*f-p*d+this.aX,c=h*d+p*f+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},tc=class extends ua{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function bh(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,f,d){let h=(a-r)/c-(o-r)/(c+f)+(o-a)/f,p=(o-a)/f-(l-a)/(f+d)+(l-o)/d;h*=f,p*=f,s(a,o,h,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var Ol=new H,Nf=new bh,Ff=new bh,Uf=new bh,nc=class extends Gn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new H){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,f;this.closed||o>0?c=s[(o-1)%r]:(Ol.subVectors(s[0],s[1]).add(s[0]),c=Ol);let d=s[o%r],h=s[(o+1)%r];if(this.closed||o+2<r?f=s[(o+2)%r]:(Ol.subVectors(s[r-1],s[r-2]).add(s[r-1]),f=Ol),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(d),p),x=Math.pow(d.distanceToSquared(h),p),m=Math.pow(h.distanceToSquared(f),p);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),Nf.initNonuniformCatmullRom(c.x,d.x,h.x,f.x,g,x,m),Ff.initNonuniformCatmullRom(c.y,d.y,h.y,f.y,g,x,m),Uf.initNonuniformCatmullRom(c.z,d.z,h.z,f.z,g,x,m)}else this.curveType==="catmullrom"&&(Nf.initCatmullRom(c.x,d.x,h.x,f.x,this.tension),Ff.initCatmullRom(c.y,d.y,h.y,f.y,this.tension),Uf.initCatmullRom(c.z,d.z,h.z,f.z,this.tension));return i.set(Nf.calc(l),Ff.calc(l),Uf.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new H().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Su(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function wx(n,e){let t=1-n;return t*t*e}function bx(n,e){return 2*(1-n)*n*e}function _x(n,e){return n*n*e}function ao(n,e,t,i){return wx(n,e)+bx(n,t)+_x(n,i)}function Mx(n,e){let t=1-n;return t*t*t*e}function Sx(n,e){let t=1-n;return 3*t*t*n*e}function Ex(n,e){return 3*(1-n)*n*n*e}function Tx(n,e){return n*n*n*e}function oo(n,e,t,i,s){return Mx(n,e)+Sx(n,t)+Ex(n,i)+Tx(n,s)}var Eo=class extends Gn{constructor(e=new Ce,t=new Ce,i=new Ce,s=new Ce){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Ce){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(oo(e,s.x,r.x,a.x,o.x),oo(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ic=class extends Gn{constructor(e=new H,t=new H,i=new H,s=new H){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new H){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(oo(e,s.x,r.x,a.x,o.x),oo(e,s.y,r.y,a.y,o.y),oo(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},To=class extends Gn{constructor(e=new Ce,t=new Ce){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ce){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ce){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},sc=class extends Gn{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new H){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ao=class extends Gn{constructor(e=new Ce,t=new Ce,i=new Ce){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Ce){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(ao(e,s.x,r.x,a.x),ao(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},rc=class extends Gn{constructor(e=new H,t=new H,i=new H){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new H){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(ao(e,s.x,r.x,a.x),ao(e,s.y,r.y,a.y),ao(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ro=class extends Gn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ce){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],f=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return i.set(Su(o,l.x,c.x,f.x,d.x),Su(o,l.y,c.y,f.y,d.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Ce().fromArray(s))}return this}},qf=Object.freeze({__proto__:null,ArcCurve:tc,CatmullRomCurve3:nc,CubicBezierCurve:Eo,CubicBezierCurve3:ic,EllipseCurve:ua,LineCurve:To,LineCurve3:sc,QuadraticBezierCurve:Ao,QuadraticBezierCurve3:rc,SplineCurve:Ro}),ac=class extends Gn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new qf[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let f=l[c];i&&i.equals(f)||(t.push(f),i=f)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new qf[s.type]().fromJSON(s))}return this}},mr=class extends ac{constructor(e){super(),this.type="Path",this.currentPoint=new Ce,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new To(this.currentPoint.clone(),new Ce(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new Ao(this.currentPoint.clone(),new Ce(e,t),new Ce(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new Eo(this.currentPoint.clone(),new Ce(e,t),new Ce(i,s),new Ce(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Ro(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,f=this.currentPoint.y;return this.absellipse(e+c,t+f,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new ua(e,t,i,s,r,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let f=c.getPoint(1);return this.currentPoint.copy(f),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ns=class extends mr{constructor(e){super(e),this.uuid=_r(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new mr().fromJSON(s))}return this}};function Ax(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=lm(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=kx(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let f=o,d=l;for(let h=t;h<s;h+=t){let p=n[h],g=n[h+1];p<o&&(o=p),g<l&&(l=g),p>f&&(f=p),g>d&&(d=g)}c=Math.max(f-o,d-l),c=c!==0?32767/c:0}return Co(r,a,t,o,l,c,0),a}function lm(n,e,t,i,s){let r;if(s===Gx(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=Eu(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=Eu(a/i|0,n[a],n[a+1],r);return r&&ma(r,r.next)&&(Po(r),r=r.next),r}function gr(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(ma(t,t.next)||$t(t.prev,t,t.next)===0)){if(Po(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Co(n,e,t,i,s,r,a){if(!n)return;!a&&r&&Ux(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?Cx(n,i,s,r):Rx(n)){e.push(l.i,n.i,c.i),Po(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=Ix(gr(n),e),Co(n,e,t,i,s,r,2)):a===2&&Px(n,e,t,i,s,r):Co(gr(n),e,t,i,s,r,1);break}}}function Rx(n){let e=n.prev,t=n,i=n.next;if($t(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,f=Math.min(s,r,a),d=Math.min(o,l,c),h=Math.max(s,r,a),p=Math.max(o,l,c),g=i.next;for(;g!==e;){if(g.x>=f&&g.x<=h&&g.y>=d&&g.y<=p&&io(s,o,r,l,a,c,g.x,g.y)&&$t(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Cx(n,e,t,i){let s=n.prev,r=n,a=n.next;if($t(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,f=s.y,d=r.y,h=a.y,p=Math.min(o,l,c),g=Math.min(f,d,h),x=Math.max(o,l,c),m=Math.max(f,d,h),u=Xf(p,g,e,t,i),v=Xf(x,m,e,t,i),y=n.prevZ,w=n.nextZ;for(;y&&y.z>=u&&w&&w.z<=v;){if(y.x>=p&&y.x<=x&&y.y>=g&&y.y<=m&&y!==s&&y!==a&&io(o,f,l,d,c,h,y.x,y.y)&&$t(y.prev,y,y.next)>=0||(y=y.prevZ,w.x>=p&&w.x<=x&&w.y>=g&&w.y<=m&&w!==s&&w!==a&&io(o,f,l,d,c,h,w.x,w.y)&&$t(w.prev,w,w.next)>=0))return!1;w=w.nextZ}for(;y&&y.z>=u;){if(y.x>=p&&y.x<=x&&y.y>=g&&y.y<=m&&y!==s&&y!==a&&io(o,f,l,d,c,h,y.x,y.y)&&$t(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;w&&w.z<=v;){if(w.x>=p&&w.x<=x&&w.y>=g&&w.y<=m&&w!==s&&w!==a&&io(o,f,l,d,c,h,w.x,w.y)&&$t(w.prev,w,w.next)>=0)return!1;w=w.nextZ}return!0}function Ix(n,e){let t=n;do{let i=t.prev,s=t.next.next;!ma(i,s)&&dm(i,t,t.next,s)&&Io(i,s)&&Io(s,i)&&(e.push(i.i,t.i,s.i),Po(t),Po(t.next),t=n=s),t=t.next}while(t!==n);return gr(t)}function Px(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Bx(a,o)){let l=fm(a,o);a=gr(a,a.next),l=gr(l,l.next),Co(a,e,t,i,s,r,0),Co(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function kx(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=lm(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(zx(c))}s.sort(Lx);for(let r=0;r<s.length;r++)t=Dx(s[r],t);return t}function Lx(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function Dx(n,e){let t=Nx(n,e);if(!t)return e;let i=fm(t,n);return gr(i,i.next),gr(t,t.next)}function Nx(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(ma(n,t))return t;do{if(ma(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let d=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=i&&d>r&&(r=d,a=t.x<t.next.x?t:t.next,d===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,f=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&cm(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let d=Math.abs(s-t.y)/(i-t.x);Io(t,n)&&(d<f||d===f&&(t.x>a.x||t.x===a.x&&Fx(a,t)))&&(a=t,f=d)}t=t.next}while(t!==o);return a}function Fx(n,e){return $t(n.prev,n,e.prev)<0&&$t(e.next,n,n.next)<0}function Ux(n,e,t,i){let s=n;do s.z===0&&(s.z=Xf(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Ox(s)}function Ox(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Xf(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function zx(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function cm(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function io(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&cm(n,e,t,i,s,r,a,o)}function Bx(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Hx(n,e)&&(Io(n,e)&&Io(e,n)&&Vx(n,e)&&($t(n.prev,n,e.prev)||$t(n,e.prev,e))||ma(n,e)&&$t(n.prev,n,n.next)>0&&$t(e.prev,e,e.next)>0)}function $t(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function ma(n,e){return n.x===e.x&&n.y===e.y}function dm(n,e,t,i){let s=Bl($t(n,e,t)),r=Bl($t(n,e,i)),a=Bl($t(t,i,n)),o=Bl($t(t,i,e));return!!(s!==r&&a!==o||s===0&&zl(n,t,e)||r===0&&zl(n,i,e)||a===0&&zl(t,n,i)||o===0&&zl(t,e,i))}function zl(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Bl(n){return n>0?1:n<0?-1:0}function Hx(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&dm(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function Io(n,e){return $t(n.prev,n,n.next)<0?$t(n,e,n.next)>=0&&$t(n,n.prev,e)>=0:$t(n,e,n.prev)<0||$t(n,n.next,e)<0}function Vx(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function fm(n,e){let t=$f(n.i,n.x,n.y),i=$f(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Eu(n,e,t,i){let s=$f(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Po(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function $f(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Gx(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Yf=class{static triangulate(e,t,i=2){return Ax(e,t,i)}},ii=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];Tu(e),Au(i,e);let a=e.length;t.forEach(Tu);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,Au(i,t[l]);let o=Yf.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Tu(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Au(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var ko=class n extends st{constructor(e=new Ns([new Ce(.5,.5),new Ce(-.5,.5),new Ce(-.5,-.5),new Ce(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new He(s,3)),this.setAttribute("uv",new He(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,f=t.steps!==void 0?t.steps:1,d=t.depth!==void 0?t.depth:1,h=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:p-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,u=t.extrudePath,v=t.UVGenerator!==void 0?t.UVGenerator:Wx,y,w=!1,_,S,A,P;if(u){y=u.getSpacedPoints(f),w=!0,h=!1;let W=u.isCatmullRomCurve3?u.closed:!1;_=u.computeFrenetFrames(f,W),S=new H,A=new H,P=new H}h||(m=0,p=0,g=0,x=0);let M=o.extractPoints(c),E=M.shape,I=M.holes;if(!ii.isClockWise(E)){E=E.reverse();for(let W=0,Z=I.length;W<Z;W++){let pe=I[W];ii.isClockWise(pe)&&(I[W]=pe.reverse())}}function R(W){let pe=10000000000000001e-36,ge=W[0];for(let z=1;z<=W.length;z++){let De=z%W.length,X=W[De],ne=X.x-ge.x,ue=X.y-ge.y,k=ne*ne+ue*ue,C=Math.max(Math.abs(X.x),Math.abs(X.y),Math.abs(ge.x),Math.abs(ge.y)),G=pe*C*C;if(k<=G){W.splice(De,1),z--;continue}ge=X}}R(E),I.forEach(R);let U=I.length,L=E;for(let W=0;W<U;W++){let Z=I[W];E=E.concat(Z)}function B(W,Z,pe){return Z||ot("ExtrudeGeometry: vec does not exist"),W.clone().addScaledVector(Z,pe)}let N=E.length;function V(W,Z,pe){let ge,z,De,X=W.x-Z.x,ne=W.y-Z.y,ue=pe.x-W.x,k=pe.y-W.y,C=X*X+ne*ne,G=X*k-ne*ue;if(Math.abs(G)>Number.EPSILON){let fe=Math.sqrt(C),we=Math.sqrt(ue*ue+k*k),he=Z.x-ne/fe,Ne=Z.y+X/fe,Ie=pe.x-k/we,Oe=pe.y+ue/we,$e=((Ie-he)*k-(Oe-Ne)*ue)/(X*k-ne*ue);ge=he+X*$e-W.x,z=Ne+ne*$e-W.y;let Ee=ge*ge+z*z;if(Ee<=2)return new Ce(ge,z);De=Math.sqrt(Ee/2)}else{let fe=!1;X>Number.EPSILON?ue>Number.EPSILON&&(fe=!0):X<-Number.EPSILON?ue<-Number.EPSILON&&(fe=!0):Math.sign(ne)===Math.sign(k)&&(fe=!0),fe?(ge=-ne,z=X,De=Math.sqrt(C)):(ge=X,z=ne,De=Math.sqrt(C/2))}return new Ce(ge/De,z/De)}let ae=[];for(let W=0,Z=L.length,pe=Z-1,ge=W+1;W<Z;W++,pe++,ge++)pe===Z&&(pe=0),ge===Z&&(ge=0),ae[W]=V(L[W],L[pe],L[ge]);let re=[],ie,ee=ae.concat();for(let W=0,Z=U;W<Z;W++){let pe=I[W];ie=[];for(let ge=0,z=pe.length,De=z-1,X=ge+1;ge<z;ge++,De++,X++)De===z&&(De=0),X===z&&(X=0),ie[ge]=V(pe[ge],pe[De],pe[X]);re.push(ie),ee=ee.concat(ie)}let ce;if(m===0)ce=ii.triangulateShape(L,I);else{let W=[],Z=[];for(let pe=0;pe<m;pe++){let ge=pe/m,z=p*Math.cos(ge*Math.PI/2),De=g*Math.sin(ge*Math.PI/2)+x;for(let X=0,ne=L.length;X<ne;X++){let ue=B(L[X],ae[X],De);q(ue.x,ue.y,-z),ge===0&&W.push(ue)}for(let X=0,ne=U;X<ne;X++){let ue=I[X];ie=re[X];let k=[];for(let C=0,G=ue.length;C<G;C++){let fe=B(ue[C],ie[C],De);q(fe.x,fe.y,-z),ge===0&&k.push(fe)}ge===0&&Z.push(k)}}ce=ii.triangulateShape(W,Z)}let Pe=ce.length,Ue=g+x;for(let W=0;W<N;W++){let Z=h?B(E[W],ee[W],Ue):E[W];w?(A.copy(_.normals[0]).multiplyScalar(Z.x),S.copy(_.binormals[0]).multiplyScalar(Z.y),P.copy(y[0]).add(A).add(S),q(P.x,P.y,P.z)):q(Z.x,Z.y,0)}for(let W=1;W<=f;W++)for(let Z=0;Z<N;Z++){let pe=h?B(E[Z],ee[Z],Ue):E[Z];w?(A.copy(_.normals[W]).multiplyScalar(pe.x),S.copy(_.binormals[W]).multiplyScalar(pe.y),P.copy(y[W]).add(A).add(S),q(P.x,P.y,P.z)):q(pe.x,pe.y,d/f*W)}for(let W=m-1;W>=0;W--){let Z=W/m,pe=p*Math.cos(Z*Math.PI/2),ge=g*Math.sin(Z*Math.PI/2)+x;for(let z=0,De=L.length;z<De;z++){let X=B(L[z],ae[z],ge);q(X.x,X.y,d+pe)}for(let z=0,De=I.length;z<De;z++){let X=I[z];ie=re[z];for(let ne=0,ue=X.length;ne<ue;ne++){let k=B(X[ne],ie[ne],ge);w?q(k.x,k.y+y[f-1].y,y[f-1].x+pe):q(k.x,k.y,d+pe)}}}de(),be();function de(){let W=s.length/3;if(h){let Z=0,pe=N*Z;for(let ge=0;ge<Pe;ge++){let z=ce[ge];K(z[2]+pe,z[1]+pe,z[0]+pe)}Z=f+m*2,pe=N*Z;for(let ge=0;ge<Pe;ge++){let z=ce[ge];K(z[0]+pe,z[1]+pe,z[2]+pe)}}else{for(let Z=0;Z<Pe;Z++){let pe=ce[Z];K(pe[2],pe[1],pe[0])}for(let Z=0;Z<Pe;Z++){let pe=ce[Z];K(pe[0]+N*f,pe[1]+N*f,pe[2]+N*f)}}i.addGroup(W,s.length/3-W,0)}function be(){let W=s.length/3,Z=0;$(L,Z),Z+=L.length;for(let pe=0,ge=I.length;pe<ge;pe++){let z=I[pe];$(z,Z),Z+=z.length}i.addGroup(W,s.length/3-W,1)}function $(W,Z){let pe=W.length;for(;--pe>=0;){let ge=pe,z=pe-1;z<0&&(z=W.length-1);for(let De=0,X=f+m*2;De<X;De++){let ne=N*De,ue=N*(De+1),k=Z+ge+ne,C=Z+z+ne,G=Z+z+ue,fe=Z+ge+ue;oe(k,C,G,fe)}}}function q(W,Z,pe){l.push(W),l.push(Z),l.push(pe)}function K(W,Z,pe){Y(W),Y(Z),Y(pe);let ge=s.length/3,z=v.generateTopUV(i,s,ge-3,ge-2,ge-1);se(z[0]),se(z[1]),se(z[2])}function oe(W,Z,pe,ge){Y(W),Y(Z),Y(ge),Y(Z),Y(pe),Y(ge);let z=s.length/3,De=v.generateSideWallUV(i,s,z-6,z-3,z-2,z-1);se(De[0]),se(De[1]),se(De[3]),se(De[1]),se(De[2]),se(De[3])}function Y(W){s.push(l[W*3+0]),s.push(l[W*3+1]),s.push(l[W*3+2])}function se(W){r.push(W.x),r.push(W.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return qx(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new qf[s.type]().fromJSON(s)),new n(i,e.options)}},Wx={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],f=e[s*3+1];return[new Ce(r,a),new Ce(o,l),new Ce(c,f)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],f=e[i*3+1],d=e[i*3+2],h=e[s*3],p=e[s*3+1],g=e[s*3+2],x=e[r*3],m=e[r*3+1],u=e[r*3+2];return Math.abs(o-f)<Math.abs(a-c)?[new Ce(a,1-l),new Ce(c,1-d),new Ce(h,1-g),new Ce(x,1-u)]:[new Ce(o,1-l),new Ce(f,1-d),new Ce(p,1-g),new Ce(m,1-u)]}};function qx(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Lo=class n extends st{constructor(e=[new Ce(0,-.5),new Ce(.5,0),new Ce(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=xt(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],f=1/t,d=new H,h=new Ce,p=new H,g=new H,x=new H,m=0,u=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:m=e[v+1].x-e[v].x,u=e[v+1].y-e[v].y,p.x=u*1,p.y=-m,p.z=u*0,x.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(x.x,x.y,x.z);break;default:m=e[v+1].x-e[v].x,u=e[v+1].y-e[v].y,p.x=u*1,p.y=-m,p.z=u*0,g.copy(p),p.x+=x.x,p.y+=x.y,p.z+=x.z,p.normalize(),l.push(p.x,p.y,p.z),x.copy(g)}for(let v=0;v<=t;v++){let y=i+v*f*s,w=Math.sin(y),_=Math.cos(y);for(let S=0;S<=e.length-1;S++){d.x=e[S].x*w,d.y=e[S].y,d.z=e[S].x*_,a.push(d.x,d.y,d.z),h.x=v/t,h.y=S/(e.length-1),o.push(h.x,h.y);let A=l[3*S+0]*w,P=l[3*S+1],M=l[3*S+0]*_;c.push(A,P,M)}}for(let v=0;v<t;v++)for(let y=0;y<e.length-1;y++){let w=y+v*e.length,_=w,S=w+e.length,A=w+e.length+1,P=w+1;r.push(_,S,P),r.push(A,P,S)}this.setIndex(r),this.setAttribute("position",new He(a,3)),this.setAttribute("uv",new He(o,2)),this.setAttribute("normal",new He(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}};var Ti=class n extends st{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,f=l+1,d=e/o,h=t/l,p=[],g=[],x=[],m=[];for(let u=0;u<f;u++){let v=u*h-a;for(let y=0;y<c;y++){let w=y*d-r;g.push(w,-v,0),x.push(0,0,1),m.push(y/o),m.push(1-u/l)}}for(let u=0;u<l;u++)for(let v=0;v<o;v++){let y=v+c*u,w=v+c*(u+1),_=v+1+c*(u+1),S=v+1+c*u;p.push(y,w,S),p.push(w,_,S)}this.setIndex(p),this.setAttribute("position",new He(g,3)),this.setAttribute("normal",new He(x,3)),this.setAttribute("uv",new He(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ai=class n extends st{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],f=[],d=e,h=(t-e)/s,p=new H,g=new Ce;for(let x=0;x<=s;x++){for(let m=0;m<=i;m++){let u=r+m/i*a;p.x=d*Math.cos(u),p.y=d*Math.sin(u),l.push(p.x,p.y,p.z),c.push(0,0,1),g.x=(p.x/t+1)/2,g.y=(p.y/t+1)/2,f.push(g.x,g.y)}d+=h}for(let x=0;x<s;x++){let m=x*(i+1);for(let u=0;u<i;u++){let v=u+m,y=v,w=v+i+1,_=v+i+2,S=v+1;o.push(y,w,S),o.push(w,_,S)}}this.setIndex(o),this.setAttribute("position",new He(l,3)),this.setAttribute("normal",new He(c,3)),this.setAttribute("uv",new He(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Do=class n extends st{constructor(e=new Ns([new Ce(0,.5),new Ce(-.5,-.5),new Ce(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],s=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let f=0;f<e.length;f++)c(e[f]),this.addGroup(o,l,f),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new He(s,3)),this.setAttribute("normal",new He(r,3)),this.setAttribute("uv",new He(a,2));function c(f){let d=s.length/3,h=f.extractPoints(t),p=h.shape,g=h.holes;ii.isClockWise(p)===!1&&(p=p.reverse());for(let m=0,u=g.length;m<u;m++){let v=g[m];ii.isClockWise(v)===!0&&(g[m]=v.reverse())}let x=ii.triangulateShape(p,g);for(let m=0,u=g.length;m<u;m++){let v=g[m];p=p.concat(v)}for(let m=0,u=p.length;m<u;m++){let v=p[m];s.push(v.x,v.y,0),r.push(0,0,1),a.push(v.x,v.y)}for(let m=0,u=x.length;m<u;m++){let v=x[m],y=v[0]+d,w=v[1]+d,_=v[2]+d;i.push(y,w,_),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Xx(t,e)}static fromJSON(e,t){let i=[];for(let s=0,r=e.shapes.length;s<r;s++){let a=t[e.shapes[s]];i.push(a)}return new n(i,e.curveSegments)}};function Xx(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){let s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}var Wn=class n extends st{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,f=[],d=new H,h=new H,p=[],g=[],x=[],m=[];for(let u=0;u<=i;u++){let v=[],y=u/i,w=0;u===0&&a===0?w=.5/t:u===i&&l===Math.PI&&(w=-.5/t);for(let _=0;_<=t;_++){let S=_/t;d.x=-e*Math.cos(s+S*r)*Math.sin(a+y*o),d.y=e*Math.cos(a+y*o),d.z=e*Math.sin(s+S*r)*Math.sin(a+y*o),g.push(d.x,d.y,d.z),h.copy(d).normalize(),x.push(h.x,h.y,h.z),m.push(S+w,1-y),v.push(c++)}f.push(v)}for(let u=0;u<i;u++)for(let v=0;v<t;v++){let y=f[u][v+1],w=f[u][v],_=f[u+1][v],S=f[u+1][v+1];(u!==0||a>0)&&p.push(y,w,S),(u!==i-1||l<Math.PI)&&p.push(w,_,S)}this.setIndex(p),this.setAttribute("position",new He(g,3)),this.setAttribute("normal",new He(x,3)),this.setAttribute("uv",new He(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var qn=class n extends st{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],f=new H,d=new H,h=new H;for(let p=0;p<=i;p++)for(let g=0;g<=s;g++){let x=g/s*r,m=p/i*Math.PI*2;d.x=(e+t*Math.cos(m))*Math.cos(x),d.y=(e+t*Math.cos(m))*Math.sin(x),d.z=t*Math.sin(m),o.push(d.x,d.y,d.z),f.x=e*Math.cos(x),f.y=e*Math.sin(x),h.subVectors(d,f).normalize(),l.push(h.x,h.y,h.z),c.push(g/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let g=1;g<=s;g++){let x=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,u=(s+1)*(p-1)+g,v=(s+1)*p+g;a.push(x,m,v),a.push(m,u,v)}this.setIndex(a),this.setAttribute("position",new He(o,3)),this.setAttribute("normal",new He(l,3)),this.setAttribute("uv",new He(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var No=class extends Mi{constructor(e){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Ze(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}},oc=class extends Ot{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Qt=class extends Mi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ze(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ze(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=mh,this.normalScale=new Ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Tn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var lc=class extends Mi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Zu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},cc=class extends Mi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var Fo=class extends Si{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function Hl(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var xr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},dc=class extends xr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:zf,endingEnd:zf}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Bf:r=e,o=2*t-i;break;case Hf:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Bf:a=e,l=2*i-t;break;case Hf:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,f=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,f=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,p=this._weightNext,g=(i-t)/(s-t),x=g*g,m=x*g,u=-h*m+2*h*x-h*g,v=(1+h)*m+(-1.5-2*h)*x+(-.5+h)*g+1,y=(-1-p)*m+(1.5+p)*x+.5*g,w=p*m-p*x;for(let _=0;_!==o;++_)r[_]=u*a[f+_]+v*a[c+_]+y*a[l+_]+w*a[d+_];return r}},fc=class extends xr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,f=(i-t)/(s-t),d=1-f;for(let h=0;h!==o;++h)r[h]=a[c+h]*d+a[l+h]*f;return r}},hc=class extends xr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Xn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Hl(t,this.TimeBufferType),this.values=Hl(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Hl(e.times,Array),values:Hl(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new hc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new fc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new dc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case lo:t=this.InterpolantFactoryMethodDiscrete;break;case $l:t=this.InterpolantFactoryMethodLinear;break;case Vl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return it("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return lo;case this.InterpolantFactoryMethodLinear:return $l;case this.InterpolantFactoryMethodSmooth:return Vl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ot("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ot("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ot("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ot("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&N1(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ot("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Vl,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],f=e[o+1];if(c!==f&&(o!==1||c!==e[0]))if(s)l=!0;else{let d=o*i,h=d-i,p=d+i;for(let g=0;g!==i;++g){let x=t[d+g];if(x!==t[h+g]||x!==t[p+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let d=o*i,h=a*i;for(let p=0;p!==i;++p)t[h+p]=t[d+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Xn.prototype.ValueTypeName="";Xn.prototype.TimeBufferType=Float32Array;Xn.prototype.ValueBufferType=Float32Array;Xn.prototype.DefaultInterpolation=$l;var Fs=class extends Xn{constructor(e,t,i){super(e,t,i)}};Fs.prototype.ValueTypeName="bool";Fs.prototype.ValueBufferType=Array;Fs.prototype.DefaultInterpolation=lo;Fs.prototype.InterpolantFactoryMethodLinear=void 0;Fs.prototype.InterpolantFactoryMethodSmooth=void 0;var pc=class extends Xn{constructor(e,t,i,s){super(e,t,i,s)}};pc.prototype.ValueTypeName="color";var uc=class extends Xn{constructor(e,t,i,s){super(e,t,i,s)}};uc.prototype.ValueTypeName="number";var mc=class extends xr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let f=c+o;c!==f;c+=4)Mn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Uo=class extends Xn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new mc(this.times,this.values,this.getValueSize(),e)}};Uo.prototype.ValueTypeName="quaternion";Uo.prototype.InterpolantFactoryMethodSmooth=void 0;var Us=class extends Xn{constructor(e,t,i){super(e,t,i)}};Us.prototype.ValueTypeName="string";Us.prototype.ValueBufferType=Array;Us.prototype.DefaultInterpolation=lo;Us.prototype.InterpolantFactoryMethodLinear=void 0;Us.prototype.InterpolantFactoryMethodSmooth=void 0;var gc=class extends Xn{constructor(e,t,i,s){super(e,t,i,s)}};gc.prototype.ValueTypeName="vector";var Gl={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},xc=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return l?l(f):f},this.setURLModifier=function(f){return l=f,this},this.addHandler=function(f,d){return c.push(f,d),this},this.removeHandler=function(f){let d=c.indexOf(f);return d!==-1&&c.splice(d,2),this},this.getHandler=function(f){for(let d=0,h=c.length;d<h;d+=2){let p=c[d],g=c[d+1];if(p.global&&(p.lastIndex=0),p.test(f))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},hm=new xc,ga=class{constructor(e){this.manager=e!==void 0?e:hm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ga.DEFAULT_MATERIAL_NAME="__DEFAULT";var na=new WeakMap,vc=class extends ga{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Gl.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let d=na.get(a);d===void 0&&(d=[],na.set(a,d)),d.push({onLoad:t,onError:s})}return a}let o=ra("img");function l(){f(),t&&t(this);let d=na.get(this)||[];for(let h=0;h<d.length;h++){let p=d[h];p.onLoad&&p.onLoad(this)}na.delete(this),r.manager.itemEnd(e)}function c(d){f(),s&&s(d),Gl.remove(`image:${e}`);let h=na.get(this)||[];for(let p=0;p<h.length;p++){let g=h[p];g.onError&&g.onError(d)}na.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function f(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Gl.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var Oo=class extends ga{constructor(e){super(e)}load(e,t,i,s){let r=new Sn,a=new vc(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},vr=class extends Kt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ze(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ri=class extends vr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Kt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ze(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Of=new yt,Ru=new H,Cu=new H,yc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ce(512,512),this.mapType=On,this.map=null,this.mapPass=null,this.matrix=new yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ha,this._frameExtents=new Ce(1,1),this._viewportCount=1,this._viewports=[new Ht(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;Ru.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ru),Cu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Cu),t.updateMatrixWorld(),Of.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Of,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Of)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var jf=class extends yc{constructor(){super(new Xt(90,1,.5,500)),this.isPointLightShadow=!0}},zo=class extends vr{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new jf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},xa=class extends go{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Zf=class extends yc{constructor(){super(new xa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Rn=class extends vr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Kt.DEFAULT_UP),this.updateMatrix(),this.target=new Kt,this.shadow=new Zf}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Bo=class extends vr{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var wc=class extends Xt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var _h="\\[\\]\\.:\\/",$x=new RegExp("["+_h+"]","g"),Mh="[^"+_h+"]",Yx="[^"+_h.replace("\\.","")+"]",jx=/((?:WC+[\/:])*)/.source.replace("WC",Mh),Zx=/(WCOD+)?/.source.replace("WCOD",Yx),Jx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Mh),Kx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Mh),Qx=new RegExp("^"+jx+Zx+Jx+Kx+"$"),ev=["material","materials","bones","map"],Jf=class{constructor(e,t,i){let s=i||Gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Gt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace($x,"")}static parseTrackName(e){let t=Qx.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);ev.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){it("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===c){c=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;ot("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Gt.Composite=Jf;Gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Gt.prototype.GetterByBindingType=[Gt.prototype._getValue_direct,Gt.prototype._getValue_array,Gt.prototype._getValue_arrayElement,Gt.prototype._getValue_toArray];Gt.prototype.SetterByBindingTypeAndVersioning=[[Gt.prototype._setValue_direct,Gt.prototype._setValue_direct_setNeedsUpdate,Gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_array,Gt.prototype._setValue_array_setNeedsUpdate,Gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_arrayElement,Gt.prototype._setValue_arrayElement_setNeedsUpdate,Gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_fromArray,Gt.prototype._setValue_fromArray_setNeedsUpdate,Gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var qM=new Float32Array(1);function Sh(n,e,t,i){let s=tv(i);switch(t){case ph:return n*e;case Bs:return n*e/s.components*s.byteLength;case Uc:return n*e/s.components*s.byteLength;case br:return n*e*2/s.components*s.byteLength;case Oc:return n*e*2/s.components*s.byteLength;case uh:return n*e*3/s.components*s.byteLength;case ci:return n*e*4/s.components*s.byteLength;case zc:return n*e*4/s.components*s.byteLength;case Go:case Wo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case qo:case Xo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Hc:case Gc:return Math.max(n,16)*Math.max(e,8)/4;case Bc:case Vc:return Math.max(n,8)*Math.max(e,8)/2;case Wc:case qc:case $c:case Yc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Xc:case jc:case Zc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Jc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Kc:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Qc:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case ed:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case td:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case nd:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case id:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case sd:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case rd:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case ad:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case od:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case ld:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case cd:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case dd:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case fd:case hd:case pd:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ud:case md:return Math.ceil(n/4)*Math.ceil(e/4)*8;case gd:case xd:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function tv(n){switch(n){case On:case ch:return{byteLength:1,components:1};case wa:case dh:case qi:return{byteLength:2,components:1};case Nc:case Fc:return{byteLength:2,components:4};case Pi:case Dc:case li:return{byteLength:4,components:1};case fh:case hh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?it("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function Nm(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function iv(n){let e=new WeakMap;function t(o,l){let c=o.array,f=o.usage,d=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,f),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,c){let f=l.array,d=l.updateRanges;if(n.bindBuffer(c,o),d.length===0)n.bufferSubData(c,0,f);else{d.sort((p,g)=>p.start-g.start);let h=0;for(let p=1;p<d.length;p++){let g=d[h],x=d[p];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++h,d[h]=x)}d.length=h+1;for(let p=0,g=d.length;p<g;p++){let x=d[p];n.bufferSubData(c,x.start*f.BYTES_PER_ELEMENT,f,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=e.get(o);(!f||f.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var sv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,rv=`#ifdef USE_ALPHAHASH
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
#endif`,av=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ov=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,cv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,dv=`#ifdef USE_AOMAP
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
#endif`,fv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hv=`#ifdef USE_BATCHING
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
#endif`,pv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,uv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,mv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,gv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,xv=`#ifdef USE_IRIDESCENCE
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
#endif`,vv=`#ifdef USE_BUMPMAP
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
#endif`,yv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,wv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,_v=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Mv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Sv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ev=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Tv=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Av=`#define PI 3.141592653589793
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
} // validated`,Rv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Cv=`vec3 transformedNormal = objectNormal;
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
#endif`,Iv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pv=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,kv=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Lv=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Dv="gl_FragColor = linearToOutputTexel( gl_FragColor );",Nv=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Fv=`#ifdef USE_ENVMAP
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
#endif`,Uv=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Ov=`#ifdef USE_ENVMAP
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
#endif`,zv=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Bv=`#ifdef USE_ENVMAP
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
#endif`,Hv=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vv=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gv=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Wv=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qv=`#ifdef USE_GRADIENTMAP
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
}`,Xv=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,$v=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Yv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,jv=`uniform bool receiveShadow;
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
#endif`,Zv=`#ifdef USE_ENVMAP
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
#endif`,Jv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Kv=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Qv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,e2=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,t2=`PhysicalMaterial material;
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
#endif`,n2=`uniform sampler2D dfgLUT;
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
}`,i2=`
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
#endif`,s2=`#if defined( RE_IndirectDiffuse )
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
#endif`,r2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,a2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,o2=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,l2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,c2=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,d2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,f2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,h2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,p2=`#if defined( USE_POINTS_UV )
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
#endif`,u2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,m2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,g2=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,x2=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,v2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,y2=`#ifdef USE_MORPHTARGETS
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
#endif`,w2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,b2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,_2=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,M2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,S2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,T2=`#ifdef USE_NORMALMAP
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
#endif`,A2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,R2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,C2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,I2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,P2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,k2=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,L2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,D2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,N2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,F2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,U2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,O2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,z2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,B2=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,H2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,V2=`float getShadowMask() {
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
}`,G2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,W2=`#ifdef USE_SKINNING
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
#endif`,q2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,X2=`#ifdef USE_SKINNING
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
#endif`,$2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Y2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,j2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Z2=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,J2=`#ifdef USE_TRANSMISSION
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
#endif`,K2=`#ifdef USE_TRANSMISSION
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
#endif`,Q2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ey=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ty=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ny=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,iy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sy=`uniform sampler2D t2D;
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
}`,ry=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ay=`#ifdef ENVMAP_TYPE_CUBE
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
}`,oy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ly=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cy=`#include <common>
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
}`,dy=`#if DEPTH_PACKING == 3200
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
}`,fy=`#define DISTANCE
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
}`,hy=`#define DISTANCE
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
}`,py=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,uy=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,my=`uniform float scale;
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
}`,gy=`uniform vec3 diffuse;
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
}`,xy=`#include <common>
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
}`,vy=`uniform vec3 diffuse;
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
}`,yy=`#define LAMBERT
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
}`,wy=`#define LAMBERT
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
}`,by=`#define MATCAP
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
}`,_y=`#define MATCAP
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
}`,My=`#define NORMAL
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
}`,Sy=`#define NORMAL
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
}`,Ey=`#define PHONG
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
}`,Ty=`#define PHONG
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
}`,Ay=`#define STANDARD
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
}`,Ry=`#define STANDARD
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
}`,Cy=`#define TOON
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
}`,Iy=`#define TOON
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
}`,Py=`uniform float size;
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
}`,ky=`uniform vec3 diffuse;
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
}`,Ly=`#include <common>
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
}`,Dy=`uniform vec3 color;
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
}`,Ny=`uniform float rotation;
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
}`,Fy=`uniform vec3 diffuse;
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
}`,mt={alphahash_fragment:sv,alphahash_pars_fragment:rv,alphamap_fragment:av,alphamap_pars_fragment:ov,alphatest_fragment:lv,alphatest_pars_fragment:cv,aomap_fragment:dv,aomap_pars_fragment:fv,batching_pars_vertex:hv,batching_vertex:pv,begin_vertex:uv,beginnormal_vertex:mv,bsdfs:gv,iridescence_fragment:xv,bumpmap_pars_fragment:vv,clipping_planes_fragment:yv,clipping_planes_pars_fragment:wv,clipping_planes_pars_vertex:bv,clipping_planes_vertex:_v,color_fragment:Mv,color_pars_fragment:Sv,color_pars_vertex:Ev,color_vertex:Tv,common:Av,cube_uv_reflection_fragment:Rv,defaultnormal_vertex:Cv,displacementmap_pars_vertex:Iv,displacementmap_vertex:Pv,emissivemap_fragment:kv,emissivemap_pars_fragment:Lv,colorspace_fragment:Dv,colorspace_pars_fragment:Nv,envmap_fragment:Fv,envmap_common_pars_fragment:Uv,envmap_pars_fragment:Ov,envmap_pars_vertex:zv,envmap_physical_pars_fragment:Zv,envmap_vertex:Bv,fog_vertex:Hv,fog_pars_vertex:Vv,fog_fragment:Gv,fog_pars_fragment:Wv,gradientmap_pars_fragment:qv,lightmap_pars_fragment:Xv,lights_lambert_fragment:$v,lights_lambert_pars_fragment:Yv,lights_pars_begin:jv,lights_toon_fragment:Jv,lights_toon_pars_fragment:Kv,lights_phong_fragment:Qv,lights_phong_pars_fragment:e2,lights_physical_fragment:t2,lights_physical_pars_fragment:n2,lights_fragment_begin:i2,lights_fragment_maps:s2,lights_fragment_end:r2,logdepthbuf_fragment:a2,logdepthbuf_pars_fragment:o2,logdepthbuf_pars_vertex:l2,logdepthbuf_vertex:c2,map_fragment:d2,map_pars_fragment:f2,map_particle_fragment:h2,map_particle_pars_fragment:p2,metalnessmap_fragment:u2,metalnessmap_pars_fragment:m2,morphinstance_vertex:g2,morphcolor_vertex:x2,morphnormal_vertex:v2,morphtarget_pars_vertex:y2,morphtarget_vertex:w2,normal_fragment_begin:b2,normal_fragment_maps:_2,normal_pars_fragment:M2,normal_pars_vertex:S2,normal_vertex:E2,normalmap_pars_fragment:T2,clearcoat_normal_fragment_begin:A2,clearcoat_normal_fragment_maps:R2,clearcoat_pars_fragment:C2,iridescence_pars_fragment:I2,opaque_fragment:P2,packing:k2,premultiplied_alpha_fragment:L2,project_vertex:D2,dithering_fragment:N2,dithering_pars_fragment:F2,roughnessmap_fragment:U2,roughnessmap_pars_fragment:O2,shadowmap_pars_fragment:z2,shadowmap_pars_vertex:B2,shadowmap_vertex:H2,shadowmask_pars_fragment:V2,skinbase_vertex:G2,skinning_pars_vertex:W2,skinning_vertex:q2,skinnormal_vertex:X2,specularmap_fragment:$2,specularmap_pars_fragment:Y2,tonemapping_fragment:j2,tonemapping_pars_fragment:Z2,transmission_fragment:J2,transmission_pars_fragment:K2,uv_pars_fragment:Q2,uv_pars_vertex:ey,uv_vertex:ty,worldpos_vertex:ny,background_vert:iy,background_frag:sy,backgroundCube_vert:ry,backgroundCube_frag:ay,cube_vert:oy,cube_frag:ly,depth_vert:cy,depth_frag:dy,distance_vert:fy,distance_frag:hy,equirect_vert:py,equirect_frag:uy,linedashed_vert:my,linedashed_frag:gy,meshbasic_vert:xy,meshbasic_frag:vy,meshlambert_vert:yy,meshlambert_frag:wy,meshmatcap_vert:by,meshmatcap_frag:_y,meshnormal_vert:My,meshnormal_frag:Sy,meshphong_vert:Ey,meshphong_frag:Ty,meshphysical_vert:Ay,meshphysical_frag:Ry,meshtoon_vert:Cy,meshtoon_frag:Iy,points_vert:Py,points_frag:ky,shadow_vert:Ly,shadow_frag:Dy,sprite_vert:Ny,sprite_frag:Fy},Ve={common:{diffuse:{value:new Ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new pt},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new pt}},envmap:{envMap:{value:null},envMapRotation:{value:new pt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new pt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new pt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new pt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new pt},normalScale:{value:new Ce(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new pt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new pt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new pt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new pt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0},uvTransform:{value:new pt}},sprite:{diffuse:{value:new Ze(16777215)},opacity:{value:1},center:{value:new Ce(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new pt},alphaMap:{value:null},alphaMapTransform:{value:new pt},alphaTest:{value:0}}},$i={basic:{uniforms:Cn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.fog]),vertexShader:mt.meshbasic_vert,fragmentShader:mt.meshbasic_frag},lambert:{uniforms:Cn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new Ze(0)}}]),vertexShader:mt.meshlambert_vert,fragmentShader:mt.meshlambert_frag},phong:{uniforms:Cn([Ve.common,Ve.specularmap,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,Ve.lights,{emissive:{value:new Ze(0)},specular:{value:new Ze(1118481)},shininess:{value:30}}]),vertexShader:mt.meshphong_vert,fragmentShader:mt.meshphong_frag},standard:{uniforms:Cn([Ve.common,Ve.envmap,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.roughnessmap,Ve.metalnessmap,Ve.fog,Ve.lights,{emissive:{value:new Ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag},toon:{uniforms:Cn([Ve.common,Ve.aomap,Ve.lightmap,Ve.emissivemap,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.gradientmap,Ve.fog,Ve.lights,{emissive:{value:new Ze(0)}}]),vertexShader:mt.meshtoon_vert,fragmentShader:mt.meshtoon_frag},matcap:{uniforms:Cn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,Ve.fog,{matcap:{value:null}}]),vertexShader:mt.meshmatcap_vert,fragmentShader:mt.meshmatcap_frag},points:{uniforms:Cn([Ve.points,Ve.fog]),vertexShader:mt.points_vert,fragmentShader:mt.points_frag},dashed:{uniforms:Cn([Ve.common,Ve.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:mt.linedashed_vert,fragmentShader:mt.linedashed_frag},depth:{uniforms:Cn([Ve.common,Ve.displacementmap]),vertexShader:mt.depth_vert,fragmentShader:mt.depth_frag},normal:{uniforms:Cn([Ve.common,Ve.bumpmap,Ve.normalmap,Ve.displacementmap,{opacity:{value:1}}]),vertexShader:mt.meshnormal_vert,fragmentShader:mt.meshnormal_frag},sprite:{uniforms:Cn([Ve.sprite,Ve.fog]),vertexShader:mt.sprite_vert,fragmentShader:mt.sprite_frag},background:{uniforms:{uvTransform:{value:new pt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:mt.background_vert,fragmentShader:mt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new pt}},vertexShader:mt.backgroundCube_vert,fragmentShader:mt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:mt.cube_vert,fragmentShader:mt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:mt.equirect_vert,fragmentShader:mt.equirect_frag},distance:{uniforms:Cn([Ve.common,Ve.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:mt.distance_vert,fragmentShader:mt.distance_frag},shadow:{uniforms:Cn([Ve.lights,Ve.fog,{color:{value:new Ze(0)},opacity:{value:1}}]),vertexShader:mt.shadow_vert,fragmentShader:mt.shadow_frag}};$i.physical={uniforms:Cn([$i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new pt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new pt},clearcoatNormalScale:{value:new Ce(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new pt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new pt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new pt},sheen:{value:0},sheenColor:{value:new Ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new pt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new pt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new pt},transmissionSamplerSize:{value:new Ce},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new pt},attenuationDistance:{value:0},attenuationColor:{value:new Ze(0)},specularColor:{value:new Ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new pt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new pt},anisotropyVector:{value:new Ce},anisotropyMap:{value:null},anisotropyMapTransform:{value:new pt}}]),vertexShader:mt.meshphysical_vert,fragmentShader:mt.meshphysical_frag};var wd={r:0,b:0,g:0},Sr=new Tn,Uy=new yt;function Oy(n,e,t,i,s,r,a){let o=new Ze(0),l=r===!0?0:1,c,f,d=null,h=0,p=null;function g(y){let w=y.isScene===!0?y.background:null;return w&&w.isTexture&&(w=(y.backgroundBlurriness>0?t:e).get(w)),w}function x(y){let w=!1,_=g(y);_===null?u(o,l):_&&_.isColor&&(u(_,1),w=!0);let S=n.xr.getEnvironmentBlendMode();S==="additive"?i.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||w)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(y,w){let _=g(w);_&&(_.isCubeTexture||_.mapping===Ho)?(f===void 0&&(f=new ct(new ri(1,1,1),new Ot({name:"BackgroundCubeMaterial",uniforms:Mr($i.backgroundCube.uniforms),vertexShader:$i.backgroundCube.vertexShader,fragmentShader:$i.backgroundCube.fragmentShader,side:un,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(S,A,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),Sr.copy(w.backgroundRotation),Sr.x*=-1,Sr.y*=-1,Sr.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Sr.y*=-1,Sr.z*=-1),f.material.uniforms.envMap.value=_,f.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=w.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(Uy.makeRotationFromEuler(Sr)),f.material.toneMapped=Tt.getTransfer(_.colorSpace)!==Dt,(d!==_||h!==_.version||p!==n.toneMapping)&&(f.material.needsUpdate=!0,d=_,h=_.version,p=n.toneMapping),f.layers.enableAll(),y.unshift(f,f.geometry,f.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ct(new Ti(2,2),new Ot({name:"BackgroundMaterial",uniforms:Mr($i.background.uniforms),vertexShader:$i.background.vertexShader,fragmentShader:$i.background.fragmentShader,side:os,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=w.backgroundIntensity,c.material.toneMapped=Tt.getTransfer(_.colorSpace)!==Dt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(d!==_||h!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,d=_,h=_.version,p=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function u(y,w){y.getRGB(wd,wh(n)),i.buffers.color.setClear(wd.r,wd.g,wd.b,w,a)}function v(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,w=1){o.set(y),l=w,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,u(o,l)},render:x,addToRenderList:m,dispose:v}}function zy(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,a=!1;function o(E,I,T,R,U){let L=!1,B=d(R,T,I);r!==B&&(r=B,c(r.object)),L=p(E,R,T,U),L&&g(E,R,T,U),U!==null&&e.update(U,n.ELEMENT_ARRAY_BUFFER),(L||a)&&(a=!1,w(E,I,T,R),U!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function l(){return n.createVertexArray()}function c(E){return n.bindVertexArray(E)}function f(E){return n.deleteVertexArray(E)}function d(E,I,T){let R=T.wireframe===!0,U=i[E.id];U===void 0&&(U={},i[E.id]=U);let L=U[I.id];L===void 0&&(L={},U[I.id]=L);let B=L[R];return B===void 0&&(B=h(l()),L[R]=B),B}function h(E){let I=[],T=[],R=[];for(let U=0;U<t;U++)I[U]=0,T[U]=0,R[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:T,attributeDivisors:R,object:E,attributes:{},index:null}}function p(E,I,T,R){let U=r.attributes,L=I.attributes,B=0,N=T.getAttributes();for(let V in N)if(N[V].location>=0){let re=U[V],ie=L[V];if(ie===void 0&&(V==="instanceMatrix"&&E.instanceMatrix&&(ie=E.instanceMatrix),V==="instanceColor"&&E.instanceColor&&(ie=E.instanceColor)),re===void 0||re.attribute!==ie||ie&&re.data!==ie.data)return!0;B++}return r.attributesNum!==B||r.index!==R}function g(E,I,T,R){let U={},L=I.attributes,B=0,N=T.getAttributes();for(let V in N)if(N[V].location>=0){let re=L[V];re===void 0&&(V==="instanceMatrix"&&E.instanceMatrix&&(re=E.instanceMatrix),V==="instanceColor"&&E.instanceColor&&(re=E.instanceColor));let ie={};ie.attribute=re,re&&re.data&&(ie.data=re.data),U[V]=ie,B++}r.attributes=U,r.attributesNum=B,r.index=R}function x(){let E=r.newAttributes;for(let I=0,T=E.length;I<T;I++)E[I]=0}function m(E){u(E,0)}function u(E,I){let T=r.newAttributes,R=r.enabledAttributes,U=r.attributeDivisors;T[E]=1,R[E]===0&&(n.enableVertexAttribArray(E),R[E]=1),U[E]!==I&&(n.vertexAttribDivisor(E,I),U[E]=I)}function v(){let E=r.newAttributes,I=r.enabledAttributes;for(let T=0,R=I.length;T<R;T++)I[T]!==E[T]&&(n.disableVertexAttribArray(T),I[T]=0)}function y(E,I,T,R,U,L,B){B===!0?n.vertexAttribIPointer(E,I,T,U,L):n.vertexAttribPointer(E,I,T,R,U,L)}function w(E,I,T,R){x();let U=R.attributes,L=T.getAttributes(),B=I.defaultAttributeValues;for(let N in L){let V=L[N];if(V.location>=0){let ae=U[N];if(ae===void 0&&(N==="instanceMatrix"&&E.instanceMatrix&&(ae=E.instanceMatrix),N==="instanceColor"&&E.instanceColor&&(ae=E.instanceColor)),ae!==void 0){let re=ae.normalized,ie=ae.itemSize,ee=e.get(ae);if(ee===void 0)continue;let ce=ee.buffer,Pe=ee.type,Ue=ee.bytesPerElement,de=Pe===n.INT||Pe===n.UNSIGNED_INT||ae.gpuType===Dc;if(ae.isInterleavedBufferAttribute){let be=ae.data,$=be.stride,q=ae.offset;if(be.isInstancedInterleavedBuffer){for(let K=0;K<V.locationSize;K++)u(V.location+K,be.meshPerAttribute);E.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=be.meshPerAttribute*be.count)}else for(let K=0;K<V.locationSize;K++)m(V.location+K);n.bindBuffer(n.ARRAY_BUFFER,ce);for(let K=0;K<V.locationSize;K++)y(V.location+K,ie/V.locationSize,Pe,re,$*Ue,(q+ie/V.locationSize*K)*Ue,de)}else{if(ae.isInstancedBufferAttribute){for(let be=0;be<V.locationSize;be++)u(V.location+be,ae.meshPerAttribute);E.isInstancedMesh!==!0&&R._maxInstanceCount===void 0&&(R._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let be=0;be<V.locationSize;be++)m(V.location+be);n.bindBuffer(n.ARRAY_BUFFER,ce);for(let be=0;be<V.locationSize;be++)y(V.location+be,ie/V.locationSize,Pe,re,ie*Ue,ie/V.locationSize*be*Ue,de)}}else if(B!==void 0){let re=B[N];if(re!==void 0)switch(re.length){case 2:n.vertexAttrib2fv(V.location,re);break;case 3:n.vertexAttrib3fv(V.location,re);break;case 4:n.vertexAttrib4fv(V.location,re);break;default:n.vertexAttrib1fv(V.location,re)}}}}v()}function _(){P();for(let E in i){let I=i[E];for(let T in I){let R=I[T];for(let U in R)f(R[U].object),delete R[U];delete I[T]}delete i[E]}}function S(E){if(i[E.id]===void 0)return;let I=i[E.id];for(let T in I){let R=I[T];for(let U in R)f(R[U].object),delete R[U];delete I[T]}delete i[E.id]}function A(E){for(let I in i){let T=i[I];if(T[E.id]===void 0)continue;let R=T[E.id];for(let U in R)f(R[U].object),delete R[U];delete T[E.id]}}function P(){M(),a=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:M,dispose:_,releaseStatesOfGeometry:S,releaseStatesOfProgram:A,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function By(n,e,t){let i;function s(c){i=c}function r(c,f){n.drawArrays(i,c,f),t.update(f,i,1)}function a(c,f,d){d!==0&&(n.drawArraysInstanced(i,c,f,d),t.update(f,i,d))}function o(c,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,f,0,d);let p=0;for(let g=0;g<d;g++)p+=f[g];t.update(p,i,1)}function l(c,f,d,h){if(d===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],f[g],h[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,f,0,h,0,d);let g=0;for(let x=0;x<d;x++)g+=f[x]*h[x];t.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Hy(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==ci&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let P=A===qi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==On&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==li&&!P)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",f=l(c);f!==c&&(it("WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);let d=t.logarithmicDepthBuffer===!0,h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:w,maxSamples:_,samples:S}}function Vy(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Bi,o=new pt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let p=d.length!==0||h||i!==0||s;return s=h,i=d.length,p},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=f(d,h,0)},this.setState=function(d,h,p){let g=d.clippingPlanes,x=d.clipIntersection,m=d.clipShadows,u=n.get(d);if(!s||g===null||g.length===0||r&&!m)r?f(null):c();else{let v=r?0:i,y=v*4,w=u.clippingState||null;l.value=w,w=f(g,h,y,p);for(let _=0;_!==y;++_)w[_]=t[_];u.clippingState=w,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function f(d,h,p,g){let x=d!==null?d.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let u=p+x*4,v=h.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<u)&&(m=new Float32Array(u));for(let y=0,w=p;y!==x;++y,w+=4)a.copy(d[y]).applyMatrix4(v,o),a.normal.toArray(m,w),m[w+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function Gy(n){let e=new WeakMap;function t(a,o){return o===Pc?a.mapping=Os:o===kc&&(a.mapping=wr),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===Pc||o===kc)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new vo(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Hs=4,pm=[.125,.215,.35,.446,.526,.582],Tr=20,Wy=256,Yo=new xa,um=new Ze,Eh=null,Th=0,Ah=0,Rh=!1,qy=new H,_d=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=qy}=r;Eh=this._renderer.getRenderTarget(),Th=this._renderer.getActiveCubeFace(),Ah=this._renderer.getActiveMipmapLevel(),Rh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Eh,Th,Ah),this._renderer.xr.enabled=Rh,e.scissorTest=!1,_a(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Os||e.mapping===wr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Eh=this._renderer.getRenderTarget(),Th=this._renderer.getActiveCubeFace(),Ah=this._renderer.getActiveMipmapLevel(),Rh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:jt,minFilter:jt,generateMipmaps:!1,type:qi,format:ci,colorSpace:hr,depthBuffer:!1},s=mm(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=mm(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Xy(r)),this._blurMaterial=Yy(r,e,t),this._ggxMaterial=$y(r,e,t)}return s}_compileMaterial(e){let t=new ct(new st,e);this._renderer.compile(t,Yo)}_sceneToCubeUV(e,t,i,s,r){let l=new Xt(90,1,t,i),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,p=d.toneMapping;d.getClearColor(um),d.toneMapping=Ci,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ct(new ri,new An({name:"PMREM.Background",side:un,depthWrite:!1,depthTest:!1})));let x=this._backgroundBox,m=x.material,u=!1,v=e.background;v?v.isColor&&(m.color.copy(v),e.background=null,u=!0):(m.color.copy(um),u=!0);for(let y=0;y<6;y++){let w=y%3;w===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[y],r.y,r.z)):w===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[y]));let _=this._cubeSize;_a(s,w*_,y>2?_:0,_,_),d.setRenderTarget(s),u&&d.render(x,l),d.render(e,l)}d.toneMapping=p,d.autoClear=h,e.background=v}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Os||e.mapping===wr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=xm()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=gm());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;_a(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,Yo)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),f=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-f*f),h=0+c*1.25,p=d*h,{_lodMax:g}=this,x=this._sizeLods[i],m=3*x*(i>g-Hs?i-g+Hs:0),u=4*(this._cubeSize-x);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=g-t,_a(r,m,u,3*x,2*x),s.setRenderTarget(r),s.render(o,Yo),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=g-i,_a(e,m,u,3*x,2*x),s.setRenderTarget(e),s.render(o,Yo)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&ot("blur direction must be either latitudinal or longitudinal!");let f=3,d=this._lodMeshes[s];d.material=c;let h=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Tr-1),x=r/g,m=isFinite(r)?1+Math.floor(f*x):Tr;m>Tr&&it(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Tr}`);let u=[],v=0;for(let A=0;A<Tr;++A){let P=A/x,M=Math.exp(-P*P/2);u.push(M),A===0?v+=M:A<m&&(v+=2*M)}for(let A=0;A<u.length;A++)u[A]=u[A]/v;h.envMap.value=e.texture,h.samples.value=m,h.weights.value=u,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);let{_lodMax:y}=this;h.dTheta.value=g,h.mipInt.value=y-i;let w=this._sizeLods[s],_=3*w*(s>y-Hs?s-y+Hs:0),S=4*(this._cubeSize-w);_a(t,_,S,3*w,2*w),l.setRenderTarget(t),l.render(d,Yo)}};function Xy(n){let e=[],t=[],i=[],s=n,r=n-Hs+1+pm.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-Hs?l=pm[a-n+Hs-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),f=-c,d=1+c,h=[f,f,d,f,d,d,f,f,d,d,f,d],p=6,g=6,x=3,m=2,u=1,v=new Float32Array(x*g*p),y=new Float32Array(m*g*p),w=new Float32Array(u*g*p);for(let S=0;S<p;S++){let A=S%3*2/3-1,P=S>2?0:-1,M=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];v.set(M,x*g*S),y.set(h,m*g*S);let E=[S,S,S,S,S,S];w.set(E,u*g*S)}let _=new st;_.setAttribute("position",new pn(v,x)),_.setAttribute("uv",new pn(y,m)),_.setAttribute("faceIndex",new pn(w,u)),i.push(new ct(_,null)),s>Hs&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function mm(n,e,t){let i=new Vn(n,e,t);return i.texture.mapping=Ho,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function _a(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function $y(n,e,t){return new Ot({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Wy,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Md(),fragmentShader:`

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
		`,blending:Gi,depthTest:!1,depthWrite:!1})}function Yy(n,e,t){let i=new Float32Array(Tr),s=new H(0,1,0);return new Ot({name:"SphericalGaussianBlur",defines:{n:Tr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Md(),fragmentShader:`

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
		`,blending:Gi,depthTest:!1,depthWrite:!1})}function gm(){return new Ot({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Md(),fragmentShader:`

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
		`,blending:Gi,depthTest:!1,depthWrite:!1})}function xm(){return new Ot({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Md(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Gi,depthTest:!1,depthWrite:!1})}function Md(){return`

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
	`}function jy(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===Pc||l===kc,f=l===Os||l===wr;if(c||f){let d=e.get(o),h=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return t===null&&(t=new _d(n)),d=c?t.fromEquirectangular(o,d):t.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),d.texture;if(d!==void 0)return d.texture;{let p=o.image;return c&&p&&p.height>0||f&&p&&s(p)?(t===null&&(t=new _d(n)),d=c?t.fromEquirectangular(o):t.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function s(o){let l=0,c=6;for(let f=0;f<c;f++)o[f]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function Zy(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&oa("WebGLRenderer: "+i+" extension not supported."),s}}}function Jy(n,e,t,i){let s={},r=new WeakMap;function a(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let g in h.attributes)e.remove(h.attributes[g]);h.removeEventListener("dispose",a),delete s[h.id];let p=r.get(h);p&&(e.remove(p),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function o(d,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,t.memory.geometries++),h}function l(d){let h=d.attributes;for(let p in h)e.update(h[p],n.ARRAY_BUFFER)}function c(d){let h=[],p=d.index,g=d.attributes.position,x=0;if(p!==null){let v=p.array;x=p.version;for(let y=0,w=v.length;y<w;y+=3){let _=v[y+0],S=v[y+1],A=v[y+2];h.push(_,S,S,A,A,_)}}else if(g!==void 0){let v=g.array;x=g.version;for(let y=0,w=v.length/3-1;y<w;y+=3){let _=y+0,S=y+1,A=y+2;h.push(_,S,S,A,A,_)}}else return;let m=new(xh(h)?mo:uo)(h,1);m.version=x;let u=r.get(d);u&&e.remove(u),r.set(d,m)}function f(d){let h=r.get(d);if(h){let p=d.index;p!==null&&h.version<p.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:f}}function Ky(n,e,t){let i;function s(h){i=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function l(h,p){n.drawElements(i,p,r,h*a),t.update(p,i,1)}function c(h,p,g){g!==0&&(n.drawElementsInstanced(i,p,r,h*a,g),t.update(p,i,g))}function f(h,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,h,0,g);let m=0;for(let u=0;u<g;u++)m+=p[u];t.update(m,i,1)}function d(h,p,g,x){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<h.length;u++)c(h[u]/a,p[u],x[u]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,h,0,x,0,g);let u=0;for(let v=0;v<g;v++)u+=p[v]*x[v];t.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f,this.renderMultiDrawInstances=d}function Qy(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ot("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function ew(n,e,t){let i=new WeakMap,s=new Ht;function r(a,o,l){let c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=f!==void 0?f.length:0,h=i.get(o);if(h===void 0||h.count!==d){let M=function(){A.dispose(),i.delete(o),o.removeEventListener("dispose",M)};h!==void 0&&h.texture.dispose();let p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],y=0;p===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let w=o.attributes.position.count*y,_=1;w>e.maxTextureSize&&(_=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let S=new Float32Array(w*_*4*d),A=new ho(S,w,_,d);A.type=li,A.needsUpdate=!0;let P=y*4;for(let E=0;E<d;E++){let I=m[E],T=u[E],R=v[E],U=w*_*4*E;for(let L=0;L<I.count;L++){let B=L*P;p===!0&&(s.fromBufferAttribute(I,L),S[U+B+0]=s.x,S[U+B+1]=s.y,S[U+B+2]=s.z,S[U+B+3]=0),g===!0&&(s.fromBufferAttribute(T,L),S[U+B+4]=s.x,S[U+B+5]=s.y,S[U+B+6]=s.z,S[U+B+7]=0),x===!0&&(s.fromBufferAttribute(R,L),S[U+B+8]=s.x,S[U+B+9]=s.y,S[U+B+10]=s.z,S[U+B+11]=R.itemSize===4?s.w:1)}}h={count:d,texture:A,size:new Ce(w,_)},i.set(o,h),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];let g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function tw(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,f=l.geometry,d=e.get(l,f);if(s.get(d)!==c&&(e.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let h=l.skeleton;s.get(h)!==c&&(h.update(),s.set(h,c))}return d}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var nw={[nh]:"LINEAR_TONE_MAPPING",[ih]:"REINHARD_TONE_MAPPING",[sh]:"CINEON_TONE_MAPPING",[Ii]:"ACES_FILMIC_TONE_MAPPING",[ah]:"AGX_TONE_MAPPING",[oh]:"NEUTRAL_TONE_MAPPING",[rh]:"CUSTOM_TONE_MAPPING"};function iw(n,e,t,i,s){let r=new Vn(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new Vn(e,t,{type:qi,depthBuffer:!1,stencilBuffer:!1}),o=new st;o.setAttribute("position",new He([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new He([0,2,0,0,2,0],2));let l=new oc({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),c=new ct(o,l),f=new xa(-1,1,1,-1,0,1),d=null,h=null,p=!1,g,x=null,m=[],u=!1;this.setSize=function(v,y){r.setSize(v,y),a.setSize(v,y);for(let w=0;w<m.length;w++){let _=m[w];_.setSize&&_.setSize(v,y)}},this.setEffects=function(v){m=v,u=m.length>0&&m[0].isRenderPass===!0;let y=r.width,w=r.height;for(let _=0;_<m.length;_++){let S=m[_];S.setSize&&S.setSize(y,w)}},this.begin=function(v,y){if(p||v.toneMapping===Ci&&m.length===0)return!1;if(x=y,y!==null){let w=y.width,_=y.height;(r.width!==w||r.height!==_)&&this.setSize(w,_)}return u===!1&&v.setRenderTarget(r),g=v.toneMapping,v.toneMapping=Ci,!0},this.hasRenderPass=function(){return u},this.end=function(v,y){v.toneMapping=g,p=!0;let w=r,_=a;for(let S=0;S<m.length;S++){let A=m[S];if(A.enabled!==!1&&(A.render(v,_,w,y),A.needsSwap!==!1)){let P=w;w=_,_=P}}if(d!==v.outputColorSpace||h!==v.toneMapping){d=v.outputColorSpace,h=v.toneMapping,l.defines={},Tt.getTransfer(d)===Dt&&(l.defines.SRGB_TRANSFER="");let S=nw[h];S&&(l.defines[S]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=w.texture,v.setRenderTarget(x),v.render(c,f),x=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var Fm=new Sn,Ph=new Ds(1,1),Um=new ho,Om=new Zl,zm=new xo,vm=[],ym=[],wm=new Float32Array(16),bm=new Float32Array(9),_m=new Float32Array(4);function Sa(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=vm[s];if(r===void 0&&(r=new Float32Array(s),vm[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function sn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function rn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Sd(n,e){let t=ym[e];t===void 0&&(t=new Int32Array(e),ym[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function sw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function rw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;n.uniform2fv(this.addr,e),rn(t,e)}}function aw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(sn(t,e))return;n.uniform3fv(this.addr,e),rn(t,e)}}function ow(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;n.uniform4fv(this.addr,e),rn(t,e)}}function lw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(sn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,i))return;_m.set(i),n.uniformMatrix2fv(this.addr,!1,_m),rn(t,i)}}function cw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(sn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,i))return;bm.set(i),n.uniformMatrix3fv(this.addr,!1,bm),rn(t,i)}}function dw(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(sn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),rn(t,e)}else{if(sn(t,i))return;wm.set(i),n.uniformMatrix4fv(this.addr,!1,wm),rn(t,i)}}function fw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function hw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;n.uniform2iv(this.addr,e),rn(t,e)}}function pw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(sn(t,e))return;n.uniform3iv(this.addr,e),rn(t,e)}}function uw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;n.uniform4iv(this.addr,e),rn(t,e)}}function mw(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function gw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(sn(t,e))return;n.uniform2uiv(this.addr,e),rn(t,e)}}function xw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(sn(t,e))return;n.uniform3uiv(this.addr,e),rn(t,e)}}function vw(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(sn(t,e))return;n.uniform4uiv(this.addr,e),rn(t,e)}}function yw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Ph.compareFunction=t.isReversedDepthBuffer()?yd:vd,r=Ph):r=Fm,t.setTexture2D(e||r,s)}function ww(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Om,s)}function bw(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||zm,s)}function _w(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Um,s)}function Mw(n){switch(n){case 5126:return sw;case 35664:return rw;case 35665:return aw;case 35666:return ow;case 35674:return lw;case 35675:return cw;case 35676:return dw;case 5124:case 35670:return fw;case 35667:case 35671:return hw;case 35668:case 35672:return pw;case 35669:case 35673:return uw;case 5125:return mw;case 36294:return gw;case 36295:return xw;case 36296:return vw;case 35678:case 36198:case 36298:case 36306:case 35682:return yw;case 35679:case 36299:case 36307:return ww;case 35680:case 36300:case 36308:case 36293:return bw;case 36289:case 36303:case 36311:case 36292:return _w}}function Sw(n,e){n.uniform1fv(this.addr,e)}function Ew(n,e){let t=Sa(e,this.size,2);n.uniform2fv(this.addr,t)}function Tw(n,e){let t=Sa(e,this.size,3);n.uniform3fv(this.addr,t)}function Aw(n,e){let t=Sa(e,this.size,4);n.uniform4fv(this.addr,t)}function Rw(n,e){let t=Sa(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function Cw(n,e){let t=Sa(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Iw(n,e){let t=Sa(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Pw(n,e){n.uniform1iv(this.addr,e)}function kw(n,e){n.uniform2iv(this.addr,e)}function Lw(n,e){n.uniform3iv(this.addr,e)}function Dw(n,e){n.uniform4iv(this.addr,e)}function Nw(n,e){n.uniform1uiv(this.addr,e)}function Fw(n,e){n.uniform2uiv(this.addr,e)}function Uw(n,e){n.uniform3uiv(this.addr,e)}function Ow(n,e){n.uniform4uiv(this.addr,e)}function zw(n,e,t){let i=this.cache,s=e.length,r=Sd(t,s);sn(i,r)||(n.uniform1iv(this.addr,r),rn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=Ph:a=Fm;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Bw(n,e,t){let i=this.cache,s=e.length,r=Sd(t,s);sn(i,r)||(n.uniform1iv(this.addr,r),rn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Om,r[a])}function Hw(n,e,t){let i=this.cache,s=e.length,r=Sd(t,s);sn(i,r)||(n.uniform1iv(this.addr,r),rn(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||zm,r[a])}function Vw(n,e,t){let i=this.cache,s=e.length,r=Sd(t,s);sn(i,r)||(n.uniform1iv(this.addr,r),rn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Um,r[a])}function Gw(n){switch(n){case 5126:return Sw;case 35664:return Ew;case 35665:return Tw;case 35666:return Aw;case 35674:return Rw;case 35675:return Cw;case 35676:return Iw;case 5124:case 35670:return Pw;case 35667:case 35671:return kw;case 35668:case 35672:return Lw;case 35669:case 35673:return Dw;case 5125:return Nw;case 36294:return Fw;case 36295:return Uw;case 36296:return Ow;case 35678:case 36198:case 36298:case 36306:case 35682:return zw;case 35679:case 36299:case 36307:return Bw;case 35680:case 36300:case 36308:case 36293:return Hw;case 36289:case 36303:case 36311:case 36292:return Vw}}var kh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Mw(t.type)}},Lh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Gw(t.type)}},Dh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},Ch=/(\w+)(\])?(\[|\.)?/g;function Mm(n,e){n.seq.push(e),n.map[e.id]=e}function Ww(n,e,t){let i=n.name,s=i.length;for(Ch.lastIndex=0;;){let r=Ch.exec(i),a=Ch.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Mm(t,c===void 0?new kh(o,n,e):new Lh(o,n,e));break}else{let d=t.map[o];d===void 0&&(d=new Dh(o),Mm(t,d)),t=d}}}var Ma=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Ww(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function Sm(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var qw=37297,Xw=0;function $w(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Em=new pt;function Yw(n){Tt._getMatrix(Em,Tt.workingColorSpace,n);let e=`mat3( ${Em.elements.map(t=>t.toFixed(4))} )`;switch(Tt.getTransfer(n)){case co:return[e,"LinearTransferOETF"];case Dt:return[e,"sRGBTransferOETF"];default:return it("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Tm(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+$w(n.getShaderSource(e),o)}else return r}function jw(n,e){let t=Yw(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var Zw={[nh]:"Linear",[ih]:"Reinhard",[sh]:"Cineon",[Ii]:"ACESFilmic",[ah]:"AgX",[oh]:"Neutral",[rh]:"Custom"};function Jw(n,e){let t=Zw[e];return t===void 0?(it("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var bd=new H;function Kw(){Tt.getLuminanceCoefficients(bd);let n=bd.x.toFixed(4),e=bd.y.toFixed(4),t=bd.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Qw(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Zo).join(`
`)}function eb(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function tb(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Zo(n){return n!==""}function Am(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Rm(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var nb=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nh(n){return n.replace(nb,sb)}var ib=new Map;function sb(n,e){let t=mt[e];if(t===void 0){let i=ib.get(e);if(i!==void 0)t=mt[i],it('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Nh(t)}var rb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Cm(n){return n.replace(rb,ab)}function ab(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Im(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var ob={[yr]:"SHADOWMAP_TYPE_PCF",[ya]:"SHADOWMAP_TYPE_VSM"};function lb(n){return ob[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var cb={[Os]:"ENVMAP_TYPE_CUBE",[wr]:"ENVMAP_TYPE_CUBE",[Ho]:"ENVMAP_TYPE_CUBE_UV"};function db(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":cb[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var fb={[wr]:"ENVMAP_MODE_REFRACTION"};function hb(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":fb[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var pb={[th]:"ENVMAP_BLENDING_MULTIPLY",[$u]:"ENVMAP_BLENDING_MIX",[Yu]:"ENVMAP_BLENDING_ADD"};function ub(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":pb[n.combine]||"ENVMAP_BLENDING_NONE"}function mb(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function gb(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=lb(t),c=db(t),f=hb(t),d=ub(t),h=mb(t),p=Qw(t),g=eb(r),x=s.createProgram(),m,u,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Zo).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Zo).join(`
`),u.length>0&&(u+=`
`)):(m=[Im(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Zo).join(`
`),u=[Im(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+f:"",t.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ci?"#define TONE_MAPPING":"",t.toneMapping!==Ci?mt.tonemapping_pars_fragment:"",t.toneMapping!==Ci?Jw("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",mt.colorspace_pars_fragment,jw("linearToOutputTexel",t.outputColorSpace),Kw(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Zo).join(`
`)),a=Nh(a),a=Am(a,t),a=Rm(a,t),o=Nh(o),o=Am(o,t),o=Rm(o,t),a=Cm(a),o=Cm(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",t.glslVersion===gh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===gh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let y=v+m+a,w=v+u+o,_=Sm(s,s.VERTEX_SHADER,y),S=Sm(s,s.FRAGMENT_SHADER,w);s.attachShader(x,_),s.attachShader(x,S),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function A(I){if(n.debug.checkShaderErrors){let T=s.getProgramInfoLog(x)||"",R=s.getShaderInfoLog(_)||"",U=s.getShaderInfoLog(S)||"",L=T.trim(),B=R.trim(),N=U.trim(),V=!0,ae=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,_,S);else{let re=Tm(s,_,"vertex"),ie=Tm(s,S,"fragment");ot("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+L+`
`+re+`
`+ie)}else L!==""?it("WebGLProgram: Program Info Log:",L):(B===""||N==="")&&(ae=!1);ae&&(I.diagnostics={runnable:V,programLog:L,vertexShader:{log:B,prefix:m},fragmentShader:{log:N,prefix:u}})}s.deleteShader(_),s.deleteShader(S),P=new Ma(s,x),M=tb(s,x)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(x,qw)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Xw++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=_,this.fragmentShader=S,this}var xb=0,Fh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Uh(e),t.set(e,i)),i}},Uh=class{constructor(e){this.id=xb++,this.code=e,this.usedTimes=0}};function vb(n,e,t,i,s,r,a){let o=new po,l=new Fh,c=new Set,f=[],d=new Map,h=s.logarithmicDepthBuffer,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,E,I,T,R){let U=T.fog,L=R.geometry,B=M.isMeshStandardMaterial?T.environment:null,N=(M.isMeshStandardMaterial?t:e).get(M.envMap||B),V=N&&N.mapping===Ho?N.image.height:null,ae=g[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&it("WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));let re=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,ie=re!==void 0?re.length:0,ee=0;L.morphAttributes.position!==void 0&&(ee=1),L.morphAttributes.normal!==void 0&&(ee=2),L.morphAttributes.color!==void 0&&(ee=3);let ce,Pe,Ue,de;if(ae){let ft=$i[ae];ce=ft.vertexShader,Pe=ft.fragmentShader}else ce=M.vertexShader,Pe=M.fragmentShader,l.update(M),Ue=l.getVertexShaderID(M),de=l.getFragmentShaderID(M);let be=n.getRenderTarget(),$=n.state.buffers.depth.getReversed(),q=R.isInstancedMesh===!0,K=R.isBatchedMesh===!0,oe=!!M.map,Y=!!M.matcap,se=!!N,W=!!M.aoMap,Z=!!M.lightMap,pe=!!M.bumpMap,ge=!!M.normalMap,z=!!M.displacementMap,De=!!M.emissiveMap,X=!!M.metalnessMap,ne=!!M.roughnessMap,ue=M.anisotropy>0,k=M.clearcoat>0,C=M.dispersion>0,G=M.iridescence>0,fe=M.sheen>0,we=M.transmission>0,he=ue&&!!M.anisotropyMap,Ne=k&&!!M.clearcoatMap,Ie=k&&!!M.clearcoatNormalMap,Oe=k&&!!M.clearcoatRoughnessMap,$e=G&&!!M.iridescenceMap,Ee=G&&!!M.iridescenceThicknessMap,Ae=fe&&!!M.sheenColorMap,ze=fe&&!!M.sheenRoughnessMap,Xe=!!M.specularMap,Te=!!M.specularColorMap,je=!!M.specularIntensityMap,j=we&&!!M.transmissionMap,Se=we&&!!M.thicknessMap,_e=!!M.gradientMap,Le=!!M.alphaMap,J=M.alphaTest>0,le=!!M.alphaHash,ve=!!M.extensions,Ge=Ci;M.toneMapped&&(be===null||be.isXRRenderTarget===!0)&&(Ge=n.toneMapping);let at={shaderID:ae,shaderType:M.type,shaderName:M.name,vertexShader:ce,fragmentShader:Pe,defines:M.defines,customVertexShaderID:Ue,customFragmentShaderID:de,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:K,batchingColor:K&&R._colorsTexture!==null,instancing:q,instancingColor:q&&R.instanceColor!==null,instancingMorph:q&&R.morphTexture!==null,outputColorSpace:be===null?n.outputColorSpace:be.isXRRenderTarget===!0?be.texture.colorSpace:hr,alphaToCoverage:!!M.alphaToCoverage,map:oe,matcap:Y,envMap:se,envMapMode:se&&N.mapping,envMapCubeUVHeight:V,aoMap:W,lightMap:Z,bumpMap:pe,normalMap:ge,displacementMap:z,emissiveMap:De,normalMapObjectSpace:ge&&M.normalMapType===Ju,normalMapTangentSpace:ge&&M.normalMapType===mh,metalnessMap:X,roughnessMap:ne,anisotropy:ue,anisotropyMap:he,clearcoat:k,clearcoatMap:Ne,clearcoatNormalMap:Ie,clearcoatRoughnessMap:Oe,dispersion:C,iridescence:G,iridescenceMap:$e,iridescenceThicknessMap:Ee,sheen:fe,sheenColorMap:Ae,sheenRoughnessMap:ze,specularMap:Xe,specularColorMap:Te,specularIntensityMap:je,transmission:we,transmissionMap:j,thicknessMap:Se,gradientMap:_e,opaque:M.transparent===!1&&M.blending===dr&&M.alphaToCoverage===!1,alphaMap:Le,alphaTest:J,alphaHash:le,combine:M.combine,mapUv:oe&&x(M.map.channel),aoMapUv:W&&x(M.aoMap.channel),lightMapUv:Z&&x(M.lightMap.channel),bumpMapUv:pe&&x(M.bumpMap.channel),normalMapUv:ge&&x(M.normalMap.channel),displacementMapUv:z&&x(M.displacementMap.channel),emissiveMapUv:De&&x(M.emissiveMap.channel),metalnessMapUv:X&&x(M.metalnessMap.channel),roughnessMapUv:ne&&x(M.roughnessMap.channel),anisotropyMapUv:he&&x(M.anisotropyMap.channel),clearcoatMapUv:Ne&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:Ie&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Oe&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:$e&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ae&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:ze&&x(M.sheenRoughnessMap.channel),specularMapUv:Xe&&x(M.specularMap.channel),specularColorMapUv:Te&&x(M.specularColorMap.channel),specularIntensityMapUv:je&&x(M.specularIntensityMap.channel),transmissionMapUv:j&&x(M.transmissionMap.channel),thicknessMapUv:Se&&x(M.thicknessMap.channel),alphaMapUv:Le&&x(M.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(ge||ue),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!L.attributes.uv&&(oe||Le),fog:!!U,useFog:M.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:$,skinning:R.isSkinnedMesh===!0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:ee,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ge,decodeVideoTexture:oe&&M.map.isVideoTexture===!0&&Tt.getTransfer(M.map.colorSpace)===Dt,decodeVideoTextureEmissive:De&&M.emissiveMap.isVideoTexture===!0&&Tt.getTransfer(M.emissiveMap.colorSpace)===Dt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Nt,flipSided:M.side===un,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:ve&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ve&&M.extensions.multiDraw===!0||K)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return at.vertexUv1s=c.has(1),at.vertexUv2s=c.has(2),at.vertexUv3s=c.has(3),c.clear(),at}function u(M){let E=[];if(M.shaderID?E.push(M.shaderID):(E.push(M.customVertexShaderID),E.push(M.customFragmentShaderID)),M.defines!==void 0)for(let I in M.defines)E.push(I),E.push(M.defines[I]);return M.isRawShaderMaterial===!1&&(v(E,M),y(E,M),E.push(n.outputColorSpace)),E.push(M.customProgramCacheKey),E.join()}function v(M,E){M.push(E.precision),M.push(E.outputColorSpace),M.push(E.envMapMode),M.push(E.envMapCubeUVHeight),M.push(E.mapUv),M.push(E.alphaMapUv),M.push(E.lightMapUv),M.push(E.aoMapUv),M.push(E.bumpMapUv),M.push(E.normalMapUv),M.push(E.displacementMapUv),M.push(E.emissiveMapUv),M.push(E.metalnessMapUv),M.push(E.roughnessMapUv),M.push(E.anisotropyMapUv),M.push(E.clearcoatMapUv),M.push(E.clearcoatNormalMapUv),M.push(E.clearcoatRoughnessMapUv),M.push(E.iridescenceMapUv),M.push(E.iridescenceThicknessMapUv),M.push(E.sheenColorMapUv),M.push(E.sheenRoughnessMapUv),M.push(E.specularMapUv),M.push(E.specularColorMapUv),M.push(E.specularIntensityMapUv),M.push(E.transmissionMapUv),M.push(E.thicknessMapUv),M.push(E.combine),M.push(E.fogExp2),M.push(E.sizeAttenuation),M.push(E.morphTargetsCount),M.push(E.morphAttributeCount),M.push(E.numDirLights),M.push(E.numPointLights),M.push(E.numSpotLights),M.push(E.numSpotLightMaps),M.push(E.numHemiLights),M.push(E.numRectAreaLights),M.push(E.numDirLightShadows),M.push(E.numPointLightShadows),M.push(E.numSpotLightShadows),M.push(E.numSpotLightShadowsWithMaps),M.push(E.numLightProbes),M.push(E.shadowMapType),M.push(E.toneMapping),M.push(E.numClippingPlanes),M.push(E.numClipIntersection),M.push(E.depthPacking)}function y(M,E){o.disableAll(),E.instancing&&o.enable(0),E.instancingColor&&o.enable(1),E.instancingMorph&&o.enable(2),E.matcap&&o.enable(3),E.envMap&&o.enable(4),E.normalMapObjectSpace&&o.enable(5),E.normalMapTangentSpace&&o.enable(6),E.clearcoat&&o.enable(7),E.iridescence&&o.enable(8),E.alphaTest&&o.enable(9),E.vertexColors&&o.enable(10),E.vertexAlphas&&o.enable(11),E.vertexUv1s&&o.enable(12),E.vertexUv2s&&o.enable(13),E.vertexUv3s&&o.enable(14),E.vertexTangents&&o.enable(15),E.anisotropy&&o.enable(16),E.alphaHash&&o.enable(17),E.batching&&o.enable(18),E.dispersion&&o.enable(19),E.batchingColor&&o.enable(20),E.gradientMap&&o.enable(21),M.push(o.mask),o.disableAll(),E.fog&&o.enable(0),E.useFog&&o.enable(1),E.flatShading&&o.enable(2),E.logarithmicDepthBuffer&&o.enable(3),E.reversedDepthBuffer&&o.enable(4),E.skinning&&o.enable(5),E.morphTargets&&o.enable(6),E.morphNormals&&o.enable(7),E.morphColors&&o.enable(8),E.premultipliedAlpha&&o.enable(9),E.shadowMapEnabled&&o.enable(10),E.doubleSided&&o.enable(11),E.flipSided&&o.enable(12),E.useDepthPacking&&o.enable(13),E.dithering&&o.enable(14),E.transmission&&o.enable(15),E.sheen&&o.enable(16),E.opaque&&o.enable(17),E.pointsUvs&&o.enable(18),E.decodeVideoTexture&&o.enable(19),E.decodeVideoTextureEmissive&&o.enable(20),E.alphaToCoverage&&o.enable(21),M.push(o.mask)}function w(M){let E=g[M.type],I;if(E){let T=$i[E];I=om.clone(T.uniforms)}else I=M.uniforms;return I}function _(M,E){let I=d.get(E);return I!==void 0?++I.usedTimes:(I=new gb(n,E,M,r),f.push(I),d.set(E,I)),I}function S(M){if(--M.usedTimes===0){let E=f.indexOf(M);f[E]=f[f.length-1],f.pop(),d.delete(M.cacheKey),M.destroy()}}function A(M){l.remove(M)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:w,acquireProgram:_,releaseProgram:S,releaseShaderCache:A,programs:f,dispose:P}}function yb(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function wb(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Pm(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function km(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(d,h,p,g,x,m){let u=n[e];return u===void 0?(u={id:d.id,object:d,geometry:h,material:p,groupOrder:g,renderOrder:d.renderOrder,z:x,group:m},n[e]=u):(u.id=d.id,u.object=d,u.geometry=h,u.material=p,u.groupOrder=g,u.renderOrder=d.renderOrder,u.z=x,u.group=m),e++,u}function o(d,h,p,g,x,m){let u=a(d,h,p,g,x,m);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(d,h,p,g,x,m){let u=a(d,h,p,g,x,m);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(d,h){t.length>1&&t.sort(d||wb),i.length>1&&i.sort(h||Pm),s.length>1&&s.sort(h||Pm)}function f(){for(let d=e,h=n.length;d<h;d++){let p=n[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:f,sort:c}}function bb(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new km,n.set(i,[a])):s>=r.length?(a=new km,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function _b(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new H,color:new Ze};break;case"SpotLight":t={position:new H,direction:new H,color:new Ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new H,color:new Ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new H,skyColor:new Ze,groundColor:new Ze};break;case"RectAreaLight":t={color:new Ze,position:new H,halfWidth:new H,halfHeight:new H};break}return n[e.id]=t,t}}}function Mb(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Sb=0;function Eb(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Tb(n){let e=new _b,t=Mb(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new H);let s=new H,r=new yt,a=new yt;function o(c){let f=0,d=0,h=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let p=0,g=0,x=0,m=0,u=0,v=0,y=0,w=0,_=0,S=0,A=0;c.sort(Eb);for(let M=0,E=c.length;M<E;M++){let I=c[M],T=I.color,R=I.intensity,U=I.distance,L=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===br?L=I.shadow.map.texture:L=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)f+=T.r*R,d+=T.g*R,h+=T.b*R;else if(I.isLightProbe){for(let B=0;B<9;B++)i.probe[B].addScaledVector(I.sh.coefficients[B],R);A++}else if(I.isDirectionalLight){let B=e.get(I);if(B.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let N=I.shadow,V=t.get(I);V.shadowIntensity=N.intensity,V.shadowBias=N.bias,V.shadowNormalBias=N.normalBias,V.shadowRadius=N.radius,V.shadowMapSize=N.mapSize,i.directionalShadow[p]=V,i.directionalShadowMap[p]=L,i.directionalShadowMatrix[p]=I.shadow.matrix,v++}i.directional[p]=B,p++}else if(I.isSpotLight){let B=e.get(I);B.position.setFromMatrixPosition(I.matrixWorld),B.color.copy(T).multiplyScalar(R),B.distance=U,B.coneCos=Math.cos(I.angle),B.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),B.decay=I.decay,i.spot[x]=B;let N=I.shadow;if(I.map&&(i.spotLightMap[_]=I.map,_++,N.updateMatrices(I),I.castShadow&&S++),i.spotLightMatrix[x]=N.matrix,I.castShadow){let V=t.get(I);V.shadowIntensity=N.intensity,V.shadowBias=N.bias,V.shadowNormalBias=N.normalBias,V.shadowRadius=N.radius,V.shadowMapSize=N.mapSize,i.spotShadow[x]=V,i.spotShadowMap[x]=L,w++}x++}else if(I.isRectAreaLight){let B=e.get(I);B.color.copy(T).multiplyScalar(R),B.halfWidth.set(I.width*.5,0,0),B.halfHeight.set(0,I.height*.5,0),i.rectArea[m]=B,m++}else if(I.isPointLight){let B=e.get(I);if(B.color.copy(I.color).multiplyScalar(I.intensity),B.distance=I.distance,B.decay=I.decay,I.castShadow){let N=I.shadow,V=t.get(I);V.shadowIntensity=N.intensity,V.shadowBias=N.bias,V.shadowNormalBias=N.normalBias,V.shadowRadius=N.radius,V.shadowMapSize=N.mapSize,V.shadowCameraNear=N.camera.near,V.shadowCameraFar=N.camera.far,i.pointShadow[g]=V,i.pointShadowMap[g]=L,i.pointShadowMatrix[g]=I.shadow.matrix,y++}i.point[g]=B,g++}else if(I.isHemisphereLight){let B=e.get(I);B.skyColor.copy(I.color).multiplyScalar(R),B.groundColor.copy(I.groundColor).multiplyScalar(R),i.hemi[u]=B,u++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ve.LTC_FLOAT_1,i.rectAreaLTC2=Ve.LTC_FLOAT_2):(i.rectAreaLTC1=Ve.LTC_HALF_1,i.rectAreaLTC2=Ve.LTC_HALF_2)),i.ambient[0]=f,i.ambient[1]=d,i.ambient[2]=h;let P=i.hash;(P.directionalLength!==p||P.pointLength!==g||P.spotLength!==x||P.rectAreaLength!==m||P.hemiLength!==u||P.numDirectionalShadows!==v||P.numPointShadows!==y||P.numSpotShadows!==w||P.numSpotMaps!==_||P.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=x,i.rectArea.length=m,i.point.length=g,i.hemi.length=u,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=w,i.spotShadowMap.length=w,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=w+_-S,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=A,P.directionalLength=p,P.pointLength=g,P.spotLength=x,P.rectAreaLength=m,P.hemiLength=u,P.numDirectionalShadows=v,P.numPointShadows=y,P.numSpotShadows=w,P.numSpotMaps=_,P.numLightProbes=A,i.version=Sb++)}function l(c,f){let d=0,h=0,p=0,g=0,x=0,m=f.matrixWorldInverse;for(let u=0,v=c.length;u<v;u++){let y=c[u];if(y.isDirectionalLight){let w=i.directional[d];w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),d++}else if(y.isSpotLight){let w=i.spot[p];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let w=i.rectArea[g];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(m),a.identity(),r.copy(y.matrixWorld),r.premultiply(m),a.extractRotation(r),w.halfWidth.set(y.width*.5,0,0),w.halfHeight.set(0,y.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),g++}else if(y.isPointLight){let w=i.point[h];w.position.setFromMatrixPosition(y.matrixWorld),w.position.applyMatrix4(m),h++}else if(y.isHemisphereLight){let w=i.hemi[x];w.direction.setFromMatrixPosition(y.matrixWorld),w.direction.transformDirection(m),x++}}}return{setup:o,setupView:l,state:i}}function Lm(n){let e=new Tb(n),t=[],i=[];function s(f){c.camera=f,t.length=0,i.length=0}function r(f){t.push(f)}function a(f){i.push(f)}function o(){e.setup(t)}function l(f){e.setupView(t,f)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Ab(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Lm(n),e.set(s,[o])):r>=a.length?(o=new Lm(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Rb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Cb=`uniform sampler2D shadow_pass;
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
}`,Ib=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],Pb=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],Dm=new yt,jo=new H,Ih=new H;function kb(n,e,t){let i=new ha,s=new Ce,r=new Ce,a=new Ht,o=new lc,l=new cc,c={},f=t.maxTextureSize,d={[os]:un,[un]:os,[Nt]:Nt},h=new Ot({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ce},radius:{value:4}},vertexShader:Rb,fragmentShader:Cb}),p=h.clone();p.defines.HORIZONTAL_PASS=1;let g=new st;g.setAttribute("position",new pn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ct(g,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=yr;let u=this.type;this.render=function(S,A,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;S.type===va&&(it("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),S.type=yr);let M=n.getRenderTarget(),E=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),T=n.state;T.setBlending(Gi),T.buffers.depth.getReversed()===!0?T.buffers.color.setClear(0,0,0,0):T.buffers.color.setClear(1,1,1,1),T.buffers.depth.setTest(!0),T.setScissorTest(!1);let R=u!==this.type;R&&A.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(L=>L.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,L=S.length;U<L;U++){let B=S[U],N=B.shadow;if(N===void 0){it("WebGLShadowMap:",B,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;s.copy(N.mapSize);let V=N.getFrameExtents();if(s.multiply(V),r.copy(N.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/V.x),s.x=r.x*V.x,N.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/V.y),s.y=r.y*V.y,N.mapSize.y=r.y)),N.map===null||R===!0){if(N.map!==null&&(N.map.depthTexture!==null&&(N.map.depthTexture.dispose(),N.map.depthTexture=null),N.map.dispose()),this.type===ya){if(B.isPointLight){it("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}N.map=new Vn(s.x,s.y,{format:br,type:qi,minFilter:jt,magFilter:jt,generateMipmaps:!1}),N.map.texture.name=B.name+".shadowMap",N.map.depthTexture=new Ds(s.x,s.y,li),N.map.depthTexture.name=B.name+".shadowMapDepth",N.map.depthTexture.format=Hi,N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=cn,N.map.depthTexture.magFilter=cn}else{B.isPointLight?(N.map=new vo(s.x),N.map.depthTexture=new ec(s.x,Pi)):(N.map=new Vn(s.x,s.y),N.map.depthTexture=new Ds(s.x,s.y,Pi)),N.map.depthTexture.name=B.name+".shadowMap",N.map.depthTexture.format=Hi;let re=n.state.buffers.depth.getReversed();this.type===yr?(N.map.depthTexture.compareFunction=re?yd:vd,N.map.depthTexture.minFilter=jt,N.map.depthTexture.magFilter=jt):(N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=cn,N.map.depthTexture.magFilter=cn)}N.camera.updateProjectionMatrix()}let ae=N.map.isWebGLCubeRenderTarget?6:1;for(let re=0;re<ae;re++){if(N.map.isWebGLCubeRenderTarget)n.setRenderTarget(N.map,re),n.clear();else{re===0&&(n.setRenderTarget(N.map),n.clear());let ie=N.getViewport(re);a.set(r.x*ie.x,r.y*ie.y,r.x*ie.z,r.y*ie.w),T.viewport(a)}if(B.isPointLight){let ie=N.camera,ee=N.matrix,ce=B.distance||ie.far;ce!==ie.far&&(ie.far=ce,ie.updateProjectionMatrix()),jo.setFromMatrixPosition(B.matrixWorld),ie.position.copy(jo),Ih.copy(ie.position),Ih.add(Ib[re]),ie.up.copy(Pb[re]),ie.lookAt(Ih),ie.updateMatrixWorld(),ee.makeTranslation(-jo.x,-jo.y,-jo.z),Dm.multiplyMatrices(ie.projectionMatrix,ie.matrixWorldInverse),N._frustum.setFromProjectionMatrix(Dm,ie.coordinateSystem,ie.reversedDepth)}else N.updateMatrices(B);i=N.getFrustum(),w(A,P,N.camera,B,this.type)}N.isPointLightShadow!==!0&&this.type===ya&&v(N,P),N.needsUpdate=!1}u=this.type,m.needsUpdate=!1,n.setRenderTarget(M,E,I)};function v(S,A){let P=e.update(x);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Vn(s.x,s.y,{format:br,type:qi})),h.uniforms.shadow_pass.value=S.map.depthTexture,h.uniforms.resolution.value=S.mapSize,h.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(A,null,P,h,x,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(A,null,P,p,x,null)}function y(S,A,P,M){let E=null,I=P.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(I!==void 0)E=I;else if(E=P.isPointLight===!0?l:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let T=E.uuid,R=A.uuid,U=c[T];U===void 0&&(U={},c[T]=U);let L=U[R];L===void 0&&(L=E.clone(),U[R]=L,A.addEventListener("dispose",_)),E=L}if(E.visible=A.visible,E.wireframe=A.wireframe,M===ya?E.side=A.shadowSide!==null?A.shadowSide:A.side:E.side=A.shadowSide!==null?A.shadowSide:d[A.side],E.alphaMap=A.alphaMap,E.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,E.map=A.map,E.clipShadows=A.clipShadows,E.clippingPlanes=A.clippingPlanes,E.clipIntersection=A.clipIntersection,E.displacementMap=A.displacementMap,E.displacementScale=A.displacementScale,E.displacementBias=A.displacementBias,E.wireframeLinewidth=A.wireframeLinewidth,E.linewidth=A.linewidth,P.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let T=n.properties.get(E);T.light=P}return E}function w(S,A,P,M,E){if(S.visible===!1)return;if(S.layers.test(A.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&E===ya)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,S.matrixWorld);let R=e.update(S),U=S.material;if(Array.isArray(U)){let L=R.groups;for(let B=0,N=L.length;B<N;B++){let V=L[B],ae=U[V.materialIndex];if(ae&&ae.visible){let re=y(S,ae,M,E);S.onBeforeShadow(n,S,A,P,R,re,V),n.renderBufferDirect(P,null,R,re,S,V),S.onAfterShadow(n,S,A,P,R,re,V)}}}else if(U.visible){let L=y(S,U,M,E);S.onBeforeShadow(n,S,A,P,R,L,null),n.renderBufferDirect(P,null,R,L,S,null),S.onAfterShadow(n,S,A,P,R,L,null)}}let T=S.children;for(let R=0,U=T.length;R<U;R++)w(T[R],A,P,M,E)}function _(S){S.target.removeEventListener("dispose",_);for(let P in c){let M=c[P],E=S.target.uuid;E in M&&(M[E].dispose(),delete M[E])}}}var Lb={[Sc]:Ec,[Tc]:Cc,[Ac]:Ic,[fr]:Rc,[Ec]:Sc,[Cc]:Tc,[Ic]:Ac,[Rc]:fr};function Db(n,e){function t(){let j=!1,Se=new Ht,_e=null,Le=new Ht(0,0,0,0);return{setMask:function(J){_e!==J&&!j&&(n.colorMask(J,J,J,J),_e=J)},setLocked:function(J){j=J},setClear:function(J,le,ve,Ge,at){at===!0&&(J*=Ge,le*=Ge,ve*=Ge),Se.set(J,le,ve,Ge),Le.equals(Se)===!1&&(n.clearColor(J,le,ve,Ge),Le.copy(Se))},reset:function(){j=!1,_e=null,Le.set(-1,0,0,0)}}}function i(){let j=!1,Se=!1,_e=null,Le=null,J=null;return{setReversed:function(le){if(Se!==le){let ve=e.get("EXT_clip_control");le?ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.ZERO_TO_ONE_EXT):ve.clipControlEXT(ve.LOWER_LEFT_EXT,ve.NEGATIVE_ONE_TO_ONE_EXT),Se=le;let Ge=J;J=null,this.setClear(Ge)}},getReversed:function(){return Se},setTest:function(le){le?be(n.DEPTH_TEST):$(n.DEPTH_TEST)},setMask:function(le){_e!==le&&!j&&(n.depthMask(le),_e=le)},setFunc:function(le){if(Se&&(le=Lb[le]),Le!==le){switch(le){case Sc:n.depthFunc(n.NEVER);break;case Ec:n.depthFunc(n.ALWAYS);break;case Tc:n.depthFunc(n.LESS);break;case fr:n.depthFunc(n.LEQUAL);break;case Ac:n.depthFunc(n.EQUAL);break;case Rc:n.depthFunc(n.GEQUAL);break;case Cc:n.depthFunc(n.GREATER);break;case Ic:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Le=le}},setLocked:function(le){j=le},setClear:function(le){J!==le&&(Se&&(le=1-le),n.clearDepth(le),J=le)},reset:function(){j=!1,_e=null,Le=null,J=null,Se=!1}}}function s(){let j=!1,Se=null,_e=null,Le=null,J=null,le=null,ve=null,Ge=null,at=null;return{setTest:function(ft){j||(ft?be(n.STENCIL_TEST):$(n.STENCIL_TEST))},setMask:function(ft){Se!==ft&&!j&&(n.stencilMask(ft),Se=ft)},setFunc:function(ft,kt,Vt){(_e!==ft||Le!==kt||J!==Vt)&&(n.stencilFunc(ft,kt,Vt),_e=ft,Le=kt,J=Vt)},setOp:function(ft,kt,Vt){(le!==ft||ve!==kt||Ge!==Vt)&&(n.stencilOp(ft,kt,Vt),le=ft,ve=kt,Ge=Vt)},setLocked:function(ft){j=ft},setClear:function(ft){at!==ft&&(n.clearStencil(ft),at=ft)},reset:function(){j=!1,Se=null,_e=null,Le=null,J=null,le=null,ve=null,Ge=null,at=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,f={},d={},h=new WeakMap,p=[],g=null,x=!1,m=null,u=null,v=null,y=null,w=null,_=null,S=null,A=new Ze(0,0,0),P=0,M=!1,E=null,I=null,T=null,R=null,U=null,L=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,N=0,V=n.getParameter(n.VERSION);V.indexOf("WebGL")!==-1?(N=parseFloat(/^WebGL (\d)/.exec(V)[1]),B=N>=1):V.indexOf("OpenGL ES")!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),B=N>=2);let ae=null,re={},ie=n.getParameter(n.SCISSOR_BOX),ee=n.getParameter(n.VIEWPORT),ce=new Ht().fromArray(ie),Pe=new Ht().fromArray(ee);function Ue(j,Se,_e,Le){let J=new Uint8Array(4),le=n.createTexture();n.bindTexture(j,le),n.texParameteri(j,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(j,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ve=0;ve<_e;ve++)j===n.TEXTURE_3D||j===n.TEXTURE_2D_ARRAY?n.texImage3D(Se,0,n.RGBA,1,1,Le,0,n.RGBA,n.UNSIGNED_BYTE,J):n.texImage2D(Se+ve,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,J);return le}let de={};de[n.TEXTURE_2D]=Ue(n.TEXTURE_2D,n.TEXTURE_2D,1),de[n.TEXTURE_CUBE_MAP]=Ue(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),de[n.TEXTURE_2D_ARRAY]=Ue(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),de[n.TEXTURE_3D]=Ue(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),be(n.DEPTH_TEST),a.setFunc(fr),pe(!1),ge(Kf),be(n.CULL_FACE),W(Gi);function be(j){f[j]!==!0&&(n.enable(j),f[j]=!0)}function $(j){f[j]!==!1&&(n.disable(j),f[j]=!1)}function q(j,Se){return d[j]!==Se?(n.bindFramebuffer(j,Se),d[j]=Se,j===n.DRAW_FRAMEBUFFER&&(d[n.FRAMEBUFFER]=Se),j===n.FRAMEBUFFER&&(d[n.DRAW_FRAMEBUFFER]=Se),!0):!1}function K(j,Se){let _e=p,Le=!1;if(j){_e=h.get(Se),_e===void 0&&(_e=[],h.set(Se,_e));let J=j.textures;if(_e.length!==J.length||_e[0]!==n.COLOR_ATTACHMENT0){for(let le=0,ve=J.length;le<ve;le++)_e[le]=n.COLOR_ATTACHMENT0+le;_e.length=J.length,Le=!0}}else _e[0]!==n.BACK&&(_e[0]=n.BACK,Le=!0);Le&&n.drawBuffers(_e)}function oe(j){return g!==j?(n.useProgram(j),g=j,!0):!1}let Y={[ks]:n.FUNC_ADD,[ku]:n.FUNC_SUBTRACT,[Lu]:n.FUNC_REVERSE_SUBTRACT};Y[Du]=n.MIN,Y[Nu]=n.MAX;let se={[Fu]:n.ZERO,[Uu]:n.ONE,[Ou]:n.SRC_COLOR,[Wl]:n.SRC_ALPHA,[Wu]:n.SRC_ALPHA_SATURATE,[Vu]:n.DST_COLOR,[Bu]:n.DST_ALPHA,[zu]:n.ONE_MINUS_SRC_COLOR,[ql]:n.ONE_MINUS_SRC_ALPHA,[Gu]:n.ONE_MINUS_DST_COLOR,[Hu]:n.ONE_MINUS_DST_ALPHA,[qu]:n.CONSTANT_COLOR,[Xu]:n.ONE_MINUS_CONSTANT_COLOR,[_c]:n.CONSTANT_ALPHA,[Mc]:n.ONE_MINUS_CONSTANT_ALPHA};function W(j,Se,_e,Le,J,le,ve,Ge,at,ft){if(j===Gi){x===!0&&($(n.BLEND),x=!1);return}if(x===!1&&(be(n.BLEND),x=!0),j!==bc){if(j!==m||ft!==M){if((u!==ks||w!==ks)&&(n.blendEquation(n.FUNC_ADD),u=ks,w=ks),ft)switch(j){case dr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Wi:n.blendFunc(n.ONE,n.ONE);break;case Qf:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case eh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ot("WebGLState: Invalid blending: ",j);break}else switch(j){case dr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Wi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Qf:ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case eh:ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ot("WebGLState: Invalid blending: ",j);break}v=null,y=null,_=null,S=null,A.set(0,0,0),P=0,m=j,M=ft}return}J=J||Se,le=le||_e,ve=ve||Le,(Se!==u||J!==w)&&(n.blendEquationSeparate(Y[Se],Y[J]),u=Se,w=J),(_e!==v||Le!==y||le!==_||ve!==S)&&(n.blendFuncSeparate(se[_e],se[Le],se[le],se[ve]),v=_e,y=Le,_=le,S=ve),(Ge.equals(A)===!1||at!==P)&&(n.blendColor(Ge.r,Ge.g,Ge.b,at),A.copy(Ge),P=at),m=j,M=!1}function Z(j,Se){j.side===Nt?$(n.CULL_FACE):be(n.CULL_FACE);let _e=j.side===un;Se&&(_e=!_e),pe(_e),j.blending===dr&&j.transparent===!1?W(Gi):W(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),a.setFunc(j.depthFunc),a.setTest(j.depthTest),a.setMask(j.depthWrite),r.setMask(j.colorWrite);let Le=j.stencilWrite;o.setTest(Le),Le&&(o.setMask(j.stencilWriteMask),o.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),o.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),De(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?be(n.SAMPLE_ALPHA_TO_COVERAGE):$(n.SAMPLE_ALPHA_TO_COVERAGE)}function pe(j){E!==j&&(j?n.frontFace(n.CW):n.frontFace(n.CCW),E=j)}function ge(j){j!==Iu?(be(n.CULL_FACE),j!==I&&(j===Kf?n.cullFace(n.BACK):j===Pu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):$(n.CULL_FACE),I=j}function z(j){j!==T&&(B&&n.lineWidth(j),T=j)}function De(j,Se,_e){j?(be(n.POLYGON_OFFSET_FILL),(R!==Se||U!==_e)&&(n.polygonOffset(Se,_e),R=Se,U=_e)):$(n.POLYGON_OFFSET_FILL)}function X(j){j?be(n.SCISSOR_TEST):$(n.SCISSOR_TEST)}function ne(j){j===void 0&&(j=n.TEXTURE0+L-1),ae!==j&&(n.activeTexture(j),ae=j)}function ue(j,Se,_e){_e===void 0&&(ae===null?_e=n.TEXTURE0+L-1:_e=ae);let Le=re[_e];Le===void 0&&(Le={type:void 0,texture:void 0},re[_e]=Le),(Le.type!==j||Le.texture!==Se)&&(ae!==_e&&(n.activeTexture(_e),ae=_e),n.bindTexture(j,Se||de[j]),Le.type=j,Le.texture=Se)}function k(){let j=re[ae];j!==void 0&&j.type!==void 0&&(n.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function C(){try{n.compressedTexImage2D(...arguments)}catch(j){ot("WebGLState:",j)}}function G(){try{n.compressedTexImage3D(...arguments)}catch(j){ot("WebGLState:",j)}}function fe(){try{n.texSubImage2D(...arguments)}catch(j){ot("WebGLState:",j)}}function we(){try{n.texSubImage3D(...arguments)}catch(j){ot("WebGLState:",j)}}function he(){try{n.compressedTexSubImage2D(...arguments)}catch(j){ot("WebGLState:",j)}}function Ne(){try{n.compressedTexSubImage3D(...arguments)}catch(j){ot("WebGLState:",j)}}function Ie(){try{n.texStorage2D(...arguments)}catch(j){ot("WebGLState:",j)}}function Oe(){try{n.texStorage3D(...arguments)}catch(j){ot("WebGLState:",j)}}function $e(){try{n.texImage2D(...arguments)}catch(j){ot("WebGLState:",j)}}function Ee(){try{n.texImage3D(...arguments)}catch(j){ot("WebGLState:",j)}}function Ae(j){ce.equals(j)===!1&&(n.scissor(j.x,j.y,j.z,j.w),ce.copy(j))}function ze(j){Pe.equals(j)===!1&&(n.viewport(j.x,j.y,j.z,j.w),Pe.copy(j))}function Xe(j,Se){let _e=c.get(Se);_e===void 0&&(_e=new WeakMap,c.set(Se,_e));let Le=_e.get(j);Le===void 0&&(Le=n.getUniformBlockIndex(Se,j.name),_e.set(j,Le))}function Te(j,Se){let Le=c.get(Se).get(j);l.get(Se)!==Le&&(n.uniformBlockBinding(Se,Le,j.__bindingPointIndex),l.set(Se,Le))}function je(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),f={},ae=null,re={},d={},h=new WeakMap,p=[],g=null,x=!1,m=null,u=null,v=null,y=null,w=null,_=null,S=null,A=new Ze(0,0,0),P=0,M=!1,E=null,I=null,T=null,R=null,U=null,ce.set(0,0,n.canvas.width,n.canvas.height),Pe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:be,disable:$,bindFramebuffer:q,drawBuffers:K,useProgram:oe,setBlending:W,setMaterial:Z,setFlipSided:pe,setCullFace:ge,setLineWidth:z,setPolygonOffset:De,setScissorTest:X,activeTexture:ne,bindTexture:ue,unbindTexture:k,compressedTexImage2D:C,compressedTexImage3D:G,texImage2D:$e,texImage3D:Ee,updateUBOMapping:Xe,uniformBlockBinding:Te,texStorage2D:Ie,texStorage3D:Oe,texSubImage2D:fe,texSubImage3D:we,compressedTexSubImage2D:he,compressedTexSubImage3D:Ne,scissor:Ae,viewport:ze,reset:je}}function Nb(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ce,f=new WeakMap,d,h=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(k,C){return p?new OffscreenCanvas(k,C):ra("canvas")}function x(k,C,G){let fe=1,we=ue(k);if((we.width>G||we.height>G)&&(fe=G/Math.max(we.width,we.height)),fe<1)if(typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&k instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&k instanceof ImageBitmap||typeof VideoFrame<"u"&&k instanceof VideoFrame){let he=Math.floor(fe*we.width),Ne=Math.floor(fe*we.height);d===void 0&&(d=g(he,Ne));let Ie=C?g(he,Ne):d;return Ie.width=he,Ie.height=Ne,Ie.getContext("2d").drawImage(k,0,0,he,Ne),it("WebGLRenderer: Texture has been resized from ("+we.width+"x"+we.height+") to ("+he+"x"+Ne+")."),Ie}else return"data"in k&&it("WebGLRenderer: Image in DataTexture is too big ("+we.width+"x"+we.height+")."),k;return k}function m(k){return k.generateMipmaps}function u(k){n.generateMipmap(k)}function v(k){return k.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:k.isWebGL3DRenderTarget?n.TEXTURE_3D:k.isWebGLArrayRenderTarget||k.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(k,C,G,fe,we=!1){if(k!==null){if(n[k]!==void 0)return n[k];it("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+k+"'")}let he=C;if(C===n.RED&&(G===n.FLOAT&&(he=n.R32F),G===n.HALF_FLOAT&&(he=n.R16F),G===n.UNSIGNED_BYTE&&(he=n.R8)),C===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(he=n.R8UI),G===n.UNSIGNED_SHORT&&(he=n.R16UI),G===n.UNSIGNED_INT&&(he=n.R32UI),G===n.BYTE&&(he=n.R8I),G===n.SHORT&&(he=n.R16I),G===n.INT&&(he=n.R32I)),C===n.RG&&(G===n.FLOAT&&(he=n.RG32F),G===n.HALF_FLOAT&&(he=n.RG16F),G===n.UNSIGNED_BYTE&&(he=n.RG8)),C===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(he=n.RG8UI),G===n.UNSIGNED_SHORT&&(he=n.RG16UI),G===n.UNSIGNED_INT&&(he=n.RG32UI),G===n.BYTE&&(he=n.RG8I),G===n.SHORT&&(he=n.RG16I),G===n.INT&&(he=n.RG32I)),C===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(he=n.RGB8UI),G===n.UNSIGNED_SHORT&&(he=n.RGB16UI),G===n.UNSIGNED_INT&&(he=n.RGB32UI),G===n.BYTE&&(he=n.RGB8I),G===n.SHORT&&(he=n.RGB16I),G===n.INT&&(he=n.RGB32I)),C===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(he=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(he=n.RGBA16UI),G===n.UNSIGNED_INT&&(he=n.RGBA32UI),G===n.BYTE&&(he=n.RGBA8I),G===n.SHORT&&(he=n.RGBA16I),G===n.INT&&(he=n.RGBA32I)),C===n.RGB&&(G===n.UNSIGNED_INT_5_9_9_9_REV&&(he=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(he=n.R11F_G11F_B10F)),C===n.RGBA){let Ne=we?co:Tt.getTransfer(fe);G===n.FLOAT&&(he=n.RGBA32F),G===n.HALF_FLOAT&&(he=n.RGBA16F),G===n.UNSIGNED_BYTE&&(he=Ne===Dt?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT_4_4_4_4&&(he=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(he=n.RGB5_A1)}return(he===n.R16F||he===n.R32F||he===n.RG16F||he===n.RG32F||he===n.RGBA16F||he===n.RGBA32F)&&e.get("EXT_color_buffer_float"),he}function w(k,C){let G;return k?C===null||C===Pi||C===ba?G=n.DEPTH24_STENCIL8:C===li?G=n.DEPTH32F_STENCIL8:C===wa&&(G=n.DEPTH24_STENCIL8,it("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===Pi||C===ba?G=n.DEPTH_COMPONENT24:C===li?G=n.DEPTH_COMPONENT32F:C===wa&&(G=n.DEPTH_COMPONENT16),G}function _(k,C){return m(k)===!0||k.isFramebufferTexture&&k.minFilter!==cn&&k.minFilter!==jt?Math.log2(Math.max(C.width,C.height))+1:k.mipmaps!==void 0&&k.mipmaps.length>0?k.mipmaps.length:k.isCompressedTexture&&Array.isArray(k.image)?C.mipmaps.length:1}function S(k){let C=k.target;C.removeEventListener("dispose",S),P(C),C.isVideoTexture&&f.delete(C)}function A(k){let C=k.target;C.removeEventListener("dispose",A),E(C)}function P(k){let C=i.get(k);if(C.__webglInit===void 0)return;let G=k.source,fe=h.get(G);if(fe){let we=fe[C.__cacheKey];we.usedTimes--,we.usedTimes===0&&M(k),Object.keys(fe).length===0&&h.delete(G)}i.remove(k)}function M(k){let C=i.get(k);n.deleteTexture(C.__webglTexture);let G=k.source,fe=h.get(G);delete fe[C.__cacheKey],a.memory.textures--}function E(k){let C=i.get(k);if(k.depthTexture&&(k.depthTexture.dispose(),i.remove(k.depthTexture)),k.isWebGLCubeRenderTarget)for(let fe=0;fe<6;fe++){if(Array.isArray(C.__webglFramebuffer[fe]))for(let we=0;we<C.__webglFramebuffer[fe].length;we++)n.deleteFramebuffer(C.__webglFramebuffer[fe][we]);else n.deleteFramebuffer(C.__webglFramebuffer[fe]);C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer[fe])}else{if(Array.isArray(C.__webglFramebuffer))for(let fe=0;fe<C.__webglFramebuffer.length;fe++)n.deleteFramebuffer(C.__webglFramebuffer[fe]);else n.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&n.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let fe=0;fe<C.__webglColorRenderbuffer.length;fe++)C.__webglColorRenderbuffer[fe]&&n.deleteRenderbuffer(C.__webglColorRenderbuffer[fe]);C.__webglDepthRenderbuffer&&n.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let G=k.textures;for(let fe=0,we=G.length;fe<we;fe++){let he=i.get(G[fe]);he.__webglTexture&&(n.deleteTexture(he.__webglTexture),a.memory.textures--),i.remove(G[fe])}i.remove(k)}let I=0;function T(){I=0}function R(){let k=I;return k>=s.maxTextures&&it("WebGLTextures: Trying to use "+k+" texture units while this GPU supports only "+s.maxTextures),I+=1,k}function U(k){let C=[];return C.push(k.wrapS),C.push(k.wrapT),C.push(k.wrapR||0),C.push(k.magFilter),C.push(k.minFilter),C.push(k.anisotropy),C.push(k.internalFormat),C.push(k.format),C.push(k.type),C.push(k.generateMipmaps),C.push(k.premultiplyAlpha),C.push(k.flipY),C.push(k.unpackAlignment),C.push(k.colorSpace),C.join()}function L(k,C){let G=i.get(k);if(k.isVideoTexture&&X(k),k.isRenderTargetTexture===!1&&k.isExternalTexture!==!0&&k.version>0&&G.__version!==k.version){let fe=k.image;if(fe===null)it("WebGLRenderer: Texture marked for update but no image data found.");else if(fe.complete===!1)it("WebGLRenderer: Texture marked for update but image is incomplete");else{de(G,k,C);return}}else k.isExternalTexture&&(G.__webglTexture=k.sourceTexture?k.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+C)}function B(k,C){let G=i.get(k);if(k.isRenderTargetTexture===!1&&k.version>0&&G.__version!==k.version){de(G,k,C);return}else k.isExternalTexture&&(G.__webglTexture=k.sourceTexture?k.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+C)}function N(k,C){let G=i.get(k);if(k.isRenderTargetTexture===!1&&k.version>0&&G.__version!==k.version){de(G,k,C);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+C)}function V(k,C){let G=i.get(k);if(k.isCubeDepthTexture!==!0&&k.version>0&&G.__version!==k.version){be(G,k,C);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+C)}let ae={[ls]:n.REPEAT,[ni]:n.CLAMP_TO_EDGE,[Xl]:n.MIRRORED_REPEAT},re={[cn]:n.NEAREST,[ju]:n.NEAREST_MIPMAP_NEAREST,[Vo]:n.NEAREST_MIPMAP_LINEAR,[jt]:n.LINEAR,[Lc]:n.LINEAR_MIPMAP_NEAREST,[oi]:n.LINEAR_MIPMAP_LINEAR},ie={[Ku]:n.NEVER,[im]:n.ALWAYS,[Qu]:n.LESS,[vd]:n.LEQUAL,[em]:n.EQUAL,[yd]:n.GEQUAL,[tm]:n.GREATER,[nm]:n.NOTEQUAL};function ee(k,C){if(C.type===li&&e.has("OES_texture_float_linear")===!1&&(C.magFilter===jt||C.magFilter===Lc||C.magFilter===Vo||C.magFilter===oi||C.minFilter===jt||C.minFilter===Lc||C.minFilter===Vo||C.minFilter===oi)&&it("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(k,n.TEXTURE_WRAP_S,ae[C.wrapS]),n.texParameteri(k,n.TEXTURE_WRAP_T,ae[C.wrapT]),(k===n.TEXTURE_3D||k===n.TEXTURE_2D_ARRAY)&&n.texParameteri(k,n.TEXTURE_WRAP_R,ae[C.wrapR]),n.texParameteri(k,n.TEXTURE_MAG_FILTER,re[C.magFilter]),n.texParameteri(k,n.TEXTURE_MIN_FILTER,re[C.minFilter]),C.compareFunction&&(n.texParameteri(k,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(k,n.TEXTURE_COMPARE_FUNC,ie[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===cn||C.minFilter!==Vo&&C.minFilter!==oi||C.type===li&&e.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||i.get(C).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(k,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,s.getMaxAnisotropy())),i.get(C).__currentAnisotropy=C.anisotropy}}}function ce(k,C){let G=!1;k.__webglInit===void 0&&(k.__webglInit=!0,C.addEventListener("dispose",S));let fe=C.source,we=h.get(fe);we===void 0&&(we={},h.set(fe,we));let he=U(C);if(he!==k.__cacheKey){we[he]===void 0&&(we[he]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,G=!0),we[he].usedTimes++;let Ne=we[k.__cacheKey];Ne!==void 0&&(we[k.__cacheKey].usedTimes--,Ne.usedTimes===0&&M(C)),k.__cacheKey=he,k.__webglTexture=we[he].texture}return G}function Pe(k,C,G){return Math.floor(Math.floor(k/G)/C)}function Ue(k,C,G,fe){let he=k.updateRanges;if(he.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,C.width,C.height,G,fe,C.data);else{he.sort((Ee,Ae)=>Ee.start-Ae.start);let Ne=0;for(let Ee=1;Ee<he.length;Ee++){let Ae=he[Ne],ze=he[Ee],Xe=Ae.start+Ae.count,Te=Pe(ze.start,C.width,4),je=Pe(Ae.start,C.width,4);ze.start<=Xe+1&&Te===je&&Pe(ze.start+ze.count-1,C.width,4)===Te?Ae.count=Math.max(Ae.count,ze.start+ze.count-Ae.start):(++Ne,he[Ne]=ze)}he.length=Ne+1;let Ie=n.getParameter(n.UNPACK_ROW_LENGTH),Oe=n.getParameter(n.UNPACK_SKIP_PIXELS),$e=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,C.width);for(let Ee=0,Ae=he.length;Ee<Ae;Ee++){let ze=he[Ee],Xe=Math.floor(ze.start/4),Te=Math.ceil(ze.count/4),je=Xe%C.width,j=Math.floor(Xe/C.width),Se=Te,_e=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,je),n.pixelStorei(n.UNPACK_SKIP_ROWS,j),t.texSubImage2D(n.TEXTURE_2D,0,je,j,Se,_e,G,fe,C.data)}k.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,Ie),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Oe),n.pixelStorei(n.UNPACK_SKIP_ROWS,$e)}}function de(k,C,G){let fe=n.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(fe=n.TEXTURE_2D_ARRAY),C.isData3DTexture&&(fe=n.TEXTURE_3D);let we=ce(k,C),he=C.source;t.bindTexture(fe,k.__webglTexture,n.TEXTURE0+G);let Ne=i.get(he);if(he.version!==Ne.__version||we===!0){t.activeTexture(n.TEXTURE0+G);let Ie=Tt.getPrimaries(Tt.workingColorSpace),Oe=C.colorSpace===ds?null:Tt.getPrimaries(C.colorSpace),$e=C.colorSpace===ds||Ie===Oe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,$e);let Ee=x(C.image,!1,s.maxTextureSize);Ee=ne(C,Ee);let Ae=r.convert(C.format,C.colorSpace),ze=r.convert(C.type),Xe=y(C.internalFormat,Ae,ze,C.colorSpace,C.isVideoTexture);ee(fe,C);let Te,je=C.mipmaps,j=C.isVideoTexture!==!0,Se=Ne.__version===void 0||we===!0,_e=he.dataReady,Le=_(C,Ee);if(C.isDepthTexture)Xe=w(C.format===zs,C.type),Se&&(j?t.texStorage2D(n.TEXTURE_2D,1,Xe,Ee.width,Ee.height):t.texImage2D(n.TEXTURE_2D,0,Xe,Ee.width,Ee.height,0,Ae,ze,null));else if(C.isDataTexture)if(je.length>0){j&&Se&&t.texStorage2D(n.TEXTURE_2D,Le,Xe,je[0].width,je[0].height);for(let J=0,le=je.length;J<le;J++)Te=je[J],j?_e&&t.texSubImage2D(n.TEXTURE_2D,J,0,0,Te.width,Te.height,Ae,ze,Te.data):t.texImage2D(n.TEXTURE_2D,J,Xe,Te.width,Te.height,0,Ae,ze,Te.data);C.generateMipmaps=!1}else j?(Se&&t.texStorage2D(n.TEXTURE_2D,Le,Xe,Ee.width,Ee.height),_e&&Ue(C,Ee,Ae,ze)):t.texImage2D(n.TEXTURE_2D,0,Xe,Ee.width,Ee.height,0,Ae,ze,Ee.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){j&&Se&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Le,Xe,je[0].width,je[0].height,Ee.depth);for(let J=0,le=je.length;J<le;J++)if(Te=je[J],C.format!==ci)if(Ae!==null)if(j){if(_e)if(C.layerUpdates.size>0){let ve=Sh(Te.width,Te.height,C.format,C.type);for(let Ge of C.layerUpdates){let at=Te.data.subarray(Ge*ve/Te.data.BYTES_PER_ELEMENT,(Ge+1)*ve/Te.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,J,0,0,Ge,Te.width,Te.height,1,Ae,at)}C.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,J,0,0,0,Te.width,Te.height,Ee.depth,Ae,Te.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,J,Xe,Te.width,Te.height,Ee.depth,0,Te.data,0,0);else it("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else j?_e&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,J,0,0,0,Te.width,Te.height,Ee.depth,Ae,ze,Te.data):t.texImage3D(n.TEXTURE_2D_ARRAY,J,Xe,Te.width,Te.height,Ee.depth,0,Ae,ze,Te.data)}else{j&&Se&&t.texStorage2D(n.TEXTURE_2D,Le,Xe,je[0].width,je[0].height);for(let J=0,le=je.length;J<le;J++)Te=je[J],C.format!==ci?Ae!==null?j?_e&&t.compressedTexSubImage2D(n.TEXTURE_2D,J,0,0,Te.width,Te.height,Ae,Te.data):t.compressedTexImage2D(n.TEXTURE_2D,J,Xe,Te.width,Te.height,0,Te.data):it("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):j?_e&&t.texSubImage2D(n.TEXTURE_2D,J,0,0,Te.width,Te.height,Ae,ze,Te.data):t.texImage2D(n.TEXTURE_2D,J,Xe,Te.width,Te.height,0,Ae,ze,Te.data)}else if(C.isDataArrayTexture)if(j){if(Se&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Le,Xe,Ee.width,Ee.height,Ee.depth),_e)if(C.layerUpdates.size>0){let J=Sh(Ee.width,Ee.height,C.format,C.type);for(let le of C.layerUpdates){let ve=Ee.data.subarray(le*J/Ee.data.BYTES_PER_ELEMENT,(le+1)*J/Ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,le,Ee.width,Ee.height,1,Ae,ze,ve)}C.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Ee.width,Ee.height,Ee.depth,Ae,ze,Ee.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Xe,Ee.width,Ee.height,Ee.depth,0,Ae,ze,Ee.data);else if(C.isData3DTexture)j?(Se&&t.texStorage3D(n.TEXTURE_3D,Le,Xe,Ee.width,Ee.height,Ee.depth),_e&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Ee.width,Ee.height,Ee.depth,Ae,ze,Ee.data)):t.texImage3D(n.TEXTURE_3D,0,Xe,Ee.width,Ee.height,Ee.depth,0,Ae,ze,Ee.data);else if(C.isFramebufferTexture){if(Se)if(j)t.texStorage2D(n.TEXTURE_2D,Le,Xe,Ee.width,Ee.height);else{let J=Ee.width,le=Ee.height;for(let ve=0;ve<Le;ve++)t.texImage2D(n.TEXTURE_2D,ve,Xe,J,le,0,Ae,ze,null),J>>=1,le>>=1}}else if(je.length>0){if(j&&Se){let J=ue(je[0]);t.texStorage2D(n.TEXTURE_2D,Le,Xe,J.width,J.height)}for(let J=0,le=je.length;J<le;J++)Te=je[J],j?_e&&t.texSubImage2D(n.TEXTURE_2D,J,0,0,Ae,ze,Te):t.texImage2D(n.TEXTURE_2D,J,Xe,Ae,ze,Te);C.generateMipmaps=!1}else if(j){if(Se){let J=ue(Ee);t.texStorage2D(n.TEXTURE_2D,Le,Xe,J.width,J.height)}_e&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Ae,ze,Ee)}else t.texImage2D(n.TEXTURE_2D,0,Xe,Ae,ze,Ee);m(C)&&u(fe),Ne.__version=he.version,C.onUpdate&&C.onUpdate(C)}k.__version=C.version}function be(k,C,G){if(C.image.length!==6)return;let fe=ce(k,C),we=C.source;t.bindTexture(n.TEXTURE_CUBE_MAP,k.__webglTexture,n.TEXTURE0+G);let he=i.get(we);if(we.version!==he.__version||fe===!0){t.activeTexture(n.TEXTURE0+G);let Ne=Tt.getPrimaries(Tt.workingColorSpace),Ie=C.colorSpace===ds?null:Tt.getPrimaries(C.colorSpace),Oe=C.colorSpace===ds||Ne===Ie?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Oe);let $e=C.isCompressedTexture||C.image[0].isCompressedTexture,Ee=C.image[0]&&C.image[0].isDataTexture,Ae=[];for(let le=0;le<6;le++)!$e&&!Ee?Ae[le]=x(C.image[le],!0,s.maxCubemapSize):Ae[le]=Ee?C.image[le].image:C.image[le],Ae[le]=ne(C,Ae[le]);let ze=Ae[0],Xe=r.convert(C.format,C.colorSpace),Te=r.convert(C.type),je=y(C.internalFormat,Xe,Te,C.colorSpace),j=C.isVideoTexture!==!0,Se=he.__version===void 0||fe===!0,_e=we.dataReady,Le=_(C,ze);ee(n.TEXTURE_CUBE_MAP,C);let J;if($e){j&&Se&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Le,je,ze.width,ze.height);for(let le=0;le<6;le++){J=Ae[le].mipmaps;for(let ve=0;ve<J.length;ve++){let Ge=J[ve];C.format!==ci?Xe!==null?j?_e&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve,0,0,Ge.width,Ge.height,Xe,Ge.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve,je,Ge.width,Ge.height,0,Ge.data):it("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):j?_e&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve,0,0,Ge.width,Ge.height,Xe,Te,Ge.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve,je,Ge.width,Ge.height,0,Xe,Te,Ge.data)}}}else{if(J=C.mipmaps,j&&Se){J.length>0&&Le++;let le=ue(Ae[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Le,je,le.width,le.height)}for(let le=0;le<6;le++)if(Ee){j?_e&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,Ae[le].width,Ae[le].height,Xe,Te,Ae[le].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,je,Ae[le].width,Ae[le].height,0,Xe,Te,Ae[le].data);for(let ve=0;ve<J.length;ve++){let at=J[ve].image[le].image;j?_e&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve+1,0,0,at.width,at.height,Xe,Te,at.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve+1,je,at.width,at.height,0,Xe,Te,at.data)}}else{j?_e&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,0,0,Xe,Te,Ae[le]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,0,je,Xe,Te,Ae[le]);for(let ve=0;ve<J.length;ve++){let Ge=J[ve];j?_e&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve+1,0,0,Xe,Te,Ge.image[le]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+le,ve+1,je,Xe,Te,Ge.image[le])}}}m(C)&&u(n.TEXTURE_CUBE_MAP),he.__version=we.version,C.onUpdate&&C.onUpdate(C)}k.__version=C.version}function $(k,C,G,fe,we,he){let Ne=r.convert(G.format,G.colorSpace),Ie=r.convert(G.type),Oe=y(G.internalFormat,Ne,Ie,G.colorSpace),$e=i.get(C),Ee=i.get(G);if(Ee.__renderTarget=C,!$e.__hasExternalTextures){let Ae=Math.max(1,C.width>>he),ze=Math.max(1,C.height>>he);we===n.TEXTURE_3D||we===n.TEXTURE_2D_ARRAY?t.texImage3D(we,he,Oe,Ae,ze,C.depth,0,Ne,Ie,null):t.texImage2D(we,he,Oe,Ae,ze,0,Ne,Ie,null)}t.bindFramebuffer(n.FRAMEBUFFER,k),De(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,fe,we,Ee.__webglTexture,0,z(C)):(we===n.TEXTURE_2D||we>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&we<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,fe,we,Ee.__webglTexture,he),t.bindFramebuffer(n.FRAMEBUFFER,null)}function q(k,C,G){if(n.bindRenderbuffer(n.RENDERBUFFER,k),C.depthBuffer){let fe=C.depthTexture,we=fe&&fe.isDepthTexture?fe.type:null,he=w(C.stencilBuffer,we),Ne=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;De(C)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(C),he,C.width,C.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(C),he,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,he,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ne,n.RENDERBUFFER,k)}else{let fe=C.textures;for(let we=0;we<fe.length;we++){let he=fe[we],Ne=r.convert(he.format,he.colorSpace),Ie=r.convert(he.type),Oe=y(he.internalFormat,Ne,Ie,he.colorSpace);De(C)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,z(C),Oe,C.width,C.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,z(C),Oe,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,Oe,C.width,C.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function K(k,C,G){let fe=C.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,k),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let we=i.get(C.depthTexture);if(we.__renderTarget=C,(!we.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),fe){if(we.__webglInit===void 0&&(we.__webglInit=!0,C.depthTexture.addEventListener("dispose",S)),we.__webglTexture===void 0){we.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,we.__webglTexture),ee(n.TEXTURE_CUBE_MAP,C.depthTexture);let $e=r.convert(C.depthTexture.format),Ee=r.convert(C.depthTexture.type),Ae;C.depthTexture.format===Hi?Ae=n.DEPTH_COMPONENT24:C.depthTexture.format===zs&&(Ae=n.DEPTH24_STENCIL8);for(let ze=0;ze<6;ze++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ze,0,Ae,C.width,C.height,0,$e,Ee,null)}}else L(C.depthTexture,0);let he=we.__webglTexture,Ne=z(C),Ie=fe?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,Oe=C.depthTexture.format===zs?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(C.depthTexture.format===Hi)De(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Oe,Ie,he,0,Ne):n.framebufferTexture2D(n.FRAMEBUFFER,Oe,Ie,he,0);else if(C.depthTexture.format===zs)De(C)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Oe,Ie,he,0,Ne):n.framebufferTexture2D(n.FRAMEBUFFER,Oe,Ie,he,0);else throw new Error("Unknown depthTexture format")}function oe(k){let C=i.get(k),G=k.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==k.depthTexture){let fe=k.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),fe){let we=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,fe.removeEventListener("dispose",we)};fe.addEventListener("dispose",we),C.__depthDisposeCallback=we}C.__boundDepthTexture=fe}if(k.depthTexture&&!C.__autoAllocateDepthBuffer)if(G)for(let fe=0;fe<6;fe++)K(C.__webglFramebuffer[fe],k,fe);else{let fe=k.texture.mipmaps;fe&&fe.length>0?K(C.__webglFramebuffer[0],k,0):K(C.__webglFramebuffer,k,0)}else if(G){C.__webglDepthbuffer=[];for(let fe=0;fe<6;fe++)if(t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[fe]),C.__webglDepthbuffer[fe]===void 0)C.__webglDepthbuffer[fe]=n.createRenderbuffer(),q(C.__webglDepthbuffer[fe],k,!1);else{let we=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=C.__webglDepthbuffer[fe];n.bindRenderbuffer(n.RENDERBUFFER,he),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,he)}}else{let fe=k.texture.mipmaps;if(fe&&fe.length>0?t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=n.createRenderbuffer(),q(C.__webglDepthbuffer,k,!1);else{let we=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=C.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,he),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,he)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Y(k,C,G){let fe=i.get(k);C!==void 0&&$(fe.__webglFramebuffer,k,k.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&oe(k)}function se(k){let C=k.texture,G=i.get(k),fe=i.get(C);k.addEventListener("dispose",A);let we=k.textures,he=k.isWebGLCubeRenderTarget===!0,Ne=we.length>1;if(Ne||(fe.__webglTexture===void 0&&(fe.__webglTexture=n.createTexture()),fe.__version=C.version,a.memory.textures++),he){G.__webglFramebuffer=[];for(let Ie=0;Ie<6;Ie++)if(C.mipmaps&&C.mipmaps.length>0){G.__webglFramebuffer[Ie]=[];for(let Oe=0;Oe<C.mipmaps.length;Oe++)G.__webglFramebuffer[Ie][Oe]=n.createFramebuffer()}else G.__webglFramebuffer[Ie]=n.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){G.__webglFramebuffer=[];for(let Ie=0;Ie<C.mipmaps.length;Ie++)G.__webglFramebuffer[Ie]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(Ne)for(let Ie=0,Oe=we.length;Ie<Oe;Ie++){let $e=i.get(we[Ie]);$e.__webglTexture===void 0&&($e.__webglTexture=n.createTexture(),a.memory.textures++)}if(k.samples>0&&De(k)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Ie=0;Ie<we.length;Ie++){let Oe=we[Ie];G.__webglColorRenderbuffer[Ie]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[Ie]);let $e=r.convert(Oe.format,Oe.colorSpace),Ee=r.convert(Oe.type),Ae=y(Oe.internalFormat,$e,Ee,Oe.colorSpace,k.isXRRenderTarget===!0),ze=z(k);n.renderbufferStorageMultisample(n.RENDERBUFFER,ze,Ae,k.width,k.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ie,n.RENDERBUFFER,G.__webglColorRenderbuffer[Ie])}n.bindRenderbuffer(n.RENDERBUFFER,null),k.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),q(G.__webglDepthRenderbuffer,k,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(he){t.bindTexture(n.TEXTURE_CUBE_MAP,fe.__webglTexture),ee(n.TEXTURE_CUBE_MAP,C);for(let Ie=0;Ie<6;Ie++)if(C.mipmaps&&C.mipmaps.length>0)for(let Oe=0;Oe<C.mipmaps.length;Oe++)$(G.__webglFramebuffer[Ie][Oe],k,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,Oe);else $(G.__webglFramebuffer[Ie],k,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Ie,0);m(C)&&u(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ne){for(let Ie=0,Oe=we.length;Ie<Oe;Ie++){let $e=we[Ie],Ee=i.get($e),Ae=n.TEXTURE_2D;(k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(Ae=k.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Ae,Ee.__webglTexture),ee(Ae,$e),$(G.__webglFramebuffer,k,$e,n.COLOR_ATTACHMENT0+Ie,Ae,0),m($e)&&u(Ae)}t.unbindTexture()}else{let Ie=n.TEXTURE_2D;if((k.isWebGL3DRenderTarget||k.isWebGLArrayRenderTarget)&&(Ie=k.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Ie,fe.__webglTexture),ee(Ie,C),C.mipmaps&&C.mipmaps.length>0)for(let Oe=0;Oe<C.mipmaps.length;Oe++)$(G.__webglFramebuffer[Oe],k,C,n.COLOR_ATTACHMENT0,Ie,Oe);else $(G.__webglFramebuffer,k,C,n.COLOR_ATTACHMENT0,Ie,0);m(C)&&u(Ie),t.unbindTexture()}k.depthBuffer&&oe(k)}function W(k){let C=k.textures;for(let G=0,fe=C.length;G<fe;G++){let we=C[G];if(m(we)){let he=v(k),Ne=i.get(we).__webglTexture;t.bindTexture(he,Ne),u(he),t.unbindTexture()}}}let Z=[],pe=[];function ge(k){if(k.samples>0){if(De(k)===!1){let C=k.textures,G=k.width,fe=k.height,we=n.COLOR_BUFFER_BIT,he=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ne=i.get(k),Ie=C.length>1;if(Ie)for(let $e=0;$e<C.length;$e++)t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer);let Oe=k.texture.mipmaps;Oe&&Oe.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglFramebuffer);for(let $e=0;$e<C.length;$e++){if(k.resolveDepthBuffer&&(k.depthBuffer&&(we|=n.DEPTH_BUFFER_BIT),k.stencilBuffer&&k.resolveStencilBuffer&&(we|=n.STENCIL_BUFFER_BIT)),Ie){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[$e]);let Ee=i.get(C[$e]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ee,0)}n.blitFramebuffer(0,0,G,fe,0,0,G,fe,we,n.NEAREST),l===!0&&(Z.length=0,pe.length=0,Z.push(n.COLOR_ATTACHMENT0+$e),k.depthBuffer&&k.resolveDepthBuffer===!1&&(Z.push(he),pe.push(he),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,pe)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Z))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Ie)for(let $e=0;$e<C.length;$e++){t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.RENDERBUFFER,Ne.__webglColorRenderbuffer[$e]);let Ee=i.get(C[$e]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ne.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+$e,n.TEXTURE_2D,Ee,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne.__webglMultisampledFramebuffer)}else if(k.depthBuffer&&k.resolveDepthBuffer===!1&&l){let C=k.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[C])}}}function z(k){return Math.min(s.maxSamples,k.samples)}function De(k){let C=i.get(k);return k.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function X(k){let C=a.render.frame;f.get(k)!==C&&(f.set(k,C),k.update())}function ne(k,C){let G=k.colorSpace,fe=k.format,we=k.type;return k.isCompressedTexture===!0||k.isVideoTexture===!0||G!==hr&&G!==ds&&(Tt.getTransfer(G)===Dt?(fe!==ci||we!==On)&&it("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ot("WebGLTextures: Unsupported texture color space:",G)),C}function ue(k){return typeof HTMLImageElement<"u"&&k instanceof HTMLImageElement?(c.width=k.naturalWidth||k.width,c.height=k.naturalHeight||k.height):typeof VideoFrame<"u"&&k instanceof VideoFrame?(c.width=k.displayWidth,c.height=k.displayHeight):(c.width=k.width,c.height=k.height),c}this.allocateTextureUnit=R,this.resetTextureUnits=T,this.setTexture2D=L,this.setTexture2DArray=B,this.setTexture3D=N,this.setTextureCube=V,this.rebindTextures=Y,this.setupRenderTarget=se,this.updateRenderTargetMipmap=W,this.updateMultisampleRenderTarget=ge,this.setupDepthRenderbuffer=oe,this.setupFrameBufferTexture=$,this.useMultisampledRTT=De,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Fb(n,e){function t(i,s=ds){let r,a=Tt.getTransfer(s);if(i===On)return n.UNSIGNED_BYTE;if(i===Nc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Fc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===fh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===hh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===ch)return n.BYTE;if(i===dh)return n.SHORT;if(i===wa)return n.UNSIGNED_SHORT;if(i===Dc)return n.INT;if(i===Pi)return n.UNSIGNED_INT;if(i===li)return n.FLOAT;if(i===qi)return n.HALF_FLOAT;if(i===ph)return n.ALPHA;if(i===uh)return n.RGB;if(i===ci)return n.RGBA;if(i===Hi)return n.DEPTH_COMPONENT;if(i===zs)return n.DEPTH_STENCIL;if(i===Bs)return n.RED;if(i===Uc)return n.RED_INTEGER;if(i===br)return n.RG;if(i===Oc)return n.RG_INTEGER;if(i===zc)return n.RGBA_INTEGER;if(i===Go||i===Wo||i===qo||i===Xo)if(a===Dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Go)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Go)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Wo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===qo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Xo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Bc||i===Hc||i===Vc||i===Gc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Bc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Hc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Vc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Gc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Wc||i===qc||i===Xc||i===$c||i===Yc||i===jc||i===Zc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Wc||i===qc)return a===Dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Xc)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===$c)return r.COMPRESSED_R11_EAC;if(i===Yc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===jc)return r.COMPRESSED_RG11_EAC;if(i===Zc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Jc||i===Kc||i===Qc||i===ed||i===td||i===nd||i===id||i===sd||i===rd||i===ad||i===od||i===ld||i===cd||i===dd)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Jc)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Kc)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Qc)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ed)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===td)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===nd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===id)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===sd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===rd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ad)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===od)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ld)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===cd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===dd)return a===Dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===fd||i===hd||i===pd)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===fd)return a===Dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===hd)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===pd)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ud||i===md||i===gd||i===xd)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===ud)return r.COMPRESSED_RED_RGTC1_EXT;if(i===md)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===gd)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===xd)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ba?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Ub=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ob=`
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

}`,Oh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new _o(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Ot({vertexShader:Ub,fragmentShader:Ob,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ct(new Ti(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},zh=class extends cs{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,d=null,h=null,p=null,g=null,x=typeof XRWebGLBinding<"u",m=new Oh,u={},v=t.getContextAttributes(),y=null,w=null,_=[],S=[],A=new Ce,P=null,M=new Xt;M.viewport=new Ht;let E=new Xt;E.viewport=new Ht;let I=[M,E],T=new wc,R=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(de){let be=_[de];return be===void 0&&(be=new fa,_[de]=be),be.getTargetRaySpace()},this.getControllerGrip=function(de){let be=_[de];return be===void 0&&(be=new fa,_[de]=be),be.getGripSpace()},this.getHand=function(de){let be=_[de];return be===void 0&&(be=new fa,_[de]=be),be.getHandSpace()};function L(de){let be=S.indexOf(de.inputSource);if(be===-1)return;let $=_[be];$!==void 0&&($.update(de.inputSource,de.frame,c||a),$.dispatchEvent({type:de.type,data:de.inputSource}))}function B(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",N);for(let de=0;de<_.length;de++){let be=S[de];be!==null&&(S[de]=null,_[de].disconnect(be))}R=null,U=null,m.reset();for(let de in u)delete u[de];e.setRenderTarget(y),p=null,h=null,d=null,s=null,w=null,Ue.stop(),i.isPresenting=!1,e.setPixelRatio(P),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(de){r=de,i.isPresenting===!0&&it("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(de){o=de,i.isPresenting===!0&&it("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(de){c=de},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return d===null&&x&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(de){if(s=de,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",B),s.addEventListener("inputsourceschange",N),v.xrCompatible!==!0&&await t.makeXRCompatible(),P=e.getPixelRatio(),e.getSize(A),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let $=null,q=null,K=null;v.depth&&(K=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,$=v.stencil?zs:Hi,q=v.stencil?ba:Pi);let oe={colorFormat:t.RGBA8,depthFormat:K,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(oe),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),w=new Vn(h.textureWidth,h.textureHeight,{format:ci,type:On,depthTexture:new Ds(h.textureWidth,h.textureHeight,q,void 0,void 0,void 0,void 0,void 0,void 0,$),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{let $={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,$),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new Vn(p.framebufferWidth,p.framebufferHeight,{format:ci,type:On,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Ue.setContext(s),Ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function N(de){for(let be=0;be<de.removed.length;be++){let $=de.removed[be],q=S.indexOf($);q>=0&&(S[q]=null,_[q].disconnect($))}for(let be=0;be<de.added.length;be++){let $=de.added[be],q=S.indexOf($);if(q===-1){for(let oe=0;oe<_.length;oe++)if(oe>=S.length){S.push($),q=oe;break}else if(S[oe]===null){S[oe]=$,q=oe;break}if(q===-1)break}let K=_[q];K&&K.connect($)}}let V=new H,ae=new H;function re(de,be,$){V.setFromMatrixPosition(be.matrixWorld),ae.setFromMatrixPosition($.matrixWorld);let q=V.distanceTo(ae),K=be.projectionMatrix.elements,oe=$.projectionMatrix.elements,Y=K[14]/(K[10]-1),se=K[14]/(K[10]+1),W=(K[9]+1)/K[5],Z=(K[9]-1)/K[5],pe=(K[8]-1)/K[0],ge=(oe[8]+1)/oe[0],z=Y*pe,De=Y*ge,X=q/(-pe+ge),ne=X*-pe;if(be.matrixWorld.decompose(de.position,de.quaternion,de.scale),de.translateX(ne),de.translateZ(X),de.matrixWorld.compose(de.position,de.quaternion,de.scale),de.matrixWorldInverse.copy(de.matrixWorld).invert(),K[10]===-1)de.projectionMatrix.copy(be.projectionMatrix),de.projectionMatrixInverse.copy(be.projectionMatrixInverse);else{let ue=Y+X,k=se+X,C=z-ne,G=De+(q-ne),fe=W*se/k*ue,we=Z*se/k*ue;de.projectionMatrix.makePerspective(C,G,fe,we,ue,k),de.projectionMatrixInverse.copy(de.projectionMatrix).invert()}}function ie(de,be){be===null?de.matrixWorld.copy(de.matrix):de.matrixWorld.multiplyMatrices(be.matrixWorld,de.matrix),de.matrixWorldInverse.copy(de.matrixWorld).invert()}this.updateCamera=function(de){if(s===null)return;let be=de.near,$=de.far;m.texture!==null&&(m.depthNear>0&&(be=m.depthNear),m.depthFar>0&&($=m.depthFar)),T.near=E.near=M.near=be,T.far=E.far=M.far=$,(R!==T.near||U!==T.far)&&(s.updateRenderState({depthNear:T.near,depthFar:T.far}),R=T.near,U=T.far),T.layers.mask=de.layers.mask|6,M.layers.mask=T.layers.mask&3,E.layers.mask=T.layers.mask&5;let q=de.parent,K=T.cameras;ie(T,q);for(let oe=0;oe<K.length;oe++)ie(K[oe],q);K.length===2?re(T,M,E):T.projectionMatrix.copy(M.projectionMatrix),ee(de,T,q)};function ee(de,be,$){$===null?de.matrix.copy(be.matrixWorld):(de.matrix.copy($.matrixWorld),de.matrix.invert(),de.matrix.multiply(be.matrixWorld)),de.matrix.decompose(de.position,de.quaternion,de.scale),de.updateMatrixWorld(!0),de.projectionMatrix.copy(be.projectionMatrix),de.projectionMatrixInverse.copy(be.projectionMatrixInverse),de.isPerspectiveCamera&&(de.fov=la*2*Math.atan(1/de.projectionMatrix.elements[5]),de.zoom=1)}this.getCamera=function(){return T},this.getFoveation=function(){if(!(h===null&&p===null))return l},this.setFoveation=function(de){l=de,h!==null&&(h.fixedFoveation=de),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=de)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(T)},this.getCameraTexture=function(de){return u[de]};let ce=null;function Pe(de,be){if(f=be.getViewerPose(c||a),g=be,f!==null){let $=f.views;p!==null&&(e.setRenderTargetFramebuffer(w,p.framebuffer),e.setRenderTarget(w));let q=!1;$.length!==T.cameras.length&&(T.cameras.length=0,q=!0);for(let se=0;se<$.length;se++){let W=$[se],Z=null;if(p!==null)Z=p.getViewport(W);else{let ge=d.getViewSubImage(h,W);Z=ge.viewport,se===0&&(e.setRenderTargetTextures(w,ge.colorTexture,ge.depthStencilTexture),e.setRenderTarget(w))}let pe=I[se];pe===void 0&&(pe=new Xt,pe.layers.enable(se),pe.viewport=new Ht,I[se]=pe),pe.matrix.fromArray(W.transform.matrix),pe.matrix.decompose(pe.position,pe.quaternion,pe.scale),pe.projectionMatrix.fromArray(W.projectionMatrix),pe.projectionMatrixInverse.copy(pe.projectionMatrix).invert(),pe.viewport.set(Z.x,Z.y,Z.width,Z.height),se===0&&(T.matrix.copy(pe.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),q===!0&&T.cameras.push(pe)}let K=s.enabledFeatures;if(K&&K.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){d=i.getBinding();let se=d.getDepthInformation($[0]);se&&se.isValid&&se.texture&&m.init(se,s.renderState)}if(K&&K.includes("camera-access")&&x){e.state.unbindTexture(),d=i.getBinding();for(let se=0;se<$.length;se++){let W=$[se].camera;if(W){let Z=u[W];Z||(Z=new _o,u[W]=Z);let pe=d.getCameraImage(W);Z.sourceTexture=pe}}}}for(let $=0;$<_.length;$++){let q=S[$],K=_[$];q!==null&&K!==void 0&&K.update(q,be,c||a)}ce&&ce(de,be),be.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:be}),g=null}let Ue=new Nm;Ue.setAnimationLoop(Pe),this.setAnimationLoop=function(de){ce=de},this.dispose=function(){}}},Er=new Tn,zb=new yt;function Bb(n,e){function t(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function i(m,u){u.color.getRGB(m.fogColor.value,wh(n)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,v,y,w){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),d(m,u)):u.isMeshPhongMaterial?(r(m,u),f(m,u)):u.isMeshStandardMaterial?(r(m,u),h(m,u),u.isMeshPhysicalMaterial&&p(m,u,w)):u.isMeshMatcapMaterial?(r(m,u),g(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),x(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(a(m,u),u.isLineDashedMaterial&&o(m,u)):u.isPointsMaterial?l(m,u,v,y):u.isSpriteMaterial?c(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,t(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===un&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,t(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===un&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,t(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,t(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);let v=e.get(u),y=v.envMap,w=v.envMapRotation;y&&(m.envMap.value=y,Er.copy(w),Er.x*=-1,Er.y*=-1,Er.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Er.y*=-1,Er.z*=-1),m.envMapRotation.value.setFromMatrix4(zb.makeRotationFromEuler(Er)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,m.aoMapTransform))}function a(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform))}function o(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function l(m,u,v,y){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*v,m.scale.value=y*.5,u.map&&(m.map.value=u.map,t(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function c(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function f(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function d(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function h(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,v){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===un&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,u){u.matcap&&(m.matcap.value=u.matcap)}function x(m,u){let v=e.get(u).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Hb(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){let w=y.program;i.uniformBlockBinding(v,w)}function c(v,y){let w=s[v.id];w===void 0&&(g(v),w=f(v),s[v.id]=w,v.addEventListener("dispose",m));let _=y.program;i.updateUBOMapping(v,_);let S=e.render.frame;r[v.id]!==S&&(h(v),r[v.id]=S)}function f(v){let y=d();v.__bindingPointIndex=y;let w=n.createBuffer(),_=v.__size,S=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,w),n.bufferData(n.UNIFORM_BUFFER,_,S),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,w),w}function d(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return ot("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(v){let y=s[v.id],w=v.uniforms,_=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let S=0,A=w.length;S<A;S++){let P=Array.isArray(w[S])?w[S]:[w[S]];for(let M=0,E=P.length;M<E;M++){let I=P[M];if(p(I,S,M,_)===!0){let T=I.__offset,R=Array.isArray(I.value)?I.value:[I.value],U=0;for(let L=0;L<R.length;L++){let B=R[L],N=x(B);typeof B=="number"||typeof B=="boolean"?(I.__data[0]=B,n.bufferSubData(n.UNIFORM_BUFFER,T+U,I.__data)):B.isMatrix3?(I.__data[0]=B.elements[0],I.__data[1]=B.elements[1],I.__data[2]=B.elements[2],I.__data[3]=0,I.__data[4]=B.elements[3],I.__data[5]=B.elements[4],I.__data[6]=B.elements[5],I.__data[7]=0,I.__data[8]=B.elements[6],I.__data[9]=B.elements[7],I.__data[10]=B.elements[8],I.__data[11]=0):(B.toArray(I.__data,U),U+=N.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,T,I.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(v,y,w,_){let S=v.value,A=y+"_"+w;if(_[A]===void 0)return typeof S=="number"||typeof S=="boolean"?_[A]=S:_[A]=S.clone(),!0;{let P=_[A];if(typeof S=="number"||typeof S=="boolean"){if(P!==S)return _[A]=S,!0}else if(P.equals(S)===!1)return P.copy(S),!0}return!1}function g(v){let y=v.uniforms,w=0,_=16;for(let A=0,P=y.length;A<P;A++){let M=Array.isArray(y[A])?y[A]:[y[A]];for(let E=0,I=M.length;E<I;E++){let T=M[E],R=Array.isArray(T.value)?T.value:[T.value];for(let U=0,L=R.length;U<L;U++){let B=R[U],N=x(B),V=w%_,ae=V%N.boundary,re=V+ae;w+=ae,re!==0&&_-re<N.storage&&(w+=_-re),T.__data=new Float32Array(N.storage/Float32Array.BYTES_PER_ELEMENT),T.__offset=w,w+=N.storage}}}let S=w%_;return S>0&&(w+=_-S),v.__size=w,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?it("WebGLRenderer: Texture samplers can not be part of an uniforms group."):it("WebGLRenderer: Unsupported uniform value type.",v),y}function m(v){let y=v.target;y.removeEventListener("dispose",m);let w=a.indexOf(y.__bindingPointIndex);a.splice(w,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function u(){for(let v in s)n.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var Vb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Xi=null;function Gb(){return Xi===null&&(Xi=new Vi(Vb,16,16,br,qi),Xi.name="DFG_LUT",Xi.minFilter=jt,Xi.magFilter=jt,Xi.wrapS=ni,Xi.wrapT=ni,Xi.generateMipmaps=!1,Xi.needsUpdate=!0),Xi}var Yi=class{constructor(e={}){let{canvas:t=sm(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:p=On}=e;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=a;let x=p,m=new Set([zc,Oc,Uc]),u=new Set([On,Pi,wa,ba,Nc,Fc]),v=new Uint32Array(4),y=new Int32Array(4),w=null,_=null,S=[],A=[],P=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ci,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,E=!1;this._outputColorSpace=_n;let I=0,T=0,R=null,U=-1,L=null,B=new Ht,N=new Ht,V=null,ae=new Ze(0),re=0,ie=t.width,ee=t.height,ce=1,Pe=null,Ue=null,de=new Ht(0,0,ie,ee),be=new Ht(0,0,ie,ee),$=!1,q=new ha,K=!1,oe=!1,Y=new yt,se=new H,W=new Ht,Z={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pe=!1;function ge(){return R===null?ce:1}let z=i;function De(D,te){return t.getContext(D,te)}try{let D={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",Ge,!1),t.addEventListener("webglcontextrestored",at,!1),t.addEventListener("webglcontextcreationerror",ft,!1),z===null){let te="webgl2";if(z=De(te,D),z===null)throw De(te)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw ot("WebGLRenderer: "+D.message),D}let X,ne,ue,k,C,G,fe,we,he,Ne,Ie,Oe,$e,Ee,Ae,ze,Xe,Te,je,j,Se,_e,Le,J;function le(){X=new Zy(z),X.init(),_e=new Fb(z,X),ne=new Hy(z,X,e,_e),ue=new Db(z,X),ne.reversedDepthBuffer&&h&&ue.buffers.depth.setReversed(!0),k=new Qy(z),C=new yb,G=new Nb(z,X,ue,C,ne,_e,k),fe=new Gy(M),we=new jy(M),he=new iv(z),Le=new zy(z,he),Ne=new Jy(z,he,k,Le),Ie=new tw(z,Ne,he,k),je=new ew(z,ne,G),ze=new Vy(C),Oe=new vb(M,fe,we,X,ne,Le,ze),$e=new Bb(M,C),Ee=new bb,Ae=new Ab(X),Te=new Oy(M,fe,we,ue,Ie,g,l),Xe=new kb(M,Ie,ne),J=new Hb(z,k,ne,ue),j=new By(z,X,k),Se=new Ky(z,X,k),k.programs=Oe.programs,M.capabilities=ne,M.extensions=X,M.properties=C,M.renderLists=Ee,M.shadowMap=Xe,M.state=ue,M.info=k}le(),x!==On&&(P=new iw(x,t.width,t.height,s,r));let ve=new zh(M,z);this.xr=ve,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let D=X.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=X.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(D){D!==void 0&&(ce=D,this.setSize(ie,ee,!1))},this.getSize=function(D){return D.set(ie,ee)},this.setSize=function(D,te,xe=!0){if(ve.isPresenting){it("WebGLRenderer: Can't change size while VR device is presenting.");return}ie=D,ee=te,t.width=Math.floor(D*ce),t.height=Math.floor(te*ce),xe===!0&&(t.style.width=D+"px",t.style.height=te+"px"),P!==null&&P.setSize(t.width,t.height),this.setViewport(0,0,D,te)},this.getDrawingBufferSize=function(D){return D.set(ie*ce,ee*ce).floor()},this.setDrawingBufferSize=function(D,te,xe){ie=D,ee=te,ce=xe,t.width=Math.floor(D*xe),t.height=Math.floor(te*xe),this.setViewport(0,0,D,te)},this.setEffects=function(D){if(x===On){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(D){for(let te=0;te<D.length;te++)if(D[te].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(D||[])},this.getCurrentViewport=function(D){return D.copy(B)},this.getViewport=function(D){return D.copy(de)},this.setViewport=function(D,te,xe,F){D.isVector4?de.set(D.x,D.y,D.z,D.w):de.set(D,te,xe,F),ue.viewport(B.copy(de).multiplyScalar(ce).round())},this.getScissor=function(D){return D.copy(be)},this.setScissor=function(D,te,xe,F){D.isVector4?be.set(D.x,D.y,D.z,D.w):be.set(D,te,xe,F),ue.scissor(N.copy(be).multiplyScalar(ce).round())},this.getScissorTest=function(){return $},this.setScissorTest=function(D){ue.setScissorTest($=D)},this.setOpaqueSort=function(D){Pe=D},this.setTransparentSort=function(D){Ue=D},this.getClearColor=function(D){return D.copy(Te.getClearColor())},this.setClearColor=function(){Te.setClearColor(...arguments)},this.getClearAlpha=function(){return Te.getClearAlpha()},this.setClearAlpha=function(){Te.setClearAlpha(...arguments)},this.clear=function(D=!0,te=!0,xe=!0){let F=0;if(D){let O=!1;if(R!==null){let Q=R.texture.format;O=m.has(Q)}if(O){let Q=R.texture.type,me=u.has(Q),ye=Te.getClearColor(),Re=Te.getClearAlpha(),ke=ye.r,We=ye.g,Fe=ye.b;me?(v[0]=ke,v[1]=We,v[2]=Fe,v[3]=Re,z.clearBufferuiv(z.COLOR,0,v)):(y[0]=ke,y[1]=We,y[2]=Fe,y[3]=Re,z.clearBufferiv(z.COLOR,0,y))}else F|=z.COLOR_BUFFER_BIT}te&&(F|=z.DEPTH_BUFFER_BIT),xe&&(F|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Ge,!1),t.removeEventListener("webglcontextrestored",at,!1),t.removeEventListener("webglcontextcreationerror",ft,!1),Te.dispose(),Ee.dispose(),Ae.dispose(),C.dispose(),fe.dispose(),we.dispose(),Ie.dispose(),Le.dispose(),J.dispose(),Oe.dispose(),ve.dispose(),ve.removeEventListener("sessionstart",Ha),ve.removeEventListener("sessionend",Va),Un.stop()};function Ge(D){D.preventDefault(),vh("WebGLRenderer: Context Lost."),E=!0}function at(){vh("WebGLRenderer: Context Restored."),E=!1;let D=k.autoReset,te=Xe.enabled,xe=Xe.autoUpdate,F=Xe.needsUpdate,O=Xe.type;le(),k.autoReset=D,Xe.enabled=te,Xe.autoUpdate=xe,Xe.needsUpdate=F,Xe.type=O}function ft(D){ot("WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function kt(D){let te=D.target;te.removeEventListener("dispose",kt),Vt(te)}function Vt(D){It(D),C.remove(D)}function It(D){let te=C.get(D).programs;te!==void 0&&(te.forEach(function(xe){Oe.releaseProgram(xe)}),D.isShaderMaterial&&Oe.releaseShaderCache(D))}this.renderBufferDirect=function(D,te,xe,F,O,Q){te===null&&(te=Z);let me=O.isMesh&&O.matrixWorld.determinant()<0,ye=lf(D,te,xe,F,O);ue.setMaterial(F,me);let Re=xe.index,ke=1;if(F.wireframe===!0){if(Re=Ne.getWireframeAttribute(xe),Re===void 0)return;ke=2}let We=xe.drawRange,Fe=xe.attributes.position,Be=We.start*ke,Qe=(We.start+We.count)*ke;Q!==null&&(Be=Math.max(Be,Q.start*ke),Qe=Math.min(Qe,(Q.start+Q.count)*ke)),Re!==null?(Be=Math.max(Be,0),Qe=Math.min(Qe,Re.count)):Fe!=null&&(Be=Math.max(Be,0),Qe=Math.min(Qe,Fe.count));let Je=Qe-Be;if(Je<0||Je===1/0)return;Le.setup(O,F,ye,xe,Re);let Et,_t=j;if(Re!==null&&(Et=he.get(Re),_t=Se,_t.setIndex(Et)),O.isMesh)F.wireframe===!0?(ue.setLineWidth(F.wireframeLinewidth*ge()),_t.setMode(z.LINES)):_t.setMode(z.TRIANGLES);else if(O.isLine){let Ke=F.linewidth;Ke===void 0&&(Ke=1),ue.setLineWidth(Ke*ge()),O.isLineSegments?_t.setMode(z.LINES):O.isLineLoop?_t.setMode(z.LINE_LOOP):_t.setMode(z.LINE_STRIP)}else O.isPoints?_t.setMode(z.POINTS):O.isSprite&&_t.setMode(z.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)oa("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),_t.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(X.get("WEBGL_multi_draw"))_t.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Ke=O._multiDrawStarts,Pt=O._multiDrawCounts,Mt=O._multiDrawCount,yn=Re?he.get(Re).bytesPerElement:1,Ji=C.get(F).currentProgram.getUniforms();for(let kn=0;kn<Mt;kn++)Ji.setValue(z,"_gl_DrawID",kn),_t.render(Ke[kn]/yn,Pt[kn])}else if(O.isInstancedMesh)_t.renderInstances(Be,Je,O.count);else if(xe.isInstancedBufferGeometry){let Ke=xe._maxInstanceCount!==void 0?xe._maxInstanceCount:1/0,Pt=Math.min(xe.instanceCount,Ke);_t.renderInstances(Be,Je,Pt)}else _t.render(Be,Je)};function nn(D,te,xe){D.transparent===!0&&D.side===Nt&&D.forceSinglePass===!1?(D.side=un,D.needsUpdate=!0,Ms(D,te,xe),D.side=os,D.needsUpdate=!0,Ms(D,te,xe),D.side=Nt):Ms(D,te,xe)}this.compile=function(D,te,xe=null){xe===null&&(xe=D),_=Ae.get(xe),_.init(te),A.push(_),xe.traverseVisible(function(O){O.isLight&&O.layers.test(te.layers)&&(_.pushLight(O),O.castShadow&&_.pushShadow(O))}),D!==xe&&D.traverseVisible(function(O){O.isLight&&O.layers.test(te.layers)&&(_.pushLight(O),O.castShadow&&_.pushShadow(O))}),_.setupLights();let F=new Set;return D.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let Q=O.material;if(Q)if(Array.isArray(Q))for(let me=0;me<Q.length;me++){let ye=Q[me];nn(ye,xe,O),F.add(ye)}else nn(Q,xe,O),F.add(Q)}),_=A.pop(),F},this.compileAsync=function(D,te,xe=null){let F=this.compile(D,te,xe);return new Promise(O=>{function Q(){if(F.forEach(function(me){C.get(me).currentProgram.isReady()&&F.delete(me)}),F.size===0){O(D);return}setTimeout(Q,10)}X.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let Oi=null;function zi(D){Oi&&Oi(D)}function Ha(){Un.stop()}function Va(){Un.start()}let Un=new Nm;Un.setAnimationLoop(zi),typeof self<"u"&&Un.setContext(self),this.setAnimationLoop=function(D){Oi=D,ve.setAnimationLoop(D),D===null?Un.stop():Un.start()},ve.addEventListener("sessionstart",Ha),ve.addEventListener("sessionend",Va),this.render=function(D,te){if(te!==void 0&&te.isCamera!==!0){ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;let xe=ve.enabled===!0&&ve.isPresenting===!0,F=P!==null&&(R===null||xe)&&P.begin(M,R);if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),te.parent===null&&te.matrixWorldAutoUpdate===!0&&te.updateMatrixWorld(),ve.enabled===!0&&ve.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(ve.cameraAutoUpdate===!0&&ve.updateCamera(te),te=ve.getCamera()),D.isScene===!0&&D.onBeforeRender(M,D,te,R),_=Ae.get(D,A.length),_.init(te),A.push(_),Y.multiplyMatrices(te.projectionMatrix,te.matrixWorldInverse),q.setFromProjectionMatrix(Y,_i,te.reversedDepth),oe=this.localClippingEnabled,K=ze.init(this.clippingPlanes,oe),w=Ee.get(D,S.length),w.init(),S.push(w),ve.enabled===!0&&ve.isPresenting===!0){let me=M.xr.getDepthSensingMesh();me!==null&&Vr(me,te,-1/0,M.sortObjects)}Vr(D,te,0,M.sortObjects),w.finish(),M.sortObjects===!0&&w.sort(Pe,Ue),pe=ve.enabled===!1||ve.isPresenting===!1||ve.hasDepthSensing()===!1,pe&&Te.addToRenderList(w,D),this.info.render.frame++,K===!0&&ze.beginShadows();let O=_.state.shadowsArray;if(Xe.render(O,D,te),K===!0&&ze.endShadows(),this.info.autoReset===!0&&this.info.reset(),(F&&P.hasRenderPass())===!1){let me=w.opaque,ye=w.transmissive;if(_.setupLights(),te.isArrayCamera){let Re=te.cameras;if(ye.length>0)for(let ke=0,We=Re.length;ke<We;ke++){let Fe=Re[ke];Wa(me,ye,D,Fe)}pe&&Te.render(D);for(let ke=0,We=Re.length;ke<We;ke++){let Fe=Re[ke];Ga(w,D,Fe,Fe.viewport)}}else ye.length>0&&Wa(me,ye,D,te),pe&&Te.render(D),Ga(w,D,te)}R!==null&&T===0&&(G.updateMultisampleRenderTarget(R),G.updateRenderTargetMipmap(R)),F&&P.end(M),D.isScene===!0&&D.onAfterRender(M,D,te),Le.resetDefaultState(),U=-1,L=null,A.pop(),A.length>0?(_=A[A.length-1],K===!0&&ze.setGlobalState(M.clippingPlanes,_.state.camera)):_=null,S.pop(),S.length>0?w=S[S.length-1]:w=null};function Vr(D,te,xe,F){if(D.visible===!1)return;if(D.layers.test(te.layers)){if(D.isGroup)xe=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(te);else if(D.isLight)_.pushLight(D),D.castShadow&&_.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||q.intersectsSprite(D)){F&&W.setFromMatrixPosition(D.matrixWorld).applyMatrix4(Y);let me=Ie.update(D),ye=D.material;ye.visible&&w.push(D,me,ye,xe,W.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||q.intersectsObject(D))){let me=Ie.update(D),ye=D.material;if(F&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),W.copy(D.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),W.copy(me.boundingSphere.center)),W.applyMatrix4(D.matrixWorld).applyMatrix4(Y)),Array.isArray(ye)){let Re=me.groups;for(let ke=0,We=Re.length;ke<We;ke++){let Fe=Re[ke],Be=ye[Fe.materialIndex];Be&&Be.visible&&w.push(D,me,Be,xe,W.z,Fe)}}else ye.visible&&w.push(D,me,ye,xe,W.z,null)}}let Q=D.children;for(let me=0,ye=Q.length;me<ye;me++)Vr(Q[me],te,xe,F)}function Ga(D,te,xe,F){let{opaque:O,transmissive:Q,transparent:me}=D;_.setupLightsView(xe),K===!0&&ze.setGlobalState(M.clippingPlanes,xe),F&&ue.viewport(B.copy(F)),O.length>0&&Qs(O,te,xe),Q.length>0&&Qs(Q,te,xe),me.length>0&&Qs(me,te,xe),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function Wa(D,te,xe,F){if((xe.isScene===!0?xe.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[F.id]===void 0){let Be=X.has("EXT_color_buffer_half_float")||X.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[F.id]=new Vn(1,1,{generateMipmaps:!0,type:Be?qi:On,minFilter:oi,samples:ne.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Tt.workingColorSpace})}let Q=_.state.transmissionRenderTarget[F.id],me=F.viewport||B;Q.setSize(me.z*M.transmissionResolutionScale,me.w*M.transmissionResolutionScale);let ye=M.getRenderTarget(),Re=M.getActiveCubeFace(),ke=M.getActiveMipmapLevel();M.setRenderTarget(Q),M.getClearColor(ae),re=M.getClearAlpha(),re<1&&M.setClearColor(16777215,.5),M.clear(),pe&&Te.render(xe);let We=M.toneMapping;M.toneMapping=Ci;let Fe=F.viewport;if(F.viewport!==void 0&&(F.viewport=void 0),_.setupLightsView(F),K===!0&&ze.setGlobalState(M.clippingPlanes,F),Qs(D,xe,F),G.updateMultisampleRenderTarget(Q),G.updateRenderTargetMipmap(Q),X.has("WEBGL_multisampled_render_to_texture")===!1){let Be=!1;for(let Qe=0,Je=te.length;Qe<Je;Qe++){let Et=te[Qe],{object:_t,geometry:Ke,material:Pt,group:Mt}=Et;if(Pt.side===Nt&&_t.layers.test(F.layers)){let yn=Pt.side;Pt.side=un,Pt.needsUpdate=!0,qa(_t,xe,F,Ke,Pt,Mt),Pt.side=yn,Pt.needsUpdate=!0,Be=!0}}Be===!0&&(G.updateMultisampleRenderTarget(Q),G.updateRenderTargetMipmap(Q))}M.setRenderTarget(ye,Re,ke),M.setClearColor(ae,re),Fe!==void 0&&(F.viewport=Fe),M.toneMapping=We}function Qs(D,te,xe){let F=te.isScene===!0?te.overrideMaterial:null;for(let O=0,Q=D.length;O<Q;O++){let me=D[O],{object:ye,geometry:Re,group:ke}=me,We=me.material;We.allowOverride===!0&&F!==null&&(We=F),ye.layers.test(xe.layers)&&qa(ye,te,xe,Re,We,ke)}}function qa(D,te,xe,F,O,Q){D.onBeforeRender(M,te,xe,F,O,Q),D.modelViewMatrix.multiplyMatrices(xe.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),O.onBeforeRender(M,te,xe,F,D,Q),O.transparent===!0&&O.side===Nt&&O.forceSinglePass===!1?(O.side=un,O.needsUpdate=!0,M.renderBufferDirect(xe,te,F,O,D,Q),O.side=os,O.needsUpdate=!0,M.renderBufferDirect(xe,te,F,O,D,Q),O.side=Nt):M.renderBufferDirect(xe,te,F,O,D,Q),D.onAfterRender(M,te,xe,F,O,Q)}function Ms(D,te,xe){te.isScene!==!0&&(te=Z);let F=C.get(D),O=_.state.lights,Q=_.state.shadowsArray,me=O.state.version,ye=Oe.getParameters(D,O.state,Q,te,xe),Re=Oe.getProgramCacheKey(ye),ke=F.programs;F.environment=D.isMeshStandardMaterial?te.environment:null,F.fog=te.fog,F.envMap=(D.isMeshStandardMaterial?we:fe).get(D.envMap||F.environment),F.envMapRotation=F.environment!==null&&D.envMap===null?te.environmentRotation:D.envMapRotation,ke===void 0&&(D.addEventListener("dispose",kt),ke=new Map,F.programs=ke);let We=ke.get(Re);if(We!==void 0){if(F.currentProgram===We&&F.lightsStateVersion===me)return Xa(D,ye),We}else ye.uniforms=Oe.getUniforms(D),D.onBeforeCompile(ye,M),We=Oe.acquireProgram(ye,Re),ke.set(Re,We),F.uniforms=ye.uniforms;let Fe=F.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(Fe.clippingPlanes=ze.uniform),Xa(D,ye),F.needsLights=Ss(D),F.lightsStateVersion=me,F.needsLights&&(Fe.ambientLightColor.value=O.state.ambient,Fe.lightProbe.value=O.state.probe,Fe.directionalLights.value=O.state.directional,Fe.directionalLightShadows.value=O.state.directionalShadow,Fe.spotLights.value=O.state.spot,Fe.spotLightShadows.value=O.state.spotShadow,Fe.rectAreaLights.value=O.state.rectArea,Fe.ltc_1.value=O.state.rectAreaLTC1,Fe.ltc_2.value=O.state.rectAreaLTC2,Fe.pointLights.value=O.state.point,Fe.pointLightShadows.value=O.state.pointShadow,Fe.hemisphereLights.value=O.state.hemi,Fe.directionalShadowMap.value=O.state.directionalShadowMap,Fe.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Fe.spotShadowMap.value=O.state.spotShadowMap,Fe.spotLightMatrix.value=O.state.spotLightMatrix,Fe.spotLightMap.value=O.state.spotLightMap,Fe.pointShadowMap.value=O.state.pointShadowMap,Fe.pointShadowMatrix.value=O.state.pointShadowMatrix),F.currentProgram=We,F.uniformsList=null,We}function er(D){if(D.uniformsList===null){let te=D.currentProgram.getUniforms();D.uniformsList=Ma.seqWithValue(te.seq,D.uniforms)}return D.uniformsList}function Xa(D,te){let xe=C.get(D);xe.outputColorSpace=te.outputColorSpace,xe.batching=te.batching,xe.batchingColor=te.batchingColor,xe.instancing=te.instancing,xe.instancingColor=te.instancingColor,xe.instancingMorph=te.instancingMorph,xe.skinning=te.skinning,xe.morphTargets=te.morphTargets,xe.morphNormals=te.morphNormals,xe.morphColors=te.morphColors,xe.morphTargetsCount=te.morphTargetsCount,xe.numClippingPlanes=te.numClippingPlanes,xe.numIntersection=te.numClipIntersection,xe.vertexAlphas=te.vertexAlphas,xe.vertexTangents=te.vertexTangents,xe.toneMapping=te.toneMapping}function lf(D,te,xe,F,O){te.isScene!==!0&&(te=Z),G.resetTextureUnits();let Q=te.fog,me=F.isMeshStandardMaterial?te.environment:null,ye=R===null?M.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:hr,Re=(F.isMeshStandardMaterial?we:fe).get(F.envMap||me),ke=F.vertexColors===!0&&!!xe.attributes.color&&xe.attributes.color.itemSize===4,We=!!xe.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),Fe=!!xe.morphAttributes.position,Be=!!xe.morphAttributes.normal,Qe=!!xe.morphAttributes.color,Je=Ci;F.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Je=M.toneMapping);let Et=xe.morphAttributes.position||xe.morphAttributes.normal||xe.morphAttributes.color,_t=Et!==void 0?Et.length:0,Ke=C.get(F),Pt=_.state.lights;if(K===!0&&(oe===!0||D!==L)){let Rt=D===L&&F.id===U;ze.setState(F,D,Rt)}let Mt=!1;F.version===Ke.__version?(Ke.needsLights&&Ke.lightsStateVersion!==Pt.state.version||Ke.outputColorSpace!==ye||O.isBatchedMesh&&Ke.batching===!1||!O.isBatchedMesh&&Ke.batching===!0||O.isBatchedMesh&&Ke.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Ke.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Ke.instancing===!1||!O.isInstancedMesh&&Ke.instancing===!0||O.isSkinnedMesh&&Ke.skinning===!1||!O.isSkinnedMesh&&Ke.skinning===!0||O.isInstancedMesh&&Ke.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Ke.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Ke.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Ke.instancingMorph===!1&&O.morphTexture!==null||Ke.envMap!==Re||F.fog===!0&&Ke.fog!==Q||Ke.numClippingPlanes!==void 0&&(Ke.numClippingPlanes!==ze.numPlanes||Ke.numIntersection!==ze.numIntersection)||Ke.vertexAlphas!==ke||Ke.vertexTangents!==We||Ke.morphTargets!==Fe||Ke.morphNormals!==Be||Ke.morphColors!==Qe||Ke.toneMapping!==Je||Ke.morphTargetsCount!==_t)&&(Mt=!0):(Mt=!0,Ke.__version=F.version);let yn=Ke.currentProgram;Mt===!0&&(yn=Ms(F,te,O));let Ji=!1,kn=!1,Ki=!1,Me=yn.getUniforms(),rt=Ke.uniforms;if(ue.useProgram(yn.program)&&(Ji=!0,kn=!0,Ki=!0),F.id!==U&&(U=F.id,kn=!0),Ji||L!==D){ue.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),Me.setValue(z,"projectionMatrix",D.projectionMatrix),Me.setValue(z,"viewMatrix",D.matrixWorldInverse);let Yt=Me.map.cameraPosition;Yt!==void 0&&Yt.setValue(z,se.setFromMatrixPosition(D.matrixWorld)),ne.logarithmicDepthBuffer&&Me.setValue(z,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&Me.setValue(z,"isOrthographic",D.isOrthographicCamera===!0),L!==D&&(L=D,kn=!0,Ki=!0)}if(Ke.needsLights&&(Pt.state.directionalShadowMap.length>0&&Me.setValue(z,"directionalShadowMap",Pt.state.directionalShadowMap,G),Pt.state.spotShadowMap.length>0&&Me.setValue(z,"spotShadowMap",Pt.state.spotShadowMap,G),Pt.state.pointShadowMap.length>0&&Me.setValue(z,"pointShadowMap",Pt.state.pointShadowMap,G)),O.isSkinnedMesh){Me.setOptional(z,O,"bindMatrix"),Me.setOptional(z,O,"bindMatrixInverse");let Rt=O.skeleton;Rt&&(Rt.boneTexture===null&&Rt.computeBoneTexture(),Me.setValue(z,"boneTexture",Rt.boneTexture,G))}O.isBatchedMesh&&(Me.setOptional(z,O,"batchingTexture"),Me.setValue(z,"batchingTexture",O._matricesTexture,G),Me.setOptional(z,O,"batchingIdTexture"),Me.setValue(z,"batchingIdTexture",O._indirectTexture,G),Me.setOptional(z,O,"batchingColorTexture"),O._colorsTexture!==null&&Me.setValue(z,"batchingColorTexture",O._colorsTexture,G));let Bt=xe.morphAttributes;if((Bt.position!==void 0||Bt.normal!==void 0||Bt.color!==void 0)&&je.update(O,xe,yn),(kn||Ke.receiveShadow!==O.receiveShadow)&&(Ke.receiveShadow=O.receiveShadow,Me.setValue(z,"receiveShadow",O.receiveShadow)),F.isMeshGouraudMaterial&&F.envMap!==null&&(rt.envMap.value=Re,rt.flipEnvMap.value=Re.isCubeTexture&&Re.isRenderTargetTexture===!1?-1:1),F.isMeshStandardMaterial&&F.envMap===null&&te.environment!==null&&(rt.envMapIntensity.value=te.environmentIntensity),rt.dfgLUT!==void 0&&(rt.dfgLUT.value=Gb()),kn&&(Me.setValue(z,"toneMappingExposure",M.toneMappingExposure),Ke.needsLights&&tr(rt,Ki),Q&&F.fog===!0&&$e.refreshFogUniforms(rt,Q),$e.refreshMaterialUniforms(rt,F,ce,ee,_.state.transmissionRenderTarget[D.id]),Ma.upload(z,er(Ke),rt,G)),F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(Ma.upload(z,er(Ke),rt,G),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&Me.setValue(z,"center",O.center),Me.setValue(z,"modelViewMatrix",O.modelViewMatrix),Me.setValue(z,"normalMatrix",O.normalMatrix),Me.setValue(z,"modelMatrix",O.matrixWorld),F.isShaderMaterial||F.isRawShaderMaterial){let Rt=F.uniformsGroups;for(let Yt=0,vi=Rt.length;Yt<vi;Yt++){let Ln=Rt[Yt];J.update(Ln,yn),J.bind(Ln,yn)}}return yn}function tr(D,te){D.ambientLightColor.needsUpdate=te,D.lightProbe.needsUpdate=te,D.directionalLights.needsUpdate=te,D.directionalLightShadows.needsUpdate=te,D.pointLights.needsUpdate=te,D.pointLightShadows.needsUpdate=te,D.spotLights.needsUpdate=te,D.spotLightShadows.needsUpdate=te,D.rectAreaLights.needsUpdate=te,D.hemisphereLights.needsUpdate=te}function Ss(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return I},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(D,te,xe){let F=C.get(D);F.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,F.__autoAllocateDepthBuffer===!1&&(F.__useRenderToTexture=!1),C.get(D.texture).__webglTexture=te,C.get(D.depthTexture).__webglTexture=F.__autoAllocateDepthBuffer?void 0:xe,F.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,te){let xe=C.get(D);xe.__webglFramebuffer=te,xe.__useDefaultFramebuffer=te===void 0};let cf=z.createFramebuffer();this.setRenderTarget=function(D,te=0,xe=0){R=D,I=te,T=xe;let F=null,O=!1,Q=!1;if(D){let ye=C.get(D);if(ye.__useDefaultFramebuffer!==void 0){ue.bindFramebuffer(z.FRAMEBUFFER,ye.__webglFramebuffer),B.copy(D.viewport),N.copy(D.scissor),V=D.scissorTest,ue.viewport(B),ue.scissor(N),ue.setScissorTest(V),U=-1;return}else if(ye.__webglFramebuffer===void 0)G.setupRenderTarget(D);else if(ye.__hasExternalTextures)G.rebindTextures(D,C.get(D.texture).__webglTexture,C.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let We=D.depthTexture;if(ye.__boundDepthTexture!==We){if(We!==null&&C.has(We)&&(D.width!==We.image.width||D.height!==We.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");G.setupDepthRenderbuffer(D)}}let Re=D.texture;(Re.isData3DTexture||Re.isDataArrayTexture||Re.isCompressedArrayTexture)&&(Q=!0);let ke=C.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(ke[te])?F=ke[te][xe]:F=ke[te],O=!0):D.samples>0&&G.useMultisampledRTT(D)===!1?F=C.get(D).__webglMultisampledFramebuffer:Array.isArray(ke)?F=ke[xe]:F=ke,B.copy(D.viewport),N.copy(D.scissor),V=D.scissorTest}else B.copy(de).multiplyScalar(ce).floor(),N.copy(be).multiplyScalar(ce).floor(),V=$;if(xe!==0&&(F=cf),ue.bindFramebuffer(z.FRAMEBUFFER,F)&&ue.drawBuffers(D,F),ue.viewport(B),ue.scissor(N),ue.setScissorTest(V),O){let ye=C.get(D.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+te,ye.__webglTexture,xe)}else if(Q){let ye=te;for(let Re=0;Re<D.textures.length;Re++){let ke=C.get(D.textures[Re]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Re,ke.__webglTexture,xe,ye)}}else if(D!==null&&xe!==0){let ye=C.get(D.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,ye.__webglTexture,xe)}U=-1},this.readRenderTargetPixels=function(D,te,xe,F,O,Q,me,ye=0){if(!(D&&D.isWebGLRenderTarget)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Re=C.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&me!==void 0&&(Re=Re[me]),Re){ue.bindFramebuffer(z.FRAMEBUFFER,Re);try{let ke=D.textures[ye],We=ke.format,Fe=ke.type;if(!ne.textureFormatReadable(We)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ne.textureTypeReadable(Fe)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}te>=0&&te<=D.width-F&&xe>=0&&xe<=D.height-O&&(D.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+ye),z.readPixels(te,xe,F,O,_e.convert(We),_e.convert(Fe),Q))}finally{let ke=R!==null?C.get(R).__webglFramebuffer:null;ue.bindFramebuffer(z.FRAMEBUFFER,ke)}}},this.readRenderTargetPixelsAsync=async function(D,te,xe,F,O,Q,me,ye=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Re=C.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&me!==void 0&&(Re=Re[me]),Re)if(te>=0&&te<=D.width-F&&xe>=0&&xe<=D.height-O){ue.bindFramebuffer(z.FRAMEBUFFER,Re);let ke=D.textures[ye],We=ke.format,Fe=ke.type;if(!ne.textureFormatReadable(We))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ne.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Be=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,Be),z.bufferData(z.PIXEL_PACK_BUFFER,Q.byteLength,z.STREAM_READ),D.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+ye),z.readPixels(te,xe,F,O,_e.convert(We),_e.convert(Fe),0);let Qe=R!==null?C.get(R).__webglFramebuffer:null;ue.bindFramebuffer(z.FRAMEBUFFER,Qe);let Je=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await rm(z,Je,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,Be),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,Q),z.deleteBuffer(Be),z.deleteSync(Je),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,te=null,xe=0){let F=Math.pow(2,-xe),O=Math.floor(D.image.width*F),Q=Math.floor(D.image.height*F),me=te!==null?te.x:0,ye=te!==null?te.y:0;G.setTexture2D(D,0),z.copyTexSubImage2D(z.TEXTURE_2D,xe,0,0,me,ye,O,Q),ue.unbindTexture()};let df=z.createFramebuffer(),ff=z.createFramebuffer();this.copyTextureToTexture=function(D,te,xe=null,F=null,O=0,Q=null){Q===null&&(O!==0?(oa("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=O,O=0):Q=0);let me,ye,Re,ke,We,Fe,Be,Qe,Je,Et=D.isCompressedTexture?D.mipmaps[Q]:D.image;if(xe!==null)me=xe.max.x-xe.min.x,ye=xe.max.y-xe.min.y,Re=xe.isBox3?xe.max.z-xe.min.z:1,ke=xe.min.x,We=xe.min.y,Fe=xe.isBox3?xe.min.z:0;else{let Bt=Math.pow(2,-O);me=Math.floor(Et.width*Bt),ye=Math.floor(Et.height*Bt),D.isDataArrayTexture?Re=Et.depth:D.isData3DTexture?Re=Math.floor(Et.depth*Bt):Re=1,ke=0,We=0,Fe=0}F!==null?(Be=F.x,Qe=F.y,Je=F.z):(Be=0,Qe=0,Je=0);let _t=_e.convert(te.format),Ke=_e.convert(te.type),Pt;te.isData3DTexture?(G.setTexture3D(te,0),Pt=z.TEXTURE_3D):te.isDataArrayTexture||te.isCompressedArrayTexture?(G.setTexture2DArray(te,0),Pt=z.TEXTURE_2D_ARRAY):(G.setTexture2D(te,0),Pt=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,te.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,te.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,te.unpackAlignment);let Mt=z.getParameter(z.UNPACK_ROW_LENGTH),yn=z.getParameter(z.UNPACK_IMAGE_HEIGHT),Ji=z.getParameter(z.UNPACK_SKIP_PIXELS),kn=z.getParameter(z.UNPACK_SKIP_ROWS),Ki=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,Et.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,Et.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,ke),z.pixelStorei(z.UNPACK_SKIP_ROWS,We),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Fe);let Me=D.isDataArrayTexture||D.isData3DTexture,rt=te.isDataArrayTexture||te.isData3DTexture;if(D.isDepthTexture){let Bt=C.get(D),Rt=C.get(te),Yt=C.get(Bt.__renderTarget),vi=C.get(Rt.__renderTarget);ue.bindFramebuffer(z.READ_FRAMEBUFFER,Yt.__webglFramebuffer),ue.bindFramebuffer(z.DRAW_FRAMEBUFFER,vi.__webglFramebuffer);for(let Ln=0;Ln<Re;Ln++)Me&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,C.get(D).__webglTexture,O,Fe+Ln),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,C.get(te).__webglTexture,Q,Je+Ln)),z.blitFramebuffer(ke,We,me,ye,Be,Qe,me,ye,z.DEPTH_BUFFER_BIT,z.NEAREST);ue.bindFramebuffer(z.READ_FRAMEBUFFER,null),ue.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(O!==0||D.isRenderTargetTexture||C.has(D)){let Bt=C.get(D),Rt=C.get(te);ue.bindFramebuffer(z.READ_FRAMEBUFFER,df),ue.bindFramebuffer(z.DRAW_FRAMEBUFFER,ff);for(let Yt=0;Yt<Re;Yt++)Me?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Bt.__webglTexture,O,Fe+Yt):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Bt.__webglTexture,O),rt?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Rt.__webglTexture,Q,Je+Yt):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Rt.__webglTexture,Q),O!==0?z.blitFramebuffer(ke,We,me,ye,Be,Qe,me,ye,z.COLOR_BUFFER_BIT,z.NEAREST):rt?z.copyTexSubImage3D(Pt,Q,Be,Qe,Je+Yt,ke,We,me,ye):z.copyTexSubImage2D(Pt,Q,Be,Qe,ke,We,me,ye);ue.bindFramebuffer(z.READ_FRAMEBUFFER,null),ue.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else rt?D.isDataTexture||D.isData3DTexture?z.texSubImage3D(Pt,Q,Be,Qe,Je,me,ye,Re,_t,Ke,Et.data):te.isCompressedArrayTexture?z.compressedTexSubImage3D(Pt,Q,Be,Qe,Je,me,ye,Re,_t,Et.data):z.texSubImage3D(Pt,Q,Be,Qe,Je,me,ye,Re,_t,Ke,Et):D.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,Q,Be,Qe,me,ye,_t,Ke,Et.data):D.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,Q,Be,Qe,Et.width,Et.height,_t,Et.data):z.texSubImage2D(z.TEXTURE_2D,Q,Be,Qe,me,ye,_t,Ke,Et);z.pixelStorei(z.UNPACK_ROW_LENGTH,Mt),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,yn),z.pixelStorei(z.UNPACK_SKIP_PIXELS,Ji),z.pixelStorei(z.UNPACK_SKIP_ROWS,kn),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Ki),Q===0&&te.generateMipmaps&&z.generateMipmap(Pt),ue.unbindTexture()},this.initRenderTarget=function(D){C.get(D).__webglFramebuffer===void 0&&G.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?G.setTextureCube(D,0):D.isData3DTexture?G.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?G.setTexture2DArray(D,0):G.setTexture2D(D,0),ue.unbindTexture()},this.resetState=function(){I=0,T=0,R=null,ue.reset(),Le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Tt._getUnpackColorSpace()}};async function Bm(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Ce),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let l=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),c=r.getParameter(r.MAX_VIEWPORT_DIMS),f=(m,u)=>{let v=Math.min(m/a.x,u/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*v)),Math.max(1,Math.floor(a.y*v))]},[d,h]=f(Math.min(l,c?.[0]??l),Math.min(l,c?.[1]??l)),p=document.createElement("canvas"),g=p.getContext("2d",{alpha:!1});if(!g)throw new Error("Could not create the image canvas.");let x=s.filter(m=>m?.visible);try{for(let m of x)m.visible=!1;if(n.setDrawingBufferSize(d,h,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<d||r.drawingBufferHeight<h)&&([d,h]=f(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(d,h,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==d||r.drawingBufferHeight!==h)throw new Error("Could not render the full image.");p.width=d,p.height=h,g.drawImage(n.domElement,0,0)}finally{for(let m of x)m.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await Bh(p,i),{width:d,height:h}}async function Bh(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function Hm(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var Vm=`varying vec3 lacquerPosition;
`,Wb=`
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
`,qb=`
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
`;function Ed(n){return n.onBeforeCompile=e=>{e.vertexShader=Vm+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),e.fragmentShader=Vm+Wb+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+qb)},n.customProgramCacheKey=()=>"lacquer-v1",n.needsUpdate=!0,n}var Vh=2*Math.PI,Gm=[-1,1],Xm=zt.lerp,Xb=14804197,$b=13224650,Wm=10265771,Jo=6449778,qm=3160131,Yb=4412774,Hh=12502730,Ko=1647662,jb=2369063;function Qo(){let n=[],e=[],t=[],i=[],s=new Ze;function r(d,h,p=1){return n.push(...d),s.set(h).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(d,h,p,g=!1){let x=n.length/3;d.forEach((m,u)=>{for(let v=0;v<h;v++){let[y,w,_]=p(m,Vh*v/h,u,v);if(r(y,w,_),!u)continue;let S=x+h*(u-1)+v,A=x+h*(u-1)+(v+1)%h;g?t.push(S,S+h,A,A,S+h,A+h):t.push(S,A,S+h,A,A+h,S+h)}})}function o(d,h,p,g,x){let m=n.length/3;x&&d.scale(...x),g&&d.applyQuaternion(g),d.translate(...p);let{position:u,normal:v}=d.attributes;i.push([m,v.array]);for(let y=0;y<u.count;y++)r([u.getX(y),u.getY(y),u.getZ(y)],h);for(let y of d.index.array)t.push(m+y);d.dispose()}function l(d,h,p){o(new Wn(1,24,13),d,h,null,p)}function c(d,h,p,g,x=g){let m=new H(...h),u=new H(...p),v=u.clone().sub(m),y=new Mn().setFromUnitVectors(new H(0,1,0),v.clone().normalize());o(new Ei(x,g,v.length(),g>.014?32:14),d,m.lerp(u,.5).toArray(),y)}function f(d,h,p=16777215){let g=new st;g.setAttribute("position",new He(n,3)),g.setAttribute("color",new He(e,3)),g.setIndex(t),g.computeVertexNormals();for(let[v,y]of i)g.attributes.normal.array.set(y,v*3);let x=h==="trim-inlays",m=new Qt({color:p,metalness:x?.18:.045,roughness:x?.48:.62,vertexColors:!0,side:Nt});Ed(m);let u=new ct(g,m);return u.name=h,u.castShadow=u.receiveShadow=!0,d.add(u),u}return{lathe:a,ball:l,rod:c,render:f,add:o}}function Td(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let l=n[i+1][o],c=a-(n[i-1]?.[o]??a),f=l-a,d=(n[i+2]?.[o]??l)-l,h=(p,g)=>p*g<=0?0:2*p*g/(p+g);return Xm(a,l,r*r*(3-2*r))+r*(1-r)*((1-r)*h(c,f)-r*h(f,d))}))}return t.push(n.at(-1)),t}function Gh(n,e){let t=n==="dusk",i=n==="mist"||t,s=new vt;s.name="blue-miniature";let r=Qo(),a=Qo(),o=Qo(),l=t?12042696:i?Xb:$b,c=t?7701390:i?Yb:9344667;function f(p,g,x){let m=Td(p,5);r.lathe(m,64,([u,v,y,w,_],S)=>{let A=Math.sin(S),P=[v*Math.cos(S),y+A*(A<0?_:w),u],M=A<-.01?x:g;return[P,M,1-.045*Math.exp(-Math.abs(A)*7)]})}if(i)if(f(t?[[-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],[-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],[.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],[.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],[1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]]:[[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],[-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],[.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],[1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],l,c),f(t?[[-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],[-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]]:[[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],[-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],t?10201781:13883352,Wm),o.ball(Ko,[0,.153,-.184],[.095,.085,.014]),o.ball(qm,[0,.155,-.172],[.078,.066,.009]),t){for(let[p,g,x]of[[-.18,.153,.097],[-1.055,.155,.069]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([m,u],v,y)=>[[x*u*Math.cos(v),g+.88*x*u*Math.sin(v),p+m*Math.sign(p+.6)],y===0?Jo:y===3?Ko:Hh]);o.ball(Ko,[0,.155,-1.056],[.063,.054,.007])}else o.ball(4674399,[0,.153,-1.012],[.067,.061,.018]),o.ball(Ko,[0,.15,-1.022],[.052,.05,.011]);else f([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],l,c),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(Ko,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016);let d=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function h(p,g,x,m){let u=Math.cos(x),v=Math.sin(x);a.lathe(p,d.length,([y,w,_,S,A],P,M,E)=>{let[I,T]=d[E],R=(E===5||E===21)&&M>2,U=(M<2?.9:1)*(R?.73:E<5?.94:1);return[[g*(y*u-A*T*v),w+y*v+A*T*u,Xm(_,S,I)],m,U]},g<0)}for(let p of Gm){h(Td(t?[[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],[1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],[2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:i?[[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],[1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:[[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],[1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]],5),p,0,l),h(Td(t?[[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],[.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:i?[[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],[.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:[[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],[.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]],4),p,t?.829:i?.91:.82,l),o.ball(i?3754324:5988964,[.121*p,i?-.043:.013,-.092],i?[.077,.058,.323]:[.053,.041,.255]);let m=p>0?5400932:7821141;if(t||o.ball(m,[p*(i?2.225:2.082),i?.06:.093,i?-.269:.015],[.014,.009,.022]),t)o.ball(m,[p*2.246,.034,-.199],[.009,.007,.015]);else if(i)for(let u of[-.96,-.83])o.rod(Jo,[p*.047,.235,u],[p*.065,.253,u-.042],.007,.005)}if(!i){h(Td([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,Jo);let p=Qo();for(let x=0;x<3;x++){let m=Vh*x/3,u=(v,y,w)=>[Math.cos(m)*v-Math.sin(m)*y,Math.sin(m)*v+Math.cos(m)*y,w];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([v,y,w],_)=>[u(v,w+y*Math.cos(_),.38*y*Math.sin(_)),v>.26?Jo:2567734])}let g=p.render(s,"spinning-art");if(g.position.set(0,.027,-1.137),g.material.transparent=!0,g.material.opacity=e==="studio"?.92:.62,g.material.depthWrite=!1,g.castShadow=!1,e==="studio"){let x=Qo(),m=new Mn().setFromAxisAngle(new H(0,1,0),Math.PI/2);for(let u of[0,-1,1]){let v=u*.296,y=u?-.129:.612,w=u?-.351:-.345,_=u?.051:.042,S=[.066*u,-.054,u?-.095:.534],A=[v*.83,w+.118,y-.025];x.rod(Jo,S,A,.016,.013),x.rod(Hh,A,[v,w+.031,y],.013,.009),x.rod(qm,[v,w+.031,y],[v,w,y],.012,.011),x.rod(6712172,[v,w+.122,y-.025],[u*.052,-.063,u?.039:.577],.005),x.add(new qn(_,.015,16,48),jb,[v,w,y],m),x.rod(8750468,[v-.014,w,y],[v+.014,w,y],_-.012),x.rod(3948610,[v-.015,w,y],[v+.015,w,y],_*.52),x.rod(Wm,[v-.016,w,y],[v+.016,w,y],_*.28);for(let P of Gm)for(let M=0;M<6;M++){let E=Vh*M/6;x.ball(Hh,[v+P*.015,w+_*.4*Math.sin(E),y+_*.4*Math.cos(E)],[.0015,.002,.002])}}x.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var Zb=4343892,Jb=14211027,Wh={graphite:{paint:Zb,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:Jb,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function Ea(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function Kb(n,e){let{sweep:t,depth:i}=Wh[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function Ad(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return Gh(n,e);if(!Object.hasOwn(Wh,n))return Gh("cloud",e);let t=Wh[n],i=new vt;i.name="blue-miniature";let s=new Qt({color:t.paint,metalness:.27,roughness:.51,side:Nt}),r=new Qt({color:t.edge,metalness:.43,roughness:.55}),a=new Qt({color:t.crest,metalness:.27,roughness:.63}),o=[],l=[],c=[],f=(v,y,w=1)=>{let _=Math.abs(v),S=Kb(n,_),A=Math.pow(Math.max(0,Math.sin(y*Math.PI)),.72),P=Math.exp(-Math.pow(v*9,2))*(1-.52*y);return[v*(2.1-.055*y),S.rise+w*S.thick*A+.085*P*A,S.front+(S.back-S.front)*y]};for(let v of[1,-1]){let y=o.length/3;for(let w=0;w<=20;w++)for(let _=0;_<=80;_++)if(o.push(...f(_/40-1,w/20,v)),_&&w){let S=y+w*81+_;v>0?l.push(S-82,S-81,S,S-82,S,S-1):l.push(S-82,S,S-81,S-82,S-1,S)}}let d=new st;d.setAttribute("position",new He(o,3)),d.setIndex(l),d.computeVertexNormals();let h=new ct(d,s);h.name="sculpted-wing",i.add(h);function p(v,y,w,_){let A=P=>{let M=f(v+(w-v)*P/24,y+(_-y)*P/24);return M[1]+=.006,M};for(let P=0;P<24;P++)c.push(...A(P),...A(P+1))}function g(v,y,w,_,S=[0,0,0]){let A=new ct(v,y);A.position.set(...w),A.scale.set(..._),A.rotation.set(...S),i.add(A)}let x=new Wn(1,32,18),m=new ri;g(x,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),g(x,r,[0,.245,.2],[.068,.007,.14]);for(let v of[-1,1]){for(let w of[.135,.36,.75,.92])p(w*v,.07,w*v,.93);p(.14*v,.78,.99*v,.78),p(.14*v,.92,.99*v,.92),p(.39*v,.09,.95*v,.09);let y=f(v*.956,.55);g(m,r,y,[.11,.009,.11],[0,.49*v,.11*v])}let u=new st;return u.setAttribute("position",new He(c,3)),i.add(new bo(u,new Si({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(v=>{v.userData.assetId=e,v.isMesh&&(v.castShadow=v.receiveShadow=!0)}),i}var Qb={cloud:{outline:"M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z",trim:"M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z"},dusk:{outline:"M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z",trim:"M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function Vs(n,e=24){let t=Ea(n),{outline:i,enamel:s,trim:r,prop:a=""}=Qb[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function qh(n){return Math.round(zt.clamp(32*(42/n)**.32,22,38))}function $m(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function e3(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(l=>e(r,l[0])||e(r,l[l.length-1]));if(a<0){let l=s[0];if(t.some(c=>e(l,c[0])||e(l,c[c.length-1]))){s.reverse();continue}Math.abs(r[0]-l[0])===360&&l[1]<-60&&s.push([r[0],-90],[l[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function Ym(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of e3(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new ur(n)}var jm=`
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
}`;function t3(n){let e=new Map;for(let t of n.assets){if(!Ut(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:Ea(t),level:Dn(t),ids:[],names:[]};r.ids.push(s),r.names.push(ut(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function Zm(n,e){let t=t3(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),l;try{l=new Yi({antialias:!0,alpha:!0})}catch{}let c=new Xt(25,1,.01,70),f=new ai,d=new Map,h=new Ri(14084607,9076869,1.55),p=new Rn(16770763,3.8);p.position.set(-3,3,-2);let g=new Rn(10081791,2.6);g.position.set(3,.6,1),f.add(h,p,g);let x=i.querySelector(".hangar-caption"),m=i.querySelector(".hangar-controls"),u=new En,v=new H,y=new yt,w,_,S,A,P,M,E,I,T,R,U=matchMedia("(prefers-reduced-motion: reduce)"),L=!1,B=-1/0;function N(){return["cloud","mist","dusk"].includes(R?.style)}function V(Y){!T||!l||U.matches||(!document.hidden&&Y-B>=1e3/30&&(B=Y,T.rotation.z=Y*.018,l.render(f,c)),I=requestAnimationFrame(V))}function ae(){cancelAnimationFrame(I),T&&!U.matches&&(I=requestAnimationFrame(V))}U.addEventListener("change",ae);function re(){if(!w||!l)return;let Y=N()?8.7:5;c.position.set(0,Math.sin(A)*Y,Math.cos(A)*Y),c.lookAt(0,0,0),N()&&!L&&c.rotateZ(R.style==="mist"?-.18:-.092),w.rotation.y=S,c.zoom=1,c.clearViewOffset(),c.updateMatrixWorld(),w.updateMatrixWorld(),u.makeEmpty(),w.traverse(ue=>{let k=ue.geometry?.attributes.position;if(!(!k||ue===T||!ue.visible)){y.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(ue.matrixWorld);for(let C=0;C<k.count;C++)u.expandByPoint(v.fromBufferAttribute(k,C).applyMatrix4(y))}});let{min:se,max:W}=u,Z=M<660||c.aspect<1.6,pe=Z?x.offsetTop+x.offsetHeight+8:E*.1,ge=Z?m.offsetTop-8:E*.9,z=Z?.9:zt.clamp(1.05-.155*c.aspect,.66,.8),De=Math.min(2*z/(W.x-se.x),2*Math.max(.25,(ge-pe)/E)/(W.y-se.y));c.zoom=De*_*(N()?1.055:1);let X=(se.x+W.x)*c.zoom/4-(Z?0:.055),ne=-(se.y+W.y)*c.zoom/4;c.setViewOffset(M,E,M*X,E*ne+(E-pe-ge)/2,M,E),l.render(f,c)}function ie(){L=!1;let Y=w?.userData.style==="pearl";S=Y?.19:.52,A=Y?1.47:.76,N()&&(S=R.style==="cloud"?.74:R.style==="dusk"?.54:.63,A=R.style==="cloud"?.57:.48),_=1,re()}function ee(Y){w&&f.remove(w),R=Y,Pe.textContent="Drag to rotate \xB7 Scroll to zoom",l&&(l.shadowMap.enabled=N(),l.shadowMap.type=va,p.castShadow=N(),N()?(p.position.set(2.8,4,-.8),h.intensity=1.7,p.intensity=3.45,g.intensity=1.28,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),h.intensity=1.55,p.intensity=3.8,g.intensity=2.6)),d.has(Y.style)||d.set(Y.style,Ad(Y.style)),w=d.get(Y.style),w.userData.style=Y.style,T=w.getObjectByName("spinning-art"),ae(),f.add(w);let se=w.getObjectByName("display-wheels");$.hidden=!se,se&&($.setAttribute("aria-pressed",String(se.visible)),$.onclick=()=>{se.visible=!se.visible,$.setAttribute("aria-pressed",String(se.visible)),re()}),i.dataset.finish=Y.style,r.textContent=Y.ids.length?Y.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=Y.title,o.textContent=Y.ids.length?Y.names.join("   \xB7   "):"Unavailable for photo assignments";for(let W of s.children)W.setAttribute("aria-pressed",String(W.dataset.style===Y.style));ie()}for(let Y of t){let se=document.createElement("button");se.type="button",se.dataset.style=Y.style;let W=document.createElement("span");W.textContent=Y.title.replace(" (Block 40)","");let Z=document.createElement("small");if(Z.textContent=Y.ids.length?Y.level+" \xD7 "+Y.ids.length:"Art only",Y.ids.length||se.classList.add("hangar-concept"),Y.ids.length){let pe=document.createElement("i");pe.innerHTML=Vs({roster:{id:Y.ids[0],type:Y.title}},32),se.append(pe)}se.append(W,Z),se.onclick=()=>ee(Y),s.append(se)}let ce=i.querySelector(".hangar-controls"),Pe=ce.querySelector("span");Pe.setAttribute("role","status");let Ue=ce.querySelector("button");Ue.onclick=ie;let de=document.createElement("button");de.type="button",de.textContent="Side view",de.onclick=()=>{L=!0,S=1.51,A=.032,_=1,re()};let be=document.createElement("button");be.type="button",be.textContent="Save still \u2193",be.setAttribute("aria-label","Save aircraft still");let $=document.createElement("button");$.type="button",$.textContent="Wheels",$.hidden=!0,ce.insertBefore($,Ue),ce.insertBefore(de,Ue),ce.insertBefore(be,Ue);let q=new Image;q.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,be.onclick=async()=>{if(!l||be.disabled)return;be.disabled=!0;let Y=document.createElement("canvas"),se=l.domElement,W=l.getPixelRatio(),Z=R.style,pe=R.title.replace(/[^a-z0-9]+/gi,"-");try{l.setPixelRatio(Math.min(3,Math.max(W,2080/M))),re(),Y.width=se.width,Y.height=se.height;let ge=Y.getContext("2d");ge.drawImage(se,0,0),l.setPixelRatio(W),re(),await q.decode();let z=Y.width,De=Y.height,X=Math.max(z/q.width,De/q.height),ne=q.width*X,ue=q.height*X;ge.globalCompositeOperation="destination-over",Z==="pearl"&&(ge.filter="sepia(.44) brightness(.83)"),ge.drawImage(q,(z-ne)/2,(De-ue)/2,ne,ue);let k=await new Promise(fe=>Y.toBlob(fe,"image/png"));if(!k)throw new Error("PNG unavailable");if(!i.isConnected)return;let C=document.createElement("a"),G=URL.createObjectURL(k);C.href=G,C.download="Coral-Horizon-"+pe+".png",C.click(),setTimeout(()=>URL.revokeObjectURL(G),3e4),Pe.textContent="PNG download started"}catch{i.isConnected&&(l.setPixelRatio(W),re(),Pe.textContent="Could not save still")}finally{be.disabled=!1}};function K(){l&&(M=Math.max(1,i.clientWidth),E=Math.max(1,i.clientHeight),l.setSize(M,E,!1),c.aspect=M/E,re())}if(l){l.setPixelRatio(Math.min(devicePixelRatio,2)),l.toneMapping=Ii,l.toneMappingExposure=1.02;let Y=l.domElement;Y.tabIndex=0,Y.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(Y);let se=zt.clamp;Y.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),Y.onpointerdown=W=>{Y.setPointerCapture(W.pointerId),P=[W.clientX,W.clientY]},Y.onpointermove=W=>{if(W.pointerType==="mouse"&&!U.matches){let Z=se(.5-W.offsetX/M,-.5,.5),pe=se(.5-W.offsetY/E,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${Z*24}px,${pe*14}px)`)}P&&(S+=(W.clientX-P[0])*.009,A=se(A+(W.clientY-P[1])*.009,-1.54,1.54),P=[W.clientX,W.clientY],re())},Y.onpointerup=Y.onpointercancel=Y.onlostpointercapture=()=>{P=null},Y.onwheel=W=>{W.preventDefault(),_=se(_*Math.exp(-W.deltaY*.0017),.58,2.8),re()},Y.onkeydown=W=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(W.key)&&(W.preventDefault(),W.stopPropagation(),W.key.startsWith("Arrow")?(S+=W.key==="ArrowLeft"?-.15:W.key==="ArrowRight"?.15:0,A=se(A+(W.key==="ArrowDown"?-.15:W.key==="ArrowUp"?.15:0),-1.54,1.54)):_=se(_*(W.key==="-"?.9:1.1),.58,2.8),re())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let oe=new ResizeObserver(K);return oe.observe(i),K(),ee(t[0]),()=>{oe.disconnect(),cancelAnimationFrame(I),U.removeEventListener("change",ae),p.shadow.dispose();let Y=new Set,se=new Set;for(let W of d.values())W.traverse(Z=>{Z.geometry&&se.add(Z.geometry),Z.material&&Y.add(Z.material)});for(let W of se)W.dispose();for(let W of Y)W.dispose();l?.dispose(),l?.forceContextLoss()}}var n3=-.615,Jm=.008,Km=.714,i3=11186613,s3=4541520,Qm=[-1,1];function e0(){let n=[],e=[],t=[],i=[],s=new Ze;function r(h,p=!1,g=!1){let x=(u,v,y)=>g?t.push(u,y,v):t.push(u,v,y),m;for(let u of h){let v=n.length/3;for(let[y,w,_,S]of u)n.push(y,w,_),i.push(p?1:0),s.set(S),e.push(s.r,s.g,s.b);if(m!==void 0){let y=Math.max(v-m,u.length);for(let w=0;w<y;w++){let _=(w+1)%y;v-m===1?x(m,v+_,v+w):u.length===1?x(m+w,m+_,v):(x(m+w,m+_,v+w),x(m+_,v+_,v+w))}}m=v}}function a(h,p=!1,g=0){r(h.map(([x,m,u,v,y])=>Array.from({length:u?48:1},(w,_)=>{let S=_*Math.PI/24;return[x,v+m*Math.cos(S),g+u*Math.sin(S),y]})),p)}let o=16251386,l=13752543,c=16777215;a([[-.995,0,0,.002,l],[-.92,.028,.065,.001,l],[-.78,.065,.149,-.002,o],[-.61,.088,.175,-.004,o],[-.31,.112,.193,.004,o],[.03,.12,.17,.005,o],[.261,.111,.124,.007,o],[.38,.096,.105,0,o],[.505,.091,.09,-.004,o],[.724,.076,.083,-.008,o],[.808,.069,.077,-.012,l],[.82,.066,.075,-.013,12502733],[1.06,.031,.032,-.025,13884385],[1.19,0,0,-.03,c]]),a([[.02,0,0,.099,l],[.25,.033,.063,.107,c],[.425,.051,.079,.092,l],[.589,.041,.075,.083,l],[.697,.022,.056,.066,l],[.74,0,0,.052,l]]),a([[.256,0,0,.132,o],[.316,.025,.044,.126,o],[.444,.053,.064,.116,o],[.535,.058,.066,.11,o],[.585,.055,.062,.104,l],[.59,.055,.061,.103,l],[.654,.041,.052,.089,o],[.724,.013,.026,.071,o],[.735,0,0,.063,o]],!0);for(let h of Qm)a([[-1.068,0,0,.016,4278355],[-1.066,.059,.056,.016,1515049],[-1.063,.065,.064,.016,6450812],[-1.058,.067,.067,.016,9673119],[-.965,.074,.074,.016,5462884],[-.94,.075,.075,.016,9476250],[-.934,.076,.076,.016,3489095],[-.924,.077,.077,.016,l],[-.78,.083,.088,.008,o],[-.532,.098,.097,.006,o],[-.283,.098,.099,.006,15987700],[.038,.081,.096,-.006,l],[.194,.072,.078,-.01,15396079],[.324,0,0,-.012,l]],!1,h*.107);let f=[[0,0,l],[.027,.31,l],[.11,.53,l],[.126,.57,o],[.37,.86,o],[.68,1,o],[.89,.72,o],[.976,.37,c],[1,0,c],[.967,-.34,c],[.69,-.64,o],[.27,-.57,o],[.075,-.28,l]];for(let h of Qm){let p=function(g,x){let m=Math.cos(x),u=Math.sin(x);r(g.map(([v,y,w,_,S])=>S?f.map(([A,P,M])=>[w+(_-w)*A,y+m*P*S,h*(v-u*P*S),M]):[[w,y,h*v,l]]),!1,h>0)};p([[0,.004,-.747,.43,.067],[.122,.005,-.73,.281,.06],[.211,.005,-.69,.196,.047],[.436,.005,-.625,-.094,.025],[.674,.008,-.594,-.401,.014],[.708,.008,-.606,-.445,.009],[Km,Jm,n3,-.458,.004],[Km+.001,Jm,-.606,-.468,.001]],0),p([[.115,.002,-.858,-.328,.035],[.166,.054,-.882,-.432,.027],[.226,.136,-.919,-.568,.022],[.317,.263,-.978,-.786,.011],[.326,.27,-.959,-.8,.002]],.96),p([[.053,.008,-.016,.568,.027],[.102,.013,-.01,.503,.021],[.313,.019,.073,.215,.012],[.344,.019,.113,.174,.002]],.02),p([[.159,-.003,-.931,-.632,.019],[.286,-.018,-.934,-.631,.013],[.374,-.025,-.902,-.705,.006],[.376,-.025,-.895,-.71,.001]],-.12)}let d=new st;return d.setAttribute("position",new He(n,3)),d.setAttribute("color",new He(e,3)),d.setAttribute("glazed",new He(i,1)),d.setIndex(t),d.computeVertexNormals(),d}function Xh(n,e){let t=e==="kestrel",i=new Qt({color:t?s3:i3,vertexColors:!0,side:Nt,metalness:t?.18:.27,roughness:t?.59:.51});Ed(i);let s=i.onBeforeCompile;i.customProgramCacheKey=()=>"sky-matte-v7",i.onBeforeCompile=a=>{s(a);let o=`varying float vGlazed;
`;a.vertexShader=o+`attribute float glazed;
`+a.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vGlazed = glazed;`),a.fragmentShader=o+a.fragmentShader.replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      vec3 eye = normalize(vViewPosition);
      vec3 skyRay = reflect(-eye,normal);
      // The portrait studio is Y-up. Over the radius-100 globe, the local
      // vertical points out from Earth's centre. Keep directions in view space.
      vec3 skyUp = dot(cameraPosition,cameraPosition)>10000.
        ? normalize(cameraPosition) : vec3(0.,1.,0.);
      vec3 zenith = mat3(viewMatrix)*skyUp;
      float rim = pow(1.-saturate(dot(eye,normal)),3.);
      float height = dot(skyRay,zenith)-.055;
      float blur = mix(.24,.045,vGlazed) + min(.25,fwidth(height));
      float horizon = 1.-smoothstep(0.,blur,abs(height));
      float sky = smoothstep(-.35,.65,height);
      vec3 light = mix(vec3(.075,.082,.09),vec3(.36,.395,.43),sky);
      // Base reflections on the current fill and the visible daylight.
      vec3 skyFill = ambientLightColor;
      #if NUM_HEMI_LIGHTS > 0
        skyFill += hemisphereLights[0].skyColor;
      #endif
      float skyEnergy = dot(skyFill,vec3(.2126,.7152,.0722));
      float sunsetGlint = 0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 sunView = directionalLights[0].direction;
        float elevation = dot(sunView,zenith);
        float sunPower = saturate(directionalLights[0].color.r*.35);
        float dayWeight = smoothstep(-.13,.22,elevation);
        skyEnergy = max(skyEnergy,1.42*sunPower)*mix(.18,1.,dayWeight);
        float dusk = smoothstep(-.07,.04,elevation)*(1.-smoothstep(.06,.36,elevation));
        sunsetGlint = sunPower*dusk*smoothstep(.87,.998,dot(skyRay,sunView));
      #endif
      float skyStrength = smoothstep(0.,1.4,skyEnergy);
      vec3 warm = vec3(.08,.039,.015)*sunsetGlint;
      if (vGlazed > .5) {
        // Smoked glass catches the brighter sky near the curved edges.
        diffuseColor.rgb = mix(vec3(.009,.017,.024),vec3(.033,.054,.071),sky);
        metalnessFactor = .12;
        roughnessFactor = .18;
        totalEmissiveRadiance += skyStrength*(light*(.038+.43*rim) + vec3(.085,.092,.10)*horizon) + warm;
      } else {
        // A soft mottled wash over the existing lacquer seams. Use signed
        // coordinates so the paint varies continuously across the surface.
        vec2 paintUV = lacquerPosition.xz + lacquerPosition.y*vec2(.48,-.74);
        float footprint = length(fwidth(paintUV));
        float coat = lacquerNoise(paintUV*vec2(2.9,3.8)+.26*lacquerNoise(paintUV*8.));
        float wear = lacquerNoise(paintUV*vec2(27.,13.))
                   * (1.-smoothstep(.01,.04,footprint));
        float wash = smoothstep(-.16,.16,coat+.14*wear)-.5;
        // The broad flat paint receives less skylight where it meets the
        // raised centre. Keep this soft contact shade fixed to the mesh.
        vec3 q = lacquerPosition;
        float centre = 1.-smoothstep(.125,.315,abs(q.z));
        float join = centre * (1.-smoothstep(.023,.106,abs(q.y)))
                     * smoothstep(-1.02,-.77,q.x) * (1.-smoothstep(-.04,.4,q.x));
        diffuseColor.rgb *= (1. - .35*join) * (1. + vec3(.22,.21,.195)*wash + .081*wear);
        roughnessFactor = clamp(roughnessFactor+.08*wash+.09*wear,.28,.94);
        totalEmissiveRadiance += skyStrength*(light*(diffuseColor.rgb*.53+.009)
                               + vec3(.081,.089,.096)*rim + vec3(.026,.029,.032)*horizon)
                               + .21*warm;
      }
    `).replace("#include <opaque_fragment>",`
      // Couple the foreground to the same air colour as the distant view.
      // Leave a little scattered blue at night even on unlit faces.
      float airDepth = smoothstep(.6,4.5,length(vViewPosition));
      float veil = mix(.025,.079,airDepth);
      vec3 haze = mix(vec3(.003,.006,.016),vec3(.28,.4,.57),skyStrength);
      outgoingLight = mix(outgoingLight,haze,veil);
      #include <opaque_fragment>
    `)};let r=new ct(n,i);return r.userData.variant=e,r}function t0(n){if(n!=="kestrel"&&n!=="morrow")throw new RangeError("Unknown artwork variant");return Xh(e0(),n)}function n0(){let n=new vt,e=e0();return n.add(Xh(e,"morrow"),Xh(e,"kestrel")),n}function mn(n){return n?.side&&n.side!=="red"||n?.kind&&n.kind!=="aircraft"?null:/^R-AIR-\d+$/.test(n?.id)?"kestrel":/^R-PATROL-\d+$/.test(n?.id)?"morrow":null}function Ar(n){return n==="onyx"||n==="ember"}function i0(n,{box:e,finish:t}){let i=n==="onyx"?.97:.83,s=-3.31,r=.032,a=[4081742,4213328,4015950],o=[5265757,4608343,4805465,4542293],l=s-.59;for(let[c,f]of[.327,.502,.351].entries())e(a[c],l+f/2,.002,0,f,.008,i-2*r),l+=f;for(let c of[-1,1]){let f=c*(i-r)/2,d=s-.59;for(let[h,p]of[.16,.29,.22,.34,.17].entries())e(o[(h+c+1)%o.length],d+p/2,.002,f,p,.008,r),d+=p}t()}var el=new H;function di(n,e,t,i,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),l=Math.PI/4;el.copy(e),el[i]=0,el.normalize();let c=.5*a/(a+o),f=1-el.angleTo(n)/l;return Math.sign(el[t])===1?f*c:o/(a+o)+c+c*(1-f)}var fs=class n extends ri{constructor(e=1,t=1,i=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new H,c=new H,f=new H(e,t,i).divideScalar(2).subScalar(r),d=this.attributes.position.array,h=this.attributes.normal.array,p=this.attributes.uv.array,g=d.length/6,x=new H,m=.5/a;for(let u=0,v=0;u<d.length;u+=3,v+=2)switch(l.fromArray(d,u),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),d[u+0]=f.x*Math.sign(l.x)+c.x*r,d[u+1]=f.y*Math.sign(l.y)+c.y*r,d[u+2]=f.z*Math.sign(l.z)+c.z*r,h[u+0]=c.x,h[u+1]=c.y,h[u+2]=c.z,Math.floor(u/g)){case 0:x.set(1,0,0),p[v+0]=di(x,c,"z","y",r,i),p[v+1]=1-di(x,c,"y","z",r,t);break;case 1:x.set(-1,0,0),p[v+0]=1-di(x,c,"z","y",r,i),p[v+1]=1-di(x,c,"y","z",r,t);break;case 2:x.set(0,1,0),p[v+0]=1-di(x,c,"x","z",r,e),p[v+1]=di(x,c,"z","x",r,i);break;case 3:x.set(0,-1,0),p[v+0]=1-di(x,c,"x","z",r,e),p[v+1]=1-di(x,c,"z","x",r,i);break;case 4:x.set(0,0,1),p[v+0]=1-di(x,c,"x","y",r,e),p[v+1]=1-di(x,c,"y","x",r,t);break;case 5:x.set(0,0,-1),p[v+0]=di(x,c,"x","y",r,e),p[v+1]=1-di(x,c,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}};var en=15855329,hi=2239794,gn=6781314,hs=16759586,ps=16734483,tl=11647415,Gs=[-1,1],fi=Math.PI/2;function $h(n,e,t){let{box:i,rod:s,cylinder:r,ball:a,add:o}=n;if(t){o3(n,e),r3(n,e);return}let l=1345925,c=new qn(.044,.012,6,16);o(new fs(.85,.229,1.47,2,.041),en,0,.493,.71),o(new fs(.9,.039,1.52,2,.017),l,0,.61,.71),o(new fs(.716,.174,1.162,2,.026),en,0,.708,.66),i(gn,0,.8,.66,.761,.023,1.21);for(let f of Gs){let d=f*.422;for(let h=0;h<10;h++)e.pane(h%4===0?.61:.15,d,.526,.058+h*.141,.017,.071,.093),s(en,.005,[d,.626,.053+h*.141],[d,.71,.053+h*.141]);for(let h of[.664,.71])s(tl,.005,[d,h,.053],[d,h,1.323]);for(let h=0;h<7;h++)e.pane(h%3===0?.7:.24,f*.359,.717,.205+h*.147,.014,.064,.093);o(c,ps,f*.441,.669,.455,1,1,1,0,fi);for(let h of[-.044,.044])i(en,f*.441,.669+h,.455,.026,.026,.015);for(let[h,p]of[[.456,.19],[.668,.063]])i(en,f*.549,.233,h,.01,.242,p,-.55);for(let h=0;h<4;h++){let p=-1.628+h*.439;r(hi,f*.558,.29,p,.043,.18,.043),r(gn,f*.558,.352,p,.046,.016,.046),s(gn,.006,[f*.558,.38,p],[f*.507,.447,p])}}for(let f=-3;f<=3;f++)e.pane(.42,f*.106,.521,1.446,.081,.078,.014),e.pane(.27,f*.089,.717,1.242,.07,.069,.012);a3(n)}function r3({add:n,box:e,ball:t,rod:i,cylinder:s},r){let a=new fs(.315,.132,.876,2,.065),o=new qn(.129,.042,7,18,Math.PI);for(let c of Gs){let f=c*.319;for(let d of[-1.102,-.585])e(gn,f,.42,d,.358,.082,.083),e(hi,f,.469,d,.306,.021,.064),i(en,.024,[c*.115,.395,d],[c*.132,.825,d]),i(en,.021,[c*.132,.825,d],[c*.35,.799,d]),i(gn,.006,[c*.35,.799,d],[c*.35,.566,d]),s(hs,c*.35,.764,d,.027,.035,.027);n(a,ps,f,.534,-.872),t(ps,f,.531,-.452,.147,.061,.129),e(hi,f,.599,-.861,.219,.028,.714);for(let d of Gs){let h=f+d*.129;s(ps,h,.609,-.873,.043,.855,.043,fi);for(let p of[-1.192,-.933,-.545])s(en,h,.609,p,.045,.036,.045,fi)}n(o,ps,f,.609,-.447,1,1,1,fi),e(en,f,.656,-.721,.169,.095,.116),r.pane(.09,f,.735,-.696,.166,.076,.022,.29),e(gn,f,.775,-.684,.176,.009,.021);for(let d of[-1.142,-.97])e(gn,f,.648,d,.162,.063,.071);e(hi,f,.616,-1.343,.114,.123,.118),e(tl,f,.68,-1.343,.109,.012,.112)}e(2444119,0,.392,-1.84,.885,.022,.798);let l=new Ai(.165,.295,13,1,0,Math.PI/4);for(let c=0;c<8;c++)n(l,c%2?en:ps,0,.405,-1.84,1,1,1,-fi,0,c*Math.PI/4);for(let c of Gs)e(en,c*.412,.405,-1.84,.014,.003,.746)}function a3({box:n,ball:e,rod:t,cylinder:i,add:s}){for(let a of Gs){let o=a*.345;n(1472377,o,.652,-.296,.206,.541,.415),n(en,o,.923,-.296,.239,.037,.456),i(gn,o,.979,-.296,.103,.086,.103),e(en,o,1.117,-.296,.164,.184,.164);for(let l=0;l<6;l++)n(gn,a*.452,.693+l*.027,-.296,.012,.014,.271);for(let l=0;l<3;l++){let c=-.63-l*.19;i(gn,a*.384,.493,c,.066,.226,.066);for(let f of[.428,.587])i(hs,a*.384,f,c,.07,.023,.07);i(hi,a*.384,.615,c,.021,.026,.021)}}for(let a of Gs){let o=a*.409;n(gn,o,.425,-1.853,.153,.09,.726);for(let c of[-2.13,-1.57])t(hs,.035,[o,.458,c],[o,1.578,-2.17+(c+2.13)*.28]),i(hi,o,.51,c,.054,.104,.054,0,0,fi);let l=(c,f)=>{let d=c/5;return[o,.458+1.12*d,-2.13-d*.04+(f?.56*(1-.72*d):0)]};for(let c=0;c<5;c++)t(hs,.018,l(c,c%2),l(c+1,(c+1)%2));for(let c of[1.439,1.595])n(hs,a*.228,c,-2.09,.456,.047,.194);for(let c=0;c<4;c++)t(hs,.012,[a*c*.103,1.462,-2.164],[a*(c+1)*.103,1.57,-2.164]);n(en,o,1.615,-2.09,.093,.057,.098)}i(hi,0,.659,-.912,.217,.5,.217,0,0,fi);for(let a=-8;a<=8;a++)i(gn,a*.028,.659,-.912,.223,.021,.223,0,0,fi);for(let a of Gs)n(gn,a*.27,.539,-.912,.034,.317,.352),i(hs,a*.255,.659,-.912,.263,.028,.263,0,0,fi),i(tl,a*.286,.659,-.912,.085,.057,.085,0,0,fi);t(hi,.012,[0,.826,-.781],[0,1.643,-2.135]),i(hi,0,1.55,-2.158,.091,.074,.091,0,0,fi),t(hi,.012,[0,1.561,-2.239],[0,1.038,-2.239]);let r=new qn(.146,.016,6,18);for(let a of[.614,.929])s(r,hs,0,a,-2.239,1,1,1,fi);for(let a=0;a<8;a++){let o=.146*Math.sin(a*Math.PI/4),l=-2.239+.146*Math.cos(a*Math.PI/4);i(hs,o,.771,l,.012,.311,.012),i(tl,o*.61,.764,-2.239+(l+2.239)*.61,.029,.248,.029),a%2===0&&t(gn,.008,[o,.929,l],[0,1.038,-2.239])}}function o3({add:n,box:e,rod:t,ball:i,cylinder:s},r){function o(d,h,p,g){return[[-.8*h,d,p],[-h,d,p+.13],[-h,d,g-.37],[-.72*h,d,g-.095],[0,d,g],[.72*h,d,g-.095],[h,d,g-.37],[h,d,p+.13],[.8*h,d,p]]}function l(d,h,p,g=!1){let x=[];for(let u=0;u<d.length;u++){let v=(u+1)%d.length;x.push(...d[u],...d[v],...h[u],...h[u],...d[v],...h[v])}for(let u=1;u<h.length-1;u++)x.push(...h[0],...h[u],...h[u+1]);let m=new st;m.setAttribute("position",new He(x,3)),m.computeVertexNormals(),g?r.glass(m,.27,p):n(m,p)}let c=o(.645,.389,-.158,1.293),f=o(.862,.344,-.132,1.047);l(o(.38,.459,-.29,1.455),o(.59,.402,-.182,1.365),en),l(o(.59,.413,-.193,1.368),c,1256761),l(c,f,1061960,!0);for(let d=0;d<c.length;d++){t(1256761,.014,c[d],f[d]);let h=(d+1)%c.length,p=d===1||d===6?4:d===3||d===4||d===8?2:1;for(let g=1;g<p;g++){let x=m=>m[d].map((u,v)=>u+(m[h][v]-u)*g/p);t(hi,.008,x(c),x(f))}}l(o(.862,.402,-.207,1.115),o(.891,.413,-.212,1.139),1256761),l(o(.891,.41,-.21,1.136),o(.927,.37,-.162,1.083),en),l(o(.927,.279,.369,.992),o(.944,.265,.391,.971),ps);for(let d of Gs){i(en,d*.416,.921,.57,.021,.018,.028),t(gn,.01,[d*.39,.896,.57],[d*.416,.921,.57]);for(let h=0;h<6;h++){let p=-.012+h*.141;r.pane(h%2?.16:.48,d*.428,.499,p,.018,.073,.107,0,0,d*.265)}for(let[h,p]of[[-.247,.267],[.017,.06]])e(en,d*.548,.232,h,.014,.226,p,-.68);t(1256761,.024,[d*.548,.328,-1.925],[d*.548,.328,.597]),t(1256761,.023,[d*.548,.328,.597],[d*.508,.328,1.05]),t(1256761,.022,[d*.508,.328,1.05],[d*.449,.328,1.45]);for(let h=0;h<5;h++)e(gn,d*.22,.953,.689+h*.036,.033,.017,.021)}e(1256761,-.161,1.089,.067,.075,.364,.105,-.57),e(ps,-.161,1.141,.034,.079,.101,.108,-.57),t(tl,.012,[-.161,1.219,-.019],[-.161,1.347,-.097]),i(ps,-.161,1.347,-.097,.021,.02,.021),t(gn,.012,[-.161,1.185,.004],[.162,.93,.074]),e(en,-.161,1.267,-.054,.313,.031,.059,0,.16),s(1256761,.175,.955,.152,.115,.056,.115),i(en,.175,.987,.152,.101,.107,.101);for(let d=0;d<2;d++){let h=.108+d*.115;t(hi,.005,[h,.923,-.066],[h,1.232-d*.068,-.16])}}function pi(n){if(!n.id?.startsWith("R-")||n.kind&&!["ship","transport","logistics"].includes(n.kind))return null;switch(n.id){case"R-SURF-01":case"R-SURF-05":return"onyx";case"R-SOUTH-01":case"R-SOUTH-04":return"ember";case"R-SURF-03":return"rescue";case"R-SURF-04":case"R-SOUTH-03":case"R-SURF-06":return"research";default:return{SURF:"survey",SOUTH:"support",LOG:"transfer",CARGO:"container"}[n.id.split("-")[1]]??null}}var nl=[[-3.986,.683,0,-.18],[-3.91,.776,0,-.117],[-3.56,.864,0,-.06],[-2.79,.907,0,0],[-1.8,.92,0,0],[1.36,.92,0,0],[1.94,.89,0,.03],[2.42,.827,.048,.105],[2.92,.697,.144,.212],[3.38,.488,.259,.32],[3.76,.219,.36,.405],[3.987,.012,.426,.465]];function l3(){let n=nl.map(([r,a,o,l])=>[r,a,o,r-l]),e=n.map((r,a)=>r.map((o,l)=>{let c=n[a-1],f=n[a+1];if(!c)return(f[l]-o)/(f[0]-r[0]);if(!f)return(o-c[l])/(r[0]-c[0]);let d=r[0]-c[0],h=f[0]-r[0],p=(o-c[l])/d,g=(f[l]-o)/h;return p*g<=0?0:3*(d+h)/((d+2*h)/p+(2*d+h)/g)})),t=[nl[0]],i=[nl[0]],s=[4,6,3,2,1,3,4,4,4,4,3];for(let r=0;r<s.length;r++){let a=n[r],o=n[r+1],l=o[0]-a[0];for(let c=1;c<s[r];c++){let f=c/s[r],d=1-f,[h,p,g,x]=a.map((u,v)=>u+(o[v]-u)*f*f*(3-2*f)+l*f*d*(d*e[r][v]-f*e[r+1][v])),m=[h,p,g,h-x];t.push(m),c*2===s[r]&&(r===1||r===8||r===9)&&i.push(m)}t.push(nl[r+1]),i.push(nl[r+1])}return{sections:t,stations:i}}function s0({paint:n,floor:e=.58,deep:t,blue:i,black:s}){let{face:r}=n,{sections:a,stations:o}=l3(),l=.95;function c([w,_,S,A],P,M,E=0){let I=M<0?.892+.73*M:.892+.156*M-.048*M*M;return[M<0?(w-A)*(1+.04*M):w-A*(1-M),e*M+S*Math.max(0,M),P*(l*_*I+E)]}let f=[[-.61,-.05,5321522],[-.05,0,6569272],[0,.095,6569272],[.095,.165,s],[.165,.44,1650240],[.44,.735,1782083],[.735,.955,i],[.955,1,t]];for(let[w,_,S]of f)for(let A of[a[0],a.at(-1)])r(S,c(A,-1,w),c(A,1,w),c(A,1,_),c(A,-1,_));let d=[4541520,4278348,4212555,4475727],h=[],p=[];for(let w=1;w<a.length;w++){let _=a[w-1],S=a[w],A=0;for(let[P,M,E]of f)for(let I of[-1,1]){let T=r(E,c(_,I,P),c(S,I,P),c(S,I,M),c(_,I,M));w>1&&h.push([p[A],T]),p[A++]=T}r(s,c(_,-1,-.61),c(S,-1,-.61),c(S,1,-.61),c(_,1,-.61));for(let P=0;P<d.length;P++){let M=P*.5-1;r(d[P],c(_,M,1),c(S,M,1),c(S,M+.5,1),c(_,M+.5,1))}}let g=1.94,x=o.filter(w=>w[0]<=g),m=a.filter(w=>w[0]>=g),u=(w,_)=>{let[S,A,P]=c(w,_,1);return[S,A+.174+.062*Math.min(1,(S-g)*1.8),P*.988]};for(let w of[-1,1]){let _;for(let S=1;S<m.length;S++){let A=m[S-1],P=m[S],M=u(A,w),E=u(P,w),I=r(i,c(A,w,1),c(P,w,1),E,M);S>1&&h.push([_,I]),_=I,r(4543843,M,E,[E[0],E[1],E[2]*.952],[M[0],M[1],M[2]*.952]),S%3===1&&n.rod(t,c(A,w,1,-.028),[M[0],M[1]-.008,M[2]*.959],.018,4)}}let v=m.at(-1);r(i,c(v,-1,1),c(v,1,1),u(v,1),u(v,-1));function y(w){let _=w.attributes.normal;function S(A,P){let M=_.getX(A)+_.getX(P),E=_.getY(A)+_.getY(P),I=_.getZ(A)+_.getZ(P),T=Math.hypot(M,E,I);_.setXYZ(A,M/T,E/T,I/T),_.setXYZ(P,M/T,E/T,I/T)}for(let[A,P]of h)S(A+1,P),S(A+2,P+3)}return{stations:o,openRail:x,edge:c,breadth:l,smooth:y}}var Rd=[-1,1],Rr=(n,e,t)=>n+(e-n)*t,$n=14936293,Cr=13818841,Ir=9017759,Ta=5597043;function r0({paint:n,rail:e,ring:t,floor:i,ivory:s,shadow:r,blue:a,deep:o,black:l,brass:c,glass:f,rubber:d}){let{face:h,deck:p,rod:g}=n;function x(y,w,_,S,A,P){let M=w[0]-y[0],E=w[2]-y[2],I=Math.hypot(M,E);function T(R,U,L){return[Rr(Rr(y[0],w[0],R),Rr(S[0],_[0],R),U)-E*L/I,Rr(y[1],S[1],U),Rr(Rr(y[2],w[2],R),Rr(S[2],_[2],R),U)+M*L/I]}for(let R=0;R<A;R++){let U=(ae,re,ie)=>{let ee=R/A+ae/I,ce=(R+1)/A-ae/I;return[T(ee,re,ie),T(ce,re,ie),T(ce,1-re,ie),T(ee,1-re,ie)]},L=(ae,re,ie)=>{for(let ee=0;ee<4;ee++){let ce=(ee+1)%4;h(ie[ee],ae[ee],ae[ce],re[ce],re[ee])}},B=U(P,.066,0),N=U(P+.007,.106,.017),V=U(P+.014,.143,.02);L(U(0,0,0),B,[Cr,$n,Ir,$n]),L(B,N,[$n,Ta,l,Ta]),L(N,V,[d,l,l,l]),h(f,...V)}}p(o,.768,i,0,2.414,.076,1.104,.098),p(Cr,.768,.656,0,2.336,.145,1.052,.092),h(Cr,[-.4,.801,-.434],[-.4,.801,.434],[-.4,.984,.434],[-.4,.984,-.434]),p($n,.768,.984,0,2.336,.038,1.052,.092),p(Ta,.768,1.022,0,2.39,.019,1.086,.105),p(a,.768,1.041,0,2.624,.029,1.398,.133),p($n,.768,1.07,0,2.624,.023,1.398,.133),p(r,.768,1.093,0,2.624,.012,1.398,.133);for(let y of Rd){let w=(P,M)=>[P,M,y*.526];h($n,w(-.308,.801),w(.5,.801),w(.5,.984),w(-.308,.984)),h(Cr,w(-.308,.801),[-.4,.801,y*.434],[-.4,.984,y*.434],w(-.308,.984));let _=y<0?.5:1.844,S=y<0?1.844:.5;x(w(_,.801),w(S,.801),w(S,.984),w(_,.984),4,.038),h(Cr,w(1.844,.801),[1.936,.801,y*.434],[1.936,.984,y*.434],w(1.844,.984)),p($n,1.17,.786,y*.533,1.344,.015,.03),p(Ta,.257,.666,y*.537,.246,.346,.03),p($n,.257,.678,y*.554,.222,.323,.014),p(Ir,.257,.868,y*.566,.158,.109,.012),p(f,.257,.878,y*.574,.137,.089,.006);for(let P of[.716,.932])p(Ir,.365,P,y*.565,.025,.037,.012);g(c,[.18,.823,y*.572],[.233,.823,y*.572],.009),p(o,-.11,.777,y*.536,.242,.186,.023);for(let P=0;P<5;P++)p(Ir,-.11,.786+.034*P,y*.552,.227,.013,.016);let A=y*.738;for(let P of[-.278,-.124])g(s,[P,i,A],[P,1.276,A],.011);for(let P=1;P<8;P++)g(r,[-.284,i+P*.073,A],[-.118,i+P*.073,A],.008);e([[-.507,1.105,y*.499],[-.447,1.105,y*.65],[-.303,1.105,y*.65]]),e([[-.103,1.105,y*.662],[1.901,1.105,y*.662],[2.048,1.105,y*.535]]),t(.475,1.231,y*.696,.106)}x([1.936,.801,-.434],[1.936,.801,.434],[1.936,.984,.434],[1.936,.984,-.434],3,.037),e(Rd.map(y=>[-.507,1.105,y*.499])),e(Rd.map(y=>[2.048,1.105,y*.535])),p(Ir,1.072,1.105,0,1.425,.022,1.064,.129),p($n,1.072,1.127,0,1.402,.193,1.038,.129),p(Cr,1.072,1.32,0,1.443,.022,1.079,.137),p(Ta,1.072,1.342,0,1.427,.009,1.066,.129);let m=[[.371,-.39],[.5,-.519],[1.643,-.519],[1.773,-.39],[1.773,.39],[1.643,.519],[.5,.519],[.371,.39]],u=([y,w])=>[y,1.351,w],v=([y,w])=>[y+(y-1.072)*.067+.042,1.564,w*1.066];m.forEach((y,w)=>{let _=m[(w+1)%m.length];x(u(y),u(_),v(_),v(y),[1,5,1,4,1,5,1,4][w],.015)}),p(Ta,1.114,1.564,0,1.658,.024,1.202,.164),p($n,1.114,1.588,0,1.69,.052,1.231,.164,0,-.016),p(Cr,1.114,1.64,0,1.431,.018,.986,.121),p(Ir,1.273,1.658,0,.401,.012,.317,.022),p($n,1.273,1.67,0,.382,.023,.296,.019,0,-.009);for(let y of Rd){g($n,[.477,1.644,y*.548],[1.751,1.644,y*.548],.011,6),g($n,[.579,1.676,y*.312],[1.641,1.676,y*.312],.008,6);for(let w of[.579,1.641])g(Ir,[w,1.658,y*.312],[w,1.676,y*.312],.009)}}function a0({paint:n,lamps:e,floor:t,ivory:i,shadow:s,deep:r,blue:a,black:o,brass:l,rubber:c}){let{deck:f,rod:d,face:h}=n,p=[-1,1],g=13949396,x=10990773,m=5464681,u=16770226;f(r,-.048,1.105,0,.504,.091,.586,.071),f(m,-.048,1.196,0,.468,.026,.547,.057),f(3228752,-.048,1.222,0,.423,.396,.493,.062,-.105,-.026),f(2700344,-.153,1.618,0,.381,.057,.453,.064,-.015),f(c,-.168,1.675,0,.395,.022,.465,.064);for(let v of p){let y=(_,S)=>[_-(S-1.222)*.265,S,v*(.249-(S-1.222)*.066)];h(o,y(-.174,1.292),y(.073,1.292),y(.073,1.477),y(-.174,1.477));for(let _=0;_<5;_++){let S=1.315+_*.034;d(m,y(-.167,S),y(.066,S),.009,4)}let w=v*.103;d(m,[-.165,1.693,w],[-.185,1.738,w],.081,8),d(4801346,[-.185,1.732,w],[-.224,1.829,w],.063,8),d(c,[-.224,1.821,w],[-.276,1.883,w],.064,8),d(o,[-.275,1.882,w],[-.28,1.887,w],.052,8)}f(x,.8,1.658,0,.216,.032,.241,.026),d(g,[.793,1.69,0],[.655,2.461,0],.034,8),d(x,[.655,2.461,0],[.621,2.79,0],.016,6),d(m,[.621,2.756,0],[.621,2.79,0],.03,6),e.rod(u,[.621,2.79,0],[.621,2.83,0],.023,6),f(g,.72,2.075,0,.066,.05,1.286),f(g,.662,2.397,0,.051,.027,.611);for(let v of p){let y=[.518,1.668,v*.347],w=[.72,2.1,v*.612];f(x,y[0],1.658,y[2],.096,.022,.075),d(g,y,[.733,2.025,0],.017),d(g,[.759,1.878,0],[.72,2.082,v*.51],.014),d(o,[.635,2.655,0],w,.005),d(m,[.662,2.42,v*.273],[.63,v>0?2.677:2.559,v*.273],.008),d(o,w,[1.868,1.106,v*.659],.006),d(o,[.635,2.655,0],[3.403,.998,v*.406],.005),d(a,[1.434,1.64,v*.462],[1.434,1.703,v*.462],.046,7),e.rod(v>0?7909274:13526608,[1.434,1.703,v*.462],[1.434,1.747,v*.462],.033,7),f(m,.72,2.011,v*.563,.084,.066,.089),f(i,.72,1.997,v*.563,.096,.014,.103),e.deck(u,.72,1.987,v*.563,.078,.01,.085)}f(a,2.703,.64,0,.485,.124,.553,.047),f(s,2.703,.764,0,.475,.041,.535,.041);for(let v of[2.55,2.86])f(l,v,.805,0,.026,.014,.515);d(r,[3.226,.777,0],[3.226,.916,0],.116,12),d(s,[3.226,.916,0],[3.226,.952,0],.14,12),f(x,-3.65,1.8,0,.174,.022,1.586),f(g,-3.65,1.822,0,.091,.086,1.55),f(g,-3.65,1.908,0,.174,.023,1.586);for(let v of p){let y=v*.69;f(r,-3.562,t,y,.258,.077,.18,.021),f(m,-3.562,t+.077,y,.223,.024,.158),f(g,-3.562,t+.101,y,.113,1.119,.099,0,-.088);for(let w of p){let _=-3.562+w*.059;f(x,_,t+.101,y,.016,1.119,.124,0,-.088);let S=-3.65+w*.039;h(g,[S,1.8,y],[S,1.8,v*.438],[S,1.56,y])}f(m,-2.762,t,y,.164,.056,.124),d(g,[-2.762,t+.034,y],[-3.63,1.556,y],.036,6),d(x,[-3.578,.842,y],[-3.16,1.046,y],.02),f(x,-3.627,1.513,y,.157,.074,.132);for(let w of p)f(x,-3.65,1.684,v*.36+w*.068,.117,.116,.018);d(m,[-3.65,1.73,v*.36-.059],[-3.65,1.73,v*.36+.059],.049,8),d(o,[-3.65,1.73,v*.36-.087],[-3.65,1.73,v*.36+.087],.019,6),d(o,[-3.65,1.929,y],[.72,2.1,v*.612],.007),d(o,[-3.65,1.929,y],[.655,2.461,0],.005),d(m,[-3.65,1.93,y],[-3.65,1.984,y],.047,7),e.rod(u,[-3.65,1.984,y],[-3.65,2.028,y],.037,7)}}var Cd=14015706,Id=9740192,c3=8680544,d3=11881771,Pd=2440528,Yh=1386553,Aa=1186851,o0=2237993,l0=1586245,kd=[-1,1],c0=Math.PI*2,f3=zt.lerp,d0=([n,e,t],i)=>[n,e+i,t],h3=(n,e,t)=>n.map((i,s)=>f3(i,e[s],t));function f0({finish:n,weatherHull:e}){let t=new vt,i=n(),s=n();t.name="Sable";let r=t.userData.deckHeight=.58,{face:a,deck:o,rod:l}=i;function c(v,y,w){for(let _=1;_<y.length;_++)l(v,y[_-1],y[_],w)}function f(v,y=.164){for(let w of[.47*y,y])c(Cd,v.map(_=>d0(_,w)),w===y?.01:.005);v.forEach((w,_)=>{let S=v[_+1]||w,A=Math.max(1,Math.ceil(Math.hypot(...S.map((P,M)=>P-w[M]))/.317));for(let P=0;P<A;P++){let M=h3(w,S,P/A);l(Cd,M,d0(M,y),.009)}})}function d(v,y,w,_,S=!1){let P=S?[[.54,-.17],[.81,-.26],[.96,-.21],[1,-.12],[1,.12],[.96,.21],[.81,.26],[.54,.17]]:[[.55,-.07],[.77,-.22],[1,-.09],[1,.09],[.77,.22],[.55,.07]],M=E=>P.map(([I,T])=>[v+_*I*Math.cos(c0*E/20),y+_*I*Math.sin(c0*E/20),w+_*T*(S?.7:1)]);for(let E=0;E<20;E++){let I=M(E),T=M(E+1),R=S?o0:E%5===2?Cd:d3;I.forEach((U,L)=>{let B=(L+1)%I.length;a(S&&B===0?Aa:R,U,T[L],T[B],I[B])})}}let h={paint:i,lamps:s,floor:r,ivory:Cd,shadow:Id,deep:Yh,blue:Pd,black:Aa,brass:c3,rubber:o0,glass:l0},{stations:p,openRail:g,edge:x,breadth:m,smooth:u}=s0(h);for(let v of kd){c(Aa,p.map(y=>x(y,v,.75,.006)),.019),c(5069667,g.map(y=>x(y,v,1)),.016),f(g.map(y=>x(y,v,1,-.025)));for(let y of[-2.12,-1.98,-1.84,.92,1.06]){let w=r*.69;l(4870480,[y,w,v*.845],[y,w,v*.869],.034,10),l(Aa,[y,w,v*.867],[y,w,v*.875],.024,10)}for(let[y,w,_,S,A]of[[-3.29,.887,.372,.129,-.027],[-2.46,.913,.322,.151,.01],[-1.22,.92,.356,.136,.044],[-.38,.92,.334,.147,-.014],[.552,.92,.314,.136,.021],[1.578,.912,.336,.141,-.036],[2.29,.838,.389,.127,-.014]]){let P=v*(w*m+.029),M=_+v*A*.45;d(y,M,P,S,!0);for(let E of kd){let I=[y+E*.092+A,r+.019,v*(w*m-.024)];c(7958108,[I,[I[0],r+.011,P],[y+E*.047,M+.77*S,P+v*.026],[y+E*.041,M+.48*S,P+v*.027],[y+E*.04,M+.46*S,P]],.007)}}for(let[y,w,_]of[[-3.08,.58,.745],[-.81,.58,.73],[2.59,.657,.553]]){o(Yh,y,w-.012,v*_,.221,.036,.094,.012);for(let S of[-.059,.059])l(Pd,[y+S,w,v*_],[y+S,w+.099,v*_],.026,8),l(Id,[y+S,w+.099,v*_],[y+S,w+.112,v*_],.035,8)}}r0({...h,ring:d,rail:f}),a0(h),o(Pd,-2.213,r,0,.549,.068,1.181,.064),l(Aa,[-2.213,.854,-.585],[-2.213,.854,.585],.074,8);for(let v of kd){o(Id,-2.213,.648,v*.55,.361,.247,.097,.018,0,-.036);for(let y of[.049,.445])l(Pd,[-2.213,.854,v*y],[-2.213,.854,v*(y+.036)],.239,16);for(let y=0;y<10;y++){let w=.085+.036*y;l(y%2?8746586:9995619,[-2.213,.854,v*w],[-2.213,.854,v*(w+.036)],.186,12)}}for(let[v,y,w,_]of[[-1.615,.308,2,3957604],[-1.136,.308,1,8872002],[-1.615,-.307,1,4942184],[-1.136,-.307,3,3755611]]){for(let S=0;S<w;S++){let A=r+S*.161;o(_,v,A,y,.428,.132,.459,.014,0,.012),o(Id,v,A+.132,y,.457,.029,.488,.014);for(let P of kd){for(let M=-2;M<=2;M++)l(_,[v+.075*M,A,y+P*.228],[v+.075*M,A+.132,y+P*.248],.009);o(Aa,v,A+.083,y+P*.242,.123,.029,.009)}}o(Yh,v,r+w*.161,y,.394,.003,.422,.015)}return u(i.mount(t,!0)),s.mount(t,!1),e(t,new Ze(l0))}var h0=`
  varying vec3 steelPos;
  varying vec3 steelUV;
`,p3=`
  uniform float mainDeck;
  uniform float steelFinish;
  uniform vec3 wheelhouseTint;

  float steelHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z);
  }

  float steelNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(steelHash(i), steelHash(i + vec2(1,0)), f.x),
               mix(steelHash(i + vec2(0,1)), steelHash(i + 1.0), f.x), f.y) - .5;
  }
`,u3=`
  vec3 p = steelPos;
  vec2 uv = steelUV.xy;
  float deck = steelUV.z;
  float height = p.y / (mainDeck + .335 * smoothstep(1.75, 4.65, p.x));
  float hull = (1.0 - deck) * (1.0 - smoothstep(.88, .98, height));
  float wet = 1.0 - smoothstep(.045, .38, height);
  vec2 pixel = max(fwidth(uv), vec2(.0001));
  float detail = 1.0 - smoothstep(.005, .036, max(pixel.x, pixel.y));
  vec2 samplePos = uv + vec2(7.0 * sign(p.z) * (1.0-deck), mainDeck);
  float cloud = steelNoise(samplePos * vec2(4.2, 6.5));
  float runs = steelNoise(samplePos * vec2(49.0, 5.0));
  float grit = steelNoise(samplePos * 166.0) * detail;

  // Stagger the butt joints. Fade the narrow weld and its raised lip
  // together as the projected size drops below a pixel.
  vec2 deckPitch = steelFinish == 0. ? vec2(.68,.354) : vec2(.42,.083);
  vec2 pitch = mix(vec2(.48, .48 * mainDeck), deckPitch, deck);
  vec2 tile = uv / pitch + mix(vec2(-.125, -.5625), vec2(.21, .41), deck);
  tile.x += .5 * mod(floor(tile.y), 2.0);
  vec2 joint = (fract(tile + .5) - .5) * pitch;
  vec2 aa = pixel * .55;
  vec2 groove = 1.0 - smoothstep(vec2(.001) - aa, vec2(.003) + aa, abs(joint));
  vec2 lip = 1.0 - smoothstep(vec2(.001) - aa, vec2(.003) + aa, abs(joint - .005));
  float plates = (.18 + .82 * max(hull, deck)) * detail;
  float weld = max(groove.x, groove.y) * plates;
  float edge = max(lip.x, lip.y) * plates;
  float panel = (steelHash(floor(tile)) - .5) * plates;

  // Recess shadows and occasional iron stains below the two groups of scuttles.
  float firstPort = p.x < 0.0 ? -2.12 : .92;
  float port = firstPort + .14 * clamp(floor((p.x - firstPort) / .14 + .5),
                                        0.0, p.x < 0.0 ? 2.0 : 1.0);
  vec2 delta = vec2(p.x - port, p.y - mainDeck * .69);
  float shade = 1.0 - smoothstep(.026, .052, length(delta + vec2(0,.006)));
  float stain = 1.0 - smoothstep(.002, .026, abs(delta.x + .01 + .014 * runs));
  stain *= smoothstep(.022, .036, -delta.y) * (1.0 - smoothstep(.05, .21, -delta.y));
  stain *= (.3 + .7 * steelHash(vec2(port, sign(p.z)))) * hull;
  float rust = stain * (.44 + .36 * grit) + weld * smoothstep(.14, .48, runs) * .25;

  // Darker wet enamel, chalky exposed paint and a shadow under the rail.
  vec3 enamel = diffuseColor.rgb;
  float luma = dot(enamel, vec3(.2126,.7152,.0722));
  float pane = 1.-step(.0002, distance(enamel,wheelhouseTint));
  float eave = 0.;
  float fade = smoothstep(.23, .86, height) * (.085 + .075 * cloud);
  enamel = mix(enamel, vec3(luma), fade - .28 * wet);
  enamel *= 1.0 + fade - .22 * wet + .19 * cloud + .13 * runs + .24 * grit;
  enamel *= 1.0 + .14 * panel - .36 * weld + .19 * edge;
  enamel *= 1.0 - hull * (.45 * shade + .25 * smoothstep(.76, .87, height));
  diffuseColor.rgb = mix(max(enamel, vec3(0.0)), vec3(.179,.05,.016), rust);
  roughnessFactor = clamp(roughnessFactor + .15 * panel + .19 * cloud + .22 * grit
      + .12 * weld + .2 * rust - .26 * wet - .12 * edge, .24, .93);
`,m3=`
  if (steelFinish != 0.) {
    float pale = step(0.,steelFinish);
    float steel = smoothstep(.04,.2,luma);
    vec3 pigment = mix(vec3(.84,.94,.94),vec3(.97,1.,1.045),pale);
    float wash = steelNoise(samplePos * vec2(16.,1.8));
    float mottling = .12*panel + .085*wash - .05*deck;
    diffuseColor.rgb *= mix(vec3(1.),pigment*(1.+mottling),steel);

    // A thin tide mark over darker wet paint. Break the upper edge into
    // soft patches of salt rather than a continuous stripe.
    float tide = height - .23 - .11*cloud - .035*runs;
    float damp = hull*(1.-smoothstep(-.085,.12,tide));
    float salt = hull*(1.-smoothstep(.0,.092,abs(tide)))
               * smoothstep(-.21,.32,wash+.47*runs+.26*grit);
    diffuseColor.rgb *= 1.-.16*damp;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.6,.66,.65),.14*salt*steel);
    roughnessFactor = clamp(roughnessFactor-.105*damp+.17*salt,.18,.94);

    // Low contact shade below each overhang and inside the glazing band.
    float bridgeBase = mainDeck + mix(.277,.211,pale);
    float sill = bridgeBase + mix(.235,.178,pale);
    // Cover both the gallery and photo versions of the bridge.
    float across = abs(p.x-mix(.996,.69,pale));
    float bridge = 1.-smoothstep(.54,.73,across);
    float wall = (1.-deck)*smoothstep(mainDeck,mainDeck+.026,p.y);
    float fascia = 1.-smoothstep(.0,.09,abs(bridgeBase-p.y-.016));
    eave = 1.-smoothstep(.0,.115,abs(sill+.077-p.y));
    diffuseColor.rgb *= 1.-wall*(.17*fascia+.34*bridge*eave);

    // The original panes have blue-grey vertex colours, separated by
    // brighter steel posts. Leave the independent cabin lights untouched.
    pane = wall*bridge*step(sill,p.y)*step(p.y,sill+.094)
               * smoothstep(.019,.031,luma)*(1.-smoothstep(.08,.13,luma));
  } else {
    // The workboat's cabin has recessed panes on both levels. Use the
    // original glass tint so even small rubber seals stay matte.
    eave = 1.-smoothstep(.004,.156,min(abs(p.y-1.032),abs(p.y-1.564)));
    float cabin = (1.-deck)*smoothstep(.64,.75,p.y)
                * (1.-smoothstep(1.19,1.33,abs(p.x-.77)));
    diffuseColor.rgb *= 1.-.33*cabin*eave;

    // A thin, broken salt edge along dark enamel and a dull strip of
    // nonslip paint catch the light under the side handrails.
    float tide = p.y-.124-.047*cloud-.016*runs;
    float salt = hull*(1.-smoothstep(.002,.077,abs(tide)))
               * smoothstep(-.16,.36,cloud+.55*runs+.3*grit);
    float tread = deck*(1.-smoothstep(.012,.033,abs(p.y-mainDeck)))
                * smoothstep(.48,.7,abs(p.z));
    diffuseColor.rgb += vec3(.026,.034,.037)*salt;
    diffuseColor.rgb *= 1.+tread*(.16+.24*grit);
    roughnessFactor = clamp(roughnessFactor+.16*salt+.17*tread,.22,.95);
  }

  vec3 reflection = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float skyBand = smoothstep(-.32,.34,reflection.y);
  float gleam = 1.-smoothstep(.0,.14,abs(reflection.y-.055));
  vec3 glass = mix(vec3(.009,.024,.039),vec3(.036,.092,.139),skyBand);
  diffuseColor.rgb = mix(diffuseColor.rgb,glass*(1.-.42*eave),pane);
  roughnessFactor = mix(roughnessFactor,.19,pane);
  // Both the gallery and studio dim the sky fill after sunset. The
  // gallery's night key is a separate light, not a bright horizon.
  vec3 skyFill = ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
    skyFill += hemisphereLights[0].skyColor;
  #endif
  float skyStrength = smoothstep(.1,1.1,dot(skyFill,vec3(.2126,.7152,.0722)));
  totalEmissiveRadiance += pane*skyStrength*vec3(.5,.78,1.)*(.015*skyBand+.067*gleam);
`;function jh(n,e={x:0,y:0,z:0}){let t=n.userData.deckHeight,i=n.name==="Onyx"?-1:n.name==="Ember"?1:0;return n.traverse(({material:s})=>{s?.isMeshStandardMaterial&&(s.onBeforeCompile=r=>{r.uniforms.mainDeck={value:t},r.uniforms.steelFinish={value:i},r.uniforms.wheelhouseTint={value:e},r.vertexShader=h0+r.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        steelPos = position;
        float topFace = step(.8, abs(normal.y));
        steelUV = vec3(abs(normal.x) > .93 ? position.z : position.x,
                       mix(position.y, position.z, topFace), topFace);
      `),r.fragmentShader=h0+p3+r.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{
`+u3+m3+`
}`)},s.needsUpdate=!0)}),n}var ui=[-1,1],an=1252905,Lt=4411482,on=10464177,il=13749953,g3=new Ze(.77,.395,.145),Ld=zt.lerp,sl=(n,e,t)=>n.map((i,s)=>Ld(i,e[s],t)),Yn=([n,e,t],i)=>[n,e+i,t];function Zh(){let n=[],e=[],t=[],i=new Ze;function s(f,d,h,p,g){let x=n.length/3;i.set(f);for(let m of g?[d,h,p,g]:[d,h,p])n.push(...m),e.push(i.r,i.g,i.b);return t.push(x,x+1,x+2),g&&t.push(x,x+2,x+3),x}function r(f,d,h){d.forEach((p,g)=>{let x=(g+1)%d.length;s(f,p,d[x],h[x],h[g])})}function a(f,d){for(let h=2;h<d.length;h++)s(f,d[0],d[h-1],d[h])}function o(f,d,h,p,g,x,m,u=0,v=0,y=0){function w(A,P,M){let E=d+A-g/2-M,I=d+A+g/2+M,T=m/2+M;return(u?[[E,-T+u],[E+u,-T],[I-u,-T],[I,-T+u],[I,T-u],[I-u,T],[E+u,T],[E,T-u]]:[[E,-T],[I,-T],[I,T],[E,T]]).map(([U,L])=>[U,h+P,p+L])}let _=w(0,0,0),S=w(v,x,y);r(f,_,S),a(f,_),a(f,S)}function l(f,d,h,p,g=5){let x=new H(...h).sub(new H(...d)).normalize(),m=new H(Math.abs(x.y)>.9?1:0,Math.abs(x.y)>.9?0:1,0);m.cross(x).normalize();let u=x.clone().cross(m),v=[],y=[];for(let w=0;w<g;w++){let _=w*2*Math.PI/g,S=m.clone().multiplyScalar(p*Math.cos(_)).addScaledVector(u,p*Math.sin(_)).toArray();v.push(S.map((A,P)=>d[P]+A)),y.push(S.map((A,P)=>h[P]+A))}r(f,v,y),a(f,v),a(f,y)}function c(f,d){let h=new st;h.setAttribute("position",new He(n,3)),h.setAttribute("color",new He(e,3)),h.setIndex(t);let p={vertexColors:!0,side:Nt};d&&h.computeVertexNormals();let g=new ct(h,d?new Qt({...p,roughness:.62,metalness:.16}):new An({...p,toneMapped:!1}));return g.name=d?"Painted metal":"Cabin lights",g.castShadow=g.receiveShadow=d,f.add(g),h}return{face:s,deck:o,rod:l,mount:c,join:r,cap:a}}function Jh(n,e=n==="onyx"||n==="ember"){if(n==="sable")return f0({finish:Zh,weatherHull:jh});let t=n==="onyx",i=new vt,s=Zh(),r=Zh();i.name=t?"Onyx":"Ember";let{face:a,deck:o,rod:l}=s,c=e?t?8754072:11648202:t?8556955:11845062,f=t?10989999:13882840,d=t?.814:.662,h=t?.562:.425,p=t?.102:.108;function g($,q=p){for(let K=0;K<$.length;K++){let oe=$[K],Y=$[K+1];if(l(on,oe,Yn(oe,q),.009),!Y)break;for(let W of[q*.5,q])l(W===q?on:Lt,Yn(oe,W),Yn(Y,W),W===q?.006:.003);let se=Math.ceil(Math.hypot(...oe.map((W,Z)=>Y[Z]-W))/.235);for(let W=1;W<se;W++){let Z=sl(oe,Y,W/se);l(on,Z,Yn(Z,q),.007)}}}let x=[[-4,.66,0,-.13],[-3.9,.83,0,-.07],[-3.6,.94,0,-.02],[-3,.99,0,0],[-2.4,1,0,0],[1.61,1,0,0],[2.04,.969,.018,.025],[2.54,.89,.061,.06],[2.97,.762,.125,.125],[3.39,.57,.2,.2],[3.7,.331,.26,.31],[4,.011,.335,t?.17:.46]];function m([$,q,K,oe],Y,se,W=0){let Z=se<0?.904+.68*se:.904+.127*se-.29*Math.max(0,se-.75),pe=se<0?t?.68:.49:h;return[$-oe*(1-se),se*(pe+K),Y*(q*d*Z+W)]}let u=[[-.69,-.035,4602171],[-.035,.069,7421236],[.069,.093,an],[.093,.155,t?6319736:8752535],[.155,.75,c],[.75,.935,c],[.935,.966,Lt],[.966,1,8884630]],v=[];for(let[$,q,K]of u){let oe=new Map;for(let Y of[x[0],x.at(-1)])a(K,m(Y,1,$),m(Y,-1,$),m(Y,-1,q),m(Y,1,q));for(let Y=1;Y<x.length;Y++){let se=x[Y-1],W=x[Y];for(let Z of ui){let pe=a(K,m(se,Z,$),m(W,Z,$),m(W,Z,q),m(se,Z,q));oe.has(Z)&&v.push([oe.get(Z),pe]),oe.set(Z,pe)}if(q===1||$===-.69){let Z=q===1?1:$;a(q===1?4410192:an,m(se,1,Z),m(se,-1,Z),m(W,-1,Z),m(W,1,Z))}}}g(ui.map($=>[-3.97,h,$*(d*.66-.035)]));for(let $ of ui){g(x.map(q=>{let K=m(q,$,1,-Math.min(.032,q[1]*d));return K[0]=zt.clamp(K[0],-3.97,3.98),K}));for(let q of[-2.12,-1.98,-1.84,.92,1.06]){let K=h*.69,oe=$*d*.992;l(Lt,[q,K,oe-$*.006],[q,K,oe+$*.006],.028,10),l(an,[q,K,oe+$*.005],[q,K,oe+$*.011],.02,10)}for(let q=0;q<9;q++){let K=[-2.34+q*.48,1,0,0],oe=m(K,$,.27,.001),Y=m(K,$,.75,.001);l(6583163,oe,Y,.003);for(let se of[.04,.86,.96]){let W=sl(oe,Y,se);l(on,W,[W[0],W[1],W[2]+$*.005],.005)}}if(!e)for(let[q,K]of[[.08,f],[.41,Lt]]){let oe=(Y,se)=>sl(m(x[7],$,se,.004),m(x[8],$,se,.004),Y);a(K,oe(q,.49),oe(q+.126,.49),oe(q+.421,.75),oe(q+.295,.75))}if(!e)for(let q=1;q<x.length;q++){let K=se=>[zt.clamp(se[0],-3.968,3.974),h+se[2]+.004,$*d*se[1]*.771],oe=K(x[q-1]),Y=K(x[q]);if(l(12170654,oe,Y,.007),q===5)for(let se=0;se<15;se++){let W=sl(oe,Y,se/15);l(on,W,[W[0]+.04,W[1],W[2]+$*.042],.006)}}for(let q of[-3.64,-3.25,2.48,3.03]){let K=h+(q>3?.124:q>2?.055:0),oe=$*d*(q>3?.47:.69);o(an,q,K-.01,oe,.22,.029,.086);for(let Y of[-.062,.062])l(Lt,[q+Y,K,oe],[q+Y,K+.09,oe],.026,8),l(on,[q+Y,K+.09,oe],[q+Y,K+.102,oe],.034,8)}}let y=t?.944:e?.728:.552,w=t?-2.12:-1.734,_=t?1.78:1.44,S=d*1.523,A=_-w,P=(_+w)/2,M=h+(t?.277:.211),E=M+(t?.235:.178),I=E+.133;o(Lt,P,h,0,A+.031,.027,S+.05,.201),o(c,P,h+.027,0,A,M-h-.027,S,.201,-.041,-.104),o(Lt,P-.041,M,0,A-.197,.016,S-.188,.194);let T=t?1.208:e?.84:1.034,R=t?1.105:.935;o(c,y-.257,M+.014,0,T+.391,E-M-.014,R,.195,.059,-.111),o(8491158,y,E-.128,0,T-.074,.128,R-.146,.127,.052,.057),o(an,y+.052,E,0,T+.04,.094,R-.032,.127,.047,.017),o(Lt,y+.099,E+.094,0,T+.153,.018,R+.075,.159),o(9345437,y+.099,E+.112,0,T+.147,.021,R+.069,.159,0,-.016);for(let $ of ui){let q=function(X,ne){return[y+.052+X+.047*ne,E+ne*.094,$*(R/2-.013+.017*ne)]},z=function(X,ne,ue,k,C,G){a(X,ge(ne,k,G),ge(ne+ue,k,G),ge(ne+ue,C,G),ge(ne,C,G))};for(let X=0;X<4;X++){let ne=.062+X*.151-(t?.201:.261);a(X===2?3622739:2307140,q(ne,.14),q(ne+.136,.14),q(ne+.136,.89),q(ne,.89)),l(on,q(ne,0),q(ne,1),.007),X===1&&r.face(10255704,q(ne+.012,.14),q(ne+.126,.14),q(ne+.126,.45),q(ne+.012,.45))}for(let X=0;X<3;X++){let ne=$*X*.112,ue=y+.074+T/2;l(on,[ue,E,ne],[ue+.065,E+.094,ne],.008)}let K=d+.1685,oe=y-.02,Y=E-.097;o(Lt,oe,Y-.034,$*(K-.328),.412,.034,.656,.086);let se=[oe+.197,Y,$*(K-.453)],W=[oe+.197,Y,$*(K-.095)],Z=[oe+.115,Y,$*K],pe=[oe-.117,Y,$*K];a(c,se,W,Yn(W,.088),Yn(se,.088)),a(c,W,Z,Yn(Z,.088),Yn(W,.088)),a(c,Z,pe,Yn(pe,.088),Yn(Z,.088)),a(Lt,[oe-.108,M,$*(S*.5-.1)],W,se),a(c,[oe-.108,M,$*(S*.5-.1)],pe,W),g([[oe-.199,Y,$*(K-.367)],[oe-.199,Y,$*(K-.101)],[oe-.117,Y,$*(K-.011)]],.08),r.rod($>0?7060130:14178104,Yn(W,.088),Yn(W,.107),.014);let ge=(X,ne,ue=.003)=>[X,Ld(h+.027,M,ne),$*(S/2-.104*ne+ue)];for(let X of[w+.266,_-.68]){z(Lt,X,.169,.014,.944,.003),z(9477023,X+.013,.142,.051,.887,.006),l(an,ge(X+.029,.46,.012),ge(X+.074,.46,.012),.008);for(let ne of[.26,.77])l(on,ge(X+.155,ne,.012),ge(X+.155,ne+.117,.012),.011)}for(let X=0;X<(t?3:2);X++){let ne=w+.636+X*.327;z(an,ne,.274,.25,.81,.004);for(let ue=0;ue<5;ue++){let k=.291+ue*.107;z(Lt,ne+.009,.256,k,k+.033,.01),l(8622743,ge(ne+.009,k,.014),ge(ne+.265,k,.014),.004)}}let De=t?-.336:-.377;for(let X of[-.061,.061])l(on,ge(De+X,0,.024),ge(De+X,1.241,.024),.009);for(let X=0;X<6;X++)l(il,ge(De-.061,.123+X*.184,.024),ge(De+.061,.123+X*.184,.024),.006)}let U=y-.358,L=t?.531:.348,B=I+L,N=t?.136:.239,V=U-N;o(Lt,U,I,0,.646,.043,.596,.104),o(c,U,I+.043,0,.612,L-.043,.566,.091,-N,-.153),o(an,V,B,0,.347,.048,.294,.064),o(on,V,B+.048,0,.404,.021,.338,.076),o(c,V,B+.069,0,.309,.095,.272,.051,-.027,-.062);let ae=t?2.386:1.777,re=V-.026;l(Lt,[re,B+.164,0],[re,ae-.046,0],.019,8),l(on,[re,ae-.046,0],[re,ae-.015,0],.012),r.rod(g3,[re,ae-.015,0],[re,ae,0],.011);for(let $ of ui){let q=se=>[U-N*se+.149-.078*se,Ld(I+.043,B,se),$*(.283-.153*se+.003)];l(Lt,q(.01),q(.99),.009),l(on,[re,ae-.11,0],[V-.103,B+.069,$*.093],.005),l(Lt,[V,B+.066,0],[V-.107,B+.066,$*.269],.013);let K=[V-.107,B+.066,$*.269],oe=[w+.405,M+.014,$*.407],Y=Yn(sl(K,oe,.475),-.085);l(an,K,Y,.004),l(an,Y,oe,.004),l(Lt,[U,I+.104,$*.194],[y+.371,I,$*.394],.022)}function ie($,q,K,oe){let Y=M+.016;o(Lt,$,Y,q,.723,.078,K,.089,-.031,-.013),o(c,$-.031,Y+.078,q,.697,oe-.078,K-.026,.078,-.18,-.063),o(an,$-.211,Y+oe,q,.571,.069,K-.152,.054,-.031);for(let se=0;se<6;se++)o(7898507,$-.436+se*.078,Y+oe+.069,q,.019,.019,K-.213);for(let se of ui)for(let W=0;W<4;W++){let Z=.411+.13*W,pe=.078+(oe-.078)*Z,ge=q+se*(K*.5-.011-.063*Z);l(Lt,[$-.193-.183*Z,Y+pe,ge],[$+.132-.183*Z,Y+pe,ge],.011)}}if(t){for(let $ of ui)ie(-1.081,$*.227,.423,.427);o(Lt,-.201,M+.016,0,.834,.124,.791,.112,-.072,-.066)}else ie(-.918,0,.562,.316);function ee($,q,K,oe){o(an,$,q,0,oe,.026,K,.061),o(8161678,$,q+.026,0,oe-.024,.033,K-.024,.051,0,-.018),o(Lt,$,q+.059,0,oe-.128,.009,K-.107,.032);for(let Y of ui){let se=Y*(K/2-.062);for(let W of[-.24,.24])l(on,[$+W*oe-.054,q+.066,se],[$+W*oe+.054,q+.066,se],.012,7);o(c,$+Y*.138*oe,q+.068,0,.027,.013,K-.129)}}if(e||ee(-2.412,h,.532,.442),e&&t){o(5924201,-2.106,h+.003,0,1.022,.024,1.339,.076),o(c,-2.106,h+.025,0,1.01,.442,1.324,.074,.037,-.084),o(Lt,-2.069,h+.467,0,.891,.018,1.194,.069),o(7832196,-2.069,h+.485,0,.858,.022,1.149,.057);for(let $ of ui){let q=(oe,Y,se=0)=>[-2.615+.121*Y-se,h+.025+Y*.442,$*(.266+oe)],K=(oe,Y,se,W,Z,pe)=>a(pe,q(oe,se,Z),q(Y,se,Z),q(Y,W,Z),q(oe,W,Z));K(-.238,.238,.01,.868,.004,an),K(-.202,.202,.02,.81,.009,6384495);for(let oe=1;oe<=10;oe++)l(8884886,q(-.201,oe*.071,.012),q(.201,oe*.071,.012),.004);l(on,q(-.224,.85,.019),q(.224,.85,.019),.013);for(let oe=0;oe<4;oe++){let Y=-2.331+oe*.131;o(Lt,Y,h+.507,$*.374,.079,.012,.191,.01);for(let se of[-.022,0,.022])o(on,Y+se,h+.519,$*.374,.007,.006,.14)}g([[-2.405,h+.51,$*.529],[-1.745,h+.51,$*.529]],.057)}}else if(e){o(Lt,-2.134,h+.004,0,.945,.034,.297,.026);for(let $=0;$<22;$++)o(7766663,-2.565+$*.041,h+.038,0,.025,.006,.268);for(let $ of ui){let q=$*.332;o(an,-2.164,h+.086,q,.686,.057,.225,.066),o(13456165,-2.164,h+.143,q,.706,.075,.242,.082,0,.021),o(5066831,-2.16,h+.218,q,.618,.021,.216,.078),o(il,-2.086,h+.239,q,.19,.078,.145,.026,-.012,-.014),o(2703442,-2.098,h+.317,q,.16,.044,.125,.018,-.008,-.006),o(il,-2.106,h+.361,q,.172,.011,.133,.018);for(let K of[-2.391,-1.945]){let oe=[K,h+.452,$*.143];l(on,[K,h,$*.129],oe,.025,8),l(il,oe,[K,h+.426,q],.021,8),l(an,[K,h+.426,q],[K,h+.239,q],.006),o(12107963,K,h+.235,q,.034,.012,.223)}}}if(e){let $=t?2.68:2.58,q=h+.102,K=t?10003622:12633802,oe=t?8:24,Y=(ge,z,De,X=0)=>Array.from({length:oe},(ne,ue)=>{let k=(ue+.5)*Math.PI*2/oe,C=G=>t?Math.sign(G)*Math.pow(Math.abs(G),.83):G;return[$+X+z*C(Math.cos(k)),q+ge,De*C(Math.sin(k))]}),se=t?[[-.078,.229,.268,0,Lt],[.018,.229,.268,0,an],[.039,.245,.294,-.015,Lt],[.088,.286,.318,-.031,K],[.239,.255,.285,-.048,K],[.335,.184,.202,-.074,K],[.346,.178,.196,-.074,on]]:[[-.082,.195,.205,0,Lt],[.024,.195,.205,0,an],[.047,.196,.22,0,Lt],[.094,.225,.257,-.012,K],[.182,.218,.243,-.019,K],[.218,.197,.218,-.03,K],[.266,.141,.167,-.043,K],[.282,.11,.131,-.045,on]],W;for(let[ge,z,De,X,ne]of se){let ue=Y(ge,z,De,X);W&&s.join(ne,W,ue),W=ue}s.cap(K,W);let Z=t?.204:.166,pe=ge=>[$+ge,q+Z+.071*ge,0];l(K,pe(.13),pe(.38),.037,12),l(6845306,pe(.37),pe(t?.827:.722),.022,12)}else ee(2.248,h+.06,.446,.578),o(Lt,2.248,h,0,.586,.061,.453,.068);for(let $ of ui){let q=$*d*.64,K=[[-3.65,h+.073,$*d*.69],[-3.52,h+.051,q],[-3.236,h+.071,$*d*.69]];for(let oe=0;oe<2;oe++)l(11444103,K[oe],K[oe+1],.012);g([[w+.218,M+.016,$*(S/2-.109)],[-.599,M+.016,$*(S/2-.109)]],.077);for(let oe=0;oe<3;oe++){let Y=-3.18+.134*oe;o(Lt,Y,h,q,.094,.059,.092,.019),o(an,Y,h+.059,q,.089,.021,.086,.019),o(c,Y,h+.08,q,.114,.016,.114,.027)}}for(let $ of ui){let q=t?-.358:-.31,K=Z=>$*(S*.5-.104*Z+.009),oe=$*(S*.5+.007),Y=h+(M-h)*.645;for(let Z=0;Z<5;Z++){let pe=q+Z*.14,ge=(z,De)=>[pe+z,Ld(h+.027,M,De),K(De)];a(an,ge(0,.38),ge(.1,.38),ge(.1,.8),ge(0,.8)),(Z===1||Z===4)&&r.face(11371608,ge(.009,.46),ge(.091,.46),ge(.091,.69),ge(.009,.69)),l(il,ge(0,.8),ge(.1,.8),.006)}let se=Z=>[w+.499+.062*Math.cos(Z),Y+.062*Math.sin(Z),oe];for(let Z=0;Z<16;Z++)l(Z%4===0?16313305:13454114,se(Math.PI*Z/8),se(Math.PI*(Z+1)/8),.015,7);for(let Z of[w+.452,w+.546])l(Lt,[Z,Y-.044,oe],[Z,Y+.041,K(.7)],.008);let W=t?-1.68:-1.34;for(let Z=0;Z<4;Z++){let pe=ge=>[W+.128*Math.cos(ge),M+.028+Z*.011,$*(.214+.079*Math.sin(ge))];for(let ge=0;ge<12;ge++)l(Z===3?11969930:9338211,pe(Math.PI*ge/6),pe(Math.PI*(ge+1)/6),.007)}}function ce($,q,K){let oe=(Y,se)=>[$-K*Y,q-.035*Y-K*.531*se+.016*Math.sin(7*Y),Y*.074*Math.sin(9*Y+se)];for(let Y=0;Y<12;Y++){let se=Y/12,W=(Y+1)/12;for(let Z=0;Z<3;Z++){let pe=Z/3,ge=(Z+1)/3;a(10898498,oe(se,pe),oe(W,pe),oe(W,ge),oe(se,ge))}}}ce(re,ae-.059,.342);let{normal:Pe}=s.mount(i,!0).attributes,Ue=new H,de=new H;function be($,q){Ue.fromBufferAttribute(Pe,$),de.fromBufferAttribute(Pe,q),Ue.add(de).normalize(),Pe.setXYZ($,Ue.x,Ue.y,Ue.z),Pe.setXYZ(q,Ue.x,Ue.y,Ue.z)}for(let[$,q]of v)be($+1,q),be($+2,q+3);return r.mount(i,!1),i.userData.deckHeight=h,jh(i)}var et=15197919,dt=10071219,Ca=1519424,wt=2106923,ki=15227683,Fn=14196037,At=[-1,1],Ct=Math.PI/2,p0=new ri,u0=new Ei(1,1,1,16),x3=new Ei(1,1,1,5,1,!0),v3=new Wn(1,12,8);function rl(n,e,t={}){let i=[],s=[],r=[],a=[],o=[],l=new yt,c=new pt,f=new H,d=new Ze;function h(u,v,y=0,w=0,_=0,S=1,A=1,P=1,M=0,E=0,I=0){let T=i.length/3;l.makeRotationFromEuler(new Tn(M,E,I)),l.scale(f.set(S,A,P)).setPosition(y,w,_),c.getNormalMatrix(l),d.set(v);let R=u.attributes;for(let U=0;U<R.position.count;U++)f.fromBufferAttribute(R.position,U).applyMatrix4(l),i.push(f.x,f.y,f.z),f.fromBufferAttribute(R.normal,U).applyNormalMatrix(c),s.push(f.x,f.y,f.z),r.push(d.r,d.g,d.b);if(u.index)for(let U of u.index.array)a.push(T+U);else for(let U=0;U<R.position.count;U++)a.push(T+U)}function p(){if(!i.length)return;let u=new st;u.setAttribute("position",new He(i,3)),u.setAttribute("normal",new He(s,3)),u.setAttribute("color",new He(r,3)),o.length&&u.setAttribute("cabinLight",new He(o,1)),u.setIndex(a);let v=new Qt({vertexColors:!0,roughness:.53,metalness:.21,...t}),y=new ct(u,v);return y.name=e,y.castShadow=y.receiveShadow=!0,n.add(y),y}function g(u,v,y,w){let _=new H(...w).sub(new H(...y)),S=_.length(),A=new Tn().setFromQuaternion(new Mn().setFromUnitVectors(new H(0,1,0),_.normalize()));_.multiplyScalar(S/2).add(new H(...y)),h(v<.014?x3:u0,u,_.x,_.y,_.z,v,S,v,A.x,A.y,A.z)}function x(u,v,y,...w){h(u,y,...w);for(let _=0;_<u.attributes.position.count;_++)o.push(v)}return{add:h,finish:p,rod:g,pane:(u,...v)=>x(p0,u,Ca,...v),glass:x,box:(...u)=>h(p0,...u),ball:(...u)=>h(v3,...u),cylinder:(...u)=>h(u0,...u)}}function Ra(n){let e=new st,t=n[0].length,i=[];e.setAttribute("position",new He(n.flat(2),3));for(let s=1;s<n.length;s++)for(let r=0;r<t;r++){let a=(s-1)*t+r,o=(s-1)*t+(r+1)%t;i.push(a,o,a+t,o,o+t,a+t)}return e.setIndex(i),e.computeVertexNormals(),e}function Kh(n,e){n.vertexShader=`varying vec3 skinPos, skinNormal;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 skinPos = position; skinNormal = normal;`),n.fragmentShader=`
    varying vec3 skinPos, skinNormal;
    float grain(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }
    float mottling(vec2 p) {
      vec2 cell = floor(p), t = smoothstep(vec2(0.),vec2(1.),fract(p));
      return mix(mix(grain(cell),grain(cell+vec2(1.,0.)),t.x),
                 mix(grain(cell+vec2(0.,1.)),grain(cell+1.),t.x),t.y);
    }
    float joint(float gap, float widthPx) {
      return (1.-smoothstep(0.,.002+widthPx,gap)) * min(1.,.004/widthPx);
    }
  `+n.fragmentShader.replace("#include <roughnessmap_fragment>",`
    #include <roughnessmap_fragment>
    vec3 p = skinPos, face = abs(skinNormal);
    float footprint = max(.0001, length(fwidth(p))*.58);
    float detail = 1. - smoothstep(.004,.028,footprint);
    vec2 uvPaint = vec2(p.z+.57*p.y, p.x+.83*p.y);
    float fleck = (grain(floor(uvPaint*440.))-.5)*detail;
    float wear = mottling(uvPaint*vec2(12.,24.))-.5;
    roughnessFactor = clamp(roughnessFactor + .24*wear + .19*fleck,.28,.88);
    ${e}
  `)}function y3(n){Kh(n,`
    diffuseColor.rgb *= 1. + .22*fleck + .24*wear;
    if (p.y < .38 && face.y < .85) {
      vec2 uvSteel = vec2(p.z + .31*p.x, p.y);
      vec2 plate = uvSteel * vec2(3.7,11.);
      plate.x += floor(plate.y)*.5;
      vec2 edge = abs(fract(plate+.5)-.5) * vec2(.27,.091);
      float seam = joint(min(edge.x,edge.y),footprint);
      float stain = mottling(uvSteel*vec2(90.,6.));
      float runoff = smoothstep(.63,.89,stain+.18*fleck)*smoothstep(.08,.36,p.y+.12*wear);
      diffuseColor.rgb *= .89+.18*grain(floor(plate))-.38*seam;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.26,.072,.024), .62*detail*runoff);
      diffuseColor.rgb *= .45+.55*smoothstep(.01,.19,p.y+.018*wear);
      // Salt bloom just above the boot stripe, with a dark, glossy splash zone.
      float waterline = p.y + .021*wear + .01*(stain-.5);
      float dry = smoothstep(.064,.138,waterline);
      roughnessFactor *= .6 + .4*dry;
      diffuseColor.rgb += vec3(.045,.04,.032) * dry * (1.-smoothstep(.125,.17,waterline)) * stain;
    } else if (p.y < .405 && face.y > .95) {
      // Steel deck plates and soft contact shadows under the bridge,
      // funnel, paired winches and bollards.
      vec2 tile = vec2(p.x+.063,p.z)*vec2(8.,3.);
      tile.y += floor(tile.x)*.5;
      vec2 edge = abs(fract(tile+.5)-.5) * vec2(.125,.333);
      diffuseColor.rgb *= .9+.19*grain(floor(tile))-.41*joint(min(edge.x,edge.y),footprint);
      vec2 q = vec2(abs(p.x),p.z);
      float bridgeZ = deckCenters.x, stackZ = deckCenters.y;
      float gap = length(max(abs(q-vec2(0.,bridgeZ))-vec2(.36,.325),0.));
      gap = min(gap,length(max(abs(q-vec2(0.,stackZ))-vec2(.23,.174),0.)));
      gap = min(gap,length(q-vec2(.18,1.91))-.052);
      gap = min(gap,length(vec2(q.x-.306,abs(q.y+.25)-1.93))-.066);
      if (transferDeck) {
        float dz = clamp(floor((p.z+.765)/.622),0.,3.)*.622-.454;
        gap = min(gap, length(q-vec2(.312,dz))-.096);
        gap = min(gap, length(max(abs(q-vec2(0.,.475))-vec2(.192,1.18),0.)));
      }
      diffuseColor.rgb *= .4+.6*smoothstep(0.,.115,gap);
      // Warm work lights over the fore and aft mooring stations.
      vec2 pool = vec2(q.x-.32, abs(q.y+.25)-1.93) * vec2(5.2,3.6);
      totalEmissiveRadiance += night * vec3(.49,.29,.12) * exp(-dot(pool,pool));
    } else if (transferDeck && p.y>.564 && p.y<.568 && face.y>.95 && abs(p.x)<.054) {
      // Slip-resistant walkway grating. Fade out before the slats alias.
      float bar = abs(fract(p.z*61.)-.5);
      diffuseColor.rgb *= 1.-.64*detail*smoothstep(.08,.26,bar);
    } else if (p.y < .92 && face.y < .15) {
      float level = mod(p.y-.428,.17);
      diffuseColor.rgb *= 1.-.37*exp(-min(level,.17-level)*46.);
      diffuseColor.rgb *= .65+.35*smoothstep(.38,.48,p.y);
    }
  `),n.fragmentShader=`uniform vec2 deckCenters; uniform float night; uniform bool transferDeck;
`+n.fragmentShader}function w3(n){Kh(n,`
    vec3 cell = mod(p-vec3(0.,.51,-.895)+vec3(.089,.089,.2235),vec3(.178,.178,.447));
    vec3 edge = min(cell,vec3(.178,.178,.447)-cell);
    float gap = face.z>.5 ? min(edge.x,edge.y) : min(edge.z,face.y>.5?edge.x:edge.y);
    float ribs = fract(cell.z*42.5);
    float ribLight = smoothstep(.08,.25,ribs)-smoothstep(.52,.78,ribs);
    float panel = smoothstep(.009,.021,gap);
    float rust = smoothstep(.59,.84,mottling(vec2(p.z*77.,p.y*11.+p.x*18.))+.21*fleck);
    diffuseColor.rgb *= (.62+.38*panel)*(1.+.34*wear+.18*fleck);
    if(face.z<.5) diffuseColor.rgb *= 1.+detail*panel*(.51*ribLight-.26);
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.24,.076,.026),(.32+.4*(1.-panel))*rust*detail);
  `)}function b3(n){Kh(n,`
    float x = abs(p.x);
    diffuseColor.rgb *= 1.+.08*wear+.085*fleck;
    if (x<.237 && p.y<.234) {
      // Circumferential joins and a slightly darker belly.
      float ring = abs(fract((p.z+.033)*4.3)-.5)/4.3;
      diffuseColor.rgb *= (.8+.2*smoothstep(-.15,.09,p.y))*(1.-.26*joint(ring,footprint));
    } else if (x>.23 && p.y>-.09 && p.y<0. && face.y>.95 && p.z>-.8) {
      // Follow the taper of each wing, including the kink in the trailing edge.
      float front = .676-.556*x, rear = -.45+.03*x-.267*max(0.,x-.84);
      float chord = front-rear;
      float v = (p.z-rear)/chord;
      float rib = abs(fract(x*3.9)-.5)/3.9;
      float cut = min(abs(v-.21),abs(v-.87))*chord;
      float panel = joint(min(cut,rib),footprint);
      diffuseColor.rgb *= 1.-.48*panel-.19*step(v,.21)+.18*step(.87,v);
      diffuseColor.rgb *= .49+.51*smoothstep(.23,.44,x);
      roughnessFactor -= .13*step(.87,v);
    } else if (p.y<-.09 && x>.65 && x<.97) {
      float band = min(abs(p.z-.105),abs(p.z-.443));
      diffuseColor.rgb *= .76+.24*smoothstep(.035,.22,p.z)-.46*joint(band,footprint);
    }
  `)}function m0(n){n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`
    float rim = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight += vec3(.18,.31,.4)*(.05+.85*pow(rim,3.));
    #include <opaque_fragment>
  `)}function _3(n){m0(n),n.vertexShader=`attribute float cabinLight; varying float lightLevel;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      lightLevel = cabinLight * (.8 + .2 * normal.y);
    `),n.fragmentShader=`uniform float night; varying float lightLevel;
`+n.fragmentShader.replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      totalEmissiveRadiance += night * lightLevel * vec3(1.,.54,.21);
    `)}function M3(n,e,t){let i=[],s=[],r=[],a=[];function o(d,h,p,g,x,m,u){let v=i.length/3;for(let[y,w]of[[-1,-1],[1,-1],[1,1],[-1,1]])i.push(d,h,p),s.push(y,w,g),r.push(x,m,u);a.push(v,v+1,v+2,v,v+2,v+3)}if(t){o(-.161,1.347,-.097,.133,1,.72,.4);for(let d of At)o(d*.416,.921,.57,.092,1,.84,.59)}else o(0,1.676,n,.176,1,.59,.3),o(-.483,1.06,n+.23,.124,.15,1,.62),o(.483,1.06,n+.23,.124,1,.17,.09);for(let d of At)for(let h of[1.68,-2.18])o(d*(t&&h>0?.364:.388),.55,h,.133,1,.79,.49);let l=new st;l.setAttribute("position",new He(i,3)),l.setAttribute("corner",new He(s,3)),l.setAttribute("tint",new He(r,3)),l.setIndex(a);let c=new Ot({transparent:!0,depthWrite:!1,blending:Wi,uniforms:{night:e},vertexShader:`
      attribute vec3 corner, tint;
      varying vec2 offset;
      varying vec3 hue;
      void main() {
        offset = corner.xy;
        hue = tint;
        vec4 center = modelViewMatrix * vec4(position,1.);
        center.xyz += vec3(offset,.18) * corner.z * length(modelViewMatrix[0].xyz);
        gl_Position = projectionMatrix * center;
      }`,fragmentShader:`
      uniform float night;
      varying vec2 offset;
      varying vec3 hue;
      void main() {
        float r2 = dot(offset,offset);
        float strength = .87*exp(-44.*r2) + .26*exp(-4.8*r2);
        gl_FragColor = vec4(hue, night * strength);
        #include <colorspace_fragment>
      }`}),f=new ct(l,c);return f.name="lamp-glows",f.visible=!1,f}function S3(){let n=new mr;n.moveTo(.307,-2.4),n.bezierCurveTo(.533,-2.4,.55,-2.099,.55,-1.6),n.lineTo(.55,.9),n.bezierCurveTo(.55,1.615,.345,2.191,.012,2.64);let e=n.getPoints(10);return[...e.map(t=>[-t.x,t.y]),...e.reverse().map(t=>[t.x,t.y])]}function E3(n,e,t,i,s,r){let{box:a,rod:o,cylinder:l,ball:c}=n,f=i.kind==="logistics",d=/ferry/i.test(i.role||i.id),h=/support|R-SOUTH/i.test(i.role||i.id),p=i.kind==="transport"||f,g=i.kind==="transport"&&i.side==="neutral",x=(Number(i.id?.split("-").at(-1))||0)%3,m=r?s:f?[3887964,1656910,4347507][x]:d?14212055:g?2444903:h?3561065:p?[2309719,2312532,6503990][x]:10043953,u=[[-2.4,.33],[-2.34,.44],[-2.13,.51],[-1.6,.55],[.9,.55],[1.39,.51],[1.75,.43],[2.1,.31],[2.41,.16],[2.64,.012]],v=r==="rescue",y=[[-2.4,.43],[-2.28,.517],[-1.91,.55],[.6,.55],[1.05,.507],[1.45,.449],[1.78,.371],[2.19,.249],[2.49,.13],[2.79,.009]],w=v?[...y.map(([T,R])=>[-R,T]),...y.reverse().map(([T,R])=>[R,T])]:p||r?S3():[...u.map(([T,R])=>[R,T]),...u.slice().reverse().map(([T,R])=>[-R,T])].reverse(),_=(T,R,U)=>w.map(([L,B])=>[L*R,T,B*U]);n.add(Ra([_(-.22,.62,.89),_(-.05,.94,.965),_(.066,.98,.98)]),10500391),n.add(Ra([_(.066,.98,.98),_(.115,.99,.99)]),wt),n.add(Ra([_(.115,.99,.99),_(.31,1,1),_(.347,1,1)]),m),n.add(Ra([_(.347,1,1),_(.362,1.007,1.001)]),d?s:wt),n.add(Ra([_(.362,1.007,1.001),_(.38,1,1)]),d?s:et);let S=new Ns(w.map(([T,R])=>new Ce(T,-R)));n.add(new Do(S),v?3426639:f?9915190:5662052,0,.38,0,1,1,1,-Ct);for(let T=0;T<w.length;T++){let[R,U]=w[T],[L,B]=w[(T+1)%w.length];for(let V of[.424,.46])o(dt,.004,[R,V,U],[L,V,B]);let N=Math.ceil(Math.hypot(R-L,U-B)/.22);for(let V=0;V<N;V++)a(et,R+(L-R)*V/N,.42,U+(B-U)*V/N,.011,.08,.011)}let A=p?-1.56:r?.865:.54;a(wt,0,.389,2.063,.214,.018,.256),a(9807269,0,.407,2.063,.198,.022,.236),a(5859431,0,.42,2.063,.161,.006,.202);for(let T of At){a(dt,T*.057,.421,1.957,.039,.013,.058),a(et,T*.058,.429,2.126,.037,.012,.009);for(let R=0;R<4;R++)a(Fn,T*.108,.384,1.79+R*.03,.045,.007,.014,0,T*.51);for(let R=0;R<8;R++)a(et,T*(.545+7e-4*R),.14+.024*R,-1.44,.006,.008,R%2?.031:.062);for(let R of[-1.24,-.78,-.32,.14,.6])a(wt,T*.55,.313,R,.009,.022,.079);a(Fn,T*.465,.382,-.32,.014,.004,3.18),a(wt,T*.154,.393,2.225,.09,.028,.153),o(wt,.012,[T*.18,.432,1.91],[T*.154,.411,2.225]);for(let R of[1.68,-2.18]){l(dt,T*(v&&R>0?.364:.388),.46,R,.009,.16,.009),c(et,T*(v&&R>0?.364:.388),.55,R,.018,.018,.018),a(wt,T*.306,.39,R,.104,.02,.158);for(let U of[-.044,.044])l(dt,T*.306,.421,R+U,.023,.062,.023)}}if(p||r)for(let T of At){let R=T*.216,U=1.552+T*.046;for(let L of At)o(2636106,.008,[R+L*.013,.381,U+L*.01],[R+L*.006,.431,U]),o(2374992,.007,[R+L*.017,.465,U],[R+L*.024,.437,U+.013]);l(T<0?ki:14858800,R,.449,U,.019,.045,.019),l(et,R,.444,U,.02,.007,.02),c(9855818,R,.483,U,.012,.014,.012),c(et,R,.492,U,.015,.009,.015),l(et,R,.489,U+.003,.017,.004,.017)}if(v)return $h(t,e,!0),new Ce(.74,.03);function P(T,R,U,L,B,N,V){p||r?n.add(new fs(L,B,N,2,V),T,0,R,U):a(T,0,R,U,L,B,N)}P(et,.66,A,.72,.56,.65,.032);for(let T=r?2:0;T<3;T++){let R=.49+T*.17;a(dt,0,R-.062,A,.78,.024,.71);for(let U of At){for(let L=-2;L<=2;L++)e.pane((L+T+U)%3?.51:0,U*.362,R,A+L*.11,.012,.052,.065);for(let L=-3;L<=3;L++)e.pane((L+T*2+U)%3?.39:0,L*.09,R,A+U*.326,.05,.05,.012)}}P(et,.951,A,.99,.08,.58,.017),e.pane(.88,0,1.043,A,.92,.11,.51),P(et,1.113,A,.985,.042,.576,.012);for(let T=-4;T<=4;T++)a(et,T*.112,1.045,A,.013,.13,.52);for(let T of At){if(a(et,T*.458,1.046,A,.02,.13,.018),c(T<0?3399579:16730413,T*.483,1.06,A+.23,.021,.022,.021),!r){c(ki,T*.451,.594,A-.12,.071,.066,.212),c(ki,T*.451,.636,A-.12,.057,.058,.154),e.pane(0,T*.502,.64,A-.1,.012,.023,.119);for(let R of[-.24,.014])o(et,.011,[T*.38,.534,A+R],[T*.458,.764,A+R]),o(wt,.004,[T*.458,.764,A+R],[T*.458,.621,A+R]),a(et,T*.515,.599,A+R,.008,.034,.02)}l(et,T*.26,1.21,A,.035,.16,.035),c(et,T*.26,1.305,A,.079,.079,.079),l(wt,T*.18,.431,1.91,.051,.102,.051),l(dt,T*.18,.49,1.91,.061,.021,.061)}l(et,0,1.386,A,.023,.524,.023),a(dt,0,1.49,A,.415,.023,.035),o(dt,.007,[-.2,1.49,A],[0,1.18,A]),o(dt,.007,[.2,1.49,A],[0,1.18,A]),c(ki,0,1.676,A,.03,.03,.03);for(let T of At){o(wt,.003,[0,1.612,A],[T*.36,1.134,A-.218]),o(dt,.006,[T*.395,1.134,A+.07],[T*.395,1.389,A+.07]),a(wt,T*.197,1.137,A+.216,.258,.008,.061),a(4872286,T*.196,1.144,A-.165,.193,.02,.147),a(dt,T*.196,1.161,A-.165,.18,.019,.132);for(let R=-2;R<=2;R++)a(wt,T*.196,1.172,A-.165+R*.022,.139,.005,.01);a(dt,T*.321,1.141,A+.112,.092,.016,.069)}a(et,0,1.374,A+.044,.289,.029,.047,0,.32);let M=p?-2.09:r?-.235:-.18;if(P(et,.595,M,.46,.43,.347,.031),P(s,.89,M,.32,.21,.25,.052),P(wt,1.02,M,.33,.06,.26,.023),p){for(let T of[-.158,-.088])o(dt,.006,[T,.404,M-.191],[T,.855,M-.191]);for(let T=0;T<9;T++)a(dt,-.123,.43+T*.046,M-.191,.078,.008,.012);a(6846848,.053,.496,M-.176,.108,.191,.009),a(12962244,.053,.495,M-.182,.093,.177,.007),a(wt,.079,.491,M-.188,.024,.008,.009),a(4609116,.091,.69,M-.177,.153,.089,.012);for(let T=-2;T<=2;T++)a(dt,.091,.69+T*.016,M-.188,.145,.008,.014);for(let T of At){for(let R of[-.188,.188])o(et,.01,[T*.359,.785,A+R],[T*.464,.921,A+R]);for(let R of[-.25,0,.25])o(dt,.004,[T*.46,1.13,A+R],[T*.46,1.195,A+R]);o(et,.005,[T*.46,1.195,A-.25],[T*.46,1.195,A+.25]),o(et,.005,[-.46,1.195,A+T*.25],[.46,1.195,A+T*.25]);for(let R of[-.22,0,.22])o(dt,.004,[R,1.13,A+T*.25],[R,1.195,A+T*.25])}}for(let T of At){l(5593952,T*.088,1.06,M,.057,.106,.057),l(1053975,T*.088,1.114,M,.047,.004,.047),a(wt,T*.232,.654,M,.008,.184,.239);for(let R=0;R<6;R++)a(dt,T*.24,.577+R*.03,M,.014,.012,.222,0,0,-T*.36);a(et,T*.161,.937,M,.008,.029,.25)}if(r)return $h(t,e,!1),new Ce(A,M);function E(T,R,U){if(l(Fn,T,.599,R,.073,.438,.073),l(wt,T,.806,R,.079,.044,.079),a(Fn,T,.888,R,.136,.142,.148),e.pane(0,T,.899,R+.067,.128,.072,.02),p){a(9136430,T,.965,R,.151,.014,.163);for(let B of At)e.pane(0,T+B*.068,.899,R+.015,.008,.068,.092),o(dt,.009,[T+B*.043,.849,R+.069],[T+B*.017,.981,R+U*.45]);l(11897397,T,.431,R,.093,.102,.093),l(dt,T,.5,R,.081,.019,.081)}let L=[T,1.044,R+U];o(Fn,.033,[T,.929,R],L),o(Fn,.019,[T,.911,R],[T,1.166,R]);for(let B of At)o(wt,.004,[T,1.166,R],[T+B*.021,1.044,R+U]);o(wt,.006,L,[T,.869,R+U]),a(Fn,T,.855,R+U,.039,.056,.041)}function I(T,R){a(3291969,T,.429,R,.31,.098,.26),l(wt,T,.572,R,.14,.276,.14,0,0,Ct);for(let U of At)l(Fn,T+U*.142,.572,R,.159,.019,.159,0,0,Ct),l(dt,T+U*.156,.572,R,.051,.017,.051,0,0,Ct);for(let U=-4;U<=4;U++)l(4541517,T+U*.029,.572,R,.145,.018,.145,0,0,Ct)}if(f){let T=new qn(.108,.015,6,20);for(let B of At){let N=B*.319;a(5651505,N,.4,.468,.258,.039,.26);for(let V=0;V<4;V++)n.add(T,14579493,N,.436+V*.029,.468,1,1,1,Ct);a(14588715,N,.485,1.102,.182,.206,.212),a(et,N,.594,1.102,.193,.013,.221);for(let V of At)l(wt,N+B*.098,.49,1.102+V*.046,.036,.031,.036,0,0,Ct),l(dt,N+B*.118,.49,1.102+V*.046,.024,.012,.024,0,0,Ct)}let R=new Ei(1,1,1,12),U=new qn(.031,.005,5,14),L=new qn(.06,.026,10,8,Ct);for(let B of At){I(B*.24,-.938);for(let N of[-.454,.168,.79,1.412]){l(6567469,B*.312,.41,N,.111,.06,.111),l(dt,B*.312,.446,N,.078,.022,.078),l(5070948,B*.312,.458,N,.063,.008,.063),l(10857124,B*.312,.466,N,.055,.01,.055);for(let V of At)a(dt,B*.312,.479,N+V*.036,.042,.016,.011);a(dt,B*.11,.427,N,.22,.09,.032),o(et,.015,[B*.2,.494,N],[B*.311,.475,N]),o(wt,.008,[B*.188,.51,N],[B*.188,.578,N]),n.add(U,ki,B*.188,.58,N,1,1,1,Ct);for(let V of[0,Ct])a(ki,B*.188,.58,N,.062,.007,.007,0,V);a(6181188,B*.11,.455,N-.091,.219,.025,.032);for(let V=0;V<3;V++){let ae=B*(.043+V*.072);n.add(R,4805722,ae,.49,N-.084,.033,.031,.033,Ct),n.add(R,dt,ae,.49,N-.083,.035,.012,.035,Ct)}}for(let N=0;N<3;N++){let V=B*(.043+N*.072),ae=N===2?13476172:N===1?9872294:et;o(ae,.026,[V,.49,-.656],[V,.49,1.606]);for(let re of At){let ie=re<0?-.716:1.666;n.add(L,ae,V,.43,ie-re*.06,1,1,1,0,-re*Ct),o(dt,.026,[V,.43,ie],[V,.38,ie])}}for(let N=0;N<=10;N++)a(et,B*.05,.61,-.751+N*.24,.009,.103,.01);for(let N of[.611,.661])o(dt,.005,[B*.05,N,-.751],[B*.05,N,1.649]);a(13351282,B*.05,.567,.453,.01,.012,2.438)}a(8951706,0,.548,.453,.106,.037,2.438),E(.368,-.236,.667)}else if(p){let T=g?[11093809,3367040,12747832,3700598,9979442,11776422,2574168]:[2455161,9849140,4611707,11372862,14077368,7953484],R=19;for(let B of String(i.id))R=R*31+B.charCodeAt(0)>>>0;let U=()=>(R=1664525*R+1013904223>>>0)/4294967296,L=g?2:1;g||(E(-.375,-.854,.87),E(.375,.497,.82));for(let B of At)for(let N=0;N<=6;N++){let V=B*(L*.178+.117),ae=-1.118+N*.447;a(6781314,V,.518,ae,.016,.25,.031),a(Fn,V,.643,ae,.026,.021,.037),a(wt,V,.398,ae,.043,.037,.065)}for(let B=0;B<6;B++){let N=-.895+B*.447;a(3555137,0,.399,N,g?.926:.611,.038,.437),a(7503997,0,.419,N,g?.897:.584,.009,.406);for(let V=-3;V<=3;V++)a(5267040,V*.072,.424,N,.009,.005,.396);for(let V of At){let ae=V*(L*.178+.093);for(let re of At)t.rod(9542042,.004,[ae,.426,N+re*.198],[ae,.765,N-re*.193]),t.box(12231012,ae,.6,N+re*.201,.011,.025,.025)}for(let V=-L;V<=L;V++){let ae=V*.178,re=g?2+Math.floor(U()*2):2;for(let ie=0;ie<re;ie++){let ee=T[Math.floor(U()*T.length)],ce=.51+ie*.178;if(t.box(ee,ae,ce,N,.171,.17,.428),Math.abs(V)===L){for(let Pe=-4;Pe<=4;Pe++)t.box(ee,ae+Math.sign(ae)*.087,ce,N+Pe*.043,.006,.151,.013);t.box(et,ae+Math.sign(ae)*.091,ce+.039,N-.121,.005,.027,.077)}if(B===5){for(let Pe of[-.061,-.019,.019,.061])t.box(dt,ae+Pe,ce,N+.215,.008,.146,.005);t.box(et,ae+.04,ce+.047,N+.215,.033,.021,.005);for(let Pe of At)t.box(3161152,ae+Pe*.039,ce-.028,N+.218,.05,.009,.005)}if(ie===re-1)for(let Pe of At)t.box(ee,ae+Pe*.079,ce+.087,N,.011,.006,.417)}}}}else if(d){a(et,0,.53,-1.13,.795,.3,1.4),a(dt,0,.69,-1.13,.861,.044,1.47),a(et,0,.782,-1.03,.659,.16,1.02),a(et,0,.47,1.24,.653,.18,.672);for(let T of At){for(let R=0;R<9;R++)e.pane((R+T)%4?.62:.09,T*.398,.56,-1.7+R*.144,.012,.087,.095);for(let R=0;R<6;R++)e.pane(R%3?.46:0,T*.331,.79,-1.418+R*.15,.012,.079,.1);c(ki,T*.19,.92,-1.03,.108,.073,.347);for(let R of[-1.21,-.85])a(et,T*.19,.955,R,.192,.044,.025)}a(et,0,.536,-2.077,.44,.31,.342),a(s,0,.704,-2.077,.475,.03,.369);for(let T of At){a(s,T*.396,.458,-1.13,.014,.063,1.387);for(let R=0;R<4;R++)l(et,T*.388,.754,-1.63+R*.284,.038,.21,.038,Ct)}}else{a(et,0,.469,1.231,.619,.177,.667),a(7695968,0,.391,-1.347,.84,.022,1.804);for(let T of At){a(Fn,T*.372,.405,-1.347,.013,.006,1.699);for(let R=0;R<9;R++)a(et,T*.333,.406,-.621-R*.18,.062,.007,.015)}if(h){E(-.279,-.767,-.976);for(let T of[.064,.261])for(let R=0;R<5;R++){let U=-.684-R*.31;a(3488311,T,.421,U,.186,.038,.278),a(R%2?10714708:7964801,T,.524,U,.179,.172,.266);for(let L of[-.079,.079])a(4606021,T,.526,U+L,.182,.177,.014)}I(-.19,-1.959)}else{I(0,-1.373);for(let T of At)o(Fn,.036,[T*.34,.406,-2.086],[T*.269,1.085,-2.308]),o(dt,.021,[T*.34,.406,-1.56],[T*.289,.864,-2.234]),a(3558749,T*.204,.534,-.787,.301,.26,.407),a(et,T*.204,.674,-.787,.312,.02,.417);a(Fn,0,1.085,-2.308,.609,.089,.083),l(wt,0,1.037,-2.308,.073,.086,.073,0,0,Ct),o(wt,.008,[0,.706,-1.373],[0,1.074,-2.308]),o(wt,.008,[0,1.037,-2.369],[0,.609,-2.369]),c(ki,0,.564,-2.369,.071,.091,.071)}}return new Ce(A,M)}function g0(){let n=new Ot({transparent:!0,depthWrite:!1,side:Nt,uniforms:{clock:{value:0}},vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec2 p;
      uniform float clock;
      float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711,.005837))));}
      float noise(vec2 q){
        vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float z=6.5-p.y, x=abs(p.x);
        float a=noise(vec2(p.x*9.,(z-clock)*4.));
        float b=noise(vec2(p.x*33.,(z-clock)*18.));
        float edge=.35*(1.-exp(-1.4*z))+.158*z;
        float crest=(edge-x+.17*(a-.5))/(.085+z*.021);
        float foam=exp(-crest*crest)*.8+smoothstep(4.5,5.3,z)*(1.-smoothstep(.16,.62+.065*z,x));
        float opacity=foam*(.16+a*.45+b*.51)*smoothstep(0.,1.3,z)*(1.-smoothstep(4.,13.,z));
        gl_FragColor=vec4(vec3(.72,.93,1.),opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});n.forceSinglePass=!0;let e=new ct(new Ti(6,13),n);return e.position.set(0,.025,-3.85),e.rotation.x=Ct,e.name="wake",e}function T3(n,e,t){let{box:i,ball:s,add:r,cylinder:a}=n;r(Ra([[-2,.008,.13],[-1.85,.076,.109],[-1,.209,.032],[-.58,.233,0],[1.21,.233,0],[1.44,.222,0],[1.61,.187,-.019],[1.78,.12,-.055],[1.86,.05,-.067],[1.88,.001,-.068]].map(([c,f,d])=>Array.from({length:24},(h,p)=>{let g=p*Math.PI/12;return[f*Math.cos(g),d+f*Math.sin(g),c]}))),et);let l=(c,f,d,h,p,g,x,m)=>{let u=new Ns(f.map(([y,w])=>new Ce(y,w))),v=new ko(u,{depth:d,bevelEnabled:!0,bevelSegments:1,bevelSize:.009,bevelThickness:.008});r(v,c,h,p,g,1,1,1,x,m)};l(t,[[1.03,.124],[1.59,.773],[1.84,.79],[1.74,.12]],.043,-.021,0,0,0,Ct);for(let c of At){let f=(d,h,p,g)=>l(d,h.map(([x,m])=>[c*x,m]),g,0,p,0,Ct,0);f(12766674,[[.11,.615],[2.24,-.57],[2.24,-.76],[.84,-.428],[.12,-.45]],-.028,.052),f(dt,[[.115,.422],[.68,.13],[.75,-.349],[.15,-.407]],-.014,.012),f(et,[[.09,-1.137],[.856,-1.736],[.88,-1.89],[.08,-1.72]],.123,.031),i(t,c*2.257,.052,-.672,.029,.244,.185,-.36,0,-c*.245),s(c<0?4390333:16725531,c*2.286,.168,-.634,.029,.024,.028),i(et,c*.814,-.129,.149,.075,.19,.504),a(t,c*.814,-.245,.261,.145,.501,.145,Ct),a(dt,c*.814,-.245,.522,.149,.043,.149,Ct),a(wt,c*.814,-.245,.547,.123,.018,.123,Ct),s(dt,c*.814,-.245,.56,.043,.043,.058),a(wt,c*.814,-.245,-.054,.101,.14,.101,Ct);for(let d=0;d<12;d++){let h=d*Math.PI/6;i(5990510,c*.814+.079*Math.cos(h),-.245+.079*Math.sin(h),.558,.079,.009,.006,0,0,h+.24)}a(dt,c*.814,-.245,.035,.146,.016,.146,Ct);for(let d of[.59,1.04,1.53]){let h=-.45+.03*d-.267*Math.max(0,d-.84);s(8952223,c*d,-.082,h+.038,.026,.035,.151)}i(5465710,c*.489,-.005,-.28,.49,.004,.01,0,c*.061),i(5465710,c*.722,-.005,-.104,.01,.004,.361,0,-c*.116),i(et,c*.031,.48,-1.56,.005,.06,.347,-.255),i(et,c*.031,.405,-1.56,.005,.018,.347,-.255),e.ball(Ca,c*.093,.092,1.599,.102,.051,.092),i(t,c*.232,-.037,.169,.01,.044,2.046);for(let d=0;d<21;d++)e.box(Ca,c*.228,.048,-.82+d*.098,.014,.059,.041);for(let d of[-.941,1.282]){let h=d<0?.216:.23;i(6846849,c*h,.031,d,.012,.155,.089),i(et,c*(h+.007),.031,d,.006,.144,.077),e.box(Ca,c*(h+.011),.058,d,.005,.041,.031),i(ki,c*(h+.011),.005,d,.005,.008,.029)}}}function A3(n,e){let{box:t,cylinder:i,rod:s,ball:r}=n;n.add(new Ei(.516,.516,.89,8),Fn,0,0,0,.94,1,1,0,Math.PI/8);for(let o of[-.455,.455])i(dt,0,o,0,.504,.052,.504);for(let o of At){for(let l of At)t(dt,o*.309,0,l*.354,.043,.893,.045);t(et,0,0,.479*o,.37,.642,.047),s(dt,.048,[o*.359,0,0],[o*2.43,0,0]);for(let l=0;l<3;l++){let c=o*(.995+.618*l);t(dt,c,0,0,.602,.034,1.51);for(let f=-1;f<=1;f++)for(let d=0;d<8;d++)e.box((d+f+l)%2?1851749:2439520,c+f*.19,0,(d-3.5)*.183,.182,.042,.175)}i(et,o*.264,.533,0,.105,.127,.105),r(dt,o*.264,.62,0,.097,.085,.097)}i(Fn,0,.84,0,.021,.798,.021),r(et,0,1.24,0,.046,.046,.046);let a=new Lo([[.002,0],[.13,-.012],[.3,-.061],[.47,-.152],[.614,-.275],[.614,-.306],[.47,-.185],[.3,-.092],[.13,-.042],[.002,-.03]].map(([o,l])=>new Ce(o,l)),28);n.add(a,et,0,-.48,0);for(let o of At)s(dt,.012,[o*.446,-.667,0],[0,-.97,0]);i(Fn,0,-.982,0,.069,.153,.069)}function R3(n,e,t){let{box:i,cylinder:s}=n;i(wt,0,.336,0,1.23,.202,2.657),i(t,0,.84,.89,1.344,.802,.866),e.box(Ca,0,.987,.929,1.362,.321,.791),i(et,0,1.245,.887,1.403,.105,.914),i(dt,0,.433,1.346,1.454,.166,.128),i(wt,0,.651,1.331,.744,.249,.042);for(let r=0;r<4;r++)i(dt,0,.57+r*.055,1.358,.703,.019,.029);i(12105383,0,.9,-.511,1.39,.923,1.762);for(let r of At){i(et,r*.548,.631,1.351,.219,.129,.044),i(t,r*.627,1.008,1.322,.064,.408,.047),i(wt,r*.716,1.051,1.187,.129,.164,.077);for(let a=0;a<12;a++)i(dt,r*.703,.917,-1.316+a*.145,.018,.872,.022);for(let a of[-1.031,-.372,.871])s(wt,r*.656,.279,a,.277,.251,.277,0,0,Ct),s(dt,r*.783,.279,a,.166,.033,.166,0,0,Ct),s(wt,r*.807,.279,a,.08,.028,.08,0,0,Ct);i(ki,r*.56,.468,-1.401,.156,.104,.034)}}function Qh(n){let e=Jh(n);if(!Ar(n))return e;let t=new vt;return t.position.y=e.userData.deckHeight,e.add(t),i0(n,rl(t,"Afterdeck",{roughness:.86,metalness:.04})),e.scale.set(.65,n==="onyx"?.51:.554,n==="onyx"?.426:.478),e}function C3(n,e){let t=n.id.startsWith("R-SOUTH-"),i=new vt,s=Ar(e),r=!s&&t&&Number(n.id.split("-").at(-1))%2===0,a=s?Qh(e):Jh(r?"sable":t?"ember":"onyx",!1);if(i.add(g0(),a),!s){let o=new vt;o.position.y=a.userData.deckHeight,a.add(o),I3(o,t),a.scale.setScalar(.62)}return a.rotation.y=-Ct,i.traverse(o=>{o.userData.assetId=n.id}),i}function I3(n,e){let{box:t,rod:i,cylinder:s,ball:r,finish:a}=rl(n,e?"Cargo hoist":"Survey gantry"),o=15248425;t(4805721,-3.3,.014,0,1.19,.028,e?.64:.76);for(let l of At)t(et,-3.31,.034,l*(e?.312:.372),1.14,.008,.015);if(e){for(let c of[-.012,.188])for(let f=0;f<4;f++){let d=-3.742+f*.268;t(wt,d,.056,c,.248,.04,.178),t(f%2?11305818:9602153,d,.164,c,.243,.176,.171);for(let h of[-.071,.071])t(3750456,d+h,.165,c,.018,.184,.176)}s(o,-2.866,.326,-.194,.102,.586,.102),s(wt,-2.866,.612,-.194,.118,.07,.118),t(o,-2.866,.711,-.194,.205,.16,.191),t(Ca,-2.854,.735,-.194,.121,.064,.202);let l=[-3.793,.912,-.183];i(o,.044,[-2.922,.751,-.194],l),i(o,.026,[-2.873,.751,-.194],[-2.87,1.01,-.194]),i(wt,.009,[-2.87,1.01,-.194],l),i(wt,.009,l,[-3.793,.485,-.183]),t(o,-3.793,.457,-.183,.055,.065,.054)}else{s(wt,-3.035,.26,0,.191,.425,.191,Ct);for(let c=-6;c<=6;c++)s(7371384,-3.035,.26,c*.03,.198,.018,.198,Ct);for(let c of At)t(9016979,-3.035,.15,c*.247,.36,.236,.061),s(o,-3.035,.26,c*.222,.222,.034,.222,Ct),s(dt,-3.035,.26,c*.248,.06,.085,.06,Ct),i(o,.044,[-3.511,.033,c*.316],[-3.845,.992,c*.32]),i(dt,.024,[-3.05,.033,c*.324],[-3.776,.809,c*.321]);t(o,-3.845,.992,0,.096,.118,.717),i(wt,.013,[-3.071,.452,0],[-3.845,.972,0]),i(wt,.013,[-3.894,.989,0],[-3.894,.422,0]),r(ki,-3.894,.357,0,.083,.102,.083)}a()}function x0(n){let e=mn(n);if(e){let h=new vt,p=t0(e);return p.rotation.y=-Ct,p.scale.setScalar(2.22),p.castShadow=p.receiveShadow=!0,h.name="Red fighter",h.add(p),h.traverse(g=>{g.userData.assetId=n.id}),h}let t=n.kind==="ship"?pi(n):null,i=t==="rescue"||t==="research"?t:null;if(!i&&n.side==="red"&&n.kind==="ship"&&/^R-(SURF|SOUTH)-/.test(n.id))return C3(n,t);if(n.side==="blue"&&(n.kind==="aircraft"||n.kind==="drone"))return Ad(Ea(n),n.id);let s=new vt,r,a,o=rl(s,"paint"),l=rl(s,"glazing",{roughness:.18,metalness:.43}),c=i==="rescue"?16075538:i==="research"?617849:n.side==="red"?11483689:n.side==="blue"?2316419:1341556;switch(n.kind){case"satellite":A3(o,l);break;case"aircraft":T3(o,l,c);break;case"ground":R3(o,l,c);break;default:{i&&(s.name=i);let h=rl(s,i==="rescue"?"Rescue launches":i?"Research gantry":"containers");r=E3(o,l,h,n,c,i),s.add(g0());let p=h.finish();i?a=p:p&&(p.material.onBeforeCompile=w3),p&&!i&&n.status_timeline?.length&&(p.userData.timeline=n.status_timeline,ep(s,0))}}let f=o.finish(),d=l.finish();if(r){let h={value:0};s.add(M3(r.x,h,i==="rescue")),i==="rescue"&&(s.scale.set(.945,.95,.86),a.material.roughness=.34,a.material.metalness=.09,d.material.roughness=.095,d.material.metalness=.28),f.material.roughness=.68,f.material.onBeforeCompile=p=>{p.uniforms.deckCenters={value:r},p.uniforms.transferDeck={value:n.kind==="logistics"},p.uniforms.night=h,y3(p)},a&&(a.material.onBeforeCompile=f.material.onBeforeCompile),d.material.onBeforeCompile=p=>{p.uniforms.night=h,_3(p)}}else n.kind==="aircraft"&&(f.material.roughness=.43,f.material.onBeforeCompile=b3,d.material.onBeforeCompile=m0);return s.traverse(h=>{h.userData.assetId=n.id}),s}function ep(n,e,t=0){if(n.name==="blue-miniature"){let o=n.getObjectByName("spinning-art");o&&(o.rotation.z=e*22);return}let i=n.children[0];if(i?.name!=="wake")return;i.material.uniforms.clock.value=e*.78;let s=n.getObjectByName("lamp-glows");s&&(s.material.uniforms.night.value=t,s.visible=t>0);let r=n.children[1],a=r?.userData.timeline;if(a){let o=a.findLast(l=>l.t<=e);r.visible=o?.cargo_units!==0}}function P3(){let n=new Uint8Array(65536),e=91573;for(let i=0;i<n.length;++i)e=Math.imul(1664525,e)+1013904223>>>0,n[i]=e>>>24;let t=new Vi(n,256,256,Bs);return t.wrapS=t.wrapT=ls,t.magFilter=jt,t.minFilter=oi,t.generateMipmaps=!0,t.needsUpdate=!0,t}var v0=`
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
`,k3=v0+`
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
}`,y0=`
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
}`,L3=y0+`
varying vec3 point;
varying vec2 slope;
void main(){
  vec2 p=position.xz;
  vec3 w=oceanSwell(p);
  slope=w.yz;
  point=vec3(p.x,w.x,p.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
}`,D3=[new Ht(-3.4,-4,3.4,2.5),new Ht(-20,-21,20,-4),new Ht(-13.8,-4,-4.89,1.67),new Ht(6.18,-4,17.64,3.46)],N3=v0+`
uniform vec3 eye;
uniform float underway;
uniform vec2 sprayOffset, ridgeOffset, rippleOffset;
#ifdef PHOTO_SEA
  uniform float vessel, variation;
  uniform bool highBackdrop;
  uniform vec2 drift;
  uniform int pierCount;
  uniform vec4 quays[4];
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
  // The nearest point on each slab follows the corners without extending
  // a line of foam into open water. A second close wall darkens recesses.
  void wall(vec2 p, vec4 rect, inout vec2 nearest, inout float shade){
    vec2 delta=p-clamp(p,rect.xy,rect.zw);
    float d2=dot(delta,delta);
    if(d2<dot(nearest,nearest))nearest=delta;
    shade*=1.-.48*(1.-smoothstep(.0,.28,d2));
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
    if(pierCount>0 && abs(p.x)<22. && p.y<5.5 && p.y> -23.) {
      vec2 nearest=vec2(3.);
      float shade=1.;
      wall(p,quays[0],nearest,shade);
      wall(p,quays[1],nearest,shade);
      if(pierCount==4){
        wall(p,quays[2],nearest,shade);
        wall(p,quays[3],nearest,shade);
      }
      float gap=length(nearest);
      if(gap<1.65){
        // Project the reflected ray onto the coping. Let wavelets break
        // up the vertical bands of wet stone and rust below the apron.
        vec2 outward=nearest/max(.0001,gap);
        float toward=-dot(reflected.xz,outward);
        float run=max(.0,toward)*.26/max(.18,reflected.y);
        float broken=.48*rolling+.32*spray+.20*swell.y;
        float reach=.09+run*(.45+broken);
        float reflection=(1.-smoothstep(.0,reach,gap))*smoothstep(-.22,.4,toward);
        vec3 wet=mix(vec3(.025,.041,.046),vec3(.28,.23,.155),broken*broken);
        wet*=mix(.12,1.,day());
        water=mix(water,wet,(.42+.36*broken)*reflection);
        water*=shade*(.71+.29*smoothstep(.015,.17,gap));
        // Broken bands of wash on crests, with sparse bubbles in the troughs.
        float lip=.024+.096*height+.044*(broken-.5);
        float washLine=1.-smoothstep(.012,.072,abs(gap-lip));
        float scum=1.-smoothstep(.018,.205,gap);
        float cluster=smoothstep(.32,.69,.65*bubbles+.35*spray+.1*(height-.5));
        foam+=cluster*(.69*washLine+.31*scum);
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
}`;function Dd(n,{aerial:e=!1,shadow:t}={}){let i={noiseMap:{value:P3()},t:{value:0},weather:{value:1},underway:{value:1},sprayOffset:{value:new Ce},ridgeOffset:{value:new Ce},rippleOffset:{value:new Ce},climate:{value:0},sun:{value:new H},eye:{value:new H}};e&&Object.assign(i,{highBackdrop:{value:!1},drift:{value:new Ce},quays:{value:D3},pierCount:{value:0},vessel:{value:0},variation:{value:0}});let s=new Ti(2,2,192,192).rotateX(-Math.PI/2),r=s.attributes.position,a=d=>d*(10+350*d**8);for(let d=0;d<r.count;d++)r.setXYZ(d,a(r.getX(d)),0,a(r.getZ(d)));let o=new ct(s,new Ot({uniforms:i,defines:e?{PHOTO_SEA:1}:{},vertexShader:L3,fragmentShader:N3}));t&&(t.material.onBeforeCompile=d=>{d.uniforms.t=i.t,d.uniforms.weather=i.weather,d.vertexShader=y0+`
`+d.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.y+=oceanSwell(position.xz).x;`)});let l=new st;l.setAttribute("position",new He([-1,-1,0,3,-1,0,-1,3,0],3)),l.setIndex([0,1,2]);let c=new ct(l,new Ot({uniforms:i,depthWrite:!1,fragmentShader:k3,vertexShader:`varying vec3 direction;
      void main(){
        vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        vec2 slope=(position.xy+projectionMatrix[2].xy)/scale;
        direction=vec3(slope,-1.)*mat3(modelViewMatrix);
        gl_Position=vec4(position.xy,.999998,1.);
      }`}));c.name="Marine sky",c.frustumCulled=!1,c.renderOrder=1,c.visible=o.visible=!1,n.add(o,c);let f=new Mn;return function(h,p,g,x,m,u){if(c.visible=o.visible=!!h,!h)return;let v=h.model;o.position.copy(h.p),o.quaternion.copy(v.quaternion),o.scale.copy(v.scale),c.position.copy(p.position),c.quaternion.copy(v.quaternion),f.copy(v.quaternion).invert(),i.eye.value.copy(p.position).sub(h.p).applyQuaternion(f).divideScalar(v.scale.x),i.sun.value.copy(g).applyQuaternion(f),i.t.value=x/(e?3.8:92);let y=i.t.value;if(i.sprayOffset.value.set(-.51*.76*56*y%256,.86*.76*85*y%256),i.ridgeOffset.value.set(.018*13*y%256,.086*54*y%256),i.rippleOffset.value.set(.018*35*y%256,.086*105*y%256),i.weather.value=Number(m||0),i.climate.value=u==="clear"?1:u==="overcast"?2:0,i.underway.value=h.moving?1:0,e){let w=!h.shore&&(h.hull??h.moving);i.highBackdrop.value=!!h.highBackdrop,h.highBackdrop&&i.drift.value.set(x*.32%256,x*.56%256),i.pierCount.value=h.shore==="yard"?4:h.shore?2:0,i.vessel.value=w?1:0,i.variation.value=w&&Number.isFinite(h.variant)?zt.clamp(h.variant,0,1)-.5:0,w||(i.underway.value=0)}}}var Ia=[1,30,120,600,3600],gt=(n,e,t)=>Math.max(e,Math.min(t,n));function tt(n){let e=Math.floor(gt(Number(n)||0,0,86400));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function Pa(n){let e=Math.ceil(n),t=tt(e);return e>=3600?t:t.slice(3)}function w0(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function Pr(n,e){return n<e-.01}function b0(n,e,t=86400){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":Pr(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function Nd(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function _0(n=86400){let e=0,t=120,i=!1,s=null;return{get t(){return e},get rate(){return t},get playing(){return i},seek(r){return Number.isFinite(Number(r))&&(e=gt(Number(r),0,n)),s=null,e},setRate(r){Number.isFinite(r)&&r!==0&&(t=gt(r,-3600,3600)),s=null},play(){e>=n&&t>0||e<=0&&t<0||(i=!0,s=null)},pause(){i=!1,s=null},tick(r){if(!Number.isFinite(r))return e;if(s!=null&&i){let a=Math.max(0,(r-s)/1e3);e=gt(e+a*t,0,n),(e===n&&t>0||e===0&&t<0)&&(i=!1)}return s=r,e}}}function fn(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let g=t+i>>1;n[g].t<=e?t=g:i=g}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,l=g=>[Math.cos(g.lat*o)*Math.cos(g.lon*o),Math.cos(g.lat*o)*Math.sin(g.lon*o),Math.sin(g.lat*o)],c=l(s),f=l(r),d=Math.acos(gt(c.reduce((g,x,m)=>g+x*f[m],0),-1,1)),h=Math.sin(d),p=d<1e-7||Math.abs(h)<1e-7?c.map((g,x)=>g+(f[x]-g)*a):c.map((g,x)=>(g*Math.sin((1-a)*d)+f[x]*Math.sin(a*d))/h);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function Ws(n,e,{active:t=!1}={}){return(n||[]).filter(i=>i.t<=e&&(!t||i.end==null||e<i.end))}function F3(n,e){return(n||[]).filter(t=>(t.issued||0)<=e)}function kr(n,e){let t=[...n.assets||[],...n.satellites||[]];return F3(n.pirs,e).map(i=>{let s=(n.collections||[]).filter(p=>p.pir===i.id&&p.t<=e),r=s.filter(p=>p.completed_at<=e),a=s.some(p=>p.completed_at>e),o=i.evidence_requirements?.accepted_sensors||{EO:["EO"],SAR:["EO","SAR"],RF:["RF"]}[i.preferred_sensor]||["EO","SAR","RF"],l=i.evidence_requirements?.minimum_observations||1,c=i.evidence_requirements?.minimum_confidence??.6,f=r.filter(p=>o.includes(p.result.sensor??t.find(g=>g.id===p.asset)?.sensor)&&p.result.confidence>=c).length,d=f>=l?"answered":e>=i.deadline?"expired":a?"collecting":r.length?"partial":"active",h=i.priority;for(let p of n.events||[])if(!(p.t>e))for(let g of p.effects||[]){if(g.type!=="priority"||e<(g.start??p.t)||e>=(g.end??p.end??n.duration))continue;let x=g.target||{};if(!(x.asset||x.sensor||x.pir&&x.pir!==i.id)){if(x.region){let m=x.region,u=Math.PI/180,v=Math.sin((i.lat-m.lat)*u/2)**2+Math.cos(i.lat*u)*Math.cos(m.lat*u)*Math.sin((i.lon-m.lon)*u/2)**2;if(2*6371.0088*Math.asin(Math.sqrt(gt(v,0,1)))>m.radius_km)continue}h=g.operation==="set"?g.value:g.operation==="add"?h+g.value:h*g.value}}return{...i,status:d,priority:h,confidence:Math.max(0,...r.map(p=>p.result.confidence)),evidence_count:r.length,qualifying_evidence_count:f,answer_supported:f>=l}})}var ka={onyx:{name:"Onyx",label:"01   /   DESTROYER",size:1},ember:{name:"Ember",label:"02   /   FRIGATE",size:.85},sable:{name:"Sable",label:"03   /   WORKBOAT",size:.73}};function U3(n){let e=new Map;function t(c){let f=Qh(c);return e.set(f,f.scale.clone().divideScalar(f.scale.x)),n.add(f),f}let i=t("onyx"),s=t("ember"),r={onyx:i,ember:s},a={p:new H,model:new vt,moving:!0},o=(c,f,d,h,p,g)=>{c.scale.copy(e.get(c)).multiplyScalar(p),c.rotation.set(.018*Math.cos(g*1.5),h,.009*Math.sin(g*1.27),"YXZ"),c.position.set(f,.019*p*Math.sin(g*1.81),d)};function l(c){return a.p.set(c.position.x,0,c.position.z),a.model.rotation.y=c.rotation.y+Math.PI/2,a.model.scale.setScalar(1.56*c.scale.x),a}return{pass(c){return s.visible=i.visible=!0,r.sable&&(r.sable.visible=!1),o(i,-1.8+.21*c,-13.9+.062*c,-.33,1.04,c),o(s,8.52+.16*c,-21.2+.05*c,-.29,.79,c+2),l(i)},portrait(c,f){r[c]||(r[c]=t(c));let d=r[c];for(let h of Object.values(r))h.visible=h===d;return o(d,0,0,0,ka[c].size,f),l(d)}}}function O3(n,e){let t=new Set;n.traverse(i=>{if(i.geometry&&t.add(i.geometry),i.shadow&&t.add(i.shadow),i.material)for(let s of[i.material].flat())s.map&&t.add(s.map),s.uniforms?.noiseMap&&t.add(s.uniforms.noiseMap.value),t.add(s)});for(let i of t)i.dispose();e.dispose(),e.forceContextLoss()}function z3(n){let e=n.getObjectByName("Cabin lights"),{position:t,color:i}=e.geometry.attributes,s=[];for(let c=0;c<t.count;c++){let f=new H().fromBufferAttribute(t,c),d=s.find(h=>h.origin.distanceToSquared(f)<.023);d||(d={origin:f,center:new H,tint:new Ze().fromBufferAttribute(i,c),count:0},s.push(d)),d.count++,d.center.add(f)}let r=new st,a=[],o=[];for(let{center:c,count:f,tint:d}of s)c.divideScalar(f),c.z+=.02*Math.sign(c.z),a.push(...c.toArray()),o.push(...d.toArray());r.setAttribute("position",new He(a,3)),r.setAttribute("tint",new He(o,3));let l=new pr(r,new Ot({depthWrite:!1,transparent:!0,blending:Wi,uniforms:{strength:{value:0},height:{value:720}},vertexShader:`
      uniform float height;
      attribute vec3 tint;
      varying vec3 rgb;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_Position.z-=.00004*gl_Position.w;
        gl_PointSize=clamp(height*.184*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/max(.2,-p.z),4.,128.);
        rgb=sqrt(tint);
      }`,fragmentShader:`
      uniform float strength;
      varying vec3 rgb;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float r=dot(d,d);
        float halo=.35*exp(-19.*r)+.65*exp(-115.*r)+.9*exp(-670.*r);
        gl_FragColor=vec4(rgb,strength*halo);
      }`}));return l.renderOrder=2,n.add(l),l}var B3=[{name:"sunset",sun:[.04,.065,-1],color:16758135,key:4.2,bounce:1.1,fill:1.44,exposure:1.08,lamps:.28},{name:"day",sun:[.65,.91,.31],color:16774118,key:2.35,bounce:.7,fill:1.7,exposure:.93,lamps:0,climate:"clear"},{name:"night",sun:[-.42,-.27,-1],moon:[.7,.65,-1],color:10204671,key:1.1,bounce:.21,fill:.35,exposure:1,lamps:.97},{name:"overcast",sun:[-.24,.54,.72],color:14805503,key:.84,bounce:.68,fill:2.2,exposure:.92,lamps:.08,climate:"overcast"},{name:"sunrise",sun:[-.34,.135,1],color:16763806,key:3.25,bounce:.54,fill:1.53,sky:11982079,exposure:1,lamps:.16}];function H3(n){let e=B3[n],t=new H(...e.sun).normalize(),i=e.moon?new H(...e.moon).normalize():t;return{...e,sun:t,keyDirection:i}}function M0(n,e){let t=document.createElement("section"),i=document.activeElement;t.className="wf-harbor",t.tabIndex=-1,t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Fleet gallery"),t.innerHTML=`
    <canvas aria-label="Drag to rotate the scene. Scroll or use plus and minus to zoom." tabindex="0"></canvas>
    <header><div>OPFOR &nbsp; / &nbsp; FLEET GALLERY</div><button data-still aria-label="Save gallery still" title="Download the current frame without controls">Save still \u2193</button><button data-close>Back to watch &nbsp; \xD7</button></header>
    <div class="harbor-card"><small></small><h2></h2></div>
    <footer>
      <div role="group" aria-label="Ships"><button data-ship="onyx">Onyx</button><button data-ship="ember">Ember</button><button data-ship="sable">Sable</button></div>
      <div role="group" aria-label="Lighting"><button data-light="4">Sunrise</button><button data-light="1">Day</button><button data-light="0">Sunset</button><button data-light="3">Overcast</button><button data-light="2">Night</button></div>
      <div role="group" aria-label="Camera"><button data-zoom="-1" aria-label="Zoom out">\u2212</button><button data-orbit>Orbit</button><button data-zoom="1" aria-label="Zoom in">+</button></div>
      <p role="status">Drag or use arrow keys to look around. Scroll to zoom.</p>
    </footer>`;let s=N=>t.querySelector(N),r=s("canvas"),a=new Yi({canvas:r,antialias:!0});a.toneMapping=Ii;let o=new ai,l=new Xt(39,1,.015,160),c=Dd(o),f=U3(o),d=new Map,h=new zo(16757622,0,2.42,1.55);o.add(h);let p=new Rn,g=new Ri(12901375,9141364,1.45),x=new Rn(13164543,1.3);x.position.set(-1,1,2),o.add(x,p,g),a.shadowMap.enabled=!0,a.shadowMap.type=va,p.castShadow=!0,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.4,far:25}),p.shadow.camera.updateProjectionMatrix(),p.shadow.normalBias=.009,p.shadow.bias=-18e-5;let m=window.matchMedia("(prefers-reduced-motion: reduce)").matches,u=!m,v=.31,y=.18,w=1,_="onyx",S,A=0,P;function M(N){P=H3(N),p.position.copy(P.keyDirection).multiplyScalar(14),p.color.set(P.color),p.intensity=P.key,x.intensity=P.bounce,g.color.set(P.sky??12901375),g.intensity=P.fill,a.toneMappingExposure=P.exposure;for(let V of t.querySelectorAll("[data-light]"))V.setAttribute("aria-pressed",Number(V.dataset.light)===N)}function E(N){_=N,s("h2").textContent=ka[N].name,s("small").textContent=ka[N].label;for(let V of t.querySelectorAll("[data-ship]"))V.setAttribute("aria-pressed",V.dataset.ship===N)}function I(N){u=N,s("[data-orbit]").setAttribute("aria-pressed",u)}function T(N){w=gt(w*Math.exp(N),.66,4)}for(let N of t.querySelectorAll("[data-light]"))N.onclick=()=>M(Number(N.dataset.light));for(let N of t.querySelectorAll("[data-ship]"))N.onclick=()=>E(N.dataset.ship);for(let N of t.querySelectorAll("[data-zoom]"))N.onclick=()=>T(.18*Number(N.dataset.zoom));s("[data-orbit]").onclick=()=>I(!u),s("[data-close]").onclick=e;let R=s("[data-still]");R.onclick=()=>{if(R.disabled)return;R.disabled=!0;let N=P.name,V=ka[_].name,ae=new Date().toISOString().replace(/[^0-9]/g,"");B(),r.toBlob(re=>{if(!t.isConnected)return;if(R.disabled=!1,!re){s("p").textContent="Could not save this still.";return}let ie=document.createElement("a");ie.download="Coral-Horizon-"+V+"-"+N+"-"+ae+".png";let ee=URL.createObjectURL(re);ie.href=ee,ie.click(),setTimeout(()=>URL.revokeObjectURL(ee),3e4),s("p").textContent=V+" \xB7 "+N+" \xB7 PNG download started"},"image/png")};function U(N,V){I(!1),v-=N,y=gt(y+V,.02,1.39)}let L=null;r.onpointerdown=N=>{L={x:N.clientX,y:N.clientY,id:N.pointerId},r.setPointerCapture(N.pointerId)},r.onpointermove=N=>{L?.id===N.pointerId&&(U((N.clientX-L.x)*.008,(N.clientY-L.y)*.006),L.x=N.clientX,L.y=N.clientY)},r.onlostpointercapture=()=>{L=null},r.onwheel=N=>{N.preventDefault(),T(gt(-N.deltaY*.002,-.25,.25))},t.onkeydown=N=>{if(N.key==="Escape"){N.preventDefault(),e();return}if(N.key==="Tab"){let ae=[r,...t.querySelectorAll("button")];N.shiftKey&&document.activeElement===r?(N.preventDefault(),ae.at(-1).focus()):!N.shiftKey&&document.activeElement===ae.at(-1)&&(N.preventDefault(),r.focus());return}let V={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]};if(Object.hasOwn(V,N.key))U(...V[N.key]);else if(N.key==="+"||N.key==="=")T(.12);else if(N.key==="-")T(-.12);else return;N.preventDefault()};function B(){let N=t.clientWidth||1280,V=t.clientHeight||720,ae=Math.min(devicePixelRatio||1,Math.sqrt(245e4/(N*V))),re=Math.round(N*ae),ie=Math.round(V*ae);(r.width!==re||r.height!==ie)&&a.setSize(re,ie,!1);let ee=ka[_].size,ce=f.portrait(_,A),Pe=o.getObjectByName(ka[_].name);l.aspect=re/ie;let Ue=ee*Math.max(7.55,14.8/l.aspect),de=Ue*Math.cos(y);l.zoom=w;let be=(_==="sable"?1.03:.73)*Pe.scale.y;l.position.set(de*Math.sin(v),be+Ue*Math.sin(y),de*Math.cos(v)),l.lookAt(0,be,0),l.updateProjectionMatrix(),l.updateMatrixWorld(),c(ce,l,P.sun,12340+A*84,!0,P.climate),d.has(_)||d.set(_,z3(Pe));let $=d.get(_),q=P.lamps;$.visible=q>0,$.material.uniforms.strength.value=q,$.material.uniforms.height.value=ie,h.position.set(_==="sable"?-3.5:-1.8,_==="sable"?1.76:1.19,.4).multiply(Pe.scale),h.intensity=q*ee*ee*.49,h.distance=2.45*ee,a.render(o,l)}return E(_),M(0),I(u),n.append(t),r.focus({preventScroll:!0}),{update(N){let V=S==null||document.hidden?0:gt((N-S)/1e3,0,.12);S=N,u&&(v+=V*.096),(u||!m)&&(A+=V),B()},dispose(){O3(o,a),t.remove(),i?.focus?.({preventScroll:!0})}}}var V3=0,G3=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),La=()=>globalThis.crypto?.randomUUID?.()??G3+"-"+ ++V3;var S0=200,tp=new Map,E0=({id:n,seed:e,epoch:t})=>"watchfloor.assessments.v1."+JSON.stringify([n,e,t]);function T0(n){if(!n||!Number.isFinite(n.t)||n.t<0||typeof n.correct!="boolean")return null;let{alias:e,source:t,t:i,correct:s,answer:r,expected:a,cue:o,mode:l,quality:c}=n;if(![e,t,r,a,o].every(d=>typeof d=="string"))return null;let f={alias:e,source:t,t:i,correct:s,answer:r,expected:a,cue:o};return n.photoRules===2&&(f.photoRules=2),typeof n.pirId=="string"&&n.pirId&&(f.pirId=n.pirId),typeof l=="string"&&(f.mode=l),Number.isFinite(c)&&c>=0&&c<=1&&(f.quality=c),f}function A0(n){if(tp.has(n))return tp.get(n);let e;try{e=JSON.parse(globalThis.localStorage.getItem(n))}catch{}let t=new Map;if(Array.isArray(e))for(let s of e){let r=T0(s);r&&t.set(JSON.stringify(r),r)}let i=[...t.values()].sort((s,r)=>r.t-s.t).slice(0,S0);return tp.set(n,i),i}function R0(n,e){let t=T0(e);if(!t)return;n.pirs?.some(o=>o.originalPhotoAssets)&&(t.photoRules=2);let i=E0(n),s=A0(i),r=Object.keys(t);if(s.some(o=>r.length===Object.keys(o).length&&r.every(l=>o[l]===t[l])))return;let a=s.findIndex(o=>o.t<=t.t);if(s.splice(a<0?s.length:a,0,t),s.length>S0){let o=s.findLastIndex(l=>!l.correct||l.answer!==l.expected);o===-1?s.pop():s.splice(o,1)}try{globalThis.localStorage.setItem(i,JSON.stringify(s))}catch{}}function Fd(n,e){return A0(E0(n)).filter(t=>t.t<=e).map(t=>({...t}))}var W3=/\b(?:onyx|ember|kestrel|morrow|sirocco|stratus|paint(?:ed|s|work|ing)?|emblems?|insignias?|diamonds?|ring and cross|chevrons?|badges?)\b/i;function Da(n){return[n.answer,n.expected,n.cue].some(e=>W3.test(e))?{...n,earlierArtwork:!0,answer:"",expected:"Earlier artwork",cue:""}:{...n}}function Lr(n,e){let t=sr(n);return Fd(n,e).filter(i=>t.has(i.source)).map(i=>({...i,source:ut(t.get(i.source))}))}var P0=new Map([["Onyx destroyer","Archived ship"],["Ember frigate","Archived ship"],["Kestrel fighter","Archived jet"],["Morrow fighter","Archived jet"]]),q3=new Set(["Survey vessel","Support vessel","Floating transfer vessel","Container ship","Twin-engine jet","Rescue vessel","Research vessel","Ship with enclosed deck","Ship carrying boats","Jet aircraft",...P0.keys()]),np=new Set(["Shipyard","Solar farm","Coastal wind farm"]),C0=85,k0=n=>n.replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function I0(n){let e=new Map;for(let t of n){let i=P0.get(t)||t;e.set(i,(e.get(i)||0)+1)}return[...e].map(([t,i])=>`<span>${k0(t)}${i>1?" ("+i+" types)":""}</span>`).join("")}var X3=`<style>
.wf-album{margin:12px 0;color:#d4dfe6;border-block:1px solid #43535e;font:12px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wf-album summary{cursor:pointer;padding:11px 0;color:#eef3f6;font-weight:550}
.wf-album summary:focus-visible{outline:2px solid #b3cbd8;outline-offset:2px}
.wf-album summary:hover{text-decoration:underline}
.wf-album .points{float:right;margin-left:8px;color:#c0ced7}
.wf-album ol{margin:0;padding:0;list-style:none}
.wf-album li{border-top:1px solid #2c3e49;padding:9px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}
.wf-album li>span{font-weight:550}
.wf-album li div,.wf-album .guide{grid-column:1/-1;color:#afc0ca}
.wf-album li div>span{display:block}
.wf-album .guide{border-top:1px solid #2c3e49;padding:9px 0;font-size:11px}
</style>`;function ip(n,e){let t=!!n.coastStops?.length,i=new Set,s=new Set,r=new Map,a=null;for(let u of Lr(n,e)){let{alias:v,answer:y,correct:w,expected:_,mode:S,quality:A}=u;if(!w||y!==_||!v.trim())continue;let P=y==="Boat repair yard"?"Shipyard":y;if(t&&np.has(P))s.add(P);else if(q3.has(y))i.add(y),r.has(v)||r.set(v,new Set),(S==="EO"||S==="SAR")&&r.get(v).add(S);else continue;A!=null&&(a=Math.max(a??0,Math.round(A*100)))}let o=0,l="";for(let[u,v]of r)v.size<=o||(o=v.size,l=k0(u)+" \xB7 "+(o===2?"EO + SAR":v.has("EO")?"EO recorded, SAR pending":"SAR recorded, EO pending"));let c=i.size>=5,f=o===2,d=a>=C0,h=s.size===np.size,p=Number(c)+Number(f)+Number(d)+Number(h),g=10*(i.size+s.size)+5*r.size+(f?10:0)+(d?10:0),x=t?"Each distinct type or shore site counts for 10 points.":"Each distinct type counts for 10 points.",m=(u,v,y)=>`<li>
    <span>${u}</span><span>${v}</span><div>${y}</div></li>`;return`<details class="wf-album">
    <summary><span class="points">${g} pts</span>Photo album \xB7 ${p}/${t?4:3} goals</summary>
    ${X3}
    <ol>
      ${m("Vessel and aircraft types",Math.min(5,i.size)+"/5",I0(i)||"No confirmed matches.")}
      ${t?m("Shore sites",s.size+"/"+np.size,I0(s)||"No confirmed sites."):""}
      ${m("One contact, two filters",o+"/2",l||"Match the same contact in EO and SAR.")}
      ${m("Best photo quality",a==null?"\u2014":a+"%","Only confirmed matches count toward the "+C0+"% threshold.")}
    </ol>
    <div class="guide">${x} Each vessel or aircraft contact adds 5. The filter and quality goals add 10 each.</div>
  </details>`}var L0=new Map,$3=[{name:"Flyby",art:"loss",setting:"offshore",cost:3},{name:"Washout",art:"glare",setting:"glare",cost:2},{name:"Signal breakup",art:"breakup",setting:"breakup",cost:1},{name:"Camera retired",art:"loss",setting:"coast",cost:6}],Y3=["open","assign","photo","match","watch"],sp=6;function j3(n,e){let t=sp*540,i=t,s=0;for(let r of n){if(r.start>e)break;i=Math.min(t,i+r.start-s)-r.cost*540,s=r.start}return Math.min(t,i+e-s)/540}function Z3(n,e){let t=n|0;for(let i of e)t=Math.imul(t^i.charCodeAt(0),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function J3(n){return[...n.assets,...n.satellites||[]].filter(zn)}function D0(n,e){let{asset:t,kind:i,at:s}=e,r=n.sources.get(t);if(!r||!Y3.includes(i)||!(Number.isFinite(s)&&s>=0&&s<n.duration))return;let{history:a,moves:o}=n,l=a.at(-1);if(l&&(l.at>s||l.at===s&&l.kind===i&&l.asset===t)||a.some(E=>E.asset===t&&E.kind===i&&s-E.at<12)||(a.push(e),o.some(E=>E.end+15>s&&(E.asset===t||E.t+5>s))))return;let c=j3(o,s),f=r.kind!=="satellite",d=a.filter(E=>s-E.at<2400),h=d.filter(E=>E.asset===t),p=h.filter(E=>E.kind==="match").length,g=h.filter(E=>E.kind==="photo").length,x=new Set(d.map(E=>E.asset)).size,m=o.at(-1),u=a.length+"/"+s+"/"+i+"/"+t,v=E=>Z3(n.seed,u+"/"+E),y={assign:.9,open:.32,watch:.86,photo:1.05,match:1.28}[i]+Math.min(.9,h.length*.12)+Math.min(.6,p*.3),w=1.29+.25*v("hold")+Math.max(0,3-c)*.13,_;for(let E of $3){if(E.cost>c)continue;let I=E.art==="loss";if(I&&!f)continue;let T=E.cost===sp;if(T&&(p<3||o.some(B=>B.end===n.duration)||n.sources.size<2))continue;let R=T?1.25:I?i==="assign"?.68:.16+.15*g:E.art==="glare"?f?.05:.39:Math.min(.46,.09*x),U=E.art===m?.art?.53:0,L=y+R+.73*v(E.name)-U-.08*E.cost;L>w&&(w=L,_=E)}if(!_)return;let S=Math.round(34+v("delay")*78),A=s+S;if(A>=n.duration)return;let P=_.cost===sp?n.duration:Math.round(41+_.cost*14+v("end")*67),M={..._,asset:t,start:s,t:A,end:Math.min(n.duration,A+P)};return o.push(M),M}function N0(n){if(!n.meta?.fictional)return n;let e="watchfloor.red.v1."+JSON.stringify([n.id,n.epoch,n.seed]),t=L0.get(e);if(!t){t={seed:n.seed,duration:n.duration||86400,key:e,sources:new Map(J3(n).map(s=>[s.id,s])),moves:[],history:[]};let i;try{i=JSON.parse(globalThis.localStorage?.getItem(e))}catch{}if(Array.isArray(i))for(let s of i)s&&D0(t,s);L0.set(e,t)}return{...n,redGame:t,redMoves:t.moves}}function F0(n,e,t,i){let s=n.redGame;if(!s)return;let r=s.history.length,a=D0(s,{asset:e,kind:t,at:i});if(r!==s.history.length)try{globalThis.localStorage?.setItem(s.key,JSON.stringify(s.history))}catch{}return a}var K3=new Set(["PIR-01","PIR-06","PIR-14"]),Q3=["ship","transport","logistics"],e_={"PIR-01":{title:"The northern group",accepts:n=>n.id.startsWith("R-SURF-")&&Ar(pi(n)),question:"Photograph a Red ship leaving with the northern group. Include the full hull and its wake.",quality:.35},"PIR-02":{question:"Photograph a ship carrying or transferring material. What equipment is on deck?"},"PIR-03":{question:"A ferry report mentions a second vessel to the east. Photograph the service vessel with its deck equipment in view."},"PIR-04":{question:"Take a clear color photograph of a ship through a break in the central cloud cover.",subjects:["ship"],filters:["EO"],quality:.7},"PIR-05":{title:"Red fighter patrols",question:"Photograph the air traffic on both shifts. Record a color frame before 06:00 UTC and another between 06:00 and 10:00 UTC.",accepts:mn,filters:["EO"],quality:.5,split:6},"PIR-06":{title:"The southern anchorage",accepts:n=>n.id.startsWith("R-SOUTH-")&&Ar(pi(n)),question:"Photograph a Red ship at the southern anchorage. Leave enough space around the hull to show the surrounding water."},"PIR-07":{question:"Photograph the cargo traffic at the central station. What kind of handling equipment can you see?",subjects:["transport","logistics"],quality:.4},"PIR-08":{title:"Relief at sea",question:"A relief crew has arrived. Photograph a ship at the scene with the working deck in view.",subjects:["ship"],filters:["EO","SAR"],quality:.5},"PIR-09":{question:"Photograph a ship in the northern group. If you have an earlier frame, compare the light on the water.",quality:.35},"PIR-10":{question:"The southern relief crew is working after dark. Photograph a ship with its deck in view.",subjects:["ship","logistics"],filters:["EO","SAR"],quality:.35},"PIR-11":{question:"Take a night photograph of a vessel. Keep its full outline visible against the water.",subjects:Q3,filters:["EO","SAR"],quality:.31},"PIR-12":{question:"Photograph a freight vessel at night. Frame the cargo area and the deck together.",subjects:["transport","logistics"],filters:["EO","SAR"],quality:.34},"PIR-13":{question:"A storm has passed the southern anchorage. Record the conditions around a vessel in a new photograph.",subjects:["ship","logistics"],quality:.39},"PIR-14":{accepts:n=>mn(n)||Ar(pi(n)),question:"Close the watch with a photograph of a Red ship or fighter. Include the whole subject and enough background to show the conditions."}};function U0(n){if(!n.meta?.fictional||!n.pirs?.length||!n.assets?.some(s=>s.id==="R-SURF-01"))return n;let e=n.pirs.map(s=>{let r=e_[s.id];if(!r)return s;let a=s.evidence_requirements||{},o=r.filters||a.accepted_sensors||["EO"],l=r.accepts||r.subjects&&(h=>r.subjects.includes(h.kind)),c=l?n.assets.filter(h=>h.side==="red"&&l(h)).map(h=>h.id):s.assets,f=r.split*3600,d=f>s.issued&&f<s.deadline;return{...s,assets:c,question:r.question,title:r.title||s.title,...K3.has(s.id)?{originalPhotoAssets:s.originalPhotoAssets??s.assets??[]}:{},preferred_sensor:o.includes(s.preferred_sensor)?s.preferred_sensor:o[0],evidence_requirements:{...a,accepted_sensors:[...o],minimum_confidence:r.quality??a.minimum_confidence??.6,...d?{windows:[[s.issued,f],[f,s.deadline]],minimum_observations:2}:{}}}}),t=new Map(e.map(s=>[s.id,s])),i=(n.events||[]).map(s=>{let r=s.kind==="pir_issued"&&t.get(s.pir);return r?{...s,title:"New requirement \xB7 "+r.title,detail:r.question}:s});return{...n,pirs:e,events:i}}var t_=[{name:"H\u1ED9i An",lat:15.9,lon:108.3,theme:"yard",title:"H\u1ED9i An waterfront",issued:0,deadline:9,question:"Red\u2019s fictional coastal relief unit has a new compound near H\u1ED9i An. What work takes place on the waterfront? Include the equipment that supports your answer."},{name:"V\u0169ng T\xE0u",lat:10.35,lon:107.1,theme:"solar",title:"V\u0169ng T\xE0u shoreline",issued:.5,deadline:13,question:"A new Red support station has opened near V\u0169ng T\xE0u. Photograph the repeating structures and determine what this fictional site produces."},{name:"San Fernando",lat:16.6,lon:120.3,theme:"wind",title:"San Fernando skyline",issued:1,deadline:16,question:"What stands above the shoreline at Red\u2019s fictional La Union relief station? Include the full group in your photograph and check your interpretation."}];function O0(n){if(!n.meta?.fictional||n.coastStops)return n;n=U0(n);let e=[...n.assets],t=[...n.pirs||[]],i=[...n.events||[]],s=[];function r(o){t.push(o),i.push({id:"ISSUE-"+o.id,t:o.issued,side:"white",kind:"pir_issued",pir:o.id,title:"New requirement \xB7 "+o.title,detail:o.question,severity:"info",effects:[]})}for(let[o,l]of t_.entries()){let{name:c,lat:f,lon:d,theme:h,title:p,issued:g,deadline:x,question:m}=l,u="COAST-"+(o+1),v="town-"+(o+1);s.push({id:v,name:c,lat:f,lon:d,subject:u}),e.push({id:u,side:"red",name:c,kind:"shore",theme:h,fictional:!0,route:[{lat:f,lon:d,t:0,alt:0},{lat:f,lon:d,t:n.duration,alt:0}]}),r({id:"PIR-"+(15+o),issued:g*3600,deadline:x*3600,priority:2,lat:f,lon:d,assets:[u],stopId:v,category:"shore",fictional:!0,title:p,question:m,preferred_sensor:"EO",evidence_requirements:{accepted_sensors:["EO","SAR"],minimum_confidence:.45,minimum_observations:1}})}let a=s[0];return r({id:"PIR-18",issued:3*3600,deadline:n.duration,priority:3,lat:a.lat,lon:a.lon,assets:[a.subject],stopId:a.id,category:"shore",fictional:!0,preferred_sensor:"EO",title:"H\u1ED9i An after dark",question:"Compare two color photos of the waterfront. Record one between 03:00 and 09:00 UTC, then another from 12:00 UTC onward. What use can you still confirm after dark?",evidence_requirements:{accepted_sensors:["EO"],minimum_confidence:.28,minimum_observations:2,windows:[[3*3600,9*3600],[12*3600,n.duration]]}}),i.sort((o,l)=>o.t-l.t),{...n,coastStops:s,assets:e,pirs:t,events:i}}var z0=new WeakMap;function Li(n){if(!n.meta?.fictional||!n.redMoves?.length)return[];let e=z0.get(n);if(e?.length===n.redMoves.length)return e.events;let t=new Map([...n.assets,...n.satellites||[]].map(s=>[s.id,ut(s)||s.id])),i=[];for(let{asset:s,start:r,t:a,end:o,art:l,setting:c}of n.redMoves){let f=t.get(s);if(!f||o<=a)continue;let d="OPFOR-"+s+"-"+a,h=o>=n.duration,p=l==="glare"?"Image washed out":l==="breakup"?"Signal interrupted":"Flyby \xB7 Feed lost",g=h?"This camera is offline for the rest of the watch. Earlier photos are safe.":"This camera is temporarily unavailable. Wait for the feed to return or switch cameras.";i.push({id:d,side:"white",kind:"camera_pause",asset:s,start:r,t:a,end:o,art:l,setting:c,untilClose:h,title:f+" \xB7 "+p,detail:g,severity:"warning"}),h||i.push({id:d+"-back",side:"white",kind:"camera_restored",asset:s,t:o,title:f+" \xB7 Feed restored",detail:"The camera is back online.",severity:"info"})}return i.sort((s,r)=>s.t-r.t),z0.set(n,{length:n.redMoves.length,events:i}),i}var rp=new WeakMap;function B0(n){let e=n.redMoves?.length||0;if(rp.get(n)?.count===e)return rp.get(n).pauses;let t=Li(n).filter(i=>i.kind==="camera_pause");if(n.meta?.fictional){for(let i of n.events||[])if(i.kind==="white_inject")for(let s of i.effects||[]){let r=s.target?.asset;if(!r||s.type!=="availability"||s.operation!=="set"||s.value!==!1)continue;let a=s.start??i.t,o=s.end??i.end;a<o&&t.push({id:i.id,asset:r,t:a,end:o,art:"loss",title:i.title,detail:i.detail})}}return t.sort((i,s)=>i.t-s.t),rp.set(n,{pauses:t,count:e}),t}function ap(n,e){return e>=n.t&&(e<n.end||n.untilClose&&e===n.end)}function Di(n,e,t){return B0(n).find(i=>i.asset===e&&ap(i,t))}function al(n,e){return[...e,...Li(n)].sort((t,i)=>t.t-i.t)}function Ud(n,e){let t=new Set;for(let i of B0(n)){if(i.t>e)break;ap(i,e)&&t.add(i.asset)}return t}function H0(n,e){let t=[],i=[];for(let s of Li(n))s.kind!=="camera_pause"||s.t>e||(ap(s,e)?t:i).push(s);return{open:t.reverse(),recent:i.slice(-4).reverse()}}var n_=120;function mi(n,e,t){if(!Number.isFinite(t))return null;let i=Li(n).find(s=>s.kind==="camera_pause"&&(!e||s.asset===e)&&(s.setting==="coast"||s.setting==="offshore")&&t>=Math.max(s.start??0,s.t-n_)&&t<s.t);return i?{event:i,secondsLeft:i.t-t}:null}function V0(n,e,t){let i=e&&mi(n,e,t);return i&&i.secondsLeft<=1&&i.secondsLeft>.1?(1-i.secondsLeft)/.9:null}function i_(){let n=[[.53,.057],[.29,.085],[-.155,.43],[-.232,.43],[-.19,.126],[-.5,.198]],e=[[.64,0],...n,[-.383,0],...n.slice().reverse().map(([r,a])=>[r,-a])],t=new st().setFromPoints(e.map(([r,a])=>new H(r,0,a))),i=e.map(([r,a])=>new Ce(r,a));t.setIndex(ii.triangulateShape(i,[]).flat());let s=new vt;for(let r of[16740437,16749170])s.add(new ct(t,new An({color:r,side:Nt,toneMapped:!1})));return s}function G0(n){let e,t=new H,i=new H,s=new H,r=new yt,a=new H,o=new H,l=new H,c=new H;return(f,d,h)=>{if(!f||!d||h<3.5)return e&&(e.visible=!1),null;e||(e=i_(),e.name="Approach on the globe",n.add(e)),e.visible=!0;let p=d.secondsLeft,g=.68,x=2.25*Math.sqrt(p)+.049*p;t.copy(f).normalize(),i.set(t.z,0,-t.x).normalize(),s.crossVectors(i,t),a.set(0,0,0);for(let[m,u]of e.children.entries()){let v=(m-.5)*g;u.position.copy(f).addScaledVector(i,-x-1.55*v).addScaledVector(s,.39*x+2.15*v+.77*Math.sin(x*.22)).setLength(f.length()+.44*g),o.copy(u.position).normalize(),l.copy(i).projectOnPlane(o).normalize(),c.crossVectors(l,o),u.quaternion.setFromRotationMatrix(r.makeBasis(l,o,c)),u.rotateY(.38+.15*Math.cos(x*.22)),u.scale.setScalar(g),a.add(u.position)}return a.multiplyScalar(.5)}}function W0(n){let e=new Rn(16774627,2.8),t=new Ri(14807039,7112863,1.6),i=new Ze(16750942),s=new Ze(9285331);return n.add(e,t),(r,a)=>{t.position.copy(r.position).normalize(),e.position.copy(a).normalize();let o=e.position.dot(t.position),l=zt.smoothstep(o,-.095,.15),c=1-zt.smoothstep(o,.012,.32);e.color.setHex(16774627).lerp(i,.82*c),e.intensity=2.8*zt.smoothstep(o,-.015,.16),t.color.setHex(14807039).lerp(s,1-l),t.intensity=.15+1.45*l}}function Od(n){let e;return(t,i,s)=>{if(i==null||!Number.isFinite(i)||i<0||i>=1){e&&(e.visible=!1);return}e||(e=n0(),e.name="Silver and graphite",n.add(e)),e.visible=!0,t.getWorldPosition(e.position),t.getWorldQuaternion(e.quaternion),e.translateZ(-s);let r=Math.max(1,t.zoom),a=s*Math.tan(zt.degToRad(t.getEffectiveFOV()/2)),o=1-1/r;e.scale.setScalar(a*(1+.64*o));for(let[l,c]of e.children.entries()){let d=i-l*.112-.452,h=Math.exp(-19*d*d),p=d*(5.9+7*d*d+140*d**4);c.position.set(p*1.47,.29-.57*l+d*.83,.27-3.05*d*d-.1*l),c.scale.setScalar(.22*(1+.19*o)),c.rotation.set(.57+(.57-.31*l)*h,Math.atan(2.6*d),.13+.14*d,"ZYX")}}}var Hd=600,zd=new Map,s_=new Map([["PIR-01","Red vessels"],["PIR-02","Commercial"],["PIR-03","Service fleet"],["PIR-04","Ships in cloud"],["PIR-05","Red air patrol"],["PIR-06","Red vessels"],["PIR-07","Commercial"],["PIR-08","Relief ships"],["PIR-09","Red vessels"],["PIR-10","Service fleet"],["PIR-11","Night shipping"],["PIR-12","Commercial"],["PIR-13","Shipping"],["PIR-14","Red air or sea"]]);function X0(n,e){let t=n.coastStops?.find(s=>s.id===e.stopId),i=t?"Shore close-up":n.meta?.fictional&&s_.get(e.id);return{id:e.id,...i?{topic:i}:{},name:t?.name||e.title||e.id,title:e.title,lat:e.lat,lon:e.lon,priority:e.priority,deadline:e.deadline,...t?{subject:t.subject}:{}}}var $0=n=>Number.isFinite(n?.lat)&&Math.abs(n.lat)<=90&&Number.isFinite(n.lon)&&Math.abs(n.lon)<=180;function ol(n,e=0){return n.assets?.some(Ut)?kr(n,e).filter(t=>$0(t)&&!t.answer_supported&&e<t.deadline).sort((t,i)=>t.priority-i.priority||t.deadline-i.deadline).map(t=>X0(n,t)):[]}function Y0(n,e){if(!Number.isFinite(e?.t)||e.t<0||e.t>=(n.duration??86400))return!1;let t=n.pirs?.find(i=>i.id===e.pirId);return $0(t)&&e.t>=(t.issued??0)&&e.t<t.deadline&&n.assets.some(i=>Ut(i)&&i.id===e.assetId)}function j0({id:n,seed:e,epoch:t}){return"watchfloor.flights.v2."+JSON.stringify([n,e,t])}function op(n){let e=j0(n);if(!zd.has(e)){let t;try{t=JSON.parse(globalThis.localStorage?.getItem(e))}catch{}let i=new Map;if(Array.isArray(t))for(let s of t){if(!Y0(n,s))continue;let{assetId:r,pirId:a,t:o}=s;i.set(JSON.stringify([r,o]),{assetId:r,pirId:a,t:o})}zd.set(e,[...i.values()].sort((s,r)=>s.t-r.t))}return zd.get(e)}function Z0(n,e,t,i){let s={assetId:e,pirId:t,t:i};if(!Y0(n,s)||!ol(n,i).some(o=>o.id===t))return!1;let r=op(n).filter(o=>o.assetId!==e||o.t<i);r.push(s),r.sort((o,l)=>o.t-l.t);let a=j0(n);zd.set(a,r);try{globalThis.localStorage?.setItem(a,JSON.stringify(r))}catch{}return!0}function Zt(n,e){return n?.launchAt===null||e<n?.launchAt}function J0(n,e){return Li(n).filter(t=>t.asset===e&&t.art==="hold")}function Bd(n,e){return n-e.reduce((t,i)=>t+Math.max(0,Math.min(n,i.end)-i.t),0)}function K0(n,e){for(let t of e)n>=t.t&&(n+=t.end-t.t);return n}function r_(n,e,t){if(!e.length)return n;let i=n.map(s=>({...s,t:K0(s.t,e)})).filter(s=>s.t<t);for(let s of e){let r=fn(n,Bd(s.t,e));i.push({...r,t:s.t}),s.end<t&&!i.some(a=>a.t===s.end)&&i.push({...r,t:s.end})}return i.push({...fn(n,Bd(t,e)),t}),i.sort((s,r)=>s.t-r.t)}function Ni(n,e,t){if(!n.assets?.some(l=>l.id===e&&Ut(l)))return null;let i=op(n).findLast(l=>l.assetId===e&&l.t<=t);if(!i)return null;let s=n.pirs.find(l=>l.id===i.pirId);if(!s)return null;let r=X0(n,s),a=J0(n,e),o=K0(Bd(i.t,a)+Hd,a);return{pirId:s.id,name:r.name,arrived:t>=o,eta:o,...r.subject?{subject:r.subject}:{}}}function Q0(n,e,t){return n.assets.filter(Ut).map(i=>{let s=Ni(n,i.id,e),r=!!t&&s?.pirId===t;return{asset:i,status:s,assigned:r}}).sort((i,s)=>Number(s.assigned)-Number(i.assigned)||+!!s.status-+!!i.status)}function q0(n,e){let t={...fn(n,e),t:e};for(;n.length&&n.at(-1).t>=e;)n.pop();n.push(t)}function a_(n,e,t,i){let s=[0,i].map(r=>({t:r,lat:n.lat,lon:n.lon,alt:0}));for(let[r,a]of t.entries()){q0(s,a.t);let{lat:o,lon:l}=a.stop,c=a.t+Hd;s.push({t:c,lat:o,lon:l,alt:e});let f=t[r+1]?.t??i,d=Math.min(.18,90-Math.abs(o));for(let h=1;s.at(-1).t<f;h++){let p=h*Math.PI/12;s.push({t:c+h*60,lat:o+d*Math.sin(p),lon:(l+d*Math.cos(p)+540)%360-180,alt:e})}}return s.at(-1).t>i&&q0(s,i),s}function lp(n){let e=op(n),t=n.duration??86400,i=new Map((n.pirs||[]).map(a=>[a.id,a])),s=(n.assets||[]).map(a=>{if(!Ut(a))return a;let o=a.route[0],l=a.home??{id:a.id,name:"Airfield",lat:o.lat,lon:o.lon},c=a.cruiseAlt??o.alt??0,f=e.filter(g=>g.assetId===a.id&&i.has(g.pirId)),d=J0(n,a.id),h=f.map(g=>({t:Bd(g.t,d),stop:i.get(g.pirId)})),p=a_(l,c,h,t);return{...a,home:l,cruiseAlt:c,launchAt:f[0]?.t??null,route:r_(p,d,t)}}),r=e.at(-1)?.t;return r>(n.meta?.playback_high_water??0)?{...n,assets:s,meta:{...n.meta,playback_high_water:r}}:{...n,assets:s}}var o_=10,Vd=Math.PI/180;function Gd(n){return ei(n)?500:Ut(n)?180:0}function eg(n){return(n.assets||[]).filter(e=>e.side==="red")}function tg(n,e){return e?.kind==="shore"?"Coast "+e.id.split("-").at(-1).padStart(2,"0"):n<0?"Unknown contact":"Contact "+String(n+1).padStart(2,"0")}function Wd(n,e){let t=eg(n),i=t.findIndex(s=>s.id===e);return tg(i,t[i])}function l_(n,e){let t=Math.sin((n.lat-e.lat)*Vd/2)**2+Math.cos(n.lat*Vd)*Math.cos(e.lat*Vd)*Math.sin((n.lon-e.lon)*Vd/2)**2;return 2*6371.0088*Math.asin(Math.sqrt(gt(t,0,1)))}function us(n,e,t=null){let i=gt(Number(e)||0,0,n.duration??86400),s=[],r=Ud(n,i);for(let o of[...n.assets||[],...n.satellites||[]]){if(t&&o.id!==t||Zt(o,i))continue;let l=Gd(o);l&&!r.has(o.id)&&o.route?.length&&s.push({id:o.id,radius:l,center:fn(o.route,i)})}let a=[];for(let[o,l]of eg(n).entries()){if(!l.route?.length)continue;let c=fn(l.route,i),f;for(let{id:d,radius:h,center:p}of s){let g=l_(c,p);if(!(g<=h))continue;let x=1-g/h;(!f||x>f.quality||x===f.quality&&d<f.collector)&&(f={collector:d,quality:x,distanceKm:g,alias:tg(o,l)})}f&&a.push([l.id,f])}return a.sort((o,l)=>l[1].quality-o[1].quality),new Map(a.slice(0,o_))}var ng=["watch-director.wav","flight-lead.wav","meteorologist.wav"];function ig(n){if(!Number.isInteger(n)||!ng[n])return null;let e=ng[n];return window.CA_EMBEDDED?window.CA_EMBEDDED[e]||null:new URL("./assets/"+e,document.baseURI).href}var sg=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],Na=n=>Math.max(0,Math.min(n,1));function tn(n){let e=Na(n);return e*e*(3-2*e)}function rg(n){let e=0,t=0,i=n[0];for(let a of n)e+=a*a,t+=(a-i)**2,i=a;let s=Na((Math.sqrt(e/n.length)-.008)*5.2),r=Na(Math.sqrt(t/(e+1e-9))*2.5-.16);return{open:s**.76*(1-.57*r),spread:r,level:s}}function c_(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,tn(a/.079)*(1-tn((a-.104)/.129)))}let s=(r,a)=>tn((t-r)/.082)-tn((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function ag(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,l=a.data;function c(d,h,p,g=1,x=1){let m=Math.max(0,Math.min(i-1.001,h-e)),u=Math.max(0,Math.min(s-1.001,p-t)),v=Math.floor(m),y=Math.floor(u),w=(y*i+v)*4,_=m-v,S=u-y;for(let A=0;A<3;A++){let P=w+A,M=P+i*4;l[d+A]=o[d+A]*(1-x)+x*g*((1-S)*(o[P]*(1-_)+o[P+4]*_)+S*(o[M]*(1-_)+o[M+4]*_))}}let f=!1;return d=>{if(!d){f&&n.putImageData(r,e,t),f=!1;return}l.set(o),d(e,t,i,s,l,c),n.putImageData(a,e,t),f=!0}}function d_(n,[e,t,i,s,r]){let a=ag(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:l})=>a((o||l)&&((c,f,d,h,p,g)=>{for(let x=e-i;x<=e+i;x++){let m=(x-e)/i,u=1-m*m,v=t+m*r+Math.abs(m)*s*.42,y=v-u*s,w=v+u*s,_=y+u*s*(Math.sin((o-.5)*Math.PI)+1);for(let S=Math.floor(y-s*.63);S<=w;S++){let A=((S-f)*d+x-c)*4;if(o&&S<=_){let P=_-S,M=Math.exp(-((P/(s*.17))**2)),E=Math.sin(Math.PI*Na(P/(2.36*s))),I=tn((S-y+s*.63)/(s*.63))*tn(u*4)*tn(o*4),T=t+1.62*s+P*.44;g(A,x,T,(.56+.32*E-.38*M)*(1-.24*m*m),I)}else if(l&&S>y){let P=tn((1.28-Math.hypot(x-e,S-t)/s)*2.7);g(A,x-l*s*.115*P,S+.36*P*Math.abs(l))}}}}))}function f_(n,[e,t,i]){let s=i[5],r=ag(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((l,c,f,d,h,p)=>{let g=a*.116,x=2.27*t;for(let m=l;m<l+f;m++){let u=(m-e)/t,v=Math.abs(u),y=Na((1+u)/2)*(i.length-1),w=Math.floor(y),_=i[w]+(y-w)*((i[w+1]??i[w])-i[w]),S=Na(1-(u/(.84+o*.14))**2),A=x*Math.sin(g)*S,P=_-A*.22,M=_+A*.78;for(let E=c;E<c+d;E++){let I=((E-c)*f+m-l)*4;if(E>P&&E<M){let V=(E-P)/t,ae=Math.abs(Math.sin(u*14.5)),re=tn((.048+.027*o+.021*ae-(E-s)/t)*58)*tn(V*42)*tn((.69-v)*4)*tn(A/(t*.13)),ie=S*(.76+.22*ae)*(1-.23*u),ee=tn((E-P)/A-.47)*S;h[I]=26+ie*re*113+27*ee,h[I+1]=10+ie*re*105+11*ee,h[I+2]=12+ie*re*89+9*ee;continue}let T=(E-_)/t,R=tn(1-Math.abs(T)*1.7)*tn((1.25-v)*2.6),U=(m-e)*a*(.047-o*.096)*R,L=tn(T/.68)*tn((2-T)/.94)*tn((1.9-v)/1.25),B=x*Math.sin(g*.59)+t*T*(Math.cos(g)-1),N=E<=P?-.22*A*tn((T+.65)*2):A*.78*(1-tn(T/.68))+B*L;(U||N)&&p(I,m+U,E-N)}}}))}function og(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,l,c,f,d=0,h=0,p;function g(m){r=requestAnimationFrame(g);let u=m-f;if(u<23)return;f=m;let v=p?.(m),y=v?.open>d?32:24;d=v?d+(v.open-d)*(1-Math.exp(-y*u/1e3)):0,h+=((v?.spread||0)-h)*(1-Math.exp(-17*u/1e3)),e.style.setProperty("--level",(v?.level||0).toFixed(2)),l?.(c_((m-c)/1e3,a),{open:d,spread:h})}function x(){if(cancelAnimationFrame(r),i.hidden=!0,l=null,d=h=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let m=a===2,u=i.width=m?1024:512,v=i.height=m?1536:1024;s.drawImage(o,m?0:a*u,0,u,v,0,0,u,v);try{let y=sg[a].eyes.map(_=>d_(s,_)),w=f_(s,sg[a].mouth);l=(_,S)=>{for(let A of y)A(_);w(S)}}catch{return}i.hidden=!1,c=f=performance.now(),r=requestAnimationFrame(g)}return t.addEventListener("change",x),{show(m){a=m,o&&(o.onload=null),o=new Image,x();let u=m===2?"forecaster.png":"cast.png";o.onload=x,o.src=window.CA_EMBEDDED?.[u]||new URL("./assets/"+u,document.baseURI).href},listen(m){p=m},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",x),o&&(o.onload=null),i.remove(),l=o=p=null}}}function lg(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var Fa=[{name:"Mina Chen",role:"Watch director",still:"H\u1ED9i An waterfront",label:"01   /   FIRST REQUIREMENT",note:"PIR-15 \xB7 DUE 09:00 UTC",line:"Welcome to the watch. We have twenty-four hours. First, the waterfront near H\u1ED9i An. What kind of work is going on there? I need a clear photo before 09:00 UTC."},{name:"Eli Brooks",role:"Flight lead",still:"Launch a drone",label:"02   /   FIRST FLIGHT",note:"BLUE AIRCRAFT",line:"Blue drones start each watch parked at their airfields. Select Task aircraft, choose Blue 01, then launch for PIR-15. Select the drone again for live video. I\u2019ll handle the flying."},{name:"Anika Rao",role:"Meteorologist",still:"Record the evidence",label:"03   /   ASSESSMENT",note:"WATCH CONDITIONS",line:"Clouds are moving in from the sea. When the view clears, frame the whole site. Zoom to 1.5\xD7 and press Space. Check the photo before you commit to an answer."}],qd=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,cg=qd("M3 12h18m-7-7 7 7-7 7"),h_=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function dg(n,{onLaunch:e,onSkip:t=e}){let i=document.activeElement,s=document.createElement("section");s.className="wf-cast",s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label","Coral Horizon mission briefing"),s.setAttribute("aria-describedby","wf-fiction-notice"),s.innerHTML=`
    <div class="cast-console">
      <div class="cast-top">
        <div class="cast-mark">
          <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.6">
            <circle cx="18" cy="18" r="12"/><ellipse cx="18" cy="18" rx="19" ry="6" transform="rotate(-38 18 18)"/>
            <circle cx="29" cy="6" r="2.5" fill="currentColor"/>
          </svg>WATCHFLOOR
        </div>
        <span class="cast-mission">CORAL HORIZON <b>/</b> MISSION BRIEFING</span>
        <button type="button" data-voice></button>
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${qd("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional campaign</b><span>This video game depicts a fictional campaign. None of its content is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${qd("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${h_}</div>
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
          ${Fa.map((ee,ce)=>`<button type="button" data-chapter="${ce}" title="${ee.name} \xB7 ${ee.role}" style="--pos:${50*ce}%">
            <i></i><span>${ee.name}<small>${ee.role}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${cg}</button>
        <button type="button" data-next><span></span>${cg}</button>
      </div>
    </div>`,n.append(s);let r=ee=>s.querySelector(ee),a=[...s.querySelectorAll("[data-chapter]")],o=r("[data-voice]"),l=og(r(".cast-face"),r(".cast-wave")),c=window.speechSynthesis,f=0,d=!1,h=!1,p=!1,g,x,m,u,v=0;function y(){if(l.listen(null),x){let ee=x;x=null,ee.onended=ee.onerror=ee.onplaying=ee.onwaiting=ee.onpause=null,ee.pause(),ee.removeAttribute("src"),ee.load(),m?.disconnect(),m=null}u&&(u=null,c.cancel())}function w(ee=!1){let ce=ee?"Voice unavailable":h?"Stop briefing":x?"Resume briefing":p?"Replay briefing":"Play briefing";o.disabled=ee,o.title=ce,o.setAttribute("aria-label",ce),o.innerHTML=qd(h?"M6 6h12v12H6z":p?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+ce,s.dataset.playing=String(h)}function _(ee=!1){h=!1,y(),w(ee)}function S(){if(!(!h||d)){if(!x){_();return}h=!1,l.listen(null),x.paused||x.pause(),w()}}function A(){document.hidden&&S()}function P(){d||!h||(f<Fa.length-1?T(f+1):(p=!0,_()))}function M(){if(y(),!c||!window.SpeechSynthesisUtterance){_(!0);return}let ee=f===0?r(".cast-disclosure span").textContent+" ":"",ce=u=new window.SpeechSynthesisUtterance(ee+Fa[f].line);ce.lang="en-US",ce.rate=.97,ce.pitch=[1,.86,1.08][f];let Pe;ce.onstart=()=>{u===ce&&(Pe=performance.now(),l.listen(Ue=>lg((Ue-Pe)/1e3)))},ce.onboundary=()=>{Pe=performance.now()},ce.onend=()=>{u===ce&&(u=null,P())},ce.onerror=()=>{u===ce&&(u=null,_(!0))};try{c.speak(ce)}catch{_(!0)}}function E(ee){let ce=++v,Pe=()=>{h&&x===ee&&ce===v&&M()};try{(g?.state==="suspended"||g?.state==="interrupted")&&g.resume().catch(Pe),ee.play()?.catch(Pe)}catch{Pe()}}function I(){if(y(),w(),!h)return;let ee;try{ee=ig(f)}catch{}if(!ee||!window.Audio){M();return}let ce=x=new window.Audio,Pe=()=>lg(ce.currentTime),Ue=window.AudioContext||window.webkitAudioContext;if(Ue)try{g??(g=new Ue);let de=g.createAnalyser();de.fftSize=1024;let be=new Float32Array(de.fftSize);m=g.createMediaElementSource(ce),m.connect(g.destination),m.connect(de),Pe=()=>(de.getFloatTimeDomainData(be),rg(be))}catch{if(m){M();return}}ce.onplaying=()=>{if(x===ce){if(!h){ce.paused||ce.pause();return}l.listen(Pe)}},ce.onpause=()=>{x===ce&&ce.paused&&!ce.ended&&S()},ce.onwaiting=()=>{x===ce&&l.listen(null)},ce.onended=()=>{x===ce&&P()},ce.onerror=()=>{h&&x===ce&&M()},ce.src=ee,E(ce)}function T(ee){f=ee,p=!1,l.show(ee);let ce=Fa[ee];s.style.setProperty("--pos",ee*50+"%"),s.dataset.channel=ee,r(".cast-live b").textContent="CH 0"+(ee+1),r(".cast-role span").textContent=ce.role,r(".cast-role b").textContent="0"+(ee+1)+" / 03",r("h2").textContent=ce.name,r("p").textContent="\u201C"+ce.line+"\u201D",r(".cast-label").textContent=ce.label,r(".cast-still strong").textContent=ce.still,r(".cast-still span").textContent=ce.note,r("[data-back]").disabled=!ee,r("[data-next] span").textContent=ee===Fa.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",a.forEach((Pe,Ue)=>Pe.setAttribute("aria-pressed",String(ee===Ue))),I()}function R(){d||(d=!0,window.removeEventListener("keydown",N,!0),document.removeEventListener("visibilitychange",A),y(),l.dispose(),g?.close().catch(()=>{}),s.remove(),i?.focus?.({preventScroll:!0}))}function U(ee){d||(R(),ee())}function L(){f<Fa.length-1?T(f+1):U(e)}function B(){f&&T(f-1)}function N(ee){if(ee.altKey||ee.ctrlKey||ee.metaKey)return;if(ee.key==="Tab"){let Pe=[...s.querySelectorAll("button:enabled")],Ue=Pe.indexOf(document.activeElement);if(Ue>=0&&Ue!==(ee.shiftKey?0:Pe.length-1))return;ee.preventDefault(),Pe[ee.shiftKey?Pe.length-1:0].focus();return}let ce=ee.key==="Escape"?()=>U(t):ee.key==="ArrowLeft"?B:ee.key==="ArrowRight"||["Enter"," "].includes(ee.key)&&!s.contains(ee.target)?L:null;ce&&(ee.preventDefault(),ee.stopPropagation(),ee.repeat||ce())}a.forEach((ee,ce)=>ee.onclick=()=>T(ce)),r("[data-next]").onclick=L,r("[data-back]").onclick=B,r("[data-skip]").onclick=()=>U(t),o.onclick=()=>{if(h){_();return}h=!0,x?(w(),x.ended?P():E(x)):p?T(0):I()},T(0),window.addEventListener("keydown",N,!0),document.addEventListener("visibilitychange",A);let V=s.getBoundingClientRect(),ae=ee=>{if(ee.disabled||ee.hidden||window.getComputedStyle(ee).visibility!=="visible")return!1;let ce=ee.getBoundingClientRect();return ce.width>0&&ce.height>0&&ce.top>=Math.max(0,V.top)&&ce.bottom<=Math.min(window.innerHeight,V.bottom)&&ce.left>=Math.max(0,V.left)&&ce.right<=Math.min(window.innerWidth,V.right)},re=r("[data-next]"),ie=[re,o,r("[data-skip]")].find(ae);return ie?ie.focus({preventScroll:!0}):re.focus(),R}function Ua(n=24){return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 32 32" stroke="none">
    <path d="M16 3 Q18 5 18.5 11 L29 21 29 23 19.8 22 22 28.8 16 26 10 28.8 12.2 22 3 23 3 21 13.5 11 Q14 5 16 3Z"
      fill="#ff7055" stroke="#310f1b" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke" paint-order="stroke"/>
    <path d="M16 3.5 17.6 14 27.5 21 17.4 18.2 16 25 14.6 18.2 4.5 21 14.4 14Z" fill="#ffb18c"/>
    <path d="M16 7.5 Q18.2 11.5 16 15 Q13.8 11.5 16 7.5Z M13 20 15 24 11.5 26Z M19 20 17 24 20.5 26Z" fill="#9d3540"/>
  </svg>`}function fg(n){return 26*Math.sqrt(25/(18+Math.min(382,Math.max(7,n))))}var p_=`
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
}`,u_=`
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
}`;function hg(n,e,t){let i=e.filter(c=>c.route?.length&&Gd(c)>0);if(!i.length)return()=>{};let s=new wo(new Ai(.82,1.18,96,3),new Ot({vertexShader:p_,fragmentShader:u_,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage($o),n.add(s);let r=new H,a=new H,o=new H,l=new yt;return function(f,d,h,p){if(s.visible=d,!d)return;let g=p?Ud(p,f):new Set;for(let x=0;x<i.length;x++){let m=h?.get(i[x].id)?.asset??i[x];if(Zt(m,f)||g.has(m.id)){s.setMatrixAt(x,l.makeScale(0,0,0));continue}let{lat:u,lon:v}=fn(m.route,f);t(u,v,2,r);let y=r.length()*Math.sin(Gd(m)/6371.0088);t(0,v+90,0,a).setLength(y),o.crossVectors(r,a).setLength(y),l.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(x,l)}s.instanceMatrix.needsUpdate=!0}}var Oa=[106,4,42,24],dp=[-161,18,7,5],pg=Oa[2],cp=Oa[3]+dp[3],Dr=72;function ug(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=pg*Dr,e.height=cp*Dr;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],l){t.save(),t.setTransform(Dr,0,0,-Dr,-s*Dr,(cp+r-l)*Dr),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let c of n){t.moveTo(...c[0]);for(let f=1;f<c.length;f++)t.lineTo(...c[f]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(Oa,0),i(dp,Oa[3]),new ur(e)}var mg=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${dp.join(",")}) : vec4(${Oa.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${Oa[3]}.;
  vec2 st = xy / vec2(${pg}., ${cp}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${Dr}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function gg(){let n=new st;return n.setAttribute("position",new He([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var xg=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,fp=`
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
`;var jn=100,wg=7,Xd=jn/6371.0088,Nr=Math.PI/180,m_=new H(0,1,0),vg={blue:7724287,red:16742749,neutral:15321480},ji=new H,xn=zt.clamp;function g_(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function Wt(n,e,t=0,i=new H){let s=n*Nr,r=e*Nr,a=jn+t*Xd;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function Xs(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let d=t+i>>>1;n[d].t<=e?t=d:i=d}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=Wt(s.lat,s.lon).normalize(),l=Wt(r.lat,r.lon).normalize(),c=Math.acos(xn(o.dot(l),-1,1)),f=Math.sin(c);return Math.abs(f)>1e-6?o.multiplyScalar(Math.sin((1-a)*c)/f).addScaledVector(l,Math.sin(a*c)/f):o.lerp(l,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/Nr,lon:Math.atan2(-o.z,o.x)/Nr,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function $s(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),l=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),c=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return Wt(l/Nr,180-a*15-c/4).normalize()}var hp=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function x_(){let t=bg(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(l,c,f){let d=Math.floor(l),h=Math.floor(c),p=f-1,g=d&p,x=d+1&p,m=(h&p)*256,u=(h+1&p)*256;return l-=d,c-=h,l*=l*(3-2*l),c*=c*(3-2*c),(i[g+m]*(1-l)+i[x+m]*l)*(1-c)+(i[g+u]*(1-l)+i[x+u]*l)*c}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let f=l*256+c,d=10*a(c/32,l/32,8)+3*a(c/8,l/8,32),h=10*a(l/32+3,c/32,8)+3*a(l/8+5,c/8,32),p=0;for(let g=8;g<=128;g*=2){let x=g/256,m=1-Math.abs(a((c+d)*x,(l+h)*x,g));p+=m*m*(4/g)}s[f]=p,r[f*4+2]=128+10*d,r[f*4+3]=255*p}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let f=l*256+c;r[f*4]=128+560*(s[l*256+(c-1&255)]-s[l*256+(c+1&255)]),r[f*4+1]=128+560*(s[(l-1&255)*256+c]-s[(l+1&255)*256+c])}let o=new Vi(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=ls,o.magFilter=jt,o.minFilter=oi,o.generateMipmaps=o.needsUpdate=!0,o}var v_=`
${mg}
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
${fp}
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
}`,y_=`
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
}`,w_=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${fp}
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
}`;function bg(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function yg(n,e,t){let i=new Vi(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function b_(n,e,t=.35,i=!1){let s=new st().setFromPoints(n),r=i?new Fo({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new Si({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new Ls(s,r);return i&&a.computeLineDistances(),a}function pp(n){return{lat:13,lon:125,range:xn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var up=n=>382/Math.min(1,n);function __(n,e,t){return xn(n*e,wg,Math.max(520,up(t)-jn,n))}function $d(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function M_(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],l=new Map,c=new Map;for(let{x:f,y:d,stand:h}of n)for(let[p,g]of h.entries()){let x=d+(p-(h.length-1)*.5)*r;for(let m of[0,1,-1,2,-2,3,-3,4,-4]){let u=xn(x+m*r,a,t-a);if(!$d(o,f-a,f+a,u,2)){o.push({left:f-a,right:f+a,cy:u}),l.set(g,u);break}}}if(s)for(let{x:f,stand:d,tag:h}of n){if(!h)continue;let p=d.map(v=>l.get(v)).filter(Number.isFinite),g=Math.min(...p)-r/2-13,x=Math.max(...p)+r/2+13,m=Math.min(e-8,32+Math.ceil(h.textContent.length*6.7)),u=[f,f-m,f-m/2].map(v=>xn(v,4,e-m-4));for(let v of[g,x,g-26,x+26,g-52,x+52]){if(v<11||v>t-11)continue;let y=u.find(w=>!$d(o,w,w+m,v));if(y!==void 0){o.push({left:y,right:y+m,cy:v}),c.set(h,{left:y,top:v-10});break}}}return{occupied:o,slots:l,tags:c}}function S_(n,e=!0){return e?1-zt.smoothstep(n,12,25):1}function E_(n,e,t,i=!1){let s=Wt(e.lat,e.lon).normalize();n.zoom=xn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(jn+r);let a=Wt(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function T_(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Ce),{width:l,height:c}=e.canvas,f=n.getPixelRatio(),d=Math.min(1,Math.floor(a*f)/l,Math.floor(o*f)/c),h=d>=.6,p=Math.floor(l*d),g=Math.floor(c*d);try{return h?n.setViewport(0,0,p/f,g/f):n.setDrawingBufferSize(l,c,1),n.render(t,i),h?e.drawImage(n.domElement,0,n.domElement.height-g,p,g,0,0,l,c):e.drawImage(n.domElement,0,0),e.canvas}finally{h?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,f),n.getContext().isContextLost()||n.render(s,r)}}function A_(n,e,t,i){let s=new Map;return function(a,o,l,c=l){let f=Array.isArray(a);if(!f&&!s.size)return!1;for(let[h,p]of s)(!f||!a.some(g=>g.id===h))&&(p.remove(),s.delete(h));if(!f)return!1;let d=[];for(let{id:h,name:p,lat:g,lon:x,suggested:m}of a){let u=s.get(h);u||(u=n.ownerDocument.createElement("button"),u.type="button",u.className="wf-map-stop"+(m?" suggested":""),u.style.position="absolute",u.style.pointerEvents="auto",u.onclick=()=>{!u.disabled&&s.get(h)===u&&i?.(h)},s.set(h,u),n.appendChild(u)),u.textContent!==p&&(u.textContent=p);let v=Wt(g,x,1),{x:y,y:w,z:_}=e(v),S=_>-1&&_<1&&y>=0&&y<=o&&w>=0&&w<=l&&t(v);if(u.disabled=!S,u.style.visibility=S?"visible":"hidden",S){let A=o<140?y:xn(y,66,o-66),P=Math.min(l,c)-21,M=xn(w,21,P),E=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(T=>Math.round(M+T)).find(T=>T>=21&&T<=P&&!d.some(R=>Math.abs(A-R.x)<129&&Math.abs(T-R.y)<41));if(E==null){u.disabled=!0,u.style.visibility="hidden";continue}d.push({x:A,y:E}),u.style.left=Math.round(A)+"px",u.style.top=E+"px";let I=E-w;u.style.setProperty?.("--stop-distance",Math.hypot(y-A,I)+"px"),u.style.setProperty?.("--stop-angle",Math.atan2(-I,y-A)+"rad")}}return!0}}function R_(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function _g(n,e,t={}){let i=R_(),s;try{s=new Yi({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(F){let O=document.createElement("div");return O.className="world-fallback",O.setAttribute("role","status"),O.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",O.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild(O),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(F)}),destroy(){O.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Tracking map. Drag to orbit, scroll to zoom. Select a parked aircraft to assign a PIR, or an airborne camera to view its feed."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=_n,s.toneMapping=Ii,s.toneMappingExposure=1.22;let a=new ai,o=new ai,l=new Xt(43,16/9,.1,500),c=Od(o),f=W0(o),d,h=new vt;a.add(h);let p=G0(h),g=new Xt(43,1,.002,1800),x=document.createElement("div");x.className="world-labels",x.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(x);let m=!1,u=!1,v=0,y=null,w=null,_=performance.now(),S=60,A=Date.parse(e.epoch),P=Number.isFinite(A)?A:Date.UTC(2026,0,1),M={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},E=new Set,I=yg(8,28,47),T=yg(0,0,0);E.add(I),E.add(T);let R={dayMap:{value:I},nightMap:{value:T},cloudMap:{value:T},sunDir:{value:$s(P,0)},time:{value:0},transit:{value:!1}};R.pacificMap={value:I},R.pacificReady={value:0},R.reliefMap={value:x_()},E.add(R.reliefMap.value),R.coastMap={value:ug()||T},E.add(R.coastMap.value);let U=new Oo,L=new URL("./assets/",document.baseURI);function B(F,O,Q,me=!1){U.load(window.CA_EMBEDDED?.[F]||new URL(F,L).href,ye=>{if(m){ye.dispose();return}me&&(ye.colorSpace=_n),O==="night"&&(ye.format=Bs),ye.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),ye.wrapS=O==="pacific"?ni:ls,O==="pacific"&&(R.pacificReady.value=1),E.add(ye),Q.value=ye,M[O]="ready",i.invalidate(),d&&t.onCameraEarthChange?.(),t.onStatus?.(M.day==="ready"?"Select a parked aircraft to assign a PIR \xB7 Select a flight for live video":"Loading Earth imagery")},void 0,()=>{if(!m){if(F==="earth-lights.jpg"){B("earth-lights-small.jpg",O,Q);return}M[O]="unavailable",t.onStatus?.(O==="night"?"Night lights unavailable":`${O==="day"?"Earth":O} imagery unavailable \u2014 procedural fallback`)}})}B("earth-day.jpg","day",R.dayMap,!0),B("earth-pacific.jpg","pacific",R.pacificMap,!0);let N=g_(s.capabilities.maxTextureSize,navigator.deviceMemory);B(N,"night",R.nightMap),B("earth-clouds.png","clouds",R.cloudMap);let V=gg(),ae=new Wn(jn,192,128),re=new Wn(jn+.12,144,96),ie=[[100.3,.4],[101.3,.13]].map(([F,O])=>({geometry:new Wn(F,128,80),strength:O}));function ee(F,O,Q){O.tracking={value:Q},O.cloudShadow={value:1};let me=new vt;me.name=Q?"Blue Marble globe":"Earth photography",me.renderOrder=-3;let ye=Q?{vertexShader:hp}:{vertexShader:xg,defines:{CAMERA_EARTH:1}};O.centerU={value:.5};let Re=new ct(Q?ae:V,new Ot({...ye,uniforms:O,fragmentShader:v_}));Re.frustumCulled=Q,me.add(Re);let ke=new vt,We={value:1};ke.renderOrder=-3;for(let{geometry:Qe,strength:Je}of ie)ke.add(new ct(Qe,new Ot({uniforms:{sunDir:O.sunDir,strength:{value:Q?Je*1.34:Je},atmosphereFade:We},vertexShader:hp,fragmentShader:y_,transparent:!0,side:un,depthWrite:!1,blending:Wi})));let Fe={centerU:O.centerU,cloudMap:O.cloudMap,reliefMap:O.reliefMap,sunDir:O.sunDir,time:O.time,opacity:{value:.76}},Be=new ct(Q?re:V,new Ot({...ye,uniforms:Fe,fragmentShader:w_,transparent:!0,depthWrite:!1}));return Be.frustumCulled=Q,Q||(Be.renderOrder=1),me.add(ke,Be),F.add(me),{group:me,clouds:Be,atmosphere:ke,atmosphereFade:We,opacity:Fe.opacity}}let{clouds:ce,atmosphere:Pe}=ee(o,R,!1),Ue={...R,time:{value:0},sunDir:{value:$s(P,0)},transit:{value:!1}},de=ee(a,Ue,!0);function be(F,O=v,Q=1,me=!1,ye=null){if(m||u||!F||!Number.isFinite(O))return null;let Re=F.route?.length?Xs(F.route,O):F;if(!Number.isFinite(Re.lat)||!Number.isFinite(Re.lon))return null;d||(d=document.createElement("canvas"),d.width=1440,d.height=810);let ke=d.getContext("2d",{alpha:!1});return ke?(E_(l,Re,Q,me),R.transit.value=me,R.centerU.value=Re.lon/360+.5,ce.visible=Pe.visible=!me,R.time.value=O,R.sunDir.value.copy($s(P,O)),me&&f(l,R.sunDir.value),c(l,me?ye:null,1.4),i.invalidate(),T_(s,ke,o,l,a,g)):null}let $=Ym();E.add($);let q={atlas:{value:$},sunDir:Ue.sunDir,spacing:{value:1}},K=new ct(ae,new Ot({uniforms:q,vertexShader:hp,fragmentShader:jm,transparent:!0,blending:bc,blendSrc:_c,blendDst:Mc}));K.renderOrder=-2,a.add(K);let oe=new Rn(16773335,2.8);a.add(oe,new Bo(7575484,.7));let Y=bg(e.seed||42),se=[],W=[];for(let F=0;F<3400;F++){let O=Y()*2-1,Q=Y()*Math.PI*2,me=650+Y()*300;se.push(Math.sqrt(1-O*O)*Math.cos(Q)*me,O*me,Math.sqrt(1-O*O)*Math.sin(Q)*me);let ye=.2+Y()*.65;W.push(ye*.75,ye*.84,ye)}let Z=new st;Z.setAttribute("position",new He(se,3)),Z.setAttribute("color",new He(W,3));let pe=new pr(Z,new pa({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(pe);let ge=[],z=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[F,O,Q,me]of z){let ye=document.createElement("div");ye.textContent=F,ye.style.cssText=`position:absolute;left:0;top:0;color:${me?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${me?12:10}px system-ui;letter-spacing:${me?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,x.appendChild(ye),ge.push({el:ye,pos:Wt(O,Q,4),large:me})}let De=!1,X=A_(x,Ss,tr,t.onPickStop),ne=[...e.assets||[],...e.satellites||[]].filter((F,O,Q)=>F.route?.length&&Q.findIndex(me=>me.id===F.id)===O),ue=new vt;a.add(ue);let k=hg(ue,ne,Wt),C=new Map,G=new Map,fe=new vt;a.add(fe);for(let F of ne){let O=vg[F.side]||vg.neutral,Q=document.createElement("div");Q.textContent=F.side==="red"?Wd(e,F.id):ut(F),F.side==="blue"&&(Q.className="wf-source-tag",Q.setAttribute("aria-label",ut(F)),Q.title=(F.roster?.type||ut(F))+" \xB7 Open live camera"),Q.role="button",Q.tabIndex=0;let me=()=>{!De&&je(F)&&t.onSelect?.(F.id)};Q.onclick=me,Q.onkeydown=Je=>{(Je.key==="Enter"||Je.key===" ")&&(Je.preventDefault(),Je.stopPropagation(),me())},Q.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new Ze(O).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,x.appendChild(Q);let ye=document.createElement("span"),Re=F.side==="blue"&&["aircraft","drone"].includes(F.kind),ke=!!mn(F);if(Re||ke){if(Re&&F.home&&!G.has(F.home.id)){let Je=document.createElement("span");Je.className="wf-airfield",Je.textContent=F.home.name.split(" (")[0],Je.hidden=!0,x.appendChild(Je),G.set(F.home.id,Je)}ye.className=ke?"wf-aircraft-pin red":"wf-aircraft-pin blue",ye.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",ye.innerHTML=ke?Ua("100%"):Vs(F,"100%"),ye.firstElementChild.style.display="block"}else ye.className="wf-position "+F.side;ye.setAttribute("aria-hidden","true"),ye.style.display="none",x.appendChild(ye);let We=new st;We.setAttribute("position",new pn(new Float32Array(291),3));let Fe=new Ls(We,new Si({color:O,opacity:.5,transparent:!0,depthWrite:!1}));Fe.frustumCulled=!1,fe.add(Fe);let Be=new st;Be.setAttribute("position",new pn(new Float32Array(543),3));let Qe=new Ls(Be,new Si({color:O,opacity:.16,transparent:!0,depthWrite:!1}));Qe.frustumCulled=!1,Qe.visible=!1,fe.add(Qe),C.set(F.id,{asset:F,label:Q,pin:ye,aircraft:Re,fighter:ke,trail:Fe,orbit:Qe,p:new H,lastTrailTime:-1/0,screen:null})}let we,he=document.createElement("span");he.className="wf-pair-tag",he.textContent="OPFOR  \xD7 2",he.hidden=!0,x.appendChild(he);let Ne=new vt;a.add(Ne);let Ie=(e.weather||[]).map(F=>{let O=new ct(new Mo(1,64,0,Math.PI*2),new Ot({transparent:!0,depthWrite:!1,uniforms:{strength:{value:F.intensity??.6}},vertexShader:`
          varying vec2 offset;
          void main() {
            offset = position.xy;
            vec3 point = (modelMatrix * vec4(position,1.)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(normalize(point)*100.12,1.);
          }`,fragmentShader:`
          varying vec2 offset;
          uniform float strength;
          void main() {
            float d = length(offset);
            float hatch = smoothstep(.83,1.,sin((gl_FragCoord.x+gl_FragCoord.y)*.57));
            float fade = 1.-smoothstep(.72,1.,d);
            gl_FragColor = vec4(.61,.76,.81,(.115+.105*hatch)*fade*strength);
          }`}));return O.scale.setScalar((F.radius_km||300)*Xd),Ne.add(O),{system:F,area:O}}),Oe=new vt;a.add(Oe);let $e=(e.pirs||[]).map(F=>{let O=new vt;O.position.copy(Wt(F.lat,F.lon,4)),O.quaternion.setFromUnitVectors(new H(0,0,1),O.position.clone().normalize());let Q=.65,me=new ct(new Ai(Q,Q+.018,80),new An({color:15848096,transparent:!0,opacity:.5,side:Nt,depthWrite:!1}));O.add(me);let ye=new ct(new Ai(.06,.09,32),me.material.clone());return O.add(ye),Oe.add(O),{pir:F,group:O,ring:me}}),Ee=new ct(new Ai(.85,.9,80),new An({color:16777215,transparent:!0,opacity:.7,side:Nt,depthWrite:!1}));Ee.visible=!1,a.add(Ee);let Ae=new vt;a.add(Ae);let ze=[];function Xe(){let F=e.collections||[];if(!(ze.length<=F.length&&ze.every((Q,me)=>Q.collection.id===F[me]?.id))){for(let Q of ze)for(let me of[Q.mesh,Q.line])Ae.remove(me),me.geometry.dispose(),me.material.dispose();ze.length=0}for(let Q=0;Q<ze.length;Q++)ze[Q].collection=F[Q];if(ze.length!==F.length)for(;ze.length<F.length;){let Q=F[ze.length],me=new An({color:9431279,transparent:!0,opacity:.075,side:Nt,depthWrite:!1,blending:Wi}),ye=new ct(new So(1,1,48,1,!0),me);ye.visible=!1,Ae.add(ye);let Re=b_([new H,new H],10809343,.5);Re.visible=!1,Ae.add(Re),ze.push({collection:Q,mesh:ye,line:Re})}}Xe();let Te=us(e,v),je=F=>F&&(F.side!=="red"||Te.has(F.id));function j(){let F=ne.filter(O=>O.side==="red"&&je(O));return F.length?F:ne.filter(je)}let Se=pp(g.aspect),_e={...Se},Le="theatre",J=1,le=1,ve=null,Ge=performance.now();g.position.copy(Wt(23,118,3900)),g.lookAt(Wt(13,115));function at(F){Le=["theatre","orbital","surface","globe","director"].includes(F)?F:"theatre",Ge=performance.now(),ve=Le==="surface"?je(C.get(y)?.asset)?y:j()[0]?.id:null,Le==="globe"&&Object.assign(_e,{lat:18,lon:115,range:up(g.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),Le==="orbital"&&Object.assign(_e,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),Le==="theatre"&&Object.assign(_e,pp(g.aspect)),Le==="surface"&&Object.assign(_e,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function ft(F,O=!0){if(F==null){y=null,ve=null;return}if(!je(C.get(F)?.asset))return;if(y=F,!O){ve!==F&&(ve=null);return}ve=F;let Q=C.get(F),me=Xs(Q.asset.route,v);Object.assign(_e,{lat:me.lat,lon:me.lon,targetAlt:me.alt||0,origin:0,range:9,tilt:.43}),Le="focus",Ge=performance.now()}at("theatre");function kt(){i.invalidate(),J=Math.max(1,n.clientWidth),le=Math.max(1,n.clientHeight),s.setSize(J,le,!1),g.aspect=J/le,g.updateProjectionMatrix(),Le==="theatre"&&_e.lon===125&&(_e.range=pp(g.aspect).range),Le==="globe"&&_e.origin===1&&(_e.range=up(g.aspect))}let Vt=new ResizeObserver(kt);Vt.observe(n),kt(),Object.assign(Se,_e);let It=null,nn=null,Oi=!1;function zi(F){Le==="director"&&(Le="focus"),Ge=performance.now();let O=Math.max(wg,_e.range-_e.origin*jn);if(_e.origin=0,_e.range=__(O,F,g.aspect),ve&&_e.range>O){let Q=Math.max(0,1.4-.25*Math.log(Math.max(1,_e.range)));_e.tilt=Math.min(_e.tilt,Q)}}function Ha(F){if(F.button!==0||nn||It?.id===F.pointerId)return;let O={x:F.clientX,y:F.clientY,startX:F.clientX,startY:F.clientY,id:F.pointerId};Oi=!!It,It?nn=O:It=O,r.setPointerCapture(F.pointerId)}function Va(F){if(!It)return;if(nn){let me=F.pointerId===It.id?It:nn;if(me.id!==F.pointerId)return;let ye=me===It?nn:It,Re=Math.max(12,Math.hypot(me.x-ye.x,me.y-ye.y));me.x=F.clientX,me.y=F.clientY;let ke=Math.max(12,Math.hypot(me.x-ye.x,me.y-ye.y));Re!==ke&&zi(Re/ke);return}if(It.id!==F.pointerId)return;let O=F.clientX-It.x,Q=F.clientY-It.y;if(Math.hypot(F.clientX-It.startX,F.clientY-It.startY)>4&&(Oi=!0),Oi)if(Ge=performance.now(),Le==="director"&&(Le="focus"),F.shiftKey||ve&&_e.range<12)_e.heading-=O*.006,_e.tilt=xn(_e.tilt+Q*.006,0,1.4);else{ve=null;let me=xn(_e.range/320,.001,.25);_e.lon-=O*me,_e.lat=xn(_e.lat+Q*me,-85,85)}It.x=F.clientX,It.y=F.clientY}function Un(F){if(It?.id===F.pointerId)It=nn;else if(nn?.id!==F.pointerId)return;if(nn=null,r.hasPointerCapture(F.pointerId)&&r.releasePointerCapture(F.pointerId),!De&&!Oi&&F.type==="pointerup"){let O=r.getBoundingClientRect(),Q=F.clientX-O.left,me=F.clientY-O.top,ye=null,Re=24;for(let ke of C.values())if(ke.screen&&je(ke.asset)){let We=Math.hypot(ke.screen.x-Q,ke.screen.y-me);We<Re&&(ye=ke,Re=We)}ye&&(y=ye.asset.id,t.onSelect?.(y))}}function Vr(F){F.preventDefault();let O=F.deltaMode===1?16:F.deltaMode===2?le:1;F.deltaY&&zi(Math.exp(xn(F.deltaY*O*(F.ctrlKey?.01:.0025),-.28,.28)))}function Ga(){!De&&y&&ft(y)}function Wa(F){if(F.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(F.key)&&(F.preventDefault(),Ge=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(F.key)&&F.stopPropagation();let O=xn(_e.range/50,.02,4);F.key==="ArrowLeft"&&(_e.lon-=O),F.key==="ArrowRight"&&(_e.lon+=O),F.key==="ArrowUp"&&(_e.lat=xn(_e.lat+O,-85,85)),F.key==="ArrowDown"&&(_e.lat=xn(_e.lat-O,-85,85)),F.key==="+"&&zi(.8),F.key==="-"&&zi(1.25),F.key==="Escape"&&at("theatre")}function Qs(F){F.preventDefault(),u=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function qa(){u=!1,i.invalidate(),d&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",Ha),r.addEventListener("pointermove",Va),r.addEventListener("pointerup",Un),r.addEventListener("pointercancel",Un),r.addEventListener("lostpointercapture",Un),r.addEventListener("wheel",Vr,{passive:!1}),r.addEventListener("dblclick",Ga),r.addEventListener("keydown",Wa),r.addEventListener("webglcontextlost",Qs),r.addEventListener("webglcontextrestored",qa);let Ms=new H,er=new H,Xa=new H;function lf(F,O){let Q=Le==="director"?j():[],me=Q.length>0;if(me){let Je=v/1800,Et=Je%1;ve=Q[Math.floor(Je)%Q.length].id,Object.assign(_e,{origin:0,range:13+4*Math.cos(Et*Math.PI),heading:.52+1.9*Et+Math.floor(Je)*2.4,tilt:.74-.27*Math.sin(Et*Math.PI)})}if(ve&&C.has(ve)){let Je=Xs(C.get(ve).asset.route,v);_e.lat=Je.lat,_e.lon=Je.lon,_e.targetAlt=Math.max(.25,Je.alt||0),(me||Se.range<12)&&(Se.lat=Je.lat,Se.lon=Je.lon,Se.targetAlt=_e.targetAlt)}!me&&O.cinematic&&!It&&performance.now()-Ge>5e3&&(_e.heading+=F*.025);let ye=me?1:1-Math.exp(-F*5.4);for(let Je of["lat","range","tilt","targetAlt","origin"])Se[Je]+=(_e[Je]-Se[Je])*ye;let Re=_e.heading-Se.heading;Se.heading+=Math.atan2(Math.sin(Re),Math.cos(Re))*ye;let ke=((_e.lon-Se.lon+180)%360+360)%360-180;Se.lon+=ke*ye;let We=Wt(Se.lat,Se.lon).normalize(),Fe=new H(-Math.sin(Se.lon*Nr),0,-Math.cos(Se.lon*Nr)),Qe=new H().crossVectors(We,Fe).normalize().clone().multiplyScalar(Math.cos(Se.heading)).addScaledVector(Fe,Math.sin(Se.heading));Ms.copy(We).multiplyScalar((jn+Se.targetAlt*Xd)*(1-Se.origin)),er.copy(Ms).addScaledVector(We,Se.range*Math.cos(Se.tilt)).addScaledVector(Qe,-Se.range*Math.sin(Se.tilt)),er.length()<jn+.025&&er.setLength(jn+.025),g.position.copy(er),Xa.copy(We).multiplyScalar(Math.sin(Se.tilt)).addScaledVector(Qe,Math.cos(Se.tilt)).normalize(),g.up.copy(Xa),g.lookAt(Ms),g.updateMatrixWorld(),g.near=.1,g.updateProjectionMatrix()}function tr(F){let O=F.clone().sub(g.position),Q=O.length();O.divideScalar(Q||1);let me=g.position.dot(O),ye=g.position.lengthSq()-jn*jn,Re=me*me-ye;if(Re<0)return!0;let ke=-me-Math.sqrt(Re);return ke<0||ke>Q-.06}function Ss(F){let O=F.clone().project(g);return{x:(O.x+1)*J/2,y:(-O.y+1)*le/2,z:O.z}}function cf(F,O,Q,me){let ye=F.asset.kind==="satellite",Re=ye&&me&&!F.orbit.visible;if(F.trail.visible=Q,F.orbit.visible=ye&&me,!(Q||F.orbit.visible))return;if(!Re&&Math.abs(O-F.lastTrailTime)<(ye?3:15)){if(ye&&Q){let Fe=F.trail.geometry.attributes.position,Be=Fe.count-1,{x:Qe,y:Je,z:Et}=F.p;(Fe.getX(Be)!==Math.fround(Qe)||Fe.getY(Be)!==Math.fround(Je)||Fe.getZ(Be)!==Math.fround(Et))&&(Fe.setXYZ(Be,Qe,Je,Et),Fe.needsUpdate=!0)}return}F.lastTrailTime=O;let ke=ye?1800:F.asset.kind==="aircraft"?3600:18e3,We=F.trail.geometry.attributes.position;for(let Fe=0;Fe<=96;Fe++){let Be=Xs(F.asset.route,Math.max(0,O-ke*(1-Fe/96)));Wt(Be.lat,Be.lon,Math.max(1.5,Be.alt||0),ji),We.setXYZ(Fe,ji.x,ji.y,ji.z)}if(We.needsUpdate=!0,F.orbit.visible){let Fe=F.orbit.geometry.attributes.position;for(let Be=0;Be<=180;Be++){let Qe=Xs(F.asset.route,xn(O-2800+Be/180*5600,0,e.duration||86400));Wt(Qe.lat,Qe.lon,Qe.alt||0,ji),Fe.setXYZ(Be,ji.x,ji.y,ji.z)}Fe.needsUpdate=!0}}function df(F){Xe();for(let O of ze){let Q=O.collection,me=Q.start??Q.t??Q.requested??0,ye=C.get(Q.asset||Q.asset_id)?.asset.sensor,Re=Q.scan_end??Math.min(Q.completed_at??Q.end??me+40,me+(ye==="EO"?20:ye==="SAR"?25:40)),ke=C.get(Q.asset||Q.asset_id),We=(e.pirs||[]).find(Ke=>Ke.id===(Q.pir||Q.pir_id)),Fe=!!ke&&!!We&&!Zt(ke.asset,F)&&F>=me&&F<=Re;if(O.mesh.visible=O.line.visible=Fe,!Fe)continue;let Be=ke.p,Qe=Wt(We.lat,We.lon,1),Je=Be.clone().sub(Qe),Et=Je.length();O.mesh.position.copy(Be).add(Qe).multiplyScalar(.5),O.mesh.quaternion.setFromUnitVectors(m_,Je.normalize()),O.mesh.scale.set(.6,Et,.6);let _t=O.line.geometry.attributes.position;_t.setXYZ(0,Be.x,Be.y,Be.z),_t.setXYZ(1,Qe.x,Qe.y,Qe.z),_t.needsUpdate=!0,O.line.geometry.computeBoundingSphere(),O.mesh.material.opacity=.045+.035*Math.sin((F-me)*.1)**2}}function ff(F,O={}){if(m||u)return;v=xn(Number.isFinite(F)?F:0,0,e.duration||86400);let Q=performance.now(),me=Math.min(.1,Math.max(.001,(Q-_)/1e3));_=Q,S+=(1/me-S)*.035;let ye=O.quality||"high";if(w!==ye&&(w=ye,s.setPixelRatio(Math.min(window.devicePixelRatio||1,w==="low"?1:w==="medium"||w==="balanced"?1.4:1.8)),kt()),q.sunDir.value.copy($s(P,v)),oe.position.copy(q.sunDir.value).multiplyScalar(400),Ue.time.value=v,Te=O.contacts||us(e,v),y&&!je(C.get(y)?.asset)&&(y=null),ve&&!je(C.get(ve)?.asset)&&(ve=null,Le!=="director"&&at("theatre")),lf(me,O),!i.changed(v,Se,y,O))return;let Re=S_(Se.range,M.day==="ready");K.visible=Re>0,K.material.blendAlpha=Re,de.group.visible=Re<1,de.atmosphereFade.value=1-Re,de.clouds.visible=O.weather!==!1,de.opacity.value=.54+.24*zt.smoothstep(Se.range,54,195),Ue.cloudShadow.value=de.clouds.visible?de.opacity.value/.78:0,Ne.visible=O.weather!==!1&&Re>0;for(let{system:Me,area:rt}of Ie)rt.material.uniforms.strength.value=(Me.intensity??.6)*Re;De=X(O.stops,J,le,O.stopPanel?.offsetTop),q.spacing.value=Math.log(Se.range*.078)/Math.log(5),fe.visible=Ae.visible=!O.cinematic;let ke=!De&&O.encounters!==!1?mi(e,null,v):null,We=ke?.event.asset,Fe=0,Be=C.get(We),Qe=Be?Xs(Be.asset.route,v):null,Je=Qe&&Wt(Qe.lat,Qe.lon,Math.max(.25,Qe.alt||0)),Et=p(Je,ke,Se.range),_t;if(Et&&O.labels!==!1&&!O.cinematic&&tr(Et)){let Me=Ss(Et);Me.z>-1&&Me.z<1&&Me.x>0&&Me.x<J&&Me.y>0&&Me.y<le&&(_t=Me,he.style.left=Math.round(Me.x)+"px",he.style.top=Math.round(Me.y)+"px")}he.hidden=!_t;let Ke=({asset:Me})=>Me.id===We?0:Me.side==="blue"?Me.kind==="satellite"?2:1:Me.id===y?3:Me.side==="red"?4:5,Pt=Array.from(C.values()).sort((Me,rt)=>Ke(Me)-Ke(rt)||Me.asset.id.localeCompare(rt.asset.id)),Mt=new Map;for(let Me of G.values())Me.hidden=!0;for(let Me of Pt)if(Zt(Me.asset,v)){let rt=Me.asset.home.id;Mt.has(rt)||Mt.set(rt,[]),Mt.get(rt).push(Me)}let yn=[];for(let[Me,rt]of Mt){let{lat:Bt,lon:Rt}=rt[0].asset.home,Yt=Wt(Bt,Rt,.25),{x:vi,y:Ln,z:Qi}=Ss(Yt);Qi>-1&&Qi<1&&vi>0&&vi<J&&Ln>0&&Ln<le&&tr(Yt)&&yn.push({x:vi,y:Ln,stand:rt,tag:G.get(Me)})}let{slots:Ji,tags:kn,occupied:Ki}=M_(yn,J,le,qh(Se.range),!De&&O.labels!==!1&&!O.cinematic);for(let[Me,{left:rt,top:Bt}]of kn)Me.hidden=!1,Me.style.left=Math.round(rt)+"px",Me.style.top=Math.round(Bt)+"px";for(let Me of Pt){if(!je(Me.asset)){Me.trail.visible=Me.orbit.visible=!1,Me.pin.style.display=Me.label.style.display="none",Me.screen=null;continue}let rt=Zt(Me.asset,v);Me.aircraft&&rt!==Me.parked&&(Me.parked=rt,Me.label.classList.toggle("wf-parked",rt),Me.label.title=(Me.asset.roster?.type||ut(Me.asset))+" \xB7 "+(rt?"Parked at "+Me.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Bt=Xs(Me.asset.route,v);Wt(Bt.lat,Bt.lon,Math.max(.25,Bt.alt||0),Me.p),cf(Me,v,!rt&&Me.asset.side!=="red"&&O.trails!==!1,O.orbits!==!1);let Rt=Ss(Me.p),Yt=Rt.z>-1&&Rt.z<1&&Rt.x>0&&Rt.x<J&&Rt.y>0&&Rt.y<le&&tr(Me.p);if(rt&&Ji.has(Me)&&(Rt.y=Ji.get(Me)),Me.screen=Yt?Rt:null,Me.pin.style.display=Yt?"block":"none",Me.label.style.display="none",!Yt)continue;let vi=Math.round(Rt.x),Ln=Math.round(Rt.y),Qi=12;if(Me.aircraft||Me.fighter){let nr=(Me.fighter?fg:qh)(Se.range),ja=ir=>{let Zp=Xs(Me.asset.route,ir);return Ss(Wt(Zp.lat,Zp.lon,Math.max(.25,Bt.alt||0),ji))},es=rt?-35:$m(ja(v-.5),ja(v+.5));Me.pin.style.width=Me.pin.style.height=nr+"px",Me.pin.style.transform=`translate(${vi-nr/2}px,${Ln-nr/2}px) rotate(${es}deg)`,Qi=nr/2+4}else Me.pin.style.transform=`translate(${vi-4}px,${Ln-4}px) rotate(45deg)`;if(De||O.cinematic||O.labels===!1||Fe>=20)continue;let $p=Me.asset.side==="blue",$a=(rt&&J>550?71:20)+Math.ceil(Me.label.textContent.length*7.5),C1=$p?[0,-26,26,-52,52,-78,78]:[0,26,-26],Ya;for(let nr of C1){for(let ja of[1,-1]){let es=vi+(ja===1?Qi:-Qi-$a),ir=Ln+nr;if(!(es<0||es+$a>J||ir<12||ir>le-12)&&!(_t&&!$p&&Math.abs(es+$a/2-_t.x)<94&&Math.abs(ir-(_t.y-14))<75)&&!$d(Ki,es,es+$a,ir,2)){Ya={left:es,cy:ir,right:es+$a,side:ja,dy:nr};break}}if(Ya)break}if(!Ya)continue;let{left:I1,cy:P1,dy:Yp,side:jp}=Ya;Me.label.style.display="block",Me.label.style.transform="translate("+I1+"px,"+(P1-10)+"px)",Me.label.style.setProperty("--pin-side",jp===1?"0%":"100%"),Me.label.style.setProperty("--pin-line",Math.hypot(Qi,Yp)-(Me.aircraft||Me.fighter?Qi-4:4)+"px"),Me.label.style.setProperty("--pin-angle",Math.atan2(-Yp,-jp*Qi)+"rad"),Ki.push(Ya),Fe++,Me.label.style.opacity=Me.asset.side==="red"||y===Me.asset.id?"1":".91"}we&&we!==Be&&(we.label.classList.remove("wf-airborne"),we.label.textContent=ut(we.asset)),we=Be?.asset.side==="blue"?Be:null,We&&Be?.asset.side==="blue"&&!Be.label.classList.contains("wf-airborne")&&(Be.label.classList.add("wf-airborne"),Be.label.textContent=ut(Be.asset)),k(v,O.coverage!==!1&&!O.cinematic,C,e);for(let Me of ge){let rt=Ss(Me.pos),Bt=!O.cinematic&&O.labels!==!1&&Se.range>9&&Se.range<178&&rt.z<1&&tr(Me.pos),Rt=Me.el.textContent.length*(Me.large?6:4.5);Me.el.style.display=Bt&&!$d(Ki,rt.x-Rt,rt.x+Rt,rt.y)?"block":"none",Bt&&(Me.el.style.left=`${rt.x}px`,Me.el.style.top=`${rt.y}px`)}if(Ne.visible)for(let{system:Me,area:rt}of Ie){let Bt=(Me.lat||0)+(Me.velocity_lat||0)*v/3600,Rt=(Me.lon||0)+(Me.velocity_lon||0)*v/3600;Wt(Bt,Rt,0,rt.position),rt.lookAt(ji.copy(rt.position).multiplyScalar(2))}for(let{pir:Me,group:rt,ring:Bt}of $e)rt.visible=!O.cinematic&&v>=(Me.issued||0)&&v<=(Me.deadline||e.duration||86400),Bt.material.opacity=.23+.1*Math.sin(v*.04);if(Ee.visible=!O.cinematic&&!!C.get(y)?.screen,Ee.visible){let Me=C.get(y);Ee.position.copy(Me.p),Ee.quaternion.copy(g.quaternion),Ee.scale.setScalar(Me.p.distanceTo(g.position)*12/le),Ee.material.opacity=.55+.2*Math.sin(v*.4)}df(v),s.render(a,g)}function D(F){if(m||!F||F.id!==e.id)return!1;e=F,i.invalidate();let O=new Map([...e.assets||[],...e.satellites||[]].map(Q=>[Q.id,Q]));for(let[Q,me]of C)O.has(Q)&&(me.asset=O.get(Q));for(let Q of $e)Q.pir=(e.pirs||[]).find(me=>me.id===Q.pir.id)||Q.pir;return Xe(),!0}function te(){if(m)return;m=!0,Vt.disconnect(),r.removeEventListener("lostpointercapture",Un);for(let[Q,me]of[["pointerdown",Ha],["pointermove",Va],["pointerup",Un],["pointercancel",Un],["wheel",Vr],["dblclick",Ga],["keydown",Wa],["webglcontextlost",Qs],["webglcontextrestored",qa]])r.removeEventListener(Q,me);let F=new Set,O=new Set;for(let Q of[a,o])Q.traverse(me=>{me.geometry&&F.add(me.geometry);for(let ye of Array.isArray(me.material)?me.material:[me.material])ye&&O.add(ye)});for(let Q of F)Q.dispose();for(let Q of O)Q.dispose();for(let Q of E)Q.dispose();s.dispose(),s.forceContextLoss(),r.remove(),x.remove()}function xe(){let F=[ue,fe,Ae,Oe,Ee,Ne,h],O="Coral-Horizon-"+Le+"-"+Math.floor(v)+"s.png";return Bm(s,a,g,O,F)}return{update:ff,resize:kt,setView:at,focus:ft,setPayload:D,destroy:te,saveStill:xe,renderCameraEarth:be,diagnostics:()=>({webgl:!0,contextLost:u,textures:{...M},assets:C.size,collections:ze.length,activeBeams:ze.filter(F=>F.mesh.visible).length,view:Le,selected:y,fps:Math.round(S),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((g.position.length()-jn)/Xd),chartWeight:K.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var ms=n=>gt(n,0,1),Yd=n=>ms(n)**2*(3-2*ms(n));function Mg(n,e){let t=Math.PI/180,i=Math.sin((n.lat-e.lat)*t/2)**2+Math.cos(n.lat*t)*Math.cos(e.lat*t)*Math.sin((n.lon-e.lon)*t/2)**2;return 12742.0176*Math.asin(Math.sqrt(ms(i)))}function C_(n,e,t){let i=1;for(let s of n.weather||[]){let r={lat:gt(s.lat+(s.velocity_lat||0)*t/3600,-89,89),lon:s.lon+(s.velocity_lon||0)*t/3600},a=Mg(e,r)/Math.max(1,s.radius_km);i*=1-ms(s.intensity)*Math.exp(-2*a*a)}return ms(1-i)}var mp=new WeakMap;function I_(n){if(!mp.has(n)){let e=[];for(let t of n.events||[])if(t.kind==="white_inject")for(let i of t.effects||[])i.type==="sensor_quality"&&Number.isFinite(i.value)&&e.push({...i,start:Math.max(t.t,i.start??t.t),end:i.end??t.end??n.duration});mp.set(n,e)}return mp.get(n)}function P_(n,e,t,i,s){let r=1;for(let o of I_(n)){let{asset:l,sensor:c,region:f,pir:d}=o.target||{};s<o.start||s>=o.end||d||l&&l!==e.id||c&&c!==t&&!(e.sensor==="RF"&&c==="RF")||f&&Mg(i,f)>f.radius_km||(o.operation==="set"?r=o.value:o.operation==="add"?r+=o.value:r*=o.value)}let a;for(let o of Li(n))if(!(o.asset!==e.id||o.kind!=="camera_pause")){if(s<(o.start??0))break;if(s<o.t){let l=o.art==="glare",c=o.art==="breakup",f=Math.min(o.t-(o.start??0),l?60:c?35:9),d=Yd(1-(o.t-s)/f);d>0&&(a=l?"glare":"breakup"),r*=1-(l?.82:c?.85:.24)*d;break}s>=o.end&&s<o.end+10&&(r*=1-.35*Yd(1-(s-o.end)/10))}return{interference:ms(1-r),disruption:a}}function Sg(n,e,t,i,s,r=1){let a=fn((t||e).route,s),o=C_(n,a,s),l=Date.parse(n.epoch),c=Number.isFinite(l)?$s(l,s).dot(Wt(a.lat,a.lon).normalize()):1,f=1-Yd((c+.09)/.21),{interference:d,disruption:h}=P_(n,e,i,a,s),p=i==="SAR"?.94-.12*o:(1-.78*o)*(1-.41*f),g=ms((.98+.02*ms(r))*p*(1-.78*d));return{weather:o,interference:d,darkness:f,detail:g,...h?{disruption:h}:{}}}function Eg(n,e,t){if(!n)return 0;let i=e.zoom*Math.max(1,4/(3*t)),s=i*t*.75,r=(h,p)=>Math.max(0,Math.min(1,p)-Math.max(0,h)),a=.5+e.x+(n.left-.5)*i,o=.5+e.y+(n.top-.5)*s,l=(n.right-n.left)*i,c=(n.bottom-n.top)*s;if(l<=0||c<=0)return 0;let f=r(a,a+l)*r(o,o+c)/(l*c),d=Math.max(l,c);return ms(f*(.64+.36*Yd(d/.45)))}var gp=.12,xp=.16,k_=.98*(1-.78*gp)*(1-.41*xp);function Tg({weather:n,darkness:e,interference:t,detail:i,disruption:s},r){return r==="EO"&&n<=gp&&e<=xp&&!t&&!s&&i>=k_}function Ag({weather:n,interference:e,darkness:t,detail:i},s){let r=s==="SAR"?"Monochrome":t>.75?"Night":t>xp?"Twilight":"Daylight",a=n>.7?"Heavy cloud":n>.35?"Cloudy":n>gp?"Haze":"Clear",o=e>.5?"Heavy static":e>.12?"Static":"";return[r,a,o,Math.round(i*100)+"% detail"].filter(Boolean).join(" \xB7 ")}var Rg=new WeakMap,za=n=>Math.max(0,Math.min(1,n)),vp=n=>n*n*(3-2*n);function gs(n){let e=n|0;return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function ll(n,e,t=!1){let i=document.createElement("canvas");return i.width=n,i.height=e,i.getContext("2d",{willReadFrequently:t})}var jd;function L_(){if(jd)return jd;let n=512,e=gs(307),t=Float32Array.from({length:256*256},e);function i(c,f,d){let h=c*d,p=f*d,g=Math.floor(h),x=Math.floor(p),m=vp(h-g),u=vp(p-x),v=d-1,y=g&v,w=g+1&v,_=(x&v)<<8,S=(x+1&v)<<8;return(1-u)*((1-m)*t[_+y]+m*t[_+w])+u*((1-m)*t[S+y]+m*t[S+w])}let s=new Float32Array(n*n);for(let c=0;c<n;c++)for(let f=0;f<n;f++){let d=f/n,h=c/n,p=d+.135*i(d,h,4)+.025*i(d,h,16),g=h+.115*i(d+.5,h,4)+.03*i(d,h+.5,16),x=i(p,g,4)-.5,m=.52;for(let u=8;u<=256;u*=2)x+=(Math.abs(2*i(p,g,u)-1)-.38)*m,m*=.69;s[c*n+f]=x}let r=ll(n,n),a=r.createImageData(n,n),o=a.data,l=(c,f)=>s[(f&511)*n+(c&511)];for(let c=0;c<n;c++)for(let f=0;f<n;f++){let d=l(f,c),h=za(.63+.35*d+.55*(d-l(f-5,c-8))+.28*(l(f+1,c+2)-l(f-1,c-2))),p=4*(c*n+f);o[p]=102+151*h,o[p+1]=125+128*h,o[p+2]=151+101*h,o[p+3]=255*vp(za((d+.21)*1.7))}return r.putImageData(a,0,0),jd=r.canvas,jd}function D_(n,e,t,i,s,r){let a=gs(r),o=Math.max(e,t)/1050;n.strokeStyle="#ddf0fb";for(let l=1;l<=3;l++){n.lineWidth=o*(.45+.34*l),n.globalAlpha=s*(.047+l*.024),n.beginPath();for(let c=0;c<950/l;c++){let f=o*l*(180+130*a()),d=(a()+i*f*.24/(e+45))%1*(e+45)-20,h=(a()+i*f/(t+70))%1*(t+70)-60,p=f*.045;n.moveTo(d,h),n.lineTo(d+p*.24,h+p)}n.stroke()}}function N_(n,e,t,i,s,r,a,o,l,c,f){if(r<.01)return;let d=gs(a),h=r*r;n.fillStyle="#14293c",n.globalAlpha=.43*h,n.fillRect(0,0,t,i);let p=Math.min(1,640/Math.max(t,i)),g=Math.max(1,Math.round(t*p)),x=Math.max(1,Math.round(i*p)),m=e.sky;(!m||m.canvas.width!==g||m.canvas.height!==x)&&(e.sky=m=ll(g,x),m.fillStyle=m.createPattern(L_(),"repeat")),m.clearRect(0,0,g,x);function u(y,w,_){let S=(d()+s*y)%1,A=(d()+s*y*.23)%1;m.save(),m.globalAlpha=_,m.scale(g/t,x/i),m.translate(o,l),m.scale(c/512,c*w/512),m.rotate(-.24),m.translate(512*S,512*A),m.fillRect(-1024,-1024,3072,3072),m.restore()}u(.009,.73,.8*r),u(.016,1.15,.9*h),u(.028,.41,.48*r),f&&(m.save(),m.globalCompositeOperation="source-atop",m.fillStyle="#102037",m.globalAlpha=.83*f,m.fillRect(0,0,g,x),m.restore()),n.globalAlpha=1,n.drawImage(m.canvas,0,0,t,i);let v=n.createLinearGradient(0,0,t*.23,i);v.addColorStop(0,"#e3eef0"),v.addColorStop(1,"#546d83"),n.globalAlpha=(.18*r+.13*h)*(1-.75*f),n.fillStyle=v,n.fillRect(0,0,t,i),r>.4&&D_(n,t,i,s,(r-.4)/.6,a)}var Zd;function F_(n,e,t,i,s,r,a,o){if(!Zd){let u=gs(101);Zd=Float32Array.from({length:65536},()=>{let v=u();return v*v*v})}let l=Math.min(1,1280/i,1024/s),c=Math.max(1,Math.round(i*l)),f=Math.max(1,Math.round(s*l)),d=e.film;(!d||d.canvas.width!==c||d.canvas.height!==f)&&(e.film=d=ll(c,f,!0),e.tones=new Uint8Array(c*f)),d.globalCompositeOperation="copy",d.drawImage(t,...r,0,0,c,f);let h=d.getImageData(0,0,c,f),p=h.data,g=e.tones,x=[],m=Math.imul(Math.floor(a*12),40503);for(let u=0;u<g.length;u++){let v=u*4;g[u]=p[v]*6+p[v+1]+p[v+2]>>3}for(let u=0;u<f;u++){let v=u*c,y=u%3?1:.91,w=o+Math.imul(u,38557);for(let _=0;_<c;_++){let S=v+_,A=S*4,P=g[S],M=Math.abs(P-g[_>1?S-2:S])+Math.abs(P-g[u>1?S-2*c:S]),E=Zd[w+_&65535],I=Zd[m+S&65535],T=Math.max(2,P*.96-24)+Math.min(164,M*1.14),R=y*(T*(.51+1.45*E+.56*I)+27*E+11*I);E>.995&&I>.84&&R>295&&x.push(_,u),p[A]=p[A+1]=p[A+2]=R,p[A+3]=255}}d.putImageData(h,0,0),n.drawImage(d.canvas,0,0,i,s),n.save(),n.scale(i/c,s/f),n.fillStyle="#ffffff95";for(let u=0;u<x.length;u+=2)n.fillRect(x[u]-3,x[u+1],7,1),n.fillRect(x[u],x[u+1]-1,1,3);n.restore()}function U_(n,e,t,i,s){let r=.04+.96*s*s,a=Math.max(1,Math.round(t*r)),o=Math.max(1,Math.round(i*r)),l=n.small??(n.small=ll(a,o));return l.canvas.width!==a&&(l.canvas.width=a),l.canvas.height!==o&&(l.canvas.height=o),l.globalCompositeOperation="copy",l.imageSmoothingQuality="high",l.drawImage(e,0,0,a,o),l.canvas}function yp(n,e,t,i,s,r,a,o,l=!0){if(!a&&!o)return;let c=256;if(!e.snow){let g=ll(c,c),x=g.createImageData(c,c),m=gs(723);for(let u=0;u<x.data.length;u+=4){let v=255*m();x.data[u]=x.data[u+1]=x.data[u+2]=v,x.data[u+3]=255}g.putImageData(x,0,0),e.snow=n.createPattern(g.canvas,"repeat")}let f=gs(r^Math.imul(Math.floor(s*14),40503)),d=Math.floor(c*f()),h=Math.floor(c*f());n.save(),n.translate(-d,-h),n.fillStyle=e.snow,n.globalAlpha=.055*o+.52*a,n.fillRect(d,h,t,i);let p=gs(r);for(let g=0;l&&g<12*a;g++){let x=(p()+s*(.035+.06*p()))%1,m=1+Math.floor(i*a*.06*p()**3);n.globalAlpha=a*(.3+.65*p()),n.fillRect(d,h+Math.floor(x*(i+m))-m,t,m)}n.restore()}function O_(n,e,t,i,s,r,a){let o=gs(s),l=i*.056+o()*Math.PI*2,c=o()<.5?-1:1,f=e*(.5+c*(.365+.066*Math.sin(l))),d=t*(.26+.122*Math.cos(l*.81)),h=Math.min(e,t);n.save(),n.globalCompositeOperation="screen";function p(g,x,m,u,v){let y=n.createRadialGradient(g,x,0,g,x,m);for(let[w,_]of v)y.addColorStop(w,a?"#ffffff"+_.slice(7):_);n.fillStyle=y,n.globalAlpha=u*r,n.fillRect(g-m,x-m,2*m,2*m)}p(f,d,.64*Math.hypot(e,t),.94,[[0,"#fffffaff"],[.06,"#fff9dfee"],[.23,"#ffdfb498"],[.54,"#ffab7839"],[1,"#ef725400"]]);for(let[g,x,m]of[[1.39,.038,"#ffe2bb"],[1.86,.105,"#8bdfea"]])p(f+(.5*e-f)*g,d+(.5*t-d)*g,x*h,.18,[[0,m+"63"],[.75,m+"29"],[.88,m+"93"],[1,m+"00"]]);n.translate(f,d),n.rotate(c*.086),n.scale(1,.024),p(0,0,e*.59,.75,[[0,"#fffffaff"],[.21,"#fff3caca"],[1,"#ffc89600"]]),n.restore()}function z_(n,e,t,i,s,r,a){let o=gs(s);n.save();for(let l=0;l<5;l++){let c=i*(.54+.42*o())+o()*Math.PI*2,f=e*(.075+.38*o()),d=t*(.082+.19*l+.04*o()+.013*Math.sin(c)),h=e*(.23+.21*o()),p=Math.max(1,t*(.005+.012*o())),g=e*(.022+.044*o())*(l%2?-1:1),x=r*(.69+.23*Math.cos(c));n.globalAlpha=x,n.drawImage(n.canvas,f,d,h,p,f+g,d,h,p);let m=Math.max(1,t/600);n.fillStyle=a?"#171717":"#061526",n.fillRect(f-g,d+p,h*.83,m*2),n.fillStyle=a?"#eeeeee":"#c9f5ff",n.globalAlpha=x*.74,n.fillRect(f+g,d-m,h*.35,m),n.fillRect(f+g+h*.43,d-m,h*.12,m),n.fillRect(f+h*.62,d+p+m*3,h*.46,m)}n.restore()}function Cg(n,e,{mode:t="EO",t:i=0,weather:s=0,zoom:r=1,x:a=0,y:o=0,seed:l=0,detail:c=1,interference:f=0,darkness:d=0,disruption:h,optical:p=!1}={}){let{width:g,height:x}=n.canvas,m=e.videoWidth||e.width,u=e.videoHeight||e.height;if(!g||!x||!m||!u)return;let v=Rg.get(n);v||Rg.set(n,v={});let y=Math.max(g/m,x/u),w=y*Math.min(6,Math.max(1,r)),_=m*w,S=u*w,A=Math.min(0,Math.max(g-_,(g-_)/2+g*a)),P=Math.min(0,Math.max(x-S,(x-S)/2+x*o));d=t==="SAR"?0:za(d);let M=!p&&c<.965?U_(v,e,m,u,za(c)):e,E=(M.videoWidth||M.width)/_,I=(M.videoHeight||M.height)/S,T=p?[(m-g/y)/2,(u-x/y)/2,g/y,x/y]:[-A*E,-P*I,g*E,x*I];n.save(),n.resetTransform(),n.globalAlpha=1,n.globalCompositeOperation="source-over",n.imageSmoothingEnabled=!0,t==="SAR"?F_(n,v,M,g,x,T,i,l):(n.globalCompositeOperation="copy",n.drawImage(M,...T,0,0,g,x),n.globalCompositeOperation="source-over",N_(n,v,g,x,i,za(s),l,A,P,_,d),n.globalAlpha=1);let R=za(f);R&&h==="glare"?(O_(n,g,x,i,l,R,t==="SAR"),yp(n,v,g,x,i,l,.06*R,d,!1)):R&&h==="breakup"?(z_(n,g,x,i,l,R*(2-R),t==="SAR"),yp(n,v,g,x,i,l,.58*R,d,!1)):yp(n,v,g,x,i,l,R,d),n.restore()}var B_={assign:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},Zi=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${B_[n]}"/></svg>`,In=(n,e,t=Zi(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function Ig(n,{source:e,sourceAsset:t,mode:i,shots:s=0,initialFraming:r,onExit:a,onShutter:o,onCycle:l,onTime:c,onSource:f,onMode:d,onEarth:h,onAssign:p}){let g=i==="EO"?"Switch to SAR":"Switch to EO",x=document.activeElement,m=document.createElement("section");m.className="wf-camera",m.tabIndex=-1,m.setAttribute("role","dialog"),m.setAttribute("aria-modal","true"),m.setAttribute("aria-label","Photo viewfinder"),m.innerHTML=`
    <canvas aria-label="Camera preview. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-bar">
      ${In("exit","Back to globe (Esc)",Zi("exit")+"<span>Map</span>")}
      ${In("source","Choose another camera","<b></b><span></span>"+Zi("source"))}
      ${d?In("mode",g,g):""}
      ${h?In("earth","View Earth through camera",Zi("earth")+"<span>Earth</span>"):""}
      ${p?In("assign","Assign PIR",Zi("assign")+"<span>Assign</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-assignment" hidden>
      <div class="cam-flight"></div>
      <div class="cam-requirement" role="status" hidden></div>
    </div>
    <div class="cam-countdown" role="timer" aria-live="off" hidden>FEED LOSS IN <strong></strong></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${In("slower","Slower playback")}
      ${In("toggle","Play (P)",Zi("play"))}
      ${In("faster","Faster playback")}
      <span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${In("plus","Zoom in (+)")}
      <div class="cam-scale">
        <input type="range" min="1" max="6" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical">
      </div>
      <span></span>
      ${In("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Subjects">
      <div class="cam-glass">${In("prev","Previous subject (\u2190)")}${In("next","Next subject (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${In("grid","Composition grid (G)")}
      ${In("shutter","Take photo (Space)","<i></i>")}
      ${In("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${Zi("film")}<span></span></div>
    <div class="cam-empty" hidden>
      ${Zi("iris")}
      <h2>No subjects in view</h2>
      <p></p>
      ${In("switch","Switch cameras","Switch cameras"+Zi("source"))}
    </div>
    <div class="cam-flash"></div>`;let u=X=>m.querySelector(X),v=Object.fromEntries([...m.querySelectorAll("button")].map(X=>[X.dataset.action,X])),y=u("canvas"),w=y.getContext("2d",{alpha:!1}),_=u("input"),S=u(".cam-grid"),A=u(".cam-empty"),P=u(".cam-hint"),M=u(".cam-scale"),E=u(".cam-countdown"),I=u(".cam-countdown strong"),T=u(".cam-assignment"),R=u(".cam-flight"),U=u(".cam-requirement"),L=(X,ne)=>{X.textContent!==ne&&(X.textContent=ne)},B=u("[data-action=source] span"),N=Ut(t)?Dn(t):null;N&&(B.dataset.flight=N+" \xB7 "+t.roster.type.split(" ")[0]);let V=N?[e,N,t.roster.type].join(" \xB7 "):e;v.source.title=V+" \xB7 Choose another camera",v.source.setAttribute("aria-label",v.source.title),L(u("[data-action=source] b"),i),L(B,e),v.mode&&(v.mode.dataset.filter=i==="EO"?"SAR":"EO"),v.grid.setAttribute("aria-pressed","false"),n.append(m);let ae=new Map,re=window.matchMedia("(pointer:coarse)").matches,ie={frame:null,t:0,weather:0,available:0,playing:!1,rate:1,shots:s},ee=1,ce=0,Pe=0,Ue=!1,de=()=>ie.overview?ie.earthZoom:ee;function be(){if(!ie.frame)return;let{frame:X,t:ne,conditions:ue,seed:k,overview:C}=ie,G=C?{zoom:1,x:0,y:0}:{zoom:ee,x:ce,y:Pe},fe=C&&!ie.inTransit?(ue?.weather||0)*gt((ie.earthZoom-1.5)/2,0,1):ue?.weather,we=typeof X=="function",he=we?X({...G,aspect:y.width/y.height}):X;Cg(w,he,{mode:i,t:ne,seed:k,...ue,weather:fe,...G,optical:we})}function $(){let X=m.clientWidth,ne=m.clientHeight;if(!X||!ne)return;let ue=Math.min(window.devicePixelRatio||1,Math.sqrt(2073600/(X*ne)));y.width=Math.round(X*ue),y.height=Math.round(ne*ue),be()}function q(){let X=ie.overview;v.shutter.disabled=!!ie.inTransit||!ie.frame||!X&&(!ie.available||ee<1.5);let ne=X&&!ie.inTransit?"Save Earth PNG (Space)":"Take photo (Space)";v.shutter.title=ne,v.shutter.setAttribute("aria-label",ne);let ue=re?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Space to shoot";L(P,ie.inTransit&&ie.flight?.arrived?"No subjects \xB7 Change speed or camera":ie.inTransit?"Camera follows the flight":X?"Shutter saves Earth as a PNG":ie.available?ee<1.5?"Zoom to 1.5\xD7 to take a photo":ue:"")}function K(){q();let X=de(),ne=ie.overview?16:6;v.minus.disabled=X<=1,v.plus.disabled=X>=ne;let ue=!ie.overview&&X<1.5?Math.min(X,1.4):X;L(u(".cam-zoom span"),ue.toFixed(1)+"\xD7"),_.max=String(ne),_.value=ue.toFixed(1),M.style.setProperty("--level",(X-1)/(ne-1)*100+"%"),y.classList.toggle("can-pan",!ie.overview&&ee>1)}function oe(X){if(Ue)return;if(X.mode&&X.mode!==i){i=X.mode,L(u("[data-action=source] b"),i);let Te=i==="EO"?"Switch to SAR":"Switch to EO";v.mode&&(v.mode.title=Te,v.mode.dataset.filter=i==="EO"?"SAR":"EO",v.mode.setAttribute("aria-label",Te),L(v.mode,Te))}let ne=ie.playing,ue=ie.overview,k=de();ie={...ie,...X};let{alias:C,t:G,rate:fe,playing:we,available:he,frame:Ne,secondsLeft:Ie,interruption:Oe}=ie,$e=ie.overview,Ee=ie.inTransit,Ae=ie.flight,ze=Ae&&!Ae.arrived;if(T.hidden=!Ae||!Ne,T.hidden||L(R,(Ae.pirId?Ae.pirId+" \xB7 ":"")+(ze?"To "+Ae.name+" \xB7 "+tt(Math.ceil(Ae.eta-G))+" left":"Circling "+Ae.name)),U.hidden=T.hidden||!ie.rule,!U.hidden){let{modes:Te,minimum:je}=ie.rule,j=!Te.includes(i),Se=Te.map(Le=>Le==="EO"?"EO color":"SAR monochrome").join(" or "),_e=j?d?"Try ":"Choose a camera with ":"";U.dataset.mismatch=String(j),L(U,Se?_e+Se+" \xB7 Min. "+Math.round(je*100)+"% quality":"This PIR does not accept photos.")}if(v.assign&&(v.assign.hidden=!!ie.interruption?.untilClose),m.classList.toggle("is-wide",!!$e),v.earth){let Te=!$e||Ee?"Earth":he?"Contact":p?"Transit":"Earth",je=Te==="Earth"?"View Earth through camera":Te==="Contact"?"Frame contact":"Return to transit";v.earth.title=je,v.earth.setAttribute("aria-label",je),v.earth.hidden=!Ne,v.earth.disabled=!!$e&&!he&&!p,L(u("[data-action=earth] span"),Te)}if(L(u(".cam-condition"),Ne&&ie.conditions?Ag(ie.conditions,i):""),E.hidden=!(Ie>0),E.hidden||L(I,Pa(Ie)),m.classList.toggle("is-waiting",!Ne),m.classList.toggle("is-playing",!!we),A.hidden=!!Ne,v.switch.hidden=!!Ne||!f,m.dataset.effect=Oe?.art||"",L(u(".cam-empty h2"),Oe?.title||"No subjects in view"),Oe){let Te=Pa(Oe.end-G);L(u(".cam-empty p"),Oe.untilClose?Oe.detail:Oe.detail+"  \xB7  Returns "+tt(Oe.end)+"Z  \xB7  "+Te+" left")}else L(u(".cam-empty p"),"Use the time controls to change playback speed.");if(L(u(".cam-clock small"),we?"Live":"Paused"),L(u(".cam-clock time"),tt(G)+" UTC"),L(u(".cam-time span"),fe+"\xD7"),ne!==we){let Te=we?"Pause (P)":"Play (P)";v.toggle.title=Te,v.toggle.setAttribute("aria-label",Te),v.toggle.innerHTML=Zi(we?"pause":"play")}let Xe=he===1?"1 subject":he+" subjects";L(u(".cam-subject small"),Ee?Ae?.arrived?"On station":"Transit":$e?"Earth view":Xe),L(u(".cam-subject strong"),$e?Xe:he?C||"Unidentified subject":"No subject"),L(u(".cam-count span"),ie.shots===1?"1 photo":ie.shots+" photos"),v.prev.disabled=v.next.disabled=!Ne||he<($e?1:2),$e!==ue||k!==de()?K():q(),(!Ne||$e!==ue)&&ae.clear(),be()}function Y(X,ne,ue){if(ie.overview){h(X);return}ee=Number.isFinite(X)?gt(X,1,6):1;let k=Math.min(.42,(ee-1)/2);ce=Number.isFinite(ne)?gt(ne,-k,k):0,Pe=Number.isFinite(ue)?gt(ue,-k,k):0,K(),be()}function se(X,ne=0,ue=0){if(ie.overview){h(X);return}let k=gt(X,1,6)/ee;Y(X,ne+(ce-ne)*k,ue+(Pe-ue)*k)}function W(){v.shutter.disabled||(window.matchMedia("(prefers-reduced-motion: reduce)").matches||u(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),o(y,{zoom:ee,x:ce,y:Pe}))}let Z={exit:a,assign:p,source:f,switch:f,mode:d,earth:()=>h(),shutter:W,prev:()=>l(-1),next:()=>l(1),toggle:()=>c("toggle"),slower:()=>c("slower"),faster:()=>c("faster"),reset:()=>Y(1,0,0),plus:()=>se(Math.round((de()+(ie.overview?1:.5))*10)/10),minus:()=>se(Math.round((de()-(ie.overview?1:.5))*10)/10),grid:()=>{S.hidden=!S.hidden,v.grid.setAttribute("aria-pressed",String(!S.hidden))}};m.addEventListener("click",X=>{let ne=X.target.closest("button");!ne||ne.hidden||ne.disabled||(X.detail&&m.focus({preventScroll:!0}),Z[ne.dataset.action]())}),_.addEventListener("input",()=>se(_.valueAsNumber)),y.addEventListener("wheel",X=>{X.preventDefault();let ne=y.getBoundingClientRect(),ue=X.deltaY*(X.deltaMode===1?16:X.deltaMode===2?ne.height:1);se(de()*Math.exp(-ue*.003),(X.clientX-ne.left)/ne.width-.5,(X.clientY-ne.top)/ne.height-.5)},{passive:!1}),y.addEventListener("pointerdown",X=>{X.button!==0||ae.size>=2||(m.focus({preventScroll:!0}),y.setPointerCapture(X.pointerId),ae.set(X.pointerId,X))});let pe=()=>{let[X,ne=X]=ae.values();return{cx:(X.clientX+ne.clientX)/2,cy:(X.clientY+ne.clientY)/2,distance:Math.hypot(X.clientX-ne.clientX,X.clientY-ne.clientY)}};y.addEventListener("pointermove",X=>{if(!ae.has(X.pointerId))return;let ne=pe();ae.set(X.pointerId,X);let ue=pe(),k=y.getBoundingClientRect();if(ie.overview){ne.distance>1&&se(ie.earthZoom*ue.distance/ne.distance);return}let C=ne.distance>1?gt(ee*ue.distance/ne.distance,1,6):ee,G=(ne.cx-k.left)/k.width-.5,fe=(ne.cy-k.top)/k.height-.5;Y(C,G+(ce-G)*C/ee+(ue.cx-ne.cx)/k.width,fe+(Pe-fe)*C/ee+(ue.cy-ne.cy)/k.height)});for(let X of["pointerup","pointercancel","lostpointercapture"])y.addEventListener(X,ne=>ae.delete(ne.pointerId));function ge(X){if(X.target!==window&&X.target!==document.body&&X.target!==document&&!m.contains(X.target)||(X.stopPropagation(),X.metaKey||X.altKey||X.ctrlKey))return;if(X.key==="Tab"){let k=[...m.querySelectorAll("button:enabled,input")].filter(G=>G.getClientRects().length),C=k.indexOf(document.activeElement);X.preventDefault(),k[C<0?X.shiftKey?k.length-1:0:(C+(X.shiftKey?-1:1)+k.length)%k.length]?.focus();return}if(X.key===" "&&X.target.tagName==="BUTTON"||X.target===_&&X.key.startsWith("Arrow"))return;if(X.shiftKey&&!ie.overview&&ie.frame&&X.key.startsWith("Arrow")){X.preventDefault();let k=+(X.key==="ArrowRight")-+(X.key==="ArrowLeft"),C=+(X.key==="ArrowDown")-+(X.key==="ArrowUp");Y(ee,ce+k*.025,Pe+C*.025);return}let ne={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[X.key.toLowerCase()];if(!ne)return;X.preventDefault();let ue=v[ne];ue.disabled||!ue.getClientRects().length||X.repeat&&!["plus","minus"].includes(ne)||Z[ne]()}let z=new ResizeObserver($);z.observe(m),$(),Y(r?.zoom,r?.x,r?.y),oe({}),m.focus({preventScroll:!0}),window.addEventListener("keydown",ge,!0);function De(){if(Ue)return;Ue=!0,z.disconnect(),window.removeEventListener("keydown",ge,!0),ae.clear();let X=m.contains(document.activeElement);m.remove(),X&&x?.isConnected&&x.focus({preventScroll:!0})}return{update:oe,dispose:De}}function wp(n,e,t,i,s=.5){let r=n%96*Math.PI/48,a=r-(t?.69:1.18)+(s-.5)*Math.PI*2,o=e?76+3*Math.sin(r):(t?43:i?49:40)+5*Math.sin(r+s*5);return{azimuth:a,elevation:o*Math.PI/180}}var bp=["Top","Right","Bottom","Left"];function Pg(n,e){let{azimuth:t,elevation:i}=wp(n,e,!0),s=-Math.sin(t),r=-Math.sin(i)*Math.cos(t),a=[r,s,-r,-s],o=Math.max(...a),l=[0,1,2,3].filter(c=>a[c]>=.78*o);return{featureIndex:a.indexOf(o),accepted:l}}function kg({face:n,box:e,rod:t,lamps:i,shade:s}){let p=[-1,1],g=[[-1.96,.43,.23,.04],[-1.81,.55,.11,.018],[-1.55,.604,.03,0],[-1.21,.63,0,0],[-.79,.63,0,0],[-.37,.63,0,0],[.05,.63,0,0],[.47,.63,0,0],[.88,.61,-.02,.018],[1.24,.542,-.045,.054],[1.55,.421,-.085,.099],[1.8,.265,-.169,.16],[1.96,.108,-.244,.204],[2.035,.014,-.285,.218]],x=[[.48,.48,1,6959145],[.54,.72,.85,8467498],[.66,.89,.63,9911857],[.805,.967,.42,11553846],[.884,.989,.31,2503479],[.934,1,.25,5399145],[1.095,1,.12,6386041],[1.242,1,0,2503479],[1.286,1.015,0,10069410]],m=g.map(([I,T,R,U])=>x.map(([L,B,N])=>[I+R*N,L+U*(1-N),T*B])),u=([I,T,R])=>[I,T,-R],v=(I,T,R)=>I.map((U,L)=>U+(T[L]-U)*R);for(let I of p){let T=I===1?m:m.map(L=>L.map(u)),R=(L,B,N,V,ae)=>I===1?n(L,B,N,V,ae):n(L,N,B,ae,V);for(let L=1;L<T.length;L++){let B=T[L-1],N=T[L];for(let re=1;re<x.length;re++){let ee=function(ce,Pe,Ue,de,be,$=.002){function q(K,oe){let Y=v(v(B[re-1],N[re-1],K),v(B[re],N[re],K),oe);return Y[2]+=I*$,Y}R(ce,q(Pe,Ue),q(Pe+de,Ue),q(Pe+de,Ue+be),q(Pe,Ue+be))},ie=x[re-1][3];if(R(ie+L%3*131586,B[re-1],N[re-1],N[re],B[re]),!(re<3||re===5||re===8)&&(ee(4341048,0,0,.018,1),ee(re<5?7484201:4412508,0,0,1,.045),(L+3*re+I)%7===0&&L<11&&(ee(4538172,.13,.1,.72,.78,.005),ee(re<5?12279876:9016466,.15,.14,.68,.7,.008),ee(10858412,.15,.81,.68,.035,.01)),re===7&&L<12)){let ce=.13+L*7%11*.058;ee(8671549,ce,.35,.04,.65,.005),ee(9921611,ce+.05,.71,.028,.29,.005),ee(2503479,.29,.67,.31,.18,.009)}}let V=B.at(-1),ae=N.at(-1);t(2503479,V,ae,.022,.022,6),(L%2||L>8)&&t(10858412,V,[V[0],V[1]+.139,V[2]],.009,.009,5);for(let re of[.075,.14])t(re>.1?14211530:10858412,[V[0],V[1]+re,V[2]],[ae[0],ae[1]+re,ae[2]],.007,.007,5);I===1&&(n(6911607,u(V),V,ae,u(ae)),n(2503479,B[0],u(B[0]),u(N[0]),N[0]))}let U=I===1?T.at(-1):T[0];for(let L=1;L<U.length;L++)n(x[L-1][3],U[L-1],u(U[L-1]),u(U[L]),U[L])}e(14211530,.32,1.475,0,1.22,.38,.802),e(5399145,.32,1.325,0,1.24,.078,.817),e(2503479,.39,1.665,0,1.24,.048,.974),e(14211530,.39,1.7,0,1.25,.041,.982);function y(I,T,R,U){return[[T,I,-R+.119],[T,I,R-.119],[T-.119,I,R],[U+.071,I,R],[U,I,R-.071],[U,I,-R+.071],[U+.071,I,-R],[T-.119,I,-R]]}let w=y(1.718,.884,.361,-.026),_=y(1.803,.884,.361,-.026),S=y(1.974,.956,.397,-.048),A=y(1.974,1.017,.449,-.094),P=y(2.014,1.017,.449,-.094),M=y(2.029,1.008,.44,-.085),E=[4,1,5,1,4,1,5,1];for(let I=0;I<8;I++){let T=(I+1)%8;for(let[U,L,B]of[[w,_,14211530],[S,A,2503479],[A,P,14211530],[P,M,10858412]])n(B,U[I],L[I],L[T],U[T]);n(7832705,[.45,2.029,0],M[T],M[I]),t(14211530,M[I],M[T],.011,.011,5);let R=(U,L)=>v(v(_[I],_[T],U),v(S[I],S[T],U),L);for(let U=0;U<E[I];U++){let L=(B,N)=>R((U+B)/E[I],N);if(n([2638672,3166300,2178377][(I+U)%3],L(0,0),L(0,1),L(1,1),L(1,0)),t(14211530,L(0,0),L(0,1),.011,.011,5),t(2503479,L(.083,0),L(.083,1),.005,.005,4),I===0){let B=(N,V)=>{let ae=L(N,V);return ae[0]+=.006,ae};t(2503479,B(.3,.98),B(.62,.42),.005,.005,4),t(2503479,B(.43,.12),B(.78,.7),.006,.006,4)}}t(5399145,_[I],_[T],.012,.012,5),t(2503479,S[I],S[T],.014,.014,5)}e(5266521,.171,2.033,0,.425,.006,.176);for(let I=0;I<6;I++)e(9145726,.012+I*.048,2.038,0,.012,.005,.16);e(2503479,.654,2.046,0,.308,.036,.256),e(11646377,.654,2.07,0,.294,.021,.239);for(let I of p){e(5399145,.654+I*.112,2.087,.114,.047,.016,.033),e(10858412,.654+I*.038,2.095,-.065,.013,.032,.016);let T=I>0?.106:.236,R=I*.35;t(5399145,[T,2.029,R],[T,2.066,R],.034,.027),t(14211530,[T,2.066,R],[T-.025,2.323+I*.058,R],.009,.003,5),t(2503479,[T,2.04,R],[.364,2.04,I*.154],.007,.007,5),t(10858412,[.364,2.04,I*.154],[.364,2.235,0],.01,.01,5);let U=I>0?.58:.73;t(2503479,[U,2.027,I*.266],[U,2.09,I*.266],.052,.049,10),t(14211530,[U,2.086,I*.266],[U,2.11,I*.266],.073,.048,10);for(let L of[.1,.53,.886])t(10858412,[L,1.72,I*.479],[L,1.854,I*.479],.008,.008,5);t(10858412,[.1,1.854,I*.479],[.886,1.854,I*.479],.009,.009,5),e(5399145,.326,2.05,I*.302,.131,.04,.112);for(let L=-2;L<=2;L++)e(10858412,.326+L*.023,2.077,I*.302,.013,.016,.105);e(5399145,-.094,1.478,I*.407,.186,.292,.019),e(10858412,-.094,1.477,I*.42,.152,.26,.014),e(2111301,-.094,1.532,I*.43,.101,.089,.01),e(15181109,-.04,1.444,I*.438,.044,.012,.019),i.box(16763526,-.092,1.613,I*.438,.083,.025,.038);for(let L of[.21,.43,.65])t(10858412,[L,1.51,I*.4],[L,1.51,I*.42],.07,.07,10),t(2111301,[L,1.51,I*.418],[L,1.51,I*.43],.052,.052,10);e(15181109,-.414,1.599,I*.257,.21,.62,.205);for(let L=0;L<5;L++)e(5399145,-.414,1.695+L*.035,I*.363,.168,.017,.012);t(2503479,[-.414,1.903,I*.257],[-.443,2.042,I*.257],.079,.072,10);for(let L of[-1.64,-.83,.74,1.38]){let B=L>1?1.366:1.29,N=I*(L>1?.324:.462);e(5399145,L,B,N,.198,.032,.125);for(let V of[-.054,.054])t(2503479,[L+V,B,N],[L+V,B+.088,N],.031),t(5399145,[L+V,B+.083,N],[L+V,B+.101,N],.044)}}t(10858412,[.616,2.109,-.065],[.692,2.109,-.065],.008,.008,5);for(let I of p)t(10858412,[-.137,1.721,I*.081],[-.092,2.06,I*.081],.01,.01,5);for(let I=0;I<5;I++){let T=-.129+I*.009,R=1.78+I*.064;t(5399145,[T,R,-.081],[T,R,.081],.008,.008,5)}e(2503479,1.34,1.367,0,.38,.082,.367,0,0,.133);for(let I of p){let T=I*.103;t(5399145,[1.336,1.38,T],[1.336,1.444,T],.088,.088,10);for(let R=0;R<4;R++){let U=1.444+R*.018;t(9929829,[1.336,U,T],[1.336,U+.015,T],.071,.071,10)}t(15181109,[1.336,1.513,T],[1.336,1.531,T],.087,.087,12),t(5399145,[1.336,1.531,T],[1.336,1.549,T],.033)}e(2503479,-1.467,1.307,0,.625,.06,.686),e(10858412,-1.467,1.349,0,.596,.04,.647);for(let I=-3;I<=3;I++)e(5399145,-1.467+I*.073,1.375,0,.027,.022,.598);for(let I of p)e(5399145,-.891,1.373,I*.211,.27,.167,.048),t(15181109,[-.891,1.462,I*.144],[-.891,1.462,I*.185],.161,.161,16);t(2503479,[-.891,1.462,-.144],[-.891,1.462,.144],.117,.117,16);for(let I=-4;I<=4;I++)t(7695189,[-.891,1.462,I*.03-.01],[-.891,1.462,I*.03+.01],.121,.121,12);t(10858412,[.364,2.029,0],[.364,2.318,0],.024,.016),t(5399145,[.364,2.029,0],[.364,2.087,0],.05,.039),t(14211530,[.364,2.318,-.178],[.364,2.318,.178],.023),i.box(16755781,.364,2.367,0,.044,.061,.044);for(let I of p){let T=I>0?-1.54:-1.18,R=I*.93,U=.65;s(T+.975,R,1.36,.272,.48),e(5399145,T+.975,.752,R,2.03,.048,.289),e(15181109,T+.975,.794,R+I*.144,2.03,.062,.017);for(let L=0;L<4;L++){let B=T+U*L;for(let V of p){let ae=R+V*.132;e(2503479,B,.264,ae,.099,.048,.093),t(10858412,[B,.265,ae],[B,V===I?1.131:.804,ae],.015,.015,6)}let N=R+I*.132;if(L<3)for(let V of[.298,.727])t(10858412,[B,V,N],[B+U,1.025-V,N],.01,.01,5)}for(let L of[.96,1.113])t(15181109,[T,L,R+I*.132],[T+1.95,L,R+I*.132],.013,.013,6);for(let L of[-.078,.078])t(10858412,[T-.24,.25,R+L],[T,.82,R+L],.013);for(let L=1;L<=5;L++)t(10858412,[T-.24+L*.04,.25+L*.095,R-.078],[T-.24+L*.04,.25+L*.095,R+.078],.011);e(12210478,T+.35,.862,R,.23,.17,.162),e(2503479,T+.35,.914,R,.234,.018,.168)}}var St=.24,xs=2*Math.PI,nt=3753290,Fi=2304814,qt=10003618,H_=14867390,Ng=9858374,ys=14194738,Fg=10044978,js=2377045,vs=9974085,Ys=15854038,ht=[-1,1],gi=n=>new H(...n);function V_(){let n=new Qt({vertexColors:!0,side:Nt,roughness:.74});return n.onBeforeCompile=e=>{let t=`varying vec3 shoreUV;
varying vec2 shoreFinish;
`;e.vertexShader=t+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      shoreUV = vec3(abs(normal.x) > .75 ? position.z : position.x,
                     abs(normal.y) > .65 ? position.z : position.y, position.y);
      bool paving = position.y > .217 && position.y < .255 && abs(normal.y) > .99;
      shoreFinish = vec2(abs(normal.y),float(paving));`),e.fragmentShader=t+`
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
      if(shoreFinish.y > .99) {
        // Trace the actual slab boundaries. Water pools in chipped joints.
        vec2 size=vec2(.85,.8125);
        vec2 cell=fract((uvShore-vec2(0.,2.5))/size);
        vec2 edge=min(cell,1.-cell)*size;
        float stone=mottling(uvShore*31.);
        float joint=1.-smoothstep(.002,.028,min(edge.x,edge.y)+.019*stone);
        float stain=smoothstep(.17,.42,patches+.21*stone+.11*grit);
        wet=max(wet,.35*joint+.57*stain);
        float spills=smoothstep(.04,.38,stone*.37+patches+.23*mottling(uvShore*9.));
        wear=.39*stone+.29*grit-.23*joint-.28*spills;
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
      vec3 worn=diffuseColor.rgb*(1.+.32*patches+wear+.41*grit-.5*wet);
      diffuseColor.rgb=mix(worn,vec3(dot(worn,vec3(.24,.60,.16))),.105);
      roughnessFactor=clamp(roughnessFactor+.26*patches+.12*grit+.19*wear-.38*wet,.2,1.);
    `)},n}function cl(){let n=[],e=[],t=[],i=new Ze,s=new Map;function r(d,h,p,g,x){let m=n.length/3;i.set(d);for(let u of x?[h,p,g,x]:[h,p,g])n.push(...u),e.push(i.r,i.g,i.b);t.push(m,m+1,m+2),x&&t.push(m,m+2,m+3)}function a(d,...h){let p=n.length/3;r(d,...h),h.forEach((g,x)=>{s.has(g)||s.set(g,[]),s.get(g).push(p+x)})}function o(d,h,p){h.forEach((g,x)=>{let m=(x+1)%h.length;r(d,g,h[m],p[m],p[x])})}function l(d,h,p,g,x,m,u,v=0,y=0,w=0){let _=v||y||w?new Tn(v,y,w,"YXZ"):null;function S(M,E,I){let T=new H(M*x/2,E*m/2,I*u/2);return _&&T.applyEuler(_),[h+T.x,p+T.y,g+T.z]}let[A,P]=ht.map(M=>[S(-1,M,-1),S(-1,M,1),S(1,M,1),S(1,M,-1)]);o(d,A,P),r(d,...A.reverse()),r(d,...P)}function c(d,h,p,g,x=g,m=8){let u=gi(p).sub(gi(h)).normalize(),v=gi(Math.abs(u.y)>.9?[1,0,0]:[0,1,0]).cross(u).normalize(),y=u.clone().cross(v),w=[],_=[];for(let S=0;S<m;S++){let A=S*xs/m,P=v.clone().multiplyScalar(Math.cos(A)).addScaledVector(y,Math.sin(A));w.push(gi(h).addScaledVector(P,g).toArray()),_.push(gi(p).addScaledVector(P,x).toArray())}o(d,w,_);for(let S=2;S<m;S++)r(d,w[0],w[S],w[S-1]),r(d,_[0],_[S-1],_[S])}function f(d,h){let p=new st;p.setAttribute("position",new He(n,3)),p.setAttribute("color",new He(e,3)),p.setIndex(t),p.computeVertexNormals();let g=p.attributes.normal,x=new H,m=new H;for(let v of s.values()){x.set(0,0,0);for(let y of v)x.add(m.fromBufferAttribute(g,y));x.normalize();for(let y of v)g.setXYZ(y,x.x,x.y,x.z)}let u=new ct(p,h);return u.name=d,u.castShadow=u.receiveShadow=!h.isMeshBasicMaterial,u}return{face:r,smoothFace:a,bridge:o,box:l,rod:c,mesh:f}}function G_(){let n=[],e=[],t=[];function i(r,a,o,l,c=.5,f=St+.004){let d=n.length/3;n.push(r,f,a),e.push(.008,.015,.021,c);for(let h=0;h<20;h++)n.push(r+o*Math.cos(xs*h/20),f,a+l*Math.sin(xs*h/20)),e.push(.008,.015,.021,0),t.push(d,d+1+(h+1)%20,d+1+h)}function s(){let r=new st;r.setAttribute("position",new He(n,3)),r.setAttribute("color",new He(e,4)),r.setIndex(t);let a=new ct(r,new An({vertexColors:!0,transparent:!0,depthWrite:!1}));return a.name="Contact shadows",a}return{shade:i,mesh:s}}function Jd({box:n,face:e,rod:t,shade:i,lamps:s},r,a,o,l,c,f,d,h=!1){let p=St+c,g=p+.21*l,x=a+l/2;i(r,a,o*.84,l*.93,.79),n(f,r,St+c/2,a,o,c,l),n(nt,r,St+.05,a,o+.03,.1,l+.03);let m=Math.atan(.42);for(let u of ht){let v=r+u*o/2;e(f,[v,p,a-l/2],[v,g,a],[v,p,a+l/2]);for(let y=0;y<12;y++)n(qt,v,p-c*.48,a-l/2+l*y/12,.023,c*.93,.012);n(d,r,p+l*.105,a+u*l/4,o+.13,.041,l*.55+.05,u*m),h&&(n(vs,r+o*.225,p+l*.105+.025,a+u*l/4,o*.25,.008,l*.55+.05,u*m),n(Ys,r+o*.175,p+l*.105+.031,a+u*l/4,o*.05,.006,l*.55+.05,u*m));for(let y=0;y<=20;y++){let w=r-o/2+o*y/20,_=h&&y>=12&&y<=17?vs:d;n(_,w,p+l*.105+.024,a+u*l/4,.017,.018,l*.55+.05,u*m)}t(qt,[r-o/2-.08,p-.02,a+u*(l/2+.04)],[r+o/2+.08,p-.02,a+u*(l/2+.04)],.024),t(qt,[v,St,x],[v,p,x],.024),n(nt,r,p-.136,a+u*(l/2+.005),o*.94,.194,.022);for(let y=0;y<10;y++)n(y%3===0?5403003:js,r+o*(y-4.5)*.092,p-.136,a+u*(l/2+.018),o*.083,.14,.01)}n(qt,r,g+.034,a,o+.16,.032,.09),n(nt,r-o*.11,St+c*.35,x+.015,o*.53,c*.7,.03);for(let u=0;u<10;u++)n(6386809,r-o*.11,St+c*(.035+u*.067),x+.034,o*.49,c*.058,.02);n(h?vs:nt,r+o*.316,St+c*.316,x+.02,o*.155,c*.63,.04),n(js,r+o*.316,St+c*.45,x+.046,o*.117,c*.19,.012),s.box(16764290,r+o*.316,St+c*.68,x+.061,.135,.035,.047),n(nt,r+o*.316,St+c*.713,x+.052,.164,.026,.088),t(nt,[r-o*.34,p,a-l*.24],[r-o*.34,g+.18,a-l*.24],.052),t(qt,[r-o*.34,g+.16,a-l*.24],[r-o*.34,g+.2,a-l*.24],.078)}function _p({group:n,rod:e,shade:t},i,s,r,a){let o=St+r;t(i,s,.143,.143),e(nt,[i,St,s],[i,St+.085,s],.075,.042),e(qt,[i,St+.07,s],[i,o,s],.019,.011),e(ys,[i,o,s],[i,o+.033,s],.022,.017);let l=cl();for(let d=0;d<14;d++){let h=d/14,p=(d+1)/14;l.face(d===3||d===4?Ys:vs,[h,0,0],[p,0,0],[p,1,0],[h,1,0])}let c=l.mesh("Relief pennant",new Qt({side:Nt,vertexColors:!0,roughness:1}));c.position.set(i,o-.024,s),c.scale.setScalar(a);let f=c.geometry;f.setAttribute("pattern",f.attributes.position.clone()),f.attributes.position.setUsage($o),f.boundingSphere=new si(gi([.5,-.25,.15]),.73),n.add(c)}function W_(n,e){let{position:t,pattern:i}=n.attributes;for(let s=0;s<t.count;s++){let r=i.getX(s),a=i.getY(s),o=r*9-e*4+.55*a;t.setXYZ(s,.91*r,-a*(.52-.21*r)-.08*r+.045*r*Math.cos(o),r*(.27+.12*Math.sin(o)+.06*Math.sin(o*1.8)))}t.needsUpdate=!0,n.computeVertexNormals()}function Mp({box:n,rod:e,shade:t,lamps:i,face:s},r,a){let o=St+.006;t(r,a,.32,.71,.92,o+.002),n(Fi,r,o+.099,a,.331,.062,.812),n(Ys,r,o+.198,a,.357,.172,.838),n(Ys,r,o+.306,a-.128,.353,.25,.573),n(vs,r,o+.302,a-.13,.36,.101,.567),n(vs,r,o+.435,a-.135,.339,.013,.524),n(Ys,r-.065,o+.444,a-.135,.047,.008,.524),n(js,r,o+.325,a+.205,.327,.121,.134),n(Ys,r,o+.405,a+.213,.353,.042,.188),n(nt,r,o+.178,a+.421,.158,.068,.012),n(nt,r,o+.3,a-.421,.007,.236,.012),s(js,[r-.16,o+.389,a+.3],[r+.16,o+.389,a+.3],[r+.16,o+.277,a+.388],[r-.16,o+.277,a+.388]);for(let l of ht){let c=r+l*.166;s(js,[c,o+.388,a+.27],[c,o+.388,a+.3],[c,o+.277,a+.388],[c,o+.277,a+.27]),e(Ys,[c,o+.388,a+.296],[c,o+.276,a+.39],.012),n(nt,r+l*.193,o+.301,a+.283,.047,.036,.029),n(vs,r+l*.159,o+.198,a-.423,.037,.105,.012),i.box(16770737,r+l*.128,o+.219,a+.422,.068,.033,.012);for(let f of[-.267,.264])e(Fi,[r+l*.125,o+.083,a+f],[r+l*.187,o+.083,a+f],.083,.083,12),e(qt,[r+l*.187,o+.083,a+f],[r+l*.19,o+.083,a+f],.043,.043,12)}}function Kd({box:n,shade:e},t,i){e(t,i,.42,.35,.69);for(let s of ht)n(Ng,t+s*.136,St+.029,i,.056,.055,.37);for(let s=0;s<5;s++)n(12292457,t,St+.064,i+(s-2)*.077,.461,.021,.067);for(let s of ht)for(let r of ht)for(let a=0;a<2;a++)n(a?Ys:13089171,t+s*.109,St+.132+a*.119,i+r*.087,.211,.115,.169);for(let s of ht)n(vs,t+s*.123,St+.192,i,.035,.249,.352);n(ys,t,St+.317,i,.105,.005,.062)}function q_(n,e){let{box:t,rod:i,face:s,shade:r,lamps:a,rand:o}=n,l=[7880242,5465701,4413796,9327419,7764338,2969933,10525058];function c(d,h,p){r(d,h,1.12,.451,.8,.241);for(let g=0;g<p;g++){let x=.443+g*.409,m=l[Math.floor(o()*l.length)],u=new Ze(m).multiplyScalar(.61);t(m,d,x,h,1.777,.397,.37);for(let v=-7;v<=7;v++){let y=d+v*.111;g===p-1&&e(u,y,x+.202,h,.023,.325);for(let w of ht){let _=h+w*.188;s(u,[y,x-.177,_],[y+.025,x-.177,_],[y+.025,x+.177,_],[y,x+.177,_])}}for(let v of ht){let y=d+v*.889;t(u,y,x,h,.013,.41,.391);for(let w of ht)t(qt,y+v*.013,x,h+w*.054,.012,.343,.012);t(u,d,x+.194,h+v*.191,1.788,.021,.014)}t(12629659,d+.642,x+.082,h+.193,.157,.083,.007)}}function f(d,h,p,g){for(let x=0;x<p;x++)for(let m=0;m<g;m++)c(d+x*1.882,h-m*.457,1+Math.floor(o()*3))}for(let[d,h,p]of[[-13.8,-4.89,1.67],[6.18,17.64,3.46]]){let g=h-d,x=(d+h)/2;t(5593429,x,-.131,(p-4)/2,g,.714,p+4),e(8421238,x,.234,(p-4)/2,g,p+4);for(let m of ht){let u=x+m*(g/2-.109);t(10065803,u,.238,(p-4)/2,.218,.109,p+4);for(let v=p-.4;v>-4;v-=.868)t(Fi,u+m*.126,.111,v,.099,.372,.171),t(nt,u,.302,v,.172,.078,.159);e(11971205,u-m*.513,.239,(p-4)/2,.032,p+3.88)}for(let m=0;m<g-.2;m+=.68){let u=d+m+.305;t(10525580,u,.216,p,.671,.096,.225),t(Fi,u,.097,p+.129,.17,.314,.096),m%2<.68&&i(nt,[u,.26,p],[u,.398,p],.052,.091)}for(let m=0;m<4;m++){let u=d+1.04+m*1.881;e(10786162,u,.238,-1.46,.024,4.41),r(u,-3.64,.294,.28,.68,.241)}}f(-11.83,-.074,3,3),f(-11.83,-2.023,3,3),f(8.25,1.598,4,4),f(8.25,-1.931,4,3);for(let[d,h,p,g,x]of[[-9.9,-8.12,8.8,3.5,1.51],[-1.4,-8.01,5.7,3.82,1.77],[11.93,-8.19,9.93,3.82,1.22],[-6,-14.34,12.67,4.26,1.36],[8.4,-14.76,11.73,4.83,1.92]]){let m=h+g/2,u=x+.23;r(d,h,p*.787,g*.932,.8,.243),t(7371129,d,.23+x/2,h,p,x,g);let v=Math.round(p/1.51),y=p/v;for(let w=0;w<v;w++){let _=d-p/2+(w+.5)*y;for(let S of ht)t(w%3?5464426:6516076,_+S*y*.25,u+.078,h,y*.525,.062,g+.147,0,0,-S*.204),t(8426904,_+S*.229,u+.157,h,.133,.037,g*.79,0,0,-S*.204);t(nt,_,.68,m+.021,y*.744,.912,.048),t(w%4?5463649:2699829,_,.668,m+.055,y*.69,.876,.026),t(4409419,_,1.166,m+.163,y*.989,.082,.371),a.box(15119997,_,1.124,m+.278,.286,.021,.046),e(9801080,_,.236,m+.272,y*.829,.53)}}e(5264467,0,.233,-11.04,37,1.381);for(let d=-17;d<=17;d++)e(13023634,d,.236,-11.04,.472,.024);for(let d=0;d<3;d++)for(let h=0;h<2;h++){let p=2.774+d*1.353,g=-7.115-h*1.499,x=h?3.276:2.799;r(p,g,1.12,.941,.79,.239),i(6974308,[p,.23,g],[p,.414,g],.658,.655,20),i(h?9672592:11710371,[p,.411,g],[p,x,g],.586,.586,24);for(let m=0;m<6;m++){let u=.468+(x-.517)*m/5;i(7436147,[p,u,g],[p,u+.034,g],.601,.601,24)}i(8554113,[p,x,g],[p,x+.231,g],.613,.126,24),i(nt,[p,x+.227,g],[p,x+.349,g],.119,.106,12);for(let m of ht)t(nt,p+m*.085,x/2+.218,g+.593,.019,x-.145,.026);for(let m=.401;m<x;m+=.162)t(qt,p,m,g+.599,.195,.023,.028);if(d===1){t(nt,p,x+.389,g,3.53,.082,.259);for(let m of ht)t(11571287,p,x+.581,g+m*.124,3.54,.026,.022);for(let m=-4;m<=4;m++)for(let u of ht)t(nt,p+m*.411,x+.489,g+u*.124,.016,.209,.019)}}Lg(n,-5.921,.467),Lg(n,15.855,2.379)}function Lg({box:n,rod:e,shade:t,lamps:i},s,r){t(s,r,1.33,.92,.8,.241);for(let l of ht)for(let c of ht)n(nt,s+l*.56,.367,r+c*.394,.266,.257,.279),e(10376247,[s+l*.56,.475,r+c*.394],[s+l*.273,1.79,r+c*.248],.112,.081,5);n(10376247,s,1.794,r,1.239,.226,.934),e(nt,[s,1.904,r],[s,2.094,r],.414,.391,16),n(8159351,s,2.281,r-.276,.866,.482,1.128),n(nt,s,2.233,r-.782,.956,.612,.391),n(12236201,s+.352,2.502,r+.235,.373,.495,.517),n(js,s+.352,2.56,r+.245,.389,.246,.535);for(let l of ht){let c=s+l*.186;e(12745030,[c,2.37,r-.48],[c,3.632,r-.242],.046),e(10376247,[c,3.632,r-.242],[c,2.21,r+.311],.044),e(Fi,[c,3.632,r-.242],[c,3.917,r+2.81],.012),e(Fi,[c,3.632,r-.242],[c,2.479,r-.912],.016);let f=(d,h)=>[c,2.284+d*.18+h*.123,r+.318+d*.277-h*.077];for(let d of ht)e(12745030,f(0,d),f(9,d),.033);for(let d=0;d<9;d++){let h=d%2?1:-1;e(10376247,f(d,h),f(d+1,-h),.024,.024,5),l===1&&e(10376247,f(d,h),[s-.186,...f(d,h).slice(1)],.025)}e(Fi,[c,3.903,r+2.812],[s+l*.057,1.56,r+2.812],.01)}n(10376247,s,3.933,r+2.811,.446,.226,.209),i.box(16749637,s,4.083,r+2.811,.073,.085,.079),n(nt,s,1.558,r+2.812,.194,.207,.146),e(ys,[s,1.448,r+2.812],[s,1.299,r+2.812],.049,.033)}function X_(n,e){let{box:t,rod:i,shade:s,face:r,bridge:a,rand:o}=n;t(7566698,0,-.15,-12.5,40,.76,17),t(7368034,0,-.155,-.75,6.8,.76,6.5);let l=e==="wind";for(let p=0;p<8;p++)for(let g=0;g<8;g++){let x=new Ze(l?8421457:9998208).multiplyScalar(.89+o()*.15);t(x,(p-3.5)*.85,St-.01,2.5-(g+.5)*.8125,.846,.02,.808)}for(let p of ht){for(let g=0;g<12;g++){let x=2.23-g*.54;e==="yard"&&p===1&&Math.abs(x)<.83||(t(11643543,p*3.35,St,x,.14,.075,.532),t(nt,p*3.403,.069,x,.044,.29,.125))}t(6317153,p*2.945,St,-1.045,.61,.006,5.9);for(let g=0;g<13;g++)t(13154184,p*2.95,St+.005,1.48-g*.42,.021,.004,.184)}for(let p=0;p<16;p++){let g=(p-7.5)*.425;if(t(12037526,g,.233,2.47,.418,.091,.142),t(p%2?nt:ys,g,.282,2.506,.421,.012,.067),p%3!==0)continue;t(nt,g,.12,2.557,.156,.31,.071),i(nt,[g,.248,2.245],[g,.344,2.245],.049),i(ys,[g,.335,2.245],[g,.374,2.245],.077),s(g,2.245,.18,.16);for(let u of ht)i(qt,[g+u*.068,.199,2.608],[g+u*.103,.265,2.537],.011,.011,5);let x=(u,v)=>Array.from({length:16},(y,w)=>[g+u*Math.cos(xs*w/16),.123+u*Math.sin(xs*w/16),v]),m=[x(.068,2.564),x(.117,2.564),x(.135,2.582),x(.135,2.636),x(.117,2.654),x(.068,2.654)];m.forEach((u,v)=>a(v===2?1580833:Fi,u,m[(v+1)%m.length]))}function c(p,g,x,m,u,v){r(p,[g-u/2,x,m-v/2],[g-u/2,x,m+v/2],[g+u/2,x,m+v/2],[g+u/2,x,m-v/2])}c(9537911,0,.232,-4.85,35,1.51),c(5593431,0,.235,-4.85,35,1.21);for(let p of ht){for(let g of ht)c(5067087,0,.236,-4.85+p*.293+g*.133,35,.102);c(12433571,p*10.45,.238,-4.31,14.1,.025),c(6580064,p*2.945,.239,-4.12,.61,.26)}for(let p=-17;p<=17;p++)c(H_,p,.238,-4.85,.39,.027);if(e==="yard"){q_(n,c);return}for(let p=-3;p<=3;p++){let g=p*3.99,x=-7-o(),m=2.3+o(),u=x+.8;c(9013117,g-m*.11,.234,(u-5.45)/2,m*.76,-5.45-u);for(let v of ht)c(12433571,g+v*1.46,.238,-5.39,.92,.025);Jd(n,g,x,m,1.6,.65+o()*.45,p%2?8877930:10657415,p%3?5596009:9326916)}let f=7231,d=()=>(f=Math.imul(f,1664525)+1013904223>>>0)/4294967296,h=[3164477,4216127,3558978,5267527,4414800];for(let p=0;p<150;p++){let g=o()*32-16,x=-9-o()*6,m=.45+o()*1.67,u=m*(d()*.15-.044),v=.22+d()*.12;i(5522994,[g,.19,x],[g,.45+m*.26,x],.023+m*.012,.02,4),s(g,x,m*v*1.4,m*v,.65,.233);let y=new Ze(h[p%h.length]);for(let w=0;w<3;w++){let _=w*.239,S=m*v*(1-w*.216),A=[g+u*(_+.52),.39+m*(_+.52),x],P=[g+u*_,.39+m*(_+.065),x],M=Array.from({length:8},(I,T)=>{let R=xs*(T/8+w*.19+p*.37),U=S*(T%2?.57:.87+d()*.31);return[P[0]+U*Math.cos(R),P[1]-m*d()*.15,x+U*Math.sin(R)]}),E=y.clone().multiplyScalar(.54);for(let I=0;I<8;I++){let T=M[I],R=M[(I+1)%8];r(y,R,T,A),r(E,T,R,P)}y.multiplyScalar(1.18)}}for(let p of ht)for(let g=0;g<130;g++){let x=p*(3.44+o()*9),m=-4.01+o()*.43,u=.08+o()*.29,v=o()*xs,y=o()-.5,w=u*(.53+o()*.37),_=[],S=[];for(let P=0;P<5;P++){let M=v+xs*P/5,E=u*Math.cos(M),I=u*Math.sin(M);_.push([x+E*.7,-.08,m+I*.77]),S.push([x+E*.45+u*y*.3,w*.76+E*y*.36,m+I*.54])}let A=g%2?7959912:5988445;a(A,S,_);for(let P=0;P<5;P++)r(A,S[(P+1)%5],S[P],[x,w,m])}}function Ug({box:n,rod:e,shade:t},i,s){t(i,s,.65,.46,.65);for(let r=0;r<6;r++)n(Ng,i-.173,.305,s+(r-2.5)*.071,.422,.13,.062);n(12094291,i-.173,.462,s,.394,.205,.357);for(let r of ht)n(nt,i-.173+r*.13,.465,s,.021,.213,.37);for(let r=0;r<3;r++){let a=i+.142+r%2*.18,o=s+(r>1?.089:-.09);e(r===0?ys:Fg,[a,St,o],[a,.492,o],.083);for(let l of[.293,.43,.491])e(nt,[a,l,o],[a,l+.01,o],.087);e(qt,[a+.048,.493,o],[a+.048,.505,o],.015)}}function Dg({box:n,rod:e,shade:t,lamps:i,face:s},r,a,o,l){let f=St+o,d=-2.91+.91,h=a/l,p=7768201,g=4743015,x=9543838;t(r,-2.91,a*.76,1.46,.91),n(p,r,St+o/2,-2.91,a,o,1.82),n(6841953,r,St+.091,-2.91,a+.05,.182,1.86);for(let m of ht){let u=r+m*a/2;s(p,[u,f,-2.91-.91],[u,f+.186,-2.91],[u,f,-2.91+.91]);for(let w=-10;w<=10;w++){let _=.185*(1-Math.abs(w)/11);n(w%4?x:g,u,St+(o+_)/2,-2.91+w*.085,.024,o+_,.019)}let v=m*Math.atan(.205),y=-2.91+m*.48;n(g,r,f+.088,y,a+.112,.041,.984,v);for(let w=0;w<=l*14;w++){let _=r-a/2+a*w/(l*14);n(w%7?6584705:qt,_,f+.114,y,.014,.022,.982,v)}for(let w=0;w<l;w++){let _=r-a/2+h*(w+.5);n(nt,_,f+.129,y,h*.69,.042,.427,v);for(let S=-2;S<=2;S++)n(S===1?7837597:10270393,_+S*h*.131,f+.155,y,h*.115,.018,.391,v)}n(nt,r,f-.02,-2.91+m*.963,a+.122,.075,.063),e(qt,[u,St,d+.04],[u,f,d+.04],.028)}n(qt,r,f+.208,-2.91,a+.143,.046,.105);for(let m=0;m<l;m++){let u=r-a/2+h*(m+.5),v=o-.358;n(1846320,u,St+v/2,d+.014,h*.79,v,.042);let y=m===1?.23:.01;for(let _=0;_<12;_++)n(_%3?6845561:8358539,u,St+y+(v-y)*(_+.5)/12,d+.044,h*.734,(v-y)/13,.016);for(let _ of ht){let S=u+_*h*.4;n(g,S,St+v/2,d+.053,.056,v,.079),n(ys,S,St+.125,d+.104,.079,.25,.055)}n(9980214,u,f-.342,d+.042,h*.88,.104,.15),n(nt,u,f-.157,d+.014,h*.949,.194,.036);for(let _=0;_<6;_++)n(_%3?js:6520967,u+h*(_-2.5)*.155,f-.155,d+.036,h*.142,.149,.016);i.box(16765322,u,f-.359,d+.125,.242,.033,.02),n(nt,u,f-.324,d+.135,.28,.032,.083);let w=u-.363*h;e(nt,[w,f,-2.91-.72],[w,f+.246,-2.91-.72],.067),e(qt,[w,f+.217,-2.91-.72],[w,f+.301,-2.91-.72],.108,.078,12)}}function $_({box:n,rod:e},t,i,s){for(let a of ht){for(let o of ht)e(2699830,[t+.105*a,2.985,i+.147*o],[t+.045*a,s,i+.072*o],.007,.007,5);e(nt,[t-.052,s,i+a*.063],[t+.052,s,i+a*.063],.058,.058,12),n(ys,t+a*.063,s-.012,i,.027,.147,.253);for(let o of ht)e(Fi,[t+a*.074,s,i+o*.065],[t+a*.086,s,i+o*.065],.022)}n(nt,t,s-.102,i,.142,.048,.166),e(qt,[t,s-.122,i],[t,s-.179,i],.029);let r=[t,s-.169,i];for(let a=0;a<=12;a++){let o=Math.PI*(.38+a*.146),l=[t,s-.254+.069*Math.sin(o),i+.069*Math.cos(o)];e(nt,r,l,.023,a>10?.009:.024),r=l}}function Y_(n){let{box:e,rod:t,shade:i,face:s,lamps:r}=n,a=-2.04,o=13855279,l=15967048,c=9977123;for(let d of ht){let h=d*1.465;i(a,h,.87,.276,.89),e(nt,a,.415,h,1.198,.133,.194),e(o,a,.496,h,1.127,.088,.21);for(let g of ht){let x=a+g*.439,m=a+g*.148,u=g*Math.atan(.291/2.313);for(let y of ht){let w=x+y*.087;t(Fi,[w,.378,h-.113],[w,.378,h+.113],.076,.076,12),t(qt,[w,.378,h+d*.112],[w,.378,h+d*.124],.038)}let v=(x+m)/2;e(o,v,1.685,h,.125,2.334,.139,0,0,u);for(let y of ht)e(y===d?l:c,v,1.685,h+y*.079,.166,2.334,.026,0,0,u);e(c,x,.567,h,.222,.095,.219),t(o,[x,.657,h],[a-g*.26,1.876,h],.026,.026,5),t(l,[a+g*.26,1.876,h],[a-g*.148,2.823,h],.023,.023,5),t(o,[a+g*.202,2.344,h],[m,2.84,h-d*.421],.047,.047,6)}e(c,a,1.883,h,.69,.105,.163),e(nt,a,2.813,h,.646,.089,.307),e(o,a,2.892,h,.501,.119,.336);let p=a+d*.185;e(c,p,2.902,0,.124,.066,3.633),e(o,p,3.176,0,.115,.079,3.633),e(l,p,3.222,0,.138,.025,3.664);for(let g=0;g<16;g++){let x=-1.792+g*.224,m=g%2?3.157:2.921,u=g%2?2.921:3.157;t(o,[p,m,x],[p,u,x+.224],.029,.029,5),g%4===0&&e(c,p,3.04,x,.083,.253,.04)}e(nt,a+d*.281,2.871,0,.193,.037,3.635);for(let g=-5;g<=5;g++)e(l,a+d*.374,2.983,g*.353,.016,.219,.016);for(let g of[2.987,3.088])e(l,a+d*.374,g,0,.016,.018,3.552);e(o,a,3.035,d*1.794,.511,.339,.054),e(c,a,3.035,d*1.827,.397,.224,.016);for(let g=-1;g<=1;g++){let x=d*1.839,m=a+g*.114;s(16368981,[m-.078,2.947,x],[m-.016,2.947,x],[m+.081,3.122,x],[m+.019,3.122,x])}r.box(16768409,a,2.845,d*1.753,.124,.044,.079)}let f=a+.352;e(o,f,2.557,-1.09,.343,.146,.421),e(js,f,2.721,-1.09,.319,.196,.402);for(let d of ht)for(let h of ht)e(l,f+d*.156,2.72,-1.09+h*.197,.028,.21,.028);e(15523782,f,2.831,-1.09,.397,.052,.469);for(let d of ht)e(qt,a+d*.076,1.715,-1.595,.024,2.61,.024);for(let d=0;d<20;d++)e(qt,a,.51+d*.13,-1.595,.166,.012,.018);for(let[d,h]of[[.79,1.686],[-.33,2.185]]){e(nt,a,3.266,d,.562,.092,.481),e(o,a,3.376,d-.098,.419,.149,.205),t(qt,[a-.182,3.381,d+.118],[a+.182,3.381,d+.118],.084,.084,12);for(let p of ht)e(c,a+p*.203,3.379,d+.118,.046,.19,.183);$_(n,a,d,h)}}function j_({box:n,rod:e,shade:t,face:i}){n(5659996,.4,.251,0,5.96,.018,1.49),t(0,0,2.54,.74,.93,.265);for(let s of ht){let r=s*1.465;n(6909545,.072,.251,r,5.46,.021,.327),n(nt,.072,.27,r,5.46,.025,.112),n(11121070,.072,.292,r,5.46,.024,.051);for(let a=0;a<29;a++){let o=-2.51+a*.184;n(4672329,o,.268,r,.068,.019,.247),n(qt,o,.282,r+s*.084,.033,.019,.03)}for(let a of[-2.615,2.715])n(Fg,a,.344,r,.092,.152,.158);for(let a=0;a<15;a++){let o=-2.355+a*.376;n(a%3?9211009:9803401,o,.336,s*1.212,.37,.19,.174),n(11645095,o,.445,s*1.212,.372,.038,.183),n(nt,o,.332,s*1.118,.067,.087,.016);for(let l=0;l<2;l++){let c=o+l*.178-.136;i(15053892,[c,.466,s*1.13],[c+.071,.466,s*1.13],[c+.143,.466,s*1.29],[c+.072,.466,s*1.29])}}n(nt,.425,.289,s*.457,5.816,.058,.111),n(qt,.425,.328,s*.457,5.816,.022,.055),n(7829876,3.936,.098,s*.405,1.32,.058,.796,0,0,-.207),n(nt,3.965,.176,s*.457,1.316,.088,.099,0,0,-.207),n(qt,3.973,.225,s*.457,1.316,.022,.064,0,0,-.207);for(let a=0;a<7;a++)n(6710626,3.43+a*.178,.213-a*.037,s*.401,.053,.063,.798,0,0,-.207)}for(let s of[-1.46,-.889,-.318,.253,.824,1.395]){n(nt,s,.381,0,.144,.082,1.405),n(11359279,s,.429,0,.167,.025,1.411),n(Fi,s,.461,0,.195,.043,.479);for(let r of ht)e(5727079,[s,.433,r*.633],[s,.69,r*(s>1?.392:.528)],.052,.036),n(ys,s,.673,r*(s>1?.39:.518),.168,.121,.053,r*.42)}}function Z_(n){let{box:e,rod:t,shade:i}=n;Dg(n,-.581,3.997,1.467,3),Dg(n,2.09,1.103,1.046,1),Mp(n,-2.949,-2.23),_p(n,2.48,1.955,1.154,.493),j_(n),Y_(n),kg(n);for(let[s,r]of[[-1.57,1.93],[1.942,-1.812]]){i(s,r,.803,.257,.66);for(let a of ht)e(nt,s+a*.412,.292,r,.09,.093,.291);for(let a=0;a<5;a++){let o=s+.028*(a%3);e([4675163,10179393,7831940][a%3],o,.359+a*.039,r,1.206,.033,.257)}}for(let s=0;s<3;s++)for(let r=0;r<4-s;r++){let a=.306+s*.094,o=1.743+s*.056+r*.112;t(r%2?6976887:8671297,[-.576,a,o],[.774,a,o],.054,.054,12);for(let l of[-.577,.775])t(1844261,[l-.001,a,o],[l+.001,a,o],.041,.041,12)}for(let s of[-.432,.633])for(let r of ht)e(nt,s,.318,1.911+r*.239,.044,.156,.028);return Ug(n,1.557,1.934),new En(gi([-2.04,.24,-1.22]),gi([2.11,2.62,1.22]))}function J_(n){let{box:e,rod:t,shade:i,rand:s}=n;Jd(n,1.3,-2.991,1.884,1.116,.657,13090461,6714741,!0),Jd(n,-1.17,-3.116,1.67,1.25,.54,12831162,4808805),Mp(n,2.81,-.238),_p(n,-2.508,1.927,1.176,.542),Kd(n,-1.196,-2.155),Kd(n,-.696,-2.155),Ug(n,-2.024,-2.17);let r=cl(),a=.41,o=Math.sin(a),l=Math.cos(a);for(let f=-1;f<=1;f++)for(let d of ht){let h=d*1.23,p=f*1.31;i(h,p,1.669,.904,.68);for(let g of ht){let x=h+g*.84;e(11512219,x,.302,p,.253,.124,.287),t(qt,[x,.35,p],[x,.712,p],.034),t(nt,[x,.376,p],[x,.84,p-.337],.016),e(nt,x,.702,p,.05,.056,1.03,a),e(nt,h,.74-g*.315*o,p+g*.315*l,2.24,.061,.058,a)}for(let g=0;g<5;g++){let x=h+(g-2)*.449;e(10924721,x,.791,p,.44,.044,.985,a);let m=new Ze(2115717).multiplyScalar(.81+s()*.41);r.box(m,x,.791+.027*l,p+.027*o,.419,.012,.964,a)}}let c=new Qt({vertexColors:!0,metalness:.26,roughness:.24});return c.onBeforeCompile=f=>{f.vertexShader=`varying vec2 cell;
`+f.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      cell=vec2((abs(position.x)-.1075)/.449*6.,(position.z-.014)/1.31*18.);
    `),f.fragmentShader=`varying vec2 cell;
`+f.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 pixel=max(fwidth(cell),vec2(.001));
      vec2 lines=1.-smoothstep(.016-.5*pixel,.016+.5*pixel,abs(fract(cell+.5)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.55,.63),.47*max(lines.x,lines.y));
      diffuseColor.rgb+=vec3(.007,.014,.024)*fract(sin(dot(floor(cell),vec2(18.3,24.6)))*412.3);
    `)},n.group.add(r.mesh("Photovoltaic glass",c)),new En(gi([-2.36,St,-1.79]),gi([2.36,1.033,1.79]))}function K_(n){let{box:e,rod:t,shade:i,group:s}=n;Jd(n,1.2,-3.29,1.35,.969,.506,10395276,4412247,!0),Mp(n,0,-.274),_p(n,-1.452,1.639,1.014,.462),Kd(n,.719,-2.427),Kd(n,1.212,-2.427),e(10984835,0,.241,-.747,.472,.005,6.18),e(10984835,0,.242,-1.139,4.239,.005,.457);let r=14934222,a=cl();for(let c=0;c<3;c++){let f=c*xs/3,d;for(let[h,p,g,x]of[[.064,.034,0,.031],[.235,.063,0,.022],[.372,.079,.012,.017],[.753,.052,.025,.012],[1.133,.029,.062,.007],[1.247,.01,.079,.005]]){let m=[[-1,0],[-.39,1],[1,0],[-.42,-1]].map(([u,v])=>{let y=g+p*u;return[y*Math.cos(f)-h*Math.sin(f),y*Math.sin(f)+h*Math.cos(f),x*(v-u*.69)+h*.026]});d&&a.bridge(h>1.14?12538944:r,d,m),d=m}}a.rod(r,[0,0,-.07],[0,0,.078],.117,.105,16),a.rod(r,[0,0,.078],[0,0,.17],.105,.032,16);let o=a.mesh("Rotor",new Qt({vertexColors:!0,side:Nt,roughness:.42})),l=s.userData.rotors=[];for(let[c,f]of[[-1.93,-1.139],[1.93,-1.139],[0,1.06]]){i(c,f,.65,.62,.76),t(11644313,[c,.238,f],[c,.304,f],.373,.325,18),t(nt,[c,.303,f],[c,.356,f],.15,.14,16),t(r,[c,.35,f],[c,2.522,f],.123,.063,20),t(vs,[c,.35,f],[c,.52,f],.127,.122,20),e(nt,c,.44,f+.122,.083,.18,.018);for(let p=0;p<3;p++)e(qt,c,.319+p*.019,f+.225-p*.028,.139,.019,.055);e(r,c,2.522,f-.043,.213,.187,.462),e(5406076,c,2.522+.03,f-.276,.183,.048,.008);for(let p=0;p<5;p++)e(nt,c,2.522+.095,f-.211+p*.024,.137,.006,.012);let h=o.clone();h.position.set(c,2.522,f+.236),l.push(h),s.add(h)}return new En(gi([-3.19,St,-1.43]),gi([3.19,3.79,1.48]))}function Og(n){let e=new vt;e.name="Shore \xB7 "+n;let t=5649,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,s=cl(),r=cl(),a=G_(),o={...s,shade:a.shade,lamps:r,group:e,rand:i};X_(o,n);let l=n==="wind"?K_:n==="solar"?J_:Z_;e.userData.photoBounds=l(o);let c=r.mesh("Workshop lights",new An({vertexColors:!0,toneMapped:!1}));return e.add(s.mesh("Waterfront",V_()),a.mesh(),c),Sp(e,0,0),e}function Sp(n,e,t=0){W_(n.getObjectByName("Relief pennant").geometry,e),n.userData.rotors?.forEach((i,s)=>{i.rotation.z=.54+s*1.12-e*(.43+s*.019)}),n.getObjectByName("Workshop lights").material.color.setScalar(.29+t*.93)}var Fr=2160,Ur=1620;function Q_(n,e){if(!n?.length)return!0;let t=fn(n,e),i=fn(n,e+1);return Math.abs(t.lat-i.lat)+Math.abs(t.lon-i.lon)>1e-8}function eM(n,e,t){let i=document.createElement("canvas");i.width=Fr,i.height=Ur;let s=i.getContext("2d",{alpha:!1});s.drawImage(n,0,0,Fr,Ur);let r=s.createLinearGradient(0,0,Fr*.4,Ur);r.addColorStop(0,`rgba(213,226,230,${.09+.38*(1-e)})`),r.addColorStop(1,`rgba(188,214,223,${.01+.12*(1-e)})`),s.fillStyle=r,s.fillRect(0,0,Fr,Ur);let a=document.createElement("canvas");a.width=a.height=192;let o=a.getContext("2d"),l=o.createImageData(a.width,a.height),c=Math.floor(t);for(let f=0;f<l.data.length;f+=4)c=Math.imul(1664525,c)+1013904223>>>0,l.data[f]=l.data[f+1]=l.data[f+2]=c>>>24,l.data[f+3]=11+26*(1-e);return o.putImageData(l,0,0),s.fillStyle=s.createPattern(a,"repeat"),s.fillRect(0,0,Fr,Ur),i}function tM(n,e,t){if(!n?.route?.length||!Number.isFinite(Date.parse(t)))return new H(.55,.9,.14).normalize();let i=fn(n.route,e),s=fn(n.route,e+20),r=Wt(i.lat,i.lon).normalize(),a=Wt(s.lat,s.lon).projectOnPlane(r);if(a.lengthSq()<1e-10){let c=i.lon*Math.PI/180;a.set(-Math.sin(c),0,-Math.cos(c))}a.normalize();let o=new H().crossVectors(r,a),l=$s(Date.parse(t),e);return new H(l.dot(o),l.dot(r),l.dot(a))}function nM(n){let e=2166136261;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619);return e=Math.imul(e^e>>>16,2146121005),((e^e>>>15)>>>0)/4294967296}function iM(n,e,t,i,s,r){let a=e?.userData.waterPhase??.5,{azimuth:o,elevation:l}=wp(t,s,i,r,a),c=r==="wind"?16.5:r==="yard"?19.6:i?12.9:12.8,f=r==="wind"?1.72:r==="yard"?1.24:r?.78:i?.15:.48;if(n.position.setFromSphericalCoords(c,Math.PI/2-l,o),n.position.y+=f,n.lookAt(0,f,0),e&&!r){let d=t+a*9;e.position.y=i?.04*Math.sin(t*.46):.014*Math.sin(d*1.17),e.rotation.z=i?.055*Math.sin(t*.29):.017*Math.sin(d*.83),e.rotation.x=i?0:.006*Math.sin(d*1.17+1.1)}}function zg(n,{live:e=!1,orbital:t=!1}={}){let i=new Yi({antialias:!0,preserveDrawingBuffer:e}),s=new ai,r=new Xt(30,Fr/Ur,.1,64),a=new Rn(16772304,3.1),o=new Ri(13625343,6527142,1.75),l=new Rn(11721983),c=new ct(new Ti(12,12,120,120).rotateX(-Math.PI/2),new No({color:466224,depthWrite:!1}));c.position.y=.008,c.receiveShadow=!0,s.add(a,o,l,c);let f=Dd(s,{aerial:!0,shadow:c}),d=Od(s),h=new Kt,p=new Map,g;if(i.toneMapping=Ii,i.shadowMap.enabled=!0,i.shadowMap.type=yr,Object.assign(a.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:5,far:16}),a.shadow.camera.updateProjectionMatrix(),a.shadow.mapSize.setScalar(e?1024:2048),a.shadow.radius=1.6,a.shadow.normalBias=.003,a.shadow.bias=-12e-5,e){let v=globalThis.innerWidth>=1100?1920:1440;i.setSize(v,v*.75,!1)}function x(v,y,w,_=null,S="EO",A,P=0,M){let E=gt(w,0,1),I=v?.kind==="aircraft",T=v?.kind==="shore"&&v.theme;if(!e){let ce=.55+E*.45;i.setSize(Math.round(Fr*ce),Math.round(Ur*ce),!1)}g&&(g.visible=!1);let R=v&&p.get(v.id);if(v&&!R){R=T?Og(T):x0(v),!T&&!I&&(R.userData.waterPhase=nM(v.id)),p.set(v.id,R),s.add(R);let ce=R.getObjectByName("wake");ce&&(ce.visible=!1)}g=R,c.visible=!!R&&!I;let U=S==="SAR"?new H(.68,.75,-.35).normalize():tM(v||A,y,n),L=zt.smoothstep(U.y,-.09,.12),B=1-zt.smoothstep(U.y,.015,.4);R&&(R.visible=!0,T?Sp(R,y,1-L):ep(R,y,1-L)),r.fov=e?I?34:45:I?23:28.5,r.updateProjectionMatrix(),iM(r,R,y,I,t,T);let N=T==="yard"?10:T?6:3;a.shadow.camera.right!==N&&(Object.assign(a.shadow.camera,{left:-N,right:N,top:N,bottom:-N,near:T?1:5,far:T?23:16}),a.shadow.camera.updateProjectionMatrix()),l.position.set(-r.position.x,0,-r.position.z).normalize(),l.position.y=.46,l.intensity=.22+.32*L;let V=S==="EO"?gt(P,0,1):0;c.material.opacity=.27*zt.smoothstep(U.y,.025,.24)*(1-.88*V),d(r,_,4),a.position.copy(U).multiplyScalar(10),a.color.setHex(16772304).lerp(new Ze(16750421),.86*B),a.intensity=3.1*L*(1-.77*V),a.castShadow=U.y>.025,o.intensity=.46+(1.29+.58*V)*L,i.toneMappingExposure=1.12+.24*(1-L);let ae=new H(0,I?-2:0,0),re=!!v&&!T&&!I,ie=I&&!!mn(v);f({p:ae,model:h,shore:T,hull:re,highBackdrop:ie,variant:R?.userData.waterPhase,moving:re&&Q_(v.route,y)},r,U,y,P);let ee=e&&M?.zoom>1;if(ee){let{zoom:ce,x:Pe,y:Ue,aspect:de}=M,be=2*(ce-1)-Pe*Math.min(4,3*de),$=1.5*(ce-1)-Ue*Math.min(3,4/de);r.setViewOffset(4*ce,3*ce,be,$,4,3)}try{i.render(s,r)}finally{ee&&r.clearViewOffset()}return e?i.domElement:eM(i.domElement,E,y)}function m(){let v=new Set;s.traverse(y=>{y.shadow?.dispose(),y.geometry?.dispose();let w=y.material?.uniforms?.noiseMap?.value;w&&v.add(w),y.material?.dispose()}),v.forEach(y=>y.dispose()),i.dispose(),i.forceContextLoss()}function u(){if(!g?.visible)return null;let v=new yt().multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);if(g.userData.photoBounds){let M=g.userData.photoBounds.clone().applyMatrix4(v.multiply(g.matrixWorld));return{left:(1+M.min.x)/2,right:(1+M.max.x)/2,top:(1-M.max.y)/2,bottom:(1-M.min.y)/2}}let y=new yt,w=new H,_=1/0,S=1/0,A=-1/0,P=-1/0;return g.traverseVisible(M=>{let E=M.geometry?.attributes?.position;if(!(!M.isMesh||M.name==="wake"||!E)){y.multiplyMatrices(v,M.matrixWorld);for(let I=0;I<E.count;I++){w.fromBufferAttribute(E,I).applyMatrix4(y);let T=.5+.5*w.x,R=.5-.5*w.y;_=Math.min(_,T),A=Math.max(A,T),S=Math.min(S,R),P=Math.max(P,R)}}}),Number.isFinite(_)?{left:_,top:S,right:A,bottom:P}:null}return{render:x,dispose:m,subjectBounds:u}}var Ep=1;function Bg(n,e){return n.artRevision===Ep?!0:e.kind==="shore"?e.theme!=="yard":mn(e)?!1:!["onyx","ember","rescue","research"].includes(pi(e))}function Hg(n,e){let t=e.shotId?n.findIndex(s=>s.shotId===e.shotId):-1,i=t>=0?n.slice(t+1):n.filter(s=>s.t<e.t||!e.archived&&!!e.shotId&&s.t===e.t);return[...i.filter(s=>s.alias===e.alias),...i.filter(s=>s.alias!==e.alias)]}function Qd(n){let e=Math.floor(n.t),t=[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(s=>String(s).padStart(2,"0")).join("")+"Z",i=String(n.shotId||"").replace(/[^a-z0-9]/gi,"").slice(-9);return["Watchfloor",n.alias,n.mode,t,i].filter(Boolean).join("-").replace(/[^a-z0-9]+/gi,"-")}var sM=["detail","framing","weather","interference","darkness"];function dl(n){let e=sM.filter(t=>Number.isFinite(n?.[t])&&n[t]>=0&&n[t]<=1).map(t=>[t,n[t]]);return e.length?Object.fromEntries(e):void 0}function Ba({quality:n,conditions:e}){return Object.entries({quality:n,...dl(e)}).filter(([,t])=>Number.isFinite(t)).map(([t,i])=>t[0].toUpperCase()+t.slice(1)+" "+Math.round(i*100)+"%").join(" \xB7 ")}var rM=10,Tp=n=>n.sort((e,t)=>t.t-e.t).slice(0,rM),Ap=new Map,Rp="image/jpeg";function Vg({id:n,seed:e,epoch:t}){let i=JSON.stringify([n,e,t]);return Ap.has(i)||Ap.set(i,{key:i,pending:Promise.resolve()}),Ap.get(i)}function ef(n){if(!n)return null;let{alias:e,source:t,mode:i,t:s,quality:r}=n;if(![e,t,i].every(o=>typeof o=="string")||!Number.isFinite(s)||s<0||!Number.isFinite(r))return null;let a=dl(n.conditions);return{alias:e,source:t,mode:i,t:s,quality:r,...a?{conditions:a}:{},...Number.isSafeInteger(n.artRevision)&&n.artRevision>0?{artRevision:n.artRevision}:{},...typeof n.pirId=="string"&&n.pirId?{pirId:n.pirId}:{},...typeof n.shotId=="string"?{shotId:n.shotId}:{}}}function aM(n){let e=Math.min(1,320/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL(Rp,.75)}function Gg(n){return ef(n)&&n.image instanceof Blob&&n.image.type===Rp&&n.image.size>0&&typeof n.thumbnail=="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(n.thumbnail)}function oM(){return new Promise((n,e)=>{let t=indexedDB.open("watchfloor.film-roll",1);t.onupgradeneeded=()=>t.result.createObjectStore("rolls"),t.onerror=e,t.onblocked=()=>{t.onsuccess=()=>t.result.close(),e()},t.onsuccess=()=>n(t.result)})}async function Wg(n,e){let t,i=n.session?.frames??[],s=n.session?.unreadable??!1,r=!!n.session,a=!1;try{r||(t=await oM(),await new Promise((o,l)=>{let c=t.transaction("rolls",e?"readwrite":"readonly");c.oncomplete=o,c.onabort=l;let f=c.objectStore("rolls"),d=f.get(n.key);d.onerror=l,d.onsuccess=()=>{let h=d.result===void 0?[]:d.result,p=Array.isArray(h)?h.filter(Gg):[];if(s=!Array.isArray(h)||p.length!==h.length,i=Tp(p),a=!0,e){let g=Tp([e,...i]);if(!g.includes(e))return;try{f.put(g,n.key)}catch(x){l(x)}}}}))}catch{r=!0,(!a||!e)&&(i=[],s=!0)}finally{t?.close()}return e&&(i=Tp([e,...i])),e&&r&&(n.session={frames:i,unreadable:s}),{frames:i,sessionOnly:r,unreadable:s}}async function qg(n,e,t){let i=ef(t);if(!i||!e?.width||!e.height)return"failed";let s=Vg(n);try{let r=aM(e),a=new Promise(o=>e.toBlob(o,Rp,.9)).catch(()=>null);return s.pending=s.pending.then(async()=>{let o=await a,l={...i,artRevision:Ep,image:o,thumbnail:r};if(!Gg(l))return"failed";let{sessionOnly:c,frames:f}=await Wg(s,l);return f.includes(l)?c?"session":"saved":"outside-roll"}),s.pending}catch{return"failed"}}function lM(n){return new Promise(e=>{let t=new FileReader;t.onload=()=>e({...ef(n),thumbnail:n.thumbnail,url:t.result}),t.onerror=t.onabort=()=>e(null),t.readAsDataURL(n.image)}).catch(()=>null)}async function cM(n,e){let t=Vg(n),i=t.pending.then(()=>Wg(t));t.pending=i.then(()=>{},()=>{});let{frames:s,sessionOnly:r,unreadable:a}=await i;return{frames:s.filter(o=>o.t<=e),sessionOnly:r,unreadable:a}}async function fl(n,e){let{frames:t,sessionOnly:i,unreadable:s}=await cM(n,e);return{rows:t.map(a=>({...ef(a),thumbnail:a.thumbnail,load:()=>lM(a)})),sessionOnly:i,unreadable:s}}function Xg(n,e,t){if(!t?.arrived||e.size<2)return e;let i=n.pirs?.find(c=>c.id===t.pirId),s=new Set(i?.assets);t.subject&&s.add(t.subject);let r=new Map(n.assets.map(c=>[c.id,c])),a=new Set(["survey","support","research","rescue","onyx","ember","kestrel","morrow"]),o=[],l=new Map;for(let[c,f]of e){let d=r.get(c),h=d&&(mn(d)||pi(d)),p=c===t.subject?0:(s.has(c)?1:3)+(a.has(h)?0:1),g=p+"/"+(h||d?.kind),x=l.get(g)||0;l.set(g,x+1),o.push({id:c,frame:f,rank:p,seen:x})}return o.sort((c,f)=>c.rank-f.rank||c.seen-f.seen),new Map(o.map(({id:c,frame:f})=>[c,f]))}function Cp(n){return zn(n)?ei(n)?[n.sensor==="SAR"?"SAR":"EO"]:n.sensor==="SAR"?["SAR","EO"]:["EO"]:[]}function $g(n){if(ei(n))return"Automatic orbit";let e=Dn(n);return e?e+" drone":"No camera"}function dM(n){let e=n.evidence_requirements||{},t={EO:["EO"],RF:["RF"]}[n.preferred_sensor]??["EO","SAR"],i=e.accepted_sensors??t;return{modes:["EO","SAR"].filter(s=>i.includes(s)),minimum:e.minimum_confidence??.6}}function Yg(n,e,t,i,{preferred:s,filter:r,initialFraming:a,renderEarth:o,encounters:l=!0,onAssign:c,onExit:f,onSource:d,onShutter:h,onNotice:p}){let g=Cp(i);if(!g.length)throw new TypeError("Select a rostered drone or satellite.");let x=l&&e.meta?.fictional&&i.kind==="aircraft",m=i.kind!=="satellite",u=q=>m?Ni(e,i.id,q):null,v=new Map(m?(e.pirs||[]).map(q=>[q.id,dM(q)]):[]),y=v.get(u(t.t)?.pirId)?.modes,w=y?.length===1&&g.includes(y[0])?y[0]:g[0],_=g.includes(r)?r:w,S,A=!1,P=1,M=1,E=!1,I=!1,T=!!s,R=null,U=(e.seed||0)+[...e.assets,...e.satellites||[]].indexOf(i)*31,L=s,B,N=-1/0,V,ae=[],re=!1,ie="",ee,ce=!1,Pe=!1;fl(e,e.duration).then(({rows:q})=>{re||(ae=q.map(K=>K.t))});let Ue=(q,K=u(q))=>Xg(e,us(e,q,i.id),K);function de(q,K=!1){if(re)return;let oe=t.t,Y=ae.filter(Ie=>Ie<=oe).length,se=Di(e,i.id,oe),W=se?0:mi(e,i.id,oe)?.secondsLeft??0,Z=W>0,pe=x&&!se?V0(e,i.id,oe):null,ge=pe!==null,z=se?.id!==ee?.id||ge!==ce||Z!==Pe,De=[oe,t.playing,t.rate,Y,L,_,A,P].join("/"),X=E&&!I?90:40;if(!K&&!z&&(!ge&&q-N<X||De===ie))return;ee=se,ce=ge,Pe=Z,N=q,ie=De;let ne=u(oe),ue=Ue(oe,ne);!se&&!ue.has(L)&&(L=ue.keys().next().value,T=!1);let k=ne&&!ne.arrived,C=ne?.arrived&&ue.size?ne.pirId:null;C&&R!==C&&!T&&(L=ue.keys().next().value),R=C;let G=ue.get(L),fe=G?e.assets.find(Ie=>Ie.id===L):null;I=m&&!A&&!se&&(!G||k&&!T),E=!!o&&!se&&(A||I||!G&&!ge);let we=I?M:P,he=Sg(e,i,E?null:fe,_,oe,E?1:G?.quality),Ne=null;if(E)Ne=o(i,oe,we,I,pe);else if(!se&&(G||Z||ge)){S??(S=zg(e.epoch,{live:!0,orbital:i.kind==="satellite"}));let Ie=Tg(he,_),Oe=$e=>S.render(fe,oe,Ie?1:he.detail,pe,_,i,he.weather,$e);Ne=Ie?Oe:Oe()}V=Ne&&G&&!E?{t:oe,pirId:ne?.pirId,alias:G.alias,source:i.name,mode:_,conditions:he}:null,B.update({mode:_,frame:Ne,secondsLeft:W,interruption:se,alias:G?.alias,t:oe,overview:E,earthZoom:we,inTransit:I,flight:ne,rule:v.get(ne?.pirId),conditions:he,playing:t.playing,rate:t.rate,seed:U,available:ue.size,shots:Y})}function be(){B=Ig(n,{source:ut(i),sourceAsset:i,mode:_,initialFraming:a,onAssign:c,onExit:f,onSource:()=>d(L),onEarth:o?q=>{Di(e,i.id,t.t)||(q==null?(A=!A,A||(T=!!L)):I?M=gt(q,1,16):P=gt(q,1,16),de(performance.now(),!0))}:void 0,onMode:g.length===2?()=>{_=_==="EO"?"SAR":"EO",de(performance.now(),!0)}:void 0,onTime:q=>{q==="toggle"?t.playing?t.pause():t.play():t.setRate(Ia[gt(Ia.indexOf(Math.abs(t.rate))+(q==="faster"?1:-1),0,Ia.indexOf(120))]),de(performance.now(),!0)},onCycle:q=>{let K=[...Ue(t.t).keys()];A=!1,T=!0,K.length&&(L=K[(Math.max(0,K.indexOf(L))+K.length+q)%K.length]),de(performance.now(),!0)},onShutter:(q,K)=>{if(E){if(I||Di(e,i.id,t.t))return;Bh(q,"Watchfloor-Earth-"+_+"-"+Math.floor(t.t)+"s.png").catch(()=>p("Could not save the Earth view."));return}if(!V||!Ue(t.t).has(L)){de(performance.now(),!0);return}let oe=document.createElement("canvas");oe.width=q.width,oe.height=q.height,oe.getContext("2d").drawImage(q,0,0);let Y=Eg(S.subjectBounds(),K,oe.width/oe.height);V.conditions={...V.conditions,framing:Y},V.quality=V.conditions.detail*Y,V.shotId=La();let se=qg(e,oe,V);h({frame:oe,framing:K,saved:se,asset:e.assets.find(W=>W.id===L),...V})}}),de(performance.now(),!0)}function $(){re=!0,B?.dispose(),S?.dispose()}try{be()}catch(q){throw $(),q}return{update:de,dispose:$}}var jg=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),fM=`<style>
.wf-photo-recap{color:#bad1dc;font:13px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wf-photo-recap header,.wf-photo-recap .pr-frame,.wf-photo-recap .pr-stats{display:flex;align-items:center;gap:12px}
.wf-photo-recap header{justify-content:space-between;flex-wrap:wrap;gap:4px 12px}
.wf-photo-recap h3{margin:0;font-size:16px;font-weight:550;color:#edf7fc}
.wf-photo-recap button{display:flex;align-items:center;gap:7px;color:#9de6e2;min-height:40px;padding:0 3px;background:none;border:0;font:inherit;cursor:pointer}
.wf-photo-recap button:hover{text-decoration:underline}
.wf-photo-recap button:focus-visible{outline:2px solid #9de6e2;outline-offset:2px}
.wf-photo-recap .pr-frame{gap:16px;background:linear-gradient(110deg,#153544,#102631 75%);border-radius:5px;padding:14px 16px}
.wf-photo-recap .pr-label{display:block;color:#efcd99;text-transform:uppercase;letter-spacing:1.25px;font-size:10px;font-weight:600}
.wf-photo-recap .pr-frame strong{display:block;color:#f1f8fb;font-size:18px;line-height:1.25;font-weight:500;margin:3px 0}
.wf-photo-recap .pr-score{position:relative;flex:none;display:grid;place-content:center;text-align:center;width:74px;height:74px;color:#a2f0e4}
.wf-photo-recap .pr-score svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.wf-photo-recap .pr-score b{font-size:19px;font-weight:550;line-height:1.2}
.wf-photo-recap .pr-score span{font-size:11px;color:#cae2e8}
.wf-photo-recap .pr-stats{margin-top:8px;gap:4px 20px;flex-wrap:wrap}
.wf-photo-recap .pr-stats b{color:#edf7fc;font-weight:600}
.wf-photo-recap .pr-empty{margin:2px 0 10px;color:#bad1dc;font:inherit}
@media(max-width:520px){
  .wf-photo-recap .pr-frame{padding:11px;gap:11px}
  .wf-photo-recap .pr-frame strong{font-size:16px}
  .wf-photo-recap .pr-stats{font-size:12px;gap:4px 12px}
}
</style>`,Ip=n=>n.correct&&typeof n.answer=="string"&&n.answer.trim()&&n.answer===n.expected,Zg=n=>n.answer==="Boat repair yard"?"Shipyard":n.answer;function hM(n){let e=Math.round(n.quality*100),t=Ip(n)?Zg(n):n.alias,i=[Ip(n)?n.alias:"Identification missed",n.source,n.mode,tt(n.t)+" UTC"].filter(Boolean).map(jg).join(" \xB7 ");return`<div class="pr-frame">
    <div class="pr-score">
      <svg viewBox="0 0 80 80" fill="none" stroke-width="4" aria-hidden="true">
        <circle cx="40" cy="40" r="36" stroke="#335462"/>
        <circle cx="40" cy="40" r="36" pathLength="100" stroke="currentColor" stroke-dasharray="${e} 100"/>
      </svg>
      <b>${e}%</b><span>Clarity</span>
    </div>
    <div><span class="pr-label">Clearest frame</span><strong>${jg(t)}</strong>${i}</div>
  </div>`}function Jg(n,e,t=[]){let i=Math.min(e,n.duration??1/0),s=t.filter(c=>Number.isFinite(c?.t)&&c.t>=0&&c.t<=i&&typeof c.correct=="boolean"),r=s.filter(Ip),a=new Set(r.map(Zg)).size,o=s.reduce((c,f)=>!Number.isFinite(f.quality)||f.quality<0||f.quality>1?c:!c||f.quality>c.quality||f.quality===c.quality&&f.t>c.t?f:c,null),l=s.length?`<div class="pr-stats">
    <span><b>${r.length} of ${s.length}</b> correct</span>
    <span><b>${a}</b> subject ${a===1?"type":"types"} identified</span>
  </div>`:'<p class="pr-empty">Check a photo match to see your highlights here.</p>';return`${fM}<section class="wf-photo-recap" aria-label="Photo highlights">
    <header><h3>Photo highlights</h3>
      <button type="button" data-open-roll="true">Open photo roll
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M1 8h13m-5-5 5 5-5 5"/></svg>
      </button>
    </header>
    ${o?hM(o):""}${l}
  </section>`}var pM={EO:["EO"],SAR:["EO","SAR"],RF:["RF"]},Kg={EO:"EO (color)",SAR:"SAR (monochrome)"};function e1(n){let e=n.assets||[],t=new Map(e.filter(r=>r.side==="red"&&r.fictional!==!1).map(r=>[Wd(n,r.id),r.id])),i=sr(n),s=new Map((n.pirs||[]).map(r=>[r.id,r]));return{contacts:t,cameras:i,pirs:s}}function Lp(n,e,t){return!e||e.kind==="satellite"?null:t.pirId?t.pirId:e.launchAt===void 0?null:Ni(n,e.id,t.t)?.pirId??null}var Qg=n=>tt(n).slice(0,5),Pp=([n,e])=>Qg(n)+"\u2013"+Qg(e);function Dp(n,e){return n.evidence_requirements?.windows?.findIndex(([t,i])=>e>=t&&e<i)}function Np(n,e,t,i,s=!1){if(!n)return"This assignment is no longer available.";let{t:r,mode:a,quality:o}=i;if(Zt(e,r))return"The camera was parked when this photo was taken.";if(!i.correct||!i.answer||i.answer!==i.expected)return"Match both the subject and its feature.";let l=s&&i.photoRules==null&&n.originalPhotoAssets?.includes(t);if(!t||!(n.assets?.includes(t)||l))return"This subject does not match the assignment.";if(!Number.isFinite(r)||r<(n.issued??0)||r>=n.deadline)return"This photo was taken outside the assignment period.";let c=n.evidence_requirements||{},d=(c.accepted_sensors??pM[n.preferred_sensor]??["EO","SAR"]).filter(p=>Object.hasOwn(Kg,p));if(!d.length)return"This requirement cannot be answered with a photo.";if(!d.includes(a))return"Use "+d.map(p=>Kg[p]).join(" or ")+" for this assignment.";if(Dp(n,r)===-1)return"Take one photo in each window, "+c.windows.map(Pp).join(" and ")+" UTC.";let h=c.minimum_confidence??.6;return!Number.isFinite(o)||o<=0||o>1||o<h?"This assignment needs at least "+Math.round(h*100)+"% photo quality.":null}var t1=(n,e)=>`photo:${n.id}:chapter:${e}`;function kp(n,e,t){let i=Dp(n,t.t);return i==null?`photo:${n.id}:${e.id}:${t.t}:${t.alias}`:t1(n,i)}function uM(n,e,t,i,s){let{windows:r,minimum_observations:a=1}=t.evidence_requirements||{};if(!r&&a<=1)return"This photo qualifies for the assignment.";let o=kp(t,i,s),l=new Set([o]),c=!1;for(let m of Fd(n,s.t)){let u=e.cameras.get(m.source);if(!u)continue;let v=Lp(n,u,m);if((v?v!==t.id:u.launchAt!==void 0)||Np(t,u,e.contacts.get(m.alias),m,!0))continue;let y=kp(t,u,m);l.add(y),y===o&&(m.t<s.t||m.source!==s.source||m.alias!==s.alias||m.mode!==s.mode||m.quality!==s.quality)&&(c=!0)}let f=Math.min(l.size,a)+" of "+a+" photos credited.";if(!r)return f+(c?" Retakes of this frame count once.":"");let d=Dp(t,s.t),h=c?"Window "+(d+1)+" already filled. Only the clearest shot counts.":"This photo qualifies for window "+(d+1)+".";if(l.size>=a)return h+" "+f;let p=r.filter((m,u)=>!l.has(t1(t,u))),g=p.find(([m])=>m>s.t),x=g?"Next window "+Pp(g)+" UTC.":p.length?"Rewind to "+Pp(p[0])+" UTC.":"";return[h,f,x].filter(Boolean).join(" ")}function n1(n,e){let t=e1(n),i=t.cameras.get(e.source),s=Lp(n,i,e);if(!s)return null;let r=t.pirs.get(s),a=Np(r,i,t.contacts.get(e.alias),e);return{pirId:s,eligible:!a,reason:a??uM(n,t,r,i,e)}}function i1(n,e){let t=Fd(n,e);if(!t.length)return[];let{contacts:i,cameras:s,pirs:r}=e1(n),a=new Map;for(let o of t){let{alias:l,source:c,t:f,mode:d,quality:h}=o,p=i.get(l),g=s.get(c);if(!g)continue;let x=g.id,m=Lp(n,g,o);if(!(g.launchAt!==void 0&&!m))for(let u of m?[r.get(m)]:r.values()){if(Np(u,g,p,o,!0))continue;let v=kp(u,g,o);if(a.has(v)&&a.get(v).result.confidence>=h)continue;let{expected:y}=Da(o);a.set(v,{id:v,t:f,completed_at:f,pir:u.id,asset:x,result:{summary:`Photo of ${l} \xB7 ${y}`,sensor:d,confidence:h,explanation:`Captured via ${ut(g)} \xB7 Photo quality ${Math.round(h*100)}%.`}})}}return[...a.values()]}function Fp(n,e){return Uint8ClampedArray.from({length:256},(t,i)=>(Math.min(255,i*n)-127.5)*e+127.5)}function mM(n,e,t,i,s){if(n.drawImage(e,t,t),i===1&&s===1)return;let r=n.getImageData(t,t,e.width,e.height),a=Fp(i,s),{data:o}=r;for(let l=0;l<o.length;l+=4)o[l]=a[o[l]],o[l+1]=a[o[l+1]],o[l+2]=a[o[l+2]];n.putImageData(r,t,t)}function gM(n,{alias:e,mode:t,t:i,quality:s,conditions:r,gain:a=1,contrast:o=1}){let l=document.createElement("canvas"),c=Ba({quality:s,conditions:r}),f=Math.round(n.width*.035);l.width=n.width+2*f,l.height=f+n.height+Math.round(n.width*(c?.145:.11));let d=l.getContext("2d",{alpha:!1});return d.fillStyle="#f7f5ed",d.fillRect(0,0,l.width,l.height),mM(d,n,f,a,o),d.translate(f,f+n.height),d.scale(n.width/1e3,n.width/1e3),d.fillStyle="#286965",d.font='600 13px "Helvetica Neue", Arial, sans-serif',d.letterSpacing="3px",d.fillText("WATCHFLOOR",0,39),d.letterSpacing="0px",d.fillStyle="#142e38",d.font="34px Georgia, serif",d.fillText(e,0,79,680),d.textAlign="right",d.font="19px ui-monospace, monospace",d.fillText(tt(i)+" UTC",1e3,77),d.fillStyle="#286965",d.font='600 14px "Helvetica Neue", Arial, sans-serif',d.letterSpacing="2px",d.fillText(t+" FILTER",1e3,39,280),c&&(d.textAlign="left",d.font="16px ui-monospace, monospace",d.letterSpacing="0px",d.fillText(c,0,115,1e3)),l}async function s1(n,e){let t=gM(n,e),i=await new Promise(r=>t.toBlob(r,"image/png"));if(!i)throw new Error("Could not encode the print");let s=document.createElement("a");s.download=Qd(e)+".png",s.href=URL.createObjectURL(i);try{s.click()}finally{setTimeout(()=>URL.revokeObjectURL(s.href),3e4)}}var xM=[["Survey vessel","A-frame and reel","The yellow frame spans the stern. A cable runs from a large reel up to the crossbar."],["Support vessel","Crane and crates","A single yellow crane reaches back over the work deck beside two rows of strapped crates."],["Floating transfer vessel","Parallel pipes","Long parallel pipes cross a rust-red deck between rows of circular fittings."],["Container ship","Two deck cranes","Two cranes stand on opposite sides of the cargo bays."],["Rescue vessel","Paired launches","Two small launches sit side by side behind the bridge."],["Research vessel","Domes and sample cage","Two white domes stand behind the bridge. A round sampling cage hangs from a tall lattice frame at the stern."],["Ship with enclosed deck","Closed boat shed","A broad roof and shutter doors enclose the space just forward of the stern."],["Ship carrying boats","Open boat deck","Two boats hang above the open deck, one on each side of a narrow walkway."]];function vM(n,e){let{featureIndex:t,accepted:i}=Pg(n,e),s=["Jet aircraft","Glider","Helicopter","Propeller aircraft"],r=i.map(o=>bp[o].toLowerCase()).join(" and "),a=i.length>1?"The main subject is a jet. Its nose points between the "+r+" edges of the photo.":"The main subject is a jet. Its nose points toward the "+r+" edge of the photo.";return{category:"description",index:0,featureIndex:t,accepted:i,prompt:"Where does the nose point?",options:s.map((o,l)=>[o,bp[l],a])}}var yM=[["Shipyard","Gantry and cradle","A travelling gantry spans the slipway. Scaffolding surrounds a steel hull on blocks beside the ribbed fabrication halls."],["Solar farm","Rows of blue panels","The blue panels form parallel rows beside the service sheds. Look for the gaps between rows."],["Coastal wind farm","Three tall rotors","Three towers rise above the shore. Look for the long blades meeting at a hub on each tower."],["Greenhouses","Glass roof ridges"]],Zn=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"
  fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,wM="M2 22h36l7-3-4 9H6zm29 0V11h9l-1 9m-8-5h8m-5-4V6m-2 0h4",bM=["M5 22V9h21v13M2 9h27M12 22a4 4 0 1 1 8 0M16 18l10-9","M3 22v-5h9v5m2 0v-5h8v5m2 0V11h4v11M26 11 8 5l-2 2 18 7M7 7v6","M3 20V11h25v9M3 14h25M3 17h25M8 11V7h4v4m8 0V7h4v4","M5 22V9h3v13M5 9l9-6M8 11l6-8m1 19V9h3v13m-3-13 9-6-6 8M20 22v-6h9v6M10 22v-6h3v6","M3 20h11l-2-4H4zm13 0h12l-3-4h-8zM4 15h8m6 0h7M7 15v-3h3v3m11 0v-3h3v3M6 25h5","M4 22V3h8v19M4 4l8 6-8 5 8 6M4 4H1v11m0 0h5v5H1zM24 22v-7h6v7M24 15a3 3 0 1 1 6 0m-8 0a3 3 0 1 0-6 0v7","M3 22V9h21l4 5v8M6 22v-9h15v9M6 16h15M6 19h15","M3 22V11h2v11M5 12h9M7 15h18l-4 5H10zM11 15l2-4h6l2 4"].map(n=>wM+n),_M=["M2 28h44M4 28 6 7h2l1 21m17 0 1-21h2l2 21M2 3h30v4H2zM16 7v5l-2 2h4M10 18h15l-3 5h-9zM14 23v5m7-5v5M33 28V12l6-2 7 2v16m-10-1v-9h7v9m-7-6h7","M2 28h44M6 12h15l-3 11H3zM10 12 7 23m10-11-3 11M5 17h14M10 23v5M29 12h15l-3 11H26zM33 12l-3 11m10-11-3 11M28 17h14m-9 6v5M20 8a4 4 0 1 1 8 0m-12 0h-2m18 0h2M18 4l-2-2m14 2 2-2","M2 28h44M8 28l1-13 1 13M9 15V8m0 7-6 4m6-4 6 4M23 28l1-17 1 17M24 11V2m0 9-8 5m8-5 8 5M38 28l1-13 1 13M39 15V8m0 7-6 4m6-4 6 4","M3 28V13l10-8 11 8 11-8 10 8v15zM3 13h42M3 20h42M8 9v19M13 5v23M18 9v19M24 13v15M30 9v19M35 5v23M40 9v19"];function MM(n,e=0,t=!1){if(n.kind==="shore")return{category:"shore site",options:yM,sketches:_M,index:{yard:0,solar:1,wind:2}[n.theme]};if(mn(n))return vM(e,t);let i={survey:0,support:1,transfer:2,container:3,rescue:4,research:5,onyx:6,ember:7}[pi(n)],s=Number(n.id.split("-").at(-1))%2===0,r=i>=6||i===0||i===1?[0,6,1,7]:i<4?s?[7,6,2,3]:[0,1,2,3]:s?[4,5,6,7]:[0,6,4,5];return{category:"vessel",options:r.map(a=>xM[a]),sketches:r.map(a=>bM[a]),index:r.indexOf(i)}}function SM(n){return`<svg viewBox="0 0 48 32" width="52" height="35" stroke="currentColor" stroke-width="1.3"
    stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">
    <path d="${n}"/></svg>`}function EM(n,e,t){let i=document.createElement("canvas");i.width=112,i.height=72;let s=i.getContext("2d");s.drawImage(n,0,0,i.width,i.height);let{data:r}=s.getImageData(0,0,i.width,i.height);return(a,o)=>{let l=new Uint16Array(64),c=Fp(a,o);for(let d=0;d<r.length;d+=4){let h=.2126*c[r[d]]+.7152*c[r[d+1]]+.0722*c[r[d+2]];l[Math.floor(h/4)]++}if(t){let d=h=>{let p=h*r.length/4;return l.findIndex(g=>(p-=g)<=0)};t(d(.1),d(.5),d(.9)),t=null}let f=Math.max(...l);e.setAttribute("d",Array.from(l,(d,h)=>`M${h} 32v-${Math.round(31*Math.sqrt(d/f))}`).join(""))}}function TM(n,{weather:e,interference:t,darkness:i,detail:s,framing:r}={},a,o,l){return r<.45?"Tight crop or off-center subject. Check the edges for missing features.":t>.5?"Interference can break up outlines. Check that lines connect across the frame.":o<14||i>.65?"Dark frame. Raise exposure to separate shapes in shadow.":o>51?"Bright frame. Lower exposure to check the highlights.":l-a<10||e>.55?"Try more contrast to separate faint outlines from the background.":s<.5||n<.6?"Fine details may be lost. Compare large shapes before deciding.":"Check the edges of the frame and the details in shadow."}function AM(n,e,t){let i=n("[data-exposure]"),s=n("[data-contrast]"),r=n("[data-neutral]"),a=n(".im-view"),o=EM(e,n(".im-histogram path"),t),l;function c(){let f=i.valueAsNumber,d=s.valueAsNumber,h=2**f,p=1+d/100;l={gain:h,contrast:p},r.disabled=!f&&!d,a.style.setProperty("--tones",r.disabled?"none":`brightness(${h}) contrast(${p})`),n("[data-ev]").textContent=(f>0?"+":"")+f.toFixed(1)+" EV",n("[data-percent]").textContent=(d>0?"+":"")+d+"%",o(h,p)}return r.onclick=()=>{i.value=s.value="0",c(),i.focus({preventScroll:!0})},i.oninput=s.oninput=c,c(),()=>l}function r1(n,{asset:e,alias:t,source:i,mode:s,quality:r,conditions:a,t:o,orbital:l=!1,frame:c,shotId:f,storage:d,onClose:h,onSubmit:p,previousShot:g,comparisons:x=[],loadComparison:m,onRetake:u}){a=dl(a);let v=[2,0,3,1],y=document.activeElement,{category:w,options:_,sketches:S,index:A,accepted:P=[A],prompt:M="Which feature can you see?"}=MM(e,o,l),[E,,I]=_[A],T=document.createElement("section");T.className="wf-imagery",T.setAttribute("role","dialog"),T.setAttribute("aria-modal","true"),T.setAttribute("aria-label","Image review"),T.innerHTML=`
    <header class="im-top">
      <div class="im-title im-label">${Zn("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5m4 0 3-4 2 2 2-3 3 5zm1-7h.1")}<span>Image review</span></div>
      <div class="im-meta"><strong class="im-contact"></strong><span class="im-source"></span></div>
      <div class="im-readings"><div class="im-quality"></div><time>${tt(o)} UTC</time></div>
      <button type="button" data-print aria-label="Save print as PNG" title="Save the full current photo with your adjustments as a framed PNG">${Zn("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save print</span></button>
      <button type="button" data-retake hidden aria-label="Retake photo" title="Retake photo">${Zn("M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0")}<span>Retake</span></button>
      <button type="button" data-close aria-label="Close image review" title="Close (Esc)">${Zn("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="im-workspace">
      <div class="im-storage" id="im-storage" role="status"></div>
      <div class="im-view">
        <div class="im-film" role="img" aria-label="Captured image of the contact"></div>
        <div class="im-comparison" hidden>
          <div class="im-mask"><img class="im-film" draggable="false" alt="Previous photograph"></div>
          <span class="im-prior"></span>
          <span class="im-current"></span>
          <select class="im-picker" aria-label="Earlier photo to compare" hidden></select>
          <div class="im-divider" role="slider" aria-label="Comparison divider" tabindex="0" aria-valuemin="0" aria-valuemax="100">
            ${Zn("M9 8l-4 4 4 4m6-8 4 4-4 4")}</div>
        </div>
        <div class="im-print-status" role="status" aria-atomic="true"></div>
      </div>
      <div class="im-tools" role="group" aria-label="Image controls">
        <div class="im-zoom">
          <button type="button" data-out aria-label="Zoom out" title="Zoom out (\u2212)">${Zn("M5 12h14")}</button>
          <output aria-label="Magnification" aria-live="off"></output>
          <button type="button" data-in aria-label="Zoom in" title="Zoom in (+)">${Zn("M5 12h14M12 5v14")}</button>
          <button type="button" data-reset aria-label="Fit to view" title="Fit to view (0)">${Zn("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button>
        </div>
        <button type="button" data-compare hidden aria-pressed="false" aria-label="Compare with previous photo">${Zn("M10 5H3v14h7M14 5h7v14h-7M12 2v20")} Compare</button>
        <div class="im-tones">
          <svg class="im-histogram" aria-hidden="true" viewBox="0 0 64 32" preserveAspectRatio="none"><title>Current photo \xB7 brightness distribution</title><path/></svg>
          <label>Exposure <span data-ev></span><input type="range" aria-label="Exposure" data-exposure min="-2" max="2" step=".1" value="0"></label>
          <label>Contrast <span data-percent></span><input type="range" aria-label="Contrast" data-contrast min="-80" max="80" value="0"></label>
          <button type="button" data-neutral aria-label="Reset adjustments" title="Reset exposure and contrast">${Zn("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
        </div>
      </div>
    </div>
    <div class="im-panel">
      <span class="im-step im-label">Visual identification</span>
      <div class="im-intro">
        <div class="im-mobile-heading">
          <span class="im-prompt">Zoom to 1.5\xD7 to inspect</span>
          <button type="button" class="im-details-toggle" aria-controls="im-details" aria-expanded="false">
            Image details ${Zn("M6 9l6 6 6-6")}
          </button>
        </div>
        <div id="im-details">
          <h2>What\u2019s in the frame?</h2>
          <p class="im-guidance"></p>
          <div class="im-capture">${Ba({quality:r,conditions:a})}</div>
        </div>
      </div>
      <div role="group" aria-label="Observed feature">
        <h3>${M} <span class="im-locked">Zoom to 1.5\xD7</span></h3>
        <div class="im-features">${v.map((J,le)=>`<button type="button" class="im-feature" aria-pressed="false" disabled><b aria-hidden="true">${"ABCD"[le]}</b>${_[J][1]}</button>`).join("")}</div>
      </div>
      <div role="group" aria-label="Subject">
        <h3>Which ${w} fits?</h3>
        <div class="im-options">${_.map(([J],le)=>`<button type="button" class="im-option" aria-pressed="false" disabled><b aria-hidden="true">${le+1}</b><span>${J}</span>${S?SM(S[le]):""}</button>`).join("")}</div>
      </div>
      <div class="im-note">
        <div role="status" aria-atomic="true">
          <strong>Zoom to 1.5\xD7 to inspect the photo.</strong>
          <p>Scroll, pinch or press + to zoom. Drag to pan.</p>
          <div class="im-credit" hidden><strong></strong><p></p></div>
        </div>
        <div class="im-actions">
          <button type="button" data-skip>Leave unassessed</button>
          <button type="button" data-check disabled>Check match</button>
          <button hidden type="button" data-done>Back to globe ${Zn("M3 12h18m-6-6 6 6-6 6")}</button>
        </div>
      </div>
    </div>`;let R=J=>T.querySelector(J),U=R(".im-view"),L=R(".im-film"),B=R("[data-done]"),N=R("[data-check]"),V=R("[data-skip]"),ae=R(".im-details-toggle"),re=!1;ae.onclick=()=>{re=!re,ae.setAttribute("aria-expanded",String(re))};let ie=[...T.querySelectorAll(".im-feature")],ee=[...T.querySelectorAll(".im-option")],ce=R("[data-in]"),Pe=R("[data-out]");R(".im-contact").textContent=t,R(".im-source").textContent=i?.name||(typeof i=="string"?i:"Captured image"),R(".im-quality").textContent="Quality "+Math.round(gt(r,0,1)*100)+"%";let Ue=R("[data-retake]");Ue.hidden=!u,Ue.onclick=()=>{ne||Ue.hidden||!u||(Se(),u())};let de=AM(R,c,(J,le,ve)=>{R(".im-guidance").textContent=TM(r,a,J,le,ve)}),be=R("[data-print]"),$=R(".im-print-status"),q={failed:"Photo could not be saved. Use Save print before leaving this review.",session:"Photo saved for this session only. Use Save print to keep a copy.","outside-roll":"The roll already holds 10 later photos. You can still check this match. Use Save print to keep a copy."}[d];q&&(R(".im-storage").textContent=q,T.setAttribute("aria-describedby","im-storage"),be.setAttribute("aria-describedby","im-storage"));let K,oe=!1;be.onclick=async()=>{if(!(ne||oe)){oe=!0,clearTimeout(K),be.setAttribute("aria-busy","true"),$.textContent="Preparing print\u2026";try{await s1(c,{alias:t,mode:s,t:o,shotId:f,quality:r,conditions:a,...de()}),$.textContent="PNG download started"}catch{$.textContent="Couldn\u2019t save the print. Try again."}finally{oe=!1,be.setAttribute("aria-busy","false"),ne||(K=setTimeout(()=>{$.textContent=""},3500))}}},L.append(c),n.append(T);let Y=1,se=0,W=0,Z=0,pe=0,ge=0,z=0,De=!1,X=!1,ne=!1,ue=new Map,k=R(".im-comparison"),C=R(".im-mask img"),G=R("[data-compare]"),fe=R(".im-divider"),we=R(".im-picker"),he=50;function Ne(J){he=gt(Math.round(J),0,100),k.style.setProperty("--split",he+"%"),fe.setAttribute("aria-valuenow",he),fe.setAttribute("aria-valuetext",he+"% previous photo")}if(g?.url){let le=function(ve){let Ge=J(ve);R(".im-prior").textContent="Previous \xB7 "+tt(ve.t)+`Z
`+[ve.alias,ve.mode].filter(Boolean).join(" \xB7 "),C.alt="Previous photograph \xB7 "+Ge,G.title="Compare with "+Ge,C.src=ve.url};R(".im-current").textContent="Current \xB7 "+tt(o)+`Z
`+t,C.onload=()=>{G.hidden=!1};let J=ve=>[ve.alias,ve.source,ve.mode,tt(ve.t)+"Z"].filter(Boolean).join(" \xB7 ");if(le(g),x.length>1&&m){let ve=0,Ge=0;for(let[at,ft]of x.entries()){let kt=document.createElement("option");kt.value=String(at),kt.textContent=at+1+"  \xB7  "+J(ft),we.append(kt)}we.hidden=!1,we.onchange=async()=>{let at=Number(we.value),ft=++Ge;we.setAttribute("aria-busy","true");let kt;try{kt=at===0?g:await m(x[at])}catch{}ne||ft!==Ge||(we.setAttribute("aria-busy","false"),kt?.url?(ve=at,le(kt)):(we.value=String(ve),clearTimeout(K),$.textContent="Couldn\u2019t open that photo. The previous photo is still shown.",K=setTimeout(()=>{$.textContent=""},3500)))}}G.onclick=()=>{k.hidden=!k.hidden,G.setAttribute("aria-pressed",String(!k.hidden)),Ne(50)},fe.onpointerdown=ve=>{ve.button||(fe.setPointerCapture(ve.pointerId),fe.focus({preventScroll:!0}))},fe.onpointermove=ve=>{if(!fe.hasPointerCapture(ve.pointerId))return;let Ge=U.getBoundingClientRect();Ne((ve.clientX-Ge.left)/Ge.width*100)}}function Ie(J,le){R(".im-note strong").textContent=J,R(".im-note p").textContent=le}function Oe(){let J=Math.max(0,(Z*Y-U.clientWidth)/2),le=Math.max(0,(pe*Y-U.clientHeight)/2);se=gt(se,-J,J),W=gt(W,-le,le),U.style.setProperty("--position",`translate(${se}px,${W}px) scale(${Y}) translate(-50%,-50%)`),R("output").value=(Math.floor(Y*10)/10).toFixed(1)+"\xD7",Pe.disabled=Y<=1,ce.disabled=Y>=6,!De&&Y>=1.5&&(De=!0,R(".im-locked").hidden=!0,R(".im-prompt").textContent="Review photo",[...ie,...ee].forEach(ve=>ve.disabled=!1),Ie("Select a feature and a subject.","Use A\u2013D and 1\u20134, or select above."))}function $e(){let J=Math.min(U.clientWidth/c.width,U.clientHeight/c.height);J&&(Z=J*c.width,pe=J*c.height,se=ge*Z,W=z*pe,U.style.setProperty("--width",Z+"px"),U.style.setProperty("--height",pe+"px"),Oe())}let Ee=new ResizeObserver($e);Ee.observe(U),$e();function Ae(J,le=0,ve=0,Ge=0,at=0){let ft=gt(Y*J,1,6);se=le+(se-le)*ft/Y+Ge,W=ve+(W-ve)*ft/Y+at;let kt=ft!==Y;Y=ft,Oe(),Z&&(kt||Ge)&&(ge=se/Z),pe&&(kt||at)&&(z=W/pe)}function ze(){Y=1,se=W=ge=z=0,Oe()}ce.onclick=()=>Ae(1.5),Pe.onclick=()=>Ae(1/1.5),R("[data-reset]").onclick=ze,U.addEventListener("wheel",J=>{if(J.target===we)return;J.preventDefault();let le=U.getBoundingClientRect(),ve=J.deltaY*(J.deltaMode===1?16:J.deltaMode===2?le.height:1);Ae(Math.exp(-gt(ve,-160,160)*.0042),J.clientX-le.left-le.width/2,J.clientY-le.top-le.height/2)},{passive:!1});function Xe(){let[J,le=J]=ue.values();return[(J.clientX+le.clientX)/2,(J.clientY+le.clientY)/2,Math.max(1,Math.hypot(J.clientX-le.clientX,J.clientY-le.clientY))]}U.onpointerdown=J=>{J.button||ue.size>=2||J.target===we||fe.contains(J.target)||(U.setPointerCapture(J.pointerId),ue.set(J.pointerId,J))},U.onpointermove=J=>{if(!ue.has(J.pointerId))return;let[le,ve,Ge]=Xe();ue.set(J.pointerId,J);let[at,ft,kt]=Xe(),Vt=U.getBoundingClientRect();Ae(kt/Ge,le-Vt.left-Vt.width/2,ve-Vt.top-Vt.height/2,at-le,ft-ve)},U.onpointerup=U.onpointercancel=U.onlostpointercapture=J=>ue.delete(J.pointerId);let Te,je;function j(J,le){!De||X||ne||(J===ie?Te=v[le]:je=le,J.forEach((ve,Ge)=>ve.setAttribute("aria-pressed",String(le===Ge))),N.disabled=Te==null||je==null,Ie(Te==null?"Select a feature.":je==null?"Select a subject.":"Ready to check.",[_[Te]?.[1],_[je]?.[0]].filter(Boolean).join(" \xB7 ")))}N.onclick=()=>{if(!De||X||ne||Te==null||je==null)return;X=!0,T.classList.add("im-reviewed"),R(".im-prompt").textContent="Photo reviewed",Ue.hidden=V.hidden=N.hidden=!0;let J=P.includes(Te),le=je===A&&J,ve=_[je][0],Ge=_[Te][1];function at(It,nn,Oi,zi){It.disabled=!0,!(!zi&&nn!==Oi)&&(It.classList.add(zi?"match":"miss"),It.querySelector("b").innerHTML=Zn(zi?"M5 12l4 4L19 6":"M6 6l12 12M6 18 18 6"))}ee.forEach((It,nn)=>at(It,nn,je,nn===A)),ie.forEach((It,nn)=>at(It,v[nn],Te,P.includes(v[nn])));let ft=le?"Match":je===A?"Feature mismatch":J?"Subject mismatch":"No match",kt=(J?"Feature confirmed":"Feature mismatch")+" (\u201C"+Ge+"\u201D). "+I;Ie(ft+" \xB7 "+E,kt),B.hidden=!1;let Vt=p({correct:le,answer:ve,expected:E,cue:kt,observed:Ge,...a?{conditions:a}:{}});if(typeof Vt?.pirId=="string"&&typeof Vt.eligible=="boolean"&&typeof Vt.reason=="string"){let It=R(".im-credit");R(".im-credit strong").textContent=Vt.pirId+(Vt.eligible?" \xB7 Qualifies":" \xB7 No credit"),R(".im-credit p").textContent=Vt.reason,It.classList.add(Vt.eligible?"qualifies":"uncredited"),It.hidden=!1,le&&!Vt.eligible&&u&&(R(".im-actions").append(Ue),Ue.hidden=!1)}R(".im-panel").scrollTop=0,B.focus()};function Se(){ne||(ne=!0,clearTimeout(K),Ee.disconnect(),window.removeEventListener("keydown",Le,!0),T.remove(),y?.focus?.({preventScroll:!0}))}function _e(){ne||(Se(),h())}function Le(J){if(J.altKey||J.metaKey||J.ctrlKey)return;if(J.stopPropagation(),J.key==="Tab"){let ve=[...T.querySelectorAll('button:enabled,input:enabled,select:enabled,[tabindex="0"]')].filter(at=>!at.closest("[hidden]")&&at.getClientRects().length),Ge=ve.indexOf(document.activeElement);(Ge<0||Ge===(J.shiftKey?0:ve.length-1))&&(J.preventDefault(),ve[J.shiftKey?ve.length-1:0].focus());return}if(J.target===we)return;if(J.target===fe){let ve={ArrowLeft:he-2,ArrowRight:he+2,Home:0,End:100}[J.key];if(Number.isFinite(ve)){J.preventDefault(),Ne(ve);return}}if(J.target.type==="range"&&J.key.startsWith("Arrow"))return;let le={Escape:_e,"+":ce.onclick,"=":ce.onclick,"-":Pe.onclick,0:ze,ArrowLeft:()=>Ae(1,0,0,48,0),ArrowRight:()=>Ae(1,0,0,-48,0),ArrowUp:()=>Ae(1,0,0,0,48),ArrowDown:()=>Ae(1,0,0,0,-48)};/^[1-4]$/.test(J.key)?j(ee,Number(J.key)-1):/^[a-d]$/i.test(J.key)?j(ie,"abcd".indexOf(J.key.toLowerCase())):le[J.key]&&(J.preventDefault(),le[J.key]())}R("[data-close]").onclick=B.onclick=V.onclick=_e;for(let J of[ie,ee])J.forEach((le,ve)=>le.onclick=()=>j(J,ve));return window.addEventListener("keydown",Le,!0),ce.focus({preventScroll:!0}),Se}function RM(n,e){let{id:t,t:i,kind:s,side:r,severity:a}=n,o=e.pir??e.effects?.[0]?.target?.pir,l=o||"Requirement",c=`The temporary priority request for ${l} has ended.`,f={id:t,t:i,kind:s,side:r,severity:a,pir:o};if(s==="white_recovery")return{...f,title:`${l} \xB7 Priority restored`,detail:c,effects:[]};let d=(n.effects||[]).filter(g=>g.type==="priority").map(({type:g,operation:x,value:m,start:u,end:v})=>({type:g,operation:x,value:m,start:u,end:v,target:{pir:o}})),h=d.find(g=>g.operation==="set"),p=h?`${l} is now P${h.value}.`:"White Cell has updated the collection priority.";return{...f,end:n.end,title:`${l} \xB7 Priority update`,detail:p,recovery:c,effects:d}}function ws(n){let e=n.events||[],t=new Set((n.assets||[]).filter(l=>l.side==="red").map(l=>l.id)),i=l=>l.side==="red"||l.kind?.startsWith("red_")||t.has(l.asset),s=new Set(e.filter(i).map(l=>l.id).filter(Boolean)),r=l=>s.has(l)||l?.startsWith("RED-"),a=new Map,o=e.filter(l=>!i(l)&&!r(l.id));for(let l of o)(l.trigger_id||l.id?.startsWith("DESK-")||l.dependencies?.some(r))&&a.set(l.id,l);return o.map(l=>{let c=l.recovers??l.dependencies?.find(u=>a.has(u)),f=a.get(c)||a.get(l.id);if(f)return RM(l,f);let{observations:d,state_change:h,public_manifest:p,decision_id:g,tool:x,...m}=l;return m.effects&&(m.effects=m.effects.filter(u=>!t.has(u.target?.asset))),m})}var CM=`
.wf-modal:has(.wf-history){width:740px}
.wf-history{color:#aec3d0;line-height:1.55;font-size:12px;overflow-wrap:anywhere}
.wf-history .lh-filter{display:flex;gap:10px}
.wf-history :is(input,select,button){background:#102735;border:1px solid #3b5869;border-radius:3px;color:#e6f4f7;padding:10px}
.wf-history input{min-width:0;flex:1}
.wf-history output{display:block;margin:14px 0;color:var(--cyan);font-variant-numeric:tabular-nums}
.wf-history .lh-list{max-height:min(480px,53vh);overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}
.wf-history details{border-top:1px solid var(--line)}
.wf-history summary{display:grid;grid-template-columns:12px 75px 110px 1fr;gap:8px;cursor:pointer;padding:12px 6px;color:var(--text);align-items:baseline}
.wf-history summary::before{content:"\u25B8";color:var(--cyan)}
.wf-history [open] summary::before{content:"\u25BE"}
.wf-history summary:hover,.wf-history [open] summary{background:#142b38}
.wf-history time{font-variant-numeric:tabular-nums;color:#a5bccb}
.wf-history small{text-transform:uppercase;letter-spacing:.65px;color:var(--cyan);font-size:9px}
.wf-history .white{color:var(--gold)}
.wf-history article{background:#08141d;padding:15px 20px}
.wf-history article button{color:var(--cyan);margin-top:16px}
.wf-history h3{margin:14px 0 4px;font-weight:500;color:var(--text);font-size:12px}
.wf-history dl{display:grid;grid-template-columns:1fr 2fr;gap:3px 12px;margin:5px 0}
.wf-history dt{color:#8faaba;text-transform:capitalize}
.wf-history dd{margin:0}
@media(max-width:620px){
  .wf-history summary{grid-template-columns:12px 76px 1fr}
  .wf-history summary span{grid-column:2/-1}
  .wf-history .lh-filter{flex-wrap:wrap}
  .wf-history input{flex-basis:100%}
}`;function Jn(n,e,t){let i=document.createElement(e);return t!=null&&(i.textContent=t),n.append(i),i}var nf=n=>String(n).replaceAll("_"," ");function tf(n,e,t){if(!t||!Object.keys(t).length)return;Jn(n,"h3",e);let i=Jn(n,"dl");function s(r,a=""){for(let[o,l]of Object.entries(r)){if(l==null)continue;let c=a+nf(o);typeof l=="object"?s(l,c+" \xB7 "):(Jn(i,"dt",c),Jn(i,"dd",typeof l=="number"&&/^(start|end|reported_at|maintenance_until|hold_until)$/.test(o)?tt(l)+"Z":nf(l)))}}s(t)}function IM(n,e,t){Jn(n,"p",e.detail),tf(n,"Event record",{id:e.id,asset:e.asset,requirement:e.pir,severity:e.severity,mode:e.agent_mode});for(let i of e.effects||[]){let{type:s,operation:r,value:a,start:o,end:l,target:c}=i;tf(n,"Exercise effect",{type:s,operation:r,value:a,start:o,end:l,target:c})}e.dependencies?.length&&tf(n,"Linked events",{depends_on:e.dependencies.join(", ")}),t&&tf(n,"Delivered evidence",{sensor:t.sensor,confidence:Number((t.confidence*100).toFixed(2))+"%",qualifies:t.supports_requirement})}function a1(n,e,t,{focus:i,seek:s,close:r}){let a=new Map((e.collections||[]).filter(x=>x.t<=t&&x.completed_at<=t).map(x=>[x.id,x.result])),o=Ws(ws(e),t).slice().sort((x,m)=>m.t-x.t).map(x=>{let m=x.kind==="collection_result"?a.get(x.collection):null,u=x.kind?.startsWith("collection_")?"blue":x.side,v=[x.title,x.detail,x.id,x.pir,x.asset,x.agent_mode,nf(x.kind),tt(x.t),m?.sensor,JSON.stringify(x.effects)].join(" ").toLowerCase();return{event:x,group:u,search:v,result:m}});n.innerHTML=`<div class="wf-history"><style>${CM}</style>
    <div class="lh-filter"><input type="search" aria-label="Search events" placeholder="Search title, actor, time or requirement">
    <select aria-label="Event category"><option value="">All events</option>
    <option value="white">White</option><option value="blue">Evidence &amp; tasks</option></select>
    <select aria-label="Event order"><option>Newest first</option><option>Oldest first</option></select></div>
    <output aria-live="polite"></output><div class="lh-list"></div></div>`;let l=n.firstElementChild,c=l.querySelector("input"),[f,d]=l.querySelectorAll("select"),h=l.querySelector("output"),p=l.querySelector(".lh-list");function g(){let x=c.value.toLowerCase().trim(),m=o.filter(v=>(!f.value||f.value===v.group)&&v.search.includes(x));d.selectedIndex&&m.reverse(),h.textContent=m.length+" of "+o.length+" events \xB7 Through "+tt(t)+"Z";let u=document.createDocumentFragment();m.length||Jn(u,"p",o.length?"No matches. Try another search or category.":"No events yet.");for(let{event:v,group:y,result:w}of m){let _=Jn(u,"details"),S=Jn(_,"summary");Jn(S,"time",tt(v.t)+"Z"),Jn(S,"small",nf(v.kind||y)).className=y||"",Jn(S,"span",v.title),_.addEventListener("toggle",()=>{if(!_.open||_.querySelector("article"))return;let A=Jn(_,"article");IM(A,v,w);let P=Jn(A,"button","\u21BA Replay at "+tt(v.t)+"Z");P.type="button",P.onclick=()=>{r(),s(v.t),v.asset&&i?.(v.asset)}})}p.replaceChildren(u),p.scrollTop=0}c.oninput=f.onchange=d.onchange=g,g()}function o1(){let n,e,t,i,s,r,a,o,l=-10,c=!1,f=!1;function d(v,y=0){let w=n.createGain();return w.gain.value=y,w.connect(v),w}function h(v,y,w,_=1){let S=n.createBufferSource(),A=n.createBiquadFilter();return S.buffer=t,S.playbackRate.value=_,A.type=v,A.frequency.value=y,A.Q.value=.65,S.connect(A).connect(w),{source:S,filter:A}}function p(v,y,w,_){let S=d(e),A=S;n.createStereoPanner&&(A=n.createStereoPanner(),A.pan.value=_,A.connect(S));let{source:P,filter:M}=h(v,y,A,w);return P.loop=!0,P.start(0,Math.random()*t.duration),(E,I,T)=>{M.frequency.setTargetAtTime(I,E,.45),S.gain.setTargetAtTime(T,E,.55)}}function g(){let v=globalThis.AudioContext||globalThis.webkitAudioContext;if(!v)throw new Error("Web Audio unavailable");n=new v,e=d(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let y=t.getChannelData(0);for(let w=0;w<y.length;w++)y[w]=Math.random()*2-1;i=p("lowpass",240,.831,-.22),s=p("bandpass",1200,1.013,.32),r=p("bandpass",470,.967,-.37),a=d(e);for(let[w,_]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let S=n.createOscillator();S.frequency.value=w,S.connect(d(a,_)),S.start()}}function x(v,y,w,_){let S=d(e);return S.gain.setValueAtTime(0,v),S.gain.linearRampToValueAtTime(y,v+w),S.gain.exponentialRampToValueAtTime(1e-4,v+_),S}function m(v){let y=n.currentTime;for(let[w,_,S]of[[1,.15,1.4],[2.002,.035,.68]]){let A=n.createOscillator();A.frequency.value=v*w,A.connect(x(y,_,.018,S)),A.start(y),A.stop(y+S)}}function u(){c=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=null}return{async enable(v){if(!(f||c===v)){if(!v){c=!1,await n.suspend();return}try{if(n||g(),await n.resume(),f)return;c=!0,o=void 0,m(330)}catch(y){throw u(),y}}},update(v,y,w,_){if(!c||n.state!=="running")return;let S=n.currentTime,A=S*.73+.43*Math.sin(S*.21),P=.5+.5*Math.sin(A),M=(.5+.5*Math.sin(A-.65))**3,E=.5+.28*Math.sin(S*.39)+.22*Math.sin(S*.93);if(i(S,w?260+270*P:200,w?.31+.25*P:.085),s(S,980+650*M,w?.023+.105*M:0),r(S,380+360*E,w?.075+.115*E:.018),a.gain.setTargetAtTime((w?.46:.88)+.09*Math.sin(S*.17),S,1.2),_&&o!=null&&v>o&&v-o<900&&S-l>1.2){let I=y.find(T=>T.t>o&&T.t<=v&&["collection_result","white_inject"].includes(T.kind));I&&(m(I.kind==="white_inject"?247:494),l=S)}o=v},airCue(v){if(!c||n.state!=="running")return;let y=n.currentTime,w=v==="cut",_=x(y,w?.57:.72,w?.013:.16,w?.71:.92),{source:S,filter:A}=h(w?"lowpass":"bandpass",w?210:230,_);if(A.frequency.exponentialRampToValueAtTime(w?38:1420,y+(w?.5:.19)),w||A.frequency.exponentialRampToValueAtTime(115,y+.78),S.start(y),S.stop(y+1),w){let P=n.createOscillator();P.frequency.setValueAtTime(100,y),P.frequency.exponentialRampToValueAtTime(33,y+.8),P.connect(x(y,.81,.008,1.4)),P.start(y),P.stop(y+1.5)}},shutter(){if(!c||n.state!=="running")return;let v=n.currentTime;for(let[y,w,_]of[[0,2800,.74],[.064,1250,.58]]){let S=v+y,{source:A}=h("bandpass",w,x(S,_,.002,.055));A.start(S,Math.random()*(t.duration-.1)),A.stop(S+.055)}},destroy(){f=!0,u()}}}var Up=new Map,Ft=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),l1=n=>Number((n*100).toFixed(2))+"%",bs=n=>tt(n)+"Z",hl=n=>'<p class="ar-empty">'+n+"</p>";function c1(n,e){let t=new Map([...n.assets||[],...n.satellites||[]].filter(zn).map(x=>[x.id,x])),i=(n.collections||[]).filter(x=>x.t<=e&&t.has(x.asset)),s=Ws(ws(n),e).filter(x=>!x.kind?.startsWith("collection_")||t.has(x.asset)),r=kr({...n,events:s,collections:i},e),a=i.filter(x=>x.completed_at<=e).sort((x,m)=>x.completed_at-m.completed_at),o=x=>x.result.sensor??t.get(x.asset)?.sensor,l=r.map(x=>{let m=x.evidence_requirements||{},u=m.minimum_observations||1,v=m.minimum_confidence??.6,y=m.accepted_sensors||{EO:["EO"],SAR:["EO","SAR"],RF:["RF"]}[x.preferred_sensor]||["EO","SAR","RF"],w=a.filter(M=>M.pir===x.id),_=M=>y.includes(o(M))&&M.result.confidence>=v,S=w.filter(_),A=Math.max(0,u-(x.qualifying_evidence_count??S.length)),P=i.filter(M=>M.pir===x.id&&M.completed_at>e).length;return{p:x,minimum:u,threshold:v,accepted:y,evidence:w,good:S,gap:A,pending:P,qualifies:_}}),f=[[r.filter(x=>x.answer_supported).length+" / "+r.length,"Answered"],[a.length,"Delivered"],[i.length-a.length,"Pending"],[r.filter(x=>x.status==="expired").length,"Expired"]];s.sort((x,m)=>m.t-x.t);let d=l.filter(x=>x.p.answer_supported).map(x=>({...x.good[x.minimum-1],title:x.p.title||x.p.id})).sort((x,m)=>m.completed_at-x.completed_at)[0],h=s.find(x=>x.kind==="white_inject"),p=a[0],g=[d&&{t:d.completed_at,asset:d.asset,label:"Latest answer",title:d.title},p&&p.completed_at!==d?.completed_at&&{t:p.completed_at,asset:p.asset,label:"First delivery",title:p.pir},h&&{...h,label:"Latest disruption"},!p&&s.length&&{...s.at(-1),label:"Opening event"}].filter(Boolean).slice(0,3);return{metrics:f,requirements:l,events:s,highlights:g,sensor:o}}function sf(n,e,t){let i="<time>"+bs(n)+"</time>";return t?i:`<button type="button" data-at="${n}" data-track="${Ft(e)}" title="Replay from ${bs(n)}">\u21BA ${i}</button>`}function d1(n,e,t=!1){return n.map(({p:i,minimum:s,threshold:r,accepted:a,evidence:o,good:l,gap:c,pending:f,qualifies:d})=>{let h=c?`${c} short`:"Met at "+bs(l[s-1].completed_at);return`<details ${t?"open":""} class="ar-case">
      <summary><span class="ar-status ${i.answer_supported?"met":i.status==="expired"?"missed":""}">${Ft(i.status)}</span>
      <strong>${Ft(i.title||i.question)}</strong>
      <span>${l.length}/${s} qualified${f?" \xB7 "+f+" pending":""}</span></summary>
      <div class="ar-content"><b>${Ft(i.id)} \xB7 Due ${bs(i.deadline)}</b><p>${Ft(i.question)}</p>
      <p>${Ft(a.join(" or "))} \xB7 \u2265 ${l1(r)} confidence \xB7 ${h}</p>
      ${o.map(p=>`<article>${sf(p.completed_at,p.asset,t)}
        <strong>${Ft(p.asset)} \xB7 ${Ft(e(p))} \xB7 ${l1(p.result.confidence)}</strong>
        <span>${d(p)?"Qualifies":a.includes(e(p))?"Below threshold":"Context only"}</span>
        <p>${Ft(p.result.summary)}. ${Ft(p.result.explanation)}</p></article>`).join("")||hl("No evidence delivered.")}
      </div></details>`}).join("")||hl("No requirements issued yet.")}function f1(n,e=!1){return n.map(t=>`<article class="ar-event">
    ${sf(t.t,t.asset,e)}<div><small>${Ft((t.kind||t.side||"event").replaceAll("_"," "))}</small>
    <strong>${Ft(t.title)}</strong><p>${Ft(t.detail)}</p></div></article>`).join("")||hl("No events yet.")}function Op(n,e=!1){return n.map(t=>`<article>${sf(t.t,null,e)}
    <strong>${Ft(t.pir)} \xB7 ${Ft(t.judgment)}</strong><p>${Ft(t.text)}</p></article>`).join("")||hl("No assessments recorded at this point in the watch.")}function PM(n){return n.length?`<p><b>${n.filter(t=>t.correct).length} / ${n.length} correct</b></p>`+n.map(Da).map(t=>{let i=t.earlierArtwork?Ft(t.expected):`Your answer was ${Ft(t.answer)}. Expected ${Ft(t.expected)}.`;return`<article><time>${bs(t.t)}</time><strong>${Ft(t.alias)} \xB7 ${Ft(t.source)}</strong>
      <p>${t.correct?"Correct":"Incorrect"} \xB7 ${i}</p>${t.cue?`<p>${Ft(t.cue)}</p>`:""}</article>`}).join(""):hl("No imagery assessments recorded at this time.")}function kM(n,e,t=[],i=c1(n,e)){return`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Watchfloor \xB7 Watch review \xB7 ${bs(e)}</title>
    <style>
      body{max-width:850px;margin:4vw auto;padding:0 5%;color:#182e40;font:15px/1.5 system-ui;overflow-wrap:anywhere}
      h1,h2{line-height:1.2;font-weight:550}h2{margin:2em 0 .4em;border-bottom:2px solid #236467;padding-bottom:.4em}
      small,time,b{color:#21686c}small{display:block;text-transform:uppercase;letter-spacing:.1em}
      p{white-space:pre-wrap;margin:.4em 0}article,details{border-top:1px solid #ccd7da;padding:12px 0}
      article,summary{break-inside:avoid}h2,summary{break-after:avoid}summary{cursor:pointer}span,time,strong{margin-right:1em}
      section{display:flex;flex-wrap:wrap;gap:1.4em;padding:16px 0;border-block:1px solid #236467;margin:2em 0}
      section strong{font-size:22px} .ar-content{margin:1em 0 0 1em}.ar-event{display:flex;align-items:baseline}
      @media print{body{font-size:10pt;margin:0;padding:0}summary{display:block}}
    </style><body><small>WATCHFLOOR / FICTIONAL EXERCISE</small>
    <h1>Watch review</h1><p>Through ${bs(e)} \xB7 ${Ft(n.id)} \xB7 Seed ${Ft(n.seed)}</p>
    <p>Exercise start \xB7 ${Ft(n.epoch)}</p>
    <section>${i.metrics.map(([s,r])=>`<div><strong>${s}</strong><small>${r}</small></div>`).join("")}</section>
    <h2>Imagery assessments</h2>${PM(Lr(n,e))}
    <h2>Analyst assessments</h2>${Op(t,!0)}
    <h2>Evidence and gaps</h2><p>Only delivered observations that meet the stated rules count toward an answer. Confidence values are simulated.</p>
    ${d1(i.requirements,i.sensor,!0)}
    <h2>Event history</h2>${f1(i.events.slice().reverse(),!0)}</body></html>`}function LM(n,e,t,i){let s=kM(n,e,i,t),r=document.createElement("a");r.download="Watchfloor-review-"+tt(e).replaceAll(":","")+".html",r.href=URL.createObjectURL(new Blob([s],{type:"text/html;charset=utf-8"})),r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}function h1(n,e,t,{seek:i,focus:s,close:r}){let a=c1(e,t);Up.has(e.id)||Up.set(e.id,[]);let o=Up.get(e.id),l=()=>o.filter(u=>u.t<=t).sort((u,v)=>v.t-u.t);n.innerHTML=`<div class="wf-review">
    <div class="ar-metrics">${a.metrics.map(([u,v])=>`<div><strong>${u}</strong><small>${v}</small></div>`).join("")}</div>
    ${a.highlights.length?`<div class="ar-highlights">${a.highlights.map(u=>`<div><small>${u.label}</small>${sf(u.t,u.asset)}<span>${Ft(u.title)}</span></div>`).join("")}</div>`:""}
    <nav aria-label="Review sections">${["Evidence","Assessments","Timeline"].map((u,v)=>`<button type="button" data-page="${v}" aria-pressed="${!v}">${u}</button>`).join("")}</nav>
    <section><p>Expand a requirement to see confidence, gaps and delivery times.</p>
      ${d1(a.requirements,a.sensor)}</section>
    <section hidden>
      <div class="ar-input">
        <select aria-label="Assessment subject"><option>Whole watch</option>${a.requirements.map(({p:u})=>`<option value="${Ft(u.id)}">${Ft(u.id+" \xB7 "+u.title)}</option>`).join("")}</select>
        <select aria-label="Analyst judgment"><option>Uncertain</option><option>Supported</option><option>Disputed</option></select>
      </div>
      <textarea maxlength="1200" rows="3" aria-label="Assessment rationale" placeholder="What do you think the evidence shows? What could change your mind?"></textarea>
      <button class="ar-action" data-save type="button" disabled>Record at ${bs(t)}</button>
      <p>Notes stay in this session. Export a copy before reloading.</p>
      <div data-notes aria-live="polite">${Op(l())}</div>
    </section>
    <section hidden>
      <select aria-label="Filter timeline"><option value="">All events \xB7 ${a.events.length}</option>
        ${[...new Set(a.events.map(u=>u.kind).filter(Boolean))].map(u=>`<option value="${Ft(u)}">${Ft(u.replaceAll("_"," "))}</option>`).join("")}</select>
      <div data-events></div>
    </section>
    <footer><button class="ar-action" type="button" data-export>\u2193 Export offline report</button><span>HTML \xB7 Through ${bs(t)}</span></footer>
  </div>`;let c=n.firstElementChild,f=c.querySelectorAll("section"),d=c.querySelectorAll("[data-page]"),[h,p,g]=c.querySelectorAll("select"),x=c.querySelector("textarea"),m=c.querySelector("[data-save]");g.onchange=()=>{c.querySelector("[data-events]").innerHTML=f1(a.events.filter(u=>!g.value||u.kind===g.value))},d.forEach((u,v)=>u.onclick=()=>{f.forEach((y,w)=>y.hidden=w!==v),d.forEach((y,w)=>y.setAttribute("aria-pressed",String(w===v))),v===2&&g.onchange()}),x.oninput=()=>m.disabled=!x.value.trim(),m.onclick=()=>{x.value.trim()&&(o.unshift({t,pir:h.value,judgment:p.value,text:x.value.trim()}),c.querySelector("[data-notes]").innerHTML=Op(l()),x.value="",m.disabled=!0,x.focus())},c.querySelector("[data-export]").onclick=()=>LM(e,t,a,l()),c.addEventListener("click",u=>{let v=u.target.closest("button[data-at]");v&&(r(),i(Number(v.dataset.at)),v.dataset.track&&s?.(v.dataset.track))})}var rf=window.CA=window.CA||{};rf.views=rf.views||{};var p1={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',ship:'<path d="M3 14h18l-4 6H7zM6 14V9h12v5M9 9V5h6v4M12 5V2M2 22l3-1 4 1 4-1 4 1 5-1"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',clouds:'<path d="M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 0 10z"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',reset:'<path d="M4 7a9 9 0 1 1-1 8M3 2v6h6"/>'};function bt(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p1[n]||p1.target}</svg>`}var Ye=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function qe(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function lt(n,e,t,i=""){let s=qe("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var b=null;function DM(n,e,t){if(e=lp(N0(O0(Jp(e)))),!b||b.root!==n||b.payload.id!==e.id)b&&R1(),b={root:n,payload:e,api:t,sound:o1(),clock:_0(e.duration),selected:null,tab:"requirements",view:"theatre",options:{encounters:!window.matchMedia("(prefers-reduced-motion: reduce)").matches,coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,cinematic:!1,quality:"high"},raf:0,lastUI:0,briefing:!e.meta?.briefed,chapter:0,pending:!1,highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),modal:null,lastCheckpoint:performance.now(),lastMessage:null},b.events=al(e,ws(e)),b.lastMessage=e.meta?.command_message,b.clock.seek(e.meta?.playback_time||0),b.clock.setRate(b.briefing?30:e.meta?.playback_rate||30),n.replaceChildren(),NM(),b.world=_g(b.stage,e,{onSelect:y1,onPickStop:w1,onCameraEarthChange:()=>b?.camera?.update(performance.now(),!0),onStatus:i=>{b&&(b.status.textContent=i)}}),b.briefing?T1(!0):e.meta?.playback_playing!==!1&&b.clock.play(),b.keyHandler=GM,window.addEventListener("keydown",b.keyHandler),b.saveOnExit=()=>{b?.api.local&&window.CA_EMBEDDED&&!b.briefing&&!b.resumeVisible&&vn()},window.addEventListener("pagehide",b.saveOnExit),b.visibilityHandler=()=>{document.hidden&&b?(b.saveOnExit(),b.resumeVisible=b.clock.playing,b.clock.pause()):b?.resumeVisible&&(b.clock.play(),b.resumeVisible=!1)},document.addEventListener("visibilitychange",b.visibilityHandler),b.briefing||qp(performance.now());else{b.payload=e,b.events=al(e,ws(e)),b.api=t,b.pending=!1,b.highWater=Math.max(b.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),b.world.setPayload&&b.world.setPayload(e);let i=e.meta?.command_error||e.meta?.command_message;e.meta.command_error&&(b.saved=null),i&&i!==b.lastMessage&&(Qn(i,!!e.meta.command_error),b.lastMessage=i),Xp(!0)}t.setHeight(920),rf.test={view:"continuous",state:()=>({t:b.clock.t,playing:b.clock.playing,rate:b.clock.rate,view:b.view,selected:b.selected,briefing:b.briefing,tab:b.tab,events:Ws(b.events,b.clock.t).map(i=>i.id),...b.world.diagnostics()}),seek:i=>{b.clock.seek(i),hn(!0)},play:()=>b.clock.play(),pause:()=>b.clock.pause(),setRate:i=>b.clock.setRate(i),setView:i=>_s(i),select:Js,skip:Hp,tab:i=>Vp(i)}}function x1(n,e=26){return mn(n)?Ua(e):bt("target",22)}function ml(n,e=20){return n.side==="blue"&&(n.kind==="aircraft"||n.kind==="drone")?Vs(n,e):bt(n.kind,e)}function NM(){let n=b.shell=qe("main","wf-shell");b.root.append(n);let e=qe("header","wf-header",`<div class="wf-brand">${bt("orbital",28)}<div><strong>WATCHFLOOR<span> / 04</span></strong><small>CORAL HORIZON</small></div></div><nav class="wf-topnav" aria-label="Experience"><span class="active"><i></i> ON WATCH</span><button type="button" data-brief>MISSION BRIEF</button><button type="button" data-about>DATA & SOURCES</button><button data-review>REVIEW</button></nav><div class="wf-header-right"><span class="wf-signal">${bt("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e),e.querySelector("[data-brief]").onclick=()=>T1(),e.querySelector("[data-about]").onclick=g1,e.querySelector("[data-review]").onclick=E1,e.querySelector("nav").insertBefore(lt("OPFOR","OPFOR",zM),e.querySelector("[data-about]"));let t=lt("Toggle ambient audio","SOUND OFF",async()=>{try{await b.sound.enable(!b.audioOn),b.audioOn=!b.audioOn,t.textContent=b.audioOn?"SOUND ON":"SOUND OFF"}catch{Qn("Audio unavailable in this browser.",!0)}});e.querySelector("nav").append(lt("Event log","LOG",()=>{b.clock.pause(),vn();let P=xi("Event log",tt(b.clock.t)+" UTC"),M=qe("div","wf-review-host");P.append(M),a1(M,v1(),b.clock.t,{focus:Js,seek:E=>{b.clock.seek(E),hn(!0),vn()},close:Kn})}),t);let i=b.space=qe("div","wf-space");n.append(i),b.stage=qe("div","wf-stage"),i.append(b.stage),b.status=qe("div","wf-render-status","Loading Earth imagery\u2026"),i.append(b.status);let s=qe("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> TRACKING MAP</div><h1>South China Sea</h1>');i.append(s);let r=b.airNotice=qe("aside","wf-air-notice");r.hidden=!0;let a=qe("div","wf-air-count","<small>"+Ua(18)+'<span></span></small><strong role="timer"></strong>');b.airTitle=a.querySelector("small span"),b.airTime=a.querySelector("strong");let o=P=>{if(b.airLost){Or();return}let M=mi(b.payload,null,b.clock.t);!M||M.event.id!==b.airId||(P?Br(M.event.asset):Js(M.event.asset))};r.append(a,lt("Follow affected aircraft",bt("arrow",16)+" Follow",()=>o(!1)),lt("Use affected camera",bt("eye",16)+" Camera",()=>o(!0))),r.append(lt("Switch cameras",bt("eye",16)+" Switch cameras",()=>Or(),"wf-air-switch")),i.append(r);let l=qe("div","wf-dock");i.append(l),b.next=lt("Follow a visible contact",bt("target")+"<span data-visible></span>"+bt("arrow",16),FM,"wf-contact-next");let c=lt("Open requirements",bt("list")+"<span>Requirements</span><b data-pir-count>\u2014</b>",()=>u1("requirements"));b.pirCount=c.querySelector("[data-pir-count]"),l.append(b.next,lt("Contact list and assessments",bt("eye")+"<span>Imagery</span>",()=>u1("red")),c),b.contactCount=b.next.querySelector("[data-visible]");let f=qe("div","wf-view-rail");i.append(f),b.viewButtons={};for(let[P,M]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let E=lt(`${M} view`,`${bt(P,20)}<span>${M}</span>`,()=>_s(P),"wf-view"+(P===b.view?" active":""));f.append(E),b.viewButtons[P]=E}let d=qe("div","wf-world-tools");i.append(d);let h=lt("Director camera",bt("eye")+"<span>DIRECTOR</span>",()=>_s("director"),"wf-tool");d.append(lt("Task aircraft",bt("arrow",17)+"<span>Task aircraft</span>",Wp,"wf-tool wf-dispatch-open")),d.append(lt("Choose camera",bt("eye")+"<span>CAMERAS</span>",()=>Or(),"wf-tool wf-camera-open")),d.append(lt("Blue hangar",Vs({},22)+"<span>HANGAR</span>",UM,"wf-tool")),d.append(lt("Photo roll",bt("layers")+"<span>PHOTOS</span>",of,"wf-tool")),d.append(h),b.viewButtons.director=h,d.append(lt("Scene layers",`${bt("layers")}<span>LAYERS</span>`,VM,"wf-tool")),Hm(d,async()=>{let P=b;try{Hr(P.clock.t),P.world.update(P.clock.t,P.options);let{width:M,height:E}=await P.world.saveStill();b===P&&Qn(`PNG download started \xB7 ${M} \xD7 ${E}`)}catch(M){console.error("Cannot save this view",M),b===P&&Qn("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(lt("Hide chart controls",bt("expand"),()=>{b.options.cinematic=!b.options.cinematic,n.classList.toggle("cinematic",b.options.cinematic)},"wf-tool")),b.selection=qe("div","wf-selected hidden"),i.append(b.selection);let p=b.panel=qe("aside","wf-panel");i.append(p),p.inert=!0;let g=qe("div","wf-panel-tabs");p.append(g),b.tabButtons={};for(let[P,M]of[["requirements","PIRs"],["assets","Assets"],["red","Imagery"],["white","White Cell"]]){let E=lt(M,M,()=>Vp(P),P===b.tab?"active":"");g.append(E),b.tabButtons[P]=E}b.panelBody=qe("div","wf-panel-body"),p.append(b.panelBody);let x=qe("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${bt("info",16)}</button>`);p.append(x),x.querySelector("[data-dismiss]").onclick=Ui,x.lastElementChild.onclick=g1,b.feed=qe("div","wf-live-feed"),i.append(b.feed);let m=qe("div","wf-map-legend",'<span><i class="blue"></i>COLLECTION</span><span><i class="red"></i>CONTACT</span><span><i class="neutral"></i>CIVILIAN</span>');i.append(m);let u=qe("section","wf-timeline");n.append(u);let v=qe("div","wf-timeline-top",'<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div><div class="wf-time-mode"><b data-mode>PAUSED</b><span>24-hour continuous timeline</span></div>');u.append(v),b.clockEl=v.querySelector("[data-clock]"),b.dateEl=v.querySelector("[data-date]"),b.modeEl=v.querySelector("[data-mode]"),b.latestButton=lt("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{Nd(b.clock,b.highWater),hn(!0),vn(),b.playButton.focus({preventScroll:!0})},"wf-latest"),b.clockEl.before(b.latestButton);let y=v.querySelector(".wf-transport");y.append(lt("Rewind",bt("back"),()=>{b.clock.setRate(-Math.abs(b.clock.rate)),b.clock.play(),hn(!0),vn()},"wf-rewind")),b.playButton=lt("Play simulation",bt("play",23),A1,"wf-play"),y.append(b.playButton),y.append(lt("Play forward",bt("forward"),()=>{b.clock.setRate(Math.abs(b.clock.rate)),b.clock.play(),hn(!0),vn()}));let w=qe("div","wf-rates");y.append(w),b.rateButtons=[];for(let P of Ia){let M=lt(`${P} times speed`,`${P}\xD7`,()=>{b.clock.setRate(P*(b.clock.rate<0?-1:1)),hn(!0),vn()},P===120?"active":"");w.append(M),b.rateButtons.push([P,M])}let _=qe("div","wf-scrub-wrap");u.append(_),b.eventTicks=qe("div","wf-event-ticks"),_.append(b.eventTicks),b.scrub=qe("input","wf-scrub"),b.scrub.type="range",b.scrub.min=0,b.scrub.max=b.payload.duration||86400,b.scrub.step=1,b.scrub.value=0,b.scrub.setAttribute("aria-label","Scrub exercise time"),_.append(b.scrub),b.scrub.addEventListener("change",vn),b.scrub.addEventListener("input",()=>{b.clock.seek(+b.scrub.value),hn(!0)});let S=qe("div","wf-ruler");for(let P=0;P<=24;P+=3)S.append(lt(`Seek to ${P}:00`,`${String(P).padStart(2,"0")}:00`,()=>{b.clock.seek(P*3600),b.highWater=Math.max(b.highWater,b.clock.t),hn(!0),vn()}));u.append(S);let A=qe("footer","wf-footer","<span>SCROLL TO ZOOM <i>\xB7</i> OPEN CAMERA FOR DETAIL <i>\xB7</i> SPACE TO PAUSE</span><span>FICTIONAL TRAFFIC  \xB7  PUBLIC ORBITS</span>");n.append(A),b.toast=qe("div","wf-toast hidden"),n.append(b.toast),hn(!0)}function Ks(n){let e=[b.photoRevision,n,b.payload.collections?.length].join();return(b.scoreKey!==e||b.scoreBase!==b.payload)&&(b.scoreKey=e,b.scoreBase=b.payload,b.scored={...b.payload,collections:[...b.payload.collections||[],...i1(b.payload,n)]}),b.scored}function v1(){return{...Ks(b.clock.t),events:b.events,assets:b.payload.assets.filter(n=>n.side!=="red")}}function Pn(n){return b.payload.assets.find(e=>e.id===n)||b.payload.satellites.find(e=>e.id===n)}function Ui(){b.space.classList.remove("board-open"),b.panel.inert=!0}function u1(n){b.tab===n&&b.space.classList.contains("board-open")?Ui():Vp(n)}function Vp(n){b.panel.inert=!1,b.space.classList.add("board-open"),b.tab=n;for(let[e,t]of Object.entries(b.tabButtons))t.classList.toggle("active",e===n);Xp(!0)}function _s(n){if(b.viewButtons[n]){b.view=n,n!=="surface"&&(b.selected=null,b.world?.focus(null),af()),b.world?.setView(n);for(let[e,t]of Object.entries(b.viewButtons))t.classList.toggle("active",e===n)}}function Hr(n){if(b.contactsTime===n&&b.contactsPayload===b.payload)return;b.contactsTime=n,b.contactsPayload=b.payload;let e=b.options.contacts=us(b.payload,n),t=e.size+" contact"+(e.size===1?"":"s");b.contactCount.textContent!==t&&(b.contactCount.textContent=t),b.next.disabled=!e.size,b.selected&&Pn(b.selected)?.side==="red"&&!e.has(b.selected)&&(b.selected=null,_s("theatre"),Qn("Contact lost. Recorded assessments are in Imagery."))}function FM(){Hr(b.clock.t);let n=Array.from(b.options.contacts.keys());n.length&&Js(n[(n.indexOf(b.selected)+1)%n.length])}function y1(n){if(b.assignment||b.camera||b.inspect||b.modal||b.briefing)return;let e=Pn(n);if(!zn(e)){Js(n);return}if(Zt(e,b.clock.t)){zr(e);return}Br(n)}function Gp(n){b.selected!==n&&(b.view==="focus"||b.view==="surface")&&_s("theatre"),b.selected=n,b.world?.focus(n,!1),af()}function Js(n){Hr(b.clock.t);let e=Pn(n);if(!(!e||e.side==="red"&&!b.options.contacts.has(n))){Ui(),b.selected=n,b.world?.focus(n),b.view="focus";for(let t of Object.values(b.viewButtons))t.classList.remove("active");af()}}function af(){let n=Pn(b.selected);if(!n){b.selection.classList.add("hidden");return}let e=b.options.contacts?.get(n.id),t=e&&Pn(e.collector),i=t&&hf(t);if(n.side==="red"&&!e)return;let s=fn(n.route,b.clock.t),r=b.selection;if(r.classList.remove("hidden"),b.cardId!==n.id&&(b.cardId=n.id,r.innerHTML=`<div class="wf-selection-icon ${Ye(n.side)}">${e?x1(n,34):ml(n,36)}</div><div class="wf-track-name"><small></small><strong>${Ye(e?e.alias||"Contact":Ut(n)?Dn(n)+" \xB7 "+n.roster.type:ut(n))}</strong><span></span></div>`,e&&r.append(lt(i,bt("expand",16)+Ye(i),()=>{let d=b.options.contacts.get(n.id);d&&Br(d.collector,n.id)},"wf-snap wf-view-contact")),zn(n)&&(r.append(lt("Open camera",bt("expand",16)+" Camera",()=>Br(n.id),"wf-snap")),Ut(n)&&r.append(lt("Assign PIR","Assign",()=>zr(n),"wf-snap"))),r.append(lt("Clear selection",bt("close",16),()=>_s("theatre")))),e){let d=r.querySelector(".wf-view-contact");d.title!==i&&(d.title=i,d.setAttribute("aria-label",i),d.innerHTML=bt("expand",16)+Ye(i))}let a=Ut(n)?Ni(b.payload,n.id,b.clock.t):null;if(Ut(n)){let d=a?ut(n)+" \xB7 "+a.pirId:Dn(n)+" \xB7 "+n.roster.type,h=r.querySelector(".wf-track-name strong");h.textContent!==d&&(h.textContent=d)}r.querySelector("small").textContent=a?(a.arrived?"OVER ":"TO ")+a.name+(a.arrived?"":" \xB7 "+tt(a.eta)+"Z"):e?"PHOTO SUBJECT":n.roster?n.roster.id+" \xB7 "+ut(n):n.side+" / "+n.kind;let o=zn(n)&&Di(b.payload,n.id,b.clock.t),l=r.querySelector('[aria-label="Assign PIR"]'),c=Zt(n,b.clock.t),f=r.querySelector('[aria-label="Open camera"]');f&&(f.hidden=c),l&&(l.hidden=!!o?.untilClose),o?r.querySelector("small").textContent=o.untilClose?"OFFLINE FOR THIS WATCH":"FEED OFFLINE  /  RETURNS "+tt(o.end)+"Z":mi(b.payload,n.id,b.clock.t)&&(r.querySelector("small").textContent="ON WATCH  /  "+ut(n)),r.querySelector(".wf-track-name span").textContent=c?"Parked \xB7 "+n.home.name:a?Dn(n)+" \xB7 "+n.roster.type:e?(Ut(t)?"Drone view":"Satellite view")+" \xB7 "+tt(b.clock.t)+"Z":s.lat.toFixed(2)+"\xB0  "+s.lon.toFixed(2)+"\xB0  \xB7  "+s.alt.toFixed(1)+" km"}function UM(){let n=b.clock.playing;b.clock.pause(),Ui();let e=xi("Blue hangar","AIRCRAFT  /  ARTWORK");b.resumeMenu=n,b.disposeHangar=Zm(e,b.payload)}function Wp(){let n=b.clock.t,e=b.clock.playing;b.clock.pause(),Ui();let t=xi("Task aircraft","01  /  CHOOSE A FLIGHT");if(b.resumeMenu=e,t.classList.add("wf-dispatch"),Pr(n,b.highWater)){t.append(qe("p","wf-explainer","You\u2019re in replay. Return to the latest point to issue a new assignment.")),t.append(lt("Return to present","Return to "+tt(b.highWater)+"Z",()=>{Kn(),Nd(b.clock,b.highWater),Wp()},"wf-primary"));return}let s=ol(Ks(n),n).length,r=s?"Choose a drone, then select a priority intelligence requirement (PIR). Select the flight on the globe to open its live camera.":"No open PIRs. Advance the watch to see any remaining requirements.";t.append(qe("p","wf-explainer",r));let a=qe("div","wf-flight-list");for(let o of b.payload.assets){if(!Ut(o))continue;let l=Zt(o,n),c=Ni(b.payload,o.id,n),f=Di(b.payload,o.id,n)?.untilClose,d=o.roster.type,h=Dn(o),p=f?"Offline":l?"Parked":c?.arrived?"On station":"En route",g=l?o.home.name:c?c.pirId+" \xB7 "+c.name:"",x=lt("Task "+ut(o),Vs(o,48)+"<div><strong>"+Ye(ut(o))+"</strong> <span>"+h+"</span><small>"+Ye(d)+'</small></div><div><b class="'+(l?"at-base":"")+'">'+p+"</b><small>"+Ye(g)+"</small></div><em>"+(f?"Unavailable":l?"Choose PIR":"Retask")+bt("arrow",15)+"</em>",()=>zr(o,e));x.disabled=!!f||!s,a.append(x)}t.append(a,qe("p","wf-flight-note",bt("orbital",18)+"Satellite cameras follow their orbits automatically."))}function Or(n,e){let t=b.clock.playing||!!b.resumeMenu;Ui();let i=n?.title||"Choose a camera",s=xi(i,tt(b.clock.t)+" UTC  /  PHOTO DESK");b.clock.pause(),b.resumeMenu=t;let r=n&&ol(Ks(b.clock.t),b.clock.t).find(l=>l.id===n.id),a=r?.subject||e;s.classList.add("wf-camera-menu");let o=Q0(b.payload,b.clock.t,n?.id);s.append(qe("p","wf-explainer",Ye(n?n.id+" \xB7 "+n.question:"Assign a parked Blue drone to an open PIR, or choose a flying drone or satellite to take photos.")));for(let l of[o,b.payload.satellites.filter(ei).map(c=>({asset:c}))]){s.append(qe("h3","wf-group-label",l===o?"MALE &amp; HALE drones  /  Autopilot":"Satellites  /  Automatic"));let c=qe("div","wf-cams");s.append(c);for(let{asset:f,status:d,assigned:h}of l){let p=us(b.payload,b.clock.t,f.id),g=p.size,x=p.get(a),m=Di(b.payload,f.id,b.clock.t),u=Zt(f,b.clock.t),v=u?Ye(f.home.name):d?Ye(d.pirId)+(d.arrived?" \xB7 On station":" \xB7 ETA "+tt(d.eta)+"Z"):$g(f),y=qe("div",h?"wf-camera-row wf-assigned":"wf-camera-row"),w=`<div class="wf-cam-id">${ml(f,l===o?34:20)}<div><b>${Ye(ut(f))}</b><small>${v}</small></div></div>
        <div class="wf-cam-meta"><span>${Ye(Ut(f)?Dn(f)+" \xB7 "+f.roster.type.split(" ")[0]:f.id)} \xB7 ${Cp(f).join(" + ")}</span><span class="${g?"in-range":""}">${u?"Parked":x?Ye(x.alias):g?g+" in view":m?"Offline":f.kind==="satellite"?"Earth view":"Transit"}</span></div>`,_=u?qe("div","wf-parked-detail",w):lt("Open "+ut(f)+" camera",w,()=>{Kn(),t&&b.clock.play(),Br(f.id,x?a:null)});h&&_.append(qe("span","wf-rejoin",m?"Assigned \xB7 Offline":"Assigned \xB7 Open camera \u2197")),y.append(_),l===o&&!m?.untilClose&&y.append(lt("Assign "+ut(f),bt("arrow",14)+" "+(r&&!h?"Assign \xB7 "+Ye(r.id):u?"Assign PIR":"Retask"),()=>zr(f,t,h?void 0:r),"wf-route")),c.append(y)}}s.append(lt("Open photo roll",bt("list")+" Photo roll",of,"wf-primary"))}function zr(n,e=b.clock.playing,t){if(Kn(),Ui(),b.clock.pause(),b.assignment||!Ut(n))return;if(Pr(b.clock.t,b.highWater)){let m=xi(ut(n)+" \xB7 Autopilot","DRONE ASSIGNMENT");b.resumeMenu=e,m.append(qe("p","wf-notice","You\u2019re in replay. Return to the latest point to change an assignment.")),m.append(lt("Return to present","Return to "+tt(b.highWater)+"Z",()=>{Nd(b.clock,b.highWater),zr(n,e,t)},"wf-primary"));return}let i=b.clock.t,s=Zt(n,i),r=!b.payload.assets.some(m=>Ut(m)&&!Zt(m,i)),a=t?.id||(r?"PIR-15":null),o=ol(Ks(i),i).map(m=>({...m,suggested:m.id===a})).sort((m,u)=>Number(u.suggested)-Number(m.suggested)),l=qe("section","wf-pick-area");l.setAttribute("aria-label","Assign an open PIR");let c=qe("div","wf-stop-title"),f=s?"Launch":"Retask",d=s?"Parked at "+n.home.name:"Airborne \xB7 "+Ni(b.payload,n.id,i)?.pirId,h=qe("div","wf-flight-caption",ml(n,42)+"<div><strong>02 &nbsp;/&nbsp; "+f+" "+Ye(ut(n))+" \xB7 "+Dn(n)+" \xB7 "+Ye(n.roster.type)+"</strong><span>"+Ye(d)+" \xB7 Select a PIR to "+f.toLowerCase()+" \xB7 10 min flight</span></div>"),p=lt("Cancel assignment","Cancel",()=>pl(!0)),g=lt("Change aircraft","Change aircraft",()=>{pl(!0),Wp()},"wf-change-flight");c.append(h,g,p);let x=qe("div","wf-stop-list");for(let m of o){let u=m.suggested?t?"Selected \xB7 ":"Briefing \xB7 ":"",v=i+Hd>=m.deadline?"Late arrival":"Due "+tt(m.deadline).slice(0,5)+"Z",y=lt(f+" "+ut(n)+" for "+m.id,'<span class="wf-stop-heading"><b>'+Ye(m.id)+" \xB7 P"+Ye(m.priority)+"</b>"+(m.topic?'<span class="wf-stop-topic">'+Ye(m.topic)+"</span>":"")+"</span><strong>"+u+Ye(m.title||m.name)+"</strong><small>"+v+"<span>"+f+" \u2197</span></small>",()=>w1(m.id));m.topic&&(y.dataset.topic=m.topic),y.setAttribute("aria-description",[m.topic,m.title||m.name,v].filter(Boolean).join(" \xB7 ")),m.suggested&&y.classList.add("suggested"),y.title=b.payload.pirs.find(w=>w.id===m.id).question,x.append(y)}o.length||x.append(qe("p","wf-notice","No open PIRs. Return to the chart and advance the clock.")),l.append(c,x),b.options.cinematic=!1,b.shell.classList.remove("cinematic"),b.options.stops=o.map(m=>({...m,name:m.id,location:m.name})),b.options.stopPanel=l,b.assignment={sourceId:n.id,wasPlaying:e,pane:l,at:i,previous:b.selected},_s("theatre"),b.shell.classList.add("is-assigning"),b.space.append(l),(x.querySelector(".suggested")||p).focus({preventScroll:!0})}function pl(n=!1){if(!b.assignment)return;let{pane:e,wasPlaying:t,previous:i}=b.assignment;if(e.remove(),b.assignment=null,delete b.options.stops,delete b.options.stopPanel,b.shell.classList.remove("is-assigning"),n){zn(Pn(i))&&Gp(i);let s=b.selection.querySelector('[aria-label="Open camera"]:not([hidden])');(b.selected&&s||b.shell.querySelector(".wf-dispatch-open")).focus({preventScroll:!0}),t&&b.clock.play()}}function w1(n){let e=b.assignment?.sourceId,t=e&&Pn(e),i=b.options.stops?.find(r=>r.id===n);if(!t||!i)return;if(b.clock.t!==b.assignment.at||Pr(b.clock.t,b.highWater)||!Z0(Ks(b.clock.t),e,n,b.clock.t)){Qn("That PIR is no longer available. Choose an open requirement.",!0),pl(!0);return}pl(),ul("assign",e),b.payload=lp(b.payload),b.events=al(b.payload,ws(b.payload)),b.world.setPayload(b.payload),Hr(b.clock.t),Gp(e),b.selection.querySelector('[aria-label="Open camera"]').focus({preventScroll:!0});let s=mi(b.payload,e,b.clock.t);b.clock.setRate(s?1:30),b.clock.play(),Qn(ut(t)+" \xB7 "+i.id+" \xB7 En route to "+i.location+(s?" \xB7 Live approach at 1\xD7":" \xB7 Select the aircraft for live video")),vn()}function ul(n,e){let t=b.clock.t;if(!e||b.briefing||Pr(t,b.highWater)||Di(b.payload,e,t))return;F0(b.payload,e,n,t)&&(b.events=al(b.payload,ws(b.payload)))}function b1(n){for(let e of b.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function Zs(){b1(!1),b.camera?.dispose(),b.camera=null,b.cameraId=null,b.watchRate&&b.clock.setRate(b.watchRate),b.watchRate=null,hn(!0)}function Br(n,e,t,i){let s=Pn(n);if(!zn(s)||b.camera||b.assignment)return;if(Zt(s,b.clock.t)){zr(s);return}Kn(),Ui(),Hr(b.clock.t),(!e||e!==b.selected||b.options.contacts.get(e)?.collector!==n)&&Gp(n),b1(!0),b.cameraId=n,b.watchRate=b.clock.rate,b.toast.classList.add("hidden"),b.watchSeconds=0,ul("open",n),b.clock.setRate(1);let r=b;try{b.camera=Yg(b.shell,b.payload,b.clock,s,{preferred:e,filter:t,initialFraming:i,encounters:b.options.encounters,renderEarth:r.world?.renderCameraEarth,onExit:Zs,onAssign:s.kind==="satellite"?void 0:()=>{Zs(),zr(s)},onSource:a=>{Zs(),Or(null,a)},onNotice:a=>Qn(a),onShutter:a=>{if(b!==r)return;ul("photo",n),r.sound.shutter?.();let o=r.clock.playing;r.clock.pause(),Zs(),_1(a,o)}}),b.airNotice.hidden=!0}catch(a){console.error("Camera unavailable",a),Zs(),Qn("Camera unavailable. Enable WebGL to use the viewfinder.",!0)}}async function _1(n,e){let{asset:t,alias:i,source:s,quality:r,t:a,frame:o,mode:l,shotId:c,archived:f,framing:d,saved:h}=n;b.clock.pause();let p=b,g=qe("div","wf-modal-layer",'<div role="dialog" aria-label="Loading review" aria-modal="true" class="wf-modal"><p role="status">Preparing image review\u2026</p></div>'),x=()=>p===b&&p.inspect===g,m=()=>{x()&&(p.inspect=!1,g.remove(),p.disposeImagery?.(),p.disposeImagery=null,e&&p.clock.play(),hn(!0))},u=lt("Cancel photo review","Cancel",m,"wf-primary");g.firstElementChild.append(u),g.onkeydown=v=>{v.key==="Escape"&&(v.preventDefault(),m()),v.key==="Tab"&&(v.preventDefault(),u.focus())},p.inspect=g,p.shell.append(g),u.focus();try{let v=await h;if(!x())return;let{rows:y}=await fl(p.payload,a);if(!x())return;let w,_=sr(p.payload),S=E=>E&&{...E,source:ut(_.get(E.source))||E.source},A=Hg(y,n).filter(E=>_.has(E.source));for(let E of A){if(!x())return;let I=await Bp(E);if(I){w=S(I.shot);break}E.unreadable=!0}if(!x())return;g.remove();let P=_.get(s),M=!f&&P?()=>{m(),Br(P.id,t.id,l,d)}:void 0;p.disposeImagery=r1(p.shell,{asset:t,alias:i,t:a,mode:l,orbital:ei(P),source:"Via "+(ut(P)||s)+" \xB7 "+l,quality:r,conditions:n.conditions,frame:o,shotId:c,storage:v,onClose:m,previousShot:w,onRetake:M,comparisons:A.filter(E=>!E.unreadable).map(S),loadComparison:async E=>S((await Bp(E))?.shot),onSubmit:E=>{E.correct&&!f&&ul("match",P?.id);let I={t:a,alias:i,source:s,mode:l,quality:r,pirId:n.pirId,...E};return R0(p.payload,I),p.photoRevision=(p.photoRevision||0)+1,n1(p.payload,I)}})}catch(v){if(!x())return;console.error("Review unavailable",v),m(),Qn("Unable to open the photograph.",!0)}}async function Bp(n){let e=await n.load();if(!e)return;let t=document.createElement("img");t.src=e.url,t.alt=e.alias;try{await t.decode()}catch{return}if(t.naturalWidth&&t.naturalHeight)return{shot:e,img:t}}async function of(){let n=b,e=xi("Photo roll","LATEST 10  /  THIS BROWSER");b.clock.pause();let t=qe("p","wf-explainer","Loading photographs\u2026");t.setAttribute("role","status");let i=qe("div","wf-roll");e.append(t,i);let s=()=>n===b&&e.isConnected,{rows:r,sessionOnly:a,unreadable:o}=await fl(n.payload,n.clock.t);if(!s())return;let l=[];a&&l.push("Browser storage is unavailable. New photos last for this session only."),o&&l.push("Some photos could not be read from this browser."),!l.length&&!r.length&&l.push("No photos yet. Open a camera, zoom in and press the shutter."),t.textContent=l.join(" "),t.hidden=!l.length;let c;for(let[f,d]of r.entries()){let h="Photo "+(f+1)+" of "+r.length+(f===0?", newest":""),p=lt(h+" \xB7 View "+d.alias+" at "+tt(d.t)+" "+d.mode,"",async()=>{c=d,p.setAttribute("aria-busy","true");let x=await Bp(d);p.removeAttribute("aria-busy"),!(!s()||c!==d)&&(x?OM(x.shot,x.img):(t.hidden=!1,t.textContent="This photo could not be opened. Choose another frame."))}),g=document.createElement("img");g.src=d.thumbnail,g.alt=d.alias,p.append(g,qe("span","",f+1+" \xB7 "+Ye(d.alias)+" \xB7 "+Ye(d.mode)+"<small>"+(d.pirId?Ye(d.pirId)+" \xB7 ":"")+tt(d.t)+"Z</small>")),i.append(p)}e.append(lt("Choose camera","Choose camera",()=>Or(),"wf-primary"))}function OM(n,e){let t=sr(b.payload).get(n.source),i=xi(n.alias,(n.pirId?n.pirId+" \xB7 ":"")+"Via "+(ut(t)||n.source)+" \xB7 "+n.mode+" \xB7 "+tt(n.t)+"Z");if(i.classList.add("wf-photo-view"),i.append(e),n.conditions){let l=qe("p","wf-explainer");l.textContent=Ba(n),i.append(l)}let s=qe("div","wf-photo-bar"),r=qe("a","","Save JPEG");r.href=n.url,r.download=Qd(n)+".jpg",s.append(lt("Back to photo roll","\u2190 Photo roll",of),r);let a=t&&[...us(b.payload,n.t,t.id)].find(([,l])=>l.alias===n.alias),o=a&&Pn(a[0]);if(o&&!Bg(n,o))i.append(qe("p","wf-explainer","This photo may show earlier artwork, so the current matching questions are unavailable. Previous results are unchanged."));else if(o){let l=lt("Analyze photograph","Analyze",()=>{let c=qe("canvas");c.width=e.naturalWidth,c.height=e.naturalHeight,c.width&&(c.getContext("2d").drawImage(e,0,0),Kn(),_1({...n,frame:c,archived:!0,asset:o},!1))});s.append(l)}i.append(s)}function M1(n){if(!n.length)return'<p class="wf-empty">No imagery assessments recorded at this time.</p>';let e=n.filter(i=>i.correct).length,t=n.map(Da).map(i=>{let s=i.correct?"Correct":"Incorrect",r=i.earlierArtwork?s:(i.correct?s:"Your answer was "+Ye(i.answer))+". "+Ye(i.cue);return`<article class="wf-ledger-entry">
      <div><time>${tt(i.t)}Z</time><span>${Ye(i.source)}</span></div>
      <h3>${Ye(i.alias)} \xB7 ${Ye(i.expected)}</h3><p>${r}</p>
    </article>`});return`<details class="wf-findings"><summary>Imagery assessments \xB7 ${e} / ${n.length} correct</summary>${t.join("")}</details>`}function zp(n,e){Kn(),Ui(),b.options.encounters=!0,b.highWater=Math.max(b.highWater,b.clock.t),b.clock.setRate(1),e==="theatre"?_s("theatre"):Js(n.asset),b.clock.play(),e==="camera"&&Br(n.asset),hn(!0),vn()}function zM(){let n=b.clock.playing;b.clock.pause();let e=xi("OPFOR","CORAL HORIZON  /  LIVE WATCH");e.classList.add("wf-opfor");let t=b.clock.t,{open:i,recent:s}=H0(b.payload,t),r=mi(b.payload,null,t)?.event,a=i.length?i.length+(i.length===1?" feed offline":" feeds offline"):r?"Approach in progress":"No current interruptions";if(e.append(qe("div","wf-red-score","<strong>Red cell</strong><span>"+a+"</span><time>"+tt(t)+"Z</time>")),r){let c=qe("div","wf-live-pass");c.append(qe("div","","<small>LIVE NOW</small><strong>"+Ye(ut(Pn(r.asset)))+" \xB7 Approaching pair</strong>")),c.append(lt("Watch approach",Ua(21)+" Watch approach",()=>zp(r,"theatre"),"wf-primary")),c.append(lt("Follow live",ml(Pn(r.asset),22)+" Follow live",()=>zp(r,"focus"),"wf-snap")),c.append(lt("Open live camera",bt("eye",17)+" Open live camera",()=>zp(r,"camera"),"wf-snap")),e.append(c)}if(e.append(qe("p","wf-explainer","Red responds to your assignments and camera use. If a feed goes offline, select another camera to continue the watch.")),i.length||s.length){let c=qe("div","wf-red-history");for(let f of[...i,...s]){let d=f.untilClose?"Offline for watch":t>=f.end?"Restored":"Until "+tt(f.end)+"Z",h=f.art==="glare"?"Image washout":f.art==="breakup"?"Signal loss":"Flyby";c.append(qe("div","","<time>"+tt(f.t)+"Z</time><b>"+h+"</b><span>"+Ye(ut(Pn(f.asset)))+"</span><span>"+d+"</span>"))}e.append(c)}e.append(lt("Open fleet gallery","<strong>Fleet gallery</strong><span>Onyx &nbsp; / &nbsp; Ember &nbsp; / &nbsp; Sable &nbsp; \xB7 &nbsp; View in 3D \u2197</span>",BM,"wf-gallery-link"));let o=qe("label","wf-toggle",'<span>Show live flybys</span><input type="checkbox">'),l=o.querySelector("input");l.checked=b.options.encounters,l.onchange=()=>b.options.encounters=l.checked,e.append(o),e.append(qe("p","wf-explainer","The countdown follows the watch clock. Select 1\xD7 to watch the full approach. Turning off this view leaves feed interruptions in place.")),b.resumeMenu=n}function BM(){Kn();let n=b,e=n.clock.playing;n.clock.pause();let t=()=>{b!==n||!n.harbor||(n.harbor.dispose(),n.harbor=null,e&&n.clock.play(),hn(!0))};try{n.harbor=M0(n.shell,t)}catch(i){e&&n.clock.play(),console.error("Fleet gallery unavailable",i),Qn("Unable to open the gallery. WebGL 2 is required.",!0)}}function S1(n){let e=mi(b.payload,null,n),t=!e&&Li(b.payload).find(c=>c.kind==="camera_pause"&&(c.setting==="coast"||c.setting==="offshore")&&c.t<=n&&n<Math.min(c.end,c.t+25)),i=b.airNotice,s=!e&&!t||!!b.camera||!!b.inspect||!!b.briefing;if(i.hidden!==s&&(i.hidden=s),s)return;let r=e?.event||t,a=Pn(r.asset);b.airId=r.id,b.airLost=!!t,i.classList.toggle("is-out",!!t),i.classList.toggle("is-approach",!!e&&b.options.encounters);let o=ut(a)+"  /  "+(t?"FEED LOST":b.options.encounters?"OPFOR APPROACH":"CAMERA ALERT"),l=t?t.untilClose?"OFFLINE FOR WATCH":"RESTORES IN "+Pa(t.end-n):"FEED LOSS IN "+Pa(e.secondsLeft);b.airTitle.textContent!==o&&(b.airTitle.textContent=o),b.airTime.textContent!==l&&(b.airTime.textContent=l)}function qp(n){if(!b||(b.raf=requestAnimationFrame(qp),b.disposeHangar))return;if(b.harbor){try{b.harbor.update(n)}catch(s){console.error("Gallery stopped",s),b.harbor.dispose(),b.harbor=null,b.clock.pause(),Qn("Playback paused after a graphics error.",!0)}return}let e=b.clock.playing,t=b.clock.t,i=b.clock.tick(n);if(b.camera&&Zt(Pn(b.cameraId),i)&&Zs(),e&&b.options.encounters&&i>t&&i-t<2){let s=mi(b.payload,b.cameraId,t);s&&(t<s.event.t-.67&&i>=s.event.t-.67&&b.sound.airCue("pass"),i>=s.event.t&&b.sound.airCue("cut"))}if(b.camera&&e&&i>t&&t>=b.highWater&&!Di(b.payload,b.cameraId,t)&&!Di(b.payload,b.cameraId,i)&&(b.watchSeconds+=i-t,b.watchSeconds>=45&&(b.watchSeconds%=45,ul("watch",b.cameraId))),S1(i),e&&b.clock.rate>0&&i===(b.payload.duration??86400)&&(b.camera&&Zs(),vn(),E1()),b.highWater=Math.max(b.highWater,i),!b.briefing&&!b.inspect)if(Hr(i),b.camera)try{b.camera.update(n)}catch(s){Zs(),console.error(s),Qn("Unable to render this view.",!0)}else b.world?.update(i,b.options);n-b.lastUI>200&&(b.sound.update(i,b.events,["director","surface","focus"].includes(b.view),b.clock.playing),hn(),b.lastUI=n),n-b.lastCheckpoint>1e4&&!b.briefing&&!b.inspect&&!b.modal&&!b.pending&&(vn(),b.lastCheckpoint=n)}function vn(){if(!b)return;b.highWater=Math.max(b.highWater,b.clock.t);let n=[b.clock.t,b.highWater,b.clock.rate,b.clock.playing].join();n!==b.saved&&(b.saved=n,b.api.setValue({type:"checkpoint",t:b.clock.t,high_water:b.highWater,rate:b.clock.rate,playing:b.clock.playing,nonce:La()}))}function hn(n=!1){if(!b.clockEl)return;let e=b.clock.t;Hr(e),b.clockEl.textContent=tt(e);let t=new Date(Date.parse(b.payload.epoch)+e*1e3);b.dateEl.textContent=Number.isFinite(+t)?t.toISOString().slice(0,10):"";let i=b.payload.duration||86400,s=b0(b.clock,b.highWater,i),r=b.clock.playing?"Pause simulation":"Play simulation";b.playButton.innerHTML=bt(b.clock.playing?"pause":"play",23),b.playButton.title=r,b.playButton.setAttribute("aria-label",r),b.modeEl.textContent=s,b.latestButton.hidden=!Pr(e,b.highWater),b.latestButton.hidden||(b.latestButton.title="Jump to "+tt(b.highWater)+" UTC and pause"),b.rateButtons.forEach(([c,f])=>{let d=Math.abs(b.clock.rate)===c;f.classList.toggle("active",d),f.setAttribute("aria-pressed",String(d))}),b.scrub.value=Math.floor(e),b.scrub.setAttribute("aria-valuetext",tt(e)+" UTC \xB7 "+s),b.scrub.style.setProperty("--progress",`${100*e/i}%`);let a=kr(Ks(e),e);b.pirCount.textContent=a.filter(c=>!["answered","expired"].includes(c.status)).length;let o=Ws(b.events,e),l=o.slice(-2).reverse();b.feed.innerHTML=l.map(c=>`<div class="wf-feed-item"><span class="wf-event-dot ${Ye(c.side||"white")}"></span><time>${tt(c.t).slice(0,5)}</time><span>${Ye(c.title)}</span></div>`).join(""),(n||b.lastEventCount!==o.length)&&(b.lastEventCount=o.length,b.eventTicks.innerHTML=(b.events||[]).filter(c=>c.t<=e&&(c.side==="white"||c.kind?.includes("collection"))).map(c=>`<i title="${Ye(c.kind==="collection_result"&&c.t>e?"Pending evidence delivery":c.title)}" class="${Ye(c.side)}" style="left:${gt(100*c.t/i,0,100)}%"></i>`).join("")),S1(e),af(),Xp(n)}function Xp(n=!1){if(!b.space.classList.contains("board-open"))return;let e=b.clock.t,t=Math.floor(e/60),i=`${[...b.options.contacts].map(([g,x])=>g+"@"+x.collector).sort().join()}-${b.tab}-${t}-${b.selected}-${b.events?.length}-${b.pending}`;if(!n&&i===b.panelSignature||(b.panelSignature=i,b.panelBody.contains(document.activeElement)&&!n&&b.panelBody.querySelector("select:focus")))return;let r=b.panelBody.querySelector(".wf-album")?.open,a=b.panelBody.querySelector(".wf-findings")?.open,o=b.panelBody.scrollTop,l=b.panelBody.querySelector("[name=pir]")?.value,c=b.panelBody.querySelector("[name=asset]")?.value,f=kr(Ks(e),e),d=Ws(b.events,e);if(b.tab==="requirements"){let g=f.filter(m=>!["expired","answered"].includes(m.status)).sort((m,u)=>+!!u.stopId-+!!m.stopId),x=f.filter(m=>["expired","answered"].includes(m.status));b.panelBody.innerHTML=`<div class="wf-section-head"><div><small>COLLECTION PRIORITIES</small><h2>Intelligence requirements</h2></div><span class="wf-count">${g.length}</span></div><p class="wf-panel-intro">Select an open PIR, choose a parked Blue drone and confirm its launch. An assignment stays on this card until you retask the flight.</p><div class="wf-pir-list">${g.map(m=>m1(m,e)).join("")||'<p class="wf-empty">No open requirements at this time.</p>'}</div>${x.length?`<details class="wf-expired"><summary>${x.length} answered or expired requirements</summary>${x.map(m=>m1(m,e)).join("")}</details>`:""}<button class="wf-primary wf-task-open">${bt("target",16)} OPEN CAMERAS ${bt("arrow",16)}</button><div class="wf-results">${HM(e)}</div>`,b.panelBody.querySelector(".wf-task-open").onclick=()=>Or(),b.panelBody.querySelectorAll("[data-pir]").forEach(m=>m.onclick=()=>Or(f.find(u=>u.id===m.dataset.pir)))}else if(b.tab==="assets"){let g=[...b.payload.satellites||[],...(b.payload.assets||[]).filter(x=>x.side!=="red")];b.panelBody.innerHTML=`<div class="wf-section-head"><div><small>TRACK DIRECTORY</small><h2>Known traffic</h2></div><span class="wf-count">${g.length}</span></div><p class="wf-panel-intro">Blue drones and satellites carry your cameras. Select a parked drone to assign a PIR.</p>${["blue","neutral"].map(x=>`<h3 class="wf-group-label">${x==="blue"?"Collection constellation":x==="red"?"Red force activity":"Civilian context"}</h3>${g.filter(m=>m.side===x).map(m=>`<button class="wf-asset-row ${m.id===b.selected?"selected":""}" data-asset="${Ye(m.id)}"><span class="wf-asset-glyph ${x}">${ml(m,28)}</span><span><b>${Ye(Ut(m)?Dn(m)+" \xB7 "+m.roster.type:ut(m))}</b><small>${Ye(Ut(m)?ut(m)+" \xB7 "+(Zt(m,e)?"Parked \xB7 "+m.home.name:Ni(b.payload,m.id,e)?.pirId):m.sensor||m.kind)}${m.provenance?" \xB7 SGP4":""}</small></span>${bt("arrow",14)}</button>`).join("")}`).join("")}`,b.panelBody.querySelectorAll("[data-asset]").forEach(x=>x.onclick=()=>y1(x.dataset.asset))}else if(b.tab==="red"){let g=Lr(b.payload,e),x=Array.from(b.options.contacts);b.panelBody.innerHTML=`<div class="wf-section-head"><div><small>LIVE COVERAGE</small><h2>Image analysis</h2></div><span class="wf-count">${x.length}</span></div>
      ${ip(b.payload,e)}
      <p class="wf-panel-intro">Select a contact to see which Blue drone or satellite has it in view. Choose \u201CView via\u201D to photograph the subject.</p>
      ${x.map(([m,u],v)=>`<button class="wf-asset-row" data-contact="${v}"><span class="wf-asset-glyph red">${x1(Pn(m))}</span><span><b>${Ye(u.alias||"Contact")}</b><small>${Ye(hf(Pn(u.collector)))}</small></span>${bt("arrow",15)}</button>`).join("")||'<p class="wf-empty">No contacts in view. Advance the clock for another pass.</p>'}
      ${M1(g)}`,b.panelBody.querySelectorAll("[data-contact]").forEach(m=>m.onclick=()=>Js(x[m.dataset.contact][0]))}else{let g=d.filter(x=>x.side==="white");b.panelBody.innerHTML=`<div class="wf-section-head"><div><small>EXERCISE CONTROL</small><h2>White Cell</h2></div></div><p class="wf-panel-intro">Updates to weather, timing and collection availability.</p>${g.slice(-30).reverse().map(x=>`<article class="wf-ledger-entry white"><div><time>${tt(x.t).slice(0,5)}Z</time><span>${Ye(x.severity||x.kind)}</span></div><h3>${Ye(x.title)}</h3><p>${Ye(x.detail)}</p>${x.end?`<small>${e<x.end?"RECOVERS":"RECOVERED"} ${tt(x.end).slice(0,5)}Z</small>`:""}</article>`).join("")||'<p class="wf-empty">No updates yet.</p>'}`}l&&b.panelBody.querySelector("[name=pir]")&&(b.panelBody.querySelector("[name=pir]").value=l),c&&b.panelBody.querySelector("[name=asset]")&&(b.panelBody.querySelector("[name=asset]").value=c);let h=b.panelBody.querySelector(".wf-album"),p=b.panelBody.querySelector(".wf-findings");h&&r!==void 0&&(h.open=r),p&&a!==void 0&&(p.open=a),b.panelBody.scrollTop=o}function m1(n,e){let t=b.payload.assets.filter(c=>Ut(c)&&!Zt(c,e)).flatMap(c=>{let f=Ni(b.payload,c.id,e);return f?.pirId===n.id?[ut(c)+" \xB7 "+(f.arrived?"On station":"ETA "+tt(f.eta)+"Z")]:[]}),i=n.evidence_requirements?.minimum_observations??1,s=n.evidence_requirements||{},r=s.accepted_sensors?.join(" or ")||n.preferred_sensor,a=[...t,n.qualifying_evidence_count+" / "+i+" credited \xB7 "+Math.round((s.minimum_confidence??.6)*100)+"% minimum"],o=e>=n.deadline,l=Math.max(0,(n.deadline-e)/3600);return`<button class="wf-pir-card ${o?"expired":""}" data-pir="${Ye(n.id)}" ${o||n.answer_supported?"disabled":""}><div><span class="wf-priority p${n.priority}">P${n.priority}</span><small>${Ye(n.id)}</small><time>${o?"WINDOW CLOSED":l<1?`${Math.ceil(l*60)}M LEFT`:`${l.toFixed(1)}H LEFT`}</time></div><h3>${Ye(n.title||n.question)}</h3><p>${Ye(n.question)}</p><span class="wf-pir-flights">${a.map(Ye).join("<br>")}</span><footer><span>${Ye(n.status)} \xB7 ${Ye(r)}</span><span>${tt(n.deadline).slice(0,5)}Z ${bt("arrow",13)}</span></footer></button>`}function HM(n){let e=(Ks(n).collections||[]).filter(t=>t.t<=n).slice(-5).reverse();return e.length?'<h3 class="wf-group-label">Photographic evidence & reports</h3>'+e.map(t=>`<div class="wf-result"><span>${bt("satellite",15)} ${Ye(t.asset)} \u2192 ${Ye(t.pir)}</span><b>${t.completed_at>n?"IN PROGRESS":Ye(t.result.summary)+" \xB7 "+Math.round(t.result.confidence*100)+"%"}</b><p>${t.completed_at>n?`Due ${tt(t.completed_at).slice(0,5)}Z`:Ye(t.result?.explanation||"Review the event ledger for the result.")}</p></div>`).join(""):""}function xi(n,e){Kn(),b.modalTrigger=document.activeElement;let t=b.modal=qe("div","wf-modal-layer"),i=qe("section","wf-modal");i.setAttribute("role","dialog"),i.setAttribute("aria-modal","true"),i.setAttribute("aria-label",n),t.append(i),i.innerHTML=`<header><div><small>${Ye(e)}</small><h2>${Ye(n)}</h2></div><button aria-label="Close dialog">${bt("close")}</button></header>`;let s=i.querySelector("button");return s.onclick=Kn,t.addEventListener("click",r=>{r.target===t&&Kn()}),i.addEventListener("keydown",r=>{if(r.key!=="Tab"||r.defaultPrevented)return;let a=[...i.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,summary,[tabindex="0"]')].filter(c=>c.getClientRects().length),o=a[0],l=a.at(-1);r.shiftKey&&document.activeElement===o&&(r.preventDefault(),l.focus()),!r.shiftKey&&document.activeElement===l&&(r.preventDefault(),o.focus())}),b.shell.append(t),s.focus(),i}function Kn(){b&&(b.disposeHangar?.(),b.disposeHangar=null,b.modal?.remove(),b.modal=null,b.modalTrigger?.isConnected&&b.modalTrigger.focus({preventScroll:!0}),b.modalTrigger=null,b.resumeMenu&&(b.resumeMenu=!1,b.clock.play()))}function E1(){b.clock.pause(),vn();let n=b.clock.t,e=xi(n===86400?"End of watch":"Watch summary",tt(n)+" UTC"),t=qe("div","wf-review-host"),i=Lr(b.payload,n),s=qe("section","wf-analysis-review",Jg(b.payload,n,i)+ip(b.payload,n)+M1(i));s.querySelector("[data-open-roll]")?.addEventListener("click",of),e.append(s,t),h1(t,v1(),n,{close:Kn,seek:r=>{b.clock.seek(r),hn(!0),vn()},focus:Js}),b.api.local&&e.append(lt("Start new exercise","NEW EXERCISE",()=>{let r=xi("Start a fresh watch?","NEW EXERCISE");r.append(qe("p","wf-panel-intro","This replaces your current local exercise and collection history. Close to keep this run.")),r.append(lt("Replace this exercise","START NEW WATCH",()=>b.api.setValue({type:"reset",seed:(b.payload.seed+1)%2147483647,nonce:La()}),"wf-primary"))},"wf-primary"))}function g1(){let n=xi("About this exercise","DATA & SIMULATION"),e=qe("div","wf-source-body");n.append(e),e.innerHTML=`<p>Earth uses historical NASA imagery. The Sun follows the exercise clock. Satellite paths replay public orbital elements from the date shown below. Aircraft routes, weather and camera effects are simulated.</p><h3>Orbital data</h3><p>${Ye(b.payload.epoch?.slice(0,10))} UTC \xB7 ${b.payload.satellites?.length||0} tracks \xB7 Skyfield / SGP4 \xB7 ${Ye(b.payload.meta.orbit_sample_seconds||60)} s intervals</p><div class="wf-provenance">${(b.payload.satellites||[]).map(s=>`<article><b>${Ye(s.name)}</b><span>NORAD ${Ye(s.provenance?.catnr||s.provenance?.norad_id||"\u2014")} \xB7 ${Ye(s.provenance?.status||"validated")}</span><small>${Ye(s.provenance?.provider||"Bundled")} \xB7 Retrieved ${Ye(s.provenance?.fetched_at?.slice(0,10)||"\u2014")}<br>Epoch ${Ye(s.provenance?.epoch||"\u2014")}<br>Age at exercise start ${Ye(s.provenance?.age_days??s.provenance?.tle_age_days??"\u2014")} days</small></article>`).join("")}</div><h3>How time works</h3><p>The 24-hour world uses one clock. Positions, light and weather derive from its absolute time. Recorded decisions and results replay unchanged when time reverses. Drone reassignment is disabled while viewing the past. Photo assessments and drone assignments are saved in this browser. Camera modes are fictional visual filters and do not represent real sensor functions.</p><h3>Red cell</h3><p>Red decides whether to respond to assignments, camera use and photo assessments. Open OPFOR to see ongoing and recent events. Rewinding replays recorded decisions. Background traffic and White Cell events follow the scenario. This game runs locally without a language model.</p><h3>Chart and camera</h3><p>The globe fades to a chart as you zoom in. Select Task aircraft, pick a flight and choose a PIR. Once airborne, select the flight again for detailed imagery. Clouds, light and interruptions affect the live picture and the saved photo. The shore scenes are invented near real towns. The movements, pictures and proximity rules are for gameplay.</p><p class="wf-source-links"><a href="https://celestrak.org/NORAD/documentation/gp-data-formats.php" target="_blank" rel="noopener noreferrer">CelesTrak elements \u2197</a><a href="https://rhodesmill.org/skyfield/earth-satellites.html" target="_blank" rel="noopener noreferrer">Skyfield / SGP4 \u2197</a><a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/" target="_blank" rel="noopener noreferrer">NASA Blue Marble \u2197</a></p>`;let t=b.payload.assets.filter(Ut).length,i=b.payload.satellites.filter(ei).length;if(e.prepend(qe("p","wf-panel-intro",`Build 0414D381 \xB7 ${t} drone${t===1?"":"s"} \xB7 ${i} satellite${i===1?"":"s"}`)),document.getElementById("credits")){let s=qe("a","","Image credits and software licenses");s.href="#credits",e.querySelector(".wf-source-links")?.prepend(s)}}function VM(){let n=xi("Shape your perspective.","SCENE SETTINGS"),e=qe("div","wf-layer-settings");n.append(e);for(let[i,s]of[["encounters","Show live flybys"],["coverage","Contact coverage"],["weather","Chart weather"],["orbits","Satellite trajectories"],["trails","Movement trails"],["labels","Asset labels"]]){let r=qe("label","wf-toggle",`<span>${s}</span><input type="checkbox" ${b.options[i]?"checked":""}>`);r.querySelector("input").onchange=a=>{b.options[i]=a.target.checked},e.append(r)}let t=qe("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High \xB7 sharp chart lines</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');e.append(t),t.querySelector("select").value=b.options.quality,t.querySelector("select").onchange=i=>b.options.quality=i.target.value}function T1(n=!1){b.briefingReturn=n?null:b.clock.playing,n||vn(),b.disposeBriefing?.(),b.briefing=!0,b.clock.pause(),Ui(),cancelAnimationFrame(b.raf),b.raf=null,b.disposeBriefing=dg(b.shell,{onLaunch:Hp,onSkip:Hp,world:b.payload})}function Hp(){if(b?.briefing){if(b.disposeBriefing?.(),b.disposeBriefing=null,b.briefing=!1,b.raf===null&&(b.raf=requestAnimationFrame(qp)),b.briefingReturn!==null){b.briefingReturn&&b.clock.play();return}b.clock.rate<0&&b.clock.setRate(-b.clock.rate),b.clock.play(),_s("theatre"),b.api.setValue({type:"continuous_briefed",nonce:La()})}}function A1(){w0(b.clock),hn(!0),vn()}function Qn(n,e=!1){b.toast.textContent=n,b.toast.className="wf-toast"+(e?" error":""),clearTimeout(b.toastTimer),b.toastTimer=setTimeout(()=>{b&&b.toast.classList.add("hidden")},e?9e3:4500)}function GM(n){if(!(!b||b.harbor||b.camera||b.inspect||b.briefing||n.defaultPrevented)){if(b.assignment){n.key==="Escape"&&pl(!0);return}if(n.key==="Escape"){Ui(),Kn(),b.options.cinematic=!1,b.shell.classList.remove("cinematic");return}b.modal||/^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/.test(n.target.tagName)||n.target.isContentEditable||(n.code==="Space"&&(n.preventDefault(),n.repeat||A1()),n.key==="ArrowRight"&&(b.clock.seek(b.clock.t+300),hn(!0)),n.key==="ArrowLeft"&&(b.clock.seek(b.clock.t-300),hn(!0)))}}function R1(){b&&(cancelAnimationFrame(b.raf),clearTimeout(b.toastTimer),b.disposeBriefing?.(),b.disposeHangar?.(),b.harbor?.dispose(),b.camera?.dispose(),b.disposeImagery?.(),window.removeEventListener("pagehide",b.saveOnExit),window.removeEventListener("keydown",b.keyHandler),document.removeEventListener("visibilitychange",b.visibilityHandler),b.sound.destroy(),b.world?.destroy(),b.root.replaceChildren(),b=null)}rf.views.continuous={render:DM,destroy:R1};})();
/*! For license information please see continuous.js.LEGAL.txt */
